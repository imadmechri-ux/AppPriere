'use strict';
const $ = (id) => document.getElementById(id);
let moi = null, vue = 'accueil', phase = 'repos', bloque = false, tenu = null, retour = 0;

async function api(chemin, corps = {}, delai = 12000) {
  const stop = new AbortController(), m = setTimeout(() => stop.abort(), delai);
  try {
    const r = await fetch('/api/' + chemin, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corps), signal: stop.signal, cache: 'no-store' });
    const d = await r.json();
    if (r.status === 401 && chemin !== 'entrer') { montrer('entree'); }
    return { statut: r.status, ...d };
  } catch { return { statut: 0, erreur: 'reseau' }; }
  finally { clearTimeout(m); }
}

// ---------- Écrans ----------
function montrer(v) {
  relacher();
  for (const x of ['attente', 'entree', 'accueil', 'historique', 'acces']) $(x).hidden = x !== v;
  $('nav').hidden = v === 'attente' || v === 'entree';
  if (v === 'entree') {
    moi = null;
    const seule = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    $('installer').hidden = !!seule || !/iPhone|iPad/.test(navigator.userAgent);
  } else vue = v;
  document.querySelectorAll('nav button').forEach((b) => b.dataset.vue === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  scrollTo(0, 0);
  if (v === 'accueil') etat(); if (v === 'historique') journal(); if (v === 'acces') acces();
}
document.querySelectorAll('nav button').forEach((b) => b.onclick = () => { $('nouveau').hidden = true; montrer(b.dataset.vue); });

$('voir').onchange = (e) => { $('code').type = e.target.checked ? 'text' : 'password'; };
$('form-code').onsubmit = async (e) => {
  e.preventDefault();
  const b = e.submitter || e.target.querySelector('button'); b.disabled = true; $('err-code').textContent = '';
  const r = await api('entrer', { code: $('code').value });
  b.disabled = false;
  if (r.ok) { $('code').value = ''; montrer('accueil'); return; }
  $('err-code').textContent = { code: 'Ce code n’est pas bon, ou il a déjà servi.', attendre: 'Trop d’essais. Attends 15 minutes.', 'code-absent': 'Le code d’administrateur manque dans Cloudflare, ou fait moins de 10 caractères.' }[r.erreur] || 'Pas de connexion. Réessaie.';
};

// ---------- Portail ----------
const TEXTES = {
  repos: ['Actionner', 'Maintiens 1 seconde', 'Regarde que le passage est libre.'],
  appui: ['Maintiens…', 'Encore un instant', 'Relâche pour annuler.'],
  attend: ['Envoi…', 'J’envoie l’ordre', 'Ne réappuie pas.'],
  envoye: ['Envoyé', 'Ordre envoyé au portail', 'Garde-le à l’œil jusqu’à l’arrêt.'],
  incertain: ['À vérifier', 'Je n’ai pas eu de réponse', 'Regarde le portail avant de réappuyer.'],
  horsligne: ['Hors ligne', 'Le portail ne répond pas', 'Utilise la télécommande.'],
  refus: ['Bloqué', 'Shelly refuse l’ordre', 'La clé a changé : il faut la remettre dans Cloudflare.'],
  echec: ['Raté', 'L’ordre n’est pas parti', 'Réessaie dans quelques secondes.'],
  vite: ['Patiente', 'Un ordre vient de partir', 'Regarde le portail, puis attends 3 secondes.'],
  relier: ['À relier', 'Le Shelly n’est pas encore relié', 'Il manque un réglage dans Cloudflare.']
};
function phaser(p, duree) {
  phase = p; clearTimeout(retour);
  const [m, t, s] = TEXTES[p];
  $('mot').textContent = m; $('titre').textContent = t; $('sous').textContent = s;
  $('bouton').className = p === 'appui' || p === 'attend' || p === 'envoye' ? p : '';
  $('bouton').disabled = bloque || !['repos', 'appui'].includes(p);
  if (duree) retour = setTimeout(() => { phaser(bloque ? 'relier' : 'repos'); etat(); }, duree);
}
async function appuyer() {
  if (phase !== 'repos' || tenu || bloque) return;
  const t = tenu = { fin: false, ticket: null };
  phaser('appui');
  t.m = setTimeout(() => { t.fin = true; partir(t); }, 1000);
  const r = await api('ticket', {}, 5000);
  if (tenu !== t) return;
  if (r.ticket) { t.ticket = r.ticket; partir(t); }
  else { clearTimeout(t.m); tenu = null; phaser('echec', 3500); }
}
function relacher() {
  if (!tenu) return;
  clearTimeout(tenu.m); tenu = null; phaser('repos');
}
async function partir(t) {
  if (tenu !== t || !t.fin || !t.ticket) return;
  tenu = null; phaser('attend');
  if (navigator.vibrate) navigator.vibrate(40);
  const r = await api('action', { ticket: t.ticket }, 14000);
  if (r.dernier) dernier(r.dernier);
  if (r.statut === 401) { phaser('repos'); return; }
  if (r.statut === 0 || r.erreur === 'panne') return phaser('incertain', 9000);
  if (r.erreur) return phaser({ 'trop-vite': 'vite', 'a-relier': 'relier' }[r.erreur] || 'echec', 4000);
  phaser({ ok: 'envoye', incertain: 'incertain', 'hors-ligne': 'horsligne', refusee: 'refus' }[r.resultat] || 'echec', r.resultat === 'incertain' ? 9000 : 4000);
}
const B = $('bouton');
B.addEventListener('pointerdown', (e) => { if (e.isPrimary && e.button === 0) appuyer(); });
for (const n of ['pointerup', 'pointercancel', 'pointerleave', 'blur']) B.addEventListener(n, relacher);
B.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); appuyer(); } });
B.addEventListener('keyup', relacher);
B.addEventListener('contextmenu', (e) => e.preventDefault());

function heure(t) { return new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); }
function jour(t) {
  const n = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()), e = Math.round((n(new Date()) - n(new Date(t))) / 864e5);
  if (e === 0) return 'Aujourd’hui'; if (e === 1) return 'Hier';
  const s = new Date(t).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); return s[0].toUpperCase() + s.slice(1);
}
function dernier(d) { $('dernier').textContent = d ? `${d.nom}, ${jour(d.quand) === 'Aujourd’hui' ? '' : jour(d.quand).toLowerCase() + ' '}${heure(d.quand)}` : 'Aucune'; }

async function etat() {
  const r = await api('etat');
  if (r.statut === 401) return;
  const L = { ok: ['ok', 'Connecté'], 'hors-ligne': ['non', 'Shelly hors ligne'], refusee: ['non', 'Clé refusée'], introuvable: ['non', 'Appareil introuvable'], 'a-relier': ['non', 'À relier'] };
  const [c, t] = r.erreur ? ['non', 'Pas de connexion'] : L[r.liaison] || ['', 'État inconnu'];
  $('liaison').className = c; $('liaison').lastElementChild.textContent = t;
  if (r.erreur) { if (!moi) montrerSansReseau(); return; }
  moi = { nom: r.nom, admin: r.admin }; dernier(r.dernier);
  const a = r.manque?.length ? 'À compléter dans Cloudflare : ' + r.manque.join(', ') + '.'
    : { 'arret-auto': 'Attention : l’arrêt automatique du Shelly n’est plus réglé sur 1 seconde. Remets-le dans l’appli Shelly.', demarrage: 'Attention : le Shelly peut s’activer tout seul au retour du courant. Remets « Éteindre » dans l’appli Shelly.' }[r.alerte];
  $('alerte').hidden = !a; $('alerte').textContent = a || '';
  const avant = bloque; bloque = r.liaison === 'a-relier';
  if (phase === 'repos' || phase === 'relier' || avant !== bloque) if (!tenu && phase !== 'attend') phaser(bloque ? 'relier' : 'repos');
}
function montrerSansReseau() { phaser('repos'); }

// ---------- Historique ----------
const NOTE = { incertain: 'Réponse non reçue', 'hors-ligne': 'Portail hors ligne', refusee: 'Clé refusée', echec: 'Non parti' };
function el(n, c, t) { const e = document.createElement(n); if (c) e.className = c; if (t !== undefined) e.textContent = t; return e; }
async function journal() {
  const r = await api('journal'), z = $('lignes');
  if (r.statut === 401) return;
  z.replaceChildren();
  if (r.erreur) return z.append(el('p', 'doux', 'Pas de connexion.'));
  if (!r.lignes.length) return z.append(el('p', 'doux', 'Aucun appui pour le moment.'));
  let j = '';
  for (const x of r.lignes) {
    if (jour(x.quand) !== j) z.append(el('h2', '', j = jour(x.quand)));
    const l = el('div', 'ev'), n = el('span', '', x.nom);
    if (NOTE[x.resultat]) n.append(el('small', '', NOTE[x.resultat]));
    l.append(n, el('time', '', heure(x.quand))); z.append(l);
  }
}

// ---------- Accès ----------
async function acces() {
  const ad = !!moi?.admin;
  $('acces-intro').textContent = ad ? 'Chaque personne a son code. Coupe un accès ici si un téléphone est perdu.' : 'Connecté avec l’accès de ' + (moi?.nom || '') + '.';
  $('form-nom').hidden = $('autres').hidden = !ad;
  if (!ad) return $('personnes').replaceChildren();
  const r = await api('personnes'); if (r.personnes) personnes(r.personnes);
}
function personnes(l) {
  $('personnes').replaceChildren(...l.map((p) => {
    const c = el('div', 'carte pers'), h = el('div'), n = el('span'), i = el('button', 'inter'), b = el('div');
    n.append(el('strong', '', p.nom), el('span', 'doux', !p.actif ? 'Accès coupé' : p.telephones ? 'Peut actionner le portail' : p.attente ? 'Code pas encore utilisé' : 'Aucun téléphone : crée un code'));
    i.type = 'button'; i.setAttribute('role', 'switch'); i.setAttribute('aria-checked', !!p.actif); i.setAttribute('aria-label', 'Accès de ' + p.nom); i.append(el('i'));
    i.onclick = async () => { i.disabled = true; const r = await api('actif', { id: p.id, actif: !p.actif }); if (r.personnes) personnes(r.personnes); else i.disabled = false; };
    const k = el('button', 'contour', 'Nouveau code'), s = el('button', 'contour', 'Supprimer');
    k.type = s.type = 'button';
    k.onclick = async () => { if (confirm(`Créer un nouveau code pour ${p.nom} ? Son téléphone actuel sera déconnecté.`)) codeCree(await api('code', { id: p.id })); };
    s.onclick = async () => { if (confirm(`Supprimer l’accès de ${p.nom} ?`)) { const r = await api('supprimer', { id: p.id }); if (r.personnes) personnes(r.personnes); } };
    h.append(n, i); b.append(k, s); c.append(h, b); return c;
  }));
}
function codeCree(r) {
  if (!r.code) { $('err-nom').textContent = r.erreur === 'trop' ? '10 personnes au maximum.' : 'Ça n’a pas marché. Réessaie.'; return; }
  $('err-nom').textContent = ''; $('nouveau').hidden = false;
  $('nouveau-titre').textContent = 'Code pour ' + r.nom; $('nouveau-code').textContent = r.code; $('copier').textContent = 'Copier l’adresse et le code';
  personnes(r.personnes); $('nouveau').scrollIntoView({ block: 'center' });
}
$('form-nom').onsubmit = async (e) => { e.preventDefault(); const b = e.target.querySelector('button'); b.disabled = true; const r = await api('ajouter', { nom: $('nom').value }); b.disabled = false; if (r.code) $('nom').value = ''; $('nom').blur(); codeCree(r); };
$('copier').onclick = async () => {
  const t = `Appli Portail : ouvre ${location.origin} dans Safari, puis Partager > Sur l’écran d’accueil. Ouvre l’icône et tape ce code : ${$('nouveau-code').textContent}`;
  try { await navigator.clipboard.writeText(t); $('copier').textContent = 'Copié'; } catch { $('copier').textContent = 'Copie impossible : recopie le code'; }
};
$('autres').onclick = async () => { if (confirm('Déconnecter tes autres téléphones ? Celui-ci reste connecté.')) { const r = await api('mes-autres-telephones'); $('autres').textContent = r.ok ? 'C’est fait' : 'Raté, réessaie'; } };
$('sortir').onclick = async () => { if (confirm('Te déconnecter ? Il faudra un code pour revenir.')) { const r = await api('sortir'); if (r.ok) montrer('entree'); } };

document.addEventListener('visibilitychange', () => { if (document.hidden) relacher(); else if (moi && vue === 'accueil') etat(); });
setInterval(() => { if (!document.hidden && moi && vue === 'accueil' && phase === 'repos' && !tenu) etat(); }, 30000);
phaser('repos');
(async () => {
  const r = await api('etat');
  if (r.statut === 401) return;
  if (!r.erreur) moi = { nom: r.nom, admin: r.admin };
  montrer('accueil');
})();
