# Clippeak

**Clippeak transforme les lives Twitch d'un streamer en clips verticaux prêts à publier.**

Le streamer connecte sa chaîne une fois. Après chaque live, Clippeak repère les bons moments, monte les clips et les lui propose. Il regarde, approuve, puis publie. **Rien n'est jamais publié sans son accord.**

En ligne : [clippeak.sassify.fr](https://clippeak.sassify.fr) (bêta, accès sur invitation, interface en français).

## Ce que ça fait

1. **Récupère le live.** Twitch prévient Clippeak (EventSub), avec un rattrapage périodique si une notification se perd. L'analyse peut commencer pendant le direct.
2. **Trouve les moments forts.** La parole du live est transcrite et lue par un modèle (Claude) qui repère des passages de 20 à 60 secondes, avec une accroche et une chute. Les pics d'activité du chat servent de bonus, et de repli si la lecture du contenu n'est pas disponible. Les clips de référence donnés par le streamer aident à reconnaître son style.
3. **Monte chaque clip** en 1080 × 1920 : coupe, titre, sous-titres mot à mot, zoom d'ouverture, cadrage qui suit le visage du streamer, écran partagé contenu et caméra, avatar, illustrations et sons.
4. **Contrôle la qualité** (synchronisation, silences, image figée, streamer visible), puis présente les clips par lots de 4.
5. **Le streamer valide** dans son studio : approuver, refuser, corriger le titre ou la légende.
6. **Publie à sa demande** sur la plateforme choisie.

### Publication

| Plateforme | État |
|---|---|
| YouTube Shorts | Fonctionne, les vidéos sortent en public. Publication immédiate ou programmée. Audit de l'API YouTube en cours. |
| TikTok | Intégré (publication directe, avec les réglages imposés par TikTok). Application approuvée par TikTok, pas encore utilisé en production. Tant que l'audit de publication n'est pas passé, les vidéos restent privées. |
| Instagram Reels | Fonctionne sur le compte du projet. L'ouverture aux autres comptes dépend de la validation de Meta. |

Des **extraits longs** en 16:9 (3 minutes et plus) peuvent aussi être préparés pour YouTube, avec l'offre payante.

## Offres

- **Gratuit :** 2 lives par mois, découpés en entier. Chaque streamer parrainé ajoute un live, jusqu'à 5 par mois.
- **Creator :** par packs de 120 clips par mois, en mensuel ou en annuel (paiement Stripe). La page d'accueil l'annonce encore comme « bientôt disponible ».

L'analyse par le contenu est plafonnée à 10 heures de live par mois en gratuit, 100 heures avec Creator.

## Ce qu'on trouve dans l'application

| Adresse | Rôle |
|---|---|
| `/` | Page d'accueil |
| `/try-now` | Démonstration : une simulation, annoncée comme telle |
| `/connexion`, `/inscription`, `/attente` | Connexion avec Twitch, invitations et file d'attente |
| `/studio` | Espace du streamer : configuration guidée, clips à valider, publication, offre, parrainage, vote des prochaines fonctions, export et suppression de ses données |
| `/admin` | Pilotage : chaînes, invitations, ouverture par vagues, VODs, charge du serveur, feuille de route, retours |
| `/confidentialite`, `/conditions` | Pages légales |

## Comment c'est construit

Deux processus tournent côte à côte :

- **le site** (Nuxt) : pages et API ;
- **le worker** (`server/worker/`) : analyse des lives, rendu vidéo, publication. Un rendu ne bloque ainsi jamais le site. La file de rendu est une table de la base, sans Redis. Quand il n'a rien à faire, le worker arrête d'interroger la base pour la laisser se mettre en veille.

| Besoin | Outil |
|---|---|
| Interface et API | Nuxt 4, Vue 3, Tailwind CSS |
| Base de données | PostgreSQL (Neon) avec Prisma 6 |
| Validation | Zod |
| Vidéo | ffmpeg |
| Transcription | Groq, ou Whisper en local en secours |
| Lecture des moments | API Claude (facultative : une note locale prend le relais) |
| Reconnaissance du visage | OpenCV, sur le serveur |
| Mesure d'audience | PostHog, seulement après consentement |
| Déploiement | GitHub Actions, SSH, pm2 sur un VPS |

### Où chercher dans le code

```
app/                    pages et composants (landing, studio, admin)
server/api/             routes de l'API
server/worker/          étapes du worker
server/utils/clipping/  logique métier et tests unitaires (à côté de chaque fichier)
prisma/                 schéma et migrations
scripts/ops/            exploitation du serveur (migrations, sauvegardes, clés)
scripts/integration/    tests d'intégration sur une base jetable
scripts/whisper/        transcription locale
scripts/vision/         détection du visage et de la mise en page
```

## Lancer le projet en local

Il faut Node 22 et une base PostgreSQL.

```bash
npm install
```

Copier `.env.example` vers `.env.local`, puis renseigner au minimum `DATABASE_URL` et `ADMIN_PASSWORD`. Toutes les autres variables y sont décrites ; une fonction sans ses clés reste désactivée.

Créer les tables (la commande lit `DATABASE_URL` dans l'environnement du terminal) :

```bash
npx prisma migrate deploy
```

Démarrer le site sur `http://localhost:3000` :

```bash
npm run dev
```

### Le worker

Il a besoin de **ffmpeg** et, selon les fonctions utilisées, de Python avec `faster-whisper` et `opencv-python-headless`. La mise en place complète est décrite dans [DEPLOIEMENT-WORKER.md](DEPLOIEMENT-WORKER.md).

```bash
npm run build:worker
```

```bash
node .output/worker/index.cjs
```

## Tests

Tests unitaires (sous Node 22, avec `NODE_OPTIONS=--experimental-strip-types`) :

```bash
npm test
```

Tests d'intégration : voir [scripts/integration/README.md](scripts/integration/README.md). Ils rejouent toutes les migrations sur une base en mémoire.

## Déploiement

Chaque fusion dans `main` lance le déploiement : tests unitaires, compilation, puis redémarrage du site et du worker. Les migrations qui ne font qu'ajouter sont appliquées automatiquement ; une migration qui supprime ou modifie des données arrête le déploiement pour être relue à la main.

## Documentation

| Document | Contenu |
|---|---|
| [STORY.md](STORY.md) | L'histoire du projet et ses décisions |
| [CLAUDE.md](CLAUDE.md) | État technique, règles d'exploitation et notes de session |
| [PRISE-DE-POSITION.md](PRISE-DE-POSITION.md) | Choix assumés, et ce qui les ferait changer |
| [BACKLOG.md](BACKLOG.md), [CHECKLIST-OUVERTURE.md](CHECKLIST-OUVERTURE.md) | Reste à faire (pas toujours à jour) |
| [DEPLOIEMENT-WORKER.md](DEPLOIEMENT-WORKER.md), [OPS-SAUVEGARDES.md](OPS-SAUVEGARDES.md) | Exploitation du serveur |
| [PROCEDURE-TIKTOK.md](PROCEDURE-TIKTOK.md), [PROCEDURE-INSTAGRAM.md](PROCEDURE-INSTAGRAM.md), [GOOGLE-AUDIT.md](GOOGLE-AUDIT.md) | Obtenir les accès des plateformes |

## Contact

contact.clippeak@sassify.fr
