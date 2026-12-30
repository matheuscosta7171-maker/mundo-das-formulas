// Qual desenho vira o ícone do app: capacete, planeta, letras, vermelho ou carro
import fs from 'node:fs';
const ICONE='vermelho';
for(const t of[32,180,192,512])fs.copyFileSync(`icones/${ICONE}-${t}.png`,`icones/app-${t}.png`);
