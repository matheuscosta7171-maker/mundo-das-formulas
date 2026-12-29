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
'mc-1929':[[0,0],[190,2],[500,24],[800,41],[950,40],[1200,29],[1340,20],[1500,8],[1640,5],[2030,3],[2150,1],[2600,0],[3000,0],[3200,0]]};
const CV={'gb-1948':[[341,'Abbey'],[540,'Farm'],[822,'Village'],[967,'The Loop'],[1170,'Aintree'],[1930,'Brooklands'],[2055,'Luffield'],[2420,'Woodcote'],[3020,'Copse'],[3541,'Maggotts'],[3829,'Becketts'],[4111,'Chapel'],[4973,'Stowe'],[5452,'Vale'],[5590,'Club']],
'be-1925':[[244,'La Source'],[950,'Eau Rouge'],[1133,'Raidillon'],[2370,'Les Combes'],[2955,'Bruxelles'],[3800,'Pouhon'],[4450,'Fagnes'],[4900,'Campus'],[5170,'Stavelot'],[5950,'Blanchimont'],[6640,'Chicane final']],
'it-1922':[[640,'Primeira chicane'],[1000,'Curva Grande'],[1855,'Roggia'],[2288,'Primeira de Lesmo'],[2572,'Segunda de Lesmo'],[3730,'Ascari'],[5000,'Parabolica']],
'es-1991':[[770,'Elf'],[1196,'Renault'],[1602,'Repsol'],[2283,'Seat'],[2780,'Campsa'],[3369,'La Caixa']],'nl-1948':[[442,'Tarzan'],[740,'Gerlach'],[884,'Hugenholtz'],[1777,'Scheivlak'],[3700,'Arie Luyendyk']],
'ca-1978':[[490,'S do Senna'],[2891,'Grampo'],[4125,'Muro dos Campeões']],'az-2016':[[2690,'Subida do castelo']],'es-2026':[[2402,'La Monumental']],'mx-1962':[[3700,'Foro Sol']],'pt-1972':[[3290,'Parabólica Ayrton Senna']],
'it-1953':[[740,'Tamburello'],[1380,'Villeneuve'],[1732,'Tosa'],[2313,'Piratella'],[2790,'Acque Minerali'],[3370,'Variante Alta'],[4200,'Rivazza']],
'it-1914':[[709,'San Donato'],[964,'Luco'],[1080,'Poggio Secco'],[1506,'Materassi'],[1620,'Borgo San Lorenzo'],[1972,'Casanova'],[2143,'Savelli'],[2450,'Arrabbiata 1'],[2699,'Arrabbiata 2'],[3044,'Scarperia'],[3165,'Palagio'],[3681,'Correntaio'],[3940,'Biondetti'],[4550,'Bucine']],'mc-1929':[[215,'Sainte Dévote'],[600,'Beau Rivage'],[800,'Massenet'],[900,'Cassino'],[1130,'Mirabeau'],[1337,'Grampo'],[1420,'Mirabeau de baixo'],[1490,'Portier'],[1750,'Túnel'],[2137,'Chicane do porto'],[2367,'Tabac'],[2560,'Piscina'],[2680,'Piscina, segunda parte'],[2900,'Rascasse'],[2990,'Anthony Noghès']],'jp-1962':[[520,'Primeira curva'],[950,'S de Suzuka'],[1450,'Dunlop'],[1800,'Subida da Dunlop'],[2130,'Degner'],[2670,'Grampo'],[3000,'Curva 12'],[3600,'Spoon'],[4747,'130R'],[5210,'Chicane'],[5450,'Última curva']],'br-1940':[[290,'S do Senna'],[520,'Curva do Sol'],[950,'Reta Oposta'],[1390,'Descida do Lago'],[2020,'Ferradura'],[2310,'Laranjinha'],[2470,'Pinheirinho'],[2730,'Bico de Pato'],[2920,'Mergulho'],[3220,'Junção'],[3650,'Subida dos Boxes'],[4000,'Arquibancadas']]};
// Em Mônaco os dados de origem começam no Cassino; a largada de verdade fica na reta dos boxes, no porto.
// Em Silverstone começam na largada antiga; a de hoje fica entre a Club e a Abbey
function gira(c,fr){const m=c.length-1,D=[0];const q=Math.cos(c[0][1]*Math.PI/180);for(let i=0;i<m;i++)D.push(D[i]+Math.hypot((c[i+1][0]-c[i][0])*q,c[i+1][1]-c[i][1]));const a=fr*D[m];let k=0;while(D[k+1]<a)k++;const t=(a-D[k])/(D[k+1]-D[k]),n=[0,1].map(j=>c[k][j]+(c[k+1][j]-c[k][j])*t);return[n,...c.slice(k+1,m),...c.slice(0,k+1),n]}
const out=[];
for(const f of g.features){const p=f.properties,m=M[p.id];if(!m)continue;
 let c=f.geometry.coordinates;if(p.id==='mc-1929')c=gira(c,2450/3337);if(p.id==='gb-1948')c=gira(c,3130/5891);const la=c[0][1]*Math.PI/180;const pts=[];
 for(let i=0;i<c.length-1;i++){pts.push(Math.round((c[i][0]-c[0][0])*111320*Math.cos(la)*10),Math.round(-(c[i][1]-c[0][1])*110680*10))}
 out.push({id:p.id,nome:m[0],pais:m[1],iso:m[2],comprimento:p.length,altitude:p.altitude,inaugurada:p.opened,rua:!!m[3],relevo:m[4],chuva:m[5],temp:m[6],noite:!!m[7],voltas:m[8],largura:m[9],elev:EL[p.id],ladoBox:p.id==='mc-1929'?1:undefined,curvas:CV[p.id],pontos:pts})}
fs.writeFileSync('src/dados/pistas.js','// Traçados: github.com/bacinger/f1-circuits (licença MIT, © 2019-2025 Tomislav Bacinger).\n// "pontos" = x,z em decímetros a partir da linha de chegada. Relevo e largura são aproximados.\nexport const PISTAS=[\n'+out.map(o=>JSON.stringify(o)).join(',\n')+'\n];\n');
console.log(out.length,fs.statSync('src/dados/pistas.js').size)
