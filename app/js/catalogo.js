// Catálogo base. Os preços são estimativas de partida, não vêm de mercado nenhum.
export const SECAO={h:['Hortifrúti','#4fb06a'],m:['Mercearia','#e9b27a'],c:['Carnes e ovos','#ff9184'],l:['Leite e frios','#fff0cd'],p:['Padaria','#f3cd8b'],b:['Bebidas','#93d0ee'],x:['Limpeza e higiene','#cbbcf5'],e:['Embalagens','#d8dbe0'],o:['Outros','#f6b6d2']};
export const CURTO={h:'Hortifrúti',m:'Mercearia',c:'Carnes',l:'Leite',p:'Padaria',b:'Bebidas',x:'Limpeza',e:'Potes',o:'Outros'};
export const DIETA={tudo:'Como de tudo',poucac:'Pouca carne',veg:'Vegetariana',vgn:'Vegana',lac:'Sem lactose',glu:'Sem glúten',acu:'Pouco açúcar',pro:'Mais proteína',kid:'Tem criança em casa'};
export const NEGOCIO={mar:'Marmitas',doc:'Bolos e doces',lan:'Lanches'};
// id | nome | medida | preço estimado | seção | qtd por pessoa/mês | prioridade (9 = só como troca) | dias que dura | marcas | troca mais barata
const TABELA=`banana|Banana|1 kg|6.9|h|1.5|1|7||
tomate|Tomate|1 kg|8.9|h|1|1|8||
cebola|Cebola|1 kg|5.5|h|.5|1|15||
batata|Batata|1 kg|6.5|h|1|1|14||
alho|Alho|200 g|7.9|h|.3|1|25||
alface|Alface|1 un|3.9|h|1|2|5||
cenoura|Cenoura|1 kg|5.9|h|.5|2|12||
laranja|Laranja|1 kg|4.9|h|1|2|10||
maca|Maçã|1 kg|11.9|h|.7|2|10||
arroz|Arroz|5 kg|27.9|m|.4|1|30||
feijao|Feijão|1 kg|7.9|m|1|1|28||
macarrao|Macarrão|500 g|4.5|m|1|1|25|glu|
macarrz|Macarrão de arroz|500 g|7.9|m|1|1|25|+glu|
cafe|Café|500 g|32.9|m|.45|1|21||cafe2
cafe2|Café tradicional|500 g|25.9|m|.45|9|21||
acucar|Açúcar|1 kg|4.9|m|.5|1|30|acu|
oleo|Óleo de soja|900 ml|7.9|m|.4|1|30||
sal|Sal|1 kg|3.2|m|.2|1|60||
molho|Molho de tomate|340 g|3.2|m|1|1|20||
farinha|Farinha de trigo|1 kg|5.5|m|.25|2|40|glu|
tapioca|Tapioca|500 g|7.5|m|.6|2|15|+glu|
aveia|Aveia|500 g|8.5|m|.3|2|25|glu|
grao|Grão-de-bico|500 g|9.9|m|1|1|25|+veg|
lentilha|Lentilha|500 g|8.9|m|1|1|25|+veg|
azeite|Azeite|500 ml|39.9|m|.25|3|45||
biscoito|Biscoito|350 g|5.9|m|1|3|10|glu acu|
chocolate|Chocolate|90 g|8.9|m|.7|3|7|lac acu|
achoc|Achocolatado|400 g|9.9|m|.3|2|20|+kid acu lac|
frango|Peito de frango|1 kg|22.9|c|1.3|1|12|car|coxa
coxa|Coxa e sobrecoxa|1 kg|12.9|c|1.3|9|12|car|
moida|Carne moída|1 kg|36.9|c|.6|1|12|car|
bife|Contrafilé|1 kg|59.9|c|.35|3|12|car|acem
acem|Acém|1 kg|36.9|c|.35|9|12|car|
sardinha|Sardinha em lata|125 g|6.9|c|1|2|30|car|
linguica|Linguiça|1 kg|24.9|c|.3|3|12|car|
ovos|Ovos|20 un|17.9|c|.7|1|14|ovo|
leite|Leite|1 L|5.2|l|4|1|10|lac|
leite0|Leite sem lactose|1 L|6.5|l|4|1|10|+lac ani|
vegetal|Bebida vegetal|1 L|11.9|l|2|1|10|+vgn|
queijo|Muçarela|400 g|21.9|l|.5|2|10|lac|
manteiga|Manteiga|200 g|12.9|l|.35|2|20|lac|margarina
margarina|Margarina|500 g|8.5|l|.35|9|25|lac|
iogurte|Iogurte|1 kg|13.9|l|.5|3|8|lac|
paoforma|Pão de forma|500 g|8.9|p|1|1|7|glu|
pao|Pão francês|1 kg|18.9|p|.7|2|3|glu|
suco|Suco integral|1 L|11.9|b|.5|3|6||
refri|Refrigerante|2 L|9.9|b|.6|3|6|acu|
detergente|Detergente|500 ml|2.6|x|.7|1|15||
sabao|Sabão em pó|1,6 kg|21.9|x|.3|1|30||
sanitaria|Água sanitária|2 L|6.5|x|.4|1|30||
papel|Papel higiênico|12 un|19.9|x|.5|1|25||
dental|Creme dental|90 g|4.9|x|.7|1|25||
sabonete|Sabonete|90 g|2.9|x|2|1|15||
shampoo|Shampoo|325 ml|16.9|x|.3|2|30||
esponja|Esponja|4 un|5.9|x|.25|2|30||
v_arroz|Arroz|5 kg|27.9|m|5|1|12|@mar|
v_feijao|Feijão|1 kg|7.9|m|10|1|12|@mar|
v_frango|Peito de frango|1 kg|22.9|c|13|1|10|@mar|v_coxa
v_coxa|Coxa e sobrecoxa|1 kg|12.9|c|13|9|10|@mar|
v_acem|Acém|1 kg|36.9|c|5|2|10|@mar|
v_leg|Legumes variados|1 kg|7.5|h|12|1|6|@mar|
v_oleo|Óleo de soja|900 ml|7.9|m|4|1|15|@mar @lan|
v_marm|Marmita com tampa|100 un|69.9|e|2|1|15|@mar|
v_lconden|Leite condensado|395 g|7.9|l|24|1|10|@doc|
v_creme|Creme de leite|200 g|3.9|l|24|1|10|@doc|
v_choc|Chocolate em pó 50%|1 kg|54.9|m|3|1|20|@doc|v_choc2
v_choc2|Chocolate em pó 32%|1 kg|36.9|m|3|9|20|@doc|
v_farinha|Farinha de trigo|5 kg|22.9|m|3|1|15|@doc @lan|
v_acucar|Açúcar|5 kg|21.9|m|3|1|15|@doc|
v_ovos|Ovos|30 un|24.9|c|6|1|10|@doc @lan|
v_mant|Manteiga|500 g|29.9|l|4|2|12|@doc|v_marg
v_marg|Margarina culinária|500 g|9.9|l|4|9|12|@doc|
v_caixa|Caixa para doces|50 un|44.9|e|2|1|15|@doc|
v_pao|Pão de hambúrguer|10 un|14.9|p|14|1|4|@lan|
v_moida|Carne moída|1 kg|36.9|c|9|1|7|@lan|
v_queijo|Queijo fatiado|1 kg|47.9|l|3|1|8|@lan|
v_alface|Alface e tomate|1 kg|8.9|h|8|1|4|@lan|
v_emb|Embalagem para lanche|100 un|34.9|e|2|1|15|@lan|`;
// Quantos dias o alimento aguenta em casa. Alface: Embrapa. Carnes cruas na geladeira: FDA (EUA). Os outros são estimativas.
const VALIDADE={alface:5,banana:6,tomate:7,cenoura:14,laranja:14,maca:20,batata:20,cebola:30,pao:2,paoforma:7,queijo:10,frango:2,coxa:2,moida:2,linguica:2,bife:3,acem:3,v_frango:2,v_coxa:2,v_moida:2,v_acem:3,v_leg:7,v_alface:4,v_pao:5};
export const CONGELA=['frango','coxa','moida','linguica','bife','acem','v_frango','v_coxa','v_moida','v_acem','pao','paoforma','v_pao'];
export const PRODUTOS={};
for(const l of TABELA.split('\n')){const[id,n,u,p,c,q,pr,d,t,alt]=l.split('|');PRODUTOS[id]={id,n,u,p:+p,c,q:+q,pr:+pr,d:+d,t:t?t.split(' '):[],alt,v:VALIDADE[id]}}
