// Telas do Chuchu.
import {SECAO,CURTO,DIETA,NEGOCIO,PRODUTOS} from './catalogo.js';
import {ic,FACE,LOGO} from './desenhos.js';
import {KEY,S,troca,novo,valido,day,P,X,bud,preco,pi,anota,tot,custo,left,opcoes,build,find,put,swaps,fit,daysLeft,tick,acabou,aindaTem,fecha} from './motor.js';
import * as lugar from './lugares.js';
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const R=v=>'R$ '+Math.abs(v).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const R0=v=>'R$ '+Math.round(Math.abs(v)).toLocaleString('pt-BR');
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const num=s=>{s=String(s).trim();if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');return Math.max(0,parseFloat(s)||0)};
const SB=l=>l<0?`Passou ${R0(l)}`:l<1?'Deu certinho':`${l<1.5?'Sobra':'Sobram'} ${R0(l)}`;
let U=null,tm,q='',achados=null,aviso='',buscando=0,instalar=null;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{say('Sem espaço para guardar a lista neste aparelho.')}};
const act=(f,msg)=>{U=JSON.stringify(S);f();draw();if(msg)say(msg,1)};
function say(m,un){clearTimeout(tm);$('toast').innerHTML=`<div class="toast"><p>${esc(m)}</p>${un?'<button data-a="undo">Desfazer</button>':''}</div>`;tm=setTimeout(()=>$('toast').innerHTML='',6000)}
const val=i=>{const e=preco(i.id);return (e.de=='estimativa'?'cerca de ':'')+R(e.p)};
const KM=k=>k<1?`${Math.max(100,Math.round(k*10)*100)} m`:`${k.toLocaleString('pt-BR',{maximumFractionDigits:1})} km`;
const como=c=>c=='ent'?'entrega':'transporte';
const group=L=>Object.keys(SECAO).map(c=>[c,L.filter(i=>P(i.id).c==c)]).filter(g=>g[1].length);
function bag(){
 const g=group(X().it).map(([c,L])=>[c,L.reduce((a,i)=>a+pi(i)*i.q,0)]);if(X().sp)g.push(['$',X().sp]);
 g.sort((a,b)=>b[1]-a[1]);const T=g.reduce((a,x)=>a+x[1],0);if(!T)return'';
 const rows=[],k=T/bud(),n=k<.3||g.length<3?1:k<.6||g.length<6?2:3;for(let r=0;r<n;r++)rows.push([]);
 for(const x of g){rows.sort((a,b)=>a.reduce((s,y)=>s+y[1],0)-b.reduce((s,y)=>s+y[1],0));rows[0].push(x)}
 rows.sort((a,b)=>b.reduce((s,y)=>s+y[1],0)-a.reduce((s,y)=>s+y[1],0));
 return `<div class="fill" style="height:${Math.min(108,T/bud()*100)}%">${rows.map(r=>{const s=r.reduce((a,y)=>a+y[1],0);return `<div class="tier" style="height:${s/T*100}%">${r.map(([c,v])=>{const w=s/bud()*170>19&&v/s>.17;return c=='$'?`<button data-a="tab" data-id="casa" style="flex:${v/s};background:#fff" aria-label="Já gasto, ${R0(v)}">${w?'Já gasto':''}</button>`:`<button data-a="jump" data-id="${c}" aria-label="${SECAO[c][0]}, ${R0(v)}. Ir para a seção" style="flex:${v/s};background:${SECAO[c][1]}">${w?CURTO[c]:''}</button>`}).join('')}</div>`}).join('')}</div>`}
const seg=()=>S.biz?`<div class="seg"><button data-a="ctx" data-id="casa" aria-pressed="${S.ctx=='casa'}">Para casa</button><button data-a="ctx" data-id="venda" aria-pressed="${S.ctx=='venda'}">Para vender</button></div>`:'';
const sw=(k,t,d)=>`<button class="sw" role="switch" aria-checked="${!!S[k]}" data-a="sw" data-id="${k}"><span><b>${t}</b><span class="mute">${d}</span></span><i></i></button>`;
const money=(id,v,l)=>`<div class="money"><label for="${id}">R$</label><input id="${id}" inputmode="numeric" autocomplete="off" aria-label="${l}" value="${v||''}" maxlength="6"></div>`;
const qBud=()=>`<h2 class="q">Quanto dá para gastar no mercado por mês?</h2>${money('b',S.b,'Valor por mês em reais')}<div class="chips" style="margin-top:12px">${[500,700,900,1200,1600].map(v=>`<button class="chip" data-a="bud" data-id="${v}" aria-pressed="${S.b==v}">${v.toLocaleString('pt-BR')}</button>`).join('')}</div><h2 class="q">Quantas pessoas comem em casa?</h2><div class="row"><div class="st"><button data-a="ppl" data-id="-1" aria-label="Menos uma pessoa">−</button><output style="min-width:36px;font-size:22px">${S.ppl}</output><button data-a="ppl" data-id="1" aria-label="Mais uma pessoa">+</button></div><span class="mute" id="pp">${pp()}</span></div>`;
const pp=()=>S.b?`${R0(S.b/S.ppl)} por pessoa`:'';
const qDiet=()=>`<h2 class="q">Como vocês comem?</h2><div class="chips">${Object.entries(DIETA).map(([k,v])=>`<button class="chip" data-a="diet" data-id="${k}" aria-pressed="${S.diet.includes(k)}">${v}</button>`).join('')}</div>${S.diet.some(d=>d=='lac'||d=='glu')?'<p class="mute sm" style="margin-top:12px">Tem alergia? Confira sempre o rótulo antes de comprar.</p>':''}<div style="margin-top:14px">${sw('biz','Também cozinho para vender','Uma segunda lista, com dinheiro separado')}</div>${S.biz?`<h2 class="q">O que você vende?</h2><div class="chips">${Object.entries(NEGOCIO).map(([k,v])=>`<button class="chip" data-a="bt" data-id="${k}" aria-pressed="${S.bt==k}">${v}</button>`).join('')}</div><h2 class="q">Quanto gasta por mês com esses ingredientes?</h2>${money('bb',S.bb,'Valor por mês para vender, em reais')}`:''}`;

// Mercados: busca por localização ou bairro
const jaTem=a=>Object.values(S.ms).find(m=>m.n==a.n&&m.rua==a.rua);
const qPerto=()=>`<div id="perto"><button class="go" data-a="aqui" ${buscando?'disabled':''}>${buscando?'Procurando mercados…':'Usar minha localização'}</button><label class="lab" for="loc">Ou escreva o bairro</label><div class="row"><input class="field" id="loc" autocomplete="off" placeholder="Bairro e cidade" value="${esc(S.loc)}"><button class="go" style="width:auto" data-a="bairro">Buscar</button></div><p class="err" role="alert">${esc(aviso)}</p>${achados?.length?`<p class="mute" style="margin-top:12px">Toque nos que você costuma usar.</p><ul>${achados.map((a,k)=>`<li><button class="near" data-a="usa" data-id="${k}" aria-pressed="${!!jaTem(a)}"><span><b>${esc(a.n)}</b><span class="mute">${esc([KM(a.km),a.rua].filter(Boolean).join(', '))}</span></span><span class="box">${ic('ok')}</span></button></li>`).join('')}</ul><p class="mute sm" style="margin-top:8px">Mapa: © colaboradores do OpenStreetMap</p>`:''}<p class="mute sm" style="margin-top:12px">O local aproximado vai ao OpenStreetMap só para achar os mercados. O Chuchu não guarda onde você está.</p></div>`;
const qLoc=()=>`<h2 class="q">Quais mercados ficam perto de você?</h2>${qPerto()}<div style="margin-top:14px">${sw('promo','Aproveitar promoções','Usa os preços de oferta que você anotar')}${sw('rep','Repor o que acabou','O que foi consumido volta sozinho para a lista')}</div>`;
async function procura(f){
 if(buscando)return;buscando=1;aviso='';achados=null;pinta();
 try{const c=await f();if(!c)aviso='Não achei esse bairro. Escreva também a cidade.';else{achados=await lugar.perto(c);if(!achados.length)aviso='Não achei mercados por aqui. Você pode adicionar pelo nome.'}}
 catch(e){aviso=e?.code==1?'A localização está bloqueada neste aparelho. Escreva o bairro.':e?.code?'Não consegui achar sua localização. Escreva o bairro.':'A busca não respondeu. Tente de novo ou adicione pelo nome.'}
 buscando=0;pinta()}
const pinta=()=>{const e=$('perto');if(e)e.outerHTML=qPerto()};
const nId=()=>'m'+(Math.max(0,...Object.keys(S.ms).map(k=>+k.slice(1)||0))+1);
const mercado=(n,rua='',km=null)=>{const id=nId();S.ms[id]={id,n,rua,km,go:null,ent:0,taxa:0,min:0,livre:0,mais:0};for(const c of['casa','venda'])S.L[c].mk??=id;return id};
function onb(){
 const n=S.step,N=['Seu dinheiro','Sua comida','Seu mercado'];
 $('top').innerHTML=`<div class="row sp" style="min-height:44px">${LOGO}${n>1?`<button class="pill" data-a="prev">Voltar</button>`:''}</div><div class="bag steps" role="img" aria-label="Etapa ${n} de 3: ${N[n-1]}">${N.map((t,i)=>`<div class="${i<n?'on':''}">${t}</div>`).join('')}</div>`;
 $('main').innerHTML=[qBud,qDiet,qLoc][n-1]();
 $('foot').className='foot';$('foot').innerHTML=`<button class="go" data-a="next">${n<3?'Continuar':'Montar minha lista'}</button>`}
function vLista(){
 const x=X(),l=left(),w=swaps()[0],T=tot(),e=custo(),m=S.ms[x.mk];
 $('top').innerHTML=`<div class="row sp">${LOGO}<button class="pill" data-a="mk">${m?esc(m.n):'Mercado'}</button></div>${seg()}<div class="hl"><div><h1 class="big">${SB(l)}</h1><p class="sub">${l>=bud()*.05?'Rendeu pra chuchu!<br>':''}${R0(T)} na lista${e?`, ${R0(e)} de ${como(x.como)}`:''}${x.sp?`, ${R0(x.sp)} já gastos`:''}, de ${R0(bud())} no mês</p></div>${FACE(l>=0)}</div><div class="bag">${bag()}</div>`;
 const tip=l<0?`<div class="tip"><p>Posso trocar e reduzir itens até dar.</p><button data-a="fit">Ajustar a lista</button></div>`:w?`<div class="tip"><p>Trocar ${P(w.i.id).n.toLowerCase()} por ${P(w.a).n.toLowerCase()} economiza <b>${R0(w.s)}</b>.</p><button data-a="swap" data-id="${w.i.id}">Trocar</button></div>`:'';
 const ms=(x.ms||[]).filter(id=>P(id)&&!x.it.some(i=>i.id==id||i.id==P(id).alt)).map(id=>P(id).n.toLowerCase());
 const low=x.cut?`<div class="vd" style="margin-top:0"><b>Esse valor não cobre todo o básico do mês.</b><br>${ms.length?`Ficou de fora: ${ms.slice(0,4).join(', ')}${ms.length>4?` e mais ${ms.length-4}`:''}.`:'Alguns itens entraram em quantidade menor.'}</div>`:'';
 $('main').innerHTML=low+tip+`<div class="row"><button class="go" data-a="add">${ic('plus')}Adicionar item</button><button class="ic pill" style="width:54px;min-height:54px;padding:0" data-a="copy" aria-label="Copiar lista para enviar">${ic('copy')}</button></div>`+(x.it.length?group(x.it).map(([c,L])=>`<h2 class="cat" id="c-${c}">${SECAO[c][0]}<span>${R0(L.reduce((a,i)=>a+pi(i)*i.q,0))}</span></h2><ul>${L.map(i=>{const p=P(i.id);return `<li class="it"><div class="n"><b>${esc(p.n)}</b><span class="mute sm">${esc(p.u)}, ${val(i)}</span> ${preco(i.id).pro?'<span class="tagp">Oferta</span>':''}${i.back?'<span class="tagp">Acabou, voltou</span>':''}</div><div class="st"><button data-a="dec" data-id="${i.id}" aria-label="${i.q>1?'Diminuir':'Tirar'} ${esc(p.n)}">−</button><output aria-label="Quantidade">${esc(i.q)}</output><button data-a="inc" data-id="${i.id}" aria-label="Aumentar ${esc(p.n)}">+</button></div></li>`}).join('')}</ul>`).join('')+(x.it.some(i=>preco(i.id).de=='estimativa')?'<p class="mute sm" style="margin-top:18px">“Cerca de” é uma estimativa. Em No mercado, toque no preço para anotar o valor real. O Chuchu lembra na próxima.</p>':''):`<div class="empty"><h2>Sua lista está vazia</h2><p class="mute">Monte outra com as suas respostas ou coloque um item por vez.</p><button class="pill" data-a="rebuild">Montar lista de novo</button></div>`)}
function vMerc(){
 const x=X(),ok=x.it.filter(i=>i.ok),sub=ok.reduce((a,i)=>a+pi(i)*i.q,0),e=custo(x,sub),t=sub+e,free=bud()-x.sp-t,m=S.ms[x.mk];
 $('top').innerHTML=`${seg()}<h1 class="big">${R(t)}</h1><p class="sub">${ok.length} de ${x.it.length} no carrinho${e?`, com ${R(e)} de ${como(x.como)}`:''}. ${free<0?`Passou ${R0(free)}`:`Ainda pode gastar ${R0(free)}`}</p><div class="bar"><i style="width:${Math.min(100,(t+x.sp)/bud()*100)}%"></i></div>`;
 $('main').innerHTML=x.it.length?`<p class="mute">${m?`Comprando em <b>${esc(m.n)}</b>. `:''}Toque no preço para corrigir pelo da prateleira.</p>`+group(x.it).map(([c,L])=>`<h2 class="cat">${SECAO[c][0]}</h2><ul>${[...L].sort((a,b)=>(a.ok||0)-(b.ok||0)).map(i=>{const p=P(i.id);return `<li class="ck ${i.ok?'done':''}"><button role="checkbox" aria-checked="${!!i.ok}" data-a="ck" data-id="${i.id}"><span class="box">${ic('ok')}</span><span><b>${esc(p.n)}</b><span class="mute">${esc(i.q)} × ${esc(p.u)}</span></span></button><button class="link" style="min-width:44px" data-a="pr" data-id="${i.id}" aria-label="Mudar preço de ${esc(p.n)}, ${val(i)}">${R(pi(i))}</button></li>`}).join('')}</ul>`).join('')+`<div style="margin-top:24px"><button class="go" data-a="close">Fechar compra</button></div>`:`<div class="empty"><h2>Nada para comprar agora</h2><p class="mute">Quando algo acabar em casa, aparece aqui.</p><button class="pill" data-a="tab" data-id="lista">Ver a lista</button></div>`}
function vCasa(){
 const L=S.pan.filter(x=>x.ctx=='casa'||S.biz).sort((a,b)=>daysLeft(a)-daysLeft(b)),n=L.filter(x=>x.r).length;
 $('top').innerHTML=`<h1 class="big" style="margin-top:4px">${L.length?n?`${n} ${n>1?'itens acabaram':'item acabou'}`:'Tudo certo em casa':'O que tem em casa'}</h1><p class="sub">${S.rep?'O que acaba volta sozinho para a lista.':'A reposição está desligada. Toque em Acabou para repor.'}</p>`;
 $('main').innerHTML=L.length?`<ul>${L.map(x=>{const p=P(x.id),d=daysLeft(x),k=S.pan.indexOf(x);return `<li style="padding:14px 0;border-bottom:1px solid var(--line)"><div class="row sp"><b style="font-size:17px;font-weight:600">${esc(p.n)}${x.ctx=='venda'?' <span class="mute sm">(para vender)</span>':''}</b><span class="mute">${x.r?'Na lista':d<=0?'Deve ter acabado':d==1?'Acaba amanhã':`Dura uns ${d} dias`}</span></div><div class="lvl"><i style="width:${x.r?0:Math.max(4,Math.min(100,d/x.d*100))}%"></i></div>${x.r||d<=7?`<div class="acts">${x.r?'':`<button class="pill" data-a="gone" data-id="${k}">Acabou</button>`}<button class="pill" data-a="still" data-id="${k}">Ainda tem</button></div>`:`<button class="link sm" data-a="gone" data-id="${k}">Já acabou</button>`}</li>`}).join('')}</ul>`:`<div class="empty"><h2>Feche a primeira compra</h2><p class="mute">Em No mercado, marque o que pegou e toque em Fechar compra. O Chuchu calcula quanto cada item dura e avisa antes de faltar.</p><button class="go" data-a="tab" data-id="mercado">Ir para No mercado</button></div>`}
function vAj(){
 const ios=/iphone|ipad/i.test(navigator.userAgent),solo=matchMedia('(display-mode:standalone)').matches||navigator.standalone;
 $('top').innerHTML=`<h1 class="big" style="margin-top:4px">Ajustes</h1><p class="sub">Mudou alguma resposta? Monte a lista de novo.</p>`;
 $('main').innerHTML=`<button class="go" data-a="mk">Mercados e entrega</button>`+qBud()+qDiet()+`<div style="margin-top:14px">${sw('promo','Aproveitar promoções','Usa os preços de oferta que você anotar')}${sw('rep','Repor o que acabou','O que foi consumido volta sozinho para a lista')}</div><div class="stack" style="margin-top:24px"><button class="go" data-a="rebuild">Montar lista de novo</button></div>${solo?'':instalar?`<h2 class="q">Chuchu na tela inicial</h2><button class="pill" style="width:100%" data-a="inst">Instalar no celular</button>`:ios?'<h2 class="q">Chuchu na tela inicial</h2><p class="mute">No Safari, toque em Compartilhar e depois em Adicionar à Tela de Início.</p>':''}<h2 class="q">Seus dados</h2><p class="mute">Tudo fica só neste aparelho. Para trocar de celular, guarde uma cópia aqui e abra no outro.</p><div class="stack"><button class="pill" data-a="guarda">Guardar uma cópia</button><button class="pill" data-a="abre">Abrir uma cópia</button><input type="file" id="arq" accept="application/json,.json" hidden><button class="pill" data-a="reset">Apagar tudo e recomeçar</button></div>`}
const TAB={lista:['Lista','list',vLista],mercado:['No mercado','cart',vMerc],casa:['Em casa','home',vCasa],ajustes:['Ajustes','set',vAj]};
function draw(top){
 const a=document.activeElement,k=a?.dataset?.a&&!a.closest('dialog')?`[data-a="${a.dataset.a}"]${a.dataset.id?`[data-id="${a.dataset.id}"]`:''}`:0;
 if(S.step<4)onb();else{TAB[S.tab][2]();$('foot').className='';$('foot').innerHTML=`<nav aria-label="Principal">${Object.entries(TAB).map(([t,[n,i]])=>`<button data-a="tab" data-id="${t}" ${S.tab==t?'aria-current="page"':''}>${ic(i)}${n}</button>`).join('')}</nav>`}
 if(top){$('main').scrollTop=0;$('top').classList.remove('mini')}if(k)($('app').querySelector(k)||$('main')).focus({preventScroll:true});save()}
$('main').addEventListener('scroll',()=>{const y=$('main').scrollTop,t=$('top').classList;if(y>90)t.add('mini');else if(y<4)t.remove('mini')},{passive:true});
const D=$('dlg');
const head=(t)=>`<div class="row sp"><h2 id="dt">${t}</h2><button class="ic" data-a="x" aria-label="Fechar">${ic('x')}</button></div>`;
const open=h=>{D.innerHTML=`<div class="sh">${h}</div>`;if(!D.open)D.showModal()};
function results(){
 const l=left(),z=norm(q),A=Object.values(PRODUTOS).concat(Object.values(S.cus)).filter(p=>S.ctx=='venda'?p.t?.some(t=>t[0]=='@')||p.own:!p.t?.some(t=>t[0]=='@'));
 const M=z?A.filter(p=>norm(p.n).includes(z)).sort((a,b)=>norm(b.n).startsWith(z)-norm(a.n).startsWith(z)).slice(0,7):A.filter(p=>!X().it.some(i=>i.id==p.id)&&p.pr!=9).sort((a,b)=>b.pr-a.pr).slice(0,6);
 $('rs').innerHTML=M.map(p=>{const r=l-preco(p.id).p;return `<button class="res" data-a="put" data-id="${p.id}"><span><b>${esc(p.n)}</b><span class="mute">${esc(p.u)}, ${R(preco(p.id).p)}${find(p.id)?`. Na lista: ${find(p.id).q}`:''}</span></span>${r>=0?`<span class="tagp" style="font-size:15px;padding:4px 9px;background:var(--top)">Dá</span>`:`<span class="mute">Passa ${R0(Math.max(1,-r))}</span>`}</button>`}).join('')+(z&&!M.some(p=>norm(p.n)==z)?`<div style="padding-top:16px"><b>Não achou? Coloque “${esc(q.trim())}”</b><div class="row" style="margin-top:8px"><input class="field" id="cp" inputmode="decimal" placeholder="Preço, ex.: 12,90" aria-label="Preço do item"><button class="go" style="width:auto" data-a="own">Colocar</button></div><p id="er" role="alert" class="sm" style="color:var(--act);margin-top:6px"></p></div>`:'')}
const vd=()=>{const l=left();return `<div class="vd ${l>=0?'ok':''}" id="vd"><strong>${SB(l)}</strong>${l<0?'Tire algo ou toque em Ajustar a lista.':'Escolha e veja na hora se ainda dá.'}</div>`};

function mkts(){
 const x=X(),O=opcoes(),ms=[...new Set(O.map(o=>o.m))],n=x.it.length,bom=O.filter(o=>!o.falta),melhor=bom.length>1&&!bom.some(o=>o.como=='ir'&&o.m.go==null)&&bom[1].t-bom[0].t>=1?bom[0]:null,sabe=O.some(o=>o.anot);
 open(head(ms.length?'Onde compensa comprar':'Seus mercados')+(ms.length?`<p class="mute">${sabe?'Compare com atenção: quanto mais preços anotados, mais certa a conta.':'Ainda não há preços anotados. Por enquanto, só transporte e entrega mudam a conta.'}</p>${ms.map(m=>`<div class="mh"><h3>${esc(m.n)}${m.km!=null?` <span class="mute sm">${KM(m.km)}</span>`:''}</h3><button class="link" data-a="edita" data-id="${m.id}" aria-label="Editar ${esc(m.n)}">Editar</button></div><p class="mute sm">${n?`${O.find(o=>o.m==m).anot} de ${n} preços anotados aqui`:''}</p><div role="radiogroup" aria-label="${esc(m.n)}">${O.filter(o=>o.m==m).map(o=>`<button class="mk" aria-checked="${x.mk==m.id&&x.como==o.como}" role="radio" data-a="pick" data-id="${m.id}:${o.como}" ${o.falta?'disabled':''}><span class="row sp"><b>${o.como=='ent'?'Receber em casa':'Ir até lá'}</b><b>${R0(o.t)}</b></span><span class="mute sm">${o.falta?`Faltam ${R0(o.falta)} para o pedido mínimo`:o.e?`${R0(o.sub)} em produtos e ${R0(o.e)} de ${como(o.como)}`:o.como=='ent'?'Entrega grátis neste valor':o.m.go==null?'Falta informar o transporte. Toque em Editar.':'Sem gasto de transporte'}</span>${o==melhor?' <span class="tagp">Mais em conta</span>':''}</button>`).join('')}</div>`).join('')}`:'<p class="mute">Adicione os mercados que você usa para comparar preço, transporte e entrega.</p>')+`<div class="stack"><button class="go" data-a="busca">Buscar mercados por perto</button><button class="pill" data-a="edita" data-id="">Adicionar pelo nome</button></div>`)}
function fMerc(id){
 const m=S.ms[id]||{n:'',go:0,ent:0,taxa:'',min:'',livre:'',mais:0},c=(k,t,v)=>`<div><label class="lab" for="f-${k}">${t}</label><input class="field" id="f-${k}" inputmode="decimal" autocomplete="off" maxlength="7" placeholder="0" value="${v?String(v).replace('.',','):''}"></div>`;
 open(head(id?'Editar mercado':'Novo mercado')+`<form id="fm" data-id="${id||''}"><label class="lab" for="f-n">Nome</label><input class="field" id="f-n" maxlength="40" autocomplete="off" value="${esc(m.n)}">${c('go','Quanto gasta para ir e voltar (R$)',m.go)}<label class="sw" style="margin-top:8px;cursor:pointer"><span><b>Este mercado entrega</b><span class="mute">Inclui site e aplicativos de entrega</span></span><input type="checkbox" id="f-ent" style="width:26px;height:26px;accent-color:var(--act)" ${m.ent?'checked':''}></label><div id="ent" ${m.ent?'':'hidden'}><div class="two">${c('taxa','Taxa de entrega (R$)',m.taxa)}${c('min','Pedido mínimo (R$)',m.min)}${c('livre','Grátis acima de (R$)',m.livre)}${c('mais','Preços mais altos (%)',m.mais)}</div><p class="mute sm" style="margin-top:10px">Veja a taxa no site ou app do mercado. Alguns cobram mais caro pelos produtos na entrega.</p></div><p class="err" id="er" role="alert"></p><button class="go" style="margin-top:10px">Salvar mercado</button></form>${id?`<button class="pill" style="width:100%;margin-top:10px" data-a="tira" data-id="${id}">Tirar da minha lista</button>`:''}`)}
const copy=()=>{const t=`Lista de mercado (${R0(tot())})\n`+group(X().it).map(([c,L])=>`\n${SECAO[c][0]}\n`+L.map(i=>`- ${i.q} × ${P(i.id).n} (${P(i.id).u})`).join('\n')).join('\n');
 const no=()=>{open(head('Copie sua lista')+`<textarea class="field" readonly aria-label="Lista em texto" style="height:46dvh;padding:12px;margin-top:12px;font:inherit;color:inherit">${esc(t)}</textarea>`);D.querySelector('textarea').select()};
 try{navigator.clipboard.writeText(t).then(()=>say('Lista copiada. Cole no WhatsApp.'),no)}catch{no()}};
const baixo=()=>S.b>=50&&(!S.biz||S.bb>=50);
const A={
 next(){if(S.step==1&&!(S.b>=50)){say('Digite um valor a partir de R$ 50.');$('b').focus();return}
  if(S.step==2&&S.biz&&!(S.bb>=50)){say('Digite um valor a partir de R$ 50.');$('bb').focus();return}
  if(++S.step>3){S.tab='lista';S.ctx='casa';S.m0=day();build('casa');if(S.biz)build('venda')}draw(1);$('main').focus()},
 prev(){S.step--;draw(1)},
 bud(v){S.b=+v;draw()},ppl(v){S.ppl=Math.min(12,Math.max(1,S.ppl+ +v));draw()},bt(v){S.bt=v;draw()},
 diet(v){if(v=='tudo')S.diet=['tudo',...S.diet.filter(d=>d=='kid')];else{S.diet=S.diet.includes(v)?S.diet.filter(d=>d!=v):[...S.diet,v];const lim=['poucac','veg','vgn'];if(lim.includes(v))S.diet=S.diet.filter(d=>d==v||!lim.includes(d));if(v!='kid')S.diet=S.diet.filter(d=>d!='tudo');if(!S.diet.some(d=>d!='kid'))S.diet.unshift('tudo')}draw()},
 sw(k){S[k]=S[k]?0:1;if(k=='biz'&&!S.biz)S.ctx='casa';if(S.step>3){if(k=='biz'&&S.biz&&!S.L.venda.it.length)build('venda');if(k=='rep')tick()}draw()},
 tab(t){S.tab=t;if(D.open)D.close();draw(1)},ctx(c){S.ctx=c;draw(1)},
 jump(c){$('c-'+c)?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},
 inc(id){find(id).q++;draw()},
 dec(id){const i=find(id);if(i.q>1){i.q--;draw()}else act(()=>X().it.splice(X().it.indexOf(i),1),`${P(id).n} saiu da lista.`)},
 swap(id){const w=swaps().find(w=>w.i.id==id);if(w)act(()=>{w.i.id=w.a},`Trocado. Economia de ${R0(w.s)}.`)},
 fit(){act(fit,'Pronto, agora dá.');if(left()<0)say('O que já foi gasto passou do valor do mês.',1)},
 undo(){if(U)troca(JSON.parse(U));U=null;$('toast').innerHTML='';draw()},
 add(){q='';open(head('Será que dá?')+vd()+`<input class="field" id="sq" type="search" autocomplete="off" placeholder="Busque: chocolate, café, queijo" aria-label="Buscar item"><div id="rs"></div>`);results();$('sq').focus()},
 put(id){put(S.ctx,id);draw();$('vd').outerHTML=vd();results();say(`${P(id).n} entrou na lista.`)},
 own(){const v=num($('cp').value);if(!v){$('er').textContent='Digite o preço para saber se dá.';$('cp').focus();return}const id='own'+Date.now();S.cus[id]={id,n:q.trim().slice(0,40),u:'1 un',p:v,c:'o',d:20,own:1,t:[]};q='';$('sq').value='';A.put(id)},
 mk:mkts,copy,x(){D.close()},edita:fMerc,
 pick(v){const[id,c]=v.split(':');X().mk=id;X().como=c;D.close();draw();say(`${c=='ent'?'Entrega de':'Compra em'} ${S.ms[id].n}.`)},
 busca(){achados=null;aviso='';open(head('Mercados por perto')+`<div style="margin-top:14px">${qPerto()}</div><button class="pill" style="width:100%;margin-top:16px" data-a="mk">Comparar meus mercados</button>`)},
 aqui(){procura(lugar.aqui)},
 bairro(){const v=$('loc').value.trim();if(v.length<3){aviso='Escreva o bairro e a cidade.';pinta();$('loc').focus();return}procura(()=>lugar.bairro(v))},
 usa(k){const a=achados[k],m=jaTem(a);if(m)A.fora(m.id);else mercado(a.n,a.rua,a.km);pinta();draw();document.querySelector(`#perto [data-a=usa][data-id="${k}"]`)?.focus()},
 fora(id){delete S.ms[id];delete S.pm[id];for(const c of['casa','venda']){const L=S.L[c];if(L.mk==id){L.mk=Object.keys(S.ms)[0]||null;L.como='ir'}}},
 tira(id){const n=S.ms[id].n;D.close();act(()=>A.fora(id),`${n} saiu dos seus mercados.`)},
 ck(id){const i=find(id);i.ok=i.ok?0:1;draw()},
 pr(id){const i=find(id),e=preco(id);open(head(esc(P(id).n))+`<p class="mute">Quanto está custando na prateleira?</p><form id="fp" data-id="${id}">${money('np','','Preço na prateleira')}<label class="sw" style="cursor:pointer"><span><b>Está em promoção</b><span class="mute">Vale por 7 dias e depois volta ao preço normal</span></span><input type="checkbox" id="pro" style="width:26px;height:26px;accent-color:var(--act)" ${e.pro?'checked':''}></label><p class="err" id="er" role="alert"></p><button class="go" style="margin-top:10px">Salvar preço</button></form>`);const t=$('np');t.inputMode='decimal';t.maxLength=8;t.value=pi(i).toFixed(2).replace('.',',');t.focus();t.select()},
 close(){if(!X().it.some(i=>i.ok)){say('Marque o que você já pegou.');return}
  U=JSON.stringify(S);const c=X().como,r=fecha(),l=bud()-X().sp;S.tab='casa';draw(1);
  open(head('Compra fechada')+`<div class="vd ${l>=0?'ok':''}"><strong>${R(r.t)}</strong>${l>=0?`Rendeu! ${SB(l)} para o mês.`:`Passou ${R0(l)} do valor do mês.`}</div>${r.e?`<p>Inclui ${R(r.e)} de ${como(c)}.</p>`:''}${r.resta?`<p>${r.resta} ${r.resta>1?'itens continuam':'item continua'} na lista.</p>`:''}<button class="go" style="margin-top:18px" data-a="x">Ver o que tem em casa</button><button class="pill" style="width:100%;margin-top:10px" data-a="undoc">Desfazer</button>`)},
 undoc(){D.close();A.undo()},
 gone(k){const x=S.pan[k];act(()=>acabou(x),`${P(x.id).n} voltou para a lista.`)},
 still(k){const x=S.pan[k];act(()=>aindaTem(x),'Anotado. Pergunto de novo em alguns dias.')},
 rebuild(){if(!baixo()){say('Digite um valor a partir de R$ 50.');return}act(()=>{build('casa');if(S.biz)build('venda');S.tab='lista'},'Lista nova pronta.');$('main').scrollTop=0},
 async inst(){const e=instalar;instalar=null;await e.prompt();draw()},
 guarda(){const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.href=u;a.download='chuchu-copia.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),5e3);say('Cópia guardada nos seus arquivos.')},
 abre(){$('arq').click()},
 reset(){open(head('Apagar tudo?')+`<p class="mute">A lista, as compras e as respostas serão apagadas deste aparelho.</p><button class="go" style="margin-top:18px" data-a="wipe">Apagar e recomeçar</button><button class="pill" style="width:100%;margin-top:10px" data-a="x">Manter</button>`)},
 wipe(){D.close();troca(novo());U=null;achados=null;draw(1)}
};
document.addEventListener('click',e=>{if(e.target==D)return D.close();const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a](b.dataset.id)});
document.addEventListener('input',e=>{const t=e.target;if(t.id=='b'||t.id=='bb'){t.value=t.value.replace(/\D/g,'');S[t.id]=+t.value;if(t.id=='b'){$('pp').textContent=pp();document.querySelectorAll('[data-a=bud]').forEach(c=>c.setAttribute('aria-pressed',c.dataset.id==S.b))}save()}if(t.id=='loc'){S.loc=t.value;save()}if(t.id=='sq'){q=t.value;results()}});
document.addEventListener('change',async e=>{const t=e.target;if(t.id=='f-ent')$('ent').hidden=!t.checked;
 if(t.id=='arq'&&t.files[0]){let o;try{o=JSON.parse(await t.files[0].text())}catch{}t.value='';if(!valido(o)){say('Esse arquivo não é uma cópia do Chuchu.');return}act(()=>{troca({...novo(),...o});tick()},'Cópia aberta.')}});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,v=k=>num($('f-'+k).value);
 if(f.id=='fp'){const p=num($('np').value);if(!p){$('er').textContent='Digite o preço.';$('np').focus();return}anota(f.dataset.id,p,$('pro').checked);D.close();draw();say('Preço anotado.')}
 if(f.id=='fm'){const n=$('f-n').value.trim();if(!n){$('er').textContent='Escreva o nome do mercado.';$('f-n').focus();return}
  const id=f.dataset.id||mercado(n),m=S.ms[id],ent=$('f-ent').checked?1:0;Object.assign(m,{n,go:v('go'),ent,taxa:v('taxa'),min:v('min'),livre:v('livre'),mais:Math.min(100,v('mais'))});
  if(!ent)for(const c of['casa','venda'])if(S.L[c].mk==id)S.L[c].como='ir';draw();mkts()}});
document.addEventListener('keydown',e=>{if(e.key!='Enter')return;if(e.target.id=='loc')A.bairro();else if(S.step<4&&/^(b|bb)$/.test(e.target.id))A.next()});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instalar=e;if(S.step>3&&S.tab=='ajustes')draw()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.step>3&&!D.open){const b=tick();if(b.length){draw();say(`${b.slice(0,2).join(' e ')}${b.length>2?` e mais ${b.length-2}`:''} ${b.length>1?'voltaram':'voltou'} para a lista.`)}}});
try{const o=JSON.parse(localStorage.getItem(KEY));if(valido(o))troca({...novo(),...o})}catch{}
$('lado').innerHTML=LOGO;tick();draw();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
