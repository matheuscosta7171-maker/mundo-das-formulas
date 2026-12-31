# Gera src/dados/passado.js a partir do F1DB (https://github.com/f1db/f1db, CC BY 4.0).
# Uso: python3 -I ferramentas/passado.py <pasta do f1db> <saída>
import sys,os,re,json,collections
B=os.path.join(sys.argv[1],'src/data');INI=2006;FIM=2026
def rd(p):
    with open(os.path.join(B,p),encoding='utf8') as f:return f.read()
def lista(p): # os arquivos são listas simples de campos; leitor próprio porque o yaml é lento
    if not os.path.exists(os.path.join(B,p)):return[]
    o=[]
    for l in rd(p).split('\n'):
        m=re.match(r'^(- |  )(\w+): ?(.*)$',l)
        if not m:continue
        if m[1]=='- ':o.append({})
        o[-1][m[2]]=m[3].strip().strip('"')
    return o
def ficha(p):return dict(re.findall(r'^(\w+): ?(.*)$',rd(p),re.M))
PAIS={'united-kingdom':'GB','germany':'DE','spain':'ES','finland':'FI','italy':'IT','brazil':'BR','france':'FR','netherlands':'NL','australia':'AU','canada':'CA','mexico':'MX','monaco':'MC','thailand':'TH','japan':'JP','united-states-of-america':'US','argentina':'AR','austria':'AT','poland':'PL','russia':'RU','sweden':'SE','belgium':'BE','switzerland':'CH','colombia':'CO','venezuela':'VE','india':'IN','denmark':'DK','china':'CN','new-zealand':'NZ','south-africa':'ZA','indonesia':'ID','ireland':'IE','hungary':'HU','portugal':'PT'}
GP={'70th-anniversary':'70 Anos da F1','abu-dhabi':'Abu Dhabi','australia':'Austrália','austria':'Áustria','azerbaijan':'Azerbaijão','bahrain':'Bahrein','barcelona-catalunya':'Barcelona-Catalunha','belgium':'Bélgica','brazil':'Brasil','canada':'Canadá','china':'China','eifel':'Eifel','emilia-romagna':'Emília-Romanha','europe':'Europa','france':'França','germany':'Alemanha','great-britain':'Grã-Bretanha','hungary':'Hungria','india':'Índia','italy':'Itália','japan':'Japão','korea':'Coreia do Sul','las-vegas':'Las Vegas','malaysia':'Malásia','mexico':'Cidade do México','miami':'Miami','monaco':'Mônaco','netherlands':'Países Baixos','portugal':'Portugal','qatar':'Catar','russia':'Rússia','sakhir':'Sakhir','san-marino':'San Marino','sao-paulo':'São Paulo','saudi-arabia':'Arábia Saudita','singapore':'Singapura','spain':'Espanha','styria':'Estíria','turkey':'Turquia','tuscany':'Toscana','united-states':'Estados Unidos'}
# pista do jogo (para o desenho do traçado) ou nome da pista que o jogo não tem
PI={'montreal':'ca-1978','melbourne':'au-1953','hungaroring':'hu-1986','catalunya':'es-1991','hockenheimring':'de-1932','suzuka':'jp-1962','bahrain':'bh-2002','silverstone':'gb-1948','indianapolis':'us-1909','shanghai':'cn-2004','magny-cours':'fr-1960','nurburgring':'de-1927','interlagos':'br-1940','imola':'it-1953','sepang':'my-1999','monza':'it-1922','istanbul':'tr-2005','monaco':'mc-1929','spa-francorchamps':'be-1925','marina-bay':'sg-2008','yas-marina':'ae-2009','austin':'us-2012','spielberg':'at-1969','sirius':'ru-2014','mexico-city':'mx-1962','baku':'az-2016','paul-ricard':'fr-1969','mugello':'it-1914','portimao':'pt-2008','jeddah':'sa-2021','zandvoort':'nl-1948','lusail':'qa-2004','miami':'us-2022','las-vegas':'us-2023','madring':'es-2026','fuji':'Fuji','valencia':'Valência','yeongam':'Yeongam','buddh':'Buddh'}
F=[('Batida','collision|accident|spun|spin|crash'),('Freios','brake'),('Câmbio','gearbox|transmission|clutch|driveshaft|differential|driveline'),('Pneu ou roda','punctur|tyre|wheel'),('Suspensão','suspension|track rod|handling'),('Parte elétrica','electr|battery|alternator'),('Motor','engine|power unit|turbo|exhaust|power loss|ers|mgu|oil|fire|overheat|water|coolant|radiator|throttle|fuel|cooling|spark|airbox|pneumatic|misfire|air'),('Hidráulica','hydraul|power steering|steering'),('Aerofólio ou assoalho','wing|undertray|floor|damage|debris'),('Retirou o carro','withdr|retired|illness|injury|unwell|physical')]
def motivo(r):
    pos,x=r['position'],r.get('reasonRetired','').lower()
    if pos=='DSQ':return 1
    if pos in('DNS','DNQ','DNP'):return 2
    if pos=='NC':return 3
    for i,(_,k) in enumerate(F):
        if re.search(k,x):return i+4
    return 0
MOT=['Abandonou','Desclassificado','Não largou','Não completou voltas suficientes']+[a for a,_ in F]
ab='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
D={};E={}
def pil(i):
    if i not in D:
        f=ficha(f'drivers/{i}.yml');pa=f['nationalityCountryId'];D[i]=(len(D),f['name'].replace(' Jr.','') if i=='carlos-sainz-jr' else f['name'],PAIS.get(pa,''),f['abbreviation'])
        if pa not in PAIS:print('país',pa,file=sys.stderr)
    return D[i][0]
def eqp(i):
    if i not in E:E[i]=(len(E),{'red-bull':'Red Bull Racing','rb':'Racing Bulls (RB)'}.get(i) or ficha(f'constructors/{i}.yml')['name'])
    return E[i][0]
T={};sd=collections.defaultdict(lambda:[0]*5);se=collections.defaultdict(lambda:[0]*5) # corridas, vitórias, pódios, poles, títulos
for ano in range(1950,FIM+1):
    dp=lista(f'seasons/{ano}/driver-standings.yml');cp=lista(f'seasons/{ano}/constructor-standings.yml')
    sd[dp[0]['driverId']][4]+=1
    if cp:se[cp[0]['constructorId']][4]+=1
    corr=sorted(os.listdir(os.path.join(B,f'seasons/{ano}/races')));ent=[];ix={};Rs=[]
    for c in corr:
        p=f'seasons/{ano}/races/{c}/';R=lista(p+'race-results.yml');G=lista(p+'starting-grid-positions.yml');Q=lista(p+'qualifying-results.yml');f=ficha(p+'race.yml')
        if not R:print('sem resultado',ano,c,file=sys.stderr);continue
        pole=Q if ano==2022 and lista(p+'sprint-race-results.yml') and Q else G
        vD=set();vE=set()
        for r in R:
            d,e=r['driverId'],r['constructorId'];foi=r['position'] not in('DNS','DNQ','DNP','DNPQ','EX')
            if foi and d not in vD:sd[d][0]+=1;vD.add(d)
            if foi and e not in vE:se[e][0]+=1;vE.add(e)
            if r['position']=='1':
                sd[d][1]+=1
                if ('w',e) not in vE:se[e][1]+=1;vE.add(('w',e))
            if r['position'] in('1','2','3'):sd[d][2]+=1;se[e][2]+=1
        for q in pole:
            if q['position']=='1':sd[q['driverId']][3]+=1;se[q['constructorId']][3]+=1
        if ano<INI:continue
        g={x['driverId']:x['position'] for x in G};s=''
        for r in R:
            k=(pil(r['driverId']),eqp(r['constructorId']))
            if k not in ix:ix[k]=len(ent);ent.append(k)
            gp=r.get('gridPosition') or g.get(r['driverId'],'');gn=int(gp) if gp.isdigit() else 0
            s+=ab[ix[k]]+ab[gn]+('' if r['position'].isdigit() else '-'+ab[motivo(r)])
        v=R[0];pl=next((x for x in pole if x['position']=='1'),None)
        pl=ab[next(i for i,k in enumerate(ent) if k[0]==pil(pl['driverId']))] if pl else ''
        Rs.append('|'.join([GP[f['grandPrixId']],PI[f['circuitId']],f['date'][5:],f['laps'],v.get('time','').split('.')[0],pl,s]))
    if ano>=INI:T[ano]={'e':[x for k in ent for x in k],'p':[x for r in dp for x in(pil(r['driverId']),float(r['points']))],'c':[x for r in cp for x in(eqp(r['constructorId']),float(r['points']))],'r':Rs}
topo=lambda s,n,cr:sorted(((i,*v) for i,v in s.items() if v[4] or v[1]>=1 or v[2]>=cr),key=lambda x:(-x[5],-x[2],-x[3]))[:n]
rd_=[(pil(i),*v) for i,*v in topo(sd,200,8)];re_=[(eqp(i),*v) for i,*v in topo(se,60,8)]
js=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('.0,',',').replace('.0]',']')
with open(sys.argv[2],'w',encoding='utf8') as f:
    f.write(f'// Gerado por ferramentas/passado.py. Dados: F1DB (https://github.com/f1db/f1db), licença CC BY 4.0, convertidos e resumidos.\nexport const PIL={js([list(v[1:]) for v in D.values()])};\nexport const EQP={js([v[1] for v in E.values()])};\nexport const MOTIVOS={js(MOT)};\n// piloto ou equipe, corridas, vitórias, pódios, poles, títulos (desde 1950)\nexport const RPIL={js(rd_)};\nexport const REQP={js(re_)};\n// e: piloto e equipe de cada inscrição; p e c: classificação; r: prova|pista|mês-dia|voltas|tempo|pole|chegada (inscrição, grid, -motivo)\nexport const ANOS={js(T)};\n')
