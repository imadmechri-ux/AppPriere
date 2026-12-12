/* 3lech la — appli d'anglais pour Omar et Arij (vanilla JS, sans dépendance)
   Données partagées (S) synchronisées entre les appareils de la famille via le service Cloudflare,
   données propres à l'appareil (L) gardées dans le navigateur. */
"use strict";
const SYNC = "https://alech-la-sync.imad-mechri.workers.dev";
const APP_URL = "https://imadmechri-ux.github.io/AppPriere/3lech-la/";
const KEY_S = "3lechla.shared.v1", KEY_L = "3lechla.local.v1";
const PTS = { ok: 10, speak: 15, match: 15, perfect: 20, lesson: 5, daily: 10, star: 10, test: 50 };

/* ───────────── Textes FR / AR ───────────── */
const TX = {
  sub: ["L'anglais en s'amusant", "الإنجليزية باللعب والمرح"],
  create: ["Créer la famille", "إنشاء العائلة"],
  join: ["Rejoindre avec un code", "الانضمام برمز"],
  welcome: ["Bienvenue !", "مرحبا بك!"],
  welcomeTxt: ["Le premier adulte crée la famille. Les autres appareils (tablette des enfants, téléphones des parents) la rejoignent avec le lien ou le code.", "أول شخص بالغ ينشئ العائلة. الأجهزة الأخرى (لوحة الأطفال، هواتف الأولياء) تنضم إليها بالرابط أو بالرمز."],
  who: ["Qui joue aujourd'hui ?", "من سيلعب اليوم؟"],
  parents: ["Espace parents", "فضاء الأولياء"],
  pts: ["points", "نقطة"],
  back: ["Retour", "رجوع"],
  next: ["Continuer", "متابعة"],
  save: ["Enregistrer", "حفظ"],
  saved: ["Enregistré ✓", "تم الحفظ ✓"],
  cancel: ["Annuler", "إلغاء"],
  ok: ["OK", "حسنا"],
  yourName: ["Ton prénom (ex. Tonton Imad)", "اسمك (مثلا: تونتون عماد)"],
  pin: ["Code parent (4 à 6 chiffres)", "رمز الولي (من 4 إلى 6 أرقام)"],
  pin2: ["Confirme le code", "أكّد الرمز"],
  secretQ: ["Question secrète (si tu oublies ton code)", "سؤال سري (إذا نسيت الرمز)"],
  secretA: ["Réponse secrète", "الجواب السري"],
  qs: [["Le prénom de mon premier enseignant ?", "Ma ville de naissance ?", "Le nom de mon premier animal ?", "Mon plat préféré ?"], ["اسم أول معلم لي؟", "مدينة ولادتي؟", "اسم أول حيوان أليف لي؟", "طبقي المفضل؟"]],
  kids: ["Les enfants", "الأطفال"],
  kidName: ["Prénom", "الاسم"], age: ["Âge", "العمر"], avatar: ["Avatar", "الصورة"], kidLang: ["Langue des consignes", "لغة التعليمات"],
  addKid: ["+ Ajouter un enfant", "+ إضافة طفل"],
  finish: ["Terminer", "إنهاء"],
  famReady: ["La famille est prête !", "العائلة جاهزة!"],
  famShare: ["Envoie ce lien aux parents d'Omar et Arij, et ouvre-le sur la tablette des enfants :", "أرسل هذا الرابط إلى والدَي عمر وأريج، وافتحه على لوحة الأطفال:"],
  famCode: ["Code de la famille", "رمز العائلة"],
  share: ["Partager le lien", "مشاركة الرابط"],
  copy: ["Copier", "نسخ"], copied: ["Copié ✓", "تم النسخ ✓"],
  whatsapp: ["Envoyer par WhatsApp", "إرسال عبر واتساب"],
  joinTitle: ["Rejoindre la famille", "الانضمام إلى العائلة"],
  joinTxt: ["Tape le code reçu (12 lettres et chiffres).", "اكتب الرمز الذي وصلك (12 حرفا ورقما)."],
  joinBad: ["Code introuvable. Vérifie-le ou réessaie avec Internet.", "الرمز غير موجود. تحقق منه أو أعد المحاولة مع الإنترنت."],
  joinOk: ["Bienvenue dans la famille !", "مرحبا بك في العائلة!"],
  pinWrong: ["Code incorrect", "الرمز غير صحيح"],
  pinMismatch: ["Les deux codes ne sont pas identiques", "الرمزان غير متطابقين"],
  pinShort: ["Le code doit avoir 4 à 6 chiffres", "يجب أن يتكون الرمز من 4 إلى 6 أرقام"],
  fill: ["Remplis tous les champs", "املأ كل الخانات"],
  forgot: ["Code oublié ?", "نسيت الرمز؟"],
  newPin: ["Nouveau code", "رمز جديد"],
  answerWrong: ["Réponse incorrecte", "الجواب غير صحيح"],
  whoAdult: ["Qui es-tu ?", "من أنت؟"],
  enterPin: ["Tape ton code", "اكتب رمزك"],
  testTitle: ["Le test de départ", "اختبار البداية"],
  testTxt: ["Quelques questions pour savoir par où commencer. Pas de stress : ce n'est pas une note ! 😊", "بعض الأسئلة لنعرف من أين نبدأ. لا تقلق: هذه ليست علامة! 😊"],
  start: ["C'est parti !", "هيا بنا!"],
  testDone: ["Test terminé !", "انتهى الاختبار!"],
  yourLevel: ["Tu commences au", "ستبدأ من"],
  path: ["Mon parcours", "مساري"], review: ["Révision", "مراجعة"], shop: ["Récompenses", "المكافآت"], myReq: ["Mes demandes", "طلباتي"],
  lesson: ["Leçon", "الدرس"], play: ["Jouer", "العب"], tipT: ["La règle", "القاعدة"],
  lessonDone: ["J'ai lu la leçon ✓", "قرأت الدرس ✓"],
  locked: ["Termine la leçon d'avant pour débloquer", "أكمل الدرس السابق لفتح هذا الدرس"],
  qPic: ["Comment dit-on en anglais ?", "كيف نقول بالإنجليزية؟"],
  qListen: ["Écoute et choisis", "استمع واختر"],
  qTr: ["Quel est le mot anglais ?", "ما هي الكلمة الإنجليزية؟"],
  qEn: ["Que veut dire ce mot ?", "ماذا تعني هذه الكلمة؟"],
  qGram: ["Complète la phrase", "أكمل الجملة"],
  qSpell: ["Écris le mot en anglais", "اكتب الكلمة بالإنجليزية"],
  qSpeak: ["Dis ce mot en anglais", "قل هذه الكلمة بالإنجليزية"],
  qMatch: ["Relie les paires", "صل بين الأزواج"],
  tapMic: ["Touche le micro et parle", "المس الميكروفون وتكلم"],
  heard: ["J'ai entendu :", "سمعت:"],
  tryAgain: ["Essaie encore !", "حاول مرة أخرى!"],
  skip: ["Passer", "تخطي"],
  listen: ["Écouter", "استمع"],
  great: [["Bravo !", "Super !", "Excellent !", "Génial !", "Bien joué !"], ["أحسنت!", "رائع!", "ممتاز!", "مذهل!", "برافو!"]],
  wrong: ["Presque ! La bonne réponse :", "تقريبا! الجواب الصحيح:"],
  result: ["Résultat", "النتيجة"],
  good: ["bonnes réponses", "إجابات صحيحة"],
  earned: ["Points gagnés", "النقاط المكتسبة"],
  perfect: ["Sans faute ! +", "بدون أخطاء! +"],
  newStars: ["Nouvelles étoiles ! +", "نجوم جديدة! +"],
  dailyB: ["Première séance du jour ! +", "أول حصة اليوم! +"],
  again: ["Rejouer", "العب مرة أخرى"],
  toPath: ["Mon parcours", "مساري"],
  ask: ["Demander", "اطلب"],
  missing: ["Encore", "تبقى"],
  asked: ["Demande envoyée ! Un parent va la valider. 🎉", "تم إرسال الطلب! سيوافق عليه أحد الأولياء. 🎉"],
  confirmAsk: ["Demander cette récompense ?", "هل تريد طلب هذه المكافأة؟"],
  st_wait: ["En attente", "في الانتظار"], st_ok: ["Accepté 🎉", "مقبول 🎉"], st_no: ["Refusé (points rendus)", "مرفوض (أُرجعت النقاط)"],
  noReq: ["Aucune demande pour l'instant.", "لا توجد طلبات حاليا."],
  noReview: ["Aucun mot à revoir. Continue comme ça ! 🌟", "لا توجد كلمات للمراجعة. واصل هكذا! 🌟"],
  reviewTxt: ["Les mots où tu t'es trompé. Révise-les pour gagner des points !", "الكلمات التي أخطأت فيها. راجعها لتكسب النقاط!"],
  reviewGo: ["Réviser ces mots", "راجع هذه الكلمات"],
  pauseT: ["C'est l'heure de la pause ! 🧃", "حان وقت الاستراحة! 🧃"],
  pauseTxt: ["Tu as travaillé une heure. Bouge un peu, bois de l'eau. Reprise dans", "عملت ساعة كاملة. تحرك قليلا واشرب الماء. نعود بعد"],
  dayT: ["Bravo pour aujourd'hui ! 🌙", "أحسنت اليوم! 🌙"],
  dayTxt: ["Tu as atteint ton temps du jour. À demain !", "وصلت إلى وقتك اليومي. إلى الغد!"],
  min: ["min", "دقيقة"],
  level: ["Niveau", "المستوى"],
  lang: ["Langue", "اللغة"],
  sync_ok: ["Synchronisé", "متزامن"], sync_ko: ["Hors ligne", "غير متصل"], sync_wait: ["Synchronisation…", "جارٍ التزامن…"], sync_none: ["Sur cet appareil seulement", "على هذا الجهاز فقط"],
  lock: ["Verrouiller", "قفل"],
  tReq: ["Demandes", "الطلبات"], tProg: ["Progrès", "التقدم"], tRew: ["Récompenses", "المكافآت"], tFam: ["Famille & réglages", "العائلة والإعدادات"],
  approve: ["Accepter", "قبول"], refuse: ["Refuser", "رفض"],
  pending: ["En attente", "في الانتظار"], history: ["Historique", "السجل"],
  balance: ["Solde", "الرصيد"], totalEarned: ["Gagnés au total", "المجموع المكتسب"],
  lessons: ["Leçons réussies", "الدروس المنجزة"], accuracy: ["Réussite (7 jours)", "نسبة النجاح (7 أيام)"],
  timeToday: ["Temps aujourd'hui", "الوقت اليوم"], timeWeek: ["Temps (7 jours)", "الوقت (7 أيام)"],
  lastAct: ["Dernière activité", "آخر نشاط"], never: ["jamais", "أبدا"],
  weakWords: ["Mots à revoir", "كلمات للمراجعة"], recent: ["Activité récente", "النشاط الأخير"],
  bonus: ["Donner des points bonus", "إعطاء نقاط إضافية"], bonusWhy: ["Pourquoi ? (ex. bonne note)", "لماذا؟ (مثلا: علامة جيدة)"], give: ["Donner", "أعط"],
  extra: ["+15 min aujourd'hui", "+15 دقيقة اليوم"],
  rewEmoji: ["Emoji", "رمز"], rewLabel: ["Récompense", "المكافأة"], rewAr: ["En arabe (facultatif)", "بالعربية (اختياري)"], rewCost: ["Points", "النقاط"],
  addRew: ["+ Ajouter une récompense", "+ إضافة مكافأة"], del: ["Supprimer", "حذف"],
  timeRules: ["Temps d'écran", "وقت الشاشة"], sessMax: ["Durée avant pause (min)", "المدة قبل الاستراحة (دقيقة)"], pauseLen: ["Durée de la pause (min)", "مدة الاستراحة (دقيقة)"], dayMax: ["Maximum par jour (min)", "الحد الأقصى في اليوم (دقيقة)"],
  adults: ["Les adultes", "البالغون"], addAdult: ["+ Ajouter un adulte", "+ إضافة شخص بالغ"],
  redoTest: ["Refaire le test de départ", "إعادة اختبار البداية"],
  redoConfirm: ["Refaire le test ? Les points et étoiles sont gardés.", "إعادة الاختبار؟ النقاط والنجوم محفوظة."],
  reqFrom: ["demande", "يطلب"],
  newReq: ["nouvelle(s) demande(s)", "طلب(ات) جديد(ة)"],
  testPts: ["Bonus test : +", "مكافأة الاختبار: +"],
  noSpeech: ["Le micro n'est pas disponible sur cet appareil.", "الميكروفون غير متوفر على هذا الجهاز."],
  famLink: ["Lien de la famille", "رابط العائلة"],
  leave: ["Quitter cette famille sur cet appareil", "مغادرة العائلة على هذا الجهاز"],
  leaveConfirm: ["Effacer les données de cet appareil ? (Les données restent sur les autres appareils.)", "حذف بيانات هذا الجهاز؟ (تبقى البيانات على الأجهزة الأخرى.)"],
  wordsCount: ["mots", "كلمات"],
  lvlNames: [["Premiers pas", "Explorateur", "Voyageur"], ["الخطوات الأولى", "المستكشف", "المسافر"]],
  joinOther: ["Cet appareil est déjà dans une famille. La remplacer par celle du lien ?", "هذا الجهاز مسجل في عائلة. هل تريد استبدالها بعائلة الرابط؟"],
};
let LANG = "fr";
const t = (k) => { const v = TX[k]; return v ? v[LANG === "ar" ? 1 : 0] : k; };

/* ───────────── Outils ───────────── */
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const en = (s) => `<span class="en" dir="ltr">${esc(s)}</span>`;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a) => a[(Math.random() * a.length) | 0];
const sum = (a) => a.reduce((x, y) => x + y, 0);
const UNIT = Object.fromEntries(UNITS.map((u) => [u.id, u]));
const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const tr = (w) => (LANG === "ar" ? w[3] : w[2]);
const fmtMin = (sec) => `${Math.round(sec / 60)} ${t("min")}`;
const fmtDate = (ts) => new Date(ts).toLocaleDateString(LANG === "ar" ? "ar-TN" : "fr-FR", { weekday: "short", day: "numeric", month: "short" });

/* ───────────── État ───────────── */
const blankS = (fam) => ({ v: 1, fam, kids: {}, adults: {}, rewards: {}, reqs: {}, log: {}, prog: {}, time: {}, extra: {}, settings: { sessMax: 60, pause: 5, dayMax: 120, upd: 1 } });
let S = null, L = null;
function loadAll() {
  try { S = JSON.parse(localStorage.getItem(KEY_S) || "null"); } catch { S = null; }
  try { L = JSON.parse(localStorage.getItem(KEY_L) || "null"); } catch { L = null; }
  L = Object.assign({ ui: "fr", fam: null, unlock: null, time: {}, cont: {}, lastTick: {}, pauseUntil: {}, dirty: false, lastSync: 0 }, L || {});
}
function persist() { try { localStorage.setItem(KEY_S, JSON.stringify(S)); localStorage.setItem(KEY_L, JSON.stringify(L)); } catch {} }
function change() { L.dirty = true; persist(); scheduleSync(1500); }

/* Fusion des données de deux appareils (identique côté service) */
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
function merge(A, B) {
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

/* ───────────── Synchronisation ───────────── */
let syncing = false, syncAgain = false, syncTimer = null, syncState = "none";
function scheduleSync(ms = 1500) { clearTimeout(syncTimer); syncTimer = setTimeout(sync, ms); }
function setSync(s) { syncState = s; const el = $("#syncbox"); if (el) el.outerHTML = syncBox(); }
function syncBox() {
  const s = L.fam ? syncState : "none";
  const cls = s === "ok" ? "ok" : s === "ko" ? "ko" : s === "wait" ? "wait" : "";
  return `<span class="sync" id="syncbox"><i class="dot ${cls}"></i>${t("sync_" + (s === "none" && L.fam ? "wait" : s))}</span>`;
}
async function sync() {
  if (!L.fam || !S) return;
  if (syncing) { syncAgain = true; return; }
  syncing = true; setSync("wait");
  try {
    let remote = null;
    const g = await fetch(`${SYNC}/f/${L.fam}`, { cache: "no-store" });
    if (g.ok) remote = await g.json(); else if (g.status !== 404) throw new Error(g.status);
    const before = JSON.stringify(S);
    const merged = merge(remote, S);
    if (!remote || L.dirty || JSON.stringify(merged) !== JSON.stringify(remote)) {
      const p = await fetch(`${SYNC}/f/${L.fam}`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(merged) });
      if (!p.ok) throw new Error(p.status);
      S = merge(await p.json(), merged);
    } else S = merged;
    L.dirty = false; L.lastSync = Date.now(); persist(); setSync("ok");
    if (JSON.stringify(S) !== before && view.live) render();
  } catch (e) { setSync("ko"); }
  syncing = false;
  if (syncAgain) { syncAgain = false; scheduleSync(500); }
}

/* ───────────── Sécurité des codes ───────────── */
async function hashOf(secret, salt) {
  const enc = new TextEncoder();
  if (!(window.crypto && crypto.subtle)) { let h = 0; for (const c of salt + secret) h = (h * 31 + c.charCodeAt(0)) | 0; return "w" + h; }
  const k = await crypto.subtle.importKey("raw", enc.encode(secret), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: enc.encode("3lechla:" + salt), iterations: 60000, hash: "SHA-256" }, k, 256);
  return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, "0")).join("");
}
const normAns = (s) => norm(s).replace(/ /g, "");
function famCode() { const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; const r = crypto.getRandomValues(new Uint8Array(12)); return Array.from(r, (x) => A[x % A.length]).join(""); }
const prettyCode = (c) => (c || "").replace(/(.{4})(?=.)/g, "$1-");

/* ───────────── Voix ───────────── */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let voice = null;
/* Choisit la voix anglaise la plus naturelle de l'appareil (voix « Natural », « Enhanced », Google…),
   de préférence une voix de femme claire, en anglais britannique puis américain. */
function voiceScore(v) {
  const n = v.name.toLowerCase(), l = v.lang.replace("_", "-").toLowerCase();
  let s = 0;
  if (l === "en-gb") s += 30; else if (l === "en-us") s += 25; else if (/^en-(au|ie|ca|nz)/.test(l)) s += 10;
  if (/natural|neural|online/.test(n)) s += 50;
  if (/premium|enhanced|amélior|premium/.test(n)) s += 45;
  if (/google/.test(n)) s += 35;
  if (/sonia|libby|maisie|aria|jenny|ana|emma|serena|kate|stephanie|samantha|karen|moira|martha|ava|zoe|allison|susan|female/.test(n)) s += 15;
  if (/novelty|whisper|bad news|bells|boing|bubbles|cellos|jester|organ|superstar|trinoids|zarvox|albert|fred|junior|ralph|grandpa|grandma|eddy|flo|reed|rocko|sandy|shelley/.test(n)) s -= 100;
  if (v.localService) s += 3;
  return s;
}
function pickVoice() {
  if (!("speechSynthesis" in window)) return;
  const vs = speechSynthesis.getVoices().filter((v) => /^en[-_]/i.test(v.lang));
  voice = vs.sort((a, b) => voiceScore(b) - voiceScore(a))[0] || null;
}
if ("speechSynthesis" in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
/* Voix posée pour les enfants : un peu lente et claire. Toucher deux fois le même mot = version très lente. */
let lastSay = { text: "", at: 0 };
function say(text, rate) {
  if (!("speechSynthesis" in window) || !text) return;
  const clean = String(text).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "").replace(/[_*#]/g, " ").trim();
  if (!clean) return;
  const again = clean === lastSay.text && Date.now() - lastSay.at < 5000;
  lastSay = { text: again ? "" : clean, at: Date.now() };
  const r = rate || (again ? 0.55 : 0.8);
  try {
    if (!voice) pickVoice();
    speechSynthesis.cancel();
    if (speechSynthesis.paused) speechSynthesis.resume();
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = voice ? voice.lang.replace("_", "-") : "en-GB";
    if (voice) u.voice = voice;
    u.rate = r; u.pitch = 1.05; u.volume = 1;
    /* Petit délai : évite que Chrome avale le mot juste après cancel() */
    setTimeout(() => { try { speechSynthesis.speak(u); } catch {} }, 60);
  } catch {}
}
let actx = null;
function beep(ok) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = ok ? [660, 880] : [300, 220];
    notes.forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = f; o.type = "sine"; g.gain.setValueAtTime(0.15, actx.currentTime + i * 0.12); g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + i * 0.12 + 0.2); o.connect(g).connect(actx.destination); o.start(actx.currentTime + i * 0.12); o.stop(actx.currentTime + i * 0.12 + 0.22); });
  } catch {}
}
function confetti() {
  const box = document.createElement("div"); box.className = "confetti";
  const em = ["⭐", "🎉", "✨", "🌟", "🎊", "💫"];
  for (let i = 0; i < 28; i++) { const e = document.createElement("i"); e.textContent = pick(em); e.style.left = Math.random() * 100 + "vw"; e.style.animationDelay = Math.random() * 0.6 + "s"; box.appendChild(e); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 3200);
}
function toast(msg) { const d = document.createElement("div"); d.className = "toast"; d.textContent = msg; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }

/* ───────────── Calculs enfant ───────────── */
const kidsList = () => Object.values(S.kids || {}).filter((k) => !k.del).sort((a, b) => (a.order || 0) - (b.order || 0));
const adultsList = () => Object.values(S.adults || {}).filter((a) => !a.del);
const rewardsList = () => Object.values(S.rewards || {}).filter((r) => !r.del).sort((a, b) => a.cost - b.cost);
const logsOf = (kid) => Object.values(S.log || {}).filter((l) => l.k === kid);
const earned = (kid) => sum(logsOf(kid).map((l) => l.p || 0));
const reserved = (kid) => sum(Object.values(S.reqs || {}).filter((r) => r.k === kid && r.st !== "no").map((r) => r.cost));
const balance = (kid) => earned(kid) - reserved(kid);
const starsOf = (kid, u) => (((S.prog || {})[kid] || {}).u || {})[u]?.s || 0;
const pendingCount = () => Object.values(S.reqs || {}).filter((r) => r.st === "wait").length;
function unlocked(kid, idx) {
  const k = S.kids[kid], u = UNITS[idx], P = k.level || 1;
  if (u.lvl < P) return true;
  if (u.lvl === P && UNITS.findIndex((x) => x.lvl === P) === idx) return true;
  return idx > 0 && starsOf(kid, UNITS[idx - 1].id) >= 1;
}
function currentLevel(kid) { let lv = S.kids[kid].level || 1; UNITS.forEach((u, i) => { if (unlocked(kid, i)) lv = Math.max(lv, u.lvl); }); return lv; }
function wordStats(kid) { return (((S.prog || {})[kid] || {}).w) || {}; }
function weakWords(kid) {
  const ws = wordStats(kid), out = [];
  for (const [key, st] of Object.entries(ws)) { const score = (st.ko || 0) - Math.floor((st.ok || 0) / 2); if (st.ko && score > 0) { const [uid_, i] = key.split(":"); const u = UNIT[uid_]; if (u && u.words[+i]) out.push({ u, i: +i, w: u.words[+i], score }); } }
  return out.sort((a, b) => b.score - a.score);
}
function bump(kid, key, ok) {
  S.prog = S.prog || {}; S.prog[kid] = S.prog[kid] || { u: {}, w: {} }; S.prog[kid].w = S.prog[kid].w || {};
  const st = S.prog[kid].w[key] || { ok: 0, ko: 0 }; st[ok ? "ok" : "ko"]++; S.prog[kid].w[key] = st;
}
function addLog(e) { const id = uid(); S.log[id] = Object.assign({ id, t: Date.now() }, e); return id; }

/* ───────────── Temps d'écran ───────────── */
const todaySec = (kid) => Math.max(((L.time[kid] || {})[dayKey()] || 0), (((S.time || {})[kid] || {})[dayKey()] || 0));
const extraMin = (kid) => (((S.extra || {})[kid] || {})[dayKey()] || {}).min || 0;
function blockOf(kid) {
  const st = S.settings || {};
  if ((L.pauseUntil[kid] || 0) > Date.now()) return "pause";
  if (todaySec(kid) >= ((st.dayMax || 120) + extraMin(kid)) * 60) return "day";
  return null;
}
setInterval(() => {
  if (!L || !S || view.mode !== "kid" || document.visibilityState !== "visible") return;
  const kid = view.kid; if (!kid || !S.kids[kid]) return;
  const now = Date.now(), last = L.lastTick[kid] || 0;
  if (now - last > 5 * 60000) L.cont[kid] = 0;
  L.lastTick[kid] = now;
  if (blockOf(kid)) { if (!["pause", "day"].includes(view.name)) go({ name: blockOf(kid) === "pause" ? "pause" : "day", mode: "kid", kid }); return; }
  const d = dayKey(); L.time[kid] = L.time[kid] || {}; L.time[kid][d] = (L.time[kid][d] || 0) + 5; L.cont[kid] = (L.cont[kid] || 0) + 5;
  for (const k of Object.keys(L.time[kid])) if (k < dayKey(new Date(now - 14 * 864e5))) delete L.time[kid][k];
  const rounded = Math.floor(L.time[kid][d] / 300) * 300;
  S.time = S.time || {}; S.time[kid] = S.time[kid] || {};
  if (rounded > (S.time[kid][d] || 0)) { S.time[kid][d] = rounded; change(); }
  const st = S.settings || {};
  if (L.cont[kid] >= (st.sessMax || 60) * 60) { L.cont[kid] = 0; L.pauseUntil[kid] = now + (st.pause || 5) * 60000; persist(); go({ name: "pause", mode: "kid", kid }); return; }
  persist();
  if (view.name === "pause" || view.name === "day") render();
}, 5000);

/* ───────────── Vues ───────────── */
let view = { name: "home" };
function go(v) { view = v; window.scrollTo(0, 0); render(); }
function setLang(l) { LANG = l; document.documentElement.lang = l; document.body.dir = l === "ar" ? "rtl" : "ltr"; }
function render() {
  if (!S) { setLang(L.ui); return paint(view.name === "setup" || view.name === "join" ? VIEWS[view.name](view) : viewWelcome()); }
  if (view.mode === "kid" && view.kid && S.kids[view.kid]) setLang(S.kids[view.kid].lang || "fr"); else setLang(L.ui);
  if (view.mode === "parent" && view.name !== "lock" && !(L.unlock && L.unlock.until > Date.now())) { const ads = adultsList(); view = { name: "lock", mode: "parent", adult: ads.length === 1 ? ads[0].id : null }; }
  if (view.mode === "kid" && view.kid) { const b = blockOf(view.kid); if (b && view.name !== b) view = { name: b, mode: "kid", kid: view.kid }; if (!b && (view.name === "pause" || view.name === "day")) view = { name: "kid", mode: "kid", kid: view.kid, live: true }; }
  const f = VIEWS[view.name] || VIEWS.home;
  paint(f(view));
}
function paint(html) { $("#app").innerHTML = html; const af = $("[autofocus]"); if (af && !("ontouchstart" in window)) af.focus(); }
const langBtn = (cur, act) => `<button class="btn-ghost btn-sm" data-a="${act}">${cur === "ar" ? "FR" : "ع"}</button>`;
const topBar = (title, backAct, extra = "") => `<div class="top">${backAct ? `<button class="btn-ghost btn-sm" data-a="${backAct}">${LANG === "ar" ? "→" : "←"} ${t("back")}</button>` : ""}<div class="title">${title}</div>${extra}</div>`;

function viewWelcome() {
  return `<div class="stack center" style="padding-top:30px">
    <div class="row" style="justify-content:flex-end">${langBtn(L.ui, "uiLang")}</div>
    <div class="hero">🦁🦋</div>
    <div class="logo">3lech <span>la</span> <span style="color:var(--ink);font-size:28px">· علاش لا</span></div>
    <p class="muted">${t("sub")}</p>
    <div class="card stack" style="text-align:start"><h2>${t("welcome")}</h2><p>${t("welcomeTxt")}</p>
      <button class="wide" data-a="setup">👨‍👩‍👧‍👦 ${t("create")}</button>
      <button class="wide btn-ghost" data-a="joinScreen">🔗 ${t("join")}</button></div></div>`;
}

const VIEWS = {};
VIEWS.home = () => {
  const kids = kidsList(), n = pendingCount();
  return `<div class="top"><div class="title"><span class="logo" style="font-size:30px">3lech <span>la</span></span></div>${syncBox()}${langBtn(L.ui, "uiLang")}</div>
  <h2 class="center">${t("who")}</h2>
  <div class="grid">${kids.map((k) => `<div class="card profile" data-a="openKid" data-x="${k.id}"><div class="av">${esc(k.avatar || "🙂")}</div>${esc(k.name)}<span class="pill">⭐ ${balance(k.id)} ${t("pts")}</span></div>`).join("")}
  <div class="card profile" data-a="openParent"><div class="av" style="background:var(--violet2)">🔒</div>${t("parents")}${n ? `<span class="badge">${n}</span>` : ""}</div></div>`;
};

/* Création de la famille */
VIEWS.setup = (v) => {
  const q = TX.qs[LANG === "ar" ? 1 : 0];
  return `${topBar(t("create"), "home0")}
  <div class="card stack"><h2>1. ${t("parents")}</h2>
   <label>${t("yourName")}</label><input id="aName" value="Tonton Imad" maxlength="30">
   <label>${t("pin")}</label><input id="aPin" class="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password">
   <label>${t("pin2")}</label><input id="aPin2" class="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password">
   <label>${t("secretQ")}</label><select id="aQ">${q.map((x) => `<option>${esc(x)}</option>`).join("")}</select>
   <label>${t("secretA")}</label><input id="aAns" maxlength="60" autocomplete="off"></div>
  <div class="card stack" style="margin-top:16px"><h2>2. ${t("kids")}</h2><div id="kidRows">${kidRow("Omar", 11, "🦁", "fr")}${kidRow("Arij", 14, "🦋", "fr")}</div>
   <button class="btn-ghost btn-sm" data-a="addKidRow">${t("addKid")}</button></div>
  <button class="wide btn-green" style="margin-top:18px" data-a="createFam">✅ ${t("finish")}</button>`;
};
const AVATARS = ["🦁", "🦋", "🐯", "🐼", "🦊", "🐬", "🦄", "🐸", "🐨", "🦉", "🐢", "🚀", "⚽", "🌸"];
function kidRow(name = "", age = 10, av = "🙂", lang = "fr", id = "") {
  return `<div class="card kidrow" data-id="${id}" style="box-shadow:none;margin-bottom:10px"><div class="row">
   <div class="grow" style="min-width:140px"><label>${t("kidName")}</label><input class="kName" value="${esc(name)}" maxlength="20"></div>
   <div style="width:90px"><label>${t("age")}</label><input class="kAge" type="number" min="5" max="18" value="${age}"></div>
   <div style="width:100px"><label>${t("avatar")}</label><select class="kAv">${AVATARS.map((a) => `<option ${a === av ? "selected" : ""}>${a}</option>`).join("")}</select></div>
   <div style="width:170px"><label>${t("kidLang")}</label><select class="kLang"><option value="fr" ${lang === "fr" ? "selected" : ""}>Français</option><option value="ar" ${lang === "ar" ? "selected" : ""}>العربية</option></select></div></div></div>`;
}
function readKidRows() { return [...document.querySelectorAll(".kidrow")].map((r, i) => ({ id: r.dataset.id, name: r.querySelector(".kName").value.trim(), age: +r.querySelector(".kAge").value || 10, avatar: r.querySelector(".kAv").value, lang: r.querySelector(".kLang").value, order: i })).filter((k) => k.name); }

VIEWS.created = () => `${topBar(t("famReady"), "")}<div class="card stack center"><div class="hero">🎉</div><p>${t("famShare")}</p>${shareBlock()}<button class="wide" data-a="home0">${t("next")}</button></div>`;
function famLink() { return `${APP_URL}#rejoindre=${L.fam}`; }
function shareBlock() {
  const msg = encodeURIComponent((LANG === "ar" ? "تطبيق 3lech la لتعلم الإنجليزية: " : "Appli 3lech la pour apprendre l'anglais : ") + famLink());
  return `<div class="stack"><div class="muted small">${t("famCode")}</div><div class="code">${prettyCode(L.fam)}</div>
   <input readonly value="${esc(famLink())}" class="en" onclick="this.select()">
   <div class="row" style="justify-content:center">${navigator.share ? `<button class="btn-sm" data-a="shareLink">📤 ${t("share")}</button>` : ""}<button class="btn-ghost btn-sm" data-a="copyLink">📋 ${t("copy")}</button>
   <a class="btn btn-green btn-sm" href="https://wa.me/?text=${msg}" target="_blank" rel="noopener">💬 ${t("whatsapp")}</a></div></div>`;
}

VIEWS.join = (v) => `${topBar(t("joinTitle"), "home0")}<div class="card stack"><p>${t("joinTxt")}</p>
  <input id="jCode" class="code center" maxlength="16" placeholder="XXXX-XXXX-XXXX" value="${esc(prettyCode(v.code || ""))}" autocapitalize="characters" autofocus>
  <button class="wide" data-a="doJoin">🔗 ${t("join")}</button></div>`;

/* Espace enfant */
function kidHeader(k, title, back = "home0") {
  return `<div class="top"><button class="btn-ghost btn-sm" data-a="${back}">${LANG === "ar" ? "→" : "←"}</button><div class="title">${esc(k.avatar)} ${title}</div><span class="pill">⭐ ${balance(k.id)}</span><button class="btn-ghost btn-sm" data-a="kidLang" title="Langue / اللغة">🌐 ${k.lang === "ar" ? "Français" : "العربية"}</button></div>`;
}
const kidTabs = (k, on) => `<div class="tabs">${[["kid", "🗺️ " + t("path")], ["kreview", "🔁 " + t("review")], ["kshop", "🎁 " + t("shop")], ["kreqs", "📬 " + t("myReq")]].map(([n, l]) => `<button class="${on === n ? "on" : ""}" data-a="kidTab" data-x="${n}">${l}</button>`).join("")}</div>`;
VIEWS.chooseLang = (v) => {
  const k = S.kids[v.kid];
  return `<div class="top"><button class="btn-ghost btn-sm" data-a="home0">←</button><div class="title">${esc(k.avatar)} ${esc(k.name)}</div></div>
  <div class="card stack center"><div class="hero">🌍</div><h1>Choisis ta langue<br><span dir="rtl">اختر لغتك</span></h1>
  <p class="muted">Pour les consignes et les explications · للتعليمات والشروحات</p>
  <div class="grid" style="grid-template-columns:1fr 1fr">
   <button class="btn-sun" style="min-height:110px;font-size:24px" data-a="pickLang" data-x="fr">🇫🇷<br>Français</button>
   <button class="btn-sun" style="min-height:110px;font-size:26px" data-a="pickLang" data-x="ar">🇹🇳<br>العربية</button></div>
  <p class="muted small">Tu pourras changer quand tu veux avec le bouton 🌐 · يمكنك التغيير متى شئت بزر 🌐</p></div>`;
};
VIEWS.kid = (v) => {
  const k = S.kids[v.kid];
  if (!k.langSet) return VIEWS.chooseLang(v);
  if (!k.placed) return `${kidHeader(k, esc(k.name))}<div class="card stack center"><div class="hero">🧭</div><h1>${t("testTitle")}</h1><p>${t("testTxt")}</p><button class="btn-sun wide" data-a="startTest">${t("start")}</button></div>`;
  const lvNames = TX.lvlNames[LANG === "ar" ? 1 : 0];
  let html = `${kidHeader(k, esc(k.name))}${kidTabs(k, "kid")}<div class="row"><span class="pill teal">${LEVELS[currentLevel(k.id) - 1].icon} ${t("level")} ${currentLevel(k.id)} · ${lvNames[currentLevel(k.id) - 1]}</span><span class="pill violet">⏱️ ${fmtMin(todaySec(k.id))} / ${(S.settings.dayMax || 120) + extraMin(k.id)} ${t("min")}</span></div>`;
  for (const lv of LEVELS) {
    html += `<div class="lvlhead">${lv.icon} ${LANG === "ar" ? lv.ar : lv.fr}</div><div class="stack">`;
    UNITS.forEach((u, i) => {
      if (u.lvl !== lv.n) return;
      const open = unlocked(k.id, i), s = starsOf(k.id, u.id);
      html += `<div class="card unit ${open ? "" : "locked"}" data-a="${open ? "openUnit" : "lockedUnit"}" data-x="${u.id}"><div class="ic">${u.icon}</div><div class="grow"><div style="font-weight:800;font-size:21px">${en(u.en)}</div><div class="muted small">${esc(LANG === "ar" ? u.ar : u.fr)} · ${u.words.length} ${t("wordsCount")}</div></div><div class="stars">${open ? "⭐".repeat(s) + "☆".repeat(3 - s) : "🔒"}</div></div>`;
    });
    html += `</div>`;
  }
  return html;
};
VIEWS.unit = (v) => {
  const k = S.kids[v.kid], u = UNIT[v.u], s = starsOf(k.id, u.id);
  const read = !!(((S.prog[k.id] || {}).u || {})[u.id] || {}).l;
  return `${kidHeader(k, en(u.en), "toKid")}
  <div class="card stack"><div class="row"><div class="hero">${u.icon}</div><div class="grow"><h1>${en(u.en)}</h1><div class="muted">${esc(LANG === "ar" ? u.ar : u.fr)}</div></div><div class="stars" style="font-size:26px">${"⭐".repeat(s)}${"☆".repeat(3 - s)}</div></div>
  <button class="btn-sun wide" data-a="playUnit" data-x="${u.id}">🎮 ${t("play")}</button></div>
  <h2 style="margin-top:22px">📖 ${t("lesson")}</h2>
  <div class="stack">${u.words.map((w, i) => `<div class="card word" data-a="sayWord" data-x="${esc(w[0])}" style="cursor:pointer"><div class="pic">${u.pics === false && w[1] === "📅" ? "🗓️" : w[1]}</div><div class="grow"><b>${en(w[0])}</b><div class="muted">${esc(tr(w))}</div></div><span style="font-size:26px">🔊</span></div>`).join("")}</div>
  <div class="tip" style="margin-top:16px"><h3>💡 ${t("tipT")}</h3><p>${esc(LANG === "ar" ? u.tip.ar : u.tip.fr)}</p></div>
  ${read ? "" : `<button class="btn-green wide" style="margin-top:16px" data-a="lessonRead" data-x="${u.id}">${t("lessonDone")} (+${PTS.lesson})</button>`}
  <button class="btn-sun wide" style="margin-top:14px" data-a="playUnit" data-x="${u.id}">🎮 ${t("play")}</button>`;
};
VIEWS.kreview = (v) => {
  const k = S.kids[v.kid], ws = weakWords(k.id);
  return `${kidHeader(k, esc(k.name))}${kidTabs(k, "kreview")}${ws.length ? `<p>${t("reviewTxt")}</p><div class="stack">${ws.slice(0, 12).map((x) => `<div class="card word" data-a="sayWord" data-x="${esc(x.w[0])}" style="cursor:pointer"><div class="pic">${x.w[1]}</div><div class="grow"><b>${en(x.w[0])}</b><div class="muted">${esc(tr(x.w))}</div></div>🔊</div>`).join("")}</div>
   <button class="btn-sun wide" style="margin-top:16px" data-a="playReview">🔁 ${t("reviewGo")}</button>` : `<div class="card center"><div class="hero">🌟</div><p>${t("noReview")}</p></div>`}`;
};
VIEWS.kshop = (v) => {
  const k = S.kids[v.kid], bal = balance(k.id);
  return `${kidHeader(k, esc(k.name))}${kidTabs(k, "kshop")}<div class="card center"><div class="muted">${t("balance")}</div><div class="big-num">⭐ ${bal}</div></div>
  <div class="stack" style="margin-top:14px">${rewardsList().map((r) => { const can = bal >= r.cost; return `<div class="card reward"><div class="em">${esc(r.emoji)}</div><div class="grow"><b>${esc(LANG === "ar" && r.ar ? r.ar : r.label)}</b><div class="muted">⭐ ${r.cost} ${t("pts")}</div></div>${can ? `<button class="btn-coral btn-sm" data-a="askReward" data-x="${r.id}">${t("ask")}</button>` : `<span class="pill">${t("missing")} ${r.cost - bal}</span>`}</div>`; }).join("")}</div>`;
};
VIEWS.kreqs = (v) => {
  const k = S.kids[v.kid], rs = Object.values(S.reqs).filter((r) => r.k === k.id).sort((a, b) => b.at - a.at);
  return `${kidHeader(k, esc(k.name))}${kidTabs(k, "kreqs")}${rs.length ? `<div class="stack">${rs.map((r) => `<div class="card reward"><div class="em">${esc(r.emoji)}</div><div class="grow"><b>${esc(LANG === "ar" && r.ar ? r.ar : r.label)}</b><div class="muted small">${fmtDate(r.at)} · ⭐ ${r.cost}</div></div><span class="pill ${r.st === "ok" ? "green" : r.st === "no" ? "coral" : ""}">${t("st_" + r.st)}</span></div>`).join("")}</div>` : `<div class="card center muted">${t("noReq")}</div>`}`;
};
VIEWS.pause = (v) => {
  const k = S.kids[v.kid], left = Math.max(0, Math.ceil(((L.pauseUntil[k.id] || 0) - Date.now()) / 60000));
  return `${kidHeader(k, esc(k.name))}<div class="card stack center"><div class="hero">🧃🤸</div><h1>${t("pauseT")}</h1><p>${t("pauseTxt")} <b>${left} ${t("min")}</b>.</p></div>`;
};
VIEWS.day = (v) => { const k = S.kids[v.kid]; return `${kidHeader(k, esc(k.name))}<div class="card stack center"><div class="hero">🌙⭐</div><h1>${t("dayT")}</h1><p>${t("dayTxt")}</p></div>`; };

/* ───────────── Moteur d'exercices ───────────── */
function wordsPool(unit) { return unit.words.map((w, i) => ({ u: unit, i, w })); }
function distract(item, n, field) {
  const pool = wordsPool(item.u).filter((x) => x.i !== item.i && field(x) !== field(item));
  const seen = new Set([field(item)]), out = [];
  for (const x of shuffle(pool)) { if (!seen.has(field(x))) { seen.add(field(x)); out.push(x); } if (out.length >= n) break; }
  return out;
}
function qVocab(item, type) {
  const w = item.w, key = `${item.u.id}:${item.i}`;
  const usePic = item.u.pics !== false;
  if (type === "pic" && usePic) {
    const opts = shuffle([item, ...distract(item, 3, (x) => x.w[0])]);
    return { kind: "choice", key, word: w[0], title: t("qPic"), head: `<div class="q-big">${w[1]}</div>`, choices: opts.map((x) => ({ html: en(x.w[0]), val: x.w[0] })), ans: w[0], sayAfter: w[0] };
  }
  if (type === "listen") {
    const opts = shuffle([item, ...distract(item, 3, (x) => x.w[0])]);
    return { kind: "choice", key, word: w[0], title: t("qListen"), say: w[0], head: `<button class="btn-violet" data-a="replay" style="font-size:40px;width:120px;height:120px;border-radius:50%">🔊</button>`, choices: opts.map((x) => ({ html: usePic ? `<span class="cp">${x.w[1]}</span>` : esc(tr(x.w)), val: x.w[0] })), ans: w[0] };
  }
  if (type === "en2tr") {
    const opts = shuffle([item, ...distract(item, 3, (x) => tr(x.w))]);
    return { kind: "choice", key, word: w[0], title: t("qEn"), say: w[0], head: `<div class="q-word">${en(w[0])}</div><button class="btn-ghost btn-sm" data-a="replay">🔊 ${t("listen")}</button>`, choices: opts.map((x) => ({ html: esc(tr(x.w)), val: x.w[0] })), ans: w[0] };
  }
  const opts = shuffle([item, ...distract(item, 3, (x) => x.w[0])]);
  return { kind: "choice", key, word: w[0], title: t("qTr"), head: `<div class="q-word">${esc(tr(w))}</div>`, choices: opts.map((x) => ({ html: en(x.w[0]), val: x.w[0] })), ans: w[0], sayAfter: w[0] };
}
function qGram(u, g) { return { kind: "choice", key: null, title: t("qGram"), head: `<div class="q-word" style="font-size:28px">${en(g[0])}</div><div class="muted small" style="margin-top:6px">${esc(g[3] || "")}</div>`, choices: shuffle([g[1], ...g[2]]).map((x) => ({ html: en(x), val: x })), ans: g[1], sayAfter: g[0].replace("___", g[1]).replace(/\s*\(.*?\)/g, "").replace(/[🧤👍😋☀️]/gu, "") }; }
function qSpell(item) { return { kind: "spell", key: `${item.u.id}:${item.i}`, word: item.w[0], title: t("qSpell"), head: `<div class="q-big">${item.u.pics === false ? "" : item.w[1]}</div><div class="q-word" style="font-size:24px">${esc(tr(item.w))}</div>` }; }
function qSpeak(item) { return { kind: "speak", key: `${item.u.id}:${item.i}`, word: item.w[0], title: t("qSpeak"), head: `<div class="q-big">${item.u.pics === false ? "🗣️" : item.w[1]}</div><div class="q-word">${en(item.w[0])}</div><div class="muted">${esc(tr(item.w))}</div><button class="btn-ghost btn-sm" data-a="replay">🔊 ${t("listen")}</button>`, say: item.w[0] }; }
function qMatch(items) { const usePic = items[0].u.pics !== false; return { kind: "match", title: t("qMatch"), head: "", left: shuffle(items).map((x) => ({ k: x.w[0], html: usePic ? `<span class="cp">${x.w[1]}</span>` : esc(tr(x.w)) })), right: shuffle(items).map((x) => ({ k: x.w[0], html: en(x.w[0]) })), keys: items.map((x) => `${x.u.id}:${x.i}`) }; }
const spellable = (x) => /^[a-z]{3,9}$/i.test(x.w[0]);

function buildUnitSession(u) {
  const pool = shuffle(wordsPool(u)), qs = [];
  const vTypes = shuffle(["pic", "listen", "tr2en", "en2tr", "pic", "listen"]);
  let vi = 0;
  const sp = pool.find(spellable);
  if (sp) qs.push(qSpell(sp));
  if (SR) qs.push(qSpeak(pool.find((x) => x !== sp) || pool[0]));
  shuffle(u.gram).slice(0, 2).forEach((g) => qs.push(qGram(u, g)));
  const rest = pool.filter((x) => x !== sp);
  while (qs.length < 7) qs.push(qVocab(rest[vi % rest.length], vTypes[vi++ % vTypes.length]));
  const q = shuffle(qs);
  q.splice(3 + ((Math.random() * 3) | 0), 0, qMatch(shuffle(wordsPool(u)).slice(0, 4)));
  return q;
}
function buildReviewSession(kid) {
  const ws = weakWords(kid).slice(0, 10), qs = [];
  const types = ["tr2en", "listen", "pic", "en2tr"];
  ws.forEach((x, i) => qs.push(spellable(x) && i % 3 === 2 ? qSpell(x) : qVocab(x, types[i % 4])));
  return shuffle(qs).slice(0, 8);
}
function buildTestStage(lv) {
  const us = UNITS.filter((u) => u.lvl === lv), qs = [];
  shuffle(us).slice(0, 4).forEach((u, i) => { const it = pick(wordsPool(u)); qs.push(qVocab(it, ["tr2en", "pic", "listen", "en2tr"][i])); });
  shuffle(us).slice(0, 2).forEach((u) => qs.push(qGram(u, pick(u.gram))));
  return shuffle(qs);
}

let P = null; // partie en cours
function startPlay(kid, mode, unitId) {
  const qs = mode === "unit" ? buildUnitSession(UNIT[unitId]) : mode === "review" ? buildReviewSession(kid) : buildTestStage(1);
  P = { kid, mode, unit: unitId, qs, i: 0, pts: 0, good: 0, n: 0, miss: [], answered: false, stage: 1, stageGood: 0, t0: Date.now() };
  go({ name: "play", mode: "kid", kid });
  autoSay();
}
function autoSay() { const q = P && P.qs[P.i]; if (q && q.say && q.kind === "choice" && q.title === t("qListen")) setTimeout(() => say(q.say), 350); }
VIEWS.play = (v) => {
  const k = S.kids[v.kid], q = P.qs[P.i], total = P.qs.length;
  const prog = P.mode === "test" ? ((P.stage - 1) * 6 + P.i) / 18 : P.i / total;
  let body = "";
  if (q.kind === "choice") body = `<div class="choices">${q.choices.map((c, j) => `<button class="choice" data-a="choose" data-x="${j}">${c.html}</button>`).join("")}</div>`;
  if (q.kind === "spell") { const letters = shuffle(q.word.toLowerCase().split("")); body = `<div class="slots" id="slots">${q.word.split("").map(() => `<div class="slot"></div>`).join("")}</div><div class="tiles" id="tiles">${letters.map((c, j) => `<button class="tile" data-a="tile" data-x="${j}">${c}</button>`).join("")}</div><div class="center" style="margin-top:12px"><button class="btn-ghost btn-sm" data-a="untile">⌫</button></div>`; P.spell = { letters, used: [] }; }
  if (q.kind === "speak") { body = `<div class="center"><button class="mic" id="mic" data-a="mic">🎤</button><div class="muted">${t("tapMic")}</div><div id="heard" style="margin-top:8px"></div><button class="btn-ghost btn-sm" style="margin-top:10px" data-a="skipQ">${t("skip")} ⏭️</button></div>`; P.tries = 0; }
  if (q.kind === "match") { body = `<div class="pairs">${q.left.map((x, j) => `<button data-a="pairL" data-x="${j}" id="pl${j}">${x.html}</button><button data-a="pairR" data-x="${j}" id="pr${j}">${q.right[j].html}</button>`).join("")}</div>`; P.match = { l: null, r: null, done: 0, err: 0 }; }
  return `<div class="top"><button class="btn-ghost btn-sm" data-a="quitPlay">✖</button><div class="grow"><div class="bar"><i style="width:${Math.round(prog * 100)}%"></i></div></div>${P.mode === "test" ? `<span class="pill teal">🧭 ${P.stage}/3</span>` : `<span class="pill">⭐ +${P.pts}</span>`}</div>
  <div class="card"><h3 class="center">${q.title}</h3><div class="q-prompt">${q.head}</div>${body}<div id="fb"></div></div>`;
};
function feedback(ok, correctHtml, pts) {
  P.answered = true; beep(ok);
  const msg = ok ? `🎉 ${pick(TX.great[LANG === "ar" ? 1 : 0])} ${pts ? `+${pts} ⭐` : ""}` : `💡 ${t("wrong")} ${correctHtml}`;
  $("#fb").innerHTML = `<div class="feedback ${ok ? "ok" : "ko"}"><div class="grow">${msg}</div><button class="${ok ? "btn-green" : "btn-coral"}" data-a="nextQ" autofocus>${t("next")} ${LANG === "ar" ? "←" : "→"}</button></div>`;
  $("#fb").scrollIntoView({ behavior: "smooth", block: "nearest" });
}
function scoreQ(q, ok, pts) {
  P.n++; if (ok) { P.good++; P.pts += pts; if (P.mode === "test") P.stageGood++; } else if (q.word) P.miss.push(q.word);
  if (q.key && P.mode !== "test") bump(P.kid, q.key, ok);
}
function nextQ() {
  P.i++; P.answered = false;
  if (P.i < P.qs.length) { render(); autoSay(); return; }
  if (P.mode === "test") {
    if (P.stageGood >= 4 && P.stage < 3) { P.stage++; P.stageGood = 0; P.i = 0; P.qs = buildTestStage(P.stage); render(); autoSay(); return; }
    const lv = P.stageGood >= 4 ? 3 : P.stage;
    const k = S.kids[P.kid]; k.level = lv; k.placed = Date.now(); k.upd = Date.now();
    addLog({ k: P.kid, ty: "test", p: PTS.test, ok: P.good, n: P.n, lv });
    change(); go({ name: "testDone", mode: "kid", kid: P.kid, lv }); confetti(); return;
  }
  finishSession();
}
function finishSession() {
  const kid = P.kid, pct = P.n ? P.good / P.n : 0;
  let bonus = 0; const notes = [];
  if (P.good === P.n && P.n > 0) { bonus += PTS.perfect; notes.push(t("perfect") + PTS.perfect); }
  const firstToday = !logsOf(kid).some((l) => (l.ty === "ex" || l.ty === "review") && dayKey(new Date(l.t)) === dayKey());
  if (firstToday) { bonus += PTS.daily; notes.push(t("dailyB") + PTS.daily); }
  let stars = 0;
  if (P.mode === "unit") {
    stars = pct >= 1 ? 3 : pct >= 0.75 ? 2 : pct >= 0.5 ? 1 : 0;
    S.prog[kid] = S.prog[kid] || { u: {}, w: {} }; S.prog[kid].u = S.prog[kid].u || {};
    const cur = S.prog[kid].u[P.unit] || {}; const prev = cur.s || 0;
    if (stars > prev) { bonus += (stars - prev) * PTS.star; notes.push(t("newStars") + (stars - prev) * PTS.star); }
    S.prog[kid].u[P.unit] = Object.assign({}, cur, { s: Math.max(prev, stars), b: Math.max(cur.b || 0, Math.round(pct * 100)), n: (cur.n || 0) + 1 });
  }
  const total = P.pts + bonus;
  addLog({ k: kid, ty: P.mode === "review" ? "review" : "ex", u: P.unit || null, p: total, ok: P.good, n: P.n, miss: P.miss.slice(0, 20), d: Math.round((Date.now() - P.t0) / 1000) });
  change();
  go({ name: "done", mode: "kid", kid, res: { good: P.good, n: P.n, total, notes, stars, unit: P.unit, mode: P.mode } });
  if (pct >= 0.75) confetti();
}
VIEWS.done = (v) => {
  const k = S.kids[v.kid], r = v.res;
  return `${kidHeader(k, t("result"), "toKid")}<div class="card stack center"><div class="hero">${r.good / Math.max(1, r.n) >= 0.75 ? "🏆" : r.good / Math.max(1, r.n) >= 0.5 ? "👏" : "💪"}</div>
  ${r.mode === "unit" ? `<div class="stars" style="font-size:44px">${"⭐".repeat(r.stars)}${"☆".repeat(3 - r.stars)}</div>` : ""}
  <h2>${r.good} / ${r.n} ${t("good")}</h2><div class="muted">${t("earned")}</div><div class="big-num">+${r.total} ⭐</div>
  ${r.notes.map((n) => `<div class="pill green">${esc(n)}</div>`).join(" ")}
  <div class="row" style="justify-content:center;margin-top:10px">${r.mode === "unit" ? `<button class="btn-sun" data-a="playUnit" data-x="${r.unit}">🔁 ${t("again")}</button>` : ""}<button data-a="toKid">🗺️ ${t("toPath")}</button></div></div>`;
};
VIEWS.testDone = (v) => {
  const k = S.kids[v.kid], lv = LEVELS[v.lv - 1];
  return `${kidHeader(k, t("testDone"), "toKid")}<div class="card stack center"><div class="hero">${lv.icon}</div><h1>${t("testDone")}</h1><p>${t("yourLevel")}</p><h2>${esc(LANG === "ar" ? lv.ar : lv.fr)}</h2><div class="pill green">${t("testPts")}${PTS.test} ⭐</div><button class="btn-sun wide" data-a="toKid">🗺️ ${t("toPath")}</button></div>`;
};

/* ───────────── Espace parents ───────────── */
VIEWS.lock = (v) => {
  const ads = adultsList();
  if (!v.adult) return `${topBar(t("parents"), "home0")}<h2 class="center">${t("whoAdult")}</h2><div class="grid">${ads.map((a) => `<div class="card profile" data-a="pickAdult" data-x="${a.id}"><div class="av" style="background:var(--violet2)">🧑</div>${esc(a.name)}</div>`).join("")}</div>`;
  const a = S.adults[v.adult];
  if (v.forgot) return `${topBar(t("forgot"), "home0")}<div class="card stack"><h3>${esc(a.q)}</h3><input id="fAns" autocomplete="off" autofocus><label>${t("newPin")}</label><input id="fPin" class="pin" type="password" inputmode="numeric" maxlength="6"><label>${t("pin2")}</label><input id="fPin2" class="pin" type="password" inputmode="numeric" maxlength="6"><button class="wide" data-a="resetPin">${t("save")}</button></div>`;
  return `${topBar(esc(a.name), "home0")}<div class="card stack center"><div class="hero">🔒</div><h2>${t("enterPin")}</h2><input id="pinIn" class="pin" type="password" inputmode="numeric" maxlength="6" autofocus autocomplete="off"><button class="wide" data-a="checkPin">${t("ok")}</button><button class="btn-ghost btn-sm" data-a="forgotPin">${t("forgot")}</button></div>`;
};
const pTabs = (on) => { const n = pendingCount(); return `<div class="tabs">${[["preq", "📬 " + t("tReq") + (n ? ` <span class="badge">${n}</span>` : "")], ["pprog", "📈 " + t("tProg")], ["prew", "🎁 " + t("tRew")], ["pfam", "⚙️ " + t("tFam")]].map(([x, l]) => `<button class="${on === x ? "on" : ""}" data-a="pTab" data-x="${x}">${l}</button>`).join("")}</div>`; };
const pTop = () => `<div class="top"><button class="btn-ghost btn-sm" data-a="lockNow">🔒 ${t("lock")}</button><div class="title">${t("parents")}</div>${syncBox()}${langBtn(L.ui, "uiLang")}</div>`;
VIEWS.preq = () => {
  const all = Object.values(S.reqs).sort((a, b) => b.at - a.at), wait = all.filter((r) => r.st === "wait"), hist = all.filter((r) => r.st !== "wait").slice(0, 30);
  const kn = (id) => (S.kids[id] ? `${S.kids[id].avatar} ${esc(S.kids[id].name)}` : "?");
  return `${pTop()}${pTabs("preq")}<h3>${t("pending")}</h3>${wait.length ? `<div class="stack">${wait.map((r) => `<div class="card reward"><div class="em">${esc(r.emoji)}</div><div class="grow"><b>${kn(r.k)}</b> ${t("reqFrom")} <b>${esc(r.label)}</b><div class="muted small">${fmtDate(r.at)} · ⭐ ${r.cost}</div></div><button class="btn-green btn-sm" data-a="reqOk" data-x="${r.id}">✓ ${t("approve")}</button><button class="btn-coral btn-sm" data-a="reqNo" data-x="${r.id}">✗ ${t("refuse")}</button></div>`).join("")}</div>` : `<div class="card muted center">${t("noReq")}</div>`}
  <h3 style="margin-top:22px">${t("history")}</h3><div class="card"><table>${hist.map((r) => `<tr><td>${kn(r.k)}</td><td>${esc(r.emoji)} ${esc(r.label)}</td><td>⭐ ${r.cost}</td><td>${t("st_" + r.st)}</td><td class="muted small">${fmtDate(r.at)}${r.by && S.adults[r.by] ? " · " + esc(S.adults[r.by].name) : ""}</td></tr>`).join("") || `<tr><td class="muted">—</td></tr>`}</table></div>`;
};
VIEWS.pprog = () => {
  const d7 = Date.now() - 7 * 864e5;
  return `${pTop()}${pTabs("pprog")}<div class="stack">${kidsList().map((k) => {
    const logs = logsOf(k.id).sort((a, b) => b.t - a.t), wk = logs.filter((l) => l.t > d7 && l.n);
    const acc = sum(wk.map((l) => l.n)) ? Math.round((100 * sum(wk.map((l) => l.ok))) / sum(wk.map((l) => l.n))) : null;
    const done = UNITS.filter((u) => starsOf(k.id, u.id) >= 1).length, starsT = sum(UNITS.map((u) => starsOf(k.id, u.id)));
    const week = sum(Array.from({ length: 7 }, (_, i) => (((S.time || {})[k.id] || {})[dayKey(new Date(Date.now() - i * 864e5))] || 0)));
    const ww = weakWords(k.id).slice(0, 8);
    const lab = (l) => l.ty === "bonus" ? `🎁 ${esc(l.note || "bonus")}` : l.ty === "test" ? `🧭 Test → ${t("level")} ${l.lv}` : l.ty === "lesson" ? `📖 ${UNIT[l.u] ? en(UNIT[l.u].en) : ""}` : l.ty === "review" ? `🔁 ${t("review")} ${l.ok}/${l.n}` : `🎮 ${UNIT[l.u] ? en(UNIT[l.u].en) : ""} ${l.ok}/${l.n}`;
    return `<div class="card stack"><div class="row"><div class="hero" style="font-size:48px">${esc(k.avatar)}</div><div class="grow"><h2>${esc(k.name)}</h2><span class="pill teal">${k.placed ? `${t("level")} ${currentLevel(k.id)}` : "🧭 Test"}</span></div><div class="center"><div class="muted small">${t("balance")}</div><div class="big-num" style="font-size:36px">⭐ ${balance(k.id)}</div></div></div>
     <div><div class="kv"><span>${t("totalEarned")}</span><b>⭐ ${earned(k.id)}</b></div><div class="kv"><span>${t("lessons")}</span><b>${done} / ${UNITS.length} · ${starsT} ⭐</b></div><div class="kv"><span>${t("accuracy")}</span><b>${acc === null ? "—" : acc + " %"}</b></div><div class="kv"><span>${t("timeToday")}</span><b>${fmtMin(todaySec(k.id))}</b></div><div class="kv"><span>${t("timeWeek")}</span><b>${fmtMin(week)}</b></div><div class="kv"><span>${t("lastAct")}</span><b>${logs[0] ? fmtDate(logs[0].t) : t("never")}</b></div></div>
     ${ww.length ? `<div><b>${t("weakWords")} :</b> ${ww.map((x) => `<span class="pill coral">${en(x.w[0])}</span>`).join(" ")}</div>` : ""}
     ${logs.length ? `<details><summary><b>${t("recent")}</b></summary><table>${logs.slice(0, 15).map((l) => `<tr><td class="muted small">${fmtDate(l.t)}</td><td>${lab(l)}</td><td>+${l.p || 0} ⭐</td></tr>`).join("")}</table></details>` : ""}
     <div class="row"><input id="bp_${k.id}" type="number" min="1" max="500" placeholder="⭐" style="width:110px"><input id="bw_${k.id}" placeholder="${t("bonusWhy")}" class="grow" style="width:auto;flex:1;min-width:150px"><button class="btn-violet btn-sm" data-a="giveBonus" data-x="${k.id}">🎁 ${t("give")}</button></div>
     <div class="row"><button class="btn-ghost btn-sm" data-a="extraTime" data-x="${k.id}">⏱️ ${t("extra")}</button><button class="btn-ghost btn-sm" data-a="redoTest" data-x="${k.id}">🧭 ${t("redoTest")}</button></div></div>`;
  }).join("")}</div>`;
};
VIEWS.prew = () => `${pTop()}${pTabs("prew")}<div id="rewRows" class="stack">${rewardsList().map(rewRow).join("")}</div>
  <button class="btn-ghost btn-sm" style="margin-top:12px" data-a="addRewRow">${t("addRew")}</button>
  <button class="btn-green wide" style="margin-top:16px" data-a="saveRew">💾 ${t("save")}</button>`;
function rewRow(r = {}) {
  return `<div class="card rewrow" data-id="${esc(r.id || "")}" style="box-shadow:none"><div class="row">
   <div style="width:84px"><label>${t("rewEmoji")}</label><input class="rEm center" value="${esc(r.emoji || "🎁")}" maxlength="4"></div>
   <div class="grow" style="min-width:180px"><label>${t("rewLabel")}</label><input class="rLab" value="${esc(r.label || "")}" maxlength="50"></div>
   <div class="grow" style="min-width:160px"><label>${t("rewAr")}</label><input class="rAr" dir="rtl" value="${esc(r.ar || "")}" maxlength="50"></div>
   <div style="width:110px"><label>${t("rewCost")}</label><input class="rCost" type="number" min="10" max="5000" value="${r.cost || 100}"></div>
   <label style="display:flex;gap:6px;align-items:center;margin-top:34px;font-weight:600"><input type="checkbox" class="rDel" style="width:22px;height:22px"> ${t("del")}</label></div></div>`;
}
VIEWS.pfam = () => {
  const st = S.settings || {};
  return `${pTop()}${pTabs("pfam")}
  <div class="card stack"><h2>🔗 ${t("famLink")}</h2>${shareBlock()}</div>
  <div class="card stack" style="margin-top:16px"><h2>👧👦 ${t("kids")}</h2><div id="kidRows">${kidsList().map((k) => kidRow(k.name, k.age, k.avatar, k.lang, k.id)).join("")}</div>
   <button class="btn-ghost btn-sm" data-a="addKidRow">${t("addKid")}</button>
   <h2>⏱️ ${t("timeRules")}</h2><div class="row"><div class="grow"><label>${t("sessMax")}</label><input id="sMax" type="number" min="10" max="240" value="${st.sessMax || 60}"></div><div class="grow"><label>${t("pauseLen")}</label><input id="sPause" type="number" min="1" max="60" value="${st.pause || 5}"></div><div class="grow"><label>${t("dayMax")}</label><input id="sDay" type="number" min="10" max="600" value="${st.dayMax || 120}"></div></div>
   <button class="btn-green wide" data-a="saveFam">💾 ${t("save")}</button></div>
  <div class="card stack" style="margin-top:16px"><h2>🧑 ${t("adults")}</h2>${adultsList().map((a) => `<div class="kv"><span>${esc(a.name)}</span><span class="muted small">🔒</span></div>`).join("")}
   <details><summary class="btn btn-ghost btn-sm">${t("addAdult")}</summary><div class="stack" style="margin-top:10px"><label>${t("kidName")}</label><input id="nName" maxlength="30" placeholder="Papa, Maman…"><label>${t("pin")}</label><input id="nPin" class="pin" type="password" inputmode="numeric" maxlength="6"><label>${t("pin2")}</label><input id="nPin2" class="pin" type="password" inputmode="numeric" maxlength="6"><label>${t("secretQ")}</label><select id="nQ">${TX.qs[LANG === "ar" ? 1 : 0].map((x) => `<option>${esc(x)}</option>`).join("")}</select><label>${t("secretA")}</label><input id="nAns" maxlength="60"><button class="wide" data-a="addAdult">${t("save")}</button></div></details></div>
  <div class="center" style="margin-top:24px"><button class="btn-ghost btn-sm" data-a="leaveFam">${t("leave")}</button></div>`;
};

/* ───────────── Actions ───────────── */
const A = {
  uiLang() { L.ui = L.ui === "ar" ? "fr" : "ar"; persist(); render(); },
  kidLang() { const k = S.kids[view.kid]; k.lang = k.lang === "ar" ? "fr" : "ar"; k.langSet = 1; k.upd = Date.now(); change(); render(); },
  pickLang(el, l) { const k = S.kids[view.kid]; k.lang = l; k.langSet = 1; k.upd = Date.now(); change(); render(); },
  home0() { go({ name: "home", live: true }); },
  setup() { go({ name: "setup" }); },
  joinScreen() { go({ name: "join" }); },
  addKidRow() { $("#kidRows").insertAdjacentHTML("beforeend", kidRow("", 10, pick(AVATARS), "fr")); },
  async createFam() {
    const name = $("#aName").value.trim(), pin = $("#aPin").value.trim(), pin2 = $("#aPin2").value.trim(), q = $("#aQ").value, ans = $("#aAns").value.trim();
    if (!name || !ans) return toast(t("fill"));
    if (!/^\d{4,6}$/.test(pin)) return toast(t("pinShort"));
    if (pin !== pin2) return toast(t("pinMismatch"));
    const kids = readKidRows(); if (!kids.length) return toast(t("fill"));
    const fam = famCode(); S = blankS(fam); L.fam = fam;
    const aid = uid(); S.adults[aid] = { id: aid, name, pin: await hashOf(pin, fam + aid), q, ans: await hashOf(normAns(ans), fam + aid + "q"), upd: Date.now() };
    kids.forEach((k, i) => { const id = uid() + i; S.kids[id] = { id, name: k.name, age: k.age, avatar: k.avatar, lang: k.lang, order: i, level: 1, placed: null, upd: Date.now() }; S.prog[id] = { u: {}, w: {} }; });
    DEFAULT_REWARDS.forEach((r) => (S.rewards[r.id] = Object.assign({ upd: 1 }, r)));
    L.unlock = { id: aid, until: Date.now() + 15 * 60000 };
    change(); sync(); go({ name: "created" });
  },
  async doJoin() {
    const code = $("#jCode").value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (code.length !== 12) return toast(t("joinBad"));
    await joinFam(code);
  },
  copyLink() { navigator.clipboard?.writeText(famLink()).then(() => toast(t("copied"))).catch(() => {}); },
  shareLink() { navigator.share({ title: "3lech la", text: "3lech la — English", url: famLink() }).catch(() => {}); },
  openKid(el, id) { L.cont[id] = L.cont[id] || 0; go({ name: "kid", mode: "kid", kid: id, live: true }); },
  openParent() { if (L.unlock && L.unlock.until > Date.now()) go({ name: "preq", mode: "parent", live: true }); else { const ads = adultsList(); go({ name: "lock", mode: "parent", adult: ads.length === 1 ? ads[0].id : null }); } },
  toKid() { P = null; go({ name: "kid", mode: "kid", kid: view.kid, live: true }); },
  kidTab(el, x) { go({ name: x, mode: "kid", kid: view.kid, live: x !== "kid" || true }); },
  openUnit(el, u) { go({ name: "unit", mode: "kid", kid: view.kid, u }); },
  lockedUnit() { toast(t("locked")); },
  sayWord(el, w) { say(w); },
  lessonRead(el, u) {
    const kid = view.kid; S.prog[kid] = S.prog[kid] || { u: {}, w: {} }; S.prog[kid].u = S.prog[kid].u || {};
    S.prog[kid].u[u] = Object.assign({}, S.prog[kid].u[u], { l: 1 });
    addLog({ k: kid, ty: "lesson", u, p: PTS.lesson }); change(); toast(`+${PTS.lesson} ⭐`); render();
  },
  playUnit(el, u) { startPlay(view.kid, "unit", u); },
  playReview() { startPlay(view.kid, "review"); },
  startTest() { startPlay(view.kid, "test"); },
  quitPlay() { P = null; speechSynthesis?.cancel?.(); go({ name: "kid", mode: "kid", kid: view.kid, live: true }); },
  replay() { const q = P.qs[P.i]; say(q.say || q.word); },
  choose(el, j) {
    if (P.answered) return; const q = P.qs[P.i], c = q.choices[+j], ok = c.val === q.ans;
    document.querySelectorAll(".choice").forEach((b, i) => { b.disabled = true; if (q.choices[i].val === q.ans) b.classList.add("ok"); });
    if (!ok) el.classList.add("ko");
    const pts = P.mode === "test" ? 0 : PTS.ok;
    scoreQ(q, ok, pts); if (q.sayAfter) say(q.sayAfter);
    feedback(ok, `<b>${en(q.ans)}</b>`, pts);
  },
  tile(el, j) {
    if (P.answered) return; const q = P.qs[P.i], sp = P.spell;
    sp.used.push(+j); el.disabled = true; el.style.visibility = "hidden";
    const slots = document.querySelectorAll(".slot"); slots[sp.used.length - 1].textContent = sp.letters[+j];
    if (sp.used.length === q.word.length) {
      const typed = sp.used.map((i) => sp.letters[i]).join(""), ok = typed === q.word.toLowerCase();
      slots.forEach((s) => (s.style.color = ok ? "var(--green)" : "var(--red)"));
      scoreQ(q, ok, PTS.ok); say(q.word); feedback(ok, `<b>${en(q.word)}</b>`, PTS.ok);
    }
  },
  untile() {
    if (P.answered) return; const sp = P.spell; const j = sp.used.pop(); if (j === undefined) return;
    const b = document.querySelectorAll(".tile")[j]; b.disabled = false; b.style.visibility = "";
    document.querySelectorAll(".slot")[sp.used.length].textContent = "";
  },
  mic(el) {
    if (P.answered || P.listening) return;
    if (!SR) return toast(t("noSpeech"));
    const q = P.qs[P.i], rec = new SR(); rec.lang = "en-US"; rec.interimResults = false; rec.maxAlternatives = 5;
    P.listening = true; el.classList.add("on");
    let got = false;
    rec.onresult = (e) => {
      got = true; const alts = [...e.results[0]].map((a) => a.transcript), target = norm(q.word);
      const ok = alts.some((a) => { const n = norm(a); return n === target || n.includes(target) || (target.split(" ").length > 1 && target.split(" ").every((w) => n.split(" ").includes(w))); });
      $("#heard").innerHTML = `${t("heard")} <b class="${ok ? "sp-ok" : "sp-ko"}">${en(alts[0] || "…")}</b>`;
      P.tries++;
      if (ok) { scoreQ(q, true, PTS.speak); feedback(true, "", PTS.speak); }
      else if (P.tries >= 3) { scoreQ(q, false, 0); say(q.word); feedback(false, `<b>${en(q.word)}</b>`, 0); }
      else { beep(false); toast(t("tryAgain")); }
    };
    rec.onerror = () => { if (!got) toast(t("tryAgain")); };
    rec.onend = () => { P.listening = false; const m = $("#mic"); if (m) m.classList.remove("on"); };
    try { rec.start(); } catch { P.listening = false; el.classList.remove("on"); toast(t("noSpeech")); }
  },
  skipQ() { if (P.answered) return; P.answered = true; nextQ(); },
  pairL(el, j) { pairSel("l", +j, el); },
  pairR(el, j) { pairSel("r", +j, el); },
  nextQ() { nextQ(); },
  askReward(el, id) {
    const r = S.rewards[id], kid = view.kid; if (balance(kid) < r.cost) return;
    confirmBox(`${r.emoji} ${LANG === "ar" && r.ar ? r.ar : r.label} — ⭐ ${r.cost}`, t("confirmAsk"), () => {
      const rid = uid(); S.reqs[rid] = { id: rid, k: kid, rw: id, label: r.label, ar: r.ar || "", emoji: r.emoji, cost: r.cost, st: "wait", at: Date.now(), upd: Date.now() };
      change(); confetti(); toast(t("asked")); go({ name: "kreqs", mode: "kid", kid, live: true });
    });
  },
  pickAdult(el, id) { go({ name: "lock", mode: "parent", adult: id }); },
  async checkPin() {
    const a = S.adults[view.adult], pin = $("#pinIn").value.trim();
    if ((await hashOf(pin, S.fam + a.id)) !== a.pin) { $("#pinIn").value = ""; return toast(t("pinWrong")); }
    L.unlock = { id: a.id, until: Date.now() + 15 * 60000 }; persist(); go({ name: "preq", mode: "parent", live: true });
  },
  forgotPin() { go(Object.assign({}, view, { forgot: true })); },
  async resetPin() {
    const a = S.adults[view.adult], ans = $("#fAns").value, p1 = $("#fPin").value.trim(), p2 = $("#fPin2").value.trim();
    if ((await hashOf(normAns(ans), S.fam + a.id + "q")) !== a.ans) return toast(t("answerWrong"));
    if (!/^\d{4,6}$/.test(p1)) return toast(t("pinShort")); if (p1 !== p2) return toast(t("pinMismatch"));
    a.pin = await hashOf(p1, S.fam + a.id); a.upd = Date.now(); change(); toast(t("saved"));
    L.unlock = { id: a.id, until: Date.now() + 15 * 60000 }; go({ name: "preq", mode: "parent", live: true });
  },
  lockNow() { L.unlock = null; persist(); go({ name: "home", live: true }); },
  pTab(el, x) { go({ name: x, mode: "parent", live: x === "preq" || x === "pprog" }); },
  reqOk(el, id) { const r = S.reqs[id]; r.st = "ok"; r.by = L.unlock.id; r.upd = Date.now(); change(); confetti(); render(); },
  reqNo(el, id) { const r = S.reqs[id]; r.st = "no"; r.by = L.unlock.id; r.upd = Date.now(); change(); render(); },
  giveBonus(el, kid) {
    const p = Math.round(+$("#bp_" + kid).value || 0), why = $("#bw_" + kid).value.trim();
    if (p <= 0 || p > 1000) return toast("⭐ ?");
    addLog({ k: kid, ty: "bonus", p, note: why || "Bonus", by: L.unlock.id }); change(); toast(`+${p} ⭐`); render();
  },
  extraTime(el, kid) {
    S.extra = S.extra || {}; S.extra[kid] = S.extra[kid] || {}; const d = dayKey(), cur = S.extra[kid][d] || { min: 0 };
    S.extra[kid][d] = { min: cur.min + 15, upd: Date.now() }; delete L.pauseUntil[kid]; change(); toast(t("extra") + " ✓"); render();
  },
  redoTest(el, kid) { confirmBox(S.kids[kid].name, t("redoConfirm"), () => { const k = S.kids[kid]; k.placed = null; k.upd = Date.now(); change(); render(); }); },
  addRewRow() { $("#rewRows").insertAdjacentHTML("beforeend", rewRow({})); },
  saveRew() {
    const now = Date.now();
    document.querySelectorAll(".rewrow").forEach((row) => {
      const id = row.dataset.id || uid(), del = row.querySelector(".rDel").checked, label = row.querySelector(".rLab").value.trim();
      if (!label && !row.dataset.id) return;
      S.rewards[id] = { id, emoji: row.querySelector(".rEm").value.trim() || "🎁", label: label || "?", ar: row.querySelector(".rAr").value.trim(), cost: Math.max(10, Math.round(+row.querySelector(".rCost").value || 100)), del: del || undefined, upd: now };
    });
    change(); toast(t("saved")); render();
  },
  saveFam() {
    const now = Date.now();
    readKidRows().forEach((k) => {
      if (k.id && S.kids[k.id]) Object.assign(S.kids[k.id], { name: k.name, age: k.age, avatar: k.avatar, lang: k.lang, order: k.order, upd: now });
      else { const id = uid(); S.kids[id] = { id, name: k.name, age: k.age, avatar: k.avatar, lang: k.lang, order: k.order, level: 1, placed: null, upd: now }; }
    });
    const n = (id, lo, hi, d) => Math.min(hi, Math.max(lo, Math.round(+$(id).value || d)));
    S.settings = { sessMax: n("#sMax", 10, 240, 60), pause: n("#sPause", 1, 60, 5), dayMax: n("#sDay", 10, 600, 120), upd: now };
    change(); toast(t("saved")); render();
  },
  async addAdult() {
    const name = $("#nName").value.trim(), pin = $("#nPin").value.trim(), pin2 = $("#nPin2").value.trim(), q = $("#nQ").value, ans = $("#nAns").value.trim();
    if (!name || !ans) return toast(t("fill")); if (!/^\d{4,6}$/.test(pin)) return toast(t("pinShort")); if (pin !== pin2) return toast(t("pinMismatch"));
    const id = uid(); S.adults[id] = { id, name, pin: await hashOf(pin, S.fam + id), q, ans: await hashOf(normAns(ans), S.fam + id + "q"), upd: Date.now() };
    change(); toast(t("saved")); render();
  },
  leaveFam() { confirmBox("⚠️", t("leaveConfirm"), () => { localStorage.removeItem(KEY_S); localStorage.removeItem(KEY_L); location.hash = ""; location.reload(); }); },
};
function pairSel(side, j, el) {
  const q = P.qs[P.i], m = P.match; if (P.answered) return;
  document.querySelectorAll(`[data-a=pair${side.toUpperCase()}]`).forEach((b) => b.classList.remove("sel"));
  m[side] = j; el.classList.add("sel");
  if (side === "r") say(q.right[j].k);
  if (m.l === null || m.r === null) return;
  const lb = $("#pl" + m.l), rb = $("#pr" + m.r);
  if (q.left[m.l].k === q.right[m.r].k) { beep(true); lb.classList.add("done"); rb.classList.add("done"); m.done++; }
  else { beep(false); m.err++; lb.classList.add("bad"); rb.classList.add("bad"); setTimeout(() => { lb.classList.remove("bad", "sel"); rb.classList.remove("bad", "sel"); }, 600); }
  m.l = m.r = null;
  if (m.done === q.left.length) { const pts = m.err <= 1 ? PTS.match : 5; P.n++; P.good++; P.pts += pts; feedback(true, "", pts); }
}
function confirmBox(title, msg, onYes) {
  const d = document.createElement("div"); d.className = "overlay";
  d.innerHTML = `<div class="card stack center"><h2>${esc(title)}</h2><p>${esc(msg)}</p><div class="row" style="justify-content:center"><button class="btn-ghost" id="cNo">${t("cancel")}</button><button class="btn-green" id="cYes">${t("ok")}</button></div></div>`;
  document.body.appendChild(d); d.querySelector("#cNo").onclick = () => d.remove(); d.querySelector("#cYes").onclick = () => { d.remove(); onYes(); };
}
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-a]"); if (!el || el.disabled) return;
  const f = A[el.dataset.a]; if (!f) return;
  e.preventDefault();
  if (view.mode === "parent" && L.unlock && L.unlock.until > Date.now()) L.unlock.until = Date.now() + 15 * 60000;
  f(el, el.dataset.x);
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  if (view.name === "lock" && $("#pinIn") && document.activeElement === $("#pinIn")) A.checkPin();
  if (view.name === "join") A.doJoin();
});

async function joinFam(code) {
  try {
    const r = await fetch(`${SYNC}/f/${code}`, { cache: "no-store" });
    if (!r.ok) throw 0;
    const remote = await r.json();
    S = remote; L.fam = code; L.dirty = false; L.unlock = null; persist(); syncState = "ok";
    history.replaceState(null, "", location.pathname);
    toast(t("joinOk")); go({ name: "home", live: true });
  } catch { toast(t("joinBad")); if (view.name !== "join") go({ name: "join", code }); }
}

/* ───────────── Démarrage ───────────── */
loadAll();
if (S && !L.fam) L.fam = S.fam;
const m = location.hash.match(/rejoindre=([A-Z0-9]{12})/i);
if (m) {
  const code = m[1].toUpperCase();
  if (S && L.fam && L.fam !== code) { render(); confirmBox("🔗", t("joinOther"), () => joinFam(code)); history.replaceState(null, "", location.pathname); }
  else if (!S) { setLang(L.ui); paint(`<div class="center" style="padding-top:80px"><div class="hero">🔗</div></div>`); joinFam(code); }
  else { history.replaceState(null, "", location.pathname); view = { name: "home", live: true }; render(); }
} else { view = { name: "home", live: true }; render(); }
if (S) sync();
setInterval(() => { if (document.visibilityState === "visible" && L.fam) sync(); }, 45000);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && L.fam) sync(); });
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
