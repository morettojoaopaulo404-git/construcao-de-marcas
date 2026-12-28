// Regras do Chuchu: montar a lista, caber no valor, preços por mercado, entrega e reposição.
import {PRODUTOS as C,SECAO} from './catalogo.js';
export const KEY='chuchu-v1';
const lista=()=>({it:[],sp:0,mk:null,como:'ir'});
export const novo=()=>({v:1,step:1,tab:'lista',ctx:'casa',b:900,ppl:3,diet:['tudo'],biz:0,bt:'mar',bb:1000,loc:'',promo:1,rep:1,m0:null,L:{casa:lista(),venda:lista()},pan:[],cus:{},k:{},hide:[],ms:{},pm:{}});
export let S=novo();
export const troca=x=>{S=x};
export const valido=x=>!!(x&&x.v===1&&x.L?.casa?.it&&x.L?.venda?.it&&Array.isArray(x.pan)&&Array.isArray(x.diet)&&x.ms&&x.pm&&x.cus&&[...x.L.casa.it,...x.L.venda.it,...x.pan].every(i=>C[i.id]||x.cus[i.id])&&Object.values(x.cus).every(p=>SECAO[p.c]));
export const day=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
export const P=id=>C[id]||S.cus[id];
export const X=()=>S.L[S.ctx];
export const bud=(c=S.ctx)=>c=='casa'?S.b:S.bb;

// Preços: o que a pessoa anotou neste mercado, depois o último anotado em qualquer mercado, depois a estimativa.
export const OFERTA_DIAS=7,GERAL='_';
const vale=e=>e&&(!e.pro||(S.promo&&day()-e.at<OFERTA_DIAS));
export function preco(id,mk=X().mk){
 const aqui=S.pm[mk||GERAL]?.[id];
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
  const sub=tot(x,m.id),anot=x.it.filter(i=>preco(i.id,m.id).de=='aqui').length;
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

// Reposição
const month=x=>P(x.id).own?x.q:need(P(x.id),x.ctx)||x.q;
const refill=x=>Math.max(1,Math.round(month(x)*Math.max(1,30-(day()-S.m0))/30));
export const daysLeft=x=>x.at+x.d-day();
export function tick(){
 if(S.step<4)return[];
 if(S.m0==null)S.m0=day();
 while(day()-S.m0>=30){S.m0+=30;S.L.casa.sp=S.L.venda.sp=0}
 const b=[];if(S.rep)for(const x of S.pan)if(!x.r&&daysLeft(x)<=0){x.r=1;if(x.ctx=='casa'||S.biz){x.b=refill(x);put(x.ctx,x.id,x.b,1);b.push(P(x.id).n)}}
 return b}
export function acabou(x){
 const real=Math.max(1,day()-x.at);if(day()>x.at)S.k[x.id]=Math.min(2,Math.max(.4,(S.k[x.id]||1)*real/x.d));
 x.r=1;x.b=refill(x);put(x.ctx,x.id,x.b,1)}
export function aindaTem(x){
 if(x.r){const L=S.L[x.ctx].it,i=L.find(i=>i.id==x.id);if(i&&(i.q-=x.b||i.q)<1)L.splice(L.indexOf(i),1)}
 S.k[x.id]=Math.min(2,(S.k[x.id]||1)*1.15);x.r=0;x.d=Math.max(x.d,day()-x.at)+5}
export function fecha(){
 const x=X(),ok=x.it.filter(i=>i.ok),sub=ok.reduce((a,i)=>a+pi(i)*i.q,0),e=custo(x,sub);
 for(const i of ok){S.pan=S.pan.filter(y=>!(y.id==i.id&&y.ctx==S.ctx));const y={id:i.id,q:i.q,ctx:S.ctx,at:day()},w=P(i.id).d;y.d=Math.min(60,Math.max(2,Math.round(30*i.q/month(y)*(w<8?.75:1)*(S.k[i.id]||1))));S.pan.push(y)}
 x.sp+=sub+e;x.it=x.it.filter(i=>!i.ok);return{sub,e,t:sub+e,resta:x.it.length}}

export const km=(a,b,c,d)=>{const r=Math.PI/180,h=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 12742*Math.asin(Math.sqrt(h))};
