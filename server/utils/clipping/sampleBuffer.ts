import type { Sample } from './capacity.ts'

// Mesures de capacite mises de cote en memoire pendant que la base dort, puis enregistrees d'un coup (avec leur vraie heure) au prochain reveil.
// Une mesure par minute continue donc comme avant, mais sans reveiller Neon toutes les minutes.
export interface PendingSample { at: Date, sample: Sample }

export interface SampleBuffer {
  push(sample: Sample, at?: Date): void
  // Retire et renvoie tout ce qui attend.
  drain(): PendingSample[]
  // Remet des mesures en tete de file (l'enregistrement a echoue) ; au-dela de `max`, les plus anciennes sont abandonnees.
  restore(items: PendingSample[]): void
  size(): number
}

export function createSampleBuffer(max = 24 * 60): SampleBuffer {
  let items: PendingSample[] = []
  const trim = () => { if (items.length > max) items = items.slice(items.length - max) }
  return {
    push(sample, at = new Date()) { items.push({ at, sample }); trim() },
    drain() { const out = items; items = []; return out },
    restore(older) { items = [...older, ...items]; trim() },
    size() { return items.length }
  }
}
