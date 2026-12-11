<script setup lang="ts">
// Illustration de l'accueil, dessinee en code : l'activite du chat pendant un live, les pics reperes, et le clip vertical tire d'un pic.
// Donnees d'exemple (annoncees comme telles sous l'image), aucune vraie chaine.
const WIDTH = 320
const HEIGHT = 96
const activity = [14, 18, 12, 20, 16, 22, 17, 38, 86, 52, 24, 18, 21, 15, 19, 26, 20, 17, 23, 60, 34, 18, 14, 22, 19, 25, 18, 30, 72, 40, 21, 16, 19]
const x = (i: number) => (i / (activity.length - 1)) * WIDTH
const y = (v: number) => HEIGHT - v
const line = activity.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v)}`).join(' ')

const moments = [
  { index: 8, time: '1:24:08', title: 'Le boss tombe au dernier point de vie' },
  { index: 19, time: '2:03:51', title: 'La chute que personne n’a vue venir' },
  { index: 28, time: '3:47:22', title: 'Le chat te lance un défi' }
]
</script>

<template>
  <figure aria-label="Exemple : trois pics du chat deviennent trois clips verticaux">
    <div class="grid gap-5 rounded-2xl border border-white/10 bg-[#14141b] p-5 sm:grid-cols-[1fr_168px]" aria-hidden="true">
      <div class="flex min-w-0 flex-col">
        <p class="text-sm font-medium text-white">Activité du chat pendant le live</p>
        <svg :viewBox="`0 -8 ${WIDTH} ${HEIGHT + 8}`" class="mt-3 w-full overflow-visible">
          <rect v-for="m in moments" :key="m.time" :x="x(m.index) - 12" y="-8" width="24" :height="HEIGHT + 8" rx="4" class="fill-clippeak-violet/20" />
          <path :d="line" fill="none" stroke="#8b8c9c" stroke-width="1.5" stroke-linejoin="round" />
          <circle v-for="m in moments" :key="m.time" :cx="x(m.index)" :cy="y(activity[m.index]!)" r="4" class="fill-clippeak-violetLight" />
        </svg>

        <ul class="mt-4 divide-y divide-white/10 border-t border-white/10">
          <li v-for="(m, i) in moments" :key="m.time" class="flex gap-3 py-3 text-[13px] leading-5">
            <span class="w-14 flex-none tabular-nums text-clippeak-muted">{{ m.time }}</span>
            <span :class="i === 0 ? 'text-white' : 'text-white/70'">{{ m.title }}</span>
          </li>
        </ul>
      </div>

      <!-- Le clip tire du premier pic : ecran partage contenu / camera, titre en haut, sous-titres mot a mot. -->
      <div class="mx-auto flex aspect-[9/16] w-[168px] flex-col self-center overflow-hidden rounded-xl border border-white/15 bg-black">
        <div class="relative flex-[1.25] bg-[#26303a]">
          <p class="absolute inset-x-3 top-3 rounded-md bg-white px-2 py-1.5 text-center text-[11px] font-bold leading-4 text-black">Le boss tombe au dernier point de vie</p>
          <div class="absolute inset-x-5 bottom-5 h-2 rounded-full bg-black/50"><div class="h-2 w-[6%] rounded-full bg-[#e5645a]" /></div>
        </div>
        <div class="relative flex-1 bg-[#3a2f2a]">
          <svg viewBox="0 0 100 80" class="absolute bottom-0 left-1/2 h-[82%] -translate-x-1/2 fill-[#7a675c]"><circle cx="50" cy="28" r="18" /><path d="M14 80c2-22 18-30 36-30s34 8 36 30z" /></svg>
          <p class="absolute inset-x-2 -top-3 text-center font-display text-[15px] font-bold uppercase text-white [text-shadow:0_1px_3px_#000]">non non <span class="text-[#ffd84d]">NON</span></p>
        </div>
      </div>
    </div>
    <figcaption class="mt-3 text-center text-[13px] text-clippeak-muted">Exemple d’un live découpé</figcaption>
  </figure>
</template>
