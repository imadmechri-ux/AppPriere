# alech-la-sync — synchronisation de l'appli « 3lech la »

Petit service gratuit (Cloudflare Workers, offre gratuite) qui partage entre les appareils de la famille
les progrès d'Omar et Arij, leurs points et les demandes de récompense.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/imadmechri-ux/AppPriere/tree/main/3lech-la/sync)

- Garder le nom proposé **alech-la-sync** : l'appli l'attend à l'adresse https://alech-la-sync.imad-mechri.workers.dev
- Le stockage KV est créé automatiquement par le bouton. Rien d'autre à configurer.
- Chaque famille est rangée sous son code (12 caractères) ; seule l'appli (GitHub Pages) peut l'appeler depuis un navigateur.
