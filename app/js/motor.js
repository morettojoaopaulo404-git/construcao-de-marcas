// Regras do Chuchu: montar a lista, caber no valor, preços por mercado, entrega e reposição.
import {PRODUTOS as C,SECAO,CONGELA} from './catalogo.js';
import {RECEITAS} from './receitas.js';
export const KEY='chuchu-v1';
const lista=()=>({it:[],sp:0,mk:null,como:'ir'});
export const novo=()=>({v:1,step:1,tab:'lista',ctx:'casa',b:900,ppl:3,diet:['tudo'],biz:0,bt:'mar',bb:1000,loc:'',promo:1,rep:1,m0:null,L:{casa:lista(),venda:lista()},pan:[],cus:{},k:{},hide:[],ms:{},pm:{},hist:[],rec:[],vz:{},fila:[],com:0,eu:''});
export let S=novo();
export const troca=x=>{S=x};
export const valido=x=>!!(x&&x.v===1&&x.L?.casa?.it&&x.L?.venda?.it&&Array.isArray(x.pan)&&Array.isArray(x.diet)&&Array.isArray(x.hist||[])&&Array.isArray(x.rec||[])&&x.ms&&x.pm&&x.cus&&[...x.L.casa.it,...x.L.venda.it,...x.pan].every(i=>C[i.id]||x.cus[i.id])&&Object.values(x.cus).every(p=>SECAO[p.c]));
export const day=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
export const P=id=>C[id]||S.cus[id];
export const X=()=>S.L[S.ctx];
export const bud=(c=S.ctx)=>c=='casa'?S.b:S.bb;

// Preços: o que a pessoa anotou neste mercado, depois o que outras famílias viram nele, depois o último anotado em qualquer mercado, depois a estimativa.
// Anotação com mais de 30 dias perde para o preço mais novo das famílias.
export const OFERTA_DIAS=7,GERAL='_';
const vale=e=>e&&(!e.pro||(S.promo&&day()-e.at<OFERTA_DIAS));
export const visto=(id,mk)=>{const e=S.vz?.[S.ms[mk]?.g]?.[id],b=P(id)?.p;return e&&b&&day()-e.at<=30&&e.p>b/4&&e.p<b*4?e:null};
export function preco(id,mk=X().mk){
 const aqui=S.pm[mk||GERAL]?.[id],f=visto(id,mk);
 if(f&&!(aqui&&(day()-aqui.at<=30||aqui.at>=f.at)))return{p:f.p,de:'familias',n:f.n,at:f.at};
 if(aqui){if(vale(aqui))return{p:aqui.p,pro:aqui.pro,de:'aqui'};if(aqui.base)return{p:aqui.base,de:'aqui'}}
 let u;for(const m in S.pm){const e=S.pm[m][id];if(!e)continue;const c=vale(e)&&!e.pro?e.p:e.base;if(c&&(!u||e.at>u.at))u={p:c,at:e.at}}
 return u?{p:u.p,de:'outro'}:{p:P(id).p,de:'estimativa'}}
export const pi=i=>preco(i.id).p;
export function anota(id,p,pro,mk=X().mk){
 const m=S.pm[mk||GERAL]??={},a=m[id];
 m[id]=pro?{p,pro:1,at:day(),base:a?(a.pro?a.base:a.p):undefined}:{p,at:day()}}

export const tot=(x=X(),mk=x.mk)=>x.it.reduce((a,i)=>a+preco(i.id,mk).p*i.q,0);
// Custo de ir até o mercado ou de receber em casa, para um valor de produtos.
export function extra(m,como,sub){
 if(!m||sub<=0)return 0;
 if(como!='ent')return m.go||0;
 return (m.livre&&sub>=m.livre?0:m.taxa||0)+sub*(m.mais||0)/100}
export const custo=(x=X(),sub=tot(x))=>extra(S.ms[x.mk],x.como,sub);
export const left=()=>bud()-X().sp-tot()-custo();
export function opcoes(x=X()){
 const r=[];
 for(const m of Object.values(S.ms)){
  const sub=tot(x,m.id),anot=x.it.filter(i=>/aqui|familias/.test(preco(i.id,m.id).de)).length;
  for(const como of m.ent?['ir','ent']:['ir']){const e=extra(m,como,sub),falta=como=='ent'&&m.min>sub?m.min-sub:0;r.push({m,como,sub,e,t:sub+e,falta,anot})}}
 return r.sort((a,b)=>!!a.falta-!!b.falta||a.t-b.t)}

export function need(p,ctx){
 if(ctx=='venda')return p.t.includes('@'+S.bt)?Math.max(1,Math.round(p.q*S.bb/1000)):0;
 if(p.t.some(t=>t[0]=='@'))return 0;
 const D=S.diet,h=d=>D.includes(d),t=x=>p.t.includes(x),vg=h('vgn'),ve=h('veg')||vg;let k=1;
 if(ve&&t('car')||vg&&(t('lac')||t('ovo')||t('ani'))||h('lac')&&t('lac')||h('glu')&&t('glu')||h('acu')&&t('acu'))return 0;
 if(t('+veg')&&!ve||t('+vgn')&&!vg||t('+lac')&&!h('lac')||t('+glu')&&!h('glu')||t('+kid')&&!h('kid'))return 0;
 if(h('poucac')&&t('car'))k=.5;
 if(h('pro')&&(t('car')||t('ovo')))k*=1.4;
 if(ve&&t('ovo'))k*=1.5;
 if(h('kid')&&/^(leite|banana|iogurte)/.test(p.id))k*=1.4;
 return Math.max(1,Math.round(p.q*S.ppl*k))}
export function build(ctx){
 const x=S.L[ctx],m0=S.ms[x.mk],B0=bud(ctx)-x.sp,mais=x.como=='ent'&&m0?.mais||0;
 const B=(B0-(m0?(x.como=='ent'?m0.taxa:m0.go)||0:0))/(1+mais/100),tight=ctx=='casa'&&B/S.ppl<260,u=[];
 for(const p of Object.values(C)){
  if(p.pr==9||S.pan.some(y=>y.ctx==ctx&&!y.r&&(y.id==p.id||y.id==p.alt)))continue;
  const n=need(p,ctx),id=tight&&p.alt?p.alt:p.id;for(let k=0;k<n;k++)u.push([p.pr+k/n,id])}
 u.sort((a,b)=>a[0]-b[0]);const m={},ms=new Set;let s=0;
 for(const[r,id]of u){const v=preco(id,x.mk).p;if(s+v<=B*.94){s+=v;m[id]=(m[id]||0)+1}else if(r<2)ms.add(id)}
 x.it=Object.entries(m).map(([id,q])=>({id,q}));x.ms=[...ms].filter(id=>!m[id]);x.cut=ms.size>0}
export const find=id=>X().it.find(i=>i.id==id);
export const put=(ctx,id,n=1,back)=>{const L=S.L[ctx].it,i=L.find(i=>i.id==id);i?i.q+=n:L.push(back?{id,q:n,back:1}:{id,q:n})};
export const swaps=()=>X().it.filter(i=>{const a=P(i.id).alt;return a&&!i.ok&&!X().it.some(j=>j.id==a)}).map(i=>({i,a:P(i.id).alt,s:(pi(i)-preco(P(i.id).alt).p)*i.q})).filter(x=>x.s>2).sort((a,b)=>b.s-a.s);
export function fit(){
 for(const w of swaps()){if(left()>=0)break;w.i.id=w.a}
 const r=i=>{const p=P(i.id).pr||3;return p==9?1:p};
 while(left()<0){const c=X().it.filter(i=>!i.ok).sort((a,b)=>r(b)-r(a)||b.q-a.q||pi(b)-pi(a))[0];if(!c)break;if(--c.q<1)X().it.splice(X().it.indexOf(c),1)}}

// Compra em partes: qt é o que vai para o carrinho agora; o resto continua na lista.
export const qt=i=>i.ok?Math.min(i.lv??i.q,i.q):i.q;
const mes=x=>P(x.id).own?x.q:need(P(x.id),x.ctx)||x.q;
const carne=id=>'c'==P(id).c&&CONGELA.includes(id);
// Perecível não vale a pena comprar para o mês inteiro. Carne vai para o congelador, então pode.
export const porVez=(id,ctx=S.ctx)=>{const p=P(id);return p.v&&!carne(id)?Math.max(1,Math.round(mes({id,ctx,q:1})*p.v/30)):Infinity};
export const leva=i=>Math.min(i.q,porVez(i.id));
export const marca=i=>{if(i.ok){i.ok=0;delete i.lv}else{i.ok=1;i.lv=leva(i)}};

// Em casa. at = dia da compra, d = dias até acabar, f = parte que resta, fr = dias que essa parte dura, g = congelado, lim = quem manda é a validade.
export const daysLeft=x=>x.at+x.d-day();
export const resta=x=>x.r?0:Math.max(0,Math.min(1,daysLeft(x)/(x.fr||x.d)))*(x.f??1);
export const podeCongelar=x=>CONGELA.includes(x.id);
function dura(x,dias,f=1){
 const e=day()-x.at,v=P(x.id).v,l=v&&!x.g?v-e:Infinity;
 x.f=f;x.lim=l<dias?1:0;x.fr=Math.max(1,Math.round(Math.min(dias,l)));x.d=e+x.fr;return x}
const plano=(x,q)=>Math.min(60,Math.max(2,30*q/mes(x)*(S.k[x.id]||1)));
// A pessoa conta quanto ainda tem. Quanto mais tempo passou, mais vale o ritmo dela e menos a estimativa.
export function sobrou(x,f){
 if(f<=0)return acabou(x);
 devolve(x);x.r=0;
 const e=day()-x.at,D=x.D||x.d;let dias=D*f;
 if(f<1&&e>0){const w=Math.min(1,e/7),real=e*f/(1-f);dias=real*w+dias*(1-w);S.k[x.id]=Math.min(2,Math.max(.4,(S.k[x.id]||1)*(1+w*((e/(1-f))/D-1))));x.D=Math.max(1,D*(1+w*((e/(1-f))/D-1)))}
 dura(x,Math.max(1,Math.min(60,dias)),f)}
export function congela(x,sim=1){const f=resta(x)||x.f||1;x.g=sim?1:0;dura(x,Math.max(1,(x.D||x.d)*f),f)}

// Reposição
const refill=x=>Math.min(porVez(x.id,x.ctx),Math.max(1,Math.round(mes(x)*Math.max(1,30-(day()-S.m0))/30)));
// Se o resto da compra ainda está na lista, não soma de novo.
const repoe=x=>{const i=S.L[x.ctx].it.find(i=>i.id==x.id);x.r=1;x.b=i?0:refill(x);if(i)i.back=1;else put(x.ctx,x.id,x.b,1);return 1};
const devolve=x=>{if(!x.r)return;const b=x.b??1e9,L=S.L[x.ctx].it,i=L.find(i=>i.id==x.id);if(b&&i&&(i.q-=b)<1)L.splice(L.indexOf(i),1);x.b=0};
export function tick(){
 if(S.step<4)return[];
 if(S.m0==null)S.m0=day();
 while(day()-S.m0>=30){S.m0+=30;S.L.casa.sp=S.L.venda.sp=0}
 // Compras feitas antes de o app conhecer a validade.
 for(const x of S.pan)if(x.D==null){x.D=x.d;if(carne(x.id))x.g=1;else if(!x.r&&P(x.id).v&&x.d>P(x.id).v){x.d=x.fr=P(x.id).v;x.lim=1}}
 const b=[];if(S.rep)for(const x of S.pan)if(!x.r&&daysLeft(x)<=0){if(x.ctx=='casa'||S.biz){if(repoe(x))b.push(P(x.id).n)}else x.r=1}
 return b}
export function acabou(x){
 if(x.r)return 1;
 const real=Math.max(1,day()-x.at);if(day()>x.at&&!x.lim)S.k[x.id]=Math.min(2,Math.max(.4,(S.k[x.id]||1)*real/(x.D||x.d)));
 return repoe(x)}
export function aindaTem(x){
 devolve(x);x.r=0;const e=day()-x.at;
 if(x.lim){x.d=Math.max(x.d,e)+1;x.fr=x.d-e;return}
 S.k[x.id]=Math.min(2,(S.k[x.id]||1)*1.15);x.d=Math.max(x.d,e)+5;x.fr=x.d-e;x.f=Math.max(.25,Math.min(1,x.fr/(x.D||x.d)))}
function guarda(ctx,id,q){
 const L=S.pan,a=L.find(y=>y.id==id&&y.ctx==ctx),tinha=a&&!a.r&&!P(id).v?resta(a)*a.q:0;S.pan=L.filter(y=>y!=a);
 const y={id,q:+(q+tinha).toFixed(2),ctx,at:day()};if(carne(id))y.g=1;y.D=plano(y,y.q);S.pan.push(dura(y,y.D))}

// Histórico: uma linha por compra, com o total por seção.
const marcaHist=o=>{const h={...(S.eu?{q:S.eu}:{}),id:'h'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),d:day(),ctx:S.ctx,...o};S.hist.push(h);const lim=day()-760;if(S.hist[0].d<lim)S.hist=S.hist.filter(x=>x.d>=lim);return h};
export function fecha(){
 const x=X(),ok=x.it.filter(i=>i.ok),sub=ok.reduce((a,i)=>a+pi(i)*qt(i),0),e=custo(x,sub),c={},m=S.ms[x.mk];let of=0,sem=0;
 for(const i of ok){
  const n=qt(i),v=preco(i.id),s=P(i.id).c,b=S.pm[x.mk||GERAL]?.[i.id];c[s]=+((c[s]||0)+v.p*n).toFixed(2);
  if(v.pro&&b?.base>v.p)of+=(b.base-v.p)*n;
  if(v.de!='aqui')sem++;else if(S.com&&m?.g&&!P(i.id).own&&day()-b.at<=1)S.fila.push({m:m.g,i:i.id,p:v.p,o:v.pro?1:0,d:day()});
  guarda(S.ctx,i.id,n);i.q-=n;i.ok=0;delete i.lv;delete i.back}
 S.fila=S.fila.slice(-200);
 x.sp+=sub+e;x.it=x.it.filter(i=>i.q>0);
 const h=marcaHist({m:m?.n||'',t:+(sub+e).toFixed(2),e:+e.toFixed(2),n:ok.length,c,...(of?{of:+of.toFixed(2)}:{})});
 return{sub,e,t:sub+e,resta:x.it.length,sem,h}}
// O caixa cobrou outro valor: corrige a compra e o gasto do mês.
export function noCaixa(id,v){const h=S.hist.find(h=>h.id==id);if(!h)return 0;const dif=v-h.t;h.t=v;S.L[h.ctx].sp=Math.max(0,S.L[h.ctx].sp+dif);return dif}
// Compra sem lista, como a da feira: só o total e, se quiser, o que veio.
export function gasto(m,v,ids=[]){
 const x=X();for(const id of ids){const i=find(id);if(!i)continue;const n=leva(i);guarda(S.ctx,id,n);i.q-=n;i.ok=0;delete i.lv;delete i.back}
 x.it=x.it.filter(i=>i.q>0);x.sp+=v;return marcaHist({m,t:v,e:0,n:ids.length,c:ids.length&&ids.every(i=>P(i).c=='h')?{h:v}:{$:v}})}
export function tiraHist(id){const h=S.hist.find(h=>h.id==id);if(!h)return;S.hist=S.hist.filter(y=>y!=h);if(h.d>=S.m0)S.L[h.ctx].sp=Math.max(0,S.L[h.ctx].sp-h.t)}

// Mês do calendário: ano × 12 + mês (0 = janeiro).
export const mesDe=d=>{const t=new Date(d*864e5);return t.getUTCFullYear()*12+t.getUTCMonth()};
const diaMes=d=>new Date(d*864e5).getUTCDate();
export function resumo(M,ate=31,ctx=S.ctx){
 const L=S.hist.filter(h=>h.ctx==ctx&&mesDe(h.d)==M&&diaMes(h.d)<=ate),r={t:0,e:0,of:0,n:L.length,m:{},c:{},q:{},L:[...L].reverse(),rec:S.rec.filter(x=>mesDe(x.d)==M&&diaMes(x.d)<=ate)};
 for(const h of L){r.t+=h.t;r.e+=h.e||0;r.of+=h.of||0;const k=h.m||'Sem nome';r.m[k]=(r.m[k]||0)+h.t;if(h.q)r.q[h.q]=(r.q[h.q]||0)+h.t;for(const s in h.c)if(h.c[s])r.c[s]=(r.c[s]||0)+h.c[s]}
 return r}
// Compara só até o mesmo dia do mês, para não comparar meio mês com um inteiro.
export function compara(M,ctx=S.ctx){const hoje=mesDe(day())==M?diaMes(day()):31,a=resumo(M,hoje,ctx),b=resumo(M-1,hoje,ctx);return b.n?{antes:b.t,dif:a.t-b.t,parcial:hoje<31}:null}
export const feiraHoje=()=>{const w=(day()+4)%7;return Object.values(S.ms).find(m=>m.t=='f'&&m.dias?.includes(w))};

export const km=(a,b,c,d)=>{const r=Math.PI/180,h=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 12742*Math.asin(Math.sqrt(h))};

// Vale a pena comprar em dois lugares? Só conta produto com preço conhecido nos dois.
export function divide(x=X()){
 const M=Object.values(S.ms),sabe=(i,m)=>{const e=preco(i.id,m.id);return /aqui|familias/.test(e.de)?e.p:null};let best=null;
 for(const a of M)for(const b of M){
  if(a==b||a.id!=x.mk)continue;const la=[],lb=[];let eco=0;
  for(const i of x.it){const pa=sabe(i,a),pb=sabe(i,b);if(pa!=null&&pb!=null&&pb<pa){lb.push(i);eco+=(pa-pb)*i.q}else la.push(i)}
  eco-=b.go||0;if(lb.length&&la.length&&eco>=5&&(!best||eco>best.eco))best={a,b,la,lb,eco}}
 return best}
// Combustível de ida e volta: distância em linha reta mais 30%, 10 km por litro, R$ 6,30 o litro.
export const viagem=k=>k*2*1.3/10*6.3;

// Receitas com o que há em casa, respeitando a alimentação da família.
export function receitas(){
 const D=S.diet,casa=id=>S.pan.some(x=>x.ctx=='casa'&&x.id==id&&!x.r&&resta(x)>0),ruim=id=>{const t=C[id].t,h=d=>D.includes(d);return(h('veg')||h('vgn'))&&t.includes('car')||h('vgn')&&(t.includes('lac')||t.includes('ovo'))||h('lac')&&t.includes('lac')||h('glu')&&t.includes('glu')||h('acu')&&t.includes('acu')};
 return RECEITAS.map(r=>{const I=r.i.map(o=>{const L=o.split('|').filter(id=>!ruim(id)),t=L.find(casa);return L.length?{id:t||L[0],tem:!!t}:null});if(I.includes(null))return null;
  const urg=I.some(i=>i.tem&&S.pan.some(x=>x.id==i.id&&!x.r&&x.lim&&daysLeft(x)<=3));return{...r,I,falta:I.filter(i=>!i.tem),urg}}).filter(Boolean).sort((a,b)=>a.falta.length/a.I.length-b.falta.length/b.I.length||b.urg-a.urg)}
