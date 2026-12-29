// História real, atualizada até dezembro de 2026. Campeões da F1: ano, piloto, país, equipe do piloto, campeã de construtores (desde 1958)
const t=`1950|Giuseppe Farina|IT|Alfa Romeo|
1951|Juan Manuel Fangio|AR|Alfa Romeo|
1952|Alberto Ascari|IT|Ferrari|
1953|Alberto Ascari|IT|Ferrari|
1954|Juan Manuel Fangio|AR|Maserati e Mercedes|
1955|Juan Manuel Fangio|AR|Mercedes|
1956|Juan Manuel Fangio|AR|Ferrari|
1957|Juan Manuel Fangio|AR|Maserati|
1958|Mike Hawthorn|GB|Ferrari|Vanwall
1959|Jack Brabham|AU|Cooper|Cooper
1960|Jack Brabham|AU|Cooper|Cooper
1961|Phil Hill|US|Ferrari|Ferrari
1962|Graham Hill|GB|BRM|BRM
1963|Jim Clark|GB|Lotus|Lotus
1964|John Surtees|GB|Ferrari|Ferrari
1965|Jim Clark|GB|Lotus|Lotus
1966|Jack Brabham|AU|Brabham|Brabham
1967|Denny Hulme|NZ|Brabham|Brabham
1968|Graham Hill|GB|Lotus|Lotus
1969|Jackie Stewart|GB|Matra|Matra
1970|Jochen Rindt|AT|Lotus|Lotus
1971|Jackie Stewart|GB|Tyrrell|Tyrrell
1972|Emerson Fittipaldi|BR|Lotus|Lotus
1973|Jackie Stewart|GB|Tyrrell|Lotus
1974|Emerson Fittipaldi|BR|McLaren|McLaren
1975|Niki Lauda|AT|Ferrari|Ferrari
1976|James Hunt|GB|McLaren|Ferrari
1977|Niki Lauda|AT|Ferrari|Ferrari
1978|Mario Andretti|US|Lotus|Lotus
1979|Jody Scheckter|ZA|Ferrari|Ferrari
1980|Alan Jones|AU|Williams|Williams
1981|Nelson Piquet|BR|Brabham|Williams
1982|Keke Rosberg|FI|Williams|Ferrari
1983|Nelson Piquet|BR|Brabham|Ferrari
1984|Niki Lauda|AT|McLaren|McLaren
1985|Alain Prost|FR|McLaren|McLaren
1986|Alain Prost|FR|McLaren|Williams
1987|Nelson Piquet|BR|Williams|Williams
1988|Ayrton Senna|BR|McLaren|McLaren
1989|Alain Prost|FR|McLaren|McLaren
1990|Ayrton Senna|BR|McLaren|McLaren
1991|Ayrton Senna|BR|McLaren|McLaren
1992|Nigel Mansell|GB|Williams|Williams
1993|Alain Prost|FR|Williams|Williams
1994|Michael Schumacher|DE|Benetton|Williams
1995|Michael Schumacher|DE|Benetton|Benetton
1996|Damon Hill|GB|Williams|Williams
1997|Jacques Villeneuve|CA|Williams|Williams
1998|Mika Häkkinen|FI|McLaren|McLaren
1999|Mika Häkkinen|FI|McLaren|Ferrari
2000|Michael Schumacher|DE|Ferrari|Ferrari
2001|Michael Schumacher|DE|Ferrari|Ferrari
2002|Michael Schumacher|DE|Ferrari|Ferrari
2003|Michael Schumacher|DE|Ferrari|Ferrari
2004|Michael Schumacher|DE|Ferrari|Ferrari
2005|Fernando Alonso|ES|Renault|Renault
2006|Fernando Alonso|ES|Renault|Renault
2007|Kimi Räikkönen|FI|Ferrari|Ferrari
2008|Lewis Hamilton|GB|McLaren|Ferrari
2009|Jenson Button|GB|Brawn|Brawn
2010|Sebastian Vettel|DE|Red Bull Racing|Red Bull Racing
2011|Sebastian Vettel|DE|Red Bull Racing|Red Bull Racing
2012|Sebastian Vettel|DE|Red Bull Racing|Red Bull Racing
2013|Sebastian Vettel|DE|Red Bull Racing|Red Bull Racing
2014|Lewis Hamilton|GB|Mercedes|Mercedes
2015|Lewis Hamilton|GB|Mercedes|Mercedes
2016|Nico Rosberg|DE|Mercedes|Mercedes
2017|Lewis Hamilton|GB|Mercedes|Mercedes
2018|Lewis Hamilton|GB|Mercedes|Mercedes
2019|Lewis Hamilton|GB|Mercedes|Mercedes
2020|Lewis Hamilton|GB|Mercedes|Mercedes
2021|Max Verstappen|NL|Red Bull Racing|Mercedes
2022|Max Verstappen|NL|Red Bull Racing|Red Bull Racing
2023|Max Verstappen|NL|Red Bull Racing|Red Bull Racing
2024|Max Verstappen|NL|Red Bull Racing|McLaren
2025|Lando Norris|GB|McLaren|McLaren
2026|Kimi Antonelli|IT|Mercedes|Mercedes`;
const le=s=>s.trim().split('\n').map(l=>{const[ano,p,pais,eq,cons]=l.split('|');return{ano,p,pais,eq,cons}});
export const CAMPEOES={
 f1:le(t),
 f2:le(`2017|Charles Leclerc|MC|Prema Racing
2018|George Russell|GB|ART Grand Prix
2019|Nyck de Vries|NL|ART Grand Prix
2020|Mick Schumacher|DE|Prema Racing
2021|Oscar Piastri|AU|Prema Racing
2022|Felipe Drugovich|BR|MP Motorsport
2023|Théo Pourchaire|FR|ART Grand Prix
2024|Gabriel Bortoleto|BR|Invicta Racing
2025|Leonardo Fornaroli|IT|Invicta Racing
2026|Alex Dunne|IE|Rodin Motorsport`),
 f3:le(`2019|Robert Shwartzman|RU|Prema Racing
2020|Oscar Piastri|AU|Prema Racing
2021|Dennis Hauger|NO|Prema Racing
2022|Victor Martins|FR|ART Grand Prix
2023|Gabriel Bortoleto|BR|Trident
2024|Leonardo Fornaroli|IT|Trident
2025|Rafael Câmara|BR|Trident
2026|Ugo Ugochukwu|US|Campos Racing`),
 fe:le(`2014–15|Nelson Piquet Jr.|BR|China Racing / NEXTEV TCR|Renault e.dams
2015–16|Sébastien Buemi|CH|Renault e.dams|Renault e.dams
2016–17|Lucas di Grassi|BR|Abt Audi|Renault e.dams
2017–18|Jean-Éric Vergne|FR|Techeetah|Audi Sport Abt
2018–19|Jean-Éric Vergne|FR|DS Techeetah|DS Techeetah
2019–20|António Félix da Costa|PT|DS Techeetah|DS Techeetah
2020–21|Nyck de Vries|NL|Mercedes-EQ|Mercedes-EQ
2021–22|Stoffel Vandoorne|BE|Mercedes-EQ|Mercedes-EQ
2022–23|Jake Dennis|GB|Andretti|Envision Racing
2023–24|Pascal Wehrlein|DE|Porsche|Jaguar TCS Racing
2024–25|Oliver Rowland|GB|Nissan|Porsche
2025–26|Pascal Wehrlein|DE|Porsche|Jaguar TCS Racing`)};
// Recordes reais: [título, até quando, linhas]. A lista com `vivo` soma o que acontece no mundo do jogo.
const F='o fim de 2026';
export const RECORDES_REAIS={
 f1:[
  {t:'Vitórias',ate:F,vivo:'vit',l:[['Lewis Hamilton',106],['Michael Schumacher',91],['Max Verstappen',76],['Sebastian Vettel',53],['Alain Prost',51],['Ayrton Senna',41],['Fernando Alonso',32],['Nigel Mansell',31],['Jackie Stewart',27],['Jim Clark',25],['Niki Lauda',25]]},
  {t:'Poles',ate:F,l:[['Lewis Hamilton',105],['Michael Schumacher',68],['Ayrton Senna',65],['Sebastian Vettel',57],['Max Verstappen',51],['Jim Clark',33],['Alain Prost',33],['Nigel Mansell',32],['Nico Rosberg',30],['Juan Manuel Fangio',29]]},
  {t:'Pódios',ate:F,l:[['Lewis Hamilton',209],['Michael Schumacher',155],['Max Verstappen',141]]},
  {t:'Voltas mais rápidas',ate:F,l:[['Michael Schumacher',77],['Lewis Hamilton',70],['Kimi Räikkönen',46]]},
  {t:'Corridas',ate:F,l:[['Fernando Alonso',448],['Lewis Hamilton',403],['Kimi Räikkönen',349]]},
  {t:'Pontos na carreira',ate:F,l:[['Lewis Hamilton','5.301,5'],['Max Verstappen','3.780,5'],['Sebastian Vettel','3.098']]},
  {t:'Vitórias em uma temporada',ate:F,l:[['Max Verstappen, 2023',19],['Max Verstappen, 2022',15],['Sebastian Vettel, 2013',13]]},
  {t:'Vitórias seguidas',ate:F,l:[['Max Verstappen',10],['Alberto Ascari',9],['Sebastian Vettel',9]]},
  {t:'Vitórias por equipe',ate:F,l:[['Ferrari',250],['McLaren',206],['Mercedes',144],['Red Bull Racing',135],['Williams',114],['Lotus',79],['Brabham',35],['Renault',35],['Benetton',27],['Tyrrell',23]]},
  {t:'Poles por equipe',ate:F,l:[['Ferrari',255],['McLaren',181],['Mercedes',156],['Williams',128],['Red Bull Racing',115],['Lotus',107],['Renault',51],['Brabham',39]]},
  {t:'Marcas históricas',ate:F,l:[['Campeão mais jovem: Kimi Antonelli, 2026','20 a 68 d'],['Campeão mais velho: Juan Manuel Fangio, 1957','46 a 41 d'],['Vencedor mais jovem: Max Verstappen, Espanha 2016','18 a 228 d'],['Vencedor mais velho: Luigi Fagioli, França 1951','53 a 22 d'],['Pole mais jovem: Kimi Antonelli, China 2026','19 a 201 d'],['Chegada mais apertada: Peter Gethin, Itália 1971','0,01 s']]}],
 f2:[{t:'Vitórias',ate:'o fim de 2025',l:[['Nyck de Vries',8],['Artem Markelov',8],['Felipe Drugovich',8],['Charles Leclerc',7],['George Russell',7],['Frederik Vesti',7],['Oliver Bearman',7]]},
  {t:'Classificação final de 2026',ate:F,l:[['Alex Dunne',242],['Nikola Tsolov',220],['Rafael Câmara',207],['Gabriele Minì',183],['Noel León',168],['Dino Beganovic',161]]}],
 f3:[{t:'Classificação final de 2026',ate:F,l:[['Ugo Ugochukwu',159],['Freddie Slater',145],['Tuukka Taponen',109],['Taito Kato',105],['Théophile Naël',88],['Pedro Clerot',88]]}],
 fe:[{t:'Vitórias',ate:'a temporada 2025–26',l:[['Mitch Evans',16],['Sébastien Buemi',14],['António Félix da Costa',14],['Lucas di Grassi',14],['Sam Bird',12],['Nick Cassidy',12],['Jean-Éric Vergne',11],['Pascal Wehrlein',11]]},
  {t:'Poles',ate:'a temporada 2025–26',l:[['Jean-Éric Vergne',17],['Sébastien Buemi',17],['Pascal Wehrlein',13],['Oliver Rowland',11],['Mitch Evans',11],['Jake Dennis',9]]},
  {t:'Pódios',ate:'a temporada 2025–26',l:[['Lucas di Grassi',42],['Jean-Éric Vergne',39],['Mitch Evans',38],['Sébastien Buemi',36],['António Félix da Costa',32],['Nick Cassidy',30]]},
  {t:'Corridas',ate:'a temporada 2025–26',l:[['Lucas di Grassi',164],['Jean-Éric Vergne',163],['António Félix da Costa',161],['Sébastien Buemi',160]]}]
};
export const FINAL_2026={pilotos:[['Kimi Antonelli','Mercedes',442],['Max Verstappen','Red Bull Racing',341],['George Russell','Mercedes',294],['Lando Norris','McLaren',284],['Lewis Hamilton','Ferrari',283],['Charles Leclerc','Ferrari',262],['Oscar Piastri','McLaren',200],['Isack Hadjar','Red Bull Racing',130],['Liam Lawson','Racing Bulls',91],['Pierre Gasly','Alpine',54],['Arvid Lindblad','Racing Bulls',38],['Franco Colapinto','Alpine',35],['Oliver Bearman','Haas',24],['Gabriel Bortoleto','Audi',15],['Nico Hülkenberg','Audi',14],['Carlos Sainz','Williams',11],['Esteban Ocon','Haas',7],['Fernando Alonso','Aston Martin',7],['Alexander Albon','Williams',5],['Yuki Tsunoda','Racing Bulls',1],['Ryo Hirakawa','Haas',1],['Lance Stroll','Aston Martin',0],['Valtteri Bottas','Cadillac',0],['Sergio Pérez','Cadillac',0],['Rafael Câmara','Haas',0]],
 equipes:[['Mercedes',736],['Ferrari',545],['Red Bull Racing',485],['McLaren',484],['Racing Bulls',116],['Alpine',89],['Haas',32],['Audi',29],['Williams',16],['Aston Martin',7],['Cadillac',0]]};
