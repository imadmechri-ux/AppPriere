# portail — appli de commande d'un portail par un Shelly

Appli web et relais gratuits (Cloudflare Workers). Aucune clé n'est dans ce dossier : elles se saisissent dans Cloudflare.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/imadmechri-ux/AppPriere/tree/main/portail)

- Quatre réglages secrets : clé Shelly, serveur Shelly, identifiant de l'appareil, code d'administrateur (10 caractères minimum).
- Un appui d'une seconde envoie un seul ordre, jamais répété. Un ordre de plus de 6 secondes est refusé.
- Le Shelly doit garder son arrêt automatique à 1 seconde.
- Essais avec un faux Shelly : `npx wrangler dev test/entree.js --port 8799`, puis `python3 test/essai.py`.
