// Conta e família. O app funciona sem isso; com conta, a lista fica salva e pode ser dividida.
import {parte,junta,igual,arruma,completa} from './fusao.js';
import {S} from './motor.js';
// Chave pública: pode ficar no app. Quem protege os dados são as regras do banco (pasta banco/).
const URLB='https://nvarfcfusioxmoiuisoe.supabase.co',CHAVE='sb_publishable_zlj7GenD191PKgeevnJYvw_eGphAtmQ',K='chuchu-conta',KB='chuchu-base';
const le=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},poe=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}};
let ses=le(K),base=ses?le(KB):null;
export const estado={quando:0,falha:'',pessoas:1};
export const quem=()=>ses?.email||null;
export const guardaBase=()=>{if(ses)poe(KB,base)};
export const pendente=()=>!!ses&&(!base||!igual(base.dados,parte(S)));
// A base nunca pode ser o mesmo objeto da lista na tela: senão uma mudança parece já salva e se perde.
const copia=x=>JSON.parse(JSON.stringify(x));
class Erro extends Error{constructor(c,s){super(c);this.codigo=c;this.status=s}}
async function pede(cam,{metodo='POST',corpo,token,cab={}}={}){
 const c=new AbortController,t=setTimeout(()=>c.abort(),15000);let r,j=null;
 try{r=await fetch(URLB+cam,{method:metodo,signal:c.signal,headers:{apikey:CHAVE,...(token?{authorization:'Bearer '+token}:{}),...(corpo?{'content-type':'application/json'}:{}),...cab},body:corpo?JSON.stringify(corpo):undefined});const x=await r.text();try{j=x?JSON.parse(x):null}catch{}}
 catch{throw new Erro('rede',0)}finally{clearTimeout(t)}
 if(!r.ok)throw new Erro(j?.error_code||(j?.code=='P0001'?j.message:j?.code)||'http',r.status);return j}
const abre=(j,email)=>{ses={at:j.access_token,rt:j.refresh_token,exp:Date.now()+j.expires_in*1e3,email:j.user?.email||email};poe(K,ses)};
const trava=f=>navigator.locks?navigator.locks.request('chuchu-conta',f):f();
async function token(){
 if(!ses)throw new Erro('sem_conta',401);
 if(ses.exp-6e4>Date.now())return ses.at;
 return trava(async()=>{const g=le(K);if(!g)fim();if(!ses)throw new Erro('sem_conta',401);if(g.rt!=ses.rt)ses=g;if(ses.exp-6e4>Date.now())return ses.at;
  try{abre(await pede('/auth/v1/token?grant_type=refresh_token',{corpo:{refresh_token:ses.rt}}),ses.email)}catch(e){if(e.status>=400&&e.status<500&&e.status!=429){fim();throw new Erro('sessao_acabou',401)}throw e}
  return ses.at})}
const chama=async(cam,o={})=>pede('/rest/v1/'+cam,{...o,token:await token()});
const fim=()=>{ses=null;base=null;poe(K,null);poe(KB,null);estado.quando=0;estado.falha='';estado.pessoas=1};
export async function cria(email,senha){const j=await pede('/auth/v1/signup',{corpo:{email,password:senha}});if(!j.access_token)return false;abre(j,email);return true}
export async function entra(email,senha){abre(await pede('/auth/v1/token?grant_type=password',{corpo:{email,password:senha}}),email)}
export async function sai(){try{await pede('/auth/v1/logout?scope=local',{token:await token()})}catch{}fim()}
export async function apaga(){await chama('rpc/apagar_conta',{corpo:{}});fim()}
export async function convida(){return chama('rpc/convidar',{corpo:{}})}
export async function aceita(codigo){await chama('rpc/aceitar',{corpo:{codigo}});base=null}
export async function deixa(){await chama('rpc/sair',{corpo:{}});base=null}
const pega=async()=>(await chama('familias?select=id,dados,versao,membros(count)',{metodo:'GET'}))[0];
// aplica(dados) troca a lista na tela; livre() diz se a pessoa não está no meio de algo; escolhe() resolve a primeira entrada.
let rodando=null,denovo=0;
export function sincroniza(o){
 if(!ses)return Promise.resolve();
 if(rodando){denovo=1;return rodando}
 return rodando=(async()=>{try{do{denovo=0;await volta(o)}while(denovo);estado.falha='';estado.quando=Date.now()}catch(e){if(e.codigo!='ocupado'){estado.falha=e.codigo||'erro';if(!e.codigo)console.error(e)}}finally{rodando=null;o.mudou()}})()}
async function volta({aplica,livre,escolhe}){
 for(let n=0;n<5;n++){
  let f=await pega();if(!f){await chama('rpc/entrar',{corpo:{}});f=await pega()}
  if(!ses)return;estado.pessoas=f.membros?.[0]?.count||1;
  if(base&&base.id!=f.id)base=null;
  const deles=f.dados?arruma(f.dados):null;
  if(f.dados&&!deles)throw new Erro('dados',0);
  if(deles)completa(deles,f.dados,base?.dados||parte(S));
  if(!base&&deles){
   // Primeira vez neste aparelho: a lista da conta e a daqui não têm versão em comum.
   if(S.step>3&&!igual(parte(S),deles)&&escolhe){if(!await escolhe()){base={id:f.id,dados:deles};guardaBase();continue}}
   if(!livre())throw new Erro('ocupado');
   base={id:f.id,dados:deles};aplica(copia(deles));guardaBase();return}
  if(S.step<4)return;
  if(deles&&!igual(deles,base.dados)){if(!livre())throw new Erro('ocupado');const r=arruma(junta(base.dados,parte(S),deles));if(!r)throw new Erro('dados',0);base={id:f.id,dados:deles};aplica(r)}
  const meu=parte(S);if(deles&&igual(meu,deles)){base={id:f.id,dados:deles};guardaBase();return}
  const ok=await chama(`familias?id=eq.${f.id}&versao=eq.${f.versao}&select=versao`,{metodo:'PATCH',corpo:{dados:meu},cab:{prefer:'return=representation'}});
  if(ok?.length){base={id:f.id,dados:meu};guardaBase();return}
 }
 throw new Erro('disputa',409)}
// Medição: só o tipo e o dia, uma vez por dia.
export async function registra(tipo){if(!ses)return;const d=new Date().toISOString().slice(0,10),k='chuchu-uso',u=le(k)||{};if(u[tipo]==d+ses.email)return;try{await chama('uso',{corpo:{tipo}})}catch(e){if(e.status!=409)return}poe(k,{...le(k),[tipo]:d+(ses?.email||'')})}

// Preços divididos entre famílias. Vai só mercado, produto, preço e dia; quem mandou não aparece para ninguém.
export async function mandaPrecos(){if(!ses||!S.fila?.length)return;const F=S.fila.slice(0,80);await chama('rpc/anotar_precos',{corpo:{itens:F}});S.fila=S.fila.filter(x=>!F.includes(x))}
export async function vePrecos(mercados){if(!ses||!mercados.length)return null;const L=await chama('rpc/ver_precos',{corpo:{mercados}}),r={};for(const x of L||[])(r[x.mercado]??={})[x.produto]={p:+x.preco,n:x.familias,at:Math.floor(Date.parse(x.dia+'T00:00:00Z')/864e5)};return r}
export const esquecePrecos=()=>chama('rpc/esquecer_precos',{corpo:{}});
