// Teste de ponta a ponta. Uso: node testes/tela.mjs [pasta para as imagens]. Para testar outro servidor: URL_APP=http://localhost:8787/
import {createServer} from 'node:http';import {readFile} from 'node:fs/promises';import {createRequire} from 'node:module';import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const raiz=new URL('..',import.meta.url).pathname,out=process.argv[2],T={html:'text/html',js:'text/javascript',css:'text/css',png:'image/png',woff2:'font/woff2',webmanifest:'application/manifest+json'};
const srv=createServer(async(q,r)=>{const f=new URL(q.url,'http://x').pathname.replace(/\/$/,'/index.html');try{const d=await readFile(raiz+f);r.writeHead(200,{'content-type':T[f.split('.').pop()]||'text/plain'});r.end(d)}catch{r.writeHead(404);r.end()}}).listen(0);
await new Promise(r=>srv.once('listening',r));const url=process.env.URL_APP||`http://localhost:${srv.address().port}/`;
const loja=(name,lat,road)=>({name,lat:String(lat),lon:'-43.935',category:'shop',address:{road}});
const LOJAS=[loja('Mercado Longe',-19.95,'Rua B'),loja('Mercado <b>Perto</b>',-19.931,'Rua A'),loja('Mercado Meio',-19.94,'Rua C')];
const b=await chromium.launch(),erros=[];
async function nova(o={},osm='ok'){const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,...o});const pedidos=[];
 await c.route('https://nominatim.openstreetmap.org/**',r=>{const u=new URL(r.request().url());pedidos.push(u);if(osm=='cai')return r.abort();const q=u.searchParams.get('q');r.fulfill({json:q=='supermercado'?LOJAS:q.includes('nada')?[]:[{lat:'-19.93',lon:'-43.935'}]})});
 const p=await c.newPage();p.on('pageerror',e=>erros.push(e.message));p.on('console',m=>{if(m.type()=='error'&&!/ERR_FAILED/.test(m.text()))erros.push(m.text())});
 const ck=(a,id)=>p.click(`[data-a="${a}"]${id!=null?`[data-id="${id}"]`:''}`);
 return{c,p,pedidos,ck,big:()=>p.textContent('.big'),sub:()=>p.textContent('.sub'),foto:async n=>{if(out){await p.waitForTimeout(400);await p.screenshot({path:`${out}/${n}.png`})}}}}
const casos={
async principal(){
 const{c,p,pedidos,ck,big,sub,foto}=await nova({geolocation:{latitude:-19.9301234,longitude:-43.9351234},permissions:['geolocation']});
 await p.clock.install({time:new Date('2026-12-27T10:00:00')});await p.goto(url);
 await ck('next');await ck('next');await foto('a1');await ck('aqui');await p.waitForSelector('.near');
 assert.match(await p.textContent('.near >> nth=0'),/Mercado <b>Perto<\/b>/);assert.equal(await p.locator('.near b b').count(),0);
 assert.ok(!pedidos[0].href.includes('9301234'),'posição exata não sai do aparelho');
 await ck('usa',0);await ck('usa',1);await foto('a2');await ck('next');assert.match(await big(),/Sobram R\$ \d+/);await foto('a3');
 await ck('mk');assert.match(await p.textContent('dialog'),/Falta informar o transporte/);await foto('a4');await ck('edita','m1');await p.fill('#f-go','18');await p.check('#f-ent');await p.fill('#f-taxa','9,90');await p.fill('#f-min','100');await foto('a5');await p.click('#fm .go');
 await p.waitForSelector('[data-id="m1:ent"]');assert.equal(await p.locator('dialog .tagp').count(),0);await ck('edita','m2');await p.fill('#f-go','30');await p.click('#fm .go');await p.waitForSelector('[data-id="m1:ent"] .tagp');await foto('a6');await ck('pick','m1:ent');assert.match(await sub(),/R\$ 10 de entrega/);
 await ck('mk');await ck('edita','m1');await p.fill('#f-min','99999');await p.click('#fm .go');assert.ok(await p.isDisabled('[data-id="m1:ent"]'));await ck('edita','m1');await p.fill('#f-min','0');await p.click('#fm .go');await ck('x');
 await ck('add');await p.fill('#sq','choc');for(let i=0;i<9;i++)await ck('put','chocolate');await ck('x');assert.match(await big(),/Passou/);await ck('fit');assert.doesNotMatch(await big(),/Passou/);
 await ck('tab','mercado');await ck('pr','arroz');await p.fill('#np','19,90');await p.check('#pro');await foto('a7');await p.click('#fp .go');await ck('ck','arroz');await ck('ck','banana');await foto('a8');
 await ck('close');assert.match(await p.textContent('dialog'),/Inclui R\$ 9,90 de entrega/);await foto('a9');await p.click('dialog .go');
 await ck('tab','lista');const antes=await p.locator('.it').count();
 await p.clock.setFixedTime(new Date('2027-01-24T10:00:00'));await p.reload();assert.equal(await p.locator('.it').count(),antes+1);assert.match(await p.textContent('main'),/Acabou, voltou/);
 await ck('tab','ajustes');await foto('a10');const[d]=await Promise.all([p.waitForEvent('download'),ck('guarda')]);const arq=await d.path();
 await ck('reset');await ck('wipe');assert.equal(await p.locator('#b').count(),1);
 for(let i=0;i<3;i++)await ck('next');await ck('tab','ajustes');await p.setInputFiles('#arq',{name:'x.json',mimeType:'application/json',buffer:Buffer.from('{"v":1}')});await p.waitForSelector('text=não é uma cópia');
 await p.setInputFiles('#arq',arq);await p.waitForSelector('text=Cópia aberta');await ck('tab','lista');assert.equal(await p.locator('.it').count(),antes+1);await c.close()},
async semLocal(){const{c,p,ck,foto}=await nova();await p.goto(url);await ck('next');await ck('next');await ck('aqui');await p.waitForSelector('text=Escreva o bairro.');
 await p.fill('#loc','nada');await ck('bairro');await p.waitForSelector('text=Não achei esse bairro');await p.fill('#loc','Savassi');await p.press('#loc','Enter');await p.waitForSelector('.near');await foto('b1');await c.close()},
async semResposta(){const{c,p,ck}=await nova({},'cai');await p.goto(url);await ck('next');await ck('next');await p.fill('#loc','Savassi');await ck('bairro');await p.waitForSelector('text=A busca não respondeu');await ck('next');await ck('mk');await ck('edita','');await p.click('#fm .go');await p.waitForSelector('text=Escreva o nome');await p.fill('#f-n','Feira');await p.click('#fm .go');await p.waitForSelector('dialog h3:has-text("Feira")');await c.close()},
async semInternet(){const{c,p,ck,big}=await nova();await p.goto(url);await p.evaluate(()=>navigator.serviceWorker.ready);for(let i=0;i<3;i++)await ck('next');const v=await big();await c.setOffline(true);await p.reload();assert.equal(await big(),v);assert.ok(await p.evaluate(()=>document.fonts.load('16px Gabarito').then(f=>f.length)));await c.close()},
async acesso(){for(const o of[{viewport:{width:360,height:640},colorScheme:'dark'},{viewport:{width:1280,height:860}}]){const{c,p,ck,foto}=await nova(o);await p.goto(url);await ck('next');await ck('sw','biz');await ck('next');await ck('next');
 for(const t of['lista','mercado','casa','ajustes']){await ck('tab',t);const r=await p.evaluate(()=>[document.documentElement.scrollWidth>innerWidth,...[...document.querySelectorAll('button')].filter(b=>!b.closest('.tier')&&b.offsetHeight&&(b.offsetHeight<44||b.offsetWidth<44)).map(b=>b.outerHTML.slice(0,90))]);assert.deepEqual(r,[false],t)}
 await ck('tab','lista');await foto('c'+o.viewport.width);await c.close()}}};
let falhas=0;await Promise.all(Object.entries(casos).map(([n,f])=>f().then(()=>console.log('ok',n),e=>{falhas++;console.log('FALHOU',n,e.message.slice(0,700))})));
await b.close();srv.close();console.log('erros de página:',erros);process.exit(falhas||erros.length?1:0);
