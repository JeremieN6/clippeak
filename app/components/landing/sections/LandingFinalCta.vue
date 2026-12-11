<template>
  <section class="rounded-2xl border border-white/10 bg-[#14141b] p-6 sm:p-10 lg:flex lg:items-center lg:justify-between lg:gap-10">
    <div>
      <h2 class="text-balance font-display text-2xl font-semibold sm:text-3xl">Essaie sur ton prochain live</h2>
      <p class="mt-3 max-w-xl text-[15px] leading-7 text-clippeak-muted">Connecte-toi avec Twitch. Si ta chaîne n’est pas encore invitée, tu peux réserver ta place.</p>
    </div>
    <div class="mt-6 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:flex-none">
      <a href="/connexion" @click="trackEvent('login_clicked', { location: 'final_cta' })" class="inline-flex h-12 items-center justify-center rounded-[10px] bg-clippeak-violet px-6 text-sm font-semibold text-white transition-colors hover:bg-[#6d28d9]">
        Se connecter avec Twitch
      </a>
      <a href="/try-now" @click="trackEvent('demo_clicked', { location: 'final_cta' })" class="inline-flex h-12 items-center justify-center rounded-[10px] border border-white/15 px-6 text-sm font-semibold text-white/90 transition-colors hover:bg-white/5">
        Voir la démo
      </a>
    </div>
  </section>
</template>
