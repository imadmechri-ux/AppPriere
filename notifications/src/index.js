// Rahim — service de notifications de prière (Web Push, RFC 8030/8291/8292), sans dépendance.
// L'appli envoie la liste de ses prochains rappels ; chaque minute, le service envoie ceux de la minute.
// Stockage (KV "RAHIM") : "vapid" = clés du service (créées au premier appel), "subs" = abonnements.
import { rera } from "./rera.js";
const NAMES = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
const SUBJECT = "https://imadmechri-ux.github.io/AppPriere/";
const MAX_EVENTS = 1200;

// Sens mot à mot en français (QuranWBW, données publiques), découpé par sourate et gardé en KV.
const WBW_FR = "https://static.quranwbw.com/data/v4/words-data/translations/11.json?version=1";
export function sliceSurah(txt, n) {
  const head = `"${n}":{`, a = txt.indexOf(head);
  if (a < 0) return null;
  const re = /\},"\d{1,3}":\{/g;
  re.lastIndex = a + head.length;
  const m = re.exec(txt), b = m ? m.index : txt.lastIndexOf("}}");
  if (b < 0) return null;
  return txt.slice(a + head.length - 1, b + 1);
}
// « Comprendre ce verset » : explication en français, rédigée par Workers AI uniquement à partir des tafsirs, gardée en KV.
const TAPI = "https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/";
const MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
const strip = (t) => String(t || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
async function tafsirAyah(slug, s, v, back = 0) {
  for (let a = v; a >= Math.max(1, v - back); a--) {
    try {
      const r = await fetch(`${TAPI}${slug}/${s}/${a}.json`);
      if (!r.ok) continue;
      const t = strip((await r.json()).text);
      if (t) return { from: a, text: t };
    } catch {}
  }
  return null;
}
export async function explain(env, s, v) {
  const key = `exp:v1:${s}:${v}`, hit = await env.RAHIM.get(key);
  if (hit) return JSON.parse(hit);
  let tr = "", notes = "";
  try {
    const r = await fetch(`https://quranenc.com/api/v1/translation/aya/french_rashid/${s}/${v}`);
    if (r.ok) { const j = await r.json(), x = j.result || {}; tr = strip(x.translation); notes = strip(x.footnotes); }
  } catch {}
  const [res, ik, sadi] = await Promise.all([tafsirAyah("french-mokhtasar", s, v), tafsirAyah("en-tafisr-ibn-kathir", s, v, 12), tafsirAyah("ar-tafseer-al-saddi", s, v, 6)]);
  if (!res && !ik && !sadi) throw new Error("sources");
  const src = [
    tr && `TRADUCTION (Rachid Maach) : ${tr}`,
    notes && `NOTES DU TRADUCTEUR : ${notes.slice(0, 1500)}`,
    res && `AL-MUKHTASAR (français) : ${res.text.slice(0, 2500)}`,
    ik && `IBN KATHIR (anglais${ik.from !== v ? ", commentaire commun à partir du verset " + ik.from : ""}) : ${ik.text.slice(0, 9000)}`,
    sadi && `AS-SA'DI (arabe${sadi.from !== v ? ", commentaire commun à partir du verset " + sadi.from : ""}) : ${sadi.text.slice(0, 3500)}`,
  ].filter(Boolean).join("\n\n");
  const sys = "Tu es un enseignant musulman sunnite qui explique le Coran en français simple à une famille. Tu t'appuies UNIQUEMENT sur les extraits de tafsir fournis : n'invente rien, ne cite aucun hadith, verset ou savant qui n'y figure pas, et ne donne pas d'avis personnel ni de fatwa. Si les extraits ne disent rien sur un point, n'en parle pas. Réponds en français, sans formule d'introduction, avec exactement ces trois rubriques, chacune commençant par son titre sur une ligne seule :\nContexte\nSens du verset\nCe que l'on peut retenir\nSous « Sens du verset », explique les mots ou expressions clés (en translittération simple) et le sens général. Sous « Ce que l'on peut retenir », 2 à 4 points courts commençant par « - ». 180 à 320 mots au total. Écris « Allah » et non « Dieu ».";
  const out = await env.AI.run(MODEL, { messages: [{ role: "system", content: sys }, { role: "user", content: `Sourate ${s}, verset ${v}.\n\n${src}` }], max_tokens: 900, temperature: 0.2 });
  const text = String((out && (out.response || out.result?.response)) || "").trim();
  if (!text) throw new Error("ai");
  const data = { s, v, text, sources: ["Al-Mukhtasar", ik && "Ibn Kathir", sadi && "As-Sa'di", tr && "Rachid Maach"].filter(Boolean) };
  await env.RAHIM.put(key, JSON.stringify(data));
  return data;
}

const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const concat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let p = 0; for (const x of a) { o.set(x, p); p += x.length; } return o; };
// Sécurité : seule l'appli Rahim (GitHub Pages) peut utiliser le service depuis un navigateur.
const APP_ORIGIN = "https://imadmechri-ux.github.io";
const cors = { "access-control-allow-origin": APP_ORIGIN, "access-control-allow-methods": "GET,POST,OPTIONS", "access-control-allow-headers": "content-type", vary: "origin" };
const MAX_SUBS = 100, MAX_BODY = 200000, MAX_BACKUP = 1500000;
// Services d'envoi de notifications reconnus (Apple, Google, Mozilla, Microsoft) : on n'envoie rien ailleurs.
const PUSH_HOSTS = /(^|\.)(push\.apple\.com|fcm\.googleapis\.com|android\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;
const TYPES = new Set(["off", "notif", "bip", "court", "adhan", "kahf", "dua", "pre"]);
// Limite de débit par adresse IP : binding Cloudflare « RL » s'il existe, sinon compteur en mémoire.
const hits = new Map();
async function tooMany(env, req, what) {
  const ip = req.headers.get("cf-connecting-ip") || "?";
  if (env.RL && env.RL.limit) { try { const { success } = await env.RL.limit({ key: what + ":" + ip }); return !success; } catch {} }
  const now = Date.now(), k = what + ":" + ip, h = hits.get(k);
  if (!h || now - h.t > 60000) { hits.set(k, { t: now, n: 1 }); if (hits.size > 5000) hits.clear(); return false; }
  return ++h.n > 20;
}
const fromApp = (req) => req.headers.get("origin") === APP_ORIGIN;
function cleanEvent(e) {
  if (!Array.isArray(e) || !Number.isInteger(e[0])) return null;
  const i = Number.isInteger(e[1]) && e[1] >= 0 && e[1] <= 7 ? e[1] : 0;
  const pre = Number.isInteger(e[2]) && e[2] >= 0 && e[2] <= 180 ? e[2] : 0;
  const at = typeof e[3] === "string" && /^\d{1,2}:\d{2}$/.test(e[3]) ? e[3] : "";
  const type = TYPES.has(e[4]) ? e[4] : "notif";
  return [e[0], i, pre, at, type];
}
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", ...cors } });

async function vapid(env) {
  let v = await env.RAHIM.get("vapid", "json");
  if (!v) {
    const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    const pub = await crypto.subtle.exportKey("raw", k.publicKey);
    v = { pub: b64u(pub), jwk: await crypto.subtle.exportKey("jwk", k.privateKey) };
    await env.RAHIM.put("vapid", JSON.stringify(v));
  }
  return v;
}

async function hkdf(salt, ikm, info, bytes) {
  const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, k, bytes * 8));
}

// RFC 8291 (aes128gcm)
export async function encrypt(sub, payload) {
  const ua = unb64u(sub.keys.p256dh), auth = unb64u(sub.keys.auth);
  const uaKey = await crypto.subtle.importKey("raw", ua, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const as = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", as.publicKey));
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, as.privateKey, 256));
  const ikm = await hkdf(auth, shared, concat(enc.encode("WebPush: info\0"), ua, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, concat(enc.encode(payload), new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]);
  return concat(salt, rs, new Uint8Array([asPub.length]), asPub, ct);
}

// RFC 8292 (VAPID)
export async function vapidHeader(v, endpoint, now = Date.now()) {
  const aud = new URL(endpoint).origin;
  const head = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const body = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(now / 1000) + 12 * 3600, sub: SUBJECT })));
  const key = await crypto.subtle.importKey("jwk", v.jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(head + "." + body));
  return `vapid t=${head}.${body}.${b64u(sig)}, k=${v.pub}`;
}

const jwtCache = new Map();
async function auth(v, endpoint) {
  const aud = new URL(endpoint).origin, c = jwtCache.get(aud), now = Date.now();
  if (c && c.until > now) return c.h;
  const h = await vapidHeader(v, endpoint, now);
  jwtCache.set(aud, { h, until: now + 6 * 3600 * 1000 });
  return h;
}

async function push(v, sub, msg) {
  const r = await fetch(sub.endpoint, {
    method: "POST",
    headers: { authorization: await auth(v, sub.endpoint), "content-encoding": "aes128gcm", "content-type": "application/octet-stream", ttl: "600", urgency: "high" },
    body: await encrypt(sub, JSON.stringify(msg)),
  });
  return r.status;
}

// event: [minute (ms/60000), prayer index, minutes before (0 = at prayer time), "HH:MM", type]
export function message(e) {
  const [m, i, pre, at, type] = e, n = NAMES[i] || "Prière";
  if (type === "kahf") return { title: "Vendredi : sourate Al-Kahf", body: "Touchez pour la lire ou reprendre là où vous vous êtes arrêté", tag: `kahf-${m}`, i, type: "kahf", t: m * 60000 };
  if (type === "dua") return { title: i === 5 ? "Invocations du matin" : "Invocations du soir", body: "Il est " + at + " · Touchez pour les ouvrir", tag: `dua-${m}`, i, type: "dua", t: m * 60000 };
  if (pre) return { title: `${n} dans ${pre} min`, body: `À ${at}`, tag: `pre-${m}`, i, type: "pre", t: m * 60000 };
  const sound = type === "court" || type === "adhan";
  return { title: `C'est l'heure de ${n}`, body: `Il est ${at}` + (sound ? " · Touchez pour écouter l'adhan" : ""), tag: `p-${m}`, i, type, t: m * 60000 };
}

async function loadSubs(env) { return (await env.RAHIM.get("subs", "json")) || {}; }
async function idOf(endpoint) { return b64u(await crypto.subtle.digest("SHA-256", enc.encode(endpoint))).slice(0, 22); }

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    const url = new URL(req.url);
    if (url.pathname === "/") return json({ service: "rahim-adhan", ok: true, v: 2 });
    const sensitive = /^\/(sub|unsub|explain|bk)(\/|$)/.test(url.pathname);
    if (sensitive && !fromApp(req)) return json({ error: "origine" }, 403);
    if (sensitive && (await tooMany(env, req, url.pathname.split("/")[1]))) return json({ error: "trop de demandes" }, 429);
    // Écran maison (iPad) : état du RER A au départ de Sartrouville. Lecture seule, sans lien avec les notifications.
    if (url.pathname === "/rera") { try { return json(await rera()); } catch { return json({ error: "source" }, 502); } }
    if (url.pathname === "/key") return json({ key: (await vapid(env)).pub });
    // Sauvegarde automatique : contenu chiffré sur le téléphone (le service ne peut pas le lire). Dernière copie + une par jour gardée 8 jours.
    const mb = url.pathname.match(/^\/bk\/([a-f0-9]{64})$/);
    if (mb) {
      const k = "bk:" + mb[1];
      if (req.method === "GET") {
        const v = await env.RAHIM.get(k, "arrayBuffer");
        return v ? new Response(v, { headers: { "content-type": "application/octet-stream", "cache-control": "no-store", ...cors } }) : json({ error: "absent" }, 404);
      }
      if (req.method === "POST") {
        const len = +(req.headers.get("content-length") || 0);
        if (len > MAX_BACKUP) return json({ error: "trop gros" }, 413);
        const body = await req.arrayBuffer();
        if (body.byteLength < 29 || body.byteLength > MAX_BACKUP) return json({ error: "taille" }, 400);
        const day = new Date().toISOString().slice(0, 10);
        await env.RAHIM.put(k, body);
        await env.RAHIM.put(k + ":" + day, body, { expirationTtl: 8 * 86400 });
        return json({ ok: true });
      }
      return json({ error: "méthode" }, 405);
    }
    const me = url.pathname.match(/^\/explain\/(\d{1,3})\/(\d{1,3})$/);
    if (me) {
      const n = +me[1], v = +me[2];
      if (n < 1 || n > 114 || v < 1 || v > 286) return json({ error: "verset" }, 404);
      try { return json(await explain(env, n, v)); } catch (e) { return json({ error: String(e.message || e) }, 502); }
    }
    const mq = url.pathname.match(/^\/qe\/(french_rashid|french_montada)\/(\d{1,3})$/);
    if (mq) {
      const key = mq[1], n = +mq[2];
      if (n < 1 || n > 114) return json({ error: "sourate" }, 404);
      let part = await env.RAHIM.get(`qe:${key}:${n}`);
      if (!part) {
        const up = await fetch(`https://quranenc.com/api/v1/translation/sura/${key}/${n}`);
        if (!up.ok) return json({ error: "source" }, 502);
        const j = await up.json(), out = {};
        for (const x of j.result || []) if (x.footnotes && String(x.footnotes).trim()) out[x.aya] = String(x.footnotes).trim();
        part = JSON.stringify(out);
        await env.RAHIM.put(`qe:${key}:${n}`, part);
      }
      return new Response(part, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=2592000", ...cors } });
    }
    const mw = url.pathname.match(/^\/wbw\/(\d{1,3})$/);
    if (mw) {
      const n = +mw[1];
      if (n < 1 || n > 114) return json({ error: "sourate" }, 404);
      let part = await env.RAHIM.get("wbwfr:" + n);
      if (!part) {
        const up = await fetch(WBW_FR);
        if (!up.ok) return json({ error: "source" }, 502);
        part = sliceSurah(await up.text(), n);
        if (!part) return json({ error: "format" }, 502);
        await env.RAHIM.put("wbwfr:" + n, part);
      }
      return new Response(part, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=2592000", ...cors } });
    }
    if (req.method === "POST" && (url.pathname === "/sub" || url.pathname === "/unsub")) {
      if (+(req.headers.get("content-length") || 0) > MAX_BODY) return json({ error: "taille" }, 413);
      let b; try { const t = await req.text(); if (t.length > MAX_BODY) return json({ error: "taille" }, 413); b = JSON.parse(t); } catch { return json({ error: "json" }, 400); }
      const sub = b && b.sub;
      if (!sub || typeof sub.endpoint !== "string" || sub.endpoint.length > 1000) return json({ error: "sub" }, 400);
      let host; try { const u = new URL(sub.endpoint); if (u.protocol !== "https:") throw 0; host = u.hostname; } catch { return json({ error: "sub" }, 400); }
      if (!PUSH_HOSTS.test(host)) return json({ error: "service" }, 400);
      const id = await idOf(sub.endpoint), subs = await loadSubs(env);
      if (url.pathname === "/unsub") { delete subs[id]; await env.RAHIM.put("subs", JSON.stringify(subs)); return json({ ok: true }); }
      if (!sub.keys || typeof sub.keys.p256dh !== "string" || typeof sub.keys.auth !== "string" || sub.keys.p256dh.length > 200 || sub.keys.auth.length > 100) return json({ error: "keys" }, 400);
      const ev = (Array.isArray(b.ev) ? b.ev : []).slice(0, MAX_EVENTS).map(cleanEvent).filter(Boolean);
      // Ménage : on retire les abonnements dont tous les rappels sont passés ; on plafonne le nombre total.
      const nowMin = Math.floor(Date.now() / 60000);
      for (const [k, x] of Object.entries(subs)) if (k !== id && !(x.ev || []).some((e) => e[0] >= nowMin)) delete subs[k];
      if (!subs[id] && Object.keys(subs).length >= MAX_SUBS) return json({ error: "complet" }, 503);
      subs[id] = { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth }, ev, at: Date.now() };
      await env.RAHIM.put("subs", JSON.stringify(subs));
      if (b.test) { const v = await vapid(env); const s = await push(v, subs[id], { title: "Rahim", body: "Les notifications fonctionnent.", tag: "test", type: "test" }); return json({ ok: true, test: s }); }
      return json({ ok: true, n: ev.length });
    }
    return json({ service: "rahim-adhan", ok: true });
  },
  async scheduled(ctrl, env, ctx) {
    const m = Math.floor((ctrl.scheduledTime || Date.now()) / 60000);
    const subs = await loadSubs(env);
    const due = [];
    for (const [id, s] of Object.entries(subs)) for (const e of s.ev || []) if (e[0] === m) due.push([id, s, e]);
    if (!due.length) return;
    const v = await vapid(env);
    let gone = false;
    await Promise.all(due.map(async ([id, s, e]) => {
      try { const st = await push(v, s, message(e)); if (st === 404 || st === 410) { delete subs[id]; gone = true; } } catch (err) { console.log("push", err); }
    }));
    if (gone) await env.RAHIM.put("subs", JSON.stringify(subs));
  },
};
