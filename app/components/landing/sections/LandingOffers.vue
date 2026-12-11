<script setup lang="ts">
// Tarifs : annuel affiche par defaut (le moins cher), mensuel en un clic. Valeurs dans server/utils/clipping/pricing.ts (a garder identiques
// aux prix Stripe). Sans TVA (franchise en base).
import { CLIPS_PER_PACK, CREATOR_PRICE, FREE_LIVES, MAX_PACKS, yearlySaving } from '~~/server/utils/clipping/pricing'

const yearly = ref(true)
const packs = ref(1)

// Mesure (apres accord seulement, voir analytics.client.ts) : la section a ete lue, le rythme de facturation change, le curseur de packs deplace.
const section = ref<HTMLElement | null>(null)
let seen: IntersectionObserver | null = null
let visible = false
let sent = false
// « Vue » = la section est a l'ecran ET la mesure est autorisee (si le visiteur accepte pendant qu'il la lit, c'est compte a ce moment-la).
const reportView = () => { if (visible && !sent && trackEvent('pricing_viewed')) { sent = true; seen?.disconnect() } }
onMounted(() => {
  if (!section.value || typeof IntersectionObserver === 'undefined') return
  seen = new IntersectionObserver((entries) => {
    visible = entries.some(e => e.isIntersecting)
    reportView()
  }, { threshold: 0.15 })
  seen.observe(section.value)
})
watch(() => getAnalytics(), reportView)
onBeforeUnmount(() => seen?.disconnect())
function setBilling(isYearly: boolean) {
  if (yearly.value === isYearly) return
  yearly.value = isYearly
  trackEvent('pricing_interval_changed', { interval: isYearly ? 'year' : 'month' })
}
const saving = yearlySaving(CREATOR_PRICE.monthly, CREATOR_PRICE.yearly)
const eur = (n: number) => `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(n)} €`

// Curseur de packs : meme prix par pack, donc tout se multiplie par le nombre de packs.
const clips = computed(() => CLIPS_PER_PACK * packs.value)
const perMonth = computed(() => (yearly.value ? saving.perMonth : CREATOR_PRICE.monthly) * packs.value)
const yearTotal = computed(() => CREATOR_PRICE.yearly * packs.value)
const saved = computed(() => saving.saved * packs.value)
const fill = computed(() => `${(packs.value - 1) / (MAX_PACKS - 1) * 100}%`)

// Meme formule des deux cotes : incluse dans Creator, absente de Starter.
const longLine = 'Extraits de VOD (format long 16:9, type YouTube)'
const starterItems = computed(() => [`${FREE_LIVES} lives par mois, découpés en entier`, 'Aucun filigrane', 'Détection des moments forts et montage vertical', 'Validation par lots de 4 clips', 'Téléchargement des clips validés'])
const creatorItems = computed(() => ['Tout ce qui est dans Starter', `Autant de lives que tu veux (au lieu de ${FREE_LIVES})`, longLine, 'Résiliable à tout moment'])
</script>

<template>
  <section ref="section">
    <div class="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div>
        <h2 class="text-balance font-display text-3xl font-semibold sm:text-4xl">Tu paies des clips, pas des heures de live</h2>
        <p class="mt-4 max-w-xl text-[15px] leading-7 text-clippeak-muted">Gratuit pendant la bêta, sur invitation. L’offre payante servira quand il te faudra plus de clips.</p>
      </div>

      <div class="inline-flex self-start rounded-[12px] border border-white/10 p-1 md:self-auto" role="radiogroup" aria-label="Rythme de facturation">
        <button type="button" role="radio" :aria-checked="yearly" class="h-10 rounded-lg px-4 text-sm font-medium transition-colors" :class="yearly ? 'bg-white/10 text-white' : 'text-white/60 hover:text-white'" @click="setBilling(true)">
          Annuel
        </button>
        <button type="button" role="radio" :aria-checked="!yearly" class="h-10 rounded-lg px-4 text-sm font-medium transition-colors" :class="!yearly ? 'bg-white/10 text-white' : 'text-white/60 hover:text-white'" @click="setBilling(false)">
          Mensuel
        </button>
      </div>
    </div>

    <div class="mt-8 grid overflow-hidden rounded-2xl border border-white/10 bg-[#14141b] md:grid-cols-2">
      <article class="flex flex-col p-6 sm:p-8">
        <h3 class="text-lg font-semibold">Starter</h3>
        <p class="mt-4 font-display text-4xl font-semibold tabular-nums">0 €<span class="ml-2 text-base font-normal text-clippeak-muted">par mois</span></p>
        <p class="mt-2 text-sm text-clippeak-muted">Pendant toute la bêta</p>

        <ul class="mb-8 mt-6 flex flex-col gap-3 border-t border-white/10 pt-6 text-[15px] leading-6 text-white/90">
          <li v-for="item in starterItems" :key="item" class="flex items-start gap-3">
            <svg class="mt-1 flex-none text-clippeak-muted" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
            <span>{{ item }}</span>
          </li>
          <!-- Argument de l'offre payante : les extraits longs ne sont pas dans le gratuit (reserve cote serveur). -->
          <li class="flex items-start gap-3 text-white/45">
            <svg class="mt-1 flex-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 12h12" /></svg>
            <span><span class="line-through">{{ longLine }}</span> <span class="sr-only">(non inclus)</span></span>
          </li>
        </ul>

        <a href="/connexion" @click="trackEvent('login_clicked', { location: 'pricing' })" class="mt-auto inline-flex h-12 items-center justify-center rounded-[10px] bg-clippeak-violet px-5 text-sm font-semibold text-white transition-colors hover:bg-[#6d28d9]">
          Se connecter avec Twitch
        </a>
      </article>

      <article class="flex flex-col border-t border-white/10 p-6 sm:p-8 md:border-l md:border-t-0">
        <h3 class="text-lg font-semibold">Creator</h3>
        <p class="mt-4 font-display text-4xl font-semibold tabular-nums">
          {{ eur(perMonth) }}<span class="ml-2 text-base font-normal text-clippeak-muted">par mois</span>
        </p>
        <p v-if="yearly" class="mt-2 text-sm text-clippeak-muted">{{ eur(yearTotal) }} facturés par an, soit {{ eur(saved) }} de moins qu’au mois</p>
        <p v-else class="mt-2 text-sm text-clippeak-muted">Sans engagement. En annuel, {{ eur(saved) }} de moins par an</p>

        <div class="mt-6 border-t border-white/10 pt-6">
          <div class="flex items-baseline justify-between gap-3 text-sm">
            <span class="font-semibold text-white" aria-live="polite">{{ clips }} clips par mois</span>
            <span class="text-clippeak-muted">{{ packs }} pack{{ packs > 1 ? 's' : '' }} de {{ CLIPS_PER_PACK }}</span>
          </div>
          <input v-model.number="packs" type="range" @change="trackEvent('pricing_packs_changed', { packs })" min="1" :max="MAX_PACKS" step="1" class="pack-range mt-3 w-full" :style="{ '--fill': fill }" aria-label="Nombre de clips par mois" :aria-valuetext="`${clips} clips par mois`">
          <div class="mt-2 flex justify-between text-xs tabular-nums text-clippeak-muted" aria-hidden="true">
            <span v-for="n in MAX_PACKS" :key="n" :class="n === packs ? 'text-white' : ''">{{ n * CLIPS_PER_PACK }}</span>
          </div>
        </div>

        <ul class="mb-8 mt-6 flex flex-col gap-3 text-[15px] leading-6 text-white/90">
          <li v-for="item in creatorItems" :key="item" class="flex items-start gap-3">
            <svg class="mt-1 flex-none text-clippeak-muted" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
            <span>{{ item }}</span>
          </li>
        </ul>

        <button type="button" disabled class="mt-auto h-12 rounded-[10px] border border-white/10 px-5 text-sm font-semibold text-white/50">
          Bientôt disponible
        </button>
      </article>
    </div>

    <p class="mt-4 text-xs text-clippeak-muted">Prix en euros. TVA non applicable, art. 293 B du CGI</p>
  </section>
</template>

<style scoped>
/* Curseur de packs : une barre de progression violette jusqu'au pouce (--fill), pouce blanc de 24 px (zone de toucher confortable). */
.pack-range { -webkit-appearance: none; appearance: none; height: 8px; border-radius: 999px; cursor: pointer; background: linear-gradient(to right, #9f67ff var(--fill), rgba(255, 255, 255, 0.18) var(--fill)); }
.pack-range::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 24px; height: 24px; border-radius: 50%; background: #fff; border: 3px solid #7c3aed; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4); }
.pack-range::-moz-range-thumb { width: 18px; height: 18px; border-radius: 50%; background: #fff; border: 3px solid #7c3aed; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4); }
.pack-range::-moz-range-track { height: 8px; border-radius: 999px; background: transparent; }
.pack-range:focus-visible { outline: 2px solid #b9a0ff; outline-offset: 6px; }
</style>
