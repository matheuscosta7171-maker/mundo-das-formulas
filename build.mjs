// Junta tudo em um único HTML (index.html): npm run build
import './icones/escolhe.mjs';import esbuild from 'esbuild';import fs from 'fs';
const three=await esbuild.build({stdin:{contents:"import * as T from 'three';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';window.THREE_=T;window.THREE_U={mergeGeometries}",resolveDir:'.'},bundle:true,minify:true,write:false,format:'iife',legalComments:'inline'});
const ext={name:'three-global',setup(b){b.onResolve({filter:/^three(\/.*)?$/},a=>({path:a.path,namespace:'g'}));b.onLoad({filter:/.*/,namespace:'g'},a=>({contents:a.path==='three'?'module.exports=window.THREE_':'module.exports=window.THREE_U',loader:'js'}))}};
const jogo=await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,format:'iife',plugins:[ext],charset:'utf8',legalComments:'inline'});
const f=['500','600','700'].map(p=>`@font-face{font-family:"Saira Condensed";font-weight:${p};font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource/saira-condensed/files/saira-condensed-latin-${p}-normal.woff2`).toString('base64')}) format("woff2")}`).join('\n');
const s=t=>t.replace(/<\/script/g,'<\\/script');let o=fs.readFileSync('modelo.html','utf8');for(const[k,v]of[['/*FONTES*/',f],['/*CSS*/',fs.readFileSync('src/style.css','utf8')+fs.readFileSync('src/estilos.css','utf8')],['/*THREE*/',s(three.outputFiles[0].text)],['/*JOGO*/',s(jogo.outputFiles[0].text)]])o=o.replace(k,()=>v);
fs.writeFileSync('index.html',o);console.log((o.length/1024).toFixed(0)+' KB');
