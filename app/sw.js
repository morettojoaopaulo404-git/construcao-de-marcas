// Guarda o app no aparelho para abrir sem internet. Mude a versão a cada publicação.
const V='chuchu-5',F=['./','index.html','estilo.css','gabarito.woff2','manifest.webmanifest','icones/192.png','js/telas.js','js/motor.js','js/catalogo.js','js/receitas.js','js/desenhos.js','js/lugares.js','js/conta.js','js/fusao.js','privacidade.html'];
// A hospedagem pode redirecionar index.html para /; o navegador recusa abrir uma resposta redirecionada guardada, então guardamos uma cópia limpa.
const limpa=r=>r.redirected?new Response(r.body,{headers:r.headers}):r;
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>Promise.all(F.map(async u=>{const r=await fetch(u,{cache:'reload'});if(!r.ok)throw Error(u);await c.put(u,limpa(r))}))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('chuchu-')&&x!=V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method!='GET'||new URL(e.request.url).origin!=location.origin)return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
