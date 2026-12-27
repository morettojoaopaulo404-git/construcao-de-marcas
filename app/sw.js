// Guarda o app no aparelho para abrir sem internet. Mude a versão a cada publicação.
const V='chuchu-3',F=['./','index.html','estilo.css','gabarito.woff2','manifest.webmanifest','icones/192.png','js/telas.js','js/motor.js','js/catalogo.js','js/desenhos.js','js/lugares.js','js/conta.js','js/fusao.js','privacidade.html'];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('chuchu-')&&x!=V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method!='GET'||new URL(e.request.url).origin!=location.origin)return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
