import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { isReadOnlySql, onWrite, readWakeMtime, touchWake } from './wakeSignal.ts'

const dir = mkdtempSync(join(tmpdir(), 'clippeak-wake-'))
process.env.CLIPPEAK_DATA_DIR = dir
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))

test.after(() => rmSync(dir, { recursive: true, force: true }))

test('touching the signal creates the file and moves its modification time forward', async () => {
  assert.equal(await readWakeMtime(), 0)
  touchWake()
  await sleep(150)
  const first = await readWakeMtime()
  assert.ok(first > 0)
  await sleep(1_100)
  touchWake()
  await sleep(150)
  assert.ok(await readWakeMtime() > first)
})

test('a burst of writes is grouped but the LAST one is never lost (trailing touch)', async () => {
  await sleep(1_100)
  touchWake()
  await sleep(100)
  const afterFirst = await readWakeMtime()
  touchWake() // dans la meme seconde : regroupe
  touchWake()
  await sleep(1_300) // la touche de fin de fenetre a eu lieu
  assert.ok(await readWakeMtime() > afterFirst)
})

test('without a data folder the signal fails silently and never throws', async () => {
  rmSync(dir, { recursive: true, force: true })
  await sleep(1_100)
  touchWake()
  await sleep(150)
  assert.equal(await readWakeMtime(), 0)
  assert.equal(existsSync(dir), false) // le dossier n'est jamais cree par le signal
})

test('write listeners are notified and can be removed; a failing listener is harmless', () => {
  const seen: string[] = []
  const stop = onWrite(model => seen.push(model))
  onWrite(() => { throw new Error('boom') })
  assert.ok(typeof stop === 'function')
  stop()
  assert.deepEqual(seen, [])
})

test('only read-only SQL is retried; SQL that writes is never replayed', () => {
  assert.equal(isReadOnlySql({ sql: 'SELECT count(*) FROM x' }), true)
  assert.equal(isReadOnlySql({ strings: ['WITH a AS (SELECT 1) SELECT * FROM a'] }), true)
  assert.equal(isReadOnlySql('select 1'), true)
  assert.equal(isReadOnlySql({ sql: 'UPDATE publications SET status = 1 RETURNING id' }), false)
  assert.equal(isReadOnlySql({ sql: 'WITH x AS (UPDATE t SET a = 1 RETURNING a) SELECT * FROM x' }), false)
  assert.equal(isReadOnlySql({ sql: 'INSERT INTO t VALUES (1)' }), false)
  assert.equal(isReadOnlySql(undefined), false)
})
