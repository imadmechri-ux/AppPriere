// État du RER A au départ de Sartrouville, pour l'écran maison (page Liseuse/ecran).
// Source : ratpstatus.fr (données ouvertes PRIM Île-de-France Mobilités, relevées toutes les 2 minutes).
// Le tri « touche ou non Sartrouville » est fait ici, d'après les gares citées dans chaque message.
const PAGE = "https://ratpstatus.fr/trains.html";

export const plain = (h) => String(h || "").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&eacute;/g, "é").replace(/&egrave;/g, "è").replace(/&agrave;/g, "à").replace(/&amp;/g, "&")
  .replace(/[ \t\r]+/g, " ").replace(/ *\n[ \n]*/g, "\n").trim();
const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[‐-―\-]/g, " ").replace(/[’']/g, " ").replace(/ +/g, " ");

// Position sur l'axe ouest → est. Sartrouville = 5. « 20 » : branches est. « g » : branche de Saint-Germain, qui rejoint l'axe à Nanterre-Préfecture (8).
const G = "g";
const GARES = [
  [/cergy( |s)le haut|cergy (saint|st) christophe|cergy prefecture/, 0], [/neuville universite/, 1], [/conflans( sainte honorine| fin d ?oise)?|acheres ville/, 2],
  [/poissy/, 2], [/acheres( grand cormier)?/, 3], [/maisons laffitte?/, 4], [/sartrouville/, 5], [/houilles( carrieres( sur seine)?)?/, 6],
  [/nanterre universite|nanterre ville/, G], [/nanterre( ?prefectu?r?e?)/, 8], [/(la )?defense( grande arche)?/, 9],
  [/ch(arles|\.)? de gaulle( ?etoile)?/, 10], [/auber/, 11], [/chatelet( les halles)?/, 12], [/gare de lyon/, 13], [/nation/, 14], [/vincennes/, 15],
  [/val d europe|val de fontenay|neuilly plaisance|bry sur marne|noisy (le grand|champs)( m[a-z. ]*est| m\.)?|noisiel|lognes|torcy|bussy (saint|st) georges|marne la v(allee)?( chessy| c)?/, 20],
  [/fontenay sous boi(s)?|nogent sur marne|joinville le pont|(saint|st) maur creteil|le parc de (saint|st) maur|champigny|la varenne( chennevieres)?|sucy bonneuil|boissy (saint|st) leger/, 20],
  [/(saint|st) germain en l[a-z.]*|le vesinet( centre| le pecq)?|chatou croissy|rueil malmaison/, G],
];
const RE = new RegExp(GARES.map((g) => "(" + g[0].source.replace(/\((?!\?)/g, "(?:") + ")").join("|"), "g");
const code = (s) => norm(s).replace(RE, (...a) => { const i = a.slice(1, GARES.length + 1).findIndex((x) => x !== undefined); return "§" + GARES[i][1] + "§"; });

function seg(a, b) { // → [ouest, est, sens]
  if (a === G && b === G) return null;
  const o = a === G || b === G, x = a === G ? 8 : +a, y = b === G ? 8 : +b;
  if (o) { const z = a === G ? y : x; if (z === 8) return null; return z > 8 ? [8, z, a === G ? 1 : -1] : [z, 8, a === G ? -1 : 1]; }
  return x <= y ? [x, y, 1] : [y, x, -1];
}
const LISTE = "(?:\\s*(?:,|;|/|•|et(?: de| la)?|ou)\\s*§(?:\\d+|g)§(?!\\s*vers))*";
// Tronçons touchés : { s:[ouest,est], sens:1 vers l'est, -1 vers l'ouest, 0 les deux, stop }
export function troncons(titre, msg) {
  const out = [], corps = msg.split(/\n?\s*Motif\s*:?/i)[0];
  let lieu = false;
  const lire = (txt) => {
    const c = code(txt).replace(/§ ?(\([^)]*\)|a paris) ?/g, "§ ");
    if (/§/.test(c)) lieu = true;
    for (const ph of c.split(/\.\s|\n|(?=\bet (?:tres |fortement )?(?:perturbe|ralenti|interrompu))/)) {
      if (/normal/.test(ph) && !/§.*(perturbe|interrompu)/.test(ph)) continue;
      const stop = /interrompu/.test(ph);
      if (/ensemble (de )?la ligne|toute la ligne|reste de la ligne/.test(ph) && !/normal/.test(ph)) { out.push({ s: [0, 20], sens: 0, stop }); lieu = true; }
      let m;
      const add = (a, liste, deux) => { for (const b of liste.match(/§(\d+|g)§/g) || []) { const t = seg(a, b.slice(1, -1)); if (t) out.push({ s: [t[0], t[1]], sens: deux ? 0 : t[2], stop }); } };
      const r1 = new RegExp("(?:entre|<->)?\\s*§(\\d+|g)§\\s*(et|<->|->|vers|:?-)\\s*(§(?:\\d+|g)§" + LISTE + ")", "g");
      while ((m = r1.exec(ph))) {
        const avant = ph.slice(Math.max(0, m.index - 3), m.index + 8);
        if (m[2] === "et" && !/entre/.test(avant)) { r1.lastIndex = m.index + m[0].indexOf("§", 1) + 3; continue; }
        add(m[1], m[3], m[2] === "et" || m[2] === "<->");
      }
    }
  };
  // Titre : « A -> B », « A <-> B », « A - B : suppression »
  const t = titre.replace(/^RER A\s*[:\-–]?\s*/i, "");
  const ct = code(t.replace(/ - /g, " @ ").replace(/<->/g, " # ").replace(/->/g, " > "));
  let m = ct.match(/§(\d+|g)§\s*(@|#|>|\s)\s*§(\d+|g)§(?:\s*\/?\s*§(\d+|g)§)?/);
  if (/toute la ligne|ensemble (de )?la ligne/.test(ct)) { out.push({ s: [0, 20], sens: 0, stop: /interrompu/.test(ct) }); lieu = true; }
  if (m) { lieu = true; const un = m[2] === ">" || (m[2] === "@" && /suppression/.test(ct)); for (const b of [m[3], m[4]]) if (b !== undefined) { const s = seg(m[1], b); if (s) out.push({ s: [s[0], s[1]], sens: un ? s[2] : 0, stop: /interrompu/.test(ct) }); } }
  lire(corps);
  // Une seule gare citée (gare non desservie…)
  if (!out.length) for (const g of code(titre + "\n" + corps).match(/§(\d+|g)§/g) || []) { const x = g.slice(1, -1); if (x !== G && +x < 20) out.push({ s: [+x, +x + .1], sens: 0, stop: false }); }
  if (!out.length && !lieu) out.push({ s: [0, 20], sens: 0, stop: false }); // lieu non précisé : on prévient, par prudence
  return out;
}
const croise = (s, a, b) => s[0] < b && s[1] > a;
// Vers Paris : tout ce qui touche les trains entre Cergy/Poissy et Vincennes dans le sens ouest → est, ou les deux sens.
export function effet(tr) {
  const e = { paris: 0, retour: 0 };
  for (const t of tr) {
    if (!croise(t.s, 0, 15)) continue;
    const n = t.stop && croise(t.s, 5, 10) ? 2 : 1;
    if (t.sens >= 0) e.paris = Math.max(e.paris, n);
    if (t.sens <= 0) e.retour = Math.max(e.retour, n);
  }
  return e;
}
const court = (msg) => msg.split("\n").filter((l) => l && !/^Pour (plus d|préparer)|fil (X|Twitter)|^Les horaires du calculateur/i.test(l)).join(" ").replace(/\s+/g, " ").slice(0, 420).trim();

// Heure de Paris → secondes UTC
export function parisEpoch(d, mo, y, h, mi, s) {
  const u = Date.UTC(y, mo - 1, d, h, mi, s);
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }).formatToParts(new Date(u)).map((x) => [x.type, +x.value]));
  return (u - (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - u)) / 1000;
}
export function analyser(html) {
  const maj = html.match(/dernière récupération[\s\S]{0,400}?>(\d{2})\/(\d{2})\/(\d{4}) à (\d{2}):(\d{2}):(\d{2})</);
  const i = html.indexOf('id="disruptions_inprogress"'), j = html.indexOf('id="title_disruptions_finishes"');
  const l = html.indexOf('data-id="A"><div class="logo"'), lf = html.indexOf("dispoligne", l);
  if (!maj || i < 0 || j < i || l < 0 || lf < 0) throw new Error("format");
  // Dernière case écoulée de la ligne : « no » = service terminé ou pas commencé
  const cases = [...html.slice(l, lf).matchAll(/<i class="i (\w+)/g)].map((m) => m[1]).filter((c) => c !== "e");
  if (!cases.length) throw new Error("format");
  const out = { etat: "ok", retour: "ok", maj: parisEpoch(+maj[1], +maj[2], +maj[3], +maj[4], +maj[5], +maj[6]), messages: [], ailleurs: 0 };
  let paris = 0, retour = 0, travaux = true;
  for (const b of html.slice(i, j).split(/(?=<div data-line=")/).slice(1)) {
    if (!b.startsWith('<div data-line="A"')) continue;
    const li = b.split("<li>").slice(1), actif = li.filter((x) => x.includes("⏳"));
    for (const x of actif.length ? actif : li.slice(0, 1)) {
      const m = x.match(/^<span class="(\w+)"><\/span>[\s\S]*?<br \/><br \/><\/span>([\s\S]*?)<p class="ellips">([\s\S]*?)<\/p>/);
      if (!m) throw new Error("format");
      if (m[1] === "ok") continue;
      const titre = plain(m[2]), msg = plain(m[3]), e = effet(troncons(titre, msg));
      if (!e.paris && !e.retour) { out.ailleurs++; continue; }
      if (m[1] !== "tx") travaux = false;
      paris = Math.max(paris, e.paris); retour = Math.max(retour, e.retour);
      const texte = court(msg);
      if (!out.messages.some((y) => y.texte === texte)) out.messages.push({ sens: e.paris && e.retour ? "deux" : e.paris ? "paris" : "retour", texte });
    }
  }
  const mot = (n) => n === 2 ? "stop" : n ? (travaux ? "travaux" : "gene") : "ok";
  out.etat = mot(paris); out.retour = mot(retour);
  out.messages.sort((a, b) => (a.sens === "retour") - (b.sens === "retour"));
  out.messages = out.messages.slice(0, 4);
  if (cases[cases.length - 1] === "no" && !out.messages.length) out.etat = out.retour = "fini";
  return out;
}
// Annonces officielles de longue durée que ratpstatus.fr écarte (relevées dans l'appli Île-de-France Mobilités), avec date de fin.
const ANNONCES = [{ fin: parisEpoch(2, 1, 2027, 1, 0, 0), texte: "Offre réduite jusqu'au 1er janvier : certains trains ne circulent pas." }];
export const annonces = (t = Date.now() / 1000) => ANNONCES.filter((a) => a.fin > t).map((a) => a.texte);
let memo = null, panne = 0, enCours = null;
async function relever() {
  const r = await fetch(PAGE, { headers: { "user-agent": "ecran-maison (usage familial)" }, signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error("source");
  return analyser(await r.text());
}
export async function rera() {
  const t = Date.now();
  if (memo && t - memo.t < 60000) return { ...memo.d, infos: annonces() };
  // Un seul relevé à la fois (les demandes simultanées l'attendent) ; en cas de panne, un seul essai par minute.
  if (!enCours && t - panne >= 60000) enCours = relever().then((d) => { memo = { t: Date.now(), d }; panne = 0; }, () => { panne = Date.now(); }).finally(() => { enCours = null; });
  if (enCours) await enCours;
  // En panne, on rend le dernier relevé avec son heure : la page n'affiche rien de plus vieux que 20 minutes.
  if (!memo || Date.now() - memo.t > 1200000) throw new Error("source");
  return { ...memo.d, infos: annonces() };
}
