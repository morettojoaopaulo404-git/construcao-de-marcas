// Sincronização com um servidor de mentira, na memória.
import test from 'node:test';import assert from 'node:assert/strict';
const mem=new Map;Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}});
let fam={id:'f1',dados:null,versao:0,pessoas:2},cai=false,antes=null,acabou=false;
globalThis.fetch=async(u,o)=>{if(cai)throw Error('rede');const r=(j,s=200)=>new Response(j===undefined?null:JSON.stringify(j),{status:s});
 const c=JSON.parse(o.body);
 if(u=='/api/entrar')return r({email:'x@x'});
 if(u=='/api/lista')return acabou?r({codigo:'sessao_acabou'},401):r([structuredClone(fam)]);
 if(u=='/api/salvar'){antes?.();antes=null;if(c.versao!=fam.versao)return r([]);fam={...fam,dados:c.dados,versao:fam.versao+1};return r([{versao:fam.versao}])}
 return r(null)};
const M=await import('../js/motor.js'),C=await import('../js/conta.js'),{parte}=await import('../js/fusao.js');
const o={livre:()=>true,mudou(){},aplica(p){M.troca({...M.S,...p,step:4})}},q=(id,L=M.S.L.casa.it)=>L.find(i=>i.id==id)?.q,srv=()=>fam.dados.L.casa.it;
M.troca({...M.novo(),step:4,m0:M.day()});M.build('casa');fam.dados=parte(M.S);
test('aparelho que recebeu a lista muda um item e a mudança chega ao servidor',async()=>{M.troca(M.novo());await C.entra('x@x','12345678');await C.sincroniza(o);assert.equal(M.S.step,4);const a=q('arroz');M.find('arroz').q++;assert.ok(C.pendente());await C.sincroniza(o);assert.equal(q('arroz'),a+1);assert.equal(q('arroz',srv()),a+1);assert.ok(!C.pendente())});
test('sem internet a mudança espera; na volta soma com a do outro',async()=>{const a=q('arroz'),f=q('feijao');cai=true;M.find('arroz').q++;await C.sincroniza(o);assert.equal(C.estado.falha,'rede');srv().find(i=>i.id=='feijao').q++;fam.versao++;cai=false;await C.sincroniza(o);for(const L of[M.S.L.casa.it,srv()])assert.deepEqual([q('arroz',L),q('feijao',L)],[a+1,f+1])});
test('outro salva no mesmo instante: tenta de novo e fica com as duas',async()=>{const a=q('arroz'),f=q('feijao');M.find('arroz').q++;antes=()=>{srv().find(i=>i.id=='feijao').q++;fam.versao++};await C.sincroniza(o);for(const L of[M.S.L.casa.it,srv()])assert.deepEqual([q('arroz',L),q('feijao',L)],[a+1,f+1])});
test('pessoa no meio de uma digitação: a tela não troca, e depois atualiza',async()=>{const a=q('arroz');srv().find(i=>i.id=='arroz').q=9;fam.versao++;await C.sincroniza({...o,livre:()=>false});assert.equal(q('arroz'),a);await C.sincroniza(o);assert.equal(q('arroz'),9)});
test('sessão encerrada no servidor: sai da conta e a lista do aparelho fica',async()=>{const a=q('arroz');acabou=true;await C.sincroniza(o);assert.equal(C.quem(),null);assert.equal(q('arroz'),a);assert.equal(mem.has('chuchu-conta'),false)});
