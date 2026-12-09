import { open, stat, utimes } from 'node:fs/promises'
import { join } from 'node:path'
import type { PrismaClient } from '@prisma/client'
import { dataDir } from './clipping/dataDir.ts'
import { withDbRetry } from './clipping/dbRetry.ts'

// Signal local entre le site et le worker (meme serveur) : le site « touche » un fichier quand il ecrit quelque chose que le worker doit traiter ;
// le worker regarde ce fichier (aucune requete a la base) et ne l'interroge que quand il a une raison de le faire. C'est ce qui permet a Neon
// de se mettre en veille quand il n'y a rien a faire : tant que la base est sollicitee moins de 5 minutes d'intervalle, elle ne dort jamais.
export const WAKE_FILE = '.wake'
export const wakeFilePath = () => join(dataDir(), WAKE_FILE)

// Tables dont le worker traite les lignes (rendus, VODs, publications, analyses, references, reglages qui changent les plafonds). Les sessions,
// retours, notifications, feuille de route et mesures n'y sont pas : ils ne demandent rien au worker.
const WATCHED_MODELS = new Set([
  'Channel', 'StreamerSettings', 'ChannelBilling', 'PlatformConnection',
  'Vod', 'VodTranscript', 'Moment', 'ClipJob', 'Publication',
  'ReferenceClip', 'ReferenceItem', 'LongProposal', 'LongAnalysis'
])
const WRITE_OPERATIONS = new Set(['create', 'createMany', 'createManyAndReturn', 'update', 'updateMany', 'upsert', 'delete', 'deleteMany'])
const READ_OPERATIONS = new Set(['findFirst', 'findFirstOrThrow', 'findUnique', 'findUniqueOrThrow', 'findMany', 'count', 'aggregate', 'groupBy'])

const DEBOUNCE_MS = 1_000
let lastTouch = 0
let trailing: ReturnType<typeof setTimeout> | null = null

async function writeTouch(): Promise<void> {
  const path = wakeFilePath()
  const now = new Date()
  try {
    await utimes(path, now, now)
  } catch {
    try {
      // Le fichier n'existe pas encore : on le cree (sans jamais creer le dossier de donnees).
      await (await open(path, 'a')).close()
      await utimes(path, now, now)
    } catch { /* pas de dossier de donnees : le worker retombera sur son controle de secours */ }
  }
}

// Reveille le worker. Ne bloque jamais l'appelant et n'echoue jamais. Les appels rapproches sont regroupes (un seul fichier touche par seconde),
// avec une touche de FIN de fenetre : un ecrit survenu juste apres la precedente n'est jamais manque.
export function touchWake(): void {
  const now = Date.now()
  if (now - lastTouch >= DEBOUNCE_MS) {
    lastTouch = now
    void writeTouch()
    return
  }
  if (trailing) return
  trailing = setTimeout(() => {
    trailing = null
    lastTouch = Date.now()
    void writeTouch()
  }, DEBOUNCE_MS - (now - lastTouch))
  trailing.unref?.()
}

// Dernier signal recu (millisecondes), 0 si aucun.
export async function readWakeMtime(): Promise<number> {
  try {
    return (await stat(wakeFilePath())).mtimeMs
  } catch {
    return 0
  }
}

// Ecouteurs d'ecriture (invalidation de caches du site).
type WriteListener = (model: string) => void
const listeners = new Set<WriteListener>()
export function onWrite(listener: WriteListener): () => void {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
function notifyWrite(model: string) {
  for (const listener of listeners) {
    try { listener(model) } catch { /* un ecouteur ne doit jamais faire echouer une ecriture */ }
  }
}

// Texte SQL d'un appel $queryRaw (modele etiquete : objet Sql ; texte : premier argument).
export function isReadOnlySql(args: unknown): boolean {
  const first = Array.isArray(args) ? args[0] : args
  const text = typeof first === 'string'
    ? first
    : String((first as { sql?: string, strings?: readonly string[] } | null)?.sql ?? (first as { strings?: readonly string[] } | null)?.strings?.join('?') ?? '')
  return /^\s*(select|with)\b/i.test(text) && !/\b(insert|update|delete|merge)\b/i.test(text)
}

// Branche le site : toute ecriture sur une table suivie touche le fichier de signal (et previent les ecouteurs). Ajoute aussi une nouvelle
// tentative sur les LECTURES quand la base se reveille (premiere requete apres une veille) : le site ne voit jamais l'erreur de reveil.
export function withWakeSignal(client: PrismaClient): PrismaClient {
  const retryReads = <T>(operation: () => Promise<T>) => withDbRetry(operation, { delaysMs: [400, 1_200, 3_000] })
  return client.$extends({
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          if (READ_OPERATIONS.has(operation)) return retryReads(() => query(args))
          const result = await query(args)
          if (WRITE_OPERATIONS.has(operation) && WATCHED_MODELS.has(model)) {
            touchWake()
            notifyWrite(model)
          }
          return result
        }
      },
      // SQL ecrit a la main : on ne sait pas quelle table est touchee, donc toute ecriture reveille le worker.
      async $executeRaw({ args, query }) {
        const result = await query(args)
        touchWake()
        notifyWrite('*')
        return result
      },
      async $executeRawUnsafe({ args, query }) {
        const result = await query(args)
        touchWake()
        notifyWrite('*')
        return result
      },
      // SQL ecrit a la main qui LIT seulement : meme nouvelle tentative que les lectures. Un SQL qui ecrit (UPDATE ... RETURNING) n'est jamais rejoue.
      async $queryRaw({ args, query }) {
        return isReadOnlySql(args) ? retryReads(() => query(args)) : query(args)
      }
    }
  }) as unknown as PrismaClient
}
