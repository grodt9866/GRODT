import puppeteer from 'puppeteer-core';
import {mkdir,writeFile} from 'node:fs/promises';
// usage: node render.mjs <mode: info|snap|range> <outDir> [args]   env V=1 vertical
const [mode,outDir,...args]=process.argv.slice(2);
const V=process.env.V==='1';const Wd=V?1080:1920,Hd=V?1920:1080;
await mkdir(outDir,{recursive:true});
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--allow-file-access-from-files']});
const p=await b.newPage();await p.setViewport({width:Wd,height:Hd});
p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('console',m=>{if(m.type()=='error')console.log('CONSOLE',m.text())});
await p.goto('file:///home/claude/long/out.html?clean=1'+(V?'&v=1':''),{waitUntil:'load'});
await p.waitForFunction('window.OPENER&&window.OPENER.ready',{timeout:60000});
if(process.env.CLIPSTART)await p.evaluate(c=>{window.CLIPSTART=c},Number(process.env.CLIPSTART));
if(process.env.BANNER)await p.evaluate(b=>OPENER.setClip(b),process.env.BANNER);
if(mode==='end'){const [t1,n]=args.map(Number);for(let i=0;i<n;i++){const pp=Math.min(1,i/9);await p.evaluate(async([t,pp])=>{OPENER.seek(t);OPENER.endcard(pp);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))},[t1,pp]);await p.screenshot({path:`${outDir}/e${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:93,clip:{x:0,y:0,width:Wd,height:Hd}})}console.log('done',n);await b.close();process.exit(0)}
if(mode==='info'){const info=await p.evaluate(()=>({D:OPENER.DURATION,MISS:OPENER.MISS,SFX:OPENER.SFX,chapters:OPENER.chapters}));await writeFile(outDir+'/info.json',JSON.stringify(info));console.log('D',info.D,'MISS',info.MISS.length,info.MISS.join(' | '));await b.close();process.exit(0)}
let list;
if(mode==='snap')list=args.map(Number);
else{const [a,z,fps]=args.map(Number);const n0=Math.round(a*fps),n1=Math.round(z*fps);list=[];for(let i=n0;i<n1;i++)list.push(i/fps);}
const fps=mode==='range'?Number(args[2]):0;
for(const t of list){
  await p.evaluate(async t=>{OPENER.seek(t);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))},t);
  const name=mode==='snap'?`t${t.toFixed(2)}.jpg`:`f${String(Math.round(t*fps)).padStart(5,'0')}.jpg`;
  await p.screenshot({path:`${outDir}/${name}`,type:'jpeg',quality:93,clip:{x:0,y:0,width:Wd,height:Hd},optimizeForSpeed:true});
}
console.log('done',list.length);await b.close();
