// separa o que vai para o site: só o jogo pronto e o ícone, sem o código do servidor
import fs from 'node:fs';
fs.mkdirSync('site',{recursive:true});fs.copyFileSync('index.html','site/index.html');
// ícone e ficha do app. Para trocar o ícone, mude ICONE em icones/escolhe.mjs e rode npm run build
fs.copyFileSync('app.webmanifest','site/app.webmanifest');fs.mkdirSync('site/icones',{recursive:true});for(const f of fs.readdirSync('icones'))if(f.startsWith('app-'))fs.copyFileSync('icones/'+f,'site/icones/'+f);
// leitor de fotos HEIC, carregado só quando precisa
fs.cpSync('heic','site/heic',{recursive:true});
fs.writeFileSync('site/_headers',`/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: same-origin
`);
