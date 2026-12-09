import test from 'node:test'
import assert from 'node:assert/strict'
import { createSampleBuffer } from './sampleBuffer.ts'
import type { Sample } from './capacity.ts'

const sample = (load1: number): Sample => ({ load1, load5: load1, cores: 2, memTotalMb: 8000, memFreeMb: 4000, clipsQueued: 0, clipsRendering: 0, analysesQueued: 0, analysesRunning: 0, oldestWaitSec: null })

test('drain returns every sample with its own time, oldest first, and empties the buffer', () => {
  const buffer = createSampleBuffer()
  buffer.push(sample(0.1), new Date('2026-12-10T10:00:00Z'))
  buffer.push(sample(0.2), new Date('2026-12-10T10:01:00Z'))
  const out = buffer.drain()
  assert.deepEqual(out.map(o => o.sample.load1), [0.1, 0.2])
  assert.equal(out[1].at.toISOString(), '2026-12-10T10:01:00.000Z')
  assert.equal(buffer.size(), 0)
})

test('a failed save puts the samples back in front of newer ones', () => {
  const buffer = createSampleBuffer()
  buffer.push(sample(1))
  const taken = buffer.drain()
  buffer.push(sample(2))
  buffer.restore(taken)
  assert.deepEqual(buffer.drain().map(o => o.sample.load1), [1, 2])
})

test('the buffer is capped: a long outage keeps only the most recent samples', () => {
  const buffer = createSampleBuffer(3)
  for (let i = 1; i <= 5; i++) buffer.push(sample(i))
  assert.deepEqual(buffer.drain().map(o => o.sample.load1), [3, 4, 5])
})
