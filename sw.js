// The app arrives as one locked file. It is unlocked once, with the key from the private link, and kept on this device.
const V='et-890574428e',PACK='pack-890574428e.bin';
const at=f=>new URL(f,self.registration.scope).href;
const T={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',png:'image/png',woff2:'font/woff2'};
async function unpack(){const k=await (await caches.open('etkey')).match(at('key'));if(!k)throw new Error('no key');
  const r=await fetch(PACK,{cache:'no-cache'});if(!r.ok)throw new Error('pack '+r.status);const b=await r.arrayBuffer(),raw=Uint8Array.from(atob((await k.text()).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']),z=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12));
  const d=await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=new DataView(d).getUint32(0),L=JSON.parse(new TextDecoder().decode(new Uint8Array(d,4,n)));
  const c=await caches.open(V);let o=4+n;for(const [f,len] of L){await c.put(at(f),new Response(d.slice(o,o+len),{headers:{'Content-Type':T[f.split('.').pop()]||'application/octet-stream'}}));o+=len}}
self.addEventListener('install',e=>e.waitUntil(unpack().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('et-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));   // other apps share this address: only et-* is ours
self.addEventListener('message',e=>{if(e.data==='ver'&&e.source)e.source.postMessage({ver:V})});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||!u.href.startsWith(at('./')))return;const nav=e.request.mode==='navigate';
  e.respondWith(caches.match(nav?at('app.html'):u.origin+u.pathname,{cacheName:V}).then(r=>r||fetch(e.request)))});
