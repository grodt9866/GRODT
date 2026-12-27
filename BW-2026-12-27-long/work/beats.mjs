import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--allow-file-access-from-files']});
const p=await b.newPage();p.on('console',m=>{if(m.type()=='error')console.error('CONSOLE',m.text())});p.on('pageerror',e=>console.error('PAGEERR',e.message));
await p.goto('file://'+process.argv[2]);await p.waitForFunction('window.OPENER&&window.OPENER.ready');
console.log(JSON.stringify(await p.evaluate(()=>({beats:BEATLIST,cues:CUES,dur:OPENER.DURATION}))));await b.close();
