// Porta entre o app e o banco (Neon). Roda no Cloudflare, no mesmo endereço do app, em /api/.
// Não decide quem vê o quê: isso é regra do banco (pasta banco/). Aqui só entra pedido conhecido.
import {neon} from '@neondatabase/serverless';

const MAX=1_000_000,DIAS=180;
const COM_CONTA={
 lista:()=>['select f.id,f.dados,f.versao::int as versao,(select count(*)::int from public.membros) as pessoas from public.familias f',[]],
 comecar:()=>['select public.entrar() as r',[]],
 salvar:c=>['update public.familias set dados=$1::jsonb where id=$2::uuid and versao=$3::bigint returning versao::int as versao',[JSON.stringify(c.dados??null),c.id,c.versao]],
 uso:c=>['insert into public.uso(tipo) values($1)',[c.tipo]],
 convidar:()=>['select public.convidar() as r',[]],
 aceitar:c=>['select public.aceitar($1) as r',[c.codigo]],
 deixar:()=>['select public.sair() as r',[]],
 'anotar-precos':c=>['select public.anotar_precos($1::jsonb) as r',[JSON.stringify(c.itens??null)]],
 'ver-precos':c=>['select mercado,produto,preco,familias::int as familias,dia::text as dia from public.ver_precos(array(select jsonb_array_elements_text($1::jsonb)))',[JSON.stringify(c.mercados??[])]],
 'esquecer-precos':()=>['select public.esquecer_precos()',[]],
 apagar:()=>['select public.apagar_conta()',[]],
};
const LINHAS=new Set(['lista','salvar','ver-precos']);
const resposta=(j,status=200,cab={})=>new Response(JSON.stringify(j),{status,headers:{'content-type':'application/json;charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff',...cab}});
const cookie=(v,dias)=>`__Host-chuchu=${v}; Path=/; Max-Age=${dias*86400}; HttpOnly; Secure; SameSite=Strict`;
const doCookie=p=>/(?:^|;\s*)__Host-chuchu=([0-9a-f]{64})(?:;|$)/.exec(p.headers.get('cookie')||'')?.[1];
const STATUS={invalid_credentials:400,validation_failed:422,weak_password:422,user_already_exists:422,over_request_rate_limit:429};

// transacao recebe [[sql,valores],...] e devolve uma lista de linhas para cada pedido, tudo ou nada.
export const cria=abre=>({async fetch(p,env){
 const u=new URL(p.url);
 if(!u.pathname.startsWith('/api/'))return resposta({codigo:'nao_existe'},404);
 const acao=u.pathname.slice(5);
 // Só o próprio app: POST com JSON, vindo do mesmo endereço.
 if(p.method!='POST'||!/^application\/json\b/i.test(p.headers.get('content-type')||''))return resposta({codigo:'pedido'},405);
 const de=p.headers.get('origin');if(de&&de!=u.origin)return resposta({codigo:'pedido'},403);
 if(+p.headers.get('content-length')>MAX)return resposta({codigo:'grande'},413);
 let c;try{const t=await p.text();if(t.length>MAX)return resposta({codigo:'grande'},413);c=JSON.parse(t||'{}')}catch{return resposta({codigo:'pedido'},400)}
 if(!c||typeof c!='object'||Array.isArray(c))return resposta({codigo:'pedido'},400);
 try{
  const banco=abre(env),cod=doCookie(p);
  if(acao=='criar'||acao=='entrar'){
   if(typeof c.email!='string'||typeof c.senha!='string')return resposta({codigo:'validation_failed'},422);
   const [[l]]=await banco([[`select login.${acao=='criar'?'criar':'abrir'}($1,$2,$3) as r`,[c.email,c.senha,p.headers.get('cf-connecting-ip')||'?']]]),r=l.r;
   return r.erro?resposta({codigo:r.erro},STATUS[r.erro]||400):resposta({email:r.email},200,{'set-cookie':cookie(r.codigo,DIAS)})}
  if(acao=='sair'){if(cod)await banco([['select login.fechar($1)',[cod]]]);return resposta(null,200,{'set-cookie':cookie('',0)})}
  if(!Object.hasOwn(COM_CONTA,acao))return resposta({codigo:'nao_existe'},404);
  if(!cod)return resposta({codigo:'sessao_acabou'},401);
  const L=(await banco([['select login.usar($1)',[cod]],['set local role authenticated',[]],COM_CONTA[acao](c)])).at(-1);
  return resposta(LINHAS.has(acao)?L:L[0]?.r??null,200,acao=='apagar'?{'set-cookie':cookie('',0)}:{});
 }catch(e){
  if(e?.code=='P0001')return e.message=='sessao_acabou'?resposta({codigo:e.message},401,{'set-cookie':cookie('',0)}):resposta({codigo:e.message},400);
  if(e?.code=='23505')return resposta({codigo:'repetido'},409);
  if(/^2[23]/.test(e?.code||''))return resposta({codigo:'dados'},400);
  // Sem o texto do pedido: ele pode ter dados da pessoa.
  console.error('banco',acao,e?.code||e?.name);
  return resposta({codigo:'fora_do_ar'},503)}
}});

export default cria(env=>{const sql=neon(env.BANCO_URL);return P=>sql.transaction(P.map(([t,v])=>sql.query(t,v)))});
