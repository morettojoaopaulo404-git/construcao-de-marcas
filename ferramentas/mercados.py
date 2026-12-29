"""Gera app/mercados/ a partir dos lugares abertos da Overture Maps (só Brasil).
Uso: pip install duckdb && python ferramentas/mercados.py [versao da Overture] [arquivo parquet já baixado]
Cada arquivo cobre meio grau (cerca de 50 km). Registros da Foursquare ficam de fora: têm outra licença."""
import collections,json,math,os,re,sys,unicodedata,urllib.request,duckdb
R=sys.argv[1] if len(sys.argv)>1 else '2026-12-16.0'
U='https://overturemaps-us-west-2.s3.amazonaws.com/'
OUT=os.path.join(os.path.dirname(__file__),'..','app','mercados')
TIPO=dict(grocery_store='m',supermarket='m',organic_grocery_store='m',market='m',hypermarket='m',wholesale_grocer='a',warehouse_club_store='a',produce_store='h',farmers_market='f',butcher_shop='c')
c=duckdb.connect()
if len(sys.argv)>2:fonte=f"'{sys.argv[2]}'"
else:
    c.execute('install httpfs;load httpfs;set threads=16')
    x=urllib.request.urlopen(U+f'?list-type=2&prefix=release/{R}/theme=places/type=place/').read().decode()
    F=[U+k for k in re.findall(r'<Key>([^<]+parquet)</Key>',x)]
    fonte=f"""(select id,names.primary n,taxonomy.primary c,confidence f,addresses[1].freeform a,addresses[1].country pais,sources[1].dataset ds,operating_status o,bbox.xmin x,bbox.ymin y from read_parquet({F}) where bbox.xmin between -74 and -34.7 and bbox.ymin between -33.8 and 5.3)"""
L=c.execute(f"select id,n,c,f,a,x,y from {fonte} where pais='BR' and ds<>'Foursquare' and coalesce(o,'open')<>'permanently_closed' and c in {tuple(TIPO)} and n is not null and f>=.5 order by f desc,id").fetchall()
norm=lambda s:re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
GEN=r'supermercados?|mercados?|mercearia|minimercado|hipermercado|atacadista|atacado|loja\d*'
nucleo=lambda n:norm(re.sub(GEN,'',unicodedata.normalize('NFD',n.lower()).encode('ascii','ignore').decode())) or norm(n)
def limpa(n):
    n=re.sub(r'\bSupermarkets?\b',lambda m:'Supermercados' if m[0].endswith('s') else 'Supermercado',n,flags=re.I)
    return re.sub(r'\s+',' ',re.sub(r'[\u200b-\u200f\ufeff\x00-\x1f]|[^\w\s.,&\'’|/()ªº+\-–!]','',n)).strip(' |-–.,')[:40].strip()
nao=re.compile(r'batter|calçad|\bpet\b|ração|racao|agropec|celular|\bmoda|roupa|eletr[oô]n|mercado livre|marketing|imobili|automó|cosmétic|perfum|\btoys?\b|mercado pago|construç|marmit|papelaria|\bg[aá]s\b|yakult|pizz|lanch|restaurante|tabacaria|farm[aá]cia|assist[eê]ncia|calcad|bijut|tecido|inform[aá]tica|barrafire',re.I)
G=collections.defaultdict(list);viz=collections.defaultdict(list);fora=0
for id,n,cat,f,a,x,y in L:
    n=limpa(n)
    if len(n)<3 or nao.search(n):fora+=1;continue
    t=TIPO[cat]
    if t=='a' and not re.search(r'atacad|atacarejo|super|mercad|hiper|merce|assa[ií]|tenda|makro|club|emp[oó]rio|fort',n,re.I):fora+=1;continue
    if re.search(r'\bfeira (livre|municipal|do produtor)|^feira d',n,re.I):t='f'
    elif t!='f' and re.search(r'atacad|atacarejo|\bassa[ií]\b|\btenda\b|makro|sam.?s club|\bfort\b',n,re.I):t='a'
    elif t=='a':t='m'
    k=(round(y,2),round(x,2));dup=False
    for i in(-1,0,1):
        for j in(-1,0,1):
            for N,Y,X in viz[(round(k[0]+i/100,2),round(k[1]+j/100,2))]:
                d=math.hypot((Y-y)*111320,(X-x)*111320*math.cos(math.radians(y)))
                if d<250 and(N in nucleo(n) or nucleo(n) in N):dup=True
    if dup:fora+=1;continue
    viz[k].append((nucleo(n),y,x))
    rua=re.sub(r'\s+',' ',a or '').strip()[:48]
    G[(math.floor(y*2),math.floor(x*2))].append([id.replace('-','')[:12],n,rua,round(y,5),round(x,5),t])
os.makedirs(OUT,exist_ok=True)
for f in os.listdir(OUT):
    if f.endswith('.json'):os.remove(os.path.join(OUT,f))
tam=[]
for(k,l),v in G.items():
    s=json.dumps(v,ensure_ascii=False,separators=(',',':'));tam.append(len(s.encode()));open(os.path.join(OUT,f'{k}_{l}.json'),'w').write(s)
print(R,sum(map(len,G.values())),'lugares,',len(G),'arquivos,',fora,'descartados,',sum(tam)//1000,'kB, maior',max(tam)//1000,'kB')
print(collections.Counter(p[5] for v in G.values() for p in v))
ids=[p[0] for v in G.values() for p in v];print('códigos repetidos',len(ids)-len(set(ids)))
