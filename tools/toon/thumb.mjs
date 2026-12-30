// usage: node thumb.mjs specs.mjs outDir   (specs.mjs: export default {name:{title:[lines],svg:()=>'...'}}) 1280x720, title + one drawing, nothing else
import puppeteer from 'puppeteer-core';import {readFile,stat} from 'node:fs/promises';import {pathToFileURL,fileURLToPath} from 'node:url';import {dirname,resolve} from 'node:path';
const [spec,out,only]=process.argv.slice(2),here=dirname(fileURLToPath(import.meta.url));
const src=await readFile(resolve(spec),'utf8'),kit=await readFile(here+'/toon.js','utf8'),font=(await readFile(here+'/OpenSans-800.woff2')).toString('base64');
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']}),p=await b.newPage();await p.setViewport({width:1280,height:720});p.on('pageerror',e=>{console.log('PAGEERR',e.message);process.exitCode=1});
await p.setContent(`<meta charset=utf8><style>@font-face{font-family:Toon;src:url(data:font/woff2;base64,${font})}body{margin:0}</style><div id=r></div><script>${kit}\n${src.replace('export default','window.SPECS=')}
window.draw=n=>{const s=SPECS[n],L=s.title;let t='';const size=Math.min(s.size||150,...L.map(l=>1190/(l.length*.655)));L.forEach((l,i)=>t+='<text x="640" y="'+(size*.94+18+i*size*1.0)+'" text-anchor="middle" font-family="Toon" font-size="'+size+'" fill="#fff" stroke="#111" stroke-width="16" paint-order="stroke" stroke-linejoin="round">'+l+'</text>');
r.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">'+s.svg()+'<linearGradient id="dk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".72"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>'+(s.over?'':'')+'<rect width="1280" height="'+(L.length*size+110)+'" fill="url(#dk)"/>'+(s.front?s.front():'')+t+'</svg>'}</script>`);
await p.evaluate(()=>document.fonts.load('40px Toon'));
for(const n of await p.evaluate(()=>Object.keys(SPECS))){if(only&&n!==only)continue;await p.evaluate(n=>draw(n),n);await p.screenshot({path:`${out}/${n}.jpg`,type:'jpeg',quality:93});console.log(n,(await stat(`${out}/${n}.jpg`)).size)}
await b.close();
