<script setup lang="ts">
const link = 'text-sm text-clippeak-muted transition-colors hover:text-white'
</script>

<template>
  <footer class="relative z-10 border-t border-white/10 pt-10">
    <div class="grid gap-10 sm:grid-cols-[1.6fr_1fr_1fr]">
      <div>
        <div class="inline-flex items-center gap-3">
          <BrandMark class="h-10 w-10" />
          <span class="font-display text-lg font-semibold text-white">Clippeak</span>
        </div>
        <p class="mt-4 max-w-xs text-sm leading-6 text-clippeak-muted">Les lives Twitch découpés en clips verticaux, prêts à valider</p>
      </div>

      <nav aria-label="Pied de page">
        <h3 class="mb-4 text-sm font-semibold text-white">Navigation</h3>
        <ul class="space-y-3">
          <li><a href="/" :class="link">Accueil</a></li>
          <li><a href="/#how-it-works" :class="link">Comment ça marche</a></li>
          <li><a href="/#features" :class="link">Le montage</a></li>
          <li><a href="/#offers" :class="link">Tarifs</a></li>
          <li><a href="/try-now" :class="link" @click="trackEvent('demo_clicked', { location: 'footer' })">Voir la démo</a></li>
        </ul>
      </nav>

      <div>
        <h3 class="mb-4 text-sm font-semibold text-white">Légal</h3>
        <ul class="space-y-3">
          <li><a href="/conditions#editeur" :class="link">Mentions légales</a></li>
          <li><a href="/confidentialite" :class="link">Politique de confidentialité</a></li>
          <li><a href="/conditions" :class="link">Conditions d’utilisation</a></li>
          <li><ClientOnly><button type="button" class="p-0" :class="link" @click="useConsent().reopen()">Gérer mes cookies</button></ClientOnly></li>
          <li><a href="mailto:contact.clippeak@sassify.fr" :class="link">Contact</a></li>
        </ul>
      </div>
    </div>

    <p class="mt-10 border-t border-white/10 pt-6 text-sm text-clippeak-muted">© 2026 Clippeak. Tous droits réservés</p>
  </footer>
</template>
