// Mercados perto da pessoa, pelo OpenStreetMap. Não traz preços: nenhuma base pública traz.
import {km} from './motor.js';
const API='https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=br&accept-language=pt-BR&';
let ultima=0;
async function pede(q){
 const espera=ultima+1100-Date.now();if(espera>0)await new Promise(r=>setTimeout(r,espera));ultima=Date.now();
 const c=new AbortController,t=setTimeout(()=>c.abort(),12000);
 try{const r=await fetch(API+new URLSearchParams(q),{signal:c.signal});if(!r.ok)throw Error(r.status);return await r.json()}finally{clearTimeout(t)}}
export const aqui=()=>new Promise((ok,no)=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>ok([p.coords.latitude,p.coords.longitude]),no,{timeout:12000,maximumAge:3e5}):no({code:2}));
export async function bairro(q){const r=(await pede({q,limit:1}))[0];return r?[+r.lat,+r.lon]:null}
export async function perto([la,lo]){
 // Arredonda para cerca de 100 m: o endereço exato não sai do aparelho.
 la=+la.toFixed(3);lo=+lo.toFixed(3);
 for(const d of[.025,.08]){
  const x=d/Math.cos(la*Math.PI/180),r=await pede({q:'supermercado',limit:30,bounded:1,addressdetails:1,viewbox:[lo-x,la+d,lo+x,la-d].join()});
  const v=new Set,L=r.filter(a=>a.name&&a.category=='shop').map(a=>({n:a.name.slice(0,40),rua:a.address?.road||a.address?.suburb||'',km:km(la,lo,+a.lat,+a.lon)})).sort((a,b)=>a.km-b.km).filter(a=>{const k=a.n+a.rua;return!v.has(k)&&v.add(k)}).slice(0,12);
  if(L.length>=3||d>.05)return L}}
