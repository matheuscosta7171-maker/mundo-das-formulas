// Desafios e conquistas
export const DESAFIOS=[
 {id:'segurar',n:'Pneus no fim',d:'Você lidera com pneus muito gastos. Segure a ponta por 5 voltas.',cat:'f1',pista:'br-1940',voltas:5,pos:1,des:.74,semParadas:true,meta:1,dif:60},
 {id:'ultimo',n:'Do fundo ao pódio',d:'Largue em último na Fórmula 3 e chegue entre os três em 8 voltas.',cat:'f3',pista:'it-1922',voltas:8,pos:22,meta:3,dif:55},
 {id:'chuva',n:'Rei da chuva',d:'Vença em Spa com chuva forte, largando em 8º.',cat:'f1',pista:'be-1925',voltas:5,pos:8,clima:'chuva',meta:1,dif:60},
 {id:'rua',n:'Muros de Mônaco',d:'Fórmula E à noite em Mônaco. Suba ao pódio saindo de 10º.',cat:'fe',pista:'mc-1929',voltas:6,pos:10,meta:3,dif:55,hora:'noite'},
 {id:'relogio',n:'Contra o relógio',d:'Volta livre com carro fantasma, em qualquer pista e categoria.',solo:true},
 {id:'e60',n:'Anos 60',d:'Sem asas, em Spa. Vença uma corrida de 4 voltas largando em 6º.',cat:'anos60',pista:'be-1925',voltas:4,pos:6,meta:1,dif:45,hora:'entardecer'},
 {id:'e80',n:'Anos 80',d:'Turbo em Jacarepaguá. Chegue ao pódio saindo de 9º.',cat:'anos80',pista:'br-1977',voltas:5,pos:9,meta:3,dif:50},
 {id:'e00',n:'Anos 2000',d:'Dez cilindros em Interlagos. Vença largando em 5º.',cat:'anos2000',pista:'br-1940',voltas:6,pos:5,meta:1,dif:55},
 {id:'fut',n:'Futuro',d:'Mil quilowatts em Baku, à noite. Vença largando em 7º.',cat:'futuro',pista:'az-2016',voltas:5,pos:7,meta:1,dif:55,hora:'noite'}
];
export function daSemana(R,semana){const r=new R(semana*7919+11),c=r.um(['f1','f2','f3','f4','fe']),p=r.um(c==='fe'?['mc-1929','az-2016','us-2023','sa-2021','sg-2008']:['br-1940','it-1922','be-1925','gb-1948','at-1969','es-1991','hu-1986','nl-1948','us-2012']),pos=r.int(8,20),meta=r.um([1,3,5]);return{id:'semana'+semana,semana:true,cat:c,pista:p,voltas:r.int(4,8),pos,meta,clima:r.um(['seco','seco','instavel','chuva']),dif:r.int(50,75)}}
export const CONQUISTAS=[
 ['vitoria1','Primeira vitória','Vença uma corrida.',s=>s.vit>=1],['vitoria10','Dez vitórias','Vença 10 corridas.',s=>s.vit>=10],['podio5','Lugar cativo','Suba ao pódio 5 vezes.',s=>s.pod>=5],['pole1','Volta perfeita','Conquiste uma pole position.',s=>s.pol>=1],['manual1','Mãos no volante','Termine uma corrida no modo Manual.',s=>s.manual>=1],
 ['limpa','Corrida limpa','Termine uma corrida sem danos nem punições.',s=>s.limpa>=1],['remontada','Remontada','Ganhe 10 posições em uma corrida.',s=>s.ganho>=10],['chuva','Pé na água','Vença com a pista molhada.',s=>s.vchuva>=1],['desafio1','Aceito o desafio','Complete um desafio.',s=>s.des>=1],['desafiotodos','Colecionador','Complete oito desafios.',s=>s.des>=8],['momento1','Viajante do tempo','Repita um momento histórico.',s=>s.mom>=1],['momentos5','Livro de história','Repita cinco momentos históricos.',s=>s.mom>=5],['titulo','Campeão','Conquiste um campeonato no Modo Jogador.',s=>s.tit>=1],['f1','Cheguei lá','Assine com uma equipe de Fórmula 1.',s=>s.f1>=1],['chefe','Do volante ao muro','Transforme seu piloto em chefe de equipe.',s=>s.chefe>=1],['construtor','Mundial de equipes','Vença o mundial de equipes no Modo Carreira.',s=>s.tiq>=1]
];
