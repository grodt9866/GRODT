// Benchwarmer thumbnail renderer: the video engine (bwkit.js) at 1280x720 + the title text.
// usage: node thumb.mjs spec.json out.jpg
// Needs puppeteer-core in NODE_PATH (e.g. NODE_PATH=/home/claude/bw/node_modules) and Chrome at /usr/bin/google-chrome.
import puppeteer from 'puppeteer-core';
import {readFile, writeFile, stat} from 'node:fs/promises';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
const [specPath, out] = process.argv.slice(2);
const here = dirname(fileURLToPath(import.meta.url));
const spec = await readFile(specPath, 'utf8'); JSON.parse(spec);
const page = (await readFile(join(here, 'thumb.html'), 'utf8')).replace('/*SPEC*/null', spec);
const tmp = join(dirname(out), '.thumb_page.html'); await writeFile(tmp, page);
const b = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--allow-file-access-from-files']});
const p = await b.newPage(); await p.setViewport({width: 1280, height: 720});
p.on('pageerror', e => console.log('PAGEERR', e.message));
await p.goto('file://' + tmp, {waitUntil: 'load'});
await p.waitForFunction('window.THUMB_READY', {timeout: 30000});
await p.screenshot({path: out, type: 'jpeg', quality: 92});
await b.close();
const s = await stat(out); console.log(out, s.size, 'bytes'); if (s.size > 2e6) { console.log('TOO BIG for YouTube (2 MB)'); process.exit(1); }
