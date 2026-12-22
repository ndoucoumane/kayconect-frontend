# Déploiement du frontend

Le frontend est une application monopage statique : un build produit `dist/` (HTML, JavaScript, CSS, polices), à servir par n'importe quel hébergement statique ou serveur HTTP.

## 1. Build

```bash
npm ci
VITE_DATA_SOURCE=api \
VITE_API_BASE_URL=https://api.elyscard.com/api/v1 \
VITE_PUBLIC_APP_URL=https://elyscard.com \
npm run build
```

- Les variables `VITE_*` sont **inscrites dans le JavaScript** au moment du build : il faut reconstruire pour en changer, et aucune ne doit contenir de secret.
- `VITE_PUBLIC_APP_URL` est l'adresse publique du frontend (liens de cartes, partage).
- La vitrine du Design System (`/design-system`) est exclue du build de production.

## 2. Configuration du backend

| Paramètre backend               | Valeur                                                                                                         |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `ELYSCARD_CORS_ALLOWED_ORIGINS` | origine du frontend, ex. `https://elyscard.com` (par défaut : `ELYSCARD_FRONTEND_BASE_URL`)                    |
| `ELYSCARD_FRONTEND_BASE_URL`    | URL publique du frontend : liens des emails, cible de la redirection `/p/{publicId}` → `/cards/{publicId}`     |
| `ELYSCARD_PUBLIC_BASE_URL`      | base des liens publics imprimés dans les QR Codes et les puces NFC : `{base}/p/{publicId}`, `{base}/c/{alias}` |

Si frontend et API partagent la même origine (reverse proxy qui sert `/api` vers le backend), le CORS n'intervient pas.

**Liens publics `/p/` et `/c/`** : ils sont servis par le backend (il enregistre le scan puis redirige). Si `ELYSCARD_PUBLIC_BASE_URL` est le domaine du frontend, le serveur doit transmettre ces deux préfixes au backend **avant** le repli sur `index.html` ; sinon un QR Code imprimé mène à la page « introuvable ». Ces liens étant imprimés, leur base ne doit plus changer une fois les premières cartes distribuées.

## 3. Hébergement d'une application monopage

Toutes les routes de l'application (`/connexion`, `/espace/...`, `/cards/{publicId}`, `/verify-email`...) doivent renvoyer `index.html`, sauf les fichiers existants. Exemple nginx :

```nginx
# Liens publics des cartes (QR Code, NFC, partage) : servis par le backend.
location ~ ^/(p|c)/ {
  proxy_pass http://elyscard-backend:8080;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  proxy_set_header X-Forwarded-Proto $scheme;
}

location / {
  try_files $uri /index.html;
}

# Fichiers versionnés (nom avec empreinte) : mis en cache longtemps.
location /assets/ {
  add_header Cache-Control "public, max-age=31536000, immutable";
  try_files $uri =404;
}

# index.html ne doit pas être mis en cache : il référence la version courante.
location = /index.html {
  add_header Cache-Control "no-cache";
}
```

## 4. Image Docker

Le `Dockerfile` construit `dist/` (Node 20.19) puis le sert avec Caddy ([deploy/Caddyfile](../deploy/Caddyfile)) : routes de l'application vers `index.html`, `assets/` en cache long, `index.html` jamais mis en cache, compression et en-têtes de sécurité du § 6. Le conteneur écoute en HTTP sur le port 80 ; le HTTPS et le routage de `/p/*` et `/c/*` vers l'API sont assurés par le reverse proxy du backend (`docker-compose.prod.yml` du dépôt backend, service `frontend`).

```bash
docker build \
  --build-arg VITE_API_BASE_URL=https://api.elyscard.com/api/v1 \
  --build-arg VITE_PUBLIC_APP_URL=https://elyscard.com \
  -t elyscard-frontend .
docker run --rm -p 3000:80 -e ELYSCARD_API_ORIGIN=https://api.elyscard.com elyscard-frontend
```

- Les deux URLs sont obligatoires (le build échoue sans elles) ; `VITE_DATA_SOURCE` vaut `api` par défaut, et le build échoue s'il contient des données de démonstration.
- `ELYSCARD_API_ORIGIN` (lu au démarrage) fixe l'origine de l'API dans `connect-src` ; par défaut `https://api.elyscard.com`.

**Publication** : chaque étiquette `vX.Y.Z` rejoue les contrôles puis publie `ghcr.io/ndoucoumane/kayconect-frontend` en `X.Y.Z`, `X.Y` et `latest` (`.github/workflows/release.yml`). Les URLs du build viennent des variables du dépôt GitHub `ELYSCARD_API_BASE_URL` et `ELYSCARD_PUBLIC_APP_URL` (par défaut `https://api.elyscard.com/api/v1` et `https://elyscard.com`).

```bash
git tag v1.0.0 && git push origin v1.0.0
```

Sur le serveur, l'image est récupérée avec celle de l'API : `ELYSCARD_FRONTEND_VERSION` dans `.env.prod`, puis `docker compose ... pull frontend && docker compose ... up -d`.

**Déploiement automatique** : chaque push sur `main` (`.github/workflows/deploy.yml`) rejoue les contrôles, publie l'image en `sha-<commit>` et `main`, puis se connecte au VPS en SSH pour inscrire `ELYSCARD_FRONTEND_VERSION=sha-<commit>` dans `.env.prod` et redémarrer le seul service `frontend` (`pull` puis `up -d --wait`). Il peut aussi être relancé à la main (Actions → Deploy → Run workflow). Revenir en arrière : remettre l'ancienne valeur de `ELYSCARD_FRONTEND_VERSION` sur le VPS, puis `pull frontend && up -d frontend`.

Prérequis, à faire une fois (Settings → Secrets and variables → Actions) :

| Nom                   | Type     | Contenu                                                                                                                          |
| --------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `VPS_HOST`            | secret   | adresse IP ou nom du VPS                                                                                                         |
| `VPS_USER`            | secret   | utilisateur SSH membre du groupe `docker`                                                                                        |
| `VPS_SSH_KEY`         | secret   | clé privée dédiée au déploiement (`ssh-keygen -t ed25519 -f elyscard-deploy`), clé publique dans `~/.ssh/authorized_keys` du VPS |
| `VPS_SSH_KNOWN_HOSTS` | secret   | empreinte du serveur : sortie de `ssh-keyscan -p 22 <VPS_HOST>`                                                                  |
| `VPS_SSH_PORT`        | variable | port SSH (par défaut `22`)                                                                                                       |
| `ELYSCARD_DEPLOY_DIR` | variable | dossier du dépôt backend sur le VPS (par défaut `/opt/elyscard`)                                                                 |

Sans ces secrets, l'image est publiée et le déploiement est ignoré (avertissement dans le résumé du workflow). Si le paquet GHCR est privé, le VPS doit s'y être connecté une fois : `docker login ghcr.io` avec un jeton `read:packages`.

## 5. Mises à jour sans page cassée

Après un déploiement, un onglet ouvert sur l'ancienne version peut demander une page (chargée à la demande) qui n'existe plus. L'application recharge alors automatiquement une fois (`src/lib/chunk-reload.ts`, `vite:preloadError`) ; si cela ne suffit pas, elle affiche « Une nouvelle version de ElysCard est disponible » avec un bouton de rechargement. Conserver les fichiers `assets/` de la version précédente quelques heures réduit encore ces cas.

## 6. En-têtes de sécurité recommandés

```
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob: https:; font-src 'self'; connect-src 'self' https://api.elyscard.com;
  frame-ancestors 'none'; base-uri 'self'; form-action 'self'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Strict-Transport-Security: max-age=31536000; includeSubDomains
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

- `connect-src` : origine de l'API (inutile si elle est servie sous la même origine).
- `img-src https:` : photos de profil et documents servis par le backend ou un stockage d'objets ; restreindre à leurs domaines une fois connus.
- `style-src 'unsafe-inline'` : les couleurs des designs de carte sont appliquées en style en ligne.
- Les polices sont hébergées par l'application (aucun appel à un service tiers).

## 7. Aperçus de liens (WhatsApp, LinkedIn, Facebook)

Les robots d'aperçu n'exécutent pas JavaScript : ils ne voient pas les balises Open Graph posées par l'application sur `/cards/{publicId}`. Pour des aperçus riches (nom, photo), ces balises doivent être servies dans le HTML par le serveur : rendu côté serveur de cette seule route, ou réponse HTML générée par le backend.

## 8. Intégration continue

`.github/workflows/ci.yml` exécute, à chaque push sur `main`/`develop` et sur chaque pull request : formatage, types, lint, tests avec couverture, build de démonstration, build API, vérifie que le build API ne contient aucun identifiant de démonstration, puis construit l'image Docker (sans la publier).

## 9. Vérifications avant mise en production

```bash
npm run format:check && npm run typecheck && npm run lint && npm run test:coverage && npm run build
npm audit --omit=dev
```

Puis, contre le backend de préproduction : inscription et email de vérification, connexion, création et publication d'une carte, scan du QR Code imprimé, formulaire de contact depuis la carte publique.
