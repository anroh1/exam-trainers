// The app arrives as two locked files: the app itself, and its pictures and fonts, which rarely change and carry over between versions.
// Each is unlocked once, with the key from the private link, and kept on this device.
const V='et-583af69436',PACK='pack-583af69436.bin',M='etm-32049488e4',MPACK='media-32049488e4.bin',OLD=k=>/^etm?-/.test(k)&&k!==V&&k!==M;   // other apps share this address: only et-* and etm-* are ours
const at=f=>new URL(f,self.registration.scope).href,DONE=at('all-here');
const T={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',png:'image/webp',woff2:'font/woff2'};   // the pictures are WebP inside, under their old names
async function unpack(file,name){const c=await caches.open(name);if(await c.match(DONE))return;
  const k=await (await caches.open('etkey')).match(at('key'));if(!k)throw new Error('no key');
  const r=await fetch(file,{cache:'no-cache'});if(!r.ok)throw new Error('pack '+r.status);const b=await r.arrayBuffer(),raw=Uint8Array.from(atob((await k.text()).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']),z=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12));
  const d=await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=new DataView(d).getUint32(0),L=JSON.parse(new TextDecoder().decode(new Uint8Array(d,4,n)));
  let o=4+n;await Promise.all(L.map(([f,len])=>{const x=new Uint8Array(d,o,len);o+=len;return c.put(at(f),new Response(x,{headers:{'Content-Type':T[f.split('.').pop()]||'application/octet-stream'}}))}));await c.put(DONE,new Response(''))}
self.addEventListener('install',e=>e.waitUntil(Promise.all([unpack(PACK,V),unpack(MPACK,M)]).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(OLD).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='fill'&&e.ports[0]){const p=e.ports[0],f=(x,n)=>caches.delete(n).then(()=>unpack(x,n));e.waitUntil(caches.match(at('app.html'),{cacheName:V}).then(r=>r||Promise.all([f(PACK,V),f(MPACK,M)])).then(()=>p.postMessage(1),()=>p.postMessage(0)));return}if(e.data==='ver'&&e.source)e.source.postMessage({ver:V})});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||!u.href.startsWith(at('./')))return;const f=e.request.mode==='navigate'?at('app.html'):u.origin+u.pathname,get=n=>caches.match(f,{cacheName:n});
  e.respondWith(get(V).then(r=>r||get(M)).then(r=>r||fetch(e.request)))});
