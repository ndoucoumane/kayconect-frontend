# Déploiement du frontend

Le frontend est une application monopage statique : un build produit `dist/` (HTML, JavaScript, CSS, polices), à servir par n'importe quel hébergement statique ou serveur HTTP.

## 1. Build

```bash
npm ci
VITE_DATA_SOURCE=api \
VITE_API_BASE_URL=https://api.kayconnect.sn/api/v1 \
VITE_PUBLIC_APP_URL=https://kayconnect.sn \
npm run build
```

- Les variables `VITE_*` sont **inscrites dans le JavaScript** au moment du build : il faut reconstruire pour en changer, et aucune ne doit contenir de secret.
- `VITE_PUBLIC_APP_URL` est l'adresse publique du frontend (liens de cartes, partage).
- La vitrine du Design System (`/design-system`) est exclue du build de production.

## 2. Configuration du backend

| Paramètre backend                 | Valeur                                                                                                         |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `KAYCONNECT_CORS_ALLOWED_ORIGINS` | origine du frontend, ex. `https://kayconnect.sn` (par défaut : `KAYCONNECT_FRONTEND_BASE_URL`)                 |
| `KAYCONNECT_FRONTEND_BASE_URL`    | URL publique du frontend : liens des emails, cible de la redirection `/p/{publicId}` → `/cards/{publicId}`     |
| `KAYCONNECT_PUBLIC_BASE_URL`      | base des liens publics imprimés dans les QR Codes et les puces NFC : `{base}/p/{publicId}`, `{base}/c/{alias}` |

Si frontend et API partagent la même origine (reverse proxy qui sert `/api` vers le backend), le CORS n'intervient pas.

**Liens publics `/p/` et `/c/`** : ils sont servis par le backend (il enregistre le scan puis redirige). Si `KAYCONNECT_PUBLIC_BASE_URL` est le domaine du frontend, le serveur doit transmettre ces deux préfixes au backend **avant** le repli sur `index.html` ; sinon un QR Code imprimé mène à la page « introuvable ». Ces liens étant imprimés, leur base ne doit plus changer une fois les premières cartes distribuées.

## 3. Hébergement d'une application monopage

Toutes les routes de l'application (`/connexion`, `/espace/...`, `/cards/{publicId}`, `/verify-email`...) doivent renvoyer `index.html`, sauf les fichiers existants. Exemple nginx :

```nginx
# Liens publics des cartes (QR Code, NFC, partage) : servis par le backend.
location ~ ^/(p|c)/ {
  proxy_pass http://kayconnect-backend:8080;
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

## 4. Mises à jour sans page cassée

Après un déploiement, un onglet ouvert sur l'ancienne version peut demander une page (chargée à la demande) qui n'existe plus. L'application recharge alors automatiquement une fois (`src/lib/chunk-reload.ts`, `vite:preloadError`) ; si cela ne suffit pas, elle affiche « Une nouvelle version de KayConnect est disponible » avec un bouton de rechargement. Conserver les fichiers `assets/` de la version précédente quelques heures réduit encore ces cas.

## 5. En-têtes de sécurité recommandés

```
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob: https:; font-src 'self'; connect-src 'self' https://api.kayconnect.sn;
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

## 6. Aperçus de liens (WhatsApp, LinkedIn, Facebook)

Les robots d'aperçu n'exécutent pas JavaScript : ils ne voient pas les balises Open Graph posées par l'application sur `/cards/{publicId}`. Pour des aperçus riches (nom, photo), ces balises doivent être servies dans le HTML par le serveur : rendu côté serveur de cette seule route, ou réponse HTML générée par le backend.

## 7. Intégration continue

`.github/workflows/ci.yml` exécute, à chaque push sur `main`/`develop` et sur chaque pull request : formatage, types, lint, tests avec couverture, build de démonstration, build API, et vérifie que le build API ne contient aucun identifiant de démonstration.

## 8. Vérifications avant mise en production

```bash
npm run format:check && npm run typecheck && npm run lint && npm run test:coverage && npm run build
npm audit --omit=dev
```

Puis, contre le backend de préproduction : inscription et email de vérification, connexion, création et publication d'une carte, scan du QR Code imprimé, formulaire de contact depuis la carte publique.
