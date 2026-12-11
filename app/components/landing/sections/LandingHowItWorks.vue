<script setup lang="ts">
const steps = [
  {
    title: 'Connecte ta chaîne Twitch',
    text: 'Tu te connectes avec Twitch (sur invitation pendant la bêta), tu montres à Clippeak quelques clips qui ont bien marché chez toi et tu règles leur look en quelques questions.'
  },
  {
    title: 'Clippeak découpe ton live',
    text: 'Il transcrit ce que tu dis, repère les passages avec une accroche et une chute, puis monte chacun en clip vertical avec titre et sous-titres.'
  },
  {
    title: 'Tu valides, tu publies',
    text: 'Les clips arrivent par lots de 4 dans ton espace. Tu ajustes un titre si besoin, puis tu les télécharges ou tu les publies sur YouTube Shorts. TikTok et Instagram arrivent.'
  }
]
</script>

<template>
  <section>
    <h2 class="font-display text-3xl font-semibold sm:text-4xl">Comment ça marche</h2>

    <ol class="mt-8 grid gap-8 lg:grid-cols-3">
      <li v-for="(step, index) in steps" :key="step.title" class="border-t border-white/15 pt-5">
        <h3 class="text-lg font-semibold">{{ index + 1 }}. {{ step.title }}</h3>
        <p class="mt-3 text-[15px] leading-7 text-clippeak-muted">{{ step.text }}</p>
      </li>
    </ol>
  </section>
</template>
