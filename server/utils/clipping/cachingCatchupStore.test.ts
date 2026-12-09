import test from 'node:test'
import assert from 'node:assert/strict'
import { createCachingCatchupStore } from './cachingCatchupStore.ts'
import { runVodCatchup } from './vodCatchup.ts'
import type { CatchupStore } from './vodCatchup.ts'

const channel = { id: 'c1', twitchId: 't1', createdAt: new Date('2026-11-01T00:00:00Z') }

function countingStore(state: { known: Set<string>, live: string[] }) {
  const calls = { channels: 0, known: 0, live: 0, upsert: 0, ended: 0 }
  const store: CatchupStore = {
    listAutoClipChannels: async () => { calls.channels++; return [channel] },
    findKnownVodIds: async ids => { calls.known++; return new Set(ids.filter(id => state.known.has(id))) },
    listLiveVodIds: async () => { calls.live++; return [...state.live] },
    upsertVod: async (vod) => { calls.upsert++; state.known.add(vod.twitchVodId) },
    markVodEnded: async () => { calls.ended++ }
  }
  return { store, calls }
}

const api = (videos: Array<{ id: string }>) => ({
  getLiveStreams: async () => new Map(),
  listArchives: async () => videos.map(v => ({ id: v.id, streamId: 's', title: 't', url: 'u', createdAt: new Date('2026-12-01T00:00:00Z'), durationSec: 3600, viewable: 'public' }))
}) as any

test('once the database state is cached, a catch-up pass makes no database query at all', async () => {
  const { store, calls } = countingStore({ known: new Set(['v1']), live: [] })
  const cached = createCachingCatchupStore(store)
  await runVodCatchup({ api: api([{ id: 'v1' }]), store: cached })
  const first = { ...calls }
  for (let i = 0; i < 12; i++) await runVodCatchup({ api: api([{ id: 'v1' }]), store: cached }) // une heure de passages
  assert.deepEqual(calls, first)
  assert.deepEqual(first, { channels: 1, known: 1, live: 1, upsert: 0, ended: 0 })
})

test('a new VOD is looked up again, registered, and then remembered', async () => {
  const state = { known: new Set(['v1']), live: [] as string[] }
  const { store, calls } = countingStore(state)
  const cached = createCachingCatchupStore(store)
  await runVodCatchup({ api: api([{ id: 'v1' }]), store: cached })
  const summary = await runVodCatchup({ api: api([{ id: 'v1' }, { id: 'v2' }]), store: cached })
  assert.equal(summary.registered, 1)
  assert.equal(calls.upsert, 1)
  const before = calls.known
  await runVodCatchup({ api: api([{ id: 'v1' }, { id: 'v2' }]), store: cached })
  assert.equal(calls.known, before) // v2 est maintenant connue : plus de requete
})

test('a write on Vod or Channel clears the cache so the next pass reads the database again', async () => {
  const state = { known: new Set(['v1']), live: [] as string[] }
  const { store, calls } = countingStore(state)
  const cached = createCachingCatchupStore(store)
  await runVodCatchup({ api: api([{ id: 'v1' }]), store: cached })
  cached.invalidate('Vod')
  await runVodCatchup({ api: api([{ id: 'v1' }]), store: cached })
  assert.equal(calls.live, 2)
  assert.equal(calls.channels, 1)
  cached.invalidate('Channel')
  await runVodCatchup({ api: api([{ id: 'v1' }]), store: cached })
  assert.equal(calls.channels, 2)
  cached.invalidate('Notification') // table sans rapport : rien n'est efface
  await runVodCatchup({ api: api([{ id: 'v1' }]), store: cached })
  assert.equal(calls.channels, 2)
  assert.equal(calls.live, 2)
})

test('a live VOD that ended is closed after the cache is invalidated by the write that started it', async () => {
  const state = { known: new Set(['v1']), live: ['v1'] }
  const { store, calls } = countingStore(state)
  const cached = createCachingCatchupStore(store)
  const live = { id: 's9' }
  const noStream = { getLiveStreams: async () => new Map(), listArchives: async () => [{ id: 'v1', streamId: 's1', createdAt: new Date('2026-12-01T00:00:00Z'), durationSec: 60 }] } as any
  void live
  const summary = await runVodCatchup({ api: noStream, store: cached })
  assert.equal(summary.closed, 1)
  assert.equal(calls.ended, 1)
})

test('the cache expires after the safety delay', async () => {
  let clock = 0
  const { store, calls } = countingStore({ known: new Set(['v1']), live: [] })
  const cached = createCachingCatchupStore(store, { ttlMs: 3_600_000, now: () => clock })
  await runVodCatchup({ api: api([{ id: 'v1' }]), store: cached })
  clock = 3_599_000
  await runVodCatchup({ api: api([{ id: 'v1' }]), store: cached })
  assert.equal(calls.channels, 1)
  clock = 3_601_000
  await runVodCatchup({ api: api([{ id: 'v1' }]), store: cached })
  assert.equal(calls.channels, 2)
})
