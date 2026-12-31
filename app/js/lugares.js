// Mercados perto da pessoa. A base fica no próprio app (pasta mercados/), então a localização não sai do aparelho.
// Só a busca por bairro consulta o OpenStreetMap, para achar o ponto no mapa.
import {km} from './motor.js';
const API='https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=br&accept-language=pt-BR&';
let ultima=0;
async function pede(q){
 const espera=ultima+1100-Date.now();if(espera>0)await new Promise(r=>setTimeout(r,espera));ultima=Date.now();
 const c=new AbortController,t=setTimeout(()=>c.abort(),12000);
 try{const r=await fetch(API+new URLSearchParams(q),{signal:c.signal});if(!r.ok)throw Error(r.status);return await r.json()}finally{clearTimeout(t)}}
const gps=o=>new Promise((ok,no)=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>ok([p.coords.latitude,p.coords.longitude,p.coords.accuracy]),no,o):no({code:2}));
// Primeiro o GPS, que é preciso. Se demorar ou falhar, a posição aproximada.
export const aqui=()=>gps({enableHighAccuracy:true,timeout:9000,maximumAge:30000}).catch(e=>e.code==1?Promise.reject(e):gps({timeout:9000,maximumAge:3e5}));
export async function bairro(q){const r=(await pede({q,limit:1}))[0];return r?[+r.lat,+r.lon,0]:null}
export const RAIO=25;
export async function perto([la,lo]){
 const dx=RAIO/2/(111.3*Math.cos(la*Math.PI/180)),dy=RAIO/2/111.3,Q=new Set;
 for(const a of[la-dy,la+dy])for(const b of[lo-dx,lo+dx])Q.add(Math.floor(a*2)+'_'+Math.floor(b*2));
 const L=(await Promise.all([...Q].map(async k=>{const r=await fetch(`mercados/${k}.json`);if(r.status==404)return[];if(!r.ok)throw Error(r.status);return r.json()}))).flat();
 return L.map(([g,n,rua,a,b,t])=>({g,n,rua,t,km:km(la,lo,a,b)})).filter(a=>a.km<=RAIO).sort((a,b)=>a.km-b.km)}
