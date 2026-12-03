import puppeteer from 'puppeteer-core';
const [url,out,w,h]=process.argv.slice(2);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--allow-file-access-from-files']});
const p=await b.newPage();await p.setViewport({width:+w,height:+h});await p.goto(url);await p.evaluate(()=>document.fonts.ready);await new Promise(r=>setTimeout(r,300));
await p.screenshot({path:out,type:'jpeg',quality:92});await b.close();
