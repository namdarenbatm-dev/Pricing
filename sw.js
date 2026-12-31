const key='pricing-'+self.registration.scope+'-v6';
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','./index.html','./style.css','./calendar.js','./proposal.js','./app.js?v=6','./engine.js?v=6','./logo.png','./yekan.ttf','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
const url=new URL(e.request.url)
if(e.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return;
e.respondWith(caches.open(key).then(async c=>{
const prev=await c.match(e.request);
if(!prev&&e.request.mode!=="navigate")return fetch(e.request);
if(e.request.mode!=='navigate')return prev;
try{const r=await fetch(e.request);return r.ok?r:prev}catch{return prev||await c.match("./")}
}))
})
