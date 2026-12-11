<script setup lang="ts">
const features = [
  { title: 'Le moment', text: 'Une IA lit tout ce que tu as dit et cherche les passages qui tiennent tout seuls : une blague, une histoire, un coup de gueule. Si ton chat réagit au même moment, c’est un point en plus.' },
  { title: 'La coupe', text: 'Le clip commence au début d’une phrase et se termine après la chute, sans couper au milieu.' },
  { title: 'Le montage', text: 'Format 9:16 avec titre, sous-titres mot par mot et zoom d’ouverture, selon le style que tu as choisi.' },
  { title: 'La publication', text: 'Tu valides chaque clip, puis tu le télécharges ou tu le publies sur YouTube Shorts, tout de suite ou à l’heure que tu choisis.' }
]
</script>

<template>
  <section class="grid gap-8 lg:grid-cols-[1fr_1.6fr]">
    <div>
      <h2 class="text-balance font-display text-3xl font-semibold sm:text-4xl">Ce que Clippeak fait sur chaque clip</h2>
      <p class="mt-4 max-w-sm text-[15px] leading-7 text-clippeak-muted">Revoir six heures de VOD pour retrouver trente secondes, puis les remonter à la main.</p>
    </div>

    <dl class="divide-y divide-white/10 border-y border-white/10">
      <div v-for="item in features" :key="item.title" class="grid gap-2 py-5 sm:grid-cols-[10rem_1fr] sm:gap-6">
        <dt class="font-semibold">{{ item.title }}</dt>
        <dd class="text-[15px] leading-7 text-clippeak-muted">{{ item.text }}</dd>
      </div>
    </dl>
  </section>
</template>
