// Qual desenho vira o ícone do app: capacete, planeta, letras ou carro
import fs from 'node:fs';
const ICONE='planeta';
for(const t of[32,180,192,512])fs.copyFileSync(`icones/${ICONE}-${t}.png`,`icones/app-${t}.png`);
