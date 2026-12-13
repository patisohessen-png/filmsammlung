// Filmsammlung – Offline-Speicher. index.html, sw.js und files.json zuerst aus dem Netz (für Updates), alles andere zuerst aus dem Gerät.
const NET_FIRST=/\/(index\.html|files\.json|manifest\.webmanifest)?$/;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const u=new URL(req.url);if(u.origin!==self.location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open('fs-data');
    if(req.mode==='navigate'||NET_FIRST.test(u.pathname)){
      try{const r=await fetch(req,{cache:'no-store'});if(r.ok)c.put(req.mode==='navigate'?new Request(new URL('index.html',self.registration.scope)):req,r.clone());return r}
      catch(_){return (await c.match(req.mode==='navigate'?new URL('index.html',self.registration.scope).href:req,{ignoreSearch:true}))||Response.error()}
    }
    const m=await c.match(req,{ignoreSearch:true});if(m)return m;
    try{const r=await fetch(req);if(r.ok)c.put(req,r.clone());return r}catch(_){return Response.error()}
  })());
});
