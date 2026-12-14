// Generate a versioned, canonical-root app shell. No HTML redirects in cache.
export function makeWorker(cache,assets){
 return `const CACHE=${JSON.stringify(cache)}, ASSETS=${JSON.stringify(assets)};
const ROOT='/';
async function direct(path){
 const r=await fetch(new Request(new URL(path,self.location.origin),{cache:'reload',redirect:'error',credentials:'same-origin'}));
 if(!r.ok||r.redirected||r.type==='opaqueredirect')throw new Error('Invalid asset: '+path);
 if(path===ROOT&&!/text\\/html/i.test(r.headers.get('content-type')||''))throw new Error('Invalid app shell');
 return r;
}
async function cached(path){
 const c=await caches.open(CACHE), r=await c.match(path);
 if(r&&r.ok&&!r.redirected&&r.type!=='opaqueredirect')return r;
 return direct(path);
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 for(const path of ASSETS)await c.put(path,await direct(path));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('academy-')&&k!==CACHE)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==self.location.origin)return;
 if(r.mode==='navigate'){
  e.respondWith(cached(ROOT).catch(()=>new Response('No se pudo cargar la academia. Comprueba tu conexión y vuelve a abrirla.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})));
  return;
 }
 if(ASSETS.includes(u.pathname))e.respondWith(cached(u.pathname));
});
`;
}
