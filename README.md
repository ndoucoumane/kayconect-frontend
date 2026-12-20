# KayConnect — Frontend

**Le contact devient connexion.**

Frontend de KayConnect, plateforme de création et de gestion de cartes de visite numériques professionnelles.

## Prérequis

- Node.js **20.19+** (voir `.nvmrc`) ou 22.12+
- npm 10+
- Backend `kayconnect-backend` (optionnel tant que `VITE_DATA_SOURCE=mock`)

## Démarrage

```bash
npm install
cp .env.example .env.local   # puis adapter les valeurs
npm run dev                  # http://localhost:3000
```

Le port **3000** est imposé (`strictPort`) : c'est l'origine autorisée par défaut par la configuration CORS du backend (`kayconnect.frontend.base-url`).

## Scripts

| Commande                  | Rôle                                                          |
| ------------------------- | ------------------------------------------------------------- |
| `npm run dev`             | Serveur de développement Vite                                 |
| `npm run build`           | Vérification TypeScript puis build de prod                    |
| `npm run preview`         | Prévisualisation du build                                     |
| `npm run typecheck`       | Vérification TypeScript seule                                 |
| `npm run lint`            | ESLint (TypeScript, hooks React, a11y)                        |
| `npm run format`          | Formatage Prettier (+ tri des classes)                        |
| `npm run format:check`    | Contrôle du formatage                                         |
| `npm test`                | Tests Vitest + Testing Library (une passe)                    |
| `npm run test:coverage`   | Tests avec rapport de couverture (`coverage/`)                |
| `npm run contract:update` | Met à jour l'instantané du contrat de l'API depuis le backend |

## Variables d'environnement

| Variable              | Exemple                        | Rôle                                     |
| --------------------- | ------------------------------ | ---------------------------------------- |
| `VITE_API_BASE_URL`   | `http://localhost:8080/api/v1` | Base de l'API REST                       |
| `VITE_PUBLIC_APP_URL` | `http://localhost:3000`        | URL publique (liens de cartes, QR Codes) |
| `VITE_DATA_SOURCE`    | `mock` \| `api`                | Données de démonstration ou backend réel |

Elles sont validées au démarrage (`src/config/env.ts`) : une valeur invalide arrête l'application avec un message explicite. Toute variable `VITE_*` est publique — **aucun secret** ne doit y figurer.

## Structure

```
src/
├── app/            Point d'assemblage : App, providers, table des routes
├── config/         Configuration (variables d'environnement validées)
├── pages/          Pages routées (une page = un écran), regroupées par espace
├── layouts/        Gabarits de page (site public, authentification, application)
├── components/
│   ├── ui/         Design System : composants de base sans logique métier
│   └── shared/     Composants transverses composés (header, footer, états vides…)
├── features/       Modules métier (auth, cards, profiles, design-studio, qr-code,
│                   contacts, analytics) : composants, hooks et services du domaine
├── hooks/          Hooks React génériques, sans dépendance métier
├── services/api/   Client Axios, registre des endpoints, normalisation des erreurs
├── types/          Types TypeScript partagés (modèles du domaine, DTO)
├── schemas/        Schémas Zod partagés (validation de formulaires)
├── constants/      Constantes (routes, marque…)
├── lib/            Utilitaires purs (cn, client TanStack Query…)
├── mocks/          Données de démonstration, isolées des données réelles
├── styles/         CSS global et design tokens Tailwind
├── assets/         Images et ressources importées par le code
└── test/           Configuration des tests
```

## Conventions

- **Langue** : interface, messages d'erreur et commentaires en français ; identifiants de code en anglais.
- **Imports** : alias `@/` pour `src/` ; `import type` obligatoire pour les types (règle ESLint).
- **Nommage** : composants et pages en `PascalCase.tsx`, autres modules en `kebab-case.ts`, tests à côté du fichier testé (`*.test.ts[x]`).
- **Exports** : exports nommés (pas d'`export default`), sauf contrainte d'outillage.
- **Accès aux données** : un composant n'appelle jamais Axios ni une URL directement. Il passe par un hook TanStack Query, qui appelle un service, qui utilise `httpClient` et le registre `services/api/endpoints.ts`. Le basculement mock ↔ API se fait dans la couche services, selon `USE_API` (constante de compilation : un build `api` ne contient ni le code ni les données de démonstration).
- **Erreurs** : la couche services rejette toujours une `ApiError` (message lisible, statut, code, erreurs par champ issues du `ProblemDetail` du backend).
- **Styles** : Tailwind uniquement, combinaison de classes via `cn()`. Les valeurs de design (couleurs, typographie, rayons) passent par les tokens définis dans `src/styles/index.css`.
- **Pages** : chargées à la demande (`lazy`) dans `src/app/routes.tsx`.
- **Accessibilité** : HTML sémantique, navigation clavier, `prefers-reduced-motion` respecté globalement.

## Design System

- **Tokens** : `src/styles/index.css` (`@theme` Tailwind). La palette (`brand-*`, `night`, `ink`, `steel-*`) est fixe ; les composants utilisent les rôles sémantiques (`fg`, `fg-muted`, `accent`, `border`, `canvas`), redéfinis automatiquement dans une zone `surface-night` (sections bleu nuit).
- **Typographie** : Manrope, hébergée localement (`@fontsource-variable/manrope`). Échelle : `text-display`, `text-title-xl|lg|md|sm`, `text-body-lg`, `text-body`, `text-eyebrow`. Toute nouvelle taille doit aussi être déclarée dans `src/lib/cn.ts` (tailwind-merge).
- **Composants de base** : `src/components/ui/` ; composants transverses (logo, header, footer, apparition progressive) : `src/components/shared/`.
- **Vitrine** : `http://localhost:3000/design-system`, en développement uniquement (exclue du build de production).

## Authentification

- **Source de données** : `VITE_DATA_SOURCE=api` appelle le backend (`/auth/*`, `/users/me`) ; `mock` active un mode démonstration local, signalé à l'écran, sans appel réseau ni email.
  Compte de démonstration : `demo@kayconnect.sn` / `Teranga-Connexion-26`. Les pages de vérification et de réinitialisation acceptent le jeton `?token=demo`.
- **Jetons** : access token en mémoire uniquement ; refresh token dans `localStorage` (« Rester connecté ») ou `sessionStorage`. Le backend révoquant la session si un refresh token est réutilisé, le renouvellement est unique par onglet et verrouillé entre onglets (Web Locks API) — voir `src/features/auth/session/renew-tokens.ts`.
- **Requêtes** : le client Axios ajoute le jeton, renouvelle la session sur une réponse 401 puis rejoue la requête une seule fois.
- **Liens des emails** : le backend envoie `/verify-email`, `/reset-password` et `/login` ; ces chemins redirigent vers `/verifier-email`, `/reinitialiser-mot-de-passe` et `/connexion` en conservant `?token=…`.
- **Routes** : `/connexion`, `/inscription`, `/mot-de-passe-oublie`, `/reinitialiser-mot-de-passe`, `/verifier-email`, et `/espace` (réservée aux utilisateurs connectés).

## Espace connecté

- **Gabarit** : `src/layouts/app/` — barre latérale (tiroir `<dialog>` sur mobile), barre supérieure avec menu du compte.
- **Vue d'ensemble** (`/espace`) : carte principale, indicateurs des 30 derniers jours comparés aux 30 précédents (visites, scans, contacts enregistrés = téléchargements vCard, clics), actions rapides, sources des scans, résumé des cartes.
- **Données** : services `cards`, `profiles` et `analytics` (implémentation API + démonstration), requêtes TanStack Query dans `features/*/queries.ts`. Les statistiques de démonstration sont générées de façon déterministe (`src/mocks/demo-data.ts`) et signalées par le badge « Données de démonstration ».
- **Page publique d'une carte** : le backend redirige `/p/{publicId}` vers `/cards/{publicId}` (et `/cards/unavailable`) — c'est donc la route du frontend.

## Cartes et profils

- **Mes cartes** (`/espace/cartes`) : filtre par statut, actions limitées aux transitions autorisées par le backend (`features/cards/card-actions.ts`), confirmation avant suspension et archivage.
- **Création** (`/espace/cartes/nouvelle`) : profil existant ou nouveau, présentation, alias vérifié en direct ; la carte est créée en brouillon puis ouverte dans l'éditeur.
- **Éditeur** (`/espace/cartes/:id/modifier`) : carte, identité, coordonnées (visibilité par champ), réseaux, portfolio et documents ; aperçu en direct (`CardPreviewContent`, réutilisable par la page publique), garde des modifications non enregistrées.
- **Identifiant public du profil** (« slug ») : modifiable dans l'éditeur, vérifié en direct (`GET /profiles/slug-availability`, `PUT /profiles/{id}/slug`), unique sur toute la plateforme ; il nomme la fiche contact téléchargée (`{slug}.vcf`). Alias de carte et identifiant de profil partagent les mêmes règles (`src/lib/public-identifier.ts`).
- **Profil partagé** : un profil peut alimenter plusieurs cartes ; l'éditeur le signale. La mise à jour d'un profil est un remplacement complet : les réseaux non gérés par l'éditeur (GitHub, Behance…) sont conservés.
- **Démonstration** : `src/mocks/demo-store.ts` conserve les modifications dans le navigateur (les documents PDF restent disponibles jusqu'au rechargement).

## Design Studio

- **Route** : `/espace/cartes/:id/design` (accès depuis « Mes cartes » et l'éditeur de carte).
- **Contrat backend** (`/design/templates`, `/cards/{id}/design`) : un modèle (gratuit ou premium, versionné) et des personnalisations partielles. Seules les différences avec le modèle sont envoyées (`diffOverrides`) ; une carte épinglée sur une ancienne version reçoit le design complet pour un résultat exact.
- **Lisibilité** : les contrastes exigés par le backend (texte ≥ 4,5:1 sur le fond — aux deux extrémités d'un dégradé — et sur les blocs, texte secondaire ≥ 3:1) sont vérifiés en direct ; un design illisible ne peut pas être enregistré.
- **Rendu** : `CardPreviewContent` applique le design (couleurs, fond uni ou dégradé, polices, taille, boutons, disposition, ordre et visibilité des sections) ; il sert à l'éditeur, au studio et servira à la page publique.
- **Polices** : les huit polices autorisées par le backend sont hébergées dans l'application (`@fontsource`) et chargées à la demande.
- **Démonstration** : les deux modèles installés par le backend (« Classique », « Nuit ») ; le compte de démonstration est en offre gratuite, le modèle premium s'essaie mais ne s'enregistre pas.

## QR Code et carte publique

- **QR Code** (`/espace/cartes/:id/qr-code`) : il encode `{URL permanente}?src=qr` (jamais de coordonnées). Téléchargement PNG (512 à 2 048 px) ou SVG, réglages de rendu (couleurs, correction d'erreur, marge) avec les règles du backend (modules plus foncés que le fond, contraste ≥ 4,5:1). Changer le rendu ne modifie pas l'adresse encodée.
- **En démonstration**, le QR Code est généré par le navigateur (bibliothèque `qrcode`, chargée à la demande) et signalé comme tel ; en mode API, images et fichiers viennent du backend.
- **Carte publique** (`/cards/:publicId`, cible de la redirection `/p/{publicId}` du backend) : sans compte, design de la carte, actions actives (appel, WhatsApp, email, site, réseaux, liens, documents), ajout aux contacts (vCard du backend ; générée par le navigateur en démonstration), partage. Les clics et partages sont signalés à `POST /public/cards/{id}/events`.
- **Indisponible** : brouillon, suspendue, archivée ou profil désactivé → page « Carte indisponible » (`/cards/unavailable`).
- **Métadonnées** : titre, description, Open Graph (`og:title`, `og:description`, `og:image`, `og:url`) et `noindex` sont définis par profil. Limite d'une application monopage : les robots d'aperçu (WhatsApp, LinkedIn, Facebook) n'exécutent pas JavaScript ; pour des aperçus de lien riches, ces balises doivent être servies par le serveur (rendu côté serveur ou réponse HTML du backend sur `/cards/{publicId}`).

## Contacts et statistiques

- **Contacts** (`/espace/contacts`) : recherche (nom, entreprise, email), filtres par tag, catégorie et étape conservés dans l'adresse, pagination, exports CSV (UTF-8 avec BOM, séparateur « ; », formules neutralisées) et vCard. Fiche (`/espace/contacts/:id`) : coordonnées, consentement tracé, notes, historique des échanges, rappels, modification et effacement définitif (droit à l'effacement).
- **Règles du backend** : un nom ou une entreprise, et un email ou un téléphone ; 20 tags au plus (40 caractères) ; le consentement donné via le formulaire de la carte ne peut pas être remplacé par une déclaration.
- **Formulaire public** « Laisser mes coordonnées » sur la carte publique (`POST /public/cards/{id}/contact-requests`) : consentement obligatoire, champ piège anti-robot ; le contact arrive avec la source `CARD_FORM`.
- **Tags** : enregistrés en minuscules, espaces superflus retirés (comme le backend).
- **Statistiques** (`/espace/statistiques`) : par carte ou toutes cartes publiées, sur 7, 30 ou 90 jours (dans l'adresse) ; visites, scans, clics de contact, téléchargements vCard et leur évolution ; courbe visites/scans (palette validée par le script de la compétence de visualisation : `#2445D8` / `#EB6834`) avec infobulle, navigation clavier et vue tableau ; détail des clics, sources des scans, provenance, comparaison des cartes.
- **Historique limité par l'offre** : l'offre gratuite donne accès aux 30 derniers jours (`ANALYTICS_HISTORY_LIMITED`). La comparaison avec la période précédente disparaît alors (message du backend affiché sous les indicateurs) et une période de 90 jours affiche une explication plutôt qu'une erreur.

## Abonnement

- **Route** : `/espace/abonnement` (menu « Abonnement »). Depuis la page Tarifs, un utilisateur connecté y arrive avec l'offre et la périodicité choisies (`?offre=PRO&periode=annuel`).
- **Offre actuelle** (`GET /subscriptions/me`) : statut (gratuit, essai, active, résiliée, échéance dépassée), échéance, consommation des cartes et profils, modèles premium, historique des statistiques.
- **Essai** (`POST /subscriptions/me/trial`) : proposé une seule fois, avant tout abonnement. **Commande** (`POST /subscriptions/me/checkout`) : le backend renvoie une référence `KC-…` et des consignes de règlement (virement ou mobile money) ; l'offre est activée quand l'administration confirme le paiement, puis la facture est émise. Une nouvelle commande remplace celle en attente.
- **Résiliation** à l'échéance et reprise ; **historique** des commandes ; **factures et avoirs** en PDF (`GET /invoices/{id}/pdf`).
- **Statistiques** : la limite d'historique de l'offre est lue ici ; une période hors offre n'est plus demandée au backend (plus de 422), et les messages proposent « Voir les offres ».
- **Démonstration** : compte en offre Gratuit ; l'essai fonctionne, une commande reste en attente (aucune confirmation de paiement possible sans l'administration).

## Cartes physiques et NFC

- **Route** : `/espace/cartes-physiques` (menu « Cartes physiques ») : commandes, exemplaires reçus (`GET /physical-cards`) et puces NFC.
- **Commande** (`/espace/cartes-physiques/commander`, `POST /card-orders`) : supports du catalogue (`/public/card-products`, en rupture : « Bientôt disponible »), quantité, carte numérique liée, nom et fonction imprimés ; livraison par zone (`/public/delivery-zones`) ou retrait gratuit ; récapitulatif TTC. Réglée d'avance : référence `CMD-…` et consignes valables 7 jours.
- **Suivi** (`/espace/cartes-physiques/commandes/:id`) : étapes (règlement, fabrication, expédition ou retrait, livraison), transporteur, annulation tant que la commande n'est pas réglée, facture PDF, exemplaires produits.
- **Puces NFC** (`/nfc/sessions`, `/nfc/chips`) : session sécurisée (URL à écrire, jeton de 10 minutes), écriture et lecture de l'UID avec Web NFC (Chrome sur Android, `src/lib/web-nfc.ts`), ou saisie de l'UID après écriture avec une autre application ; désactivation en cas de perte ou de vol.
- **Démonstration** : les supports PVC sont en stock ; une commande reste en attente (le règlement est confirmé par l'administration).

## Espace entreprise

- **Route** : `/espace/entreprise` (menu « Entreprise ») : mes organisations, invitations reçues, création d'une organisation (le créateur en est propriétaire).
- **Organisation** (`/espace/entreprise/:id`) : onglets affichés selon le rôle (copie de la matrice `RolePermissions` du backend, `src/features/organizations/permissions.ts` ; le backend reste seul juge) :
  - Vue d'ensemble : statistiques des 30 derniers jours, par collaborateur et par carte ;
  - Membres : rôles, affectation aux services, retrait ; invitations par email (7 jours), renvoi, révocation ;
  - Services : départements et équipes ;
  - Cartes : cartes d'entreprise (profil d'entreprise + carte en brouillon), attribution à un collaborateur (le lien ne change pas), édition dans l'éditeur habituel ;
  - Design : modèle et couleurs imposés à toutes les cartes de l'entreprise, avec contrôle de lisibilité et aperçu ;
  - Abonnement (propriétaires) : offre Business par collaborateur (sièges), même page que l'abonnement personnel ;
  - Paramètres : informations légales (RCCM, NINEA), logo, couleur de marque, quitter l'organisation.
- **Invitation** : le lien de l'email (`/invitations/accept?token=`) ouvre `/espace/invitations` pour rejoindre ou refuser.
- **Mes cartes** : les cartes attribuées par l'entreprise apparaissent dans « Cartes de votre entreprise ».
- **Liens des emails du backend** : `/organizations/{id}/members`, `/organizations/{id}/billing`, `/billing` et `/card-orders/{id}` redirigent vers les pages correspondantes de l'espace.

## Pages publiques

- **Tarifs**, **Business** (`/entreprises`), **Contact** (téléphone, WhatsApp, email, adresse, LinkedIn ; formulaire qui prépare l'email), **Centre d'aide** (`/aide`, guides par thème avec recherche), **Conditions générales**, **Confidentialité** et **Mentions légales** (`src/features/legal/content.ts`).
- Les coordonnées officielles sont centralisées dans `src/constants/brand.ts` (`contactDetails`) et `src/constants/social.ts`.

## Paramètres

- **Route** : `/espace/parametres`.
- **Informations personnelles** (`PUT /users/me`, remplacement complet) : prénom, nom, téléphone ; l'email, identifiant de connexion, n'est pas modifiable ici. Le nom affiché dans l'espace est rechargé après l'enregistrement.
- **Mot de passe** (`PUT /users/me/password`) : mêmes règles qu'à l'inscription ; le backend déconnecte les autres appareils et conserve la session courante.
- **Appareils connectés** (`GET /users/me/sessions`, `DELETE /users/me/sessions/{id}`) : navigateur et système lus dans le user-agent, dernière activité ; l'appareil courant n'est pas déconnectable depuis la liste (utiliser « Se déconnecter »).

## Intégration du backend et déploiement

- **[docs/integration-api.md](docs/integration-api.md)** : passer en mode API, proxy de développement, CORS, contrat de l'API vérifié par les tests, scénario de bout en bout.
- **[docs/deploiement.md](docs/deploiement.md)** : build, hébergement d'une application monopage, en-têtes de sécurité, mises à jour, intégration continue.
