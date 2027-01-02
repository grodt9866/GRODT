// YouTube cut of BW-2027-01-03-noon. Insert after FILMS.packers (films/BW-2027-01-03-noon.js) in scenes.js. Frames: new shots rendered from film 50 (opening) and 60 (take); reused v3 frames: out 4.9-31.0 s = v3 +56 frames, out 36.53-38.36 s = v3 +19 frames; end card xfade at 38.17 s; night grade in ffmpeg (eq brightness -0.07 sat .82 gamma .9, colorbalance bs .10 bm .04 rm -.04, vignette PI/4.2).
// ---- YouTube cut of BW-2027-01-03-noon: wrong-then-right opening in a night parking lot, a take at the end, night grade (ffmpeg) ----
BG.nlot=()=>{let b=sky('#03060f','#0a1428','#18294a')+stars(60,650);
 // the closed stadium far behind, lights off
 b+=q('M60 1300 Q700 820 1340 1300Z','#1b2433',7)+q('M160 1300 Q700 920 1240 1300Z','#141b27',6)+rc(120,1250,1160,60,'#203731',0,5);
 // one streetlight, its pool of light
 const[g,f]=rg([[0,'#ffe3a0',.8],[.5,'#ffcf7a',.3],[1,'#ffcf7a',0]]);b+=rc(1010,420,20,1000,'#222',3,4)+rc(900,400,150,30,'#222',8,4)+ci(920,432,26,'#fff3c4',5)+g+`<ellipse cx="820" cy="1100" rx="560" ry="700" fill="${f}"/>`;
 let m=rc(-10,1420,1420,520,'#2a2f38',0,0);for(let x=-40;x<1400;x+=230)m+=`<path d="M${x} 1440 L${x-60} 1920" stroke="#d9dde2" stroke-width="10" opacity=".45"/>`;
 m+=`<ellipse cx="760" cy="1760" rx="460" ry="120" fill="#ffe3a0" opacity=".22"/>`;return{base:b,mid:m}};
FILMS.packersyt=(()=>{const src=FILMS.packers,g=src.shots.find(s=>Math.abs(s[0]-28.9)<.01);
 const open=[50,()=>BG.nlot(),t=>{const no=t>3.12,j=no?0:Math.abs(S(t*6))*22;return{cam:{z:1.18-.06*P(t,0,3)+(no?.06*bk(t,3.12,.25):0),x:S(t*.9)*8,y:40},bob:0,
   w:shadow(700,1770,190)+fan(700,1770-j,1.2,{mood:no?'shock':'mad',look:[.2,-.5],L:[-175,-110],eL:[-200,40],R:[175,-110],eR:[200,40],inR:`<g transform="translate(-175,-92)">${BANNER(470,'THE REFS DID IT')}</g>`}),
   u:no?stamp('NOPE',bk(t,3.12,.25)):''}}];
 const take=[60,g[1],tt=>{const t=tt*.75,rx=mix(1500,1100,P(t,0.93,1.65)),k=P(t,0,.55,'power2.in'),by=mix(1650,1860,k),bx=mix(370,395,k);
   return{cam:{z:1.05,x:S(t*.9)*6,y:0},
   w:shadow(460,1780,170)+fan(460,1780,1.08,{mood:t<1.24?'shock':'mad',look:t<1.24?[.9,-1]:[1,0],L:t<1.55?[-150,-10]:[-150,120],R:t<1.55?[150,-10]:[230,-30],eR:t<1.55?null:[180,60]})
    +`<g transform="translate(${bx},${by}) rotate(${mix(-6,-3,k)+S(k*Math.PI)*16}) scale(${mix(.78,.64,k)})">${BANNER(470,'THE REFS DID IT',0)}</g>`
    +shadow(rx,1780,150)+REF(rx,1780,1.0,{mood:t>2.27?'calm':'shock',look:[-1,0],flip:-1,L:t>2.27?[-170,-20]:[-120,200],R:t>2.27?[170,-20]:[120,200],eL:t>2.27?[-190,120]:null,eR:t>2.27?[190,120]:null}),
   u:`<rect x="385" y="202" width="310" height="42" rx="21" fill="#111" opacity=".88"/>`+(tt>4.4?stamp('BLOWN',bk(tt,4.4,.25)):'')}}];
 const caps=[...src.caps,[50,' '],[50.3,'PACKERS FANS SAY'],[51.32,'THE *REFS* RUINED'],[52.22,'THIS *SEASON*'],[53.0,' '],[53.42,'*NOT EVEN CLOSE*'],[54.5,' '],
  [60,' '],[60.15,"HERE'S *THE TRUTH*"],[61.0,' '],[61.55,"IT'S NOT THE *REFS*"],[62.93,'THIS TEAM JUST'],[63.64,"CAN'T *HOLD A LEAD*"],[65.0,' ']];
 return{dur:100,caps,shots:[...src.shots,open,take]}})();
