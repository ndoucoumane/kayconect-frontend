# Intégration avec le backend KayConnect

Ce guide explique comment brancher le frontend sur l'API réelle (`kayconnect-backend`, Spring Boot) et comment vérifier que les deux restent compatibles.

## 1. Passer du mode démonstration au mode API

Le frontend fonctionne avec deux sources de données, choisies **à la compilation** par `VITE_DATA_SOURCE` :

| Valeur | Effet                                                                                                                                                                                    |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mock` | Démonstration locale : aucune requête réseau, aucun email, données d'exemple conservées dans le navigateur. Signalée à l'écran.                                                          |
| `api`  | Appels REST au backend. Le code et les données de démonstration sont retirés du build (`USE_API`, `src/config/env.ts`) ; la CI vérifie qu'aucun identifiant de démonstration n'y figure. |

Dans `.env.local` :

```bash
VITE_DATA_SOURCE=api
VITE_API_BASE_URL=http://localhost:8080/api/v1   # inclut /api/v1
VITE_PUBLIC_APP_URL=http://localhost:3000
```

Redémarrer `npm run dev` après toute modification : les variables `VITE_*` sont lues au démarrage.

Chaque fonctionnalité expose un service avec deux implémentations de même contrat (`src/features/<domaine>/api/`) :

```
<domaine>-service.ts   contrat (types d'entrée et de sortie)
<domaine>-api.ts       implémentation REST (httpClient + services/api/endpoints.ts)
<domaine>-mock.ts      implémentation de démonstration, qui reproduit les règles du backend
index.ts               choix de l'implémentation selon USE_API
```

## 2. CORS ou proxy de développement

Le backend n'accepte que les origines déclarées dans `KAYCONNECT_CORS_ALLOWED_ORIGINS` (par défaut `http://localhost:3000`, d'où le port imposé du serveur de développement). Deux possibilités :

**a. Appel direct (configuration par défaut)** — frontend sur `http://localhost:3000`, `VITE_API_BASE_URL=http://localhost:8080/api/v1`. Pour une autre origine, l'ajouter côté backend dans `KAYCONNECT_CORS_ALLOWED_ORIGINS`.

**b. Proxy Vite** — utile pour un autre port, un téléphone sur le réseau local ou un backend distant. Les appels passent par le serveur de développement (même origine, donc pas de CORS) :

```bash
KAYCONNECT_API_PROXY_TARGET=http://localhost:8080   # non exposée au navigateur
VITE_API_BASE_URL=http://localhost:3000/api/v1      # origine du frontend
```

Le proxy retire l'en-tête `Origin` : sans cela, Spring refuse une origine non déclarée avec un 403 vide.

Dans les deux cas, le serveur de développement transmet aussi les liens publics des cartes (`/p/{publicId}`, `/c/{alias}`) au backend (`KAYCONNECT_API_PROXY_TARGET`, sinon l'origine de `VITE_API_BASE_URL`) : un QR Code généré en local (`KAYCONNECT_PUBLIC_BASE_URL=http://localhost:3000`) s'ouvre donc correctement.

## 3. Ce que le frontend attend du backend

- **Erreurs** au format `ProblemDetail` (`detail`, `code`, `errors[{field, message}]`) ; elles sont normalisées en `ApiError` (`src/services/api/api-error.ts`). Sans `detail`, un message par statut est affiché (403, 404, 409, 413, 415, 429, 5xx, délai dépassé).
- **Fichiers** (QR Code PNG/SVG, exports CSV/vCard) : demandés avec l'en-tête `Accept` du type produit (`image/png`, `text/csv`…) plus `application/problem+json`. Un `Accept: application/json` est refusé par Spring (406).
- **Réponses** : `POST`/`PUT /contacts` renvoient le contact seul (`ContactResponse`), `PUT /profiles/{id}/social-links` la liste des réseaux ; le détail se relit par `GET`.
- **Session** : access token en mémoire, refresh token avec rotation. Réutiliser un refresh token révoque la session : le renouvellement est donc unique et verrouillé entre onglets (`src/features/auth/session/renew-tokens.ts`).
- **Liens des emails** : `/verify-email`, `/reset-password` et `/login` sont redirigés vers les routes françaises en conservant `?token=`. Le lien du QR Code `/p/{publicId}` est servi par le backend, qui redirige vers `/cards/{publicId}` du frontend : `kayconnect.frontend.base-url` doit pointer sur l'URL publique du frontend.
- **Offre gratuite** : historique des statistiques limité (`ANALYTICS_HISTORY_LIMITED`) ; le frontend l'affiche comme une limite d'offre, pas comme une panne.
- **Notifications** : le backend n'expose pas de notifications pour les utilisateurs ; l'interface n'en affiche donc pas.

## 4. Contrat de l'API vérifié par les tests

`src/services/api/api-contract.test.ts` appelle **chaque méthode** des services REST, capture la requête émise et la confronte à un instantané de la spécification OpenAPI du backend (`src/services/api/__contract__/openapi-operations.json`) :

- l'opération (méthode + chemin) existe ;
- le corps ne contient que des champs connus du backend ;
- l'en-tête `Accept` est compatible avec les types produits (fichiers) ;
- une méthode de service ajoutée sans être testée fait échouer le test.

Après une évolution du backend :

```bash
npm run contract:update                 # lit http://localhost:8080/v3/api-docs
npm run contract:update -- https://api.exemple.sn
npm test -- api-contract
```

Relire le diff de l'instantané : un champ ou un chemin disparu doit être corrigé côté frontend. Un nouveau service REST doit être ajouté aux tables `calls` et `services` du test.

## 5. Vérification de bout en bout

Le lot 9 a été vérifié contre le backend réel (base PostgreSQL et Mailpit locaux), frontend en mode API derrière le proxy, avec un navigateur automatisé :

inscription → email de vérification (Mailpit) → connexion → création de carte (alias vérifié) → édition et relecture → lien portfolio → publication → design (modèle, disposition) → QR Code (image du serveur, nouveau rendu, PNG et SVG décodés) → carte publique anonyme (vCard, appel, formulaire de contact) → email au titulaire → contact reçu, note, contact manuel → statistiques et vue d'ensemble → paramètres (informations, appareils, mot de passe) → mot de passe oublié de bout en bout.

Écarts trouvés et corrigés à cette occasion (chacun couvert par un test) : en-tête `Accept` des fichiers (406), forme de la réponse de création d'un contact, tags normalisés en minuscules, historique de statistiques limité par l'offre, formulaire imbriqué dans l'éditeur.
