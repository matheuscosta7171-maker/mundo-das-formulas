import fs from 'fs';
const g=JSON.parse(fs.readFileSync('data/all.geojson'));
const M={ // id:[nome curto, país, ISO, rua, relevo(m), chanceChuva, tempBase, noturna, voltasReais, largura]
'br-1940':['Interlagos','Brasil','BR',0,0,.35,26,0,71,14],'au-1953':['Melbourne','Austrália','AU',1,4,.2,22,0,58,13],'bh-2002':['Sakhir','Bahrein','BH',0,16,.01,29,1,57,15],
'cn-2004':['Xangai','China','CN',0,7,.25,20,0,56,15],'es-1991':['Barcelona','Espanha','ES',0,29,.1,25,0,66,13],'mc-1929':['Mônaco','Mônaco','MC',1,0,.15,22,0,78,11],
'ca-1978':['Montreal','Canadá','CA',1,5,.3,20,0,70,12],'fr-1969':['Le Castellet','França','FR',0,30,.08,28,0,53,13],'at-1969':['Spielberg','Áustria','AT',0,0,.25,23,0,71,13],
'gb-1948':['Silverstone','Reino Unido','GB',0,11,.35,19,0,52,14],'de-1932':['Hockenheim','Alemanha','DE',0,5,.25,22,0,67,14],'hu-1986':['Budapeste','Hungria','HU',0,35,.15,30,0,70,13],
'be-1925':['Spa','Bélgica','BE',0,0,.45,17,0,44,13],'it-1922':['Monza','Itália','IT',0,13,.15,26,0,53,12],'sg-2008':['Singapura','Singapura','SG',1,5,.35,30,1,62,12],
'ru-2014':['Sochi','Rússia','RU',1,4,.15,22,0,53,14],'us-2012':['Austin','Estados Unidos','US',0,0,.15,26,0,56,14],'mx-1962':['Cidade do México','México','MX',0,3,.12,21,0,71,13],
'ae-2009':['Yas Marina','Emirados Árabes','AE',0,10,.01,28,1,58,14],'it-1953':['Ímola','Itália','IT',0,34,.2,21,0,63,12],'de-1927':['Nürburg','Alemanha','DE',0,50,.35,16,0,60,13],
'pt-2008':['Portimão','Portugal','PT',0,29,.15,22,0,66,14],'it-1914':['Mugello','Itália','IT',0,41,.15,27,0,59,14],'my-1999':['Sepang','Malásia','MY',0,20,.5,32,0,56,15],
'tr-2005':['Istambul','Turquia','TR',0,40,.2,24,0,58,14],'nl-1948':['Zandvoort','Países Baixos','NL',0,14,.3,19,0,72,12],'fr-1960':['Magny-Cours','França','FR',0,25,.2,24,0,70,13],
'pt-1972':['Estoril','Portugal','PT',0,25,.15,24,0,70,12],'br-1977':['Jacarepaguá','Brasil','BR',0,3,.25,31,0,61,13],'sa-2021':['Gidá','Arábia Saudita','SA',1,3,.02,28,1,50,12],
'us-2022':['Miami','Estados Unidos','US',1,4,.25,29,0,57,13],'qa-2004':['Lusail','Catar','QA',0,5,.01,27,1,57,14],'es-2026':['Madri','Espanha','ES',1,20,.1,28,0,57,13],
'az-2016':['Baku','Azerbaijão','AZ',1,20,.08,22,0,51,12],'us-2023':['Las Vegas','Estados Unidos','US',1,4,.03,14,1,50,14],'us-1909':['Indianápolis','Estados Unidos','US',0,2,.2,25,0,73,15],
'ar-1952':['Buenos Aires','Argentina','AR',0,3,.2,24,0,72,14],'za-1961':['Joanesburgo','África do Sul','ZA',0,25,.2,25,0,71,13],'jp-1962':['Suzuka','Japão','JP',0,0,.3,20,0,53,12]};
const EL={'br-1940':[[0,0],[240,1],[330,-6],[500,-12],[650,-14],[1350,-24],[1500,-33],[1600,-35],[1850,-22],[2050,-13],[2200,-12],[2300,-16],[2460,-25],[2600,-22],[2720,-20],[2900,-31],[3050,-35],[3210,-37],[3450,-27],[3700,-14],[3950,-5],[4150,-1]],
'be-1925':[[0,0],[250,3],[950,-22],[1150,8],[2250,40],[3000,15],[3700,-20],[4500,-55],[4900,-60],[5900,-30],[6650,-5]],
'at-1969':[[0,0],[350,8],[1200,55],[2050,35],[3000,15],[3700,5]],'us-2012':[[0,0],[330,28],[700,5],[1500,-4],[2400,4],[3600,-2],[4300,6],[5000,2]],
'jp-1962':[[0,0],[450,-9],[700,-10],[1100,2],[1500,14],[1880,23],[2080,19],[2250,11.5],[2420,11],[2560,12],[2700,13],[2900,16],[3150,20],[3600,30],[3950,28],[4300,23],[4600,22],[4800,22],[5000,17],[5230,9],[5600,3]],
'mc-1929':[[0,0],[200,2],[750,40],[1100,28],[1400,5],[1800,6],[2100,0],[2700,2],[3000,2]]};
const CV={'jp-1962':[[520,'Primeira curva'],[950,'S de Suzuka'],[1450,'Dunlop'],[1800,'Subida da Dunlop'],[2130,'Degner'],[2670,'Grampo'],[3000,'Curva 12'],[3600,'Spoon'],[4747,'130R'],[5210,'Chicane'],[5450,'Última curva']],'br-1940':[[290,'S do Senna'],[520,'Curva do Sol'],[950,'Reta Oposta'],[1390,'Descida do Lago'],[2020,'Ferradura'],[2310,'Laranjinha'],[2470,'Pinheirinho'],[2730,'Bico de Pato'],[2920,'Mergulho'],[3220,'Junção'],[3650,'Subida dos Boxes'],[4000,'Arquibancadas']]};
const out=[];
for(const f of g.features){const p=f.properties,m=M[p.id];if(!m)continue;
 const c=f.geometry.coordinates,la=c[0][1]*Math.PI/180;const pts=[];
 for(let i=0;i<c.length-1;i++){pts.push(Math.round((c[i][0]-c[0][0])*111320*Math.cos(la)*10),Math.round(-(c[i][1]-c[0][1])*110680*10))}
 out.push({id:p.id,nome:m[0],pais:m[1],iso:m[2],comprimento:p.length,altitude:p.altitude,inaugurada:p.opened,rua:!!m[3],relevo:m[4],chuva:m[5],temp:m[6],noite:!!m[7],voltas:m[8],largura:m[9],elev:EL[p.id],curvas:CV[p.id],pontos:pts})}
fs.writeFileSync('src/dados/pistas.js','// Traçados: github.com/bacinger/f1-circuits (licença MIT, © 2019-2025 Tomislav Bacinger).\n// "pontos" = x,z em decímetros a partir da linha de chegada. Relevo e largura são aproximados.\nexport const PISTAS=[\n'+out.map(o=>JSON.stringify(o)).join(',\n')+'\n];\n');
console.log(out.length,fs.statSync('src/dados/pistas.js').size)
