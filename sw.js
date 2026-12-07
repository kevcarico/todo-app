// To Do : ouverture sans réseau.
// La page d'entrée, le code chiffré (app.chiffre) et les icônes sont gardés par version (VERSION est remplacé à la mise en
// ligne par une empreinte des fichiers) : une nouvelle version publiée s'installe en arrière-plan et s'applique au retour sur la page.
// Les polices Google sont gardées au premier passage. L'API GitHub (synchro) n'est jamais interceptée.
const VERSION="466765df89f2",CACHE="todo-"+VERSION;
const SHELL=["./","app.chiffre","manifest.webmanifest","icone-180.png","icone-192.png","icone-512.png"];

self.addEventListener("install",e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("todo-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    if(r.mode==="navigate"){e.respondWith(caches.open(CACHE).then(c=>c.match("./")).then(m=>m||fetch(r)));return}
    e.respondWith(caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:true})).then(m=>m||fetch(r)));return;
  }
  if(u.hostname==="fonts.googleapis.com"||u.hostname==="fonts.gstatic.com"){
    e.respondWith(caches.open("polices").then(async c=>{
      const m=await c.match(r);if(m)return m;
      const res=await fetch(r);if(res.ok||res.type==="opaque")c.put(r,res.clone());return res;
    }));
  }
});
