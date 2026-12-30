/* Fabrique ipad.html et ipad/s/*.json (vieil iPad, iOS 9) : node build.js <dossier de quran-json 3.1.2>
   Page volontairement simple ; aucun fichier de l'appli du téléphone n'est modifié. */
const fs=require("fs"),path=require("path"),vm=require("vm"),R=path.join(__dirname,"../.."),Q=path.join(process.argv[2],"dist");
const h=fs.readFileSync(path.join(R,"index.html"),"utf8"),ligne=d=>h.split("\n").find(l=>l.startsWith(d));
const i=h.indexOf("function nomsP("),c={S:{noms:1}};vm.createContext(c);
vm.runInContext([ligne("const SURAHS="),ligne("const NOMS="),ligne("const NOMS_RE="),h.slice(i,h.indexOf("\n",h.indexOf("\n",i)+1)),"this.SU=SURAHS;this.N=nomsP"].join("\n"),c);
const rd=f=>JSON.parse(fs.readFileSync(path.join(Q,f))),fr=rd("quran_fr.json"),ph=rd("quran_transliteration.json");
if(fr.length!==114)throw 1;const out=path.join(R,"ipad/s");fs.mkdirSync(out,{recursive:true});
fr.forEach((s,k)=>{if(s.verses.length!==c.SU[k][3])throw new Error("sourate "+(k+1));
  const t=s.verses.map((v,j)=>[v.text,ph[k].verses[j].transliteration,c.N(v.translation)]);if(/[<>]/.test(JSON.stringify(t)))throw new Error("balise");
  fs.writeFileSync(path.join(out,k+1+".json"),JSON.stringify(t))});
const f=new Intl.DateTimeFormat("fr-FR-u-ca-islamic-umalqura",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}),U=[],HM=[];let U0=0;
for(let n=Date.UTC(2026,0,1)/864e5;n<Date.UTC(2045,0,1)/864e5;n++){const p={};f.formatToParts(n*864e5).forEach(x=>p[x.type]=x.value);
  if(p.day==="1"&&(U.length||/mouharram|mouh/i.test(p.month))){if(!U.length)U0=parseInt(p.year);if(HM.length<12)HM.push(p.month);U.push(n)}}
let t=fs.readFileSync(path.join(__dirname,"modele.html"),"utf8");const J=x=>JSON.stringify(x);
t=t.replace("__SOURATES__",()=>J(c.SU.map(s=>[s[0],s[1],s[3]]))).replace("__HMOIS__",()=>J(HM)).replace("__UQ__",()=>J(U)).replace("__UQ0__",U0);
fs.writeFileSync(path.join(R,"ipad.html"),t);console.log("ok",t.length,U0,HM.join());
