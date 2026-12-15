/* Service Worker: всё приложение кэшируется при первом открытии и дальше работает без сети */
const VERSION='kabinet-v2-m1';
const FILES=['./','index.html','legacy.css','theme.css','fonts.css','legacy.js','storage.js','modules.js','boot.js','manifest.webmanifest',
 'fonts/manrope-regular.ttf','fonts/manrope-semibold.ttf','fonts/manrope-thin.woff2','fonts/Lora.ttf','fonts/Lora-Italic.ttf','fonts/caveat_regular.woff2','fonts/marck_script.woff2',
 'icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r).then(res=>{const copy=res.clone();caches.open(VERSION).then(c=>c.put(r,copy));return res}).catch(()=>r.mode==='navigate'?caches.match('index.html'):Response.error())));
});
