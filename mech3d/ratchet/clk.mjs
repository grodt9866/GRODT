import puppeteer from '/home/claude/saw/three/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';import fs from 'node:fs';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--allow-file-access-from-files','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage();await p.goto('file:///home/claude/saw/three/page.html',{timeout:0});await p.waitForFunction('window.OPENER&&OPENER.ready',{timeout:0});
fs.writeFileSync('clk.json',JSON.stringify(await p.evaluate(()=>window.CLK)));await b.close();
