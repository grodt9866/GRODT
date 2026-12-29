import puppeteer from 'puppeteer-core'; import fs from 'fs';
const [,,style,mode,...ts]=process.argv; const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files'],protocolTimeout:600000});
const p=await b.newPage(); await p.setViewport({width:720,height:1280}); p.on('console',m=>{if(m.type()=='error')console.log(m.text().slice(0,600))}); p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`file://${process.cwd()}/${style=='paper'?'paper':'index'}.html?style=${style}`); await p.waitForFunction('window.ready',{timeout:120000}); fs.mkdirSync('f/'+style,{recursive:true});
const list=mode=='snap'?ts.map(Number):Array.from({length:Math.round(4.2*24)},(_,i)=>i/24); const t0=Date.now();
for(let i=0;i<list.length;i++){const d=await p.evaluate(t=>{draw(t);return document.querySelector('canvas').toDataURL('image/jpeg',.94)},list[i]); fs.writeFileSync(`f/${style}/${mode=='snap'?'s'+i:String(i).padStart(4,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}
console.log(style,list.length,'frames',((Date.now()-t0)/1000).toFixed(0)+'s'); await b.close();
