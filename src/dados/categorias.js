// Dados de cada categoria: carro, regras, pneus e pontuação. Nada de lógica aqui.
// bote: quanto a mais de força e a menos de arrasto o carro tem quando tenta a passagem na reta (padrão .2).
// Potência em W, massa em kg (com piloto, sem combustível), CdA/ClA em m².
const P25=[25,18,15,12,10,8,6,4,2,1];
export const PNEUS={
  S:{nome:'Macio',cor:'#ff4a4a',grip:1.022,vida:17,topt:92,agua:0},
  M:{nome:'Médio',cor:'#ffd23b',grip:1.007,vida:27,topt:97,agua:0},
  H:{nome:'Duro',cor:'#f4f4f0',grip:.994,vida:41,topt:102,agua:0},
  I:{nome:'Intermediário',cor:'#44d17a',grip:.955,vida:27,topt:72,agua:.38},
  W:{nome:'Chuva',cor:'#4f9dff',grip:.90,vida:32,topt:62,agua:.95}
};
export const CATEGORIAS={
 f1:{id:'f1',bote:.27,nome:'Fórmula 1',curto:'F1',massa:785,ice:415e3,ele:350e3,bateria:4e6,regen:350e3,cda:1.18,cdaR:.80,cla:3.75,claR:2.0,mu:1.74,L:3.4,peso:.455,h:.28,
  marchas:[96,137,175,213,252,291,330,368],rpm:12200,cil:6,consumo:.0208,freio:46e3,aeroAtiva:true,ultrapassagem:true,pneus:['S','M','H','I','W'],troca:2.3,
  pontos:P25,pontosSprint:[8,7,6,5,4,3,2,1],quali:'q123',sprint:.25,obrigaTroca:true,desenvolve:true,somBase:1,cor:'#e23b2e',desc:'Energia híbrida, aerodinâmica ativa e desenvolvimento do carro.'},
 f2:{id:'f2',bote:.24,margem:0.99,nome:'Fórmula 2',curto:'F2',massa:795,ice:462e3,ele:0,bateria:0,regen:0,cda:1.12,cdaR:.96,cla:2.95,claR:2.6,mu:1.62,L:3.135,peso:.45,h:.29,
  marchas:[102,146,188,228,268,308],rpm:8800,cil:6,consumo:.026,freio:38e3,drs:true,pneus:['S','M','H','W'],troca:3.4,
  pontos:P25,pontosSprint:[10,8,6,5,4,3,2,1],quali:'unica',corridas:['curta','principal'],obrigaTroca:true,iguais:true,cor:'#2f7de1',desc:'Carros iguais, corrida curta e principal, com pit stop.'},
 f3:{id:'f3',bote:.25,direto:true,margem:0.985,nome:'Fórmula 3',curto:'F3',massa:673,ice:283e3,ele:0,bateria:0,regen:0,cda:.98,cdaR:.86,cla:2.35,claR:2.1,mu:1.56,L:2.88,peso:.445,h:.29,
  marchas:[98,138,176,212,248,284],rpm:8000,cil:6,consumo:.016,freio:30e3,drs:true,pneus:['M','H','W'],troca:12,
  pontos:P25,pontosSprint:[10,9,8,7,6,5,4,3,2,1],quali:'unica',corridas:['curta','principal'],iguais:true,cor:'#8a5bd6',desc:'Carros iguais. Categoria de entrada, com asa móvel e muito vácuo.'},
 f4:{id:'f4',bote:.32,direto:true,margem:0.955,nome:'Fórmula 4',curto:'F4',massa:570,ice:132e3,ele:0,bateria:0,regen:0,cda:.86,cdaR:.86,cla:1.15,claR:1.15,mu:1.45,L:2.75,peso:.44,h:.30,
  marchas:[78,112,145,176,205,234],rpm:6800,cil:4,consumo:.008,freio:21e3,pneus:['M','W'],troca:14,
  pontos:P25,pontosSprint:[10,8,6,5,4,3,2,1],quali:'unica',corridas:['curta','principal'],iguais:true,cor:'#1f9d61',desc:'Carros iguais, pouca asa e corridas disputadas. O primeiro passo.'},
 fe:{id:'fe',bote:.24,margem:0.955,nome:'Fórmula E',curto:'FE',massa:860,ice:0,ele:300e3,bateria:0,regen:420e3,eletrico:true,ataquePot:50e3,ataqueDur:[240,2],cda:.98,cdaR:.98,cla:1.35,claR:1.35,mu:1.38,L:2.97,peso:.47,h:.29,tracaoTotal:true,
  marchas:[330],rpm:19000,cil:0,consumo:0,freio:30e3,pneus:['M','W'],troca:16,semParada:true,
  pontos:P25,pontosPole:3,quali:'unica',corridas:['principal'],iguais:true,ruas:true,cor:'#12a5b0',desc:'Circuitos de rua, bateria, regeneração e modo de ataque.'},
 // carros de época, usados nos Desafios
 anos60:{id:'anos60',margem:0.90,nome:'Fórmula dos anos 60',curto:'60',massa:560,ice:300e3,ele:0,bateria:0,regen:0,cda:.78,cdaR:.78,cla:.05,claR:.05,mu:1.18,L:2.42,peso:.42,h:.33,
  marchas:[110,152,195,240,290],rpm:9800,cil:8,consumo:.02,freio:17e3,pneus:['H','W'],troca:30,pontos:[9,6,4,3,2,1],iguais:true,epoca:1967,cor:'#1f7a45',desc:'Sem asas, pneus estreitos e muita derrapagem.'},
 anos80:{id:'anos80',margem:0.985,nome:'Fórmula dos anos 80',curto:'80',massa:610,ice:720e3,ele:0,bateria:0,regen:0,cda:1.3,cdaR:1.3,cla:2.5,claR:2.5,mu:1.5,L:2.8,peso:.41,h:.31,
  marchas:[105,150,195,240,290,340],rpm:11500,cil:6,consumo:.034,freio:30e3,pneus:['S','H','W'],troca:8,pontos:[9,6,4,3,2,1],iguais:true,epoca:1986,cor:'#c9a227',desc:'Turbo brutal e asas enormes.'},
 anos2000:{id:'anos2000',nome:'Fórmula dos anos 2000',curto:'00',massa:620,ice:670e3,ele:0,bateria:0,regen:0,cda:1.12,cdaR:1.12,cla:3.3,claR:3.3,mu:1.66,L:3.05,peso:.45,h:.28,
  marchas:[108,150,192,234,276,318,360],rpm:18800,cil:10,consumo:.033,freio:42e3,pneus:['S','H','I','W'],troca:7,pontos:[10,8,6,5,4,3,2,1],iguais:true,epoca:2004,cor:'#d8432f',desc:'Dez cilindros a quase 19 mil giros.'},
 futuro:{id:'futuro',nome:'Fórmula do futuro',curto:'FX',massa:640,ice:0,ele:1000e3,bateria:0,regen:900e3,eletrico:true,cda:.95,cdaR:.62,cla:4.6,claR:2.4,mu:1.95,L:3.2,peso:.48,h:.22,tracaoTotal:true,aeroAtiva:true,
  marchas:[440],rpm:24000,cil:0,consumo:0,freio:60e3,pneus:['S','W'],troca:2,semParada:true,pontos:[10,8,6,5,4,3,2,1],iguais:true,epoca:2060,cor:'#6c5ce7',desc:'Mil quilowatts, chão ativo e aderência absurda.'}
};
export const ESCADA=['f4','f3','f2','f1'];
