import puppeteer from 'puppeteer-core'; import {mkdir} from 'node:fs/promises';
const [page,outDir,mode,...args]=process.argv.slice(2); await mkdir(outDir,{recursive:true});
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await b.newPage(); await p.setViewport({width:1920,height:1080});
p.on('pageerror',e=>console.log('PAGEERR',e.message)); p.on('console',m=>{if(m.type()=='error')console.log('CONSOLE',m.text())});
await p.goto('file://'+page,{waitUntil:'load'}); await p.waitForFunction('window.OPENER&&window.OPENER.ready',{timeout:60000});
let list,fps=0; if(mode==='snap')list=args.map(Number); else {const [a,z,f]=args.map(Number);fps=f;list=[];for(let i=Math.round(a*f);i<Math.round(z*f);i++)list.push(i/f)}
for(const t of list){await p.evaluate(async t=>{await OPENER.seek(t);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))},t);
 const name=mode==='snap'?`t${t.toFixed(2)}.jpg`:`f${String(Math.round(t*fps)).padStart(5,'0')}.jpg`;
 await p.screenshot({path:`${outDir}/${name}`,type:'jpeg',quality:90,optimizeForSpeed:true});}
console.log('done',list.length); await b.close();
