// Portier du worker au repos. Avant : quand il n'y avait rien a faire, le worker interrogeait la base toutes les 20 secondes, donc Neon (qui
// s'endort apres 5 minutes sans requete) ne dormait jamais et consommait ses 100 heures de calcul gratuites en deux semaines.
// Maintenant : quand il n'y a rien a faire, le worker ne regarde que des choses locales (un fichier de signal, l'horloge) et ne touche la base
// que pour une vraie raison :
//   1. un signal du site (une ecriture utile : nouvelle VOD, clip a refaire, publication, reglage...) ;
//   2. l'heure d'une publication programmee (la seule echeance connue a l'avance) ;
//   3. un controle externe positif sans base (ex. une VOD reservee aux abonnes devient lisible) ;
//   4. un controle de secours (30 minutes par defaut) qui rattrape tout le reste : quotas du mois, nouvelle tentative apres un echec...
// Tant qu'il y a du travail (rendu en cours, direct en cours, ou tout juste fini), le rythme d'avant est conserve : rien ne ralentit.

export interface BusyTracker {
  markBusy(ms: number): void
  isBusy(): boolean
}

export function createBusyTracker(now: () => number = Date.now): BusyTracker {
  let busyUntil = 0
  return {
    markBusy(ms) { busyUntil = Math.max(busyUntil, now() + ms) },
    isBusy() { return now() < busyUntil }
  }
}

export interface IdleGateDeps {
  now: () => number
  sleep: (ms: number) => Promise<void>
  // Date de modification du fichier de signal (millisecondes), 0 s'il n'existe pas : lecture du disque, jamais de la base.
  wakeMtime: () => Promise<number>
  busy: BusyTracker
  // Prochaine publication programmee dans le futur (millisecondes), ou null. Requete a la base, faite une fois en entrant au repos.
  nextDueAt: () => Promise<number | null>
  // Y a-t-il un direct en cours ? Requete a la base, faite une fois en entrant au repos.
  liveNow: () => Promise<boolean>
  // Controle qui n'utilise pas la base (appel a Twitch...). Renvoie true quand il faut reprendre un tour complet.
  externalCheck?: () => Promise<boolean>
  // Enregistre en base ce qui a ete mis de cote pendant le sommeil (mesures du serveur). Appele juste avant un tour complet.
  flush?: () => Promise<void>
  shouldStop: () => boolean
  log?: (message: string, detail?: unknown) => void
}

export interface IdleGateOptions {
  pollMs: number
  tickMs?: number
  fallbackMs?: number
  // Duree pendant laquelle le rythme normal est garde apres un signal (les etapes ont chacune un delai interne d'environ une minute).
  wakeBusyMs?: number
  // Duree d'un « direct en cours » avant de le verifier a nouveau.
  liveBusyMs?: number
}

export const DEFAULT_FALLBACK_MS = 30 * 60_000

// Renvoie la fonction que la boucle du worker appelle quand elle n'a rien a faire, a la place d'un simple sommeil de 20 secondes.
export function createIdleGate(deps: IdleGateDeps, options: IdleGateOptions): () => Promise<void> {
  const tickMs = options.tickMs ?? 3_000
  const fallbackMs = options.fallbackMs ?? DEFAULT_FALLBACK_MS
  const wakeBusyMs = options.wakeBusyMs ?? 3 * 60_000
  const liveBusyMs = options.liveBusyMs ?? 2 * 60_000
  const log = deps.log ?? (() => {})
  let seenWake: number | null = null

  const flush = async () => {
    try { await deps.flush?.() } catch (error) { log('enregistrement differe impossible, reessai au prochain tour', error) }
  }

  return async function idleWait(): Promise<void> {
    try {
      if (seenWake === null) seenWake = await deps.wakeMtime()

      // Un signal est arrive pendant le dernier tour (ou le worker vient de demarrer) : on repart tout de suite.
      const current = await deps.wakeMtime()
      if (current > seenWake) {
        seenWake = current
        deps.busy.markBusy(wakeBusyMs)
        await flush()
        return
      }

      // Du travail en cours ou tout juste fini : meme rythme qu'avant.
      if (deps.busy.isBusy()) {
        await deps.sleep(options.pollMs)
        return
      }
      if (await deps.liveNow()) {
        deps.busy.markBusy(liveBusyMs)
        await deps.sleep(options.pollMs)
        return
      }

      // Vrai repos : on ne regarde plus que des choses locales.
      const due = await deps.nextDueAt()
      const deadline = Math.min(due ?? Number.POSITIVE_INFINITY, deps.now() + fallbackMs)
      while (!deps.shouldStop()) {
        await deps.sleep(tickMs)
        const mtime = await deps.wakeMtime()
        if (mtime > seenWake) {
          seenWake = mtime
          deps.busy.markBusy(wakeBusyMs)
          break
        }
        if (deps.now() >= deadline) break
        if (deps.externalCheck && await deps.externalCheck()) break
      }
      await flush()
    } catch (error) {
      // Le moindre doute : on retombe sur le comportement d'avant (un tour toutes les 20 secondes), jamais sur un arret.
      log('portier du worker en echec, retour au rythme normal', error)
      await deps.sleep(options.pollMs)
    }
  }
}
