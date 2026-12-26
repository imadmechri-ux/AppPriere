"use strict";
/* ========== Apprentissage du Coran : écoute répétée, mots synchronisés, tajwid en couleur, hors ligne ==========
   Partage la portée du script principal (S, save, el, $, SURAHS, loadSurah, toks, rate, lvl, stBars, dbGet, dbPut, bk*…). */
const HZ_NAME="Iqra";
/* récitateurs : [nom affiché, dossier everyayah.com, débit kb/s, minutage mot à mot (quran-align), précision] */
const RECS={
  husary:["Mahmoud Khalil al-Husary","Husary_64kbps",64,1,"Murattal"],
  muallim:["Al-Husary · Muʿallim","Husary_Muallim_128kbps",128,1,"Version pédagogique"],
  minshawi:["Mohamed Siddiq al-Minshawi","Minshawy_Murattal_128kbps",128,1,"Murattal"],
  minshawi_m:["Al-Minshawi · Mujawwad","Minshawy_Mujawwad_192kbps",192,1,"Mélodieux, très lent"],
  basit:["Abdul Basit Abdus Samad","Abdul_Basit_Murattal_64kbps",64,1,"Murattal"],
  basit_m:["Abdul Basit · Mujawwad","Abdul_Basit_Mujawwad_128kbps",128,1,"Mélodieux, très lent"],
  alafasy:["Mishary Rashid al-Afasy","Alafasy_128kbps",128,1,"Murattal"],
  sudais:["Abdurrahman as-Sudais","Abdurrahmaan_As-Sudais_192kbps",192,1,"Murattal"],
  shuraym:["Saoud ash-Shuraym","Saood_ash-Shuraym_128kbps",128,1,"Murattal"],
  shatri:["Abu Bakr ash-Shatri","Abu_Bakr_Ash-Shaatree_128kbps",128,1,"Murattal"],
  rifai:["Hani ar-Rifai","Hani_Rifai_192kbps",192,1,"Murattal"],
  tablawi:["Mohamed at-Tablawi","Mohammad_al_Tablaway_128kbps",128,1,"Murattal"],
  maher:["Maher al-Muaiqly","MaherAlMuaiqly128kbps",128,0,"Murattal"],
  hudhaify:["Ali al-Hudhaify","Hudhaify_64kbps",64,0,"Murattal"],
  ayyoub:["Muhammad Ayyoub","Muhammad_Ayyoub_64kbps",64,0,"Murattal"],
  ghamidi:["Saad al-Ghamidi","Ghamadi_40kbps",40,0,"Murattal"],
  dussary:["Yasser ad-Dussary","Yasser_Ad-Dussary_128kbps",128,0,"Murattal"]};
const HZ0={s:0,a:1,b:7,v:0,k:0,lp:0,at:0,rec:"husary",rep:3,loops:1,rate:1,gap:0,iso:0,auto:1,ar:1,ph:1,fr:1,tj:1,mask:"none",sz:1.2,sf:1,dl:1,n:{},past:[]};
S.hifz=Object.assign({},HZ0,{n:{},past:[]},S.hifz||{});if(!RECS[S.hifz.rec])S.hifz.rec="husary";
const hzS=()=>{if(!S.hifz||!S.hifz.rec)S.hifz=Object.assign({},HZ0,{n:{},past:[]},S.hifz||{});return S.hifz};
const hzN=s=>SURAHS[s-1][3],hzT=h=>SURAHS[h.s-1][0]+(h.a===h.b?" · verset "+h.a:" · versets "+h.a+" à "+h.b);
const ha=new Audio();ha.preload="auto";
const HZ={open:false,want:false,tok:0,url:null,local:false,u:0,urls:[],gapT:0,raf:0,tm:null,k:-1,unlocked:false,wait:false,shared:null,per:30,dirty:false,seen:new Set()};

/* ---------- audio et minutages gardés sur l'appareil ---------- */
const hzKey=(r,s,v)=>r==="alafasy"?"ea"+k6(s,v):"r:"+r+":"+k6(s,v);
const hzUrls=(r,s,v)=>["https://everyayah.com/data/"+RECS[r][1]+"/"+k6(s,v)+".mp3","https://mirrors.quranicaudio.com/everyayah/"+RECS[r][1]+"/"+k6(s,v)+".mp3"];
const HTM={};
async function hzTiming(r,s){if(!RECS[r][3])return null;const id=r+":"+s;if(HTM[id])return HTM[id];let d=null;try{d=await dbGet("s","tm:"+id)}catch(e){}
  if(!d){try{const q=await fetch("timing/"+(r==="alafasy"?"":r+"/")+s+".json");if(!q.ok)throw 0;d=await q.json();try{await dbPut("s","tm:"+id,d)}catch(e){}}catch(e){return null}}
  return HTM[id]=d}
async function hzHave(r,s){try{const db=await idb();const keys=await new Promise((ok,no)=>{const q=db.transaction("a").objectStore("a").getAllKeys();q.onsuccess=()=>ok(q.result);q.onerror=no});
    const pre=(r==="alafasy"?"ea":"r:"+r+":")+String(s).padStart(3,"0"),o=new Set();keys.forEach(k=>{if(typeof k==="string"&&k.startsWith(pre)&&k.length===pre.length+3)o.add(+k.slice(-3))});return o}catch(e){return new Set()}}
async function hzFetch(r,s,v){const key=hzKey(r,s,v);if(await dbGet("a",key))return true;
  for(const u of hzUrls(r,s,v)){try{const c=new AbortController(),t=setTimeout(()=>c.abort(),30000);const q=await fetch(u,{signal:c.signal});if(!q.ok){clearTimeout(t);continue}const b=await q.blob();clearTimeout(t);
      if(b.size<1000)continue;await dbPut("a",key,new Blob([b],{type:"audio/mpeg"}));return true}catch(e){}}return false}
let hzDlTok=0;
async function hzDownload(r,list,cb){const tk=++hzDlTok;let i=0,ok=0,ko=0;const ss=[...new Set(list.map(x=>x[0]))];for(const s of ss)await hzTiming(r,s);
  const work=async()=>{while(i<list.length&&tk===hzDlTok){const x=list[i++];if(await hzFetch(r,x[0],x[1]))ok++;else{ko++;if(ko>3&&!ok)i=list.length}if(cb&&tk===hzDlTok)cb(ok,ko,list.length)}};
  await Promise.all([work(),work(),work()]);return{ok,ko,stop:tk!==hzDlTok}}
const hzList=(s,a,b)=>{const o=[];for(let v=a;v<=b;v++)o.push([s,v]);return o};
async function hzSize(r,s,a,b){const t=await hzTiming(r,s);let ms=0;for(let v=a;v<=b;v++){const x=t&&t[v-1];ms+=x&&x.length?x[x.length-1]+600:9000}return ms/1000*RECS[r][2]/8/1024}
const hzMo=m=>(m<1?"moins de 1":m<10?m.toFixed(1).replace(".",","):String(Math.round(m)))+" Mo";

/* ---------- lecture ---------- */
function hzCurSave(){const h=hzS();h.at=Date.now();save()}
function hzStop(keep){HZ.want=false;HZ.wait=false;HZ.tok++;clearTimeout(HZ.gapT);cancelAnimationFrame(HZ.raf);try{ha.pause()}catch(e){}if(!keep)hzUnmark();wakeOff();hzBar()}
function hzUnmark(){document.querySelectorAll("#hz-v .on").forEach(e=>e.classList.remove("on"));HZ.k=-1}
function hzFocus(){const h=hzS();document.querySelectorAll("#hz-v .verse").forEach(e=>e.classList.toggle("cur",e.id==="hv"+h.v));
  const b=$("hv"+h.v);if(!b)return;const y0=b.getBoundingClientRect().top;document.querySelectorAll("#hz-v .verse.il").forEach(e=>{if(e!==b)ilOff(e)});$("main").scrollTop+=b.getBoundingClientRect().top-y0;if(HZ.want)ilOn(b);if(!h.iso||HZ.want)frameVerse(b)}
async function hzPlay(v,seek){const h=hzS();
  if(!HZ.unlocked){HZ.unlocked=true;try{ha.src=SIL;ha.play().catch(()=>{})}catch(e){}}
  lrnStop();document.querySelectorAll("audio").forEach(x=>x.pause());try{ma.pause()}catch(e){}
  const tk=++HZ.tok,redraw=h.iso&&v!==HZ.drawn;clearTimeout(HZ.gapT);HZ.wait=false;HZ.want=true;h.v=v;hzCurSave();if(redraw)hzVerses();hzBar();hzUnmark();hzFocus();wakeOn();hzMsg("");
  const [blob,tm]=await Promise.all([dbGet("a",hzKey(h.rec,h.s,v)),hzTiming(h.rec,h.s)]);if(tk!==HZ.tok)return;
  HZ.tm=tm&&tm[v-1]||null;if(HZ.url){URL.revokeObjectURL(HZ.url);HZ.url=null}
  HZ.urls=hzUrls(h.rec,h.s,v);HZ.u=0;HZ.local=!!blob;
  if(blob)ha.src=HZ.url=URL.createObjectURL(blob);else ha.src=HZ.urls[0];
  hzGo(seek)}
function hzGo(seek){const h=hzS();ha.defaultPlaybackRate=ha.playbackRate=h.rate;if(seek)ha.addEventListener("loadedmetadata",()=>{try{ha.currentTime=seek}catch(e){}},{once:true});
  ha.play().catch(e=>{if(e&&e.name==="NotAllowedError"){HZ.want=false;hzBar()}});hzTick();hzMedia()}
function hzTick(){cancelAnimationFrame(HZ.raf);const step=()=>{if(!HZ.want||HZ.wait)return;const h=hzS(),box=$("hv"+h.v);
    const pr=$("hzp-i");if(pr&&ha.duration)pr.style.width=Math.min(100,ha.currentTime/ha.duration*100)+"%";
    if(HZ.tm&&box&&!ha.src.startsWith("data:")){const t=ha.currentTime*1000,n=HZ.tm.length/2;let k=-1;for(let i=0;i<n;i++)if(HZ.tm[2*i]<=t)k=i;
      if(k!==HZ.k){HZ.k=k;const W=box.querySelectorAll(".a .w"),P=box.querySelectorAll(".p .pw");W.forEach((w,i)=>w.classList.toggle("on",i===k));P.forEach((w,i)=>w.classList.toggle("on",i===k));ilMark(box,k);
        const vis=W[k]&&W[k].offsetParent?W[k]:P[k]&&P[k].offsetParent?P[k]:null;
        if(vis)followWord(box,vis)}}
    HZ.raf=requestAnimationFrame(step)};HZ.raf=requestAnimationFrame(step)}
ha.addEventListener("error",()=>{if(!HZ.want||ha.src.startsWith("data:"))return;
  if(!HZ.local&&HZ.u<HZ.urls.length-1){HZ.u++;ha.src=HZ.urls[HZ.u];hzGo();return}
  hzStop();hzMsg(navigator.onLine===false?"Ce verset n'est pas encore sur le téléphone et il n'y a pas de réseau. Préparez le passage avant le métro (Réglages, « Écoute sans réseau »).":"Audio indisponible pour ce verset. Vérifiez la connexion ou changez de récitateur.")});
ha.addEventListener("ended",()=>{if(!HZ.want||ha.src.startsWith("data:"))return;const h=hzS(),id=h.s+":"+h.v,sec=(ha.duration||0)/(h.rate||1);
  h.n[id]=(h.n[id]||0)+1;const e=entry(keyOf(today()),true);e.l=(e.l||0)+1;e.ls=Math.round((e.ls||0)+sec);HZ.dirty=true;
  hzUnmark();const c=$("hc"+h.v);if(c)c.textContent="écouté "+h.n[id]+" fois";
  let nv=h.v,end=false;h.k++;
  if(h.rep&&h.k>=h.rep){h.k=0;
    if(h.iso&&!h.auto)end=true;
    else if(h.v<h.b)nv=h.v+1;else{h.lp++;if(h.loops&&h.lp>=h.loops){end=true;h.lp=0;nv=h.a}else nv=h.a}}
  save();
  if(end){const done=!(h.iso&&!h.auto);if(done)h.v=nv;save();hzStop();if(done)hzDone();return}
  const w=h.gap===-1?sec*1000+600:h.gap*1000;
  if(w){HZ.wait=true;hzBar();const tk=HZ.tok;HZ.gapT=setTimeout(()=>{if(tk===HZ.tok&&HZ.want)hzPlay(nv)},w)}
  else if(nv===h.v){HZ.k=-1;hzBar();try{ha.currentTime=0}catch(x){}ha.play().catch(()=>hzPlay(nv));hzTick()}else hzPlay(nv)});
function hzToggle(){const h=hzS();if(HZ.want){hzStop(true);return}
  if(!HZ.wait&&ha.currentTime>0&&!ha.ended&&HZ.loaded===h.rec+k6(h.s,h.v)&&!ha.src.startsWith("data:")){lrnStop();HZ.want=true;hzBar();wakeOn();ha.play().catch(()=>hzPlay(h.v));hzTick();return}
  hzPlay(h.v||h.a)}
ha.addEventListener("playing",()=>{const h=hzS();if(!ha.src.startsWith("data:"))HZ.loaded=h.rec+k6(h.s,h.v)});
ha.addEventListener("pause",()=>{if(HZ.want&&!HZ.wait&&!ha.ended&&!ha.seeking&&document.hidden)hzStop(true)});
function hzStep(d){const h=hzS(),v=Math.min(h.b,Math.max(h.a,h.v+d));if(v===h.v)return;h.k=0;const w=HZ.want;if(w)hzPlay(v);else{h.v=v;hzCurSave();HZ.loaded="";if(h.iso)hzVerses();hzUnmark();hzFocus();hzBar()}}
function hzMedia(){try{if(!("mediaSession" in navigator))return;const h=hzS();navigator.mediaSession.metadata=new MediaMetadata({title:SURAHS[h.s-1][0]+" · verset "+h.v,artist:RECS[h.rec][0],album:"Rahim · "+HZ_NAME});
    const on=(a,f)=>{try{navigator.mediaSession.setActionHandler(a,f)}catch(e){}};on("play",()=>{if(!HZ.want)hzToggle()});on("pause",()=>{if(HZ.want)hzToggle()});on("nexttrack",()=>hzStep(1));on("previoustrack",()=>hzStep(-1))}catch(e){}}
function hzMsg(t){const m=$("hz-msg");if(m){m.textContent=t;m.hidden=!t}}

/* ---------- tajwid en couleur ---------- */
const TJC={ // [légende, clair, sombre]
  lz:["Madd lâzim : 6 temps","#B00020","#FF8A80"],mt:["Madd muttasil et munfasil : 4 ou 5 temps","#C2410C","#FFA552"],ar:["Madd de fin de verset ou lîn : 2, 4 ou 6 temps","#92600A","#F2CC60"],
  gh:["Ghunna : nûn et mîm doublés, idghâm avec ghunna, ikhfâʾ","#15803D","#6EE7A0"],iq:["Iqlâb : le nûn se change en mîm devant bâʾ","#0E7490","#67D8EF"],ql:["Qalqala : rebond de ق ط ب ج د","#1D4ED8","#93B8FF"],si:["Lettre écrite mais non prononcée en liaison","#8A8F98","#7E8792"]};
const hlOK=typeof Highlight!=="undefined"&&typeof CSS!=="undefined"&&!!CSS.highlights;
const hzDark=()=>{const c=getComputedStyle(document.body).backgroundColor.match(/\d+/g)||[255,255,255];return(+c[0]*.3+ +c[1]*.59+ +c[2]*.11)<110};
function hzCss(){let st=$("hz-css");if(!st){st=el("style");st.id="hz-css";document.head.append(st)}const d=hzDark()?2:1;st.textContent=Object.entries(TJC).map(([k,c])=>"::highlight(tj-"+k+"){color:"+c[d]+"}").join("")}
function hzPaint(){if(!hlOK)return;for(const g in TJC)CSS.highlights.delete("tj-"+g);const h=hzS();if(!h.tj||!HZ.open)return;hzCss();const R={};
  document.querySelectorAll("#hz-v .verse").forEach(box=>{const t=box._t;if(!t)return;const W=box.querySelectorAll(".a .w"),pos=[];let c=0;
    W.forEach(w=>{const i=t.indexOf(w.textContent,c);pos.push([i,i+w.textContent.length]);c=i+w.textContent.length});
    (box._r=box._r||tajRules(t)).forEach(([a,b,g])=>{const i=pos.findIndex(p=>a>=p[0]&&a<p[1]);if(i<0||W[i].classList.contains("m"))return;
      const r=new Range(),n=W[i].firstChild;r.setStart(n,a-pos[i][0]);r.setEnd(n,Math.min(b,pos[i][1])-pos[i][0]);(R[g]=R[g]||[]).push(r)})});
  for(const g in R)CSS.highlights.set("tj-"+g,new Highlight(...R[g]))}

/* Panneau neuf à chaque ouverture : sur iPhone, un panneau déjà défilé puis rempli d'un contenu plus court restait vide à l'écran */
function hzSheet(){const o=$("sheet"),n=o.cloneNode(false);n.removeAttribute("style");o.replaceWith(n);
  const nudge=()=>{if(!n.isConnected||$("sheet-bg").hidden)return;n.scrollTop=0;n.style.transform="translateZ(0)";void n.offsetHeight;setTimeout(()=>{n.style.transform=""},60)};setTimeout(nudge,30);setTimeout(nudge,350);return n}
/* ---------- séance ---------- */
async function hzOpen(){const h=hzS();if(!h.s)return;if(h.v<h.a||h.v>h.b){h.v=h.a;h.k=0}
  HZ.open=true;hzPick=null;HZ.loaded="";document.body.classList.add("hz-on");$("hz-home").hidden=true;$("hz-ses").hidden=false;$("hzp").hidden=false;hzCurSave();
  $("hz-t").textContent=h.s+". "+SURAHS[h.s-1][0];$("hz-ar").textContent=SURAHS[h.s-1][2];$("main").scrollTop=0;hzHead();
  const V=$("hz-v");V.textContent="";V.append(el("div","note","Chargement du texte…"));hzMsg("");hzBar();updBack();
  try{await loadSurah(h.s)}catch(e){V.textContent="";V.append(el("div","card note","Le texte du Coran n'est pas encore sur ce téléphone. Ouvrez cette page une fois avec du réseau : il sera ensuite gardé pour toujours."));return}
  if(!HZ.open)return;hzVerses();hzFocus();hzTiming(h.rec,h.s);
  if(h.dl&&navigator.onLine!==false)hzAuto()}
function hzHead(){const h=hzS();$("hz-sub").textContent=(h.a===h.b?"Verset "+h.a:"Versets "+h.a+" à "+h.b)+" · "+RECS[h.rec][0]}
async function hzAuto(){const h=hzS(),r=h.rec,s=h.s,l=hzList(s,h.a,Math.min(h.b,h.a+59)),o=await hzHave(r,s),todo=l.filter(x=>!o.has(x[1])),st=$("hz-off");
  const total=h.b-h.a+1;if(!todo.length){st.textContent=total<=60?"✓ Prêt pour le métro":"";return}
  const x=await hzDownload(r,todo,(ok,ko,n)=>{st.textContent="Enregistrement pour le hors-ligne… "+ok+"/"+n});
  if(!x.stop)st.textContent=x.ko?"Hors ligne : "+(l.length-x.ko)+" versets sur "+total:total<=60?"✓ Prêt pour le métro":"Hors ligne : 60 premiers versets"}
function hzVerses(){const h=hzS(),d=mem[h.s],V=$("hz-v");if(!d)return;V.textContent="";HZ.drawn=h.v;const B=$("hz-ses");
  for(const k of["ar","ph","fr"])B.classList.toggle("hide-"+k,!h[k]);B.style.setProperty("--qa",h.sz);B.style.setProperty("--qs",h.sf);B.classList.toggle("iso",!!h.iso);
  const from=h.iso?h.v:h.a,to=h.iso?h.v:h.b;
  for(let v=from;v<=to;v++){const x=d[v-1],w=el("div","verse"+(v===h.v?" cur":""));w.id="hv"+v;w._t=x[0];
    const hd=el("div","vh"),e=S.learn.v[h.s+":"+v],n=h.n[h.s+":"+v]||0;const lv=el("span","note",e?["À revoir","Hésitant","Su ✓"][e.r]:"");const cn=el("span","note",n?"écouté "+n+" fois":"");cn.id="hc"+v;
    hd.append(el("span","vn num",h.s+":"+v),cn,lv);
    const a=el("div","a");a.lang="ar";const T=toks(x[0]);T.forEach((t,j)=>{const sp=el("span","w",t);if(h.mask==="all"||(h.mask==="half"&&j%2)||(h.mask==="first"&&j))sp.classList.add("m");
      sp.onclick=()=>{if(sp.classList.contains("m")){sp.classList.remove("m");hzPaint();return}const f=()=>{const tm=HTM[h.rec+":"+h.s],y=tm&&tm[v-1];if(v!==h.v)h.k=0;hzPlay(v,y?y[2*j]/1000:0)};f()};a.append(sp," ")});
    const p=el("div","p"),pw=x[1].split(/\s+/).filter(Boolean);if(pw.length===T.length)pw.forEach(t=>p.append(el("span","pw",t)," "));else p.textContent=x[1];
    if(h.mask!=="none")p.classList.add("veil"),p.onclick=()=>p.classList.remove("veil");
    const bar=el("div","rbar hzm");[["Su",2],["Hésitant",1],["À revoir",0]].forEach(([t,r])=>{const b=el("button","chip",t);b.setAttribute("aria-pressed",e&&e.r===r?"true":"false");
      b.onclick=()=>{rate(h.s,v,r);HZ.dirty=true;lv.textContent=["À revoir","Hésitant","Su ✓"][r];bar.querySelectorAll(".chip").forEach(c=>c.setAttribute("aria-pressed",c===b?"true":"false"));toastMsg("Prochaine révision "+dueTxt(S.learn.v[h.s+":"+v]))};bar.append(b)});
    w.append(hd,a,p,el("div","f",typeof nomsP==="function"?nomsP(x[2]):x[2]),bar);V.append(w)}
  HZ.k=-1;hzPaint()}
const hzRate=r=>String(r).replace(".",",")+"×";
function hzBar(){const P=$("hzp");if(!P||!HZ.open)return;const h=hzS();
  $("hzp-t").textContent=HZ.wait?(h.gap===-1?"À vous de répéter le verset "+h.v:"Pause…"):"Verset "+h.v+(h.rep===1?"":" · répétition "+(h.k+1)+(h.rep?" sur "+h.rep:""))+(h.loops===1?"":" · passage "+(h.lp+1)+(h.loops?" sur "+h.loops:""));
  $("hzp-play").innerHTML=HZ.want?'<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>':'<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
  $("hzp-play").setAttribute("aria-label",HZ.want?"Pause":"Écouter");$("hzp-rate").textContent=hzRate(h.rate);$("hzp-rep").textContent="↻ "+(h.rep||"∞");
  $("hzp-pv").disabled=h.v<=h.a;$("hzp-nv").disabled=h.v>=h.b;
  $("hzp-iso").setAttribute("aria-pressed",h.iso?"true":"false");$("hzp-mask").setAttribute("aria-pressed",h.mask!=="none"?"true":"false");rdSync()}
const RATES=[.5,.75,1,1.25,1.5],REPS=[1,2,3,5,7,10,20,0];
$("hzp-play").onclick=hzToggle;$("hzp-pv").onclick=()=>hzStep(-1);$("hzp-nv").onclick=()=>hzStep(1);
const hzSetRate=r=>{hzS().rate=r;ha.defaultPlaybackRate=ha.playbackRate=r;save();hzBar()};
$("hzp-rate").onclick=()=>{const h=hzS();hzSetRate(RATES[(RATES.indexOf(h.rate)+1)%RATES.length])};
$("hzp-rep").onclick=()=>{const h=hzS();h.rep=REPS[(REPS.indexOf(h.rep)+1)%REPS.length];save();hzBar()};
const hzRedraw=()=>{save();hzVerses();HZ.k=-1;hzFocus();hzBar()};
$("hzp-iso").onclick=()=>{const h=hzS();h.iso=h.iso?0:1;hzRedraw()};
$("hzp-mask").onclick=()=>{const h=hzS(),m=["none","half","first","all"];h.mask=m[(m.indexOf(h.mask)+1)%4];hzRedraw();toastMsg({none:"Texte visible",half:"1 mot sur 2 caché",first:"Seul le 1er mot reste",all:"Tout est caché : touchez un mot"}[h.mask])};
$("hzp-set").onclick=()=>hzSettings();
function hzSettings(){const h=hzS(),sh=hzSheet(),bg=$("sheet-bg");sh.append(el("div","grab"));const t=el("h2",null,"Réglages de la séance");t.style.fontSize="21px";const B=el("div","stack");B.style.marginTop="10px";sh.append(t,B);
  const chips=(label,opts,key,after)=>{const r=el("div","hzr");r.append(el("div","label",label));const c=el("div","rbar");opts.forEach(([n,v])=>{const b=el("button","chip",n);b.setAttribute("aria-pressed",h[key]===v?"true":"false");
      b.onclick=()=>{h[key]=v;save();c.querySelectorAll(".chip").forEach(x=>x.setAttribute("aria-pressed",x===b?"true":"false"));if(after)after(v);hzBar()};c.append(b)});r.append(c);B.append(r);return r};
  const f=el("div","field"),lb=el("label",null,"Récitateur"),se=hzRecSel();lb.htmlFor=se.id;f.append(lb,se);B.append(f);
  chips("Répéter chaque verset",REPS.map(n=>[n?n+"×":"Sans fin",n]),"rep",()=>{h.k=0});
  chips("Répéter tout le passage",[["1×",1],["2×",2],["3×",3],["5×",5],["Sans fin",0]],"loops",()=>{h.lp=0});
  chips("Pause entre les récitations",[["Aucune",0],["2 s",2],["5 s",5],["Le temps de répéter",-1]],"gap");
  chips("Vitesse",RATES.map(r=>[hzRate(r),r]),"rate",hzSetRate);
  chips("Verset isolé",[["Non",0],["Oui",1]],"iso",hzRedraw);
  chips("En verset isolé, passer au suivant",[["Tout seul",1],["Quand je touche ›",0]],"auto");
  const sw=el("div","hzr");sw.append(el("div","label","Afficher"));const sc=el("div","rbar");[["ar","Arabe"],["ph","Phonétique"],["fr","Français"],["tj","Tajwid en couleur"]].forEach(([k,n])=>{const b=el("button","chip",n);b.setAttribute("aria-pressed",h[k]?"true":"false");
    b.onclick=()=>{h[k]=h[k]?0:1;if(!h.ar&&!h.ph&&!h.fr)h[k]=1;b.setAttribute("aria-pressed",h[k]?"true":"false");hzRedraw()};sc.append(b)});sw.append(sc);B.append(sw);
  if(!hlOK)B.append(el("div","note","Les couleurs du tajwid demandent une version plus récente du téléphone (iOS 17.2 ou plus)."));
  const range=(label,key,min,max)=>{const r=el("div","hzr"),i=el("input");i.type="range";i.min=min;i.max=max;i.step=.1;i.value=h[key];i.setAttribute("aria-label",label);i.style.width="100%";r.append(el("div","label",label),i);
    i.oninput=()=>{h[key]=+i.value;$("hz-ses").style.setProperty(key==="sz"?"--qa":"--qs",i.value);ilRedo()};i.onchange=save;B.append(r)};
  range("Taille du texte arabe","sz",.8,2.4);range("Taille de la phonétique et du français","sf",.8,1.8);
  chips("Cacher pour s'entraîner",[["Rien","none"],["1 mot sur 2","half"],["Sauf le 1er mot","first"],["Tout","all"]],"mask",hzRedraw);
  if(h.tj&&hlOK){const L=el("details","card howto");L.append(el("summary",null,"Légende du tajwid"));const d=hzDark()?2:1;Object.values(TJC).forEach(c=>{const x=el("div","hzleg"),i=el("i");i.style.background=c[d];x.append(i,el("span",null,c[0]));L.append(x)});
    L.append(el("div","note","Lecture de Hafs d'après ʿÂsim. La couleur porte sur la lettre entière. Le madd naturel (2 temps) n'est pas coloré."));B.append(L)}
  B.append(hzOffCard());
  const sp=el("button","btn ghost","Partager ce passage");sp.onclick=()=>hzShare(h);const ok=el("button","btn","Fermer");ok.onclick=adhClose;B.append(sp,ok);bg.hidden=false;sh.scrollTop=0}
function hzRecSel(after){const h=hzS(),se=el("select");se.id="hz-rec-"+(++hzRecSel.n);const g1=el("optgroup"),g2=el("optgroup");g1.label="Mot à mot synchronisé";g2.label="Verset entier mis en avant";
  Object.entries(RECS).forEach(([k,r])=>{const o=el("option",null,r[0]+(r[4]!=="Murattal"?" ("+r[4].toLowerCase()+")":""));o.value=k;(r[3]?g1:g2).append(o)});se.append(g1,g2);se.value=h.rec;
  se.onchange=()=>{const w=HZ.want;hzStop();h.rec=se.value;HZ.loaded="";h.k=0;save();if(HZ.open){hzHead();if(w)hzPlay(h.v);if(h.dl&&navigator.onLine!==false)hzAuto()}if(after)after()};return se}
hzRecSel.n=0;
/* préparer l'écoute sans réseau */
function hzOffCard(){const h=hzS(),C=el("div","card stack");C.append(el("div","label","Écoute sans réseau (métro, RER)"));const st=el("div","note","…"),row=el("div","btns");C.append(st,row);
  const ls=h.s?h:hzLast(),r=h.rec,s=ls.s,a=ls.a,b=ls.b,N=hzN(s);
  const refresh=async()=>{const o=await hzHave(r,s);let n=0;for(let v=a;v<=b;v++)if(o.has(v))n++;st.textContent=RECS[r][0]+" : "+n+" verset"+(n>1?"s":"")+" sur "+(b-a+1)+" du passage déjà sur le téléphone"+(o.size>n?" ("+o.size+" pour toute la sourate)":"")+"."};
  const go=async(btn,list)=>{if(navigator.onLine===false){st.textContent="Pas de réseau : lancez le téléchargement avant de partir.";return}row.querySelectorAll("button").forEach(x=>x.disabled=true);try{await loadSurah(s)}catch(e){}try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
    const x=await hzDownload(r,list,(ok,ko,n)=>{st.textContent="Téléchargement… "+ok+" sur "+n+". Laissez Rahim ouvert."});row.querySelectorAll("button").forEach(q=>q.disabled=false);await refresh();if(x.ko)st.textContent+=" "+x.ko+" en échec : réessayez avec une meilleure connexion.";else if(!x.stop)toastMsg("Prêt pour le métro")};
  const mk=async(t,list,size)=>{const q=el("button","btn ghost",t);row.append(q);q.onclick=()=>go(q,list);try{q.textContent=t+" · "+hzMo(await size())}catch(e){}};
  if(h.s&&b-a+1<N)mk("Le passage",hzList(s,a,b),()=>hzSize(r,s,a,b));
  mk("Sourate "+SURAHS[s-1][0],hzList(s,1,N),()=>hzSize(r,s,1,N));
  const juz=[];for(let q=78;q<=114;q++)juz.push(...hzList(q,1,hzN(q)));mk("Juz ʿAmma (78 à 114)",juz,async()=>{let m=0;for(let q=78;q<=114;q++)m+=await hzSize(r,q,1,hzN(q));return m});
  const auto=el("button","chip",h.dl?"✓ Garder automatiquement ce que j'apprends":"Garder automatiquement ce que j'apprends");auto.setAttribute("aria-pressed",h.dl?"true":"false");auto.onclick=()=>{h.dl=h.dl?0:1;save();auto.textContent=(h.dl?"✓ ":"")+"Garder automatiquement ce que j'apprends";auto.setAttribute("aria-pressed",h.dl?"true":"false")};
  const del=el("button","chip","Libérer l'espace");del.onclick=async()=>{if(!confirm("Supprimer du téléphone les récitations de "+RECS[r][0]+" ? Vos progrès sont conservés."))return;try{const db=await idb(),tx=db.transaction("a","readwrite"),so=tx.objectStore("a"),q=so.getAllKeys(),pre=r==="alafasy"?"ea":"r:"+r+":";q.onsuccess=()=>q.result.forEach(k=>{if(typeof k==="string"&&k.startsWith(pre))so.delete(k)});tx.oncomplete=()=>{refresh();toastMsg("Espace libéré")}}catch(e){}};
  const r2=el("div","rbar");r2.append(auto,del);C.append(r2);refresh();return C}
function hzDone(){const h=hzS(),sh=hzSheet(),bg=$("sheet-bg");sh.append(el("div","grab"));const t=el("h2",null,"Passage terminé");t.style.fontSize="22px";sh.append(t,el("p","note",hzT(h)+". Comment le connaissez-vous ?"));
  const row=el("div","btns");[["Su",2],["Hésitant",1],["À revoir",0]].forEach(([n,r])=>{const b=el("button","btn ghost",n);b.onclick=()=>{for(let v=h.a;v<=h.b;v++)rate(h.s,v,r);HZ.dirty=true;adhClose();hzVerses();toastMsg("Prochaine révision "+dueTxt(S.learn.v[h.s+":"+h.a]))};row.append(b)});sh.append(row);
  const ag=el("button","btn","Recommencer le passage");ag.style.cssText="width:100%;margin-top:10px";ag.onclick=()=>{adhClose();hzPlay(h.a)};sh.append(ag);
  const N=hzN(h.s);if(h.b<N){const len=h.b-h.a,na=h.b+1,nb=Math.min(N,na+len),nx=el("button","btn ghost",na===nb?"Continuer avec le verset "+na:"Continuer avec les versets "+na+" à "+nb);nx.style.cssText="width:100%;margin-top:8px";nx.onclick=()=>{adhClose();hzStart(h.s,na,nb)};sh.append(nx)}
  const ok=el("button","btn ghost","Fermer");ok.style.cssText="width:100%;margin-top:8px";ok.onclick=adhClose;sh.append(ok);bg.hidden=false;hzBackup()}

/* ---------- accueil du module ---------- */
/* passage proposé par défaut : la dernière sourate révisée (séance Iqra, ou versets notés dans « Réciter » si c'est plus récent) */
function hzLast(){const h=hzS();let day="";for(const k in S.learn.v){const d=S.learn.v[k].d||"";if(d>day)day=d}
  const hd=h.s&&h.at?keyOf(new Date(h.at)):"";if(h.s&&(!day||hd>=day))return{s:h.s,a:h.a,b:h.b};
  if(day){const by={};for(const k in S.learn.v)if(S.learn.v[k].d===day){const p=k.split(":");(by[p[0]]=by[p[0]]||[]).push(+p[1])}
    const s=by[h.s]?h.s:S.learn.plan&&by[S.learn.plan.s]?S.learn.plan.s:+Object.keys(by).pop();return{s,a:Math.min(...by[s]),b:Math.max(...by[s])}}
  const s=S.quran.s||67;return{s,a:1,b:Math.min(5,hzN(s))}}
function hzStart(s,a,b,at){const h=hzS();if(h.s&&(h.s!==s||h.a!==a||h.b!==b)){h.past=[{s:h.s,a:h.a,b:h.b,v:h.v,k:h.k,lp:h.lp}].concat(h.past.filter(p=>!(p.s===h.s&&p.a===h.a&&p.b===h.b)&&!(p.s===s&&p.a===a&&p.b===b))).slice(0,4)}
  const same=h.s===s&&h.a===a&&h.b===b;h.s=s;h.a=a;h.b=b;if(at){h.v=at.v;h.k=at.k||0;h.lp=at.lp||0}else if(!same){h.v=a;h.k=0;h.lp=0}save();hzStop();hzOpen()}
function hzClose(){hzStop();hzDlTok++;HZ.open=false;document.body.classList.remove("hz-on");$("hzp").hidden=true;$("hz-ses").hidden=true;$("hz-home").hidden=false;hzPaint();hzBackup();renderHifz();rdSync()}
function hzLeave(){if(HZ.open){hzStop();hzDlTok++;HZ.open=false;document.body.classList.remove("hz-on");$("hzp").hidden=true;$("hz-ses").hidden=true;$("hz-home").hidden=false;hzPaint();hzBackup()}}
let hzPick=null;
function renderHifz(){const B=$("hz-home");if(!B||HZ.open)return;B.textContent="";const h=hzS();
  const top=el("div"),t=el("h2",null,HZ_NAME);t.style.fontSize="26px";top.append(t,el("div","note","Apprendre le Coran : écouter, répéter, mémoriser, avec ou sans réseau."));B.append(top);
  const resume=(p,main)=>{const b=el("button","resume"),x=el("span");x.append(el("span","label",main?"Reprendre où j'en étais":"Passage précédent"),el("b",null,hzT(p)),el("span","note","Verset "+p.v+(p.k?", répétition "+(p.k+1):"")+(main?" · "+RECS[h.rec][0]:"")));const ar=el("span",null,"▶");ar.setAttribute("aria-hidden","true");b.append(x,ar);return b};
  if(HZ.shared){const p=HZ.shared,c=el("div","card stack");c.append(el("div","label","Passage partagé avec vous"),el("b",null,hzT(p)+" · "+RECS[p.rec][0]));const g=el("button","btn","Commencer ce passage");g.onclick=()=>{h.rec=p.rec;HZ.shared=null;hzStart(p.s,p.a,p.b)};c.append(g);B.append(c)}
  if(h.s){const b=resume(h,true);b.onclick=()=>{hzOpen();hzPlay(h.v||h.a)};B.append(b)}
  const due=dueBySurah(),ds=Object.keys(due).map(Number);if(ds.length){const n=ds.reduce((a,s)=>a+due[s].length,0),s=ds[0],l=due[s];let e=0;while(e<l.length-1&&l[e+1]===l[e]+1)e++;const b=el("button","btn ghost","À réviser : "+n+" verset"+(n>1?"s":"")+" · commencer par "+SURAHS[s-1][0]+" "+(e?l[0]+" à "+l[e]:l[0]));b.onclick=()=>hzStart(s,l[0],l[e]);B.append(b)}
  // choix du passage
  if(!hzPick)hzPick=hzLast();const P=hzPick,C=el("div","card stack");C.append(el("div","label","Choisir un passage"));
  const f1=el("div","field"),l1=el("label",null,"Sourate"),s1=el("select");s1.id="hz-s";l1.htmlFor="hz-s";SURAHS.forEach((s,i)=>{const o=el("option",null,(i+1)+". "+s[0]+" ("+s[3]+")");o.value=i+1;s1.append(o)});s1.value=P.s;f1.append(l1,s1);
  const two=el("div","hz2"),mkv=(lab,id,key)=>{const f=el("div","field"),l=el("label",null,lab),s=el("select");s.id=id;l.htmlFor=id;f.append(l,s);two.append(f);s.onchange=()=>{P[key]=+s.value;if(P.a>P.b){if(key==="a")P.b=P.a;else P.a=P.b}fill()};return s};
  const sa=mkv("Du verset","hz-a","a"),sb=mkv("Au verset","hz-b","b");const go=el("button","btn","");
  const fill=()=>{const N=hzN(P.s);P.b=Math.min(P.b,N);P.a=Math.min(P.a,P.b);[sa,sb].forEach(s=>{if(s.childElementCount!==N){s.textContent="";for(let i=1;i<=N;i++){const o=el("option",null,i);o.value=i;s.append(o)}}});sa.value=P.a;sb.value=P.b;go.textContent="Commencer · "+(P.b-P.a+1)+" verset"+(P.b>P.a?"s":"")};
  s1.onchange=()=>{P.s=+s1.value;P.a=1;P.b=Math.min(5,hzN(P.s));fill()};
  const q=el("div","rbar");[["1 verset",0],["5 versets",4],["10 versets",9],["Toute la sourate",999]].forEach(([n,k])=>{const b=el("button","chip",n);b.onclick=()=>{if(k===999)P.a=1;P.b=Math.min(hzN(P.s),P.a+k);fill()};q.append(b)});
  const f3=el("div","field"),l3=el("label",null,"Récitateur"),s3=hzRecSel(renderHifz);l3.htmlFor=s3.id;f3.append(l3,s3);
  go.onclick=()=>hzStart(P.s,P.a,P.b);fill();C.append(f1,two,q,f3,go);B.append(C);
  h.past.forEach(p=>{const b=resume(p);b.onclick=()=>{hzStart(p.s,p.a,p.b,p)};B.append(b)});
  B.append(hzOffCard());hzStats(B);B.append(hzBkCard());
  const sh=el("button","btn ghost","Partager "+(h.s?"ce passage ou l'appli":"l'appli"));sh.onclick=()=>h.s?hzShare(h):shareSheet();B.append(sh);
  B.append(el("div","note","Récitations : everyayah.com. Minutage mot à mot : projet quran-align (CC BY 4.0). Règles de tajwid : lues dans l'orthographe du texte (Hafs), contrôlées avec les annotations du projet quran-tajweed (CC BY 4.0). Texte et phonétique : Tanzil et quran-json ; traduction de M. Hamidullah."))}
/* ---------- statistiques ---------- */
const hzDur=s=>s<60?Math.round(s)+" s":s<3600?Math.round(s/60)+" min":Math.floor(s/3600)+" h "+pad(Math.round(s%3600/60));
function hzStats(B){const h=hzS(),C=el("div","card stack");C.append(el("div","label","Mes statistiques"));const seg=el("div","seg");[[7,"7 jours"],[30,"30 jours"],[90,"3 mois"]].forEach(([n,t])=>{const b=el("button",null,t);b.setAttribute("aria-pressed",HZ.per===n?"true":"false");b.onclick=()=>{HZ.per=n;const y=$("main").scrollTop;renderHifz();$("main").scrollTop=y};seg.append(b)});C.append(seg);
  const days=[];for(let i=HZ.per-1;i>=0;i--)days.push(keyOf(addDays(today(),-i)));const E=k=>S.log[k]||{},sum=f=>days.reduce((a,k)=>a+(E(k)[f]||0),0);
  let streak=0;for(let i=0;i<3650;i++){const e=E(keyOf(addDays(today(),-i)));if(e.l)streak++;else if(i)break}
  const ks=Object.keys(S.learn.v),su=ks.filter(k=>S.learn.v[k].r===2).length;
  const G=el("div","stgrid"),tile=(v,l,s)=>{const d=el("div","sttile");d.append(el("b",null,v),el("span",null,l));if(s)d.append(el("small",null,s));G.append(d)};
  tile(hzDur(sum("ls")),"Temps d'écoute");tile(String(sum("l")),"Récitations écoutées");tile(String(su),"Versets sus","sur "+ks.length+" travaillés");tile(String(streak),streak>1?"Jours d'affilée":"Jour d'affilée");C.append(G);
  const vals=days.map(k=>Math.round((E(k).ls||0)/60*10)/10),lab=days.map(k=>{const d=new Date(k+"T12:00:00");return d.getDate()+"/"+(d.getMonth()+1)});
  C.append(el("div","note","Minutes d'écoute par jour"),stBars(vals,lab,Math.max(1,...vals),{h:90,every:HZ.per<=7?1:HZ.per<=30?7:30,aria:"Minutes d'écoute par jour"}));
  const by={};ks.forEach(k=>{const s=+k.split(":")[0];by[s]=by[s]||[0,0];by[s][0]++;if(S.learn.v[k].r===2)by[s][1]++});
  const L=Object.entries(by).sort((a,b)=>b[1][1]/hzN(b[0])-a[1][1]/hzN(a[0])).slice(0,6);if(L.length){C.append(el("div","note","Avancement par sourate"));L.forEach(([s,x])=>{const r=el("div","strow"),tr=el("div","sttrack"),i=el("i");i.style.width=Math.round(x[1]/hzN(s)*100)+"%";tr.append(i);r.append(el("span",null,SURAHS[s-1][0]),tr,el("b",null,x[1]+" / "+hzN(s)));C.append(r)})}
  const m=Object.entries(h.n).sort((a,b)=>b[1]-a[1]).slice(0,3);if(m.length){C.append(el("div","note","Versets les plus répétés : "+m.map(([k,n])=>SURAHS[k.split(":")[0]-1][0]+" "+k.split(":")[1]+" ("+n+"×)").join(", ")))}
  B.append(C)}
/* ---------- sauvegarde : copie locale chaque jour (sans réseau) + copie chiffrée en ligne ---------- */
const SNAP="rahim-snaps",snaps=()=>{try{return JSON.parse(localStorage.getItem(SNAP))||[]}catch(e){return[]}};
async function hzSnap(){const k=keyOf(today());let l=snaps();try{await dbPut("s","snap:"+k,JSON.stringify(S));if(!l.includes(k))l.push(k);l.sort();while(l.length>7){const o=l.shift();dbDel("s","snap:"+o)}localStorage.setItem(SNAP,JSON.stringify(l))}catch(e){}}
function hzBackup(){if(!HZ.dirty)return;HZ.dirty=false;hzSnap();const b=bkGet();if(b&&b.code&&navigator.onLine!==false&&(!b.at||Date.now()-b.at>36e5))bkUp(true)}
setTimeout(hzSnap,6000);window.addEventListener("online",()=>{const b=bkGet();if(b&&b.code&&(b.day!==keyOf(today())||(b.err&&b.err>(b.at||0))))bkUp(true)});
document.addEventListener("visibilitychange",()=>{if(document.hidden)hzBackup()});
function hzBkCard(){const C=el("div","card stack"),b=bkGet(),l=snaps();C.append(el("div","label","Sauvegarde quotidienne"));
  C.append(el("div",null,"✓ Sur ce téléphone, chaque jour, même sans réseau"+(l.length>1?" ("+l.length+" jours gardés)":"")));
  if(b)C.append(el("div",null,(b.at?"✓ En ligne, chiffrée : "+new Date(b.at).toLocaleString("fr-FR",{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"}):"En ligne : première copie en attente de réseau")));
  else{C.append(el("div","note","La copie en ligne n'est pas activée : sans elle, un téléphone perdu, c'est l'apprentissage perdu."));const on=el("button","btn","Activer la copie en ligne chiffrée");on.onclick=async()=>{on.disabled=true;bkSet({code:bkNew()});await bkUp(true);location.hash="#donnees";toastMsg("Activée : notez votre code personnel")};C.append(on)}
  if(l.length){const d=el("details","howto");d.append(el("summary",null,"Revenir à une copie de ce téléphone"));l.slice().reverse().forEach(k=>{const x=el("button","chip",new Date(k+"T12:00:00").toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"}));x.style.margin="8px 8px 0 0";
      x.onclick=async()=>{if(!confirm("Remplacer toutes les données de Rahim (prières, réglages, apprentissage) par la copie de ce jour ?"))return;const t=await dbGet("s","snap:"+k);if(!t){toastMsg("Copie introuvable");return}try{S=merge(JSON.parse(t));save();location.reload()}catch(e){toastMsg("Copie illisible")}};d.append(x)});C.append(d)}
  return C}
/* ---------- partage ---------- */
function hzShare(p){const u=APP_URL+"?p="+p.s+"-"+p.a+"-"+p.b+"&r="+(p.rec||hzS().rec)+"#apprendre",msg="Assalamou alaykoum ! Je te propose d'apprendre "+hzT(p)+", avec "+RECS[p.rec||hzS().rec][0]+". Texte arabe avec tajwid en couleur, phonétique, français et répétitions. Gratuit, sans compte.";
  const sh=hzSheet(),bg=$("sheet-bg");sh.append(el("div","grab"));const t=el("h2",null,"Partager");t.style.fontSize="22px";sh.append(t);
  const mk=(n,c,f)=>{const b=el("button",c,n);b.style.cssText="width:100%;margin-top:10px";b.onclick=f;sh.append(b)};
  const copy=async()=>{try{await navigator.clipboard.writeText(msg+"\n\n"+u);toastMsg("Lien copié")}catch(e){prompt("Copiez ce lien :",u)}};
  sh.append(el("p","note","Le lien ouvre directement "+hzT(p)+" chez votre proche. Vos statistiques ne sont jamais partagées."));
  mk("Envoyer ce passage","btn",async()=>{try{if(navigator.share){await navigator.share({title:"Rahim · "+HZ_NAME,text:msg,url:u});return}}catch(e){if(e&&e.name==="AbortError")return}copy()});
  mk("Copier le lien du passage","btn ghost",copy);mk("Partager l'appli entière (QR code)","btn ghost",shareSheet);mk("Fermer","btn ghost",adhClose);bg.hidden=false}
{const q=new URLSearchParams(location.search),m=/^(\d+)-(\d+)-(\d+)$/.exec(q.get("p")||"");if(m){const s=+m[1],a=+m[2],b=+m[3];if(s>=1&&s<=114&&a>=1&&b>=a&&b<=hzN(s))HZ.shared={s,a,b,v:a,k:0,rec:RECS[q.get("r")]?q.get("r"):"husary"};try{history.replaceState(null,"",location.pathname+"#apprendre")}catch(e){}if(HZ.shared)route()}}
if(curView()==="apprendre")renderHifz();if(curView()==="coran"&&$("q-read").hidden)renderList();
