// Conta e família. O app funciona sem isso; com conta, a lista fica salva e pode ser dividida.
import {parte,junta,igual,arruma,completa} from './fusao.js';
import {S} from './motor.js';
// O app só fala com /api/, no mesmo endereço (pasta servidor/). A sessão fica num cookie que o código da página não lê.
const K='chuchu-conta',KB='chuchu-base';
const le=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},poe=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}};
let ses=le(K);if(ses&&!ses.api){poe(K,null);ses=null} // conta do servidor antigo: precisa entrar de novo
let base=ses?le(KB):null;
export const estado={quando:0,falha:'',pessoas:1};
export const quem=()=>ses?.email||null;
export const guardaBase=()=>{if(ses)poe(KB,base)};
export const pendente=()=>!!ses&&(!base||!igual(base.dados,parte(S)));
// A base nunca pode ser o mesmo objeto da lista na tela: senão uma mudança parece já salva e se perde.
const copia=x=>JSON.parse(JSON.stringify(x));
class Erro extends Error{constructor(c,s){super(c);this.codigo=c;this.status=s}}
async function pede(acao,corpo={}){
 const c=new AbortController,t=setTimeout(()=>c.abort(),15000);let r,j=null;
 try{r=await fetch('/api/'+acao,{method:'POST',signal:c.signal,headers:{'content-type':'application/json'},body:JSON.stringify(corpo)});const x=await r.text();try{j=x?JSON.parse(x):null}catch{}}
 catch{throw new Erro('rede',0)}finally{clearTimeout(t)}
 if(!r.ok)throw new Erro(j?.codigo||'http',r.status);return j}
const abre=j=>{ses={api:1,email:j.email};poe(K,ses)};
async function chama(acao,corpo){
 // Outra aba pode ter saído ou trocado de conta.
 const g=le(K);if(!g||g.email!=ses?.email){fim(!g);throw new Erro('sem_conta',401)}
 try{return await pede(acao,corpo)}catch(e){if(e.codigo=='sessao_acabou')fim();throw e}}
const fim=(limpa=true)=>{ses=null;base=null;if(limpa){poe(K,null);poe(KB,null)}estado.quando=0;estado.falha='';estado.pessoas=1};
export async function cria(email,senha){abre(await pede('criar',{email,senha}))}
export async function entra(email,senha){abre(await pede('entrar',{email,senha}))}
export async function sai(){try{await pede('sair')}catch{}fim()}
export async function apaga(){await chama('apagar');fim()}
export const convida=()=>chama('convidar');
export async function aceita(codigo){await chama('aceitar',{codigo});base=null}
export async function deixa(){await chama('deixar');base=null}
const pega=async()=>(await chama('lista'))[0];
// aplica(dados) troca a lista na tela; livre() diz se a pessoa não está no meio de algo; escolhe() resolve a primeira entrada.
let rodando=null,denovo=0;
export function sincroniza(o){
 if(!ses)return Promise.resolve();
 if(rodando){denovo=1;return rodando}
 return rodando=(async()=>{try{do{denovo=0;await volta(o)}while(denovo);estado.falha='';estado.quando=Date.now()}catch(e){if(e.codigo!='ocupado'){estado.falha=e.codigo||'erro';if(!e.codigo)console.error(e)}}finally{rodando=null;o.mudou()}})()}
async function volta({aplica,livre,escolhe}){
 for(let n=0;n<5;n++){
  let f=await pega();if(!f){await chama('comecar');f=await pega()}
  if(!ses)return;estado.pessoas=f.pessoas||1;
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
  const ok=await chama('salvar',{id:f.id,versao:f.versao,dados:meu});
  if(ok?.length){base={id:f.id,dados:meu};guardaBase();return}
 }
 throw new Erro('disputa',409)}
// Medição: só o tipo e o dia, uma vez por dia.
export async function registra(tipo){if(!ses)return;const d=new Date().toISOString().slice(0,10),k='chuchu-uso',u=le(k)||{};if(u[tipo]==d+ses.email)return;try{await chama('uso',{tipo})}catch(e){if(e.status!=409)return}poe(k,{...le(k),[tipo]:d+(ses?.email||'')})}

// Preços divididos entre famílias. Vai só mercado, produto, preço e dia; quem mandou não aparece para ninguém.
export async function mandaPrecos(){if(!ses||!S.fila?.length)return;const F=S.fila.slice(0,80);await chama('anotar-precos',{itens:F});S.fila=S.fila.filter(x=>!F.includes(x))}
export async function vePrecos(mercados){if(!ses||!mercados.length)return null;const L=await chama('ver-precos',{mercados}),r={};for(const x of L||[])(r[x.mercado]??={})[x.produto]={p:+x.preco,n:x.familias,at:Math.floor(Date.parse(x.dia+'T00:00:00Z')/864e5)};return r}
export const esquecePrecos=()=>chama('esquecer-precos');
