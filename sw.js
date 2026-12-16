/* The Forest offline cache */
const VER='forest-v11';
const LOCAL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
const MODELS=['cabin.glb','items.glb','forest.glb','forest_lo.glb','car.glb','shed.glb','ghost.glb','hand_L.glb','hand_R.glb','ground1.jpg','ground2.jpg','road.jpg','moon.jpg','wall.jpg','paper.jpg','photo_couple.jpg','photo_sisters.jpg'].map(f=>'./'+f);
const REMOTE=['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(VER).then(async c=>{
    await c.addAll(LOCAL);
    for(const u of MODELS){try{await c.add(u);}catch(_){}}
    for(const u of REMOTE){try{await c.add(new Request(u,{mode:'no-cors'}));}catch(_){}}
  }).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VER).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  if(r.mode==='navigate'||/index\.html$|sw\.js$/.test(r.url)){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(VER).then(c=>c.put(r,cp)).catch(()=>{});return res;}).catch(()=>caches.match(r,{ignoreSearch:true})));return;}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>{
    const net=fetch(r).then(res=>{
      if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(VER).then(c=>c.put(r,cp)).catch(()=>{});}
      return res;
    }).catch(()=>hit);
    return hit||net;
  }));
});
