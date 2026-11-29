# rahim-adhan — notifications de prière pour Rahim

Petit service gratuit (Cloudflare Workers, offre gratuite) qui envoie les notifications de prière
de l'appli Rahim, même quand l'appli est fermée (Web Push).

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/imadmechri-ux/AppPriere/tree/main/notifications)

- L'appli envoie la liste de ses prochains rappels (40 jours) ; le service les envoie chaque minute.
- Les clés de chiffrement (VAPID) sont créées automatiquement au premier appel et gardées dans le stockage KV.
- Rien à configurer : le stockage KV et l'envoi chaque minute sont créés par le bouton.
