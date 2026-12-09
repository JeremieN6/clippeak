import test from 'node:test'
import assert from 'node:assert/strict'
import { createBusyTracker, createIdleGate } from './idleGate.ts'
import { runClipWorker } from './clipQueue.ts'
import type { IdleGateDeps } from './idleGate.ts'

// Horloge simulee : `sleep` fait avancer le temps, rien n'attend vraiment.
function harness(overrides: Partial<IdleGateDeps> = {}) {
  let clock = 1_000_000
  let wake = 0
  const calls = { nextDue: 0, live: 0, flush: 0, external: 0 }
  const busy = createBusyTracker(() => clock)
  const deps: IdleGateDeps = {
    now: () => clock,
    sleep: async (ms) => { clock += ms },
    wakeMtime: async () => wake,
    busy,
    nextDueAt: async () => { calls.nextDue++; return null },
    liveNow: async () => { calls.live++; return false },
    flush: async () => { calls.flush++ },
    shouldStop: () => false,
    ...overrides
  }
  return { deps, calls, busy, advance: (ms: number) => { clock += ms }, now: () => clock, signal: () => { wake = clock }, setClock: (ms: number) => { clock = ms } }
}

test('sans rien a faire, le worker ne touche pas la base entre deux controles de secours', async () => {
  const h = harness()
  const gate = createIdleGate(h.deps, { pollMs: 20_000, fallbackMs: 30 * 60_000 })
  const start = h.now()
  await gate()
  // Un seul passage en base (echeance + direct) pour attendre 30 minutes, au lieu de 90 sondages de 20 secondes.
  assert.equal(h.calls.nextDue, 1)
  assert.equal(h.calls.live, 1)
  assert.ok(h.now() - start >= 30 * 60_000 && h.now() - start < 30 * 60_000 + 4_000)
  assert.equal(h.calls.flush, 1)
})

test('six heures de repos : 12 tours de secours seulement', async () => {
  const h = harness()
  const gate = createIdleGate(h.deps, { pollMs: 20_000 })
  const start = h.now()
  let tours = 0
  while (h.now() - start < 6 * 3600_000) { await gate(); tours++ }
  assert.equal(tours, 12)
  assert.equal(h.calls.nextDue, 12)
})

test('un signal du site reveille le worker en quelques secondes', async () => {
  const h = harness()
  const gate = createIdleGate(h.deps, { pollMs: 20_000 })
  await gate() // lit l'etat initial et dort jusqu'au controle de secours
  const before = h.now()
  let ticks = 0
  h.deps.sleep = async (ms) => { h.advance(ms); if (++ticks === 3) h.signal() }
  await gate()
  assert.ok(h.now() - before <= 4 * 3_000, `reveil en ${h.now() - before} ms`)
  assert.equal(h.busy.isBusy(), true) // rythme normal garde apres le signal
})

test('un signal arrive pendant un tour est vu au passage suivant, jamais perdu', async () => {
  const h = harness()
  const gate = createIdleGate(h.deps, { pollMs: 20_000 })
  await gate()
  h.advance(5_000)
  h.signal() // ecriture du site pendant que le worker travaille
  const before = h.now()
  await gate()
  assert.equal(h.now() - before, 0) // repart tout de suite
  assert.equal(h.calls.flush, 2)
})

test('une publication programmee reveille le worker a son heure', async () => {
  const h = harness()
  h.deps.nextDueAt = async () => h.now() + 7 * 60_000
  const gate = createIdleGate(h.deps, { pollMs: 20_000 })
  const before = h.now()
  await gate()
  assert.ok(h.now() - before >= 7 * 60_000 && h.now() - before < 7 * 60_000 + 4_000)
})

test('un direct en cours garde le rythme normal (20 s) sans mise en veille', async () => {
  const h = harness()
  h.deps.liveNow = async () => { h.calls.live++; return true }
  const gate = createIdleGate(h.deps, { pollMs: 20_000 })
  const before = h.now()
  await gate()
  assert.equal(h.now() - before, 20_000)
  assert.equal(h.calls.nextDue, 0)
})

test('apres un travail, le rythme normal dure le temps de grace puis le repos reprend', async () => {
  const h = harness()
  const gate = createIdleGate(h.deps, { pollMs: 20_000 })
  await gate()
  h.busy.markBusy(3 * 60_000)
  const before = h.now()
  for (let i = 0; i < 9; i++) await gate() // 9 x 20 s = 3 min
  assert.equal(h.now() - before, 180_000)
  assert.equal(h.calls.live, 1) // aucune requete pendant la grace
})

test('un controle externe positif (VOD devenue lisible) reveille le worker sans base', async () => {
  const h = harness()
  let n = 0
  h.deps.externalCheck = async () => ++n === 5
  const gate = createIdleGate(h.deps, { pollMs: 20_000 })
  const before = h.now()
  await gate()
  assert.ok(h.now() - before <= 6 * 3_000)
})

test('une erreur du portier ne bloque jamais le worker : retour au rythme normal', async () => {
  const h = harness()
  h.deps.nextDueAt = async () => { throw new Error('base injoignable') }
  const gate = createIdleGate(h.deps, { pollMs: 20_000, })
  const before = h.now()
  await gate()
  assert.equal(h.now() - before, 20_000)
})

test('un enregistrement differe qui echoue ne bloque pas le tour', async () => {
  const h = harness()
  h.deps.flush = async () => { throw new Error('ecriture refusee') }
  const gate = createIdleGate(h.deps, { pollMs: 20_000, fallbackMs: 60_000 })
  await gate()
  assert.ok(true)
})

test('un arret demande pendant le repos termine la boucle', async () => {
  const h = harness()
  let stop = false
  h.deps.shouldStop = () => stop
  h.deps.sleep = async (ms) => { h.advance(ms); stop = true }
  const gate = createIdleGate(h.deps, { pollMs: 20_000 })
  await gate()
  assert.ok(true)
})

// Mesure de bout en bout : la vraie boucle du worker, six heures simulees sans rien a faire. Chaque `claimNext` et chaque `idleTask` est un
// passage en base (la tache de fond en fait une quinzaine) : c'est ce qui gardait Neon eveille.
async function sixHoursAtRest(withGate: boolean) {
  const h = harness()
  const counts = { claims: 0, idleTasks: 0 }
  const start = h.now()
  const gate = createIdleGate(h.deps, { pollMs: 20_000 })
  await runClipWorker({
    store: { requeueInterrupted: async () => 0, claimNext: async () => { counts.claims++; return null }, markReview: async () => {}, markFailed: async () => {} },
    render: async () => ({ outputPath: '' }),
    idleTask: async () => { counts.idleTasks++; return false },
    pollMs: 20_000,
    idleWait: withGate ? gate : undefined,
    sleep: h.deps.sleep,
    shouldStop: () => h.now() - start >= 6 * 3600_000
  })
  return counts
}

test('mesure : six heures au repos, 1 080 tours avant, 12 apres (90 fois moins de passages en base)', async () => {
  const before = await sixHoursAtRest(false)
  const after = await sixHoursAtRest(true)
  assert.equal(before.claims, 1080)
  assert.equal(after.claims, 12) // le tour du depart puis un controle de secours toutes les 30 minutes
  assert.equal(after.idleTasks, 12)
})
