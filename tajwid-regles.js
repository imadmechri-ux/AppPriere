"use strict";
/* Règles de tajwid (riwaya Hafs) lues dans l'orthographe othmanienne du texte affiché : rend [début, fin, groupe].
   Groupes : lz madd lâzim · mt madd muttasil / munfasil · ar madd ʿârid ou lîn en fin de verset · gh ghunna (nûn et mîm doublés, idghâm, ikhfâʾ) · iq iqlâb · ql qalqala · si lettre non prononcée. */
function tajRules(t){
  const isMn=c=>/\p{Mn}/u.test(c),L=[];let w=0;
  for(let i=0;i<t.length;){const c=t[i];if(c===" "||c==="\u2009"){w++;i++;continue}if(/[\u06DE\u06E9]/.test(c)){i++;continue}
    let j=i+1;while(j<t.length&&isMn(t[j])&&t[j]!=="\u0670")j++;L.push({b:c,m:t.slice(i+1,j),i,j,w});i=j}
  const out=[],add=(a,b,g)=>out.push([a,b,g]),n=L.length,V=/[\u064B-\u0650\u0656\u0657\u065E]/,OPEN=/[\u0656\u0657\u065E]/,SUK="\u06E1",SH="\u0651",SIL="\u0652",MD=/\u0653/;
  const hamza=l=>!!l&&(/[ءأإؤئ]/.test(l.b)||/[\u0654\u0655]/.test(l.m));
  const tail=l=>!!l&&/[اىو]/.test(l.b)&&(!l.m||l.m.includes(SIL)||/^[\u06D6-\u06DB]+$/.test(l.m)); // lettre écrite, sans son propre
  const nxt=i=>{let k=i+1;if(L[k]&&L[k].w===L[i].w&&/[اى]/.test(L[k].b)&&!V.test(L[k].m)&&!MD.test(L[k].m)&&/[\u064B\u0657\u06E2]/.test(L[i].m))k++;while(L[k]&&L[k].b==="ٱ")k++;return L[k]};
  const words={};L.forEach(l=>(words[l.w]=words[l.w]||[]).push(l));
  const muq=new Set(Object.keys(words).filter(k=>words[k].every(l=>!V.test(l.m)&&!l.m.includes(SUK)&&!l.m.includes(SH))&&words[k].some(l=>MD.test(l.m))).map(Number));
  let e=n-1;while(e>0&&/[\u06E5\u06E6]/.test(L[e].b))e--; // dernière lettre prononcée à l'arrêt
  L.forEach((l,i)=>{const nx=nxt(i),same=L[i+1]&&L[i+1].w===l.w?L[i+1]:null,bare=!V.test(l.m)&&!l.m.includes(SUK)&&!l.m.includes(SH)&&!l.m.includes(SIL)&&!MD.test(l.m)&&!/[\u06E8\u0654\u0655\u065C\u06EC\u06E0]/.test(l.m);
    if(muq.has(l.w)){if(MD.test(l.m)&&l.b!=="ع")add(l.i,l.j,"lz");return}
    if(MD.test(l.m)){const st=l.b==="\u0670"&&i?L[i-1].i:l.i;
      if(same&&hamza(same))add(st,l.j,"mt");
      else if(same&&(same.m.includes(SH)||same.m.includes(SUK)))add(st,l.j,"lz");
      else if(same&&same.b==="ل"&&!same.m&&L[i+2]&&L[i+2].m.includes(SH))add(st,l.j,"lz");
      else if((!same&&L[i+1])||(tail(same)&&L[i+2]&&L[i+2].w!==l.w))add(st,l.j,"mt");return}
    if(/[\u06E2\u06ED]/.test(l.m)&&nx){add(l.i,l.j,"iq");return}
    if(/[نم]/.test(l.b)&&l.m.includes(SH)){if(i)add(l.i,l.j,"gh");return}
    if(l.b==="ن"&&bare&&nx){add(l.i,l.j,/[لر]/.test(nx.b)?"si":"gh");return}
    if(l.b==="م"&&bare&&nx&&/[مب]/.test(nx.b)){add(l.i,l.j,"gh");return}
    if(OPEN.test(l.m)&&nx&&!/[لرءأإهعحغخ]/.test(nx.b)){add(l.i,l.j,"gh");return}
    if(/[قطبجد]/.test(l.b)&&(l.m.includes(SUK)||(i===e&&i>0))){add(l.i,l.j,"ql")}
    else if(l.m.includes(SIL)||(l.b==="ٱ"&&i>0)){add(l.i,l.j,"si");return}
    else if(bare&&/[لتدذطظثبرقكج]/.test(l.b)&&L[i+1]&&L[i+1].m.includes(SH)&&!(l.b==="ل"&&L[i+1].b==="ل"&&L[i+1].w===l.w)){add(l.i,l.j,"si");return}
    if(i===e&&i>1&&V.test(l.m)&&!/[\u064B\u0657]/.test(l.m)){const p=L[i-1],pp=L[i-2];if(p.w!==l.w||MD.test(p.m))return;
      const long=(p.b==="ا"&&!V.test(p.m))||/[\u0670\u06E5\u06E6]/.test(p.b)||(p.b==="و"&&!V.test(p.m)&&!p.m.includes(SUK)&&!p.m.includes(SH)&&pp.m.includes("\u064F"))||(p.b==="ي"&&!V.test(p.m)&&!p.m.includes(SUK)&&!p.m.includes(SH)&&pp.m.includes("\u0650"));
      const lin=/[وي]/.test(p.b)&&p.m.includes(SUK)&&pp.m.includes("\u064E");
      if(long||lin)add(p.b==="\u0670"?L[i-2].i:p.i,p.j,"ar")}});
  return out.sort((a,b)=>a[0]-b[0])}
if(typeof module!=="undefined")module.exports={tajRules};
