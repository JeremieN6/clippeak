// Doit rester le premier import : il charge les reglages de .env.local avant que le reste du code ne lise process.env.
import './loadEnvLocal'
import { prisma } from '../utils/prisma'
import { runClipWorker } from '../utils/clipping/clipQueue'
import { createPrismaClipQueueStore } from '../utils/clipping/prismaClipQueueStore'
import { retrying } from '../utils/clipping/dbRetry'
import { commandWorks, hasBlockingIssue, REQUIRED_SCHEMA, runPreflight } from '../utils/clipping/preflight'
import { analysisStep, liveAnalysisStep } from './analysis'
import { notifyStep } from './notify'
import { publishStep } from './publish'
import { blockedVodsReadable, purgeSourcesStep, vodAccessStep } from './vodAccess'
import { bellStep } from './bell'
import { retentionStep } from './retention'
import { invitationWavesStep } from './invitationWaves'
import { autoOpenStep } from './autoOpen'
import { referenceStep } from './reference'
import { similarityScanStep } from './similarityScan'
import { contentDetectionStep } from './contentDetection'
import { markersStep } from './markers'
import { longAnalysisStep } from './longAnalysis'
import { renderClip } from './render'
import { startMetrics } from './metrics'
import { createBusyTracker, createIdleGate, DEFAULT_FALLBACK_MS } from '../utils/clipping/idleGate'
import { readWakeMtime } from '../utils/wakeSignal'

// Process pm2 separe du serveur Nuxt : un rendu video ne doit jamais bloquer le site.
let stopping = false
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    console.info(`[worker] ${signal} recu : arret apres la tache en cours`)
    stopping = true
  })
}

const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))

async function missingSchema(): Promise<string[]> {
  const rows = await prisma.$queryRaw<Array<{ table_name: string, column_name: string }>>`
    SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = 'public'`
  const present = new Set(rows.map(r => `${r.table_name}.${r.column_name}`))
  return REQUIRED_SCHEMA.filter(r => !present.has(`${r.table}.${r.column}`)).map(r => `${r.table}.${r.column}`)
}

// Attend que l'environnement soit pret au lieu de planter en boucle : migration appliquee, ffmpeg present.
async function waitUntilReady(python: string) {
  let announced = ''
  while (!stopping) {
    try {
      const issues = await runPreflight({ missingSchema, commandWorks, python })
      const key = JSON.stringify(issues)
      if (key !== announced) {
        announced = key
        for (const issue of issues) (issue.level === 'error' ? console.error : console.warn)(`[worker] ${issue.message}`)
      }
      if (!hasBlockingIssue(issues)) return
    } catch (error) {
      console.error('[worker] verification de l\'environnement impossible', error)
    }
    await sleep(60_000)
  }
}

// Rythme du worker quand il y a du travail (ou qu'il vient d'en finir) : une lecture de la file toutes les 20 secondes.
const pollMs = Math.max(5, Number(process.env.WORKER_POLL_SEC) || 20) * 1000
// Au repos (rien a faire), Neon ne dort que si la base n'est plus interrogee : le worker n'y touche alors que sur un signal du site, a l'heure
// d'une publication programmee, ou pour un controle de secours (30 minutes). WORKER_QUIET_MODE=0 remet l'ancien sondage permanent.
const quietMode = process.env.WORKER_QUIET_MODE !== '0'
const fallbackMs = Math.max(60, Number(process.env.WORKER_IDLE_FALLBACK_SEC) || DEFAULT_FALLBACK_MS / 1000) * 1000
// Apres un travail, on garde le rythme normal quelques minutes (chaque etape a son delai interne d'environ une minute).
const BUSY_AFTER_WORK_MS = 3 * 60_000

const dbQueries = retrying({
  // Prochaine publication programmee dans le futur : seule echeance connue a l'avance.
  async nextDueAt(): Promise<number | null> {
    const next = await prisma.publication.findFirst({ where: { status: 'scheduled', scheduledAt: { gt: new Date() } }, orderBy: { scheduledAt: 'asc' }, select: { scheduledAt: true } })
    return next ? next.scheduledAt.getTime() : null
  },
  async liveNow(): Promise<boolean> {
    return Boolean(await prisma.vod.findFirst({ where: { status: 'live' }, select: { id: true } }))
  }
}, { onRetry: (error, attempt) => console.warn(`[worker] base injoignable (tentative ${attempt}), nouvel essai`) })

async function main() {
  console.info('[worker] demarrage')
  await waitUntilReady(process.env.WHISPER_PYTHON || (process.platform === 'win32' ? 'python' : 'python3'))
  if (stopping) return
  const busy = createBusyTracker()
  busy.markBusy(BUSY_AFTER_WORK_MS) // au demarrage : quelques tours au rythme normal
  // Mesure de capacite (charge, memoire, files) toutes les minutes, meme pendant un rendu. Au repos, elle reste en memoire (voir metrics.ts).
  const metrics = startMetrics({ buffered: quietMode, isBusy: () => busy.isBusy() })
  const idleWait = quietMode
    ? createIdleGate({
      now: Date.now,
      sleep,
      wakeMtime: readWakeMtime,
      busy,
      nextDueAt: dbQueries.nextDueAt,
      liveNow: dbQueries.liveNow,
      // Controle chez Twitch sans base : un echec reseau ne doit jamais reveiller la base ni arreter le repos.
      externalCheck: async () => { try { return await blockedVodsReadable() } catch { return false } },
      flush: metrics.flush,
      shouldStop: () => stopping,
      log: (message, detail) => console.warn('[worker]', message, detail instanceof Error ? detail.message : detail ?? '')
    }, { pollMs, fallbackMs })
    : undefined
  const summary = await runClipWorker({
    store: retrying(createPrismaClipQueueStore(prisma), { onRetry: (error, attempt) => console.warn(`[worker] base injoignable (tentative ${attempt}), nouvel essai`) }),
    render: async (job) => {
      busy.markBusy(BUSY_AFTER_WORK_MS)
      try { return await renderClip(job) } finally { busy.markBusy(BUSY_AFTER_WORK_MS) }
    },
    // Quand la file de rendu est vide : publication echue, VOD terminee, puis tranche de live, puis notification de lot.
    idleTask: async () => {
      const worked = await runIdleSteps()
      if (worked) busy.markBusy(BUSY_AFTER_WORK_MS)
      return worked
    },
    pollMs,
    idleWait,
    shouldStop: () => stopping,
    log: (message, detail) => (detail === undefined ? console.info('[worker]', message) : console.error('[worker]', message, detail))
  })
  metrics.stop()
  await metrics.flush().catch(() => {})
  console.info('[worker] arret propre', summary)
}

// Les taches de fond, dans l'ordre : la premiere qui travaille arrete le tour.
const runIdleSteps = async () => (await publishStep()) || (await vodAccessStep()) || (await referenceStep()) || (await analysisStep()) || (await liveAnalysisStep()) || (await bellStep()) || (await notifyStep()) || (await markersStep()) || (await longAnalysisStep()) || (await contentDetectionStep()) || (await similarityScanStep()) || (await purgeSourcesStep()) || (await retentionStep()) || (await invitationWavesStep()) || (await autoOpenStep())

main()
  .catch((error) => {
    console.error('[worker] erreur fatale', error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
