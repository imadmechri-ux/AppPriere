import { DurableObject } from 'cloudflare:workers';

const MIN = 60e3, JOUR = 864e5;
const NOM_COOKIE = '__Host-portail';
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

const json = (corps, status = 200, h = {}) => new Response(JSON.stringify(corps), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...h }
});
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const hash = async (t) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
const alea = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
const codeAlea = () => {
  let s = '';
  while (s.length < 12) for (const b of crypto.getRandomValues(new Uint8Array(24))) if (b < 248 && s.length < 12) s += ALPHABET[b % 31];
  return s;
};
const pareil = (a, b) => { // les deux sont des empreintes de même longueur
  let d = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
};

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (!u.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    if (req.method !== 'POST') return json({ erreur: 'methode' }, 405);
    // Un autre site ne peut pas déclencher le portail à la place de l'appli.
    if (req.headers.get('origin') !== u.origin) return json({ erreur: 'origine' }, 403);
    if (Number(req.headers.get('content-length') || 0) > 2000) return json({ erreur: 'taille' }, 413);
    return env.PORTAIL.get(env.PORTAIL.idFromName('maison')).fetch(req);
  }
};

export class Portail extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS personnes(id INTEGER PRIMARY KEY AUTOINCREMENT, nom TEXT NOT NULL, actif INTEGER NOT NULL DEFAULT 1, code TEXT, expire INTEGER);
      CREATE TABLE IF NOT EXISTS sessions(jeton TEXT PRIMARY KEY, personne INTEGER NOT NULL, version TEXT, cree INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS journal(id INTEGER PRIMARY KEY AUTOINCREMENT, quand INTEGER NOT NULL, nom TEXT NOT NULL, resultat TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS essais(quand INTEGER NOT NULL, ip TEXT NOT NULL);`);
    this.tickets = new Map();
    this.occupe = false;
    this.dernierAppel = 0;
    this.derniereAction = 0;
    this.etatCache = null;
  }

  reglages() {
    const e = this.env;
    let serveur = String(e.SHELLY_SERVEUR || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/[/:].*$/, '');
    const appareil = String(e.SHELLY_APPAREIL || '').trim().toLowerCase().replace(/^shelly1g4-/, '').replace(/[^0-9a-f]/g, '');
    const cle = String(e.SHELLY_CLE || '').trim();
    const code = String(e.CODE_ADMIN || '').trim();
    const manque = [];
    if (!cle) manque.push('SHELLY_CLE');
    if (!/^[a-z0-9.-]+\.shelly\.cloud$/.test(serveur)) manque.push('SHELLY_SERVEUR');
    if (appareil.length !== 12) manque.push('SHELLY_APPAREIL');
    return { serveur, appareil, cle, code, codeOk: code.length >= 10, manque };
  }

  tout(q, ...p) { return this.sql.exec(q, ...p).toArray(); }

  async qui(req) {
    const m = (req.headers.get('cookie') || '').match(/(?:^|;\s*)__Host-portail=([0-9a-f]{64})/);
    if (!m) return null;
    const s = this.tout('SELECT * FROM sessions WHERE jeton=?', await hash(m[1]))[0];
    if (!s) return null;
    if (s.personne === 0) {
      const r = this.reglages();
      return r.codeOk && s.version === await hash('v:' + r.code) ? { id: 0, nom: 'Imad', admin: true, jeton: s.jeton } : null;
    }
    const p = this.tout('SELECT * FROM personnes WHERE id=? AND actif=1', s.personne)[0];
    return p ? { id: p.id, nom: p.nom, admin: false, jeton: s.jeton } : null;
  }

  async fetch(req) {
    const chemin = new URL(req.url).pathname.slice(5);
    let d;
    try { d = await req.json(); } catch { d = {}; }
    if (!d || typeof d !== 'object') d = {};
    try {
      if (chemin === 'entrer') return await this.entrer(req, d);
      const moi = await this.qui(req);
      if (!moi) return json({ erreur: 'entrer', pret: this.reglages().codeOk }, 401);
      switch (chemin) {
        case 'etat': return json(await this.etat(moi));
        case 'ticket': return this.ticket(moi);
        case 'action': return await this.action(moi, d);
        case 'journal': return json({ lignes: this.tout('SELECT quand, nom, resultat FROM journal ORDER BY id DESC LIMIT 100') });
        case 'sortir':
          this.sql.exec('DELETE FROM sessions WHERE jeton=?', moi.jeton);
          return json({ ok: true }, 200, { 'set-cookie': `${NOM_COOKIE}=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Strict` });
      }
      if (!moi.admin) return json({ erreur: 'interdit' }, 403);
      switch (chemin) {
        case 'personnes': return json({ personnes: this.liste() });
        case 'ajouter': return await this.ajouter(d);
        case 'code': return await this.nouveauCode(d.id);
        case 'actif': {
          this.sql.exec('UPDATE personnes SET actif=? WHERE id=?', d.actif ? 1 : 0, Number(d.id) || -1);
          return json({ personnes: this.liste() });
        }
        case 'supprimer': {
          const id = Number(d.id) || -1;
          this.sql.exec('DELETE FROM sessions WHERE personne=?', id);
          this.sql.exec('DELETE FROM personnes WHERE id=?', id);
          return json({ personnes: this.liste() });
        }
        case 'mes-autres-telephones':
          this.sql.exec('DELETE FROM sessions WHERE personne=0 AND jeton<>?', moi.jeton);
          return json({ ok: true });
      }
      return json({ erreur: 'inconnu' }, 404);
    } catch {
      return json({ erreur: 'panne' }, 500); // aucun détail : l'adresse Shelly contient la clé
    }
  }

  // ---------- Accès ----------
  async entrer(req, d) {
    const t = Date.now(), ip = req.headers.get('cf-connecting-ip') || '?';
    this.sql.exec('DELETE FROM essais WHERE quand<?', t - 15 * MIN);
    const parIp = this.tout('SELECT COUNT(*) n FROM essais WHERE ip=?', ip)[0].n;
    const total = this.tout('SELECT COUNT(*) n FROM essais')[0].n;
    if (parIp >= 5 || total >= 40) return json({ erreur: 'attendre' }, 429);
    const r = this.reglages();
    if (!r.codeOk) return json({ erreur: 'code-absent' }, 503);
    const saisi = String(d.code || '').trim().slice(0, 200);
    // Compté avant toute attente : des essais envoyés en même temps ne passent pas sous la limite.
    this.sql.exec('INSERT INTO essais VALUES(?,?)', t, ip);
    const net = saisi.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const [a, b, c, version] = await Promise.all([hash('a:' + saisi), hash('a:' + r.code), hash('i:' + net), hash('v:' + r.code)]);
    let personne = null, v = null, nom = '';
    if (pareil(a, b)) { personne = 0; v = version; nom = 'Imad'; }
    else {
      const p = this.tout('SELECT * FROM personnes WHERE code=? AND actif=1 AND expire>?', c, t)[0];
      if (p) { personne = p.id; nom = p.nom; this.sql.exec('UPDATE personnes SET code=NULL, expire=NULL WHERE id=?', p.id); }
    }
    if (personne === null) return json({ erreur: 'code' }, 401);
    this.sql.exec('DELETE FROM essais WHERE ip=?', ip);
    const jeton = alea(32);
    this.sql.exec('INSERT INTO sessions VALUES(?,?,?,?)', await hash(jeton), personne, v, t);
    return json({ ok: true, nom, admin: personne === 0 }, 200, {
      'set-cookie': `${NOM_COOKIE}=${jeton}; Path=/; Max-Age=34560000; Secure; HttpOnly; SameSite=Strict`
    });
  }

  liste() {
    const t = Date.now();
    return this.tout('SELECT p.id, p.nom, p.actif, p.code IS NOT NULL AND p.expire>? attente, (SELECT COUNT(*) FROM sessions s WHERE s.personne=p.id) telephones FROM personnes p ORDER BY p.id', t);
  }

  async ajouter(d) {
    const nom = String(d.nom || '').replace(/\s+/g, ' ').trim().slice(0, 30);
    if (!nom) return json({ erreur: 'nom' }, 400);
    if (this.tout('SELECT COUNT(*) n FROM personnes')[0].n >= 10) return json({ erreur: 'trop' }, 400);
    const { id } = this.tout('INSERT INTO personnes(nom) VALUES(?) RETURNING id', nom)[0];
    return this.nouveauCode(id);
  }

  async nouveauCode(id) {
    id = Number(id) || -1;
    const p = this.tout('SELECT nom FROM personnes WHERE id=?', id)[0];
    if (!p) return json({ erreur: 'inconnu' }, 404);
    const code = codeAlea();
    this.sql.exec('UPDATE personnes SET code=?, expire=? WHERE id=?', await hash('i:' + code), Date.now() + 2 * JOUR, id);
    this.sql.exec('DELETE FROM sessions WHERE personne=?', id);
    return json({ nom: p.nom, code: code.match(/.{4}/g).join('-'), personnes: this.liste() });
  }

  // ---------- Portail ----------
  // Shelly accepte un appel par seconde.
  async shelly(quoi, corps, r) {
    const attente = this.dernierAppel + 1100 - Date.now();
    this.dernierAppel = Math.max(Date.now(), this.dernierAppel + 1100);
    if (attente > 0) await new Promise((f) => setTimeout(f, attente));
    return fetch(`https://${r.serveur}/v2/devices/api/${quoi}?auth_key=${encodeURIComponent(r.cle)}`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corps),
      signal: AbortSignal.timeout(7000), redirect: 'manual'
    });
  }

  async etat(moi) {
    const r = this.reglages();
    const base = { nom: moi.nom, admin: moi.admin, dernier: this.tout('SELECT quand, nom, resultat FROM journal ORDER BY id DESC LIMIT 1')[0] || null };
    if (r.manque.length) return { ...base, liaison: 'a-relier', manque: moi.admin ? r.manque : [] };
    if (!this.etatCache || Date.now() - this.etatCache.t > 15e3) {
      const cache = { t: Date.now(), liaison: 'inconnue', alerte: null };
      this.etatCache = cache;
      try {
        const rep = await this.shelly('get', { ids: [r.appareil], select: ['settings'], pick: { settings: ['switch:0'] } }, r);
        if (rep.status === 401 || rep.status === 403) cache.liaison = 'refusee';
        else if (rep.ok) {
          const l = await rep.json(), a = Array.isArray(l) ? l.find((x) => String(x.id).toLowerCase() === r.appareil) : null;
          cache.liaison = !a ? 'introuvable' : a.online ? 'ok' : 'hors-ligne';
          const s = a?.settings?.['switch:0'];
          if (s && (s.auto_off === false || s.auto_off_delay > 3)) cache.alerte = 'arret-auto';
          else if (s && (s.initial_state === 'on' || s.auto_on === true)) cache.alerte = 'demarrage';
        }
      } catch { /* reste « inconnue » */ }
    }
    return { ...base, liaison: this.etatCache.liaison, alerte: moi.admin ? this.etatCache.alerte : null };
  }

  // Le ticket périme en 6 s : un ordre resté bloqué dans le réseau ne peut pas bouger le portail plus tard.
  ticket(moi) {
    const t = Date.now();
    for (const [k, v] of this.tickets) if (v.fin < t) this.tickets.delete(k);
    if (this.tickets.size > 50) return json({ erreur: 'attendre' }, 429);
    const n = alea(16);
    this.tickets.set(n, { fin: t + 6000, jeton: moi.jeton });
    return json({ ticket: n });
  }

  async action(moi, d) {
    const t = Date.now(), k = this.tickets.get(d.ticket);
    this.tickets.delete(d.ticket);
    if (!k || k.jeton !== moi.jeton || k.fin < t) return json({ erreur: 'perime' }, 409);
    const r = this.reglages();
    if (r.manque.length) return json({ erreur: 'a-relier' }, 503);
    if (this.occupe || t - this.derniereAction < 3000) return json({ erreur: 'trop-vite' }, 429);
    this.occupe = true;
    this.derniereAction = t;
    const { id } = this.tout("INSERT INTO journal(quand, nom, resultat) VALUES(?,?,'incertain') RETURNING id", t, moi.nom)[0];
    let resultat = 'incertain';
    try {
      // Jamais de second envoi : un deuxième ordre arrêterait ou inverserait le portail.
      const rep = await this.shelly('set/switch', { id: r.appareil, channel: 0, on: true, toggle_after: 1 }, r);
      if (rep.ok) resultat = 'ok';
      else if (rep.status === 401 || rep.status === 403) resultat = 'refusee';
      else if (rep.status < 500) {
        const e = await rep.json().catch(() => ({}));
        resultat = e.error === 'DEVICE_OFFLINE' ? 'hors-ligne' : e.error === 'DEVICE_FAILED_COMMAND' ? 'incertain' : 'echec';
      }
    } catch { /* délai dépassé : on ne sait pas si l'ordre est passé */ }
    finally { this.occupe = false; }
    this.sql.exec('UPDATE journal SET resultat=? WHERE id=?', resultat, id);
    this.sql.exec('DELETE FROM journal WHERE id<=?', id - 300);
    return json({ resultat, dernier: { quand: t, nom: moi.nom, resultat } });
  }
}
