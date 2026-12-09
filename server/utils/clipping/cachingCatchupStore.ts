import type { CatchupChannel, CatchupStore } from './vodCatchup.ts'

// Le rattrapage des lives tourne toutes les 5 minutes dans le site et interrogeait la base a chaque passage (liste des chaines, VODs connues,
// directs en cours) : Neon ne pouvait donc jamais dormir. Ces trois reponses ne changent que quand le SITE ecrit (inscription, EventSub, rattrapage
// lui-meme) : on les garde en memoire et on les efface a chaque ecriture concernee (voir wakeSignal.ts, onWrite) ou au bout d'une heure par securite.
// Tant que rien n'a change, un passage ne parle qu'a Twitch.
export interface CachingOptions {
  ttlMs?: number
  now?: () => number
}

export interface CachingCatchupStore extends CatchupStore {
  // `model` : table ecrite (nom Prisma) ; '*' pour une ecriture dont on ne connait pas la table ; sans argument : tout effacer.
  invalidate(model?: string): void
}

const DEFAULT_TTL_MS = 60 * 60_000

export function createCachingCatchupStore(inner: CatchupStore, options: CachingOptions = {}): CachingCatchupStore {
  const ttlMs = options.ttlMs ?? DEFAULT_TTL_MS
  const now = options.now ?? Date.now
  let channels: { at: number, value: CatchupChannel[] } | null = null
  const live = new Map<string, { at: number, value: string[] }>()
  // Une VOD connue de la base le reste : seules les reponses positives sont gardees (une VOD inconnue est cherchee a chaque passage).
  const known = new Set<string>()
  const fresh = (at: number) => now() - at < ttlMs

  return {
    async listAutoClipChannels() {
      if (channels && fresh(channels.at)) return channels.value
      const value = await inner.listAutoClipChannels()
      channels = { at: now(), value }
      return value
    },

    async findKnownVodIds(twitchVodIds) {
      const unknown = twitchVodIds.filter(id => !known.has(id))
      if (unknown.length) for (const id of await inner.findKnownVodIds(unknown)) known.add(id)
      return new Set(twitchVodIds.filter(id => known.has(id)))
    },

    async listLiveVodIds(channelId) {
      const cached = live.get(channelId)
      if (cached && fresh(cached.at)) return cached.value
      const value = await inner.listLiveVodIds(channelId)
      live.set(channelId, { at: now(), value })
      return value
    },

    async upsertVod(vod) {
      await inner.upsertVod(vod)
      known.add(vod.twitchVodId)
      live.clear()
    },

    async markVodEnded(twitchVodId, endedAt) {
      await inner.markVodEnded(twitchVodId, endedAt)
      live.clear()
    },

    invalidate(model) {
      if (model === undefined || model === '*' || model === 'Channel' || model === 'StreamerSettings') channels = null
      if (model === undefined || model === '*' || model === 'Vod') live.clear()
    }
  }
}
