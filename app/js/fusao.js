// Junta as mudanças de dois aparelhos a partir da última versão em comum.
import {valido,novo} from './motor.js';
export const PARTES=['b','ppl','diet','biz','bt','bb','promo','rep','m0','L','pan','cus','k','ms','pm','hist','rec'];
// Um aparelho com o app antigo não manda as partes novas: isso não é apagar.
export const completa=(deles,cru,base)=>{for(const k of['hist','rec'])if(!(k in cru)&&base?.[k])deles[k]=base[k];return deles};
export const parte=s=>JSON.parse(JSON.stringify(Object.fromEntries(PARTES.map(k=>[k,s[k]]))));
export const texto=v=>JSON.stringify(v,(_,x)=>x&&typeof x=='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
export const igual=(a,b)=>texto(a)===texto(b);
const obj=x=>x&&typeof x=='object'&&!Array.isArray(x),itens=x=>Array.isArray(x)&&x.every(i=>i&&i.id);
const mapa=l=>new Map((l||[]).map(i=>[i.id+'|'+(i.ctx||''),i]));
export function junta(base,meu,deles,campo){
 if(igual(meu,deles)||igual(deles,base))return meu;
 if(igual(meu,base))return deles;
 // Gasto do mês: soma as duas compras. Se o mês virou em um dos lados, fica o maior.
 if(campo=='sp'){const b=base||0;return meu<b||deles<b?Math.max(meu,deles):meu+deles-b}
 // Um apagou e o outro mudou: não perde o que foi mudado.
 if(meu===undefined)return deles;if(deles===undefined)return meu;
 if(itens(meu)&&itens(deles)){const b=mapa(itens(base)?base:[]),m=mapa(meu),d=mapa(deles),r=[];for(const k of new Set([...d.keys(),...m.keys()])){const v=junta(b.get(k),m.get(k),d.get(k));if(v!==undefined)r.push(v)}return r}
 if(obj(meu)&&obj(deles)){const r={};for(const k of new Set([...Object.keys(deles),...Object.keys(meu)])){const v=junta(base?.[k],meu[k],deles[k],k);if(v!==undefined)r[k]=v}return r}
 return meu}
// Confere o que veio de fora antes de usar.
export function arruma(p){
 const s={...novo(),step:4,...Object.fromEntries(PARTES.filter(k=>p?.[k]!==undefined).map(k=>[k,p[k]]))};
 if(!valido(s))return null;
 for(const c of['casa','venda']){const L=s.L[c];if(L.mk&&!s.ms[L.mk]){L.mk=Object.keys(s.ms)[0]||null;L.como='ir'}}
 return parte(s)}
