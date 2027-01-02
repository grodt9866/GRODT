// BW-2027-01-03-noon: Packers Team Slander, ONE JOKE (Kai, Jan 2, 2027). Insert before the player in scenes.js.
// Look: lamp-lit Green Bay garage opening (not a couch, not a stadium), cheese-wedge hat, quick cuts. Film times are v1 times (timing_final.json); v2 renders them through the time warp in the work folder (warp.json).
const GB={hat:'bald',hc:'#203731',shirt:'#203731',trim:'#ffb612',num:12,stripes:1,pants:'#3a3f44',skin:'#e0ad83'};
// the cheese-wedge hat (generic foam wedge, no logo), drawn on the head
const WEDGE=`<g transform="translate(0,-70)"><path d="M-118 20 L-96 -40 L112 -78 L124 20 Z" fill="#ffc72c" stroke="#111" stroke-width="8" stroke-linejoin="round"/><path d="M-96 -40 L112 -78 L70 -96 L-120 -52 Z" fill="#ffe07a" stroke="#111" stroke-width="7" stroke-linejoin="round"/><circle cx="-40" cy="-6" r="15" fill="#e0a21c" stroke="#111" stroke-width="5"/><circle cx="34" cy="-24" r="11" fill="#e0a21c" stroke="#111" stroke-width="5"/><circle cx="80" cy="0" r="17" fill="#e0a21c" stroke="#111" stroke-width="5"/></g>`;
const fan=(x,feet,s,o={})=>person({...GB,full:1,x,y:feet-384*s,s,...o,extra:WEDGE+(o.extra||'')});
// referee: white shirt, black stripes, whistle
const REF=(x,feet,s,o={})=>{const y=feet-384*s;return person({full:1,x,y,s,hat:'hair',hc:'#1c1310',shirt:'#f4f4f4',trim:'#111',num:null,pants:'#1c1c1c',skin:'#b57b50',...o})
  +`<g transform="translate(${x},${y}) scale(${s})">${[-58,-29,0,29,58].map(v=>`<rect x="${v-8}" y="104" width="16" height="154" fill="#111"/>`).join('')}<path d="M-20 100 Q0 140 20 100" stroke="#8a8a8a" stroke-width="5" fill="none"/><circle cx="16" cy="140" r="12" fill="#c0c6cc" stroke="#111" stroke-width="5"/></g>`};
// homemade banner held up; droop 0-1 lets the right side fall
const BANNER=(w,txtS,droop=0,f='#fff')=>`<g><rect x="${-w/2}" y="-70" width="${w}" height="140" rx="8" fill="${f}" stroke="#111" stroke-width="9" transform="rotate(${droop*38} ${-w/2} -70)"/><g transform="rotate(${droop*38} ${-w/2} -70)">${txt(txtS,0,24,Math.min(92,(w-40)/(txtS.length*.74)),{ns:1,f:'#203731'})}</g></g>`;
const sign=(s,x,y,r,f='#fff',c='#c8323e')=>`<g transform="translate(${x},${y}) rotate(${r})"><path d="M0 0 V110" stroke="#111" stroke-width="12"/><path d="M0 0 V110" stroke="#c98a4a" stroke-width="6"/><rect x="-90" y="-60" width="180" height="70" rx="8" fill="${f}" stroke="#111" stroke-width="7"/>${txt(s,0,-12,40,{ns:1,f:c})}</g>`;
const phone=`<g><rect x="-24" y="-46" width="48" height="92" rx="10" fill="#222" stroke="#111" stroke-width="6"/><rect x="-16" y="-36" width="32" height="64" fill="#7fd0ff"/></g>`;
const flakes=t=>[...Array(55)].map((_,i)=>{const x=(i*233)%1400+S(t*1.5+i)*30,y=((i*271)%2000+t*200)%2000-40;return `<circle cx="${x}" cy="${y}" r="${6+i%4*3}" fill="#fff" opacity=".85"/>`}).join('');
const stamp=(s,k,f='#ff5a4a',r=-8)=>pop(540,720,k,`<g transform="rotate(${r})"><rect x="-330" y="-120" width="660" height="210" rx="26" fill="#fff" stroke="${f}" stroke-width="18"/>${txt(s,0,52,170,{ns:1,f})}</g>`);

// -- places --
BG.garage=(o={})=>{let b=rc(0,0,BW,BH,'#5a3d2a',0,0);for(let x=0;x<1400;x+=140)b+=rc(x,0,8,1420,'#4a3122',0,0);
 // pegboard wall with tools
 b+=rc(120,380,760,560,'#c89a62',10,7);for(let y=420;y<920;y+=46)for(let x=150;x<860;x+=46)b+=ci(x,y,5,'#8a6436',0);
 b+=q('M260 470 h40 v170 h-40z','#8a8f96')+q('M240 470 h80 v40 h-80z','#5a6068')+q('M420 480 q30 -30 60 0 v190 h-60z','#c8323e')+q('M600 470 l60 0 l-10 240 h-40z','#7a7f86')+ci(760,560,60,'none',10);
 // garage door side, shelf of paint cans
 b+=rc(960,300,380,1120,'#d8d2c4',6,7);for(let y=380;y<1400;y+=140)b+=`<path d="M960 ${y} H1340" stroke="#a9a293" stroke-width="8"/>`;
 b+=rc(120,1000,760,26,'#6b4428',4,6);['#203731','#ffb612','#fff','#3a5a9a'].forEach((c,i)=>{b+=rc(160+i*170,900,110,100,c,10,6)});
 if(o.rec)b+=`<g transform="translate(${o.recx||1150},${o.recy||720}) rotate(4)">`+rc(-150,-100,300,200,'#fff',14,8)+txt('8-7',0,48,130,{ns:1,f:'#c8323e'})+`</g>`;
 // hanging lamp glow
 const[g,f]=rg([[0,'#ffe9b0',.75],[.55,'#ffcf7a',.25],[1,'#ffcf7a',0]]);b+=g+`<ellipse cx="640" cy="330" rx="620" ry="520" fill="${f}"/>`+`<path d="M640 0 V210" stroke="#111" stroke-width="8"/>`+q('M560 260 Q640 170 720 260Z','#2b2b2b',6)+ci(640,262,26,'#fff3c4',5);
 let m=rc(-10,1420,1420,520,'#8d8f8c',0,0)+rc(-10,1420,1420,18,'#6f716e',0,0);for(let i=0;i<5;i++)m+=`<ellipse cx="${200+i*260}" cy="${1600+i%2*140}" rx="90" ry="18" fill="#000" opacity=".12"/>`;
 return{base:b,mid:m}};
BG.kitchen=()=>{let b=rc(0,0,BW,BH,'#cfe3d6',0,0);for(let y=0;y<1420;y+=90)for(let x=(y/90%2)*45;x<1400;x+=90)b+=rc(x,y+700,88,88,'#e9f2ec',0,0);
 b+=rc(0,0,BW,700,'#a9c9b4',0,0)+rc(80,140,420,380,'#fff',8,7)+rc(100,160,380,340,'#8fc7e8',4,4)+`<path d="M290 160 V500 M100 330 H480" stroke="#fff" stroke-width="12"/>`;
 b+=rc(1060,220,300,1200,'#f4f4f4',18,8)+rc(1060,640,300,10,'#111',0,0)+rc(1090,420,16,160,'#999',6,4)+rc(1090,700,16,200,'#999',6,4);
 b+=rc(-10,1060,1060,360,'#8a5a36',6,7)+rc(-10,1040,1060,40,'#e8e0d0',6,7);
 let m=rc(-10,1420,1420,520,'#e2cfa8',0,0);for(let x=0;x<1400;x+=160)m+=`<path d="M${x} 1420 V1920" stroke="#c8b184" stroke-width="6"/>`;return{base:b,mid:m}};
BG.xmas=()=>{let b=rc(0,0,BW,BH,'#8e2f2a',0,0);for(let y=40;y<1420;y+=120)for(let x=((y/120)%2)*70;x<1420;x+=140)b+=`<path d="M${x} ${y-26} q18 26 0 52 q-18 -26 0 -52z" fill="#b5483c"/><circle cx="${x}" cy="${y}" r="7" fill="#e8b85a"/>`;
 b+=rc(0,1300,BW,120,'#5a2a1c',0,6)+rc(0,1290,BW,24,'#c98a4a',0,5);
 // fireplace with a fire and three stockings on the mantel
 b+=rc(120,760,640,560,'#c9b8a0',10,8)+rc(90,730,700,60,'#7a4a2a',8,7)+rc(250,960,380,360,'#2a1a14',30,8);
 const[g1,f1]=rg([[0,'#ffe27a',1],[.6,'#ff8a2a',.8],[1,'#ff5a1a',0]]);b+=g1+`<ellipse cx="440" cy="1230" rx="190" ry="160" fill="${f1}"/>`+q('M360 1300 Q380 1160 430 1100 Q440 1180 470 1150 Q520 1220 520 1300Z','#ffb02e',5)+rc(320,1290,240,26,'#6b4428',8,5);
 [[200,'#c8323e'],[420,'#fff'],[640,'#1f6b3a']].forEach(([x,c])=>{b+=`<path d="M${x} 790 v110 q0 40 -40 52 q-50 14 -40 -20 q8 -22 40 -32 V790Z" fill="${c}" stroke="#111" stroke-width="6" stroke-linejoin="round"/>`+rc(x-34,780,68,34,'#fff',8,5)});
 // the tree with lights and a star
 b+=q('M1130 560 L1330 1000 H930Z','#1f6b3a',7)+q('M1130 720 L1370 1200 H890Z','#1f6b3a',7)+q('M1130 900 L1400 1380 H860Z','#1f6b3a',7)+rc(1100,1380,60,40,'#6b4428',4,6)+q('M1130 500 l18 40 h42 l-34 26 l14 42 l-40 -26 l-40 26 l14 -42 l-34 -26 h42z','#ffd12e',5);
 ['#ffd12e','#fff','#7fd0ff','#ff9a4a'].forEach((c,j)=>{for(let i=0;i<5;i++)b+=ci(950+i*95+j*12,1000+j*110-i*18,13,c,4)});
 const[g2,f2]=rg([[0,'#ffcf7a',.45],[1,'#ffcf7a',0]]);b+=g2+`<ellipse cx="440" cy="1100" rx="700" ry="600" fill="${f2}"/>`;
 let m=rc(-10,1420,1420,520,'#7a4a2e',0,0);for(let x=0;x<1400;x+=150)m+=`<path d="M${x} 1420 V1920" stroke="#5e3822" stroke-width="6"/>`;m+=`<ellipse cx="600" cy="1700" rx="470" ry="120" fill="#c8a24a" stroke="#111" stroke-width="6"/><ellipse cx="600" cy="1700" rx="360" ry="85" fill="none" stroke="#8e2f2a" stroke-width="14"/>`;return{base:b,mid:m}};
BG.yard=()=>{let b=sky('#07101f','#15264a','#2a3d66')+stars(70,700);
 b+=q('M-20 1250 L300 1120 L620 1230 L960 1100 L1420 1240 V1420 H-20Z','#dfe8f2',5);
 // backyard scoreboard on two posts
 b+=rc(360,1000,24,420,'#3a3a3a',3,5)+rc(1016,1000,24,420,'#3a3a3a',3,5)+rc(260,560,880,460,'#12161b',26,11)+`<rect x="282" y="582" width="836" height="416" rx="18" fill="none" stroke="#59636d" stroke-width="6"/>`;
 // fence
 for(let x=-20;x<1420;x+=70)b+=rc(x,1250,56,170,'#7a5a3a',6,5);
 const[g,f]=rg([[0,'#bcd4ff',.5],[1,'#bcd4ff',0]]);b+=g+`<ellipse cx="700" cy="780" rx="620" ry="420" fill="${f}"/>`;
 let m=rc(-10,1420,1420,520,'#eef3f8',0,0);for(let i=0;i<7;i++)m+=`<ellipse cx="${100+i*210}" cy="${1520+i%3*110}" rx="120" ry="20" fill="#c9d5e2"/>`;return{base:b,mid:m}};
// scoreboard face for the yard (screen coords): big word, small tag
const YB=(s,f,tag)=>`<g>${txt(s,0,70,fit(s,220,760),{ns:1,f})}${tag?rc(-170,-190,340,76,'#ffd12e',14,6)+txt(tag,0,-136,48,{ns:1,f:'#111'}):''}</g>`;
const WB=(t)=>{const w=[['COACH',7.75],['O LINE',9.03],['REFS',10.46]];return `<g transform="translate(440,1230) scale(.58)">`+rc(-380,-230,760,470,'#fbfbf7',22,11)+w.map(([s,a],i)=>{const k=P(t+5.21,a,a+.35);return k<=0?'':`<g opacity="${k}">${txt(s,-300+0,-120+i*140,110,{ns:1,a:'start',f:i==2?'#c8323e':'#203731'})}${i==2&&t+5.21>a+.5?`<ellipse cx="-160" cy="${-150+i*140}" rx="190" ry="78" fill="none" stroke="#c8323e" stroke-width="10" transform="rotate(-4)"/>`:''}</g>`}).join('')+`</g>`};
FILMS.packers={dur:34.48,caps:[[0.0,' '],[0.3,'CAN YOU BELIEVE'],[0.95,'THE *PACKERS*'],[1.55,'ONLY *UNDEFEATED* TEAM'],[2.9,'ABOUT TO *MISS*'],[3.55,'THE *PLAYOFFS?*'],[4.55,' '],
 [5.2,'HE SWEARS'],[5.65,"IT'S *NEVER*"],[6.1,'THEIR *FAULT*'],[6.95,' '],[7.56,"IT'S THE *COACH*"],[9.03,'THE *O LINE*'],[10.41,'OR THE *REFS*'],[11.26,' '],
 [11.94,'LAST MONTH'],[12.66,'UP *30-13*'],[13.81,'ON THE *BILLS*'],[15.36,'AND THEY STILL'],[15.79,'*CHOKED*'],[16.59,' '],
 [17.03,'THEN THEY *LOST*'],[17.69,'TO THE *BEARS*'],[18.24,'ON *CHRISTMAS*'],[19.09,' '],
 [19.75,'AND THIS IS'],[20.04,'*PRETTY COMMON*'],[20.89,' '],[21.52,'*UP 10* ON THE BEARS'],[23.33,'AND *LOST*'],[24.06,' '],
 [24.69,'*UP 15* ON THE BEARS'],[25.8,'IN THE *PLAYOFFS*'],[27.39,'AND *LOST AGAIN*'],[28.28,' '],
 [28.9,'*EIGHT AND SEVEN*'],[30.34,"AND IT'S STILL"],[30.85,"THE *REFS'* FAULT"],[32.0,' '],[32.54,'SEND THIS TO A'],[33.14,'*PACKERS* FAN'],[34.33,' ']],
 shots:[
 // 1 garage, lamp: mid-brag with the homemade UNDEFEATED banner; the real 8-7 card on the wall behind him
 [0.0,()=>BG.garage({}),t=>{const j=Math.abs(S(t*5.5))*26;return{cam:{z:1.16-.04*P(t,0,2.2),x:S(t*.9)*8,y:40},bob:0,
   w:shadow(700,1770,190)+fan(700,1770-j,1.2,{mood:t<3.3?'happy':'smug',look:[.2,-.5],L:[-175,-110],eL:[-200,40],R:[175,-110],eR:[200,40],inR:`<g transform="translate(-175,-92)">${BANNER(470,'UNDEFEATED')}</g>`}),
   u:''}}],
 [2.2,()=>BG.garage({}),t=>({cam:{z:1.02+.03*P(t,0,3),x:S(t*.9)*8,y:0},
   w:shadow(500,1770,170)+fan(500,1770-Math.abs(S(t*5))*18,1.08,{mood:t<2?'happy':'smug',look:[-.2,-.5],L:[-175,-110],eL:[-200,40],R:[175,-110],eR:[200,40],inR:`<g transform="translate(-175,-92)">${BANNER(470,'UNDEFEATED')}</g>`}),
   u:pop(800,640,bk(t,.05),`<g transform="rotate(5)">`+rc(-170,-120,340,250,'#fff',18,9)+txt('8-7',0,40,150,{ns:1,f:'#c8323e'})+txt('REAL RECORD',0,105,38,{ns:1,f:'#111'})+'</g>')})],
 // 2 same garage, the whiteboard: COACH, O LINE, REFS as he says them
 [5.21,()=>BG.garage({}),t=>({cam:{z:1.08+.05*P(t,0,5),x:S(t*.9)*6,y:0},w:WB(t)+shadow(940,1800,180)+fan(940,1800,1.18,{mood:t<2.4?'mad':'smug',look:[-1,-.6],R:[262+S(t*9)*5,-130+S(t*11)*4],eR:[150,40],L:[-120,200],inR:`<g transform="rotate(-62)"><rect x="-13" y="-34" width="26" height="68" rx="6" fill="#c8323e" stroke="#111" stroke-width="5"/><path d="M-9 -34 L0 -54 L9 -34Z" fill="#fff" stroke="#111" stroke-width="4"/></g>`,flip:-1}),u:''})],
 // 3 kitchen: he dances at 30-13, then it flips to LOST and he stares
 [11.94,()=>BG.kitchen(),t=>{const up=t<3.9,j=up?Math.abs(S(t*7))*50:0;return{cam:{z:up?1.05+.04*P(t,0,3):1.25,x:up?S(t*.9)*8:0,y:up?0:120},
   w:shadow(700,1790,200)+fan(700,1790-j,1.18,{mood:up?'happy':'shock',look:up?[0,-.6]:[0,-1],tilt:up?S(t*7)*8:0,L:up?[-170,-120+S(t*14)*30]:[-130,200],R:up?[170,-120-S(t*14)*30]:[130,200]}),
   u:pop(540,720,bk(t,.75),`<g transform="scale(.9)">`+tv(board('PACKERS',30,'BILLS',13,{fa:'#7dff8a',fb:'#fff'}))+'</g>')+(up?'':stamp('LOST',bk(t,3.92,.25)))}}],
 // 4 Christmas living room: tree, head in hands
 [17.03,()=>BG.xmas(),t=>({cam:{z:1.06+.07*P(t,0,3.3),x:S(t*.9)*6,y:0},w:shadow(560,1780,190)+fan(560,1780,1.15,{mood:'sad',hr:6,look:[0,.8],L:[-80,40],eL:[-170,170],R:[80,40],eR:[170,170]})+(t>1.1?`<g transform="translate(560,${1780-384*1.15}) scale(1.15)">${tears(t,4)}</g>`:''),
   u:pop(540,900,bk(t,.6),card('BEARS WIN',84,'#fff','#0b162a'))})],
 // 5 snowy backyard at night, one scoreboard: the habit
 [19.75,()=>BG.yard(),t=>({cam:{z:1.0,x:S(t*.9)*6,y:0},w:flakes(t)+shadow(520,1790,160)+fan(520,1790,1.0,{mood:'calm',look:[.8,-.6],L:[-150,-40],R:[150,-40],eL:[-200,80],eR:[200,80]})+pop(700,790,1,`<g>${YB('CHOKED','#ff5a4a')}</g>`),u:''})],
 [21.52,()=>BG.yard(),t=>{const lost=t>1.91;return{cam:{z:1.16,x:0,y:60},w:flakes(t)+(lost?sign('COACH',960,1560,8):'')+shadow(460,1790,170)+fan(460,1790,1.06,{mood:lost?'sad':'happy',look:[.8,-.8],L:lost?[-110,210]:[-160,-120],R:lost?[110,210]:[160,-120]})+(lost?pop(700,790,bk(t,1.91,.2),YB('LOST','#ff5a4a')):pop(700,790,bk(t,0,.2),YB('UP 10','#ffd12e'))),u:''}}],
 [24.69,()=>BG.yard(),t=>{const lost=t>2.8;return{cam:{z:1.08,x:0,y:20},w:flakes(t)+sign('COACH',960,1560,8)+(lost?sign('REFS',1060,1500,-6)+sign('O LINE',860,1500,-10):'')+shadow(460,1790,170)+fan(460,1790,1.06,{mood:lost?'shock':'happy',look:[.8,-.8],L:lost?[-150,-10]:[-160,-120],R:lost?[150,-10]:[160,-120]})+(lost?pop(700,790,bk(t,2.8,.2),YB('LOST AGAIN','#ff5a4a')):pop(700,790,bk(t,0,.2),YB('UP 15','#ffd12e',t>1.15?'PLAYOFFS':''))),u:''}}],
 // 6 back in the garage: the banner droops, 8-7 behind it; he blames the ref, who shrugs
 [28.9,()=>BG.garage({}),t=>{const d=P(t,0,.6,'bounce.out'),rx=mix(1500,1100,P(t,0.93,1.65));return{cam:{z:1.05,x:S(t*.9)*6,y:0},
   w:shadow(460,1780,170)+fan(460,1780,1.08,{mood:t<1.24?'shock':'mad',look:t<1.24?[.9,-1]:[1,0],L:t<1.55?[-150,-10]:[-150,120],R:t<1.55?[150,-10]:[230,-30],eR:t<1.55?null:[180,60]})+(()=>{const k=P(t,0,.55,'power2.in'),y=mix(1780-384*1.08-150,1850,k),x=mix(460,430,k);return `<g transform="translate(${x},${y}) rotate(${mix(0,-6,k)+S(k*Math.PI)*25}) scale(${mix(1.08,.75,k)})">${BANNER(470,'UNDEFEATED',0)}</g>`})()+shadow(rx,1780,150)+REF(rx,1780,1.0,{mood:t>2.27?'calm':'shock',look:[-1,0],flip:-1,L:t>2.27?[-170,-20]:[-120,200],R:t>2.27?[170,-20]:[120,200],eL:t>2.27?[-190,120]:null,eR:t>2.27?[190,120]:null}),
   u:pop(540,660,bk(t,.05,.3),txt('8-7',0,70,230,{f:'#ff5a4a'}))}}],
 [32.49,()=>BG.garage({}),t=>({cam:{z:1.2,x:0,y:80},w:shadow(560,1780,170)+fan(560,1780,1.1,{mood:'sad',look:[.3,.6],hr:-6,L:[-150,150],R:[120,60],inR:phone}),u:''})]]};
(()=>{const F=FILMS.packers.shots;FILMS.packers.shots=F.filter(Boolean)})();
// quick cuts inside the whiteboard shot (camera only, same scene)
(()=>{const F=FILMS.packers.shots,cuts=[[7.55,t=>({z:1.24,x:110,y:20})],[9.03,t=>({z:1.0+.03*P(t,0,1.4),x:40,y:0})],[10.4,t=>({z:1.3,x:140,y:40})]];
 for(const[at,c]of cuts){let i=F.length-1;while(F[i][0]>at)i--;const[st,bg,fn]=F[i],off=at-st;F.splice(i+1,0,[at,bg,t=>{const r=fn(t+off);return{...r,cam:c(t)}}])}})();
