<script setup lang="ts">
import { FREE_LIVES } from '~~/server/utils/clipping/pricing'
import LandingVisual from './LandingVisual.vue'

const props = defineProps<{
  primaryHref: string
  secondaryHref?: string
}>()
</script>

<template>
  <section class="grid items-center gap-12 py-6 sm:py-12 lg:grid-cols-[1fr_1.05fr]">
    <div>
      <h1 class="text-balance font-display text-[2rem] font-semibold leading-[1.15] sm:text-5xl sm:leading-[1.12]">
        Tes lives Twitch, découpés en clips verticaux
      </h1>

      <p class="mt-5 max-w-xl text-base leading-7 text-clippeak-muted sm:text-lg sm:leading-8">
        Clippeak écoute ton live, repère tes meilleurs moments et en fait des clips avec titre et sous-titres. Tu les valides un par un, rien ne part sans ton accord.
      </p>

      <div class="mt-8 flex flex-col gap-3 sm:flex-row">
        <a
          :href="props.primaryHref"
          class="inline-flex h-12 items-center justify-center rounded-[10px] bg-clippeak-violet px-6 text-sm font-semibold text-white transition-colors hover:bg-[#6d28d9]"
          @click="trackEvent('login_clicked', { location: 'hero' })"
        >
          Se connecter avec Twitch
        </a>
        <a
          v-if="props.secondaryHref"
          :href="props.secondaryHref"
          class="inline-flex h-12 items-center justify-center rounded-[10px] border border-white/15 px-6 text-sm font-semibold text-white/90 transition-colors hover:bg-white/5"
          @click="trackEvent('demo_clicked', { location: 'hero' })"
        >
          Voir la démo
        </a>
      </div>

      <p class="mt-4 text-sm text-clippeak-muted">Bêta sur invitation, gratuite : {{ FREE_LIVES }} lives découpés par mois</p>
    </div>

    <LandingVisual />
  </section>
</template>
