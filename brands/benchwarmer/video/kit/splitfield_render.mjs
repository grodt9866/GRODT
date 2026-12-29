// Frames straight from the canvas (no screenshots). node splitfield_render.mjs page.html snap outDir t1 t2 ... | video out.mp4 a z   (run two halves in parallel, then concat)
import puppeteer from 'puppeteer-core';import{mkdir,writeFile,rename}from'node:fs/promises';import{spawn}from'node:child_process';
const[page,mode,out,...a]=process.argv.slice(2);const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--allow-file-access-from-files']});const p=await b.newPage();
p.on('pageerror',e=>console.log('PAGEERR',e.message));await p.goto('file://'+page);await p.waitForFunction('window.OPENER&&OPENER.ready',{timeout:60000});
const f=async(t,q)=>Buffer.from(await p.evaluate((t,q)=>{OPENER.seek(t);return document.getElementById('c').toDataURL('image/jpeg',q).slice(23)},t,q),'base64');
if(mode=='snap'){await mkdir(out,{recursive:true});for(const t of a)await writeFile(`${out}/t${(+t).toFixed(2).padStart(5,'0')}.jpg`,await f(+t,.92))}
else{const[A,Z]=a.map(Number),tmp=out.replace(/\.mp4$/,'.tmp.mp4');const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-r','30',tmp],{stdio:['pipe','inherit','inherit']});
 for(let i=Math.round(A*30);i<Math.round(Z*30);i++){const d=await f(i/30,.93);if(!ff.stdin.write(d))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();const c=await new Promise(r=>ff.on('close',r));if(c)process.exit(c);await rename(tmp,out)}
await b.close();console.log('done');
