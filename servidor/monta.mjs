// separa o que vai para o site: só o jogo pronto e o ícone, sem o código do servidor
import fs from 'node:fs';
fs.mkdirSync('site',{recursive:true});fs.copyFileSync('index.html','site/index.html');
fs.writeFileSync('site/_headers',`/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: same-origin
`);
