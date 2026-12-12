// 3lech la — service de synchronisation familiale (Cloudflare Workers + KV "FAM").
// GET /f/CODE : état de la famille.  PUT /f/CODE : fusionne l'état reçu avec l'état stocké et renvoie le résultat.
const APP_ORIGIN = "https://imadmechri-ux.github.io";
const cors = { "access-control-allow-origin": APP_ORIGIN, "access-control-allow-methods": "GET,PUT,OPTIONS", "access-control-allow-headers": "content-type", vary: "origin" };
const MAX_BODY = 900000;
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...cors } });

// Même fusion que dans l'appli : enregistrement le plus récent (upd), union du journal, maximum des compteurs.
function mergeRec(a = {}, b = {}) {
  const o = {};
  for (const k of Object.keys(a)) o[k] = a[k];
  for (const k of Object.keys(b)) if (!o[k] || (b[k] && (b[k].upd || 0) > (o[k].upd || 0))) o[k] = b[k];
  return o;
}
function mergeMax(a = {}, b = {}) {
  const o = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[k], y = b[k];
    if (typeof x === "number" || typeof y === "number") o[k] = Math.max(+x || 0, +y || 0);
    else if (x && y && typeof x === "object") o[k] = mergeMax(x, y);
    else o[k] = x !== undefined ? x : y;
  }
  return o;
}
export function merge(A, B) {
  if (!A) return B; if (!B) return A;
  const ex = {};
  for (const k of new Set([...Object.keys(A.extra || {}), ...Object.keys(B.extra || {})])) ex[k] = mergeRec((A.extra || {})[k], (B.extra || {})[k]);
  return {
    v: 1, fam: A.fam || B.fam,
    kids: mergeRec(A.kids, B.kids), adults: mergeRec(A.adults, B.adults), rewards: mergeRec(A.rewards, B.rewards), reqs: mergeRec(A.reqs, B.reqs),
    log: Object.assign({}, A.log, B.log), prog: mergeMax(A.prog, B.prog), time: mergeMax(A.time, B.time), extra: ex,
    settings: ((B.settings || {}).upd || 0) > ((A.settings || {}).upd || 0) ? B.settings : A.settings,
  };
}
const isObj = (x) => x && typeof x === "object" && !Array.isArray(x);
function valid(s, code) {
  if (!isObj(s) || s.v !== 1 || s.fam !== code) return false;
  for (const k of ["kids", "adults", "rewards", "reqs", "log", "prog", "time"]) if (s[k] !== undefined && !isObj(s[k])) return false;
  return Object.keys(s.kids || {}).length <= 20 && Object.keys(s.adults || {}).length <= 20 && Object.keys(s.rewards || {}).length <= 100;
}
const hits = new Map();
function tooMany(req) {
  const ip = req.headers.get("cf-connecting-ip") || "?", now = Date.now(), h = hits.get(ip);
  if (!h || now - h.t > 60000) { hits.set(ip, { t: now, n: 1 }); if (hits.size > 5000) hits.clear(); return false; }
  return ++h.n > 60;
}

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    const url = new URL(req.url);
    if (url.pathname === "/") return json({ service: "alech-la-sync", ok: true, v: 1 });
    const m = url.pathname.match(/^\/f\/([A-Z0-9]{12})$/);
    if (!m) return json({ error: "introuvable" }, 404);
    if (req.headers.get("origin") && req.headers.get("origin") !== APP_ORIGIN) return json({ error: "origine" }, 403);
    if (tooMany(req)) return json({ error: "trop de demandes" }, 429);
    const key = "fam:" + m[1];
    if (req.method === "GET") {
      const cur = await env.FAM.get(key);
      if (!cur) return json({ error: "famille inconnue" }, 404);
      return new Response(cur, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...cors } });
    }
    if (req.method === "PUT") {
      if (+(req.headers.get("content-length") || 0) > MAX_BODY) return json({ error: "taille" }, 413);
      let body; try { const t = await req.text(); if (t.length > MAX_BODY) return json({ error: "taille" }, 413); body = JSON.parse(t); } catch { return json({ error: "json" }, 400); }
      if (!valid(body, m[1])) return json({ error: "format" }, 400);
      const curTxt = await env.FAM.get(key);
      const merged = merge(curTxt ? JSON.parse(curTxt) : null, body);
      const out = JSON.stringify(merged);
      if (out !== curTxt) await env.FAM.put(key, out);   // n'écrit que si quelque chose a changé
      return new Response(out, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...cors } });
    }
    return json({ error: "méthode" }, 405);
  },
};
