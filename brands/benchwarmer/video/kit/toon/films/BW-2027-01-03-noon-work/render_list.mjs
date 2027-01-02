// Benchwarmer frame renderer (same contract as GRODT bang/render.mjs: window.OPENER.seek(t)).
// usage: node render.mjs <page.html> <outDir> snap t1 t2 ... | range a z fps
import puppeteer from 'puppeteer-core'; import {mkdir} from 'node:fs/promises';
const [page,outDir,mode,...args]=process.argv.slice(2); await mkdir(outDir,{recursive:true});
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await b.newPage(); await p.setViewport({width:+(process.env.W||1080),height:+(process.env.H||1920)}); // W=1920 H=1080 for 16:9 long videos
p.on('pageerror',e=>console.log('PAGEERR',e.message)); p.on('console',m=>{if(m.type()=='error')console.log('CONSOLE',m.text())});
await p.goto('file://'+page,{waitUntil:'load'}); await p.waitForFunction('window.OPENER&&window.OPENER.ready',{timeout:60000});
await p.evaluate(()=>document.fonts.ready);
let list,fps=0;
if(mode==='info'){console.log(await p.evaluate(()=>OPENER.DURATION));await b.close();process.exit(0)}
if(mode==="snap")list=args.map(Number); else if(mode==="list"){const W=JSON.parse((await import("node:fs")).readFileSync(args[0])).film_times;const [a,z]=[+args[1],+args[2]];list=W.slice(a,z);fps=30;globalThis.OFF=a} else {const [a,z,f]=args.map(Number);fps=f;list=[];for(let i=Math.round(a*f);i<Math.round(z*f);i++)list.push(i/f)}
for(let k=0;k<list.length;k++){const t=list[k];await p.evaluate(async t=>{OPENER.seek(t);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))},t);
 const name=mode==="snap"?`t${t.toFixed(2)}.jpg`:mode==="list"?`f${String(globalThis.OFF+k).padStart(5,"0")}.jpg`:`f${String(Math.round(t*fps)).padStart(5,"0")}.jpg`;
 await p.screenshot({path:`${outDir}/${name}`,type:'jpeg',quality:92,optimizeForSpeed:true});}
console.log('done',list.length); await b.close();
