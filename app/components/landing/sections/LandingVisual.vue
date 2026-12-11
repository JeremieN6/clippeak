<script setup lang="ts">
// Illustration de l'accueil, dessinee en code : la frise d'un live, les passages reperes dans ce qui est dit, et le clip vertical tire de l'un d'eux.
// Donnees d'exemple (annoncees comme telles sous l'image), aucune vraie chaine.
const moments = [
  { at: 26, time: '1:24:08', quote: 'Il lui reste un point de vie… non non NON', title: 'Le boss tombe au dernier point de vie' },
  { at: 53, time: '2:03:51', quote: 'Regardez bien, là je gère complètement', title: 'La chute que personne n’a vue venir' },
  { at: 87, time: '3:47:22', quote: 'Un défi ? Vous allez le regretter', title: 'Le chat te lance un défi' }
]
</script>

<template>
  <figure aria-label="Exemple : trois passages d’un live deviennent trois clips verticaux">
    <div class="grid gap-5 rounded-2xl border border-white/10 bg-[#14141b] p-5 sm:grid-cols-[1fr_168px]" aria-hidden="true">
      <div class="flex min-w-0 flex-col">
        <p class="text-sm font-medium text-white">Les bons passages de ton live</p>
        <div class="relative mt-3 h-2 rounded-full bg-white/10">
          <div v-for="m in moments" :key="m.time" class="absolute inset-y-0 w-[5%] -translate-x-1/2 rounded-full bg-clippeak-violetLight" :style="{ left: `${m.at}%` }" />
        </div>

        <ul class="mt-4 divide-y divide-white/10 border-t border-white/10">
          <li v-for="(m, i) in moments" :key="m.time" class="flex gap-3 py-3 text-[13px] leading-5">
            <span class="w-14 flex-none tabular-nums text-clippeak-muted">{{ m.time }}</span>
            <span class="min-w-0">
              <span class="block" :class="i === 0 ? 'text-white' : 'text-white/70'">{{ m.title }}</span>
              <span class="mt-1 block text-clippeak-muted">« {{ m.quote }} »</span>
            </span>
          </li>
        </ul>
      </div>

      <!-- Le clip tire du premier passage : ecran partage contenu / camera, titre en haut, sous-titres mot a mot. -->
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
