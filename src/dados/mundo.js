// Equipes, pilotos e carros reais das temporadas 2026 e 2027 (dados de dezembro de 2026).
// As notas são uma estimativa do jogo, feita a partir dos resultados de 2026.
// equipe F1: id,nome,sigla,país,cor,cor2,motor,aero,chassi,confiabilidade,patrocinador,carro,unidade de potência
export const EQUIPES_F1=[
 ['mercedes','Mercedes','MER','DE','#00c9b1','#101418',95,94,93,90,'Petronas','W17 (modelo de 2026)','Mercedes'],
 ['redbull','Red Bull Racing','RBR','AT','#1d2f6f','#f5c518',93,93,92,88,'Oracle','RB22 (modelo de 2026)','Red Bull Ford'],
 ['ferrari','Ferrari','FER','IT','#d9001b','#fff3d6',92,93,92,90,'HP','SF-27','Ferrari'],
 ['mclaren','McLaren','MCL','GB','#ff8000','#17191c',95,93,92,87,'Mastercard','MCL41','Mercedes'],
 ['racingbulls','Racing Bulls','RCB','IT','#e9eefb','#1f49d8',91,83,84,85,'Visa Cash App','VCARB 03 (modelo de 2026)','Red Bull Ford'],
 ['alpine','Alpine','ALP','FR','#0a78d1','#ff7ac0',93,81,81,83,'Gucci','A527','Mercedes'],
 ['haas','Haas','HAA','US','#d8dbde','#c8102e',89,79,79,82,'Toyota Gazoo Racing','VF-26 (modelo de 2026)','Ferrari'],
 ['audi','Audi','AUD','DE','#3a3f45','#f50537',82,80,81,79,'Revolut','R26 (modelo de 2026)','Audi'],
 ['williams','Williams','WIL','GB','#1657d0','#dff1ff',93,76,77,82,'Atlassian','FW50','Mercedes'],
 ['aston','Aston Martin','AMR','GB','#00665e','#cedc00',78,80,79,75,'Aramco','AMR27','Honda'],
 ['cadillac','Cadillac','CAD','US','#14161a','#e6e6e8',88,75,75,78,'TWG','MAC-26 (modelo de 2026)','Ferrari']
].map(([id,nome,sigla,pais,cor,cor2,motor,aero,chassi,conf,pat,carro,up])=>({id,nome,sigla,pais,cor,cor2,motor,aero,chassi,conf,patrocinador:pat,carro,up}));
const at=(v)=>({vel:v[0],agr:v[1],cons:v[2],larg:v[3],def:v[4],pneus:v[5],chuva:v[6]});
// real = números da carreira na F1 até o fim de 2026: vitórias, poles e títulos
export const PILOTOS_F1=[
 ['Kimi Antonelli','ANT','IT',12,20,'mercedes',[96,80,90,82,85,88,88],2027,[10,7,1]],['George Russell','RUS','GB',63,29,'mercedes',[94,78,89,86,85,85,87],2027,[8,13,0]],
 ['Max Verstappen','VER','NL',3,29,'redbull',[97,92,94,88,95,91,97],2030,[76,51,4]],['Isack Hadjar','HAD','FR',6,22,'redbull',[90,80,81,82,79,79,83],2027,[0,1,0]],
 ['Charles Leclerc','LEC','MC',16,29,'ferrari',[95,80,89,85,87,87,82],2028,[9,27,0]],['Lewis Hamilton','HAM','GB',44,42,'ferrari',[91,74,91,84,88,93,95],2027,[106,105,7]],
 ['Lando Norris','NOR','GB',4,27,'mclaren',[95,72,90,80,82,90,88],2030,[14,20,1]],['Oscar Piastri','PIA','AU',81,26,'mclaren',[92,74,88,84,83,87,79],2028,[9,6,0]],
 ['Liam Lawson','LAW','NZ',30,25,'racingbulls',[88,88,83,83,88,80,80],2027,[0,0,0]],['Arvid Lindblad','LIN','GB',41,19,'racingbulls',[86,84,76,81,78,75,77],2027,[0,0,0]],
 ['Pierre Gasly','GAS','FR',10,31,'alpine',[89,76,86,83,86,82,90],2028,[1,1,0]],['Franco Colapinto','COL','AR',43,23,'alpine',[85,82,79,82,79,77,78],2027,[0,0,0]],
 ['Oliver Bearman','BEA','GB',87,21,'haas',[88,85,79,84,81,78,79],2027,[0,0,0]],['Rafael Câmara','CAM','BR',50,21,'haas',[85,78,79,80,76,76,82],2028,[0,0,0]],
 ['Nico Hülkenberg','HUL','DE',27,39,'audi',[86,66,88,80,83,83,92],2027,[0,1,0]],['Gabriel Bortoleto','BOR','BR',5,22,'audi',[88,76,83,83,80,81,83],2027,[0,0,0]],
 ['Carlos Sainz','SAI','ES',55,32,'williams',[90,76,87,83,87,87,82],2028,[4,6,0]],['Alexander Albon','ALB','TH',23,31,'williams',[87,72,85,82,84,86,80],2027,[0,0,0]],
 ['Fernando Alonso','ALO','ES',14,45,'aston',[90,86,91,91,95,89,90],2027,[32,22,2]],['Lance Stroll','STR','CA',18,28,'aston',[81,72,75,85,73,75,83],2027,[0,1,0]],
 ['Sergio Pérez','PER','MX',11,37,'cadillac',[84,78,80,79,86,91,79],2029,[6,3,0]],['Valtteri Bottas','BOT','FI',77,37,'cadillac',[86,60,88,74,78,85,78],2027,[10,20,0]]
].map(([nome,sigla,pais,numero,idade,equipe,a,ate,real])=>({id:'p_'+sigla.toLowerCase(),nome,sigla,pais,numero,idade,equipe,at:at(a),ate,real}));
// F2, F3 e Fórmula E. Pilotos: nome,sigla,país,número,idade,nota. Lugares ainda sem anúncio ficam vazios e o jogo completa com um piloto inventado.
export const EQUIPES_REAIS={
 f2:[
  ['campos','Campos Racing','#f2b705','#1a1a1a',1,[['Ugo Ugochukwu','UGO','US',1,19,82],['Théophile Naël','NAE','FR',2,19,79]]],
  ['rodin','Rodin Motorsport','#d6b25e','#101010',.8,[['Brando Badoer','BAD','IT',3,20,78],['Noel León','LEO','MX',4,22,82]]],
  ['invicta','Invicta Racing','#e8e8ea','#d4af37',.8,[['Freddie Slater','SLA','GB',5,18,81],['Noah Strømsted','STM','DK',6,19,78]]],
  ['mp','MP Motorsport','#ff6a13','#0f1c3f',.6,[['Laurens van Hoepen','VHO','NL',7,21,81],['Martinius Stenshorne','STE','NO',8,20,81]]],
  ['dams','DAMS Lucas Oil','#1650c8','#ffffff',.4,[['Sebastián Montoya','MON','CO',9,21,78],['Hiyu Yamakoshi','YAM','JP',10,20,77]]],
  ['art','ART Grand Prix','#f4f4f4','#d1132f',.3,[['Tuukka Taponen','TAP','FI',11,20,80],['Tasanapol Inthraphuvasak','INT','TH',12,21,80]]],
  ['trident','Trident','#0c2f86','#e4002b',.1,[['James Wharton','WHA','AU',14,20,76],['John Bennett','BEN','GB',15,23,77]]],
  ['hitech','Hitech','#c4c9ce','#d6001c',.4,[['Joshua Dürksen','DUR','PY',16,23,81],['Roman Bilinski','BIL','PL',17,22,77]]],
  ['var','Van Amersfoort Racing','#ff5a00','#12233f',-.2,[['Mari Boya','BOY','ES',20,22,77],['Rafael Villagómez','VIL','MX',21,25,77]]],
  ['prema','Prema Racing','#e10613','#ffffff',.1,[['Sho Tsuboi','TSU','JP',22,31,79],['Nicola Lacorte','LAC','IT',23,19,75]]],
  ['ln4','LN4 Fusion','#c7ff1a','#15151a',-.2,[['Oliver Goethe','GOE','DE',25,22,79]]]],
 f3:[
  ['campos','Campos Racing','#f2b705','#1a1a1a',1,[['Salim Hanna','HAN','CO',1,18,70],['Ernesto Rivera','RIV','MX',2,18,77]]],
  ['trident','Trident','#0c2f86','#e4002b',.8,[['Kean Nakamura-Berta','NAK','GB',4,19,76],['Sebastian Wheldon','WHE','US',5,18,73]]],
  ['mp','MP Motorsport','#ff6a13','#0f1c3f',.6,[['Matteo De Palo','PAL','IT',7,19,73],['Maciej Gładysz','GLA','PL',8,19,76]]],
  ['art','ART Grand Prix','#f4f4f4','#d1132f',.5,[['Taito Kato','KAT','JP',10,19,78],['Emanuele Olivieri','OLI','IT',11,18,72]]],
  ['var','Van Amersfoort Racing','#ff5a00','#12233f',.4,[['Rashid Al Dhaheri','ALD','AE',14,18,73],['Yevan David','DAV','LK',15,19,74]]],
  ['rodin','Rodin Motorsport','#d6b25e','#101010',.7,[['Pedro Clerot','CLE','BR',17,20,77],['Alessandro Giusti','GIU','FR',18,20,75]]],
  ['prema','Prema Racing','#e10613','#ffffff',.5,[['Jin Nakamura','NKM','JP',20,20,76],['Alex Powell','POW','US',21,19,74]]],
  ['hitech','Hitech','#c4c9ce','#d6001c',.1,[['Keanu Al Azhari','ALZ','AE',23,19,73],['Kanato Le','LEK','JP',24,20,74]]],
  ['dams','DAMS Lucas Oil','#1650c8','#ffffff',.0,[['Nandhavud Bhirombhakdi','BHI','TH',26,20,72],['Alexander Abkhazava','ABK','GB',27,18,71]]],
  ['ln4','LN4 Fusion','#c7ff1a','#15151a',-.1,[['James Egozi','EGO','US',29,19,73],['Gabriel Gomez','GOM','BR',30,20,73]]]],
 f4:[ // equipes da F4 Italiana de 2026; os pilotos são inventados porque os reais são menores de idade
  ['usracing','US Racing','#0a3fa8','#ffffff',1,[]],['prema','Prema Racing','#e10613','#ffffff',.9,[]],['var','Van Amersfoort Racing','#ff5a00','#12233f',.5,[]],['race','R-ace GP','#ffd400','#1b1b1b',.5,[]],
  ['phm','PHM Racing','#161616','#e6e6e6',.2,[]],['trident','Trident Motorsport','#0c2f86','#e4002b',.3,[]],['jenzer','Jenzer Motorsport','#35a84c','#f5f5f5',.1,[]],['cram','Cram Motorsport','#b0122b','#f0c808',-.2,[]],
  ['akm','AKM Motorsport','#3fa7d6','#0f1c3f',-.2,[]],['maffi','Maffi Racing','#7b2cbf','#ffffff',-.5,[]],['pa','PA Racing','#e76f51','#264653',-.5,[]]],
 fe:[
  ['porsche','Porsche','#6f1d3a','#f2f2f2',1,[['Pascal Wehrlein','WEH','DE',1,32,89],['Nico Müller','MUL','CH',51,35,84]],'975 RSE'],
  ['jaguar','Jaguar TCS Racing','#101418','#c9a24b',1,[['Stoffel Vandoorne','VAN','BE',5,35,85],['António Félix da Costa','DAC','PT',13,35,87]],'I-Type 08'],
  ['nissan','Nissan','#e23b5a','#f3c6cf',.7,[['Zane Maloney','MAL','BB',22,23,81],['Oliver Rowland','ROW','GB',23,34,88]],'e-4ORCE 06'],
  ['citroen','Citroën Racing','#d8262c','#ffffff',.5,[['Jean-Éric Vergne','JEV','FR',25,36,86],['Nick Cassidy','CAS','NZ',37,32,88]],'ë-CX'],
  ['andretti','Andretti','#c81d3a','#11203f',.5,[['Jake Dennis','DEN','GB',27,31,87],['Felipe Drugovich','DRU','BR',28,26,83]],'Nissan e-4ORCE 06'],
  ['mahindra','Mahindra Racing','#c8102e','#f5f5f5',.6,[['Nyck de Vries','DEV','NL',21,32,85],['Edoardo Mortara','MOR','CH',48,40,86]],'M13Electro'],
  ['opel','Opel GSE','#f7e600','#1a1a1a',.4,[['Mitch Evans','EVA','NZ',4,32,88],['Théo Pourchaire','POU','FR',12,23,81]],'GSE 27FE'],
  ['envision','Envision','#00b140','#0e2b1c',.3,[['Maximilian Günther','GUN','DE',7,29,84],['Zak O\'Sullivan','OSU','GB',15,22,79]],'Jaguar I-Type 08'],
  ['kiro','Cupra Kiro','#a56a4a','#14181c',.3,[['Pepe Martí','MAR','ES',3,21,81],['Jake Hughes','HUG','GB',33,32,82]],'Porsche 975 RSE'],
  ['lola','Lola','#1f3b8f','#ffd100',-.1,[['Enzo Fittipaldi','FIT','BR',11,25,79],['Robert Shwartzman','SHW','IL',35,27,81]],'T004'],
  ['zero','Fortescue Zero Racing','#24303c','#ff5f1f',.1,[['Dan Ticktum','TIC','GB',20,27,84]],'Jaguar I-Type 08'],
  ['fusion','Fusion','#1bb6c1','#1a1330',-.2,[['Ayhancan Güven','GUV','TR',90,29,78]],'Porsche 975 RSE']]
};
// Pilotos em atividade sem vaga de titular para 2027 nas categorias do jogo (notícias até dezembro de 2026): nome,sigla,país,número,idade,nota,números na F1,situação
export const LIVRES_REAIS=[
 ['Esteban Ocon','OCO','FR',31,30,82,[1,0,0],'Saiu da Haas no fim de 2026'],['Yuki Tsunoda','TSO','JP',22,26,82,[0,0,0],'Era reserva da Red Bull, sem programa anunciado'],
 ['Zhou Guanyu','ZHO','CN',24,27,78,[0,0,0],'Foi reserva da Cadillac em 2026'],['Nikola Tsolov','TSV','BG',18,20,81,[0,0,0],'Reserva da Red Bull, sem vaga de titular'],
 ['Leonardo Fornaroli','FOR','IT',61,22,80,[0,0,0],'Reserva da McLaren, sem vaga de titular'],['Luke Browning','BRO','GB',46,24,80,[0,0,0],'Reserva da Williams, sem vaga de titular'],
 ['Dino Beganovic','BEG','SE',38,22,79,[0,0,0],'Reserva da Ferrari, sem vaga de titular'],['Gabriele Minì','MIN','IT',47,21,79,[0,0,0],'Terminou a passagem pela Fórmula 2'],
 ['Kush Maini','MAI','IN',49,26,76,[0,0,0],'Terminou a passagem pela Fórmula 2'],['Ritomo Miyata','MIY','JP',37,27,76,[0,0,0],'Terminou a passagem pela Fórmula 2'],
 ['Taylor Barnard','BAR','GB',58,22,83,[0,0,0],'Ficou sem equipe quando a DS Penske deixou a Fórmula E'],['Norman Nato','NAT','FR',17,34,82,[0,0,0],'Saiu da Nissan na Fórmula E'],
 ['Joel Eriksson','ERI','SE',56,28,80,[0,0,0],'Ficou sem vaga na Fórmula E']];
export const CARROS_CAT={f2:'Dallara F2 2024',f3:'Dallara F3 2025',f4:'Tatuus F4 T-421',fe:'Gen4'};
export const PAISES={BR:'Brasil',GB:'Reino Unido',IT:'Itália',FR:'França',ES:'Espanha',DE:'Alemanha',NL:'Países Baixos',JP:'Japão',AU:'Austrália',US:'Estados Unidos',MX:'México',AR:'Argentina',FI:'Finlândia',CA:'Canadá',PT:'Portugal',AT:'Áustria',BE:'Bélgica',CH:'Suíça',SE:'Suécia',DK:'Dinamarca',NZ:'Nova Zelândia',CN:'China',IN:'Índia',TH:'Tailândia',MC:'Mônaco',ZA:'África do Sul',CO:'Colômbia',PL:'Polônia',NO:'Noruega',CL:'Chile',PY:'Paraguai',AE:'Emirados Árabes Unidos',LK:'Sri Lanka',BB:'Barbados',IL:'Israel',TR:'Turquia',IE:'Irlanda',BG:'Bulgária'};
export const NOMES={
 BR:['Rafael Caio Thiago Enzo Gabriel Pedro Bruno Vitor João Davi Luana Helena Bianca Marina','Siqueira Falcão Prado Azevedo Moura Teixeira Rezende Camargo Barros Vilela Nogueira Pacheco'],
 GB:['Jack Harry Oliver Archie Toby Freddie Jamie Alfie Ella Poppy','Whitlock Harcourt Bramwell Fenwick Ashby Thorne Kingsley Marlowe Radcliffe Holloway'],
 IT:['Matteo Lorenzo Andrea Gianluca Nicolò Davide Chiara Giulia','Bellandi Ferrante Montesi Rinaldo Caselli Tognetti Verga Lombardi'],
 FR:['Hugo Théo Mathis Jules Léo Adrien Camille Inès','Delacourt Moreau Beaumont Lefort Garnier Vasseur Renoir Chastain'],
 ES:['Álvaro Pablo Hugo Marc Iker Adrián Lucía Nerea','Cortázar Llorente Medina Quiroga Salcedo Ferrer Montero'],
 DE:['Jonas Lukas Felix Maximilian Tim Moritz Sophie Lena','Brandt Keller Vogel Reinhardt Steiner Kraus Lindner'],
 NL:['Sem Daan Lars Thijs Bram Tijn Noor','Hoekstra Vermeulen Dijkstra Kuipers Smit Veenstra'],
 JP:['Ren Haruto Sota Kaito Yuki Ayumu Rin','Takeda Nakamori Fujimura Ishikawa Hoshino Kuroda'],
 AU:['Lachlan Cooper Riley Hamish Zoe','Whitmore Gallagher Dempsey Farrow Beckett'],US:['Tyler Mason Logan Colton Ava','Brennan Holt Sawyer Whitaker Delgado Pierce'],
 MX:['Emiliano Santiago Diego Regina','Villaseñor Carranza Montoya Escobedo'],AR:['Tomás Nicolás Bautista Valentín','Echeverría Peralta Lagos Bustamante'],FI:['Eero Onni Aleksi Veeti','Lehtonen Virtanen Korhonen Salminen'],
 CA:['Ethan Noah Liam Maya','Tremblay Fraser Gauthier McLeod'],PT:['Tiago Martim Duarte Leonor','Vasconcelos Sampaio Figueiredo Meireles'],AT:['Fabian Elias Simon','Gruber Hofer Lechner'],BE:['Arthur Louis Wout','Claes Dumont Peeters'],
 CH:['Nico Loris Elia','Baumann Favre Zanetti'],SE:['Linus Axel Vilgot Elsa','Lindqvist Bergström Nyberg'],DK:['Frederik Mikkel Asger','Holm Kjær Thorsen'],NZ:['Finn Callum Tane','Ngata Sutherland McKay'],CN:['Wei Jun Hao','Zhao Lin Shen'],IN:['Arjun Kabir Ishaan','Mehra Kapoor Rao'],
 TH:['Anan Krit Nat','Suksai Wattana Chaiyo'],ZA:['Ruan Themba Liam','Botha Dlamini Venter'],CO:['Juan Mateo Sebastián','Restrepo Uribe Cardona'],PL:['Kacper Jakub Filip','Nowicki Zieliński Wrona'],NO:['Emil Sander Odin','Hauge Solberg Dahl'],CL:['Benjamín Vicente Martín','Arancibia Fuenzalida Soto']};
export const PATROCINADORES=['Motta Energia','Banco Meridiano','Volt9','Loma Telecom','Café Serra Alta','Oliva Seguros','Hoshi Eletrônicos','Ranger Oil','Reef Data','Guará Bebidas','Trilho Logística','Nimbus Cloud','Pedra Azul Relógios','Vento Sul Aéreas','Kora Tintas','Ferro & Fibra'];
// Calendários oficiais de 2027 com as pistas que o jogo tem. Faltam, na Fórmula E, Sanya, Berlim, Brands Hatch, Jarama e Tóquio.
export const CALENDARIOS={
 f1:['bh-2002','sa-2021','au-1953','jp-1962','cn-2004','us-2022','ca-1978','mc-1929','pt-2008','gb-1948','at-1969','be-1925','hu-1986','it-1922','es-2026','az-2016','tr-2005','sg-2008','us-2012','mx-1962','br-1940','us-2023','qa-2004','ae-2009'],
 f2:['bh-2002','sa-2021','au-1953','ca-1978','mc-1929','gb-1948','at-1969','it-1922','es-2026','az-2016','tr-2005','mx-1962','qa-2004','ae-2009'],
 f3:['bh-2002','sa-2021','au-1953','ca-1978','mc-1929','gb-1948','at-1969','it-1922','es-2026','tr-2005'],
 f4:['br-1940','it-1914','de-1932','pt-1972','fr-1969','it-1953','br-1977','ar-1952'],
 fe:['mx-1962','us-2012','us-2022','br-1940','sa-2021','mc-1929','nl-1948','cn-2004']};
