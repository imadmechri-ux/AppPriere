/* Fabrique ipad.html + ipad/ (iPad 3, iOS 9) à partir de l'appli du téléphone, SANS modifier celle-ci.
   À relancer après chaque mise à jour de index.html, hifz.js ou tajwid-regles.js : npm i && node build.js */
const fs=require("fs"),path=require("path"),babel=require("@babel/core"),esbuild=require("esbuild"),postcss=require("postcss");
const R=path.join(__dirname,"../.."),rd=f=>fs.readFileSync(path.join(R,f),"utf8"),wr=(f,t)=>fs.writeFileSync(path.join(R,f),t);
const swap=(s,a,b)=>{const n=s.split(a).length-1;if(n!==1)throw new Error(n+" fois : "+a);return s.replace(a,()=>b)};
const E=1.15,W=720; // textes agrandis de 15 %, colonne plus large

/* --- CSS --- */
const btn=s=>s.replace(/(^|[\s>+~,(])button(?![\w-])/g,"$1x-button").replace(/:disabled/g,"[disabled]");
const px=v=>v.replace(/(\d*\.?\d+)px/g,(m,n)=>Math.round(n*E*10)/10+"px");
function val(v){
  v=v.replace(/env\([^()]*\)/g,"0px");
  v=v.replace(/max\((\d+px),calc\(50vw - \d+px\)\)/g,"$1").replace(/min\(\d+vw,(\d+px)\)/g,"$1");
  v=v.replace(/color-mix\(in srgb,var\(--accent\) (40|22)%,(transparent|var\(--surface\))\)/g,"var(--line)")
     .replace(/color-mix\(in srgb,var\(--accent\) 55%,var\(--surface\)\)/g,"var(--accent)")
     .replace(/color-mix\(in srgb,var\(--gold\) \d+%,(transparent|var\(--surface\))\)/g,"var(--accent-soft)");
  if(/env\(|(^|[^-\w])(max|min|clamp)\(|color-mix/.test(v))throw new Error("CSS non traduit : "+v);
  return v}
function css(src){const root=postcss.parse(src);
  root.walkAtRules(a=>{if(/prefers-/.test(a.params))a.remove();if(a.name==="font-face")a.remove()});
  root.walkRules(r=>{if(r.parent.type==="atrule"&&/keyframes/.test(r.parent.name))return;
    r.selectors=r.selectors.map(btn);
    r.selectors=r.selectors.map(s=>s.replace(/^:focus-visible$/,"input:focus").replace(/\.vh:has\(\.kchk\) \.mk/,".vh .mk"));
    if(r.selectors.some(s=>/:has|:is|:where/.test(s)))throw new Error(r.selector)});
  root.walkDecls(d=>{
    if(d.prop.startsWith("--")&&!/env|color-mix/.test(d.value))return;
    d.value=val(d.value);
    if(d.prop==="font-size"||d.prop==="font")d.value=px(d.value);
    if(d.prop==="max-width")d.value=d.value.replace(/^5[46]0px$/,W+"px");
    if(d.prop==="inset"){const v=d.value;["top","right","bottom","left"].forEach(p=>d.cloneBefore({prop:p,value:v}));d.remove()}
    if(d.prop==="aspect-ratio"){d.replaceWith({prop:"height",value:"240px"})}
    if(d.prop==="position"&&d.value==="sticky")d.cloneBefore({value:"-webkit-sticky"})});
  root.walkRules(r=>{ // grilles et espacements
    const g=p=>{let x=null;r.each(d=>{if(d.type==="decl"&&d.prop===p)x=d});return x};
    const D=g("display"),G=g("gap"),C=g("grid-template-columns"),sub=t=>r.selectors.map(s=>s+t).join(",");
    if(D&&D.value==="grid"){
      if(C){const m=/repeat\((\d+)/.exec(C.value),n=m?+m[1]:C.value.trim().split(/\s+/).length,k=G?parseFloat(G.value):0;
        D.value="flex";D.cloneAfter({prop:"flex-wrap",value:"wrap"});D.cloneAfter({prop:"align-items",value:"stretch"});C.remove();G&&G.remove();
        const w=((100/n)-0.01).toFixed(3)+"% - "+((n-1)*k/n).toFixed(2)+"px";
        r.after(`${sub(">*")}{width:calc(${w});flex:none;margin-right:${k}px;margin-bottom:${k}px}${sub(`>*:nth-child(${n}n)`)}{margin-right:0}`)}
      else{D.value="flex";D.cloneAfter({prop:"justify-content",value:"center"});D.cloneAfter({prop:"align-items",value:"center"})}
      const pi=g("place-items");pi&&pi.remove()}
    else if(G){const k=G.value,dir=g("flex-direction"),wrap=g("flex-wrap");G.remove();
      if(dir&&dir.value==="column")r.after(`${sub(">*+*")}{margin-top:${k}}`);
      else if(wrap&&wrap.value==="wrap")r.after(`${sub(">*")}{margin-right:${k};margin-bottom:${k}}`);
      else r.after(`${sub(">*+*")}{margin-left:${k}}`)}});
  return root.toString()}
const FACES=[["Figtree",400,"figtree-400"],["Figtree",500,"figtree-500"],["Figtree",600,"figtree-600"],["Bricolage Grotesque",500,"bricolage-500"],["Bricolage Grotesque",700,"bricolage-700"],["Amiri Local",400,"amiri-400"]]
  .map(f=>`@font-face{font-family:"${f[0]}";font-weight:${f[1]};src:url("ipad/fonts/${f[2]}.woff") format("woff")}`).join("\n");
const BASE=`x-button{display:-webkit-inline-flex;display:inline-flex;-webkit-align-items:center;align-items:center;-webkit-justify-content:center;justify-content:center;text-align:center;cursor:pointer;-webkit-user-select:none;user-select:none}
[hidden]{display:none!important}
x-button[disabled]{pointer-events:none}
main,.sheet,.hscroll{-webkit-overflow-scrolling:touch}
main{min-height:0}
nav,header,#bbar,#qsw{-webkit-flex:none;flex:none}
input,select,textarea{-webkit-appearance:none;border-radius:12px}
#qsw svg{margin-right:8px}
input[type=range]{-webkit-appearance:slider-horizontal}input[type=checkbox]{-webkit-appearance:checkbox}
`;
const prefix=c=>c.replace(/display:flex/g,"display:-webkit-flex;display:flex"); // Safari 9 connaît flex sans préfixe ; ceinture et bretelles

/* --- HTML et JS --- */
let h=rd("index.html");
const s0=h.indexOf("<style>")+7,s1=h.indexOf("</style>",s0),j0=h.indexOf("<script>",s1),j1=h.indexOf("</script>",j0);
let style=h.slice(s0,s1),body=h.slice(h.indexOf("</head>"),j0),js=h.slice(j0+8,j1),hifz=rd("hifz.js"),taj=rd("tajwid-regles.js");
const tag=s=>s.replace(/<button(?=[\s>])/g,'<x-button role="button"').replace(/<\/button>/g,"</x-button>");
const code=s=>{s=tag(s).replace(/el\("button"/g,'el("x-button"').replace(/querySelectorAll\("button"\)/g,'querySelectorAll("x-button")').replace(/"button,a,input/g,'"x-button,a,input');
  s=s.replace(/font-size:(\d+)px/g,(m,n)=>"font-size:"+Math.round(n*E)+"px").replace(/fontSize="(\d+)px"/g,(m,n)=>'fontSize="'+Math.round(n*E)+'px"');
  const left=s.match(/["'`][^"'`\n]*(?<![-\w])button(?![-\w])[^"'`\n]*["'`]/g);if(left)console.log("à vérifier :",left.slice(0,8));return s};
body=tag(body).replace(/style="([^"]*)"/g,(m,v)=>{v=val(v);if(/gap:(\d+)px/.test(v))v=v.replace(/;?gap:\d+px/,"");return'style="'+px2(v)+'"'});
function px2(v){return v.replace(/font-size:(\d+)px/g,(m,n)=>"font-size:"+Math.round(n*E)+"px")}
js=swap(js,'BigInt64Array.from([0n])','BigInt64Array.from([BigInt(0)])');
js=swap(js,'const SRC=["data/",CDN]','const SRC=["ipad/data/",CDN]');
// même réglage d'horaires que le téléphone d'Imad au premier lancement
js=swap(js,'autoLoc:1,method:"MF"','autoLoc:1,method:"P18J15"');
const L="A-Za-z\\u00aa-\\u02af\\u0300-\\u036f\\u1e00-\\u1eff";
js=swap(js,'new RegExp("(^|[^\\\\p{L}\\\\p{M}-])("+Object.keys(NOMS).join("|")+")(?![\\\\p{L}\\\\p{M}-])","gu")','new RegExp("(^|[^'+L+'-])("+Object.keys(NOMS).join("|")+")(?!['+L+'-])","g")');
js=swap(js,'Ajoutez d\'abord Rahim à l\'écran d\'accueil (bouton Partager de Safari, puis « Sur l\'écran d\'accueil »), et ouvrez-le depuis son icône.','Cet iPad est trop ancien pour recevoir des notifications : elles arrivent sur votre iPhone. L\'adhan peut sonner ici quand Rahim est ouvert à l\'écran.');
js=swap(js,'function bkRender(){const B=$("bk-body");if(!B)return;','function bkRender(){const B=$("bk-body");if(!B)return;B.textContent="La sauvegarde chiffrée n\'est pas possible sur cet iPad, trop ancien. Elle continue normalement sur votre téléphone.";return;');
const tr=(s,f)=>babel.transformSync(s,{filename:f,sourceType:"script",configFile:false,babelrc:false,compact:true,comments:false,presets:[["@babel/preset-env",{targets:"ie 11",modules:false}]]}).code;
const out={"app.js":tr(code(js),"app.js"),"tajwid.js":tr(code(taj),"tajwid.js"),"hifz.js":tr(code(hifz),"hifz.js")};
/* calendrier Umm al-Qura, relevé sur Node (ICU) */
const f=new Intl.DateTimeFormat("en-u-ca-islamic-umalqura",{day:"numeric",month:"numeric",year:"numeric",timeZone:"UTC"}),U=[];let U0=0;
for(let n=Math.floor(Date.UTC(2020,0,1)/864e5);n<Math.floor(Date.UTC(2045,0,1)/864e5);n++){const p={};f.formatToParts(n*864e5).forEach(x=>p[x.type]=x.value);
  if(p.day==="1"&&(U.length||p.month==="1")){if(!U.length)U0=parseInt(p.year);U.push(n)}}
const hf=new Intl.DateTimeFormat("fr-FR-u-ca-islamic-umalqura",{month:"long",timeZone:"UTC"});
const HM=U.slice(0,12).map(n=>hf.formatToParts(n*864e5).find(x=>x.type==="month").value);
const NFD={};[[0xc0,0x24f],[0x1e00,0x1eff]].forEach(([a,b])=>{for(let i=a;i<=b;i++){const c=String.fromCharCode(i),d=c.normalize("NFD");if(d!==c)NFD[c]=d}});
const shim=fs.readFileSync(path.join(__dirname,"shim.js"),"utf8").replace("__HMOIS__",JSON.stringify(HM)).replace("__UQ__",JSON.stringify(U)).replace("__UQ0__",U0).replace("__NFD__",()=>JSON.stringify(NFD));
const b=esbuild.buildSync({stdin:{contents:shim,resolveDir:__dirname},bundle:true,write:false,format:"iife",target:"es5",minify:true,logLevel:"error"}).outputFiles[0].text;
out["compat.js"]=b;
/* garde-fou : une seule écriture trop récente = page blanche sur l'iPad */
for(const k in out)require("acorn").parse(out[k],{ecmaVersion:5});
fs.mkdirSync(path.join(R,"ipad"),{recursive:true});for(const k in out)wr("ipad/"+k,out[k]);
const ver=require("crypto").createHash("md5").update(Object.values(out).join("")).digest("hex").slice(0,8);
wr("ipad.html",`<!DOCTYPE html>
<html lang="fr">
<head>
<!-- Fichier fabriqué par outils/ipad/build.js : ne pas modifier à la main -->
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Rahim</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0C6B5B">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Rahim">
<link rel="apple-touch-icon" href="rahim-icon-180.png">
<style>
${FACES}
${BASE}${prefix(css(style))}
</style>
${body}${["compat","app","tajwid","hifz"].map(n=>`<script src="ipad/${n}.js?v=${ver}"></script>`).join("\n")}
</body>
</html>
`);
console.log("ipad.html prêt, version",ver);
