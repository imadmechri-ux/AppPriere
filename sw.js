const C="carnet-v73",SHELL=["./","index.html","hifz.js","tajwid-regles.js","manifest.webmanifest","icon-192.png","icon-512.png","rahim-icon-180.png","fonts/amiri-arabic-400-normal.woff2"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(async k=>{const n=await caches.open(C);for(const x of k.filter(x=>x!==C&&x.startsWith("carnet-"))){try{const o=await caches.open(x);for(const r of await o.keys())if(!await n.match(r))await n.put(r,await o.match(r))}catch(e){}await caches.delete(x)}}).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){ // fonts: cache first
    e.respondWith(caches.open(C).then(c=>c.match(r).then(h=>h||fetch(r).then(n=>{c.put(r,n.clone());return n}))));return}
  if(u.origin!==location.origin||u.pathname.includes("/data/")||u.pathname.includes("/jeunes/"))return; // Quran text lives in IndexedDB
  // réseau d'abord, mais sans jamais bloquer : au-delà de 2,5 s (métro, réseau faible), la copie du téléphone s'affiche
  const net=fetch(r.mode==="navigate"?r.url:r,{cache:"no-cache"}).then(n=>{if(n.ok&&n.status===200){const k=n.clone();caches.open(C).then(c=>c.put(r,k))}return n});
  const old=()=>caches.match(r,{ignoreSearch:true}).then(h=>h||(r.mode==="navigate"?caches.match("index.html"):undefined));
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(new Promise((ok,no)=>{let done=false;const fin=x=>{if(!done&&x){done=true;ok(x)}};
    const t=setTimeout(()=>old().then(fin),self.navigator&&self.navigator.onLine===false?0:2500);
    net.then(n=>{clearTimeout(t);fin(n)}).catch(()=>{clearTimeout(t);old().then(h=>fin(h||Response.error()))})}))});
/* Notifications de prière (Web Push) */
self.addEventListener("push",e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={title:"Rahim",body:e.data?e.data.text():""}}
  e.waitUntil(self.registration.showNotification(d.title||"Rahim",{body:d.body||"",tag:d.tag||undefined,icon:"icon-192.png",badge:"icon-192.png",data:d}))});
self.addEventListener("notificationclick",e=>{e.notification.close();const d=e.notification.data||{},u=new URL("./",self.registration.scope);
  if(d.type==="kahf"){u.searchParams.set("kahf","1");u.hash="coran"}else if(d.type==="dua"){u.searchParams.set("dua",d.i);u.hash="duas"}else{if(d.type&&d.type!=="pre"&&d.type!=="test"){u.searchParams.set("adhan",d.type);u.searchParams.set("i",d.i);u.searchParams.set("t",d.t)}u.hash="prieres"}
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{for(const c of cs)if("focus" in c){c.postMessage({adhan:d});return c.focus()}return clients.openWindow(u.href)}))});
