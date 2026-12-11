<script setup lang="ts">
const faqOpen = ref<number | null>(0)

const faqs = [
  {
    q: 'Comment Clippeak sait quels moments clipper ?',
    a: "Surtout grâce à ce que tu dis. Clippeak transcrit ton live, puis une IA le lit pour repérer les passages avec une accroche et une chute. Les réactions de ton chat comptent en plus, mais un chat calme ne t'empêche pas d'avoir des clips."
  },
  {
    q: 'Est-ce que Clippeak fonctionne sur YouTube ?',
    a: "Pour l'instant Clippeak découpe uniquement les lives Twitch. Tu peux publier tes clips sur YouTube Shorts, mais les lives YouTube ne seront pris en charge que dans une version future."
  },
  {
    q: 'Comment avoir accès ?',
    a: "L'accès se fait sur invitation pendant la bêta. Connecte-toi avec Twitch : si ta chaîne n'est pas encore invitée, tu peux réserver ta place."
  },
  {
    q: 'Combien de clips vais-je obtenir ?',
    a: "Clippeak découpe ton live en entier : il garde tous les bons moments, classés par note et présentés par lots de 4, sans limite de clips par live. Le nombre dépend de ce qui se passe dans ton live. En gratuit, tu as 2 lives découpés par mois."
  },
  {
    q: 'Mes données sont-elles conservées ?',
    a: 'Tes clips, tes photos et tes réglages restent dans ton espace tant que ton compte existe. Les vidéos des clips refusés sont supprimées après 14 jours. Tu peux tout exporter ou supprimer toi-même depuis « Mes données ». Les détails sont dans la politique de confidentialité.'
  },
  {
    q: 'C’est gratuit ?',
    a: "Oui, pendant la bêta : 2 lives découpés en entier par mois. Une offre payante arrive ensuite, par packs de 120 clips par mois, en mensuel (19 €) ou en annuel (12 €/mois, soit 144 € par an), résiliable à tout moment."
  }
]

function toggleFaq(index: number) {
  faqOpen.value = faqOpen.value === index ? null : index
}
</script>

<template>
  <section class="grid gap-8 lg:grid-cols-[1fr_1.6fr]">
    <h2 class="font-display text-3xl font-semibold sm:text-4xl">Questions fréquentes</h2>

    <div class="divide-y divide-white/10 border-y border-white/10">
      <article v-for="(item, index) in faqs" :key="item.q">
        <button type="button" class="flex min-h-14 w-full items-center justify-between gap-4 py-4 text-left" :aria-expanded="faqOpen === index" @click="toggleFaq(index)">
          <span class="font-semibold">{{ item.q }}</span>
          <svg class="flex-none text-clippeak-muted" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path :d="faqOpen === index ? 'M5 12h14' : 'M5 12h14M12 5v14'" /></svg>
        </button>
        <p v-if="faqOpen === index" class="pb-5 pr-8 text-[15px] leading-7 text-clippeak-muted">{{ item.a }}</p>
      </article>
    </div>
  </section>
</template>
