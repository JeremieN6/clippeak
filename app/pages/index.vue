<script setup lang="ts">
import LandingNavbar from '../components/landing/sections/LandingNavbar.vue'
import LandingHero from '../components/landing/sections/LandingHero.vue'
import LandingHowItWorks from '../components/landing/sections/LandingHowItWorks.vue'
import LandingFeatures from '../components/landing/sections/LandingFeatures.vue'
import LandingOffers from '../components/landing/sections/LandingOffers.vue'
import LandingFaq from '../components/landing/sections/LandingFaq.vue'
import LandingFinalCta from '../components/landing/sections/LandingFinalCta.vue'
import LandingFooter from '../components/landing/sections/LandingFooter.vue'

const sectionIds = {
  how: 'how-it-works',
  features: 'features',
  offers: 'offers',
  faq: 'faq',
  cta: 'cta-final'
}

const navLinks = [
  { href: '/try-now', label: 'Voir la démo' },
  { href: `#${sectionIds.features}`, label: 'Le montage' },
  { href: `#${sectionIds.how}`, label: 'Comment ça marche' },
  { href: `#${sectionIds.offers}`, label: 'Offres' },
  { href: `#${sectionIds.faq}`, label: 'FAQ' }
]

useSeoMeta({
  title: 'Clippeak : tes meilleurs moments Twitch, en clips verticaux',
  description: 'Clippeak écoute tes lives Twitch, repère les meilleurs moments et prépare des clips verticaux avec titre et sous-titres. Tu valides, puis tu publies. Bêta sur invitation.',
  ogTitle: 'Clippeak : tes meilleurs moments Twitch, en clips verticaux',
  ogDescription: 'Des clips verticaux prêts à valider, tirés de tes lives Twitch. Bêta sur invitation, gratuite : 2 lives découpés par mois.',
  ogType: 'website',
  twitterCard: 'summary'
})

// Fond uni sur la landing seulement : le halo violet et le grain sont globaux (main.css), les autres pages les gardent.
useHead({ bodyAttrs: { class: 'page-landing' } })
</script>

<template>
  <main class="mx-auto w-full max-w-6xl px-5 pb-12 pt-6 sm:px-8 sm:pt-8">
    <LandingNavbar :links="navLinks" primary-href="/connexion" />

    <LandingHero primary-href="/connexion" secondary-href="/try-now" />

    <section :id="sectionIds.how" class="mt-16 scroll-mt-24 sm:mt-24">
      <LandingHowItWorks />
    </section>

    <section :id="sectionIds.features" class="mt-16 scroll-mt-24 sm:mt-24">
      <LandingFeatures />
    </section>

    <section :id="sectionIds.offers" class="mt-16 scroll-mt-24 sm:mt-24">
      <LandingOffers />
    </section>

    <section :id="sectionIds.faq" class="mt-16 scroll-mt-24 sm:mt-24">
      <LandingFaq />
    </section>

    <section :id="sectionIds.cta" class="mt-16 scroll-mt-24 sm:mt-24">
      <LandingFinalCta />
    </section>

    <div class="mt-16 sm:mt-24">
      <LandingFooter />
    </div>
  </main>
</template>

<style>
body.page-landing { background: #0c0c11; }
body.page-landing .noise-layer { display: none; }
</style>
