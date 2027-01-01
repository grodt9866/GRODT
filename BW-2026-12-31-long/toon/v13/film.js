// BW-2026-12-31-long: Justin Jefferson, "Did He Really Lose a Step?" Toon look, 16:9 (1920x1080), Player Story.
// Every scene is a new place. World = the kit's 1400x1920 board; the 16:9 window looks at a band of it (fy = world y at the centre).
const ZW=1920/1400;
const VK={hc:'#4f2683',hs:'#ffc62f',shirt:'#4f2683',trim:'#ffc62f',stripes:1,pants:'#f1ece0',skin:'#c9915e'};
const JJ={...VK,num:18,skin:'#8a5a3a'};
const LSU={hc:'#fdd023',hs:'#461d7c',shirt:'#461d7c',trim:'#fdd023',stripes:1,pants:'#fdd023',skin:'#e0ad83'};
const JJL={...LSU,num:2,skin:'#8a5a3a'};
const BUF={hc:'#ffffff',hs:'#c60c30',shirt:'#00338d',trim:'#ffffff',stripes:1,pants:'#ffffff',skin:'#7a4a2e'};
const TEN={hc:'#0c2340',hs:'#4b92db',shirt:'#4b92db',trim:'#0c2340',stripes:1,pants:'#0c2340',skin:'#7a4a2e'};
const DET={hc:'#b0b7bc',hs:'#0076b6',shirt:'#0076b6',trim:'#fff',stripes:1,pants:'#b0b7bc',skin:'#7a4a2e'};
const NYG={hc:'#0b2265',hs:'#a71930',shirt:'#0b2265',trim:'#fff',stripes:1,pants:'#b0b7bc',skin:'#7a4a2e'};
const SF={hc:'#b3995d',hs:'#aa0000',shirt:'#aa0000',trim:'#fff',stripes:1,pants:'#b3995d',skin:'#d9a57c'};
const LAR={hc:'#003594',hs:'#ffd100',shirt:'#003594',trim:'#ffd100',stripes:1,pants:'#ffd100',skin:'#7a4a2e'};
const CAR={hc:'#101820',hs:'#0085ca',shirt:'#101820',trim:'#0085ca',stripes:1,pants:'#a5acaf',skin:'#7a4a2e'};
const WAS={hc:'#5a1414',hs:'#ffb612',shirt:'#5a1414',trim:'#ffb612',stripes:1,pants:'#ffb612',skin:'#7a4a2e'};
const OU={hc:'#841617',hs:'#fdf9d8',shirt:'#841617',trim:'#fdf9d8',stripes:1,pants:'#fdf9d8',skin:'#d9a57c'};
const TEX={hc:'#ffffff',hs:'#bf5700',shirt:'#bf5700',trim:'#fff',stripes:1,pants:'#fff',skin:'#d9a57c'};
const KID={hat:'hair',hc:'#1c1310',shirt:'#fff',trim:'#461d7c',pants:'#3b5575',skin:'#8a5a3a',full:1};
const SUITP={hat:'hair',hc:'#2b1d14',shirt:'#3a4656',trim:'#fff',collar:'#fff',pants:'#2f3a44',skin:'#e0ad83',full:1};
const QBV={...VK,num:'',skin:'#e0ad83'};

const T0=k=>SEG[k][0], T1=k=>SEG[k][1];const wt=(k,w,n=0,d=0)=>(WT[k]&&WT[k][w]&&WT[k][w][n]!=null)?WT[k][w][n]-.15:d;
// --- people with actions ---
function guy(o,t,act='idle',x=700,feet=1760,s=.95){
  let y=feet-384*s,L=[-130,150],R=[130,150],mood=o.mood||'calm',st=null,tilt=0,hr=0,ex={};
  if(act=='idle'){y+=S(t*2.2)*4;}
  if(act=='cheer'){const j=Math.abs(S(t*6.5))*50;y-=j;L=[-150,-120];R=[150,-120];mood='happy';}
  if(act=='sad'){L=[-110,215];R=[110,215];mood='sad';hr=P(t,.1,.7)*-8;}
  if(act=='shrug'){L=[-200,30];R=[200,30];mood=o.mood||'calm';ex={eL:[-160,170],eR:[160,170]};}
  if(act=='run'){const r=run(t,2.6,s);y-=r.bob;st=r.step;tilt=6;L=[-140,130];R=[118,165];}
  if(act=='dance'){const ph=S(t*9);st=(t*2.2)%1;L=[-150+ph*40,60-ph*90];R=[150+ph*40,60+ph*90];mood='happy';hr=ph*6;y-=Math.abs(ph)*14;}
  if(act=='hold'){R=[120,40];L=[-130,150];mood=o.mood||'happy';}
  if(act=='point'){L=[-130,150];R=[190,-40];}
  if(act=='throw'){const v=(t%1.6)/1.6;R=v<.4?mx([130,120],[210,-30],v/.4):mx([210,-30],[160,-170],cl((v-.4)/.2));}
  return shadow(x,feet,120*s)+pl({...o,...ex,x,y,s,mood:o.mood2||mood,L:o.L||L,R:o.R||R,step:st,tilt,hr,inR:o.inR});
}
const civ=(o,t,act,x,feet,s)=>guy({...o,full:1,hat:o.hat||'hair'},t,act,x,feet,s).replace('','');
function pers(o,t,act='idle',x=700,feet=1760,s=.95){ // non-football person (no pads/helmet)
  let y=feet-384*s+S(t*2.2)*4,L=[-130,150],R=[130,150],mood=o.mood||'calm',st=null;
  if(act=='cheer'){y-=Math.abs(S(t*6.5))*40;L=[-150,-120];R=[150,-120];mood='happy';}
  if(act=='hold'){R=[120,40];}
  if(act=='run'){const r=run(t,2.4,s);y-=r.bob;st=r.step;L=[-140,130];R=[118,165];}
  if(act=='point'){R=[190,-40];}
  if(act=='sad'){L=[-110,215];R=[110,215];mood='sad';}
  return shadow(x,feet,110*s)+person({full:1,...o,x,y,s,mood:o.mood2||mood,L:o.L||L,R:o.R||R,step:st,inR:o.inR});
}
// --- UI (1920x1080) ---
const BIG=(s,t,a,c='#ffd12e',z=150,x=960,y=230)=>pop(x,y,bk(t,a,.25),txt(s,0,z*.35,z,{f:c}));
const COUNT=(v,t,a,d,o={})=>{const k=P(t,a,a+d,'power1.out'),n=v*k,str=(o.f?o.f(n):Math.round(n).toLocaleString('en-US'))+(o.suf||'');return pop(o.x||960,o.y||230,bk(t,a,.2),txt((o.pre||'')+str,0,(o.z||150)*.35,o.z||150,{f:o.c||'#ffd12e'}))+(o.lab?pop(o.x||960,(o.y||230)+(o.z||150)*.62,bk(t,a+.15,.2),txt(o.lab,0,0,44,{f:'#fff'})):'')};
const PORT=g=>`<g transform="translate(960,240) scale(.56) translate(-540,-640)">${g}</g>`;
const SB=(a,x,b,y,t,at=0,o={})=>pop(o.x||960,o.y||230,bk(t,at,.3),`<g transform="scale(${o.k||.72})">${board(a,x,b,y,o)}</g>`);
const CHIP=(s,t,a=0)=>`<g opacity="${P(t,a,a+.25)}" transform="translate(70,0)"><rect x="0" y="54" width="${s.length*24+60}" height="64" rx="14" fill="#12161b" stroke="#111" stroke-width="6"/>${txt(s,30,98,34,{a:'start',f:'#ffd12e',ns:1})}</g>`;
const bars=(items,t,a,o={})=>{const max=Math.max(...items.map(i=>i[1]));let g='';items.forEach(([lab,v,c],i)=>{const y=(o.y||150)+i*110,w=(o.w||900)*v/max*P(t,a+i*.35,a+i*.35+.8,'power2.out');g+=`<rect x="510" y="${y}" width="${Math.max(4,w)}" height="80" rx="16" fill="${c}" stroke="#111" stroke-width="7"/>`+txt(lab,490,y+56,46,{a:'end'})+txt((o.f?o.f(v*P(t,a+i*.35,a+i*.35+.8)):Math.round(v*P(t,a+i*.35,a+i*.35+.8)).toLocaleString('en-US')),520+Math.max(4,w)+20,y+58,52,{a:'start',f:'#ffd12e'})});return g};
const stars2=(n,t,a)=>[...Array(5)].map((_,i)=>pop(720+i*120,240,bk(t,a+i*.12),`<path d="M0 -50 L14 -16 L50 -14 L22 8 L32 44 L0 24 L-32 44 L-22 8 L-50 -14 L-14 -16Z" fill="${i<n?'#ffd12e':'#3a424b'}" stroke="#111" stroke-width="7"/>`)).join('');
const paper=`<g transform="translate(0,-30)"><rect x="-55" y="-70" width="110" height="140" rx="8" fill="#fff" stroke="#111" stroke-width="6"/><path d="M-35 -40 H35 M-35 -15 H35 M-35 10 H25 M-35 35 H15" stroke="#7b8a99" stroke-width="7"/></g>`;
const money=`<g transform="translate(0,-20)"><rect x="-70" y="-42" width="140" height="84" rx="10" fill="#7fc47a" stroke="#111" stroke-width="6"/><circle r="22" fill="#5aa356" stroke="#111" stroke-width="5"/>${txt('$',0,13,34,{f:'#fff',ns:1})}</g>`;
const mic=`<g><rect x="-12" y="-10" width="24" height="70" rx="8" fill="#333" stroke="#111" stroke-width="5"/><circle cy="-26" r="26" fill="#9aa3ab" stroke="#111" stroke-width="6"/></g>`;
const watch=`<g transform="translate(0,-20)"><circle r="46" fill="#fff" stroke="#111" stroke-width="8"/><rect x="-10" y="-66" width="20" height="18" fill="#9aa3ab" stroke="#111" stroke-width="5"/><path d="M0 0 V-30 M0 0 L20 12" stroke="#111" stroke-width="7" stroke-linecap="round"/></g>`;
// pillar on the field (world)
const pillar=(x,top,w,c,lab,v)=>`<rect x="${x-w/2}" y="${top}" width="${w}" height="${1960-top}" fill="${c}" stroke="#111" stroke-width="9"/><rect x="${x-w/2-14}" y="${top-8}" width="${w+28}" height="40" rx="8" fill="#fff" stroke="#111" stroke-width="8"/>`+txt(v,x,top+110,58)+txt(lab,x,top+170,40);

// --- the catch in Buffalo: ball comes in high, both go up; full=true continues to the one-handed rip ---
function catchPlay(t,full,o={}){
  const C=1.25;const tt=full?hold(t,C+.35,.25):Math.min(t,C+.05+ (t-C>0?(t-C)*.15:0));
  const q=cl(tt/C),bx=mix(-80,640,q),by=mix(1050,1150,q)-S(q*Math.PI)*260;
  const lift=kf(tt,[[.55,0],[C,170,'power2.out'],[C+.6,170],[C+1.0,0,'power2.in']]);
  const rip=full?P(t,C+.3,C+.65,'back.out(2)'):0, fall=full?P(t,C+.7,C+1.3,'power2.in'):0;
  // defender (Bills) left of him, both hands on it
  const dX=470-rip*40, dY=1760-384*1.0-lift*.9;
  const D=pl({...BUF,armsBack:1,num:'',x:dX,y:dY+fall*80,s:1.0,flip:1,mood:'shock',tilt:-rip*14-fall*30,look:[1.5,-1.6],L:rip>.5?[-180,60]:[70,-200],R:rip>.5?[180,60]:[150,-200]});
  const jx=760, jy=1760-384*1.05-lift-(full&&t>C+1.3?0:0);
  const J=pl({...JJ,armsBack:rip<.5?1:0,x:jx,y:jy,s:1.05,mood:rip>.5?'happy':'shock',flip:-1,tilt:full?-rip*8+fall*-6:0,look:[-1.5,-1.6],L:[-140,120],R:rip>.2?mx([150,-185],[190,-40],rip):[150,-185],inR:(tt>=C)?ball(0,-30,.95,-30):''});
  let w=shadow(dX,1760,110)+shadow(jx,1760,115)+D+J;
  if(tt<C)w+=fly(v=>[mix(-80,640,v),mix(1200,1010,v)-S(v*Math.PI)*60].map((z,i)=>i==0?z*0.95:z),q,.95,600,.25);
  if(full)w+=burst(jx+150,jy-140,(t-C-.35)/.45,170);
  return{cam:{z:mix(1.05,1.22,P(t,0,C+.2,'power1.inOut')),x:full?shake(t,C+.35,14):0,y:0},fy:1380,bob:1,w};
}

// --- shots: [time, place(), draw(t)] ---
const noFg=b=>{delete b.fg;return b};const SH=[];const add=(t,bg,f,fy)=>SH.push([t,bg,f,fy]);
const day=(cols,seed,x={})=>()=>BG.stadium({night:false,cols,wall:cols[0],trim:cols[1],seed,...x});
const night=(cols,seed,x={})=>()=>BG.stadium({cols,wall:cols[0],trim:cols[1],seed,...x});
const VKC=['#4f2683','#ffc62f','#ffffff'],BUFC=['#00338d','#c60c30','#ffffff'],LSUC=['#461d7c','#fdd023','#ffffff'];
const w0=k=>T0(k);
// OPEN (Kai, Dec 31, 2026: open on a person, complete sentences, no false cut, no play): the record night, then the question, then the kid
const OW=(w,n=0,d=0)=>wt('open',w,n,d);
add(0,night(VKC,62),t=>({cam:cam(t,1.2,1.03,7),fy:1360,bob:1,w:guy({...JJ,inR:ball(0,-14,.85,-40)},t,t<OW('catches',0,4)-.2?'idle':'hold',700,1760,1.0),u:COUNT(9522,t,OW('justin',0,3)+.2,OW('record',0,6.9)-OW('justin',0,3),{lab:'YARDS · FIRST 7 SEASONS',y:190})+CHIP('DEC 26, 2026',t,.3)}));
add(OW('but',0,7.9),()=>BG.office(),t=>({cam:cam(t,1.12,1.03,3),fy:1330,w:pers({...SUITP,inR:mic},t,'hold',560,1700,.95)+`<g>${pl({...JJ,x:1000,y:1700-384*.6,s:.6,mood:'calm',L:[-130,150],R:[130,150]})}</g>`,u:BIG('HALF A STEP?',t,1.2,'#ff5a4a',120)}));
add(OW('so',0,10.6),()=>BG.studio({l:'HALF A STEP?',m:'LIVE',r:'WR DEBATE'}),t=>({cam:cam(t,1.15,1.03,2.5),fy:1380,w:guy({...JJ},t,'shrug',700,1760,1.0),u:pop(960,230,bk(t,.1),txt('?',0,60,220,{f:'#ffd12e'}))}));
add(OW("here's",0,11.8)-.1,()=>BG.bayou(),t=>({cam:cam(t,1.12,1.04,2.5),fy:1420,w:pers({...KID,inR:ball(0,-14,.7,-40),mood:'happy'},t,'idle',700,1760,.8),u:CHIP('LOUISIANA',t,.1)}));
add(OW('that',0,14.7),day(VKC,70,{night:false}),t=>({cam:cam(t,1.14,1.03,2),fy:1380,bob:1,w:guy({...JJ,inR:ball(0,-14,.85,-40)},t,'cheer',700,1760,1.0),u:BIG('9,522',t,.1,'#ffd12e',150,960,170)}));
add(OW('end',0,16.1),()=>BG.trophy(),t=>({cam:cam(t,1.14,1.03,3),fy:1360,w:guy({...JJ},t,'shrug',700,1700,.95),u:BIG('LOST A STEP?',t,.1,'#ffd12e',120,960,200)}));

// people
const JJC={hat:'hair',hc:'#1c1310',shirt:'#4f2683',trim:'#ffc62f',pants:'#2f3a44',skin:'#8a5a3a',full:1};
const DAD={hat:'hair',hc:'#3a2a20',shirt:'#2e6fb5',trim:'#fff',pants:'#3b4a5a',skin:'#7a4a2e',full:1};
const MOM={hat:'hair',hc:'#2b1d14',shirt:'#c2417a',trim:'#fff',pants:'#3b4a5a',skin:'#8a5a3a',full:1};
const BRO1={...KID,shirt:'#2e8b57',trim:'#fff',skin:'#7a4a2e'},BRO2={...KID,shirt:'#c0392b',trim:'#fff',skin:'#7a4a2e'},LIL={...KID,shirt:'#2e6fb5',trim:'#fff'};
const JORDAN={...LSU,num:'',skin:'#7a4a2e'};
const BURROW={...LSU,num:9,skin:'#e0ad83'};
const SUITC={...SUITP,shirt:'#2b2f3a',skin:'#e0ad83'};
const SAINT={hat:'hair',hc:'#2b1d14',shirt:'#d3bc8d',trim:'#101820',pants:'#101820',skin:'#7a4a2e',full:1};
const hoop=`<g transform="translate(0,-20)"><circle r="44" fill="#e8762b" stroke="#111" stroke-width="7"/><path d="M-44 0 H44 M0 -44 V44 M-31 -31 Q0 0 -31 31 M31 -31 Q0 0 31 31" stroke="#111" stroke-width="5" fill="none"/></g>`;
const bag=`<g transform="translate(0,-10)"><path d="M-48 -40 H48 L40 60 H-40Z" fill="#c9a36b" stroke="#111" stroke-width="6"/><circle cx="-14" cy="-46" r="16" fill="#d8343c" stroke="#111" stroke-width="5"/><circle cx="16" cy="-50" r="14" fill="#f2b233" stroke="#111" stroke-width="5"/></g>`;
const dumb=`<g><rect x="-60" y="-12" width="120" height="24" rx="8" fill="#59636d" stroke="#111" stroke-width="6"/><rect x="-78" y="-34" width="26" height="68" rx="8" fill="#2b2f3a" stroke="#111" stroke-width="6"/><rect x="52" y="-34" width="26" height="68" rx="8" fill="#2b2f3a" stroke="#111" stroke-width="6"/></g>`;
const W0=(k,x=0)=>w0(k)+x;
// CHAPTER 1: St. Rose
add(w0('c1a'),()=>BG.street(),t=>({cam:cam(t,1.15,1.04,4),fy:1380,w:pers({...LIL},t,'idle',420,1760,.7)+pers({...BRO2},t,'idle',650,1760,.95)+pers({...BRO1},t,'idle',900,1760,1.0),u:CHIP('ST. ROSE, LOUISIANA',t,.2)+BIG('3 BROTHERS',t,3.6,'#ffd12e',110)}));
add(w0('c1a')+6.6,night(LSUC,64,{glow:'#b0632b'}),t=>({cam:cam(t,1.13,1.03,4),fy:1380,w:guy({...LSU,num:'',skin:'#8a5a3a',inR:ball(0,-14,.85,-40)},t,'throw',700,1760,1.0),u:COUNT(32,t,1.2,1.2,{lab:'STARTS AT QB'})+CHIP('LSU',t,.1)}));
add(w0('h1'),()=>noFg(BG.home({team:['#2e6fb5','#c0392b']})),t=>{const p=S(t*3)*30;const j=wt('h1','jordan',0,W0('h1',2.5))-w0('h1'),r=wt('h1','ricky',1,W0('h1',4))-w0('h1');return{cam:cam(t,1.13,1.03,4),fy:1420,w:pers({...BRO1,mood:'mad'},t,t>j&&t<j+1.2?'point':'idle',380,1760,1.0)+pers({...BRO2,mood:t>j+.4?'shock':'smug'},t,t>r&&t<r+1.2?'point':'idle',700+(t>j+.3&&t<j+1?p:0),1760,.9)+pers({...LIL,mood:t>r+.4?'shock':'calm'},t,'idle',1000+(t>r+.3&&t<r+1?p:0),1760,.7),u:BIG('A HOUSE FULL OF FIGHTS',t,.3,'#ffd12e',90,960,170)}});
add(wt('h1','next',0,W0('h1',7.5))-.1,()=>BG.street(),t=>({cam:cam(t,1.12,1.03,5),fy:1400,w:pers({...BRO1},t,'run',300+t*120,1760,1.0)+pers({...BRO2},t,'run',150+t*130,1760,.9)+pers({...LIL},t,'run',20+t*140,1760,.72)+pers({...DAD,mood:'happy'},t,'point',1180,1760,1.0),u:CHIP('NEXT DOOR · DAD JOHN',t,.2)}));
add(w0('h2'),()=>BG.locker({c:'#461d7c'}),t=>({cam:cam(t,1.14,1.03,4),fy:1380,w:pers({...LIL,mood:'happy',shirt:'#461d7c',trim:'#fdd023'},t,'idle',520,1760,.62)+guy({...JORDAN},t,'idle',900,1760,1.0),u:BIG('AGE 8',t,.6,'#ffd12e',140)+CHIP('LSU LOCKER ROOM',t,.2)}));
add(wt('h2','jordan',0,W0('h2',5.5))-.1,()=>BG.campus(),t=>({cam:cam(t,1.15,1.03,3),fy:1380,w:guy({...JORDAN},t,'shrug',700,1760,1.0),u:BIG('JORDAN GOT IN AT 17',t,.4,'#fff',90)}));
add(w0('h2b'),()=>BG.dorm(),t=>({cam:cam(t,1.13,1.03,4),fy:1400,w:pers({...LIL,shirt:'#461d7c',trim:'#fdd023',mood:'happy'},t,'cheer',520,1760,.62)+guy({...LSU,num:'',skin:'#7a4a2e'},t,'idle',900,1760,1.05),u:CHIP('PATRICK PETERSON',t,.4)+BIG("JORDAN'S ROOMMATE",t,1.2,'#ffd12e',90)}));
add(w0('h2c'),()=>noFg(BG.home({team:['#2e8b57','#c0392b']})),t=>({cam:cam(t,1.13,1.03,4),fy:1420,w:pers({...BRO1,mood:'shock'},t,'idle',330,1760,1.0)+pers({...BRO2,mood:'sad'},t,'idle',620,1760,.92)+pers({...LIL,mood:'smug'},t,'idle',980,1760,.72),u:BIG('WATCH AND LEARN',t,.4,'#ffd12e',110)+CHIP('TWO BIG BROTHERS',t,.1)}));
add(w0('c1b'),()=>BG.gym({c:'#2e7d32',banner:'DESTREHAN HIGH'}),t=>({cam:cam(t,1.12,1.03,4),fy:1380,w:pers({...KID,shirt:'#2e7d32',trim:'#fff'},t,'idle',700,1760,.72),u:BIG(`5'7"`,t,1.2,'#ffd12e',130)+CHIP('FRESHMAN',t,.1)}));
add(wt('c1b','and',0,w0('c1b')+3.8)-.1,day(['#2e7d32','#ffd12e','#ffffff'],65),t=>({cam:cam(t,1.12,1.03,3),fy:1400,w:guy({hc:'#2e7d32',hs:'#ffd12e',shirt:'#2e7d32',trim:'#fff',stripes:1,num:'',skin:'#8a5a3a',inR:ball(0,-14,.8,-40)},t,'throw',700,1760,.8),u:BIG('QUARTERBACK',t,.3,'#fff',110)}));
add(w0('h3b'),day(LSUC,111,{night:false}),t=>{const r=run(t,2.4,.9);return{cam:cam(t,1.13,1.03,4),fy:1400,w:guy({...LSU,num:'',skin:'#7a4a2e',mood2:'shock'},t,'idle',450,1760,.92)+guy({hc:'#ffffff',hs:'#2e7d32',shirt:'#ffffff',trim:'#2e7d32',stripes:1,num:'',skin:'#8a5a3a',inR:ball(0,-14,.8,-40)},t,'run',560+t*70,1760,.92),u:CHIP('LSU CAMP · 2016',t,.1)}});
add(wt('h3b','a',1,W0('h3b',6))-.1,()=>BG.combine(),t=>({cam:cam(t,1.14,1.03,3),fy:1380,w:pers({...KID,shirt:'#461d7c',trim:'#fdd023',skin:'#7a4a2e',mood:'shock'},t,'idle',700,1760,.9),u:CHIP("JA'MARR CHASE",t,.2)+(t>2.2?BIG('"WHO THAT IS?"',t,2.2,'#ffd12e',110):'')}));
add(w0('c1c'),day(['#2e7d32','#ffd12e','#ffffff'],121),t=>({cam:cam(t,1.15,1.03,3),fy:1380,w:guy({hc:'#2e7d32',hs:'#ffd12e',shirt:'#2e7d32',trim:'#fff',stripes:1,num:'',skin:'#8a5a3a'},t,'cheer',700,1760,.75+P(t,.2,1.5)*.3),u:BIG('A RECEIVER NOW',t,.9,'#ffd12e',110)+CHIP('SENIOR YEAR',t,.1)}));
add(wt('c1c','recruiting',0,w0('c1c')+3.2)-.3,()=>BG.combine(),t=>({cam:cam(t,1.12,1.03,5),fy:1420,w:pers({...KID,mood:'calm',inR:paper},t,'hold',700,1760,.9),u:pop(960,250,bk(t,1.5,.3),txt('#308',0,70,230,{f:'#ff5a4a'}))+(t>1.5?pop(960,420,bk(t,1.9),txt('WR IN THE COUNTRY',0,0,48)):'')}));
add(wt('c1c','308th',1,w0('c1c')+10.2)-.2,()=>BG.storm(),t=>({cam:cam(t,1.12,1.03,3),fy:1400,w:pers({...KID,mood:'sad'},t,'idle',700,1760,.9),u:BIG('OVERLOOKED',t,.3,'#ff5a4a',120)}));
add(w0('h3'),()=>BG.combine(),t=>({cam:cam(t,1.13,1.03,4),fy:1400,w:pers({...DAD,inR:hoop,mood:'happy'},t,'hold',520,1760,1.05)+guy({hc:'#2e7d32',hs:'#ffd12e',shirt:'#2e7d32',trim:'#fff',stripes:1,num:'',skin:'#8a5a3a'},t,'idle',920,1760,1.0),u:BIG('DAD SAW POTENTIAL',t,.5,'#ffd12e',90)}));
add(w0('c1d'),()=>BG.trophy(),t=>({cam:cam(t,1.12,1.03,4),fy:1420,w:pers({...KID,mood:'mad',inR:paper},t,'hold',700,1760,.9),u:CHIP('SIGNING DAY',t,.8)+BIG('SCHOOLWORK FIRST',t,2.4,'#fff',90)}));
add(w0('c1d')+5.0,()=>BG.campus(),t=>({cam:cam(t,1.12,1.03,3),fy:1360,w:pers({hat:'beanie',hc:'#461d7c',hs:'#fdd023',shirt:'#461d7c',trim:'#fdd023',pants:'#2f3a44',skin:'#e0ad83',inR:paper,mood:'happy'},t,'hold',700,1720,.95),u:BIG('HELD FOR HIM',t,.6,'#ffd12e',110)}));
add(wt('c1d','so',0,w0('c1d')+8.5),()=>BG.storm(),t=>({cam:cam(t,1.12,1.03,3),fy:1400,w:pers({...KID,mood:'calm'},t,'idle',700,1760,.9),u:BIG('DOUBTED EARLY',t,.4,'#ffd12e',110)}));
add(w0('h4'),()=>BG.campus(),t=>({cam:cam(t,1.13,1.03,4),fy:1380,w:guy({...LSU,num:'',skin:'#e0ad83'},t,'idle',330,1760,1.12)+guy({...JJL},t,'idle',700,1760,.85)+guy({...LSU,num:'',skin:'#7a4a2e'},t,'idle',1080,1760,1.12),u:CHIP('SHOWED UP LATE',t,.2)+(t>wt('h4','everybody',0,W0('h4',3.2))-w0('h4')?BIG('"A WALK-ON"',t,wt('h4','everybody',0,W0('h4',3.2))-w0('h4'),'#ff5a4a',110):'')}));
// CHAPTER 2: LSU
add(w0('c2a'),day(LSUC,67),t=>({cam:cam(t,1.15,1.03,4),fy:1380,w:guy({...LSU,num:9,skin:'#e0ad83',inR:ball(0,-14,.85,-40)},t,'throw',480,1760,.95)+guy({...JJL},t,'idle',980,1760,.95),u:CHIP('CH 2 · LSU',t,.1)}));
add(wt('c2a','then',0,w0('c2a')+5.5)-.1,()=>BG.tunnel({c:'#461d7c'}),t=>({cam:cam(t,1.12,1.03,3),fy:1380,w:guy({...JJL},t,'point',700,1760,.95),u:BIG('THE SLOT',t,.6,'#ffd12e',120)+CHIP('2019',t,.1)}));
add(w0('h5'),day(LSUC,104),t=>{const p=wt('h5','once',0,W0('h5',3))-w0('h5');return{cam:cam(t,t<p?1.12:1.2,t<p?1.04:1.08,4),fy:1420,w:guy({...BURROW},t,'idle',480,1760,.95)+guy({...JJL,mood2:t>p?'sad':'happy'},t,t>p?'sad':'idle',950,1760,.95),u:(t<p?BIG('"JETS"',t,.3,'#ffd12e',130):BIG('2 WEEKS, NO TD',t,p+.3,'#ff5a4a',100))}});
add(wt('h5',"burrow's",0,W0('h5',8.5))-.1,()=>BG.campus(),t=>({cam:cam(t,1.14,1.03,3),fy:1400,w:guy({...BURROW},t,'shrug',480,1760,.95)+guy({...JJL,mood2:'sad'},t,'sad',950,1760,.95),u:BIG('"DON\'T POUT"',t,.3,'#ffd12e',110)}));
add(w0('c2b'),night(['#bf5700','#ffffff','#bf5700'],69),t=>STAT.td(t,{us:JJL,them:TEX,n:3}),1330);
add(w0('c2b')+4.2,()=>BG.city({kind:'chicago'}),t=>({cam:cam(t,1.12,1.03,3),fy:1400,w:guy({...JJL},t,'dance',700,1760,1.0),u:BIG('THE GRIDDY',t,.3,'#ffd12e',120)}));
add(w0('c2b')+7.6,()=>BG.weights({c:'#2b6cb0'}),t=>({cam:cam(t,1.12,1.03,3),fy:1400,w:pers({...KID,shirt:'#2b6cb0',skin:'#7a4a2e'},t,'idle',700,1760,.9).replace('',''),u:CHIP('NEW ORLEANS · HIGH SCHOOL',t,.2)+BIG('ALLEN DAVIS',t,1.0,'#ffd12e',120)}));
add(w0('c2c'),night(LSUC,72),t=>({cam:cam(t,1.12,1.03,3),fy:1380,bob:1,w:conf(t,['#461d7c','#fdd023','#fff'])+guy({...JJL},t,'cheer',700,1760,1.0),u:BIG('NATIONAL CHAMPS',t,.2,'#ffd12e',110)}));
// CHAPTER 3: draft
const pick=(n,nm,t,a)=>pop(960,240,bk(t,a,.25),`<rect x="-330" y="-90" width="660" height="180" rx="22" fill="#12161b" stroke="#111" stroke-width="9"/>`+txt('PICK '+n,-170,28,70,{f:'#ffd12e',ns:1})+txt(nm,150,28,64,{ns:1}));
add(w0('c3a'),()=>BG.draft(),t=>{const b0=w0('c3a'),ts=[wt('c3a','ruggs',0,b0+2)-b0,wt('c3a','judy',0,b0+3.0)-b0,wt('c3a','lamb',0,b0+4.2)-b0,wt('c3a','rager',0,b0+5.4)-b0-.1],nm=[[12,'RUGGS'],[15,'JEUDY'],[17,'LAMB'],[21,'REAGOR']];let i=ts.length-1;while(i>0&&t<ts[i])i--;return{cam:cam(t,1.12,1.03,6),fy:1420,w:pers({...KID,shirt:'#461d7c',trim:'#fdd023',mood:i>1?'mad':'calm'},t,'idle',700,1760,.95),u:(t<ts[0]?BIG('RECEIVERS FIRST',t,.3,'#ff5a4a',110):BIG(nm[i][1],t,ts[i],'#ffd12e',130))+CHIP('APRIL 2020',t,.1)}});
add(wt('c3a','ruggs',0,w0('c3a')+2)-.15,()=>BG.den(),t=>{t+=wt('c3a','ruggs',0,w0('c3a')+2)-.15-w0('c3a');const b0=w0('c3a'),ts=[wt('c3a','ruggs',0,b0+2)-b0,wt('c3a','judy',0,b0+3.0)-b0,wt('c3a','lamb',0,b0+4.2)-b0,wt('c3a','rager',0,b0+5.4)-b0-.1],nm=[[12,'RUGGS'],[15,'JEUDY'],[17,'LAMB'],[21,'REAGOR']];let i=ts.length-1;while(i>0&&t<ts[i])i--;return{cam:cam(t,1.2,1.05,6),fy:1330,w:pers({...KID,shirt:'#461d7c',trim:'#fdd023',mood:i>1?'mad':'calm'},t,'idle',700,1700,.9),u:(t<ts[0]?BIG('RECEIVERS FIRST',t,.3,'#ff5a4a',110):BIG(nm[i][1],t,ts[i],'#ffd12e',130))+CHIP('APRIL 2020',t,.1)}});
add(w0('h6'),()=>noFg(BG.home({team:['#7a4a2e','#e8c48e']})),t=>{const r=wt('h6','philadelphia',0,W0('h6',6.5))-w0('h6');return{cam:cam(t,1.12,1.03,5),fy:1420,w:pers({...DAD},t,'idle',300,1760,1.0)+pers({...JJC,shirt:'#2b2f3a',trim:'#fff',mood:t>r+.3?'shock':'calm'},t,'idle',650,1760,1.0)+pers({...MOM},t,'idle',980,1760,.95),u:(t<r?BIG('MOCK DRAFTS: PHILLY',t,.6,'#ffd12e',90):BIG('PHILLY TAKES REAGOR',t,r+.2,'#ff5a4a',90))+CHIP('DRAFT NIGHT · ST. ROSE',t,.1)}});
add(wt('h6','saints',0,W0('h6',10.5))-.4,()=>BG.street(),t=>({cam:cam(t,1.14,1.03,3),fy:1400,w:pers({...SAINT,mood:'mad'},t,'point',450,1760,1.0)+pers({...SAINT,hc:'#1c1310',skin:'#8a5a3a',mood:'mad'},t,'idle',850,1760,.95),u:BIG('"ANYWHERE BUT MINNESOTA"',t,.8,'#ffd12e',80)}));
add(w0('h6b'),()=>noFg(BG.home({team:['#7a4a2e','#e8c48e']})),t=>({cam:cam(t,1.15,1.03,3),fy:1420,w:pers({...DAD,mood:'happy'},t,'idle',380,1760,1.0)+pers({...JJC,shirt:'#2b2f3a',trim:'#fff',inR:`<g transform='translate(0,-20)'><rect x='-26' y='-46' width='52' height='92' rx='10' fill='#2b2f3a' stroke='#111' stroke-width='6'/><rect x='-18' y='-36' width='36' height='62' rx='4' fill='#7fc4ff'/></g>`,mood:t>.8?'happy':'shock'},t,'hold',780,1760,1.0),u:BIG('THE CALL',t,.3,'#ffd12e',120)+(t>2.6?CHIP('BEFORE IT WAS ON TV',t,2.6):'')}));
add(w0('c3b'),()=>BG.draft({picks:['20','21','22']}),t=>({cam:cam(t,1.13,1.03,3),fy:1380,bob:1,w:guy({...JJ},t,'cheer',700,1760,1.0),u:pick(22,'JEFFERSON',t,.2)}));
add(wt('c3b','so',0,w0('c3b')+7.2)-2.6,()=>BG.city({kind:'seattle'}),t=>({cam:cam(t,1.12,1.03,4),fy:1400,w:guy({...VK,num:'',skin:'#7a4a2e',inR:suit},t,'run',1000-t*120,1760,.9),u:BIG('TRADED AWAY',t,.6,'#ff5a4a',110)+CHIP('STEFON DIGGS',t,.1)}));
add(wt('c3b','so',0,w0('c3b')+7.2),()=>BG.stormroof(),t=>({cam:cam(t,1.12,1.03,4),fy:1380,w:guy({...JJ},t,'idle',700,1760,1.0),u:BIG('REPLACING A STAR',t,.4,'#ffd12e',110)}));
// CHAPTER 4: rookie
add(w0('h7'),day(VKC,101),t=>({cam:cam(t,1.13,1.03,4),fy:1400,bob:1,w:guy({...JJ,inR:ball(0,-14,.85,-40)},t,'dance',700,1760,1.0),u:CHIP('FIRST NFL TOUCHDOWN',t,.1)+BIG('THE GRIDDY',t,1.2,'#ffd12e',120)}));
add(wt('h7','and',0,W0('h7',5.5))-.1,()=>BG.locker({c:'#4f2683'}),t=>({cam:cam(t,1.13,1.03,4),fy:1380,w:guy({...VK,num:19,skin:'#e0ad83'},t,t>2.8?'dance':'idle',470,1760,1.0)+guy({...JJ},t,'dance',950,1760,.95),u:BIG('LEARNS FROM THIELEN',t,.4,'#ffd12e',90)}));
// CHAPTER 5: Buffalo
add(w0('c5x'),day(BUFC,80),t=>({cam:cam(t,1.15,1.03,3),fy:1380,w:guy({...BUF,num:'',skin:'#7a4a2e'},t,'idle',450,1760,.95)+guy({...JJ},t,'idle',950,1760,.95),u:CHIP('2022 · AT BUFFALO',t,.1)+BIG('LATE, AND BEHIND',t,.8,'#ff5a4a',100)}));
add(wt('c5x','cousins',0,W0('c5x',4.8))-.15,day(BUFC,81,{cols:['#00338d','#c60c30','#ffffff','#ffffff']}),t=>{const r=catchPlay(t*.62,true);return r});
add(wt('c5x','with',0,W0('c5x',10))-.1,day(BUFC,82),t=>{const r=catchPlay(t*.5+1.2,true);r.cam.z-=.1;r.fy=1300;r.u=BIG('ONE HAND',t,.2,'#ffd12e',90,1500,140);return r});
add(wt('c5x','minnesota',1,W0('c5x',11.5))-.1,()=>BG.bus({c:'#4f2683'}),t=>({cam:cam(t,1.12,1.03,3),fy:1400,bob:1,w:guy({...JJ},t,'cheer',700,1760,1.0),u:BIG('WIN IN OVERTIME',t,.3,'#ffd12e',100)}));
// CHAPTER 6: money and home
add(w0('h8'),()=>BG.combine(),t=>({cam:cam(t,1.12,1.03,4),fy:1400,w:pers({...JJC,shirt:'#59636d',inR:dumb,R:[150,150]},t,'idle',700,1760,1.0),u:CHIP('SPRING 2024',t,.1)+BIG('SKIPS VOLUNTARY WORKOUTS',t,1.4,'#fff',80)}));
add(wt('h8','but',0,W0('h8',5.5))-.1,()=>BG.condo(),t=>({cam:cam(t,1.13,1.03,4),fy:1380,w:guy({...JJ,inR:ball(0,-14,.85,-40)},t,'run',350+t*110,1760,1.0),u:BIG('"I DIDN\'T SIT OUT"',t,.3,'#ffd12e',100)}));
add(wt('h8','in',1,W0('h8',12))-.1,()=>BG.office(),t=>({cam:cam(t,1.12,1.03,4),fy:1330,w:guy({...JJ,inR:money,R:[230,170]},t,'hold',700,1700,.95),u:COUNT(140,t,1.2,1.2,{pre:'$',suf:'M',lab:'NEW DEAL'})+CHIP('JUNE 2024',t,.1)}));
add(w0('h9'),()=>BG.trophy(),t=>({cam:cam(t,1.12,1.03,4),fy:1360,w:pers({...MOM,mood:'happy'},t,'idle',260,1720,.9)+pers({...DAD,mood:'happy'},t,'idle',480,1720,.95)+pers({...JJC,shirt:'#2b2f3a',trim:'#fff',inR:mic,mood:'happy'},t,'hold',780,1720,1.0)+pers({...JJC,hc:'#2b1d14',shirt:'#461d7c',trim:'#fdd023',skin:'#7a4a2e'},t,'idle',1080,1720,1.0),u:CHIP('PRESS CONFERENCE · FAMILY',t,.2)}));
add(wt('h9','i',0,W0('h9',5))-.1,()=>BG.city({kind:'chicago'}),t=>({cam:cam(t,1.14,1.03,4),fy:1400,w:pers({...JJC,mood:'smug'},t,'idle',700,1760,1.0),u:BIG('NO MANSION',t,.4,'#ffd12e',130)}));
add(w0('h9b'),()=>noFg(BG.home({team:['#c2417a','#ffd6e6']})),t=>({cam:cam(t,1.14,1.03,4),fy:1420,w:pers({...MOM,inR:`<g transform='translate(0,-30)'><rect x='-40' y='-50' width='80' height='100' rx='18' fill='#dff3ff' stroke='#111' stroke-width='6' opacity='.95'/><circle cx='-14' cy='10' r='12' fill='#d8343c'/><circle cx='12' cy='22' r='12' fill='#f2b233'/><circle cx='8' cy='-8' r='11' fill='#4caf50'/><rect x='-44' y='-62' width='88' height='16' rx='6' fill='#c2417a' stroke='#111' stroke-width='5'/></g>`,mood:'smug'},t,'hold',480,1760,.95)+pers({...JJC,mood:'happy'},t,'idle',900,1760,1.0),u:BIG('CANDY JARS',t,.3,'#ffd12e',110)+(t>3?CHIP('"FOR HIS FRIENDS"',t,3):'')}));
add(w0('h9c'),()=>BG.paris(),t=>({cam:cam(t,1.13,1.03,4),fy:1380,w:pers({...JJC,shirt:'#1c1c24',trim:'#ffd12e',mood:'happy'},t,'run',420+t*40,1760,1.0)+pers({...SUITC,shirt:'#3a4656',mood:'smug'},t,'run',150+t*40,1760,1.0),u:CHIP('VOGUE WORLD · PARIS 2024',t,.2)+BIG('WITH JOE BURROW',t,1.2,'#ffd12e',100)}));
add(w0('h9d'),()=>BG.stormroof(),t=>({cam:cam(t,1.12,1.04,4),fy:1420,w:pers({...JJC,mood:'happy'},t,'idle',700,1760,1.0),u:CHIP('MINNESOTA',t,.1)+BIG('"VERY LOW KEY"',t,2.2,'#ffd12e',110)}));
add(w0('h10'),()=>BG.street(),t=>({cam:cam(t,1.13,1.03,3),fy:1400,w:pers({...JJC,inR:dumb,R:[150,150]},t,'idle',560,1760,1.0)+pers({...KID,shirt:'#c0392b',mood:'happy'},t,'cheer',920,1760,.7),u:CHIP('A PARK IN ST. ROSE',t,.2)+BIG('GIVING BACK',t,.6,'#ffd12e',110)}));
add(wt('h10','and',0,W0('h10',3.5))-.1,()=>BG.hall(),t=>({cam:cam(t,1.13,1.03,3),fy:1400,w:pers({...JJC,inR:bag},t,'hold',560,1760,1.0)+pers({hat:'hair',hc:'#5a3a1c',shirt:'#4f2683',trim:'#ffc62f',pants:'#3b4a5a',skin:'#e0ad83',full:1,mood:'happy'},t,'idle',900,1760,.95),u:BIG('THANKSGIVING MEALS',t,.3,'#ffd12e',100)}));
// CHAPTER 7: the slump
add(w0('c7a'),()=>BG.stormroof(),t=>({cam:cam(t,1.12,1.03,4),fy:1420,w:guy({...JJ},t,'sad',700,1760,.95),u:(t>2.2?BIG('TOUCHDOWNS DRY UP',t,2.2,'#ff5a4a',100):'')+CHIP('2025',t,.1)}));
add(wt('c7a','his',0,W0('c7a',4.2))-.1,()=>BG.bus({c:'#4f2683'}),t=>({cam:cam(t,1.08,1.03,4),fy:1360,w:guy({...JJ},t,t>3?'sad':'idle',700,1760,.95),u:BIG('~67 YARDS A GAME',t,.6,'#ff5a4a',110)+CHIP('SINCE 2025',t,.1)}));
add(w0('h7b'),night(['#fb4f14','#000000','#ffffff'],112),t=>({cam:cam(t,1.13,1.03,4),fy:1380,w:guy({hc:'#000000',hs:'#fb4f14',shirt:'#fb4f14',trim:'#000',stripes:1,num:'',skin:'#7a4a2e',...(t>3.1?{R:[430,95],L:[-120,130],mood:'happy'}:{})},t,'idle',mix(360,560,P(t,1.5,3)),1760,.95)+guy({...JJ,...(t>3.1?{L:[-330,165],R:[120,130],mood:'happy'}:{})},t,'idle',mix(1040,840,P(t,1.5,3)),1760,.95),u:CHIP("VS JA'MARR CHASE · 2025",t,.1)+(t>3.4?BIG('A HUG AT MIDFIELD',t,3.4,'#ffd12e',100):'')}));
add(wt('h7b',"we'll",0,W0('h7b',7.5))-.15,()=>BG.tunnel({c:'#fb4f14'}),t=>({cam:cam(t,1.15,1.04,4),fy:1380,w:guy({hc:'#000000',hs:'#fb4f14',shirt:'#fb4f14',trim:'#000',stripes:1,num:'',skin:'#7a4a2e',mood:'happy'},t,'idle',580,1760,1.0)+guy({...JJ},t,'point',840,1760,1.0),u:(t>1.6?BIG('"LOVE, GANG. ALWAYS."',t,1.6,'#ffd12e',90):'')}));
add(w0('h11'),()=>BG.storm(),t=>({cam:cam(t,1.14,1.04,3),fy:1400,w:guy({...JJ,mood2:'mad'},t,'idle',700,1760,1.0),u:BIG('"I HATE TO LOSE"',t,1.6,'#ff5a4a',110)}));
add(w0('c7b'),()=>BG.practice(),t=>{let w='';[[0,'#e0ad83'],[1.6,'#d9a57c'],[3.0,'#c9915e']].forEach(([a,sk],i)=>{if(t>a-.2&&t<a+1.3)w+=guy({...QBV,skin:sk},t-a,'run',mix(-180,400,P(t,a-.2,a+.3,'power2.out'))-mix(0,620,P(t,a+.85,a+1.25,'power2.in')),1760,.9)});return{cam:cam(t,1.1,1.03,5),fy:1380,w:w+guy({...JJ,mood2:'shock'},t,'idle',1060,1760,.85),u:BIG('NEW QB AGAIN',t,.4,'#fff',100)}});
add(wt('c7b','jefferson',0,W0('c7b',5.3))-.1,()=>BG.training(),t=>{const k=P(t,.4,.9,'back.out(2)');return{cam:cam(t,1.15,1.04,3),fy:1400,w:guy({...JJ,mood2:'shock',tilt:k*12},t,t<.5?'run':'sad',t<.5?500+t*300:650,1760,1.0),u:t>.6?pop(760,880,bk(t,.6),card('ANKLE',40,'#ff5a4a','#fff')):''}});
add(wt('c7b','and',0,W0('c7b',7.5))-.1,()=>BG.studio({l:'NFL TALK',m:'LIVE',r:'ANALYSIS'}),t=>({cam:cam(t,1.12,1.03,3),fy:1420,w:pers({...SUITC,inR:mic},t,'hold',700,1760,.95),u:BIG('"LOST HALF A STEP"',t,1.2,'#ff5a4a',100)+CHIP('CHRIS SIMMS, ANALYST',t,.2)}));
add(w0('h12'),()=>BG.press(),t=>({cam:cam(t,1.12,1.03,4),fy:1380,w:guy({...JJ},t,'sad',420,1760,.95)+pers({hat:'hair',hc:'#3a2a20',shirt:'#59636d',trim:'#fff',pants:'#2f3a44',skin:'#e0ad83',full:1,inR:mic},t,'hold',950,1760,.9),u:BIG('NO INTERVIEWS',t,.8,'#fff',100)+CHIP('AFTER A LOSS TO DETROIT',t,.2)}));
add(wt('h12','his',0,W0('h12',4.5))-.1,()=>BG.tunnel({c:'#4f2683'}),t=>({cam:cam(t,1.12,1.03,4),fy:1380,w:pers({...SUITC,hc:'#5a3a1c',shirt:'#4f2683',trim:'#ffc62f',mood:'calm'},t,'idle',700,1760,1.0),u:CHIP("COACH KEVIN O'CONNELL",t,.2)+BIG('"I DON\'T FAULT THE FRUSTRATION"',t,1.2,'#ffd12e',70)}));
// CHAPTER 8: Cousins comes back, the record
add(w0('c8a'),()=>BG.studio({l:'NFL TALK',m:'BREAKING',r:'TRADE'}),t=>({cam:cam(t,1.12,1.03,3),fy:1400,w:pers({...SUITP,shirt:'#4f2683',trim:'#ffc62f',inR:paper},t,'hold',700,1760,.95),u:BIG('3RD-ROUND PICK',t,.8,'#ffd12e',100)+CHIP('NOV 2026 · TRADE',t,.1)}));
add(w0('c8a')+4.4,()=>BG.airport(),t=>({cam:cam(t,1.12,1.03,3),fy:1380,w:guy({...QBV,inR:ball(0,-14,.85,-40)},t,'run',300+t*120,1760,1.0),u:BIG('KIRK COUSINS',t,.3,'#ffd12e',110)}));
add(w0('c8b'),day(['#101820','#0085ca','#a5acaf'],91),t=>STAT.td(t,{us:JJ,them:CAR,label:'64-YD TD'}),1330);
add(w0('h13'),()=>BG.locker({c:'#4f2683'}),t=>({cam:cam(t,1.12,1.03,3),fy:1360,w:guy({...JJ},t,'cheer',700,1720,.95),u:BIG('"LOOKED LIKE MYSELF"',t,.3,'#ffd12e',90)}));
add(wt('h13','earlier',0,W0('h13',5))-.3,()=>BG.office(),t=>({cam:cam(t,1.16,1.04,3),fy:1420,w:guy({...JJ,mood2:'sad'},t,'sad',700,1760,1.0),u:(t<2.2?BIG('HE ADMITS IT',t,.2,'#fff',100):BIG('"THAT STEP"',t,2.2,'#ff5a4a',110))}));
add(wt('h13','cousins',0,W0('h13',9.5))-.1,()=>BG.press(),t=>({cam:cam(t,1.12,1.03,3),fy:1380,w:guy({...QBV,inR:ball(0,-14,.85,-40)},t,'throw',480,1760,.95)+guy({...JJ},t,'cheer',950,1760,.95),u:BIG('"THE JUSTIN I REMEMBERED"',t,.5,'#ffd12e',80)+CHIP('KIRK COUSINS',t,.2)}));
add(w0('c8d'),night(['#5a1414','#ffb612','#4f2683'],94),t=>{const tp=wt('c8d','passes',0,w0('c8d')+3.6)+.15-w0('c8d'),h=k=>1960-k/9522*400,k=9463/9522+P(t,tp,tp+.5,'power2.out')*59/9522,jp=t>tp+.6?Math.abs(S((t-tp-.6)*6))*50:0;return{cam:cam(t,1.08,1.02,5),fy:1560,bob:1,w:pillar(450,h(9487),300,'#9aa3ab','HOLT','')+pillar(950,mix(1960,h(9522),k),300,'#4f2683','JEFFERSON',Math.round(9522*k).toLocaleString('en-US'))+pl({...JJ,x:950,y:mix(1960,h(9522),k)-384*.7-6-jp,s:.7,mood:'happy',L:[-150,-120],R:[150,-120]}),u:CHIP('DEC 26 · FIRST 7 SEASONS',t,.1)}});
add(wt('c8d','most',0,w0('c8d')+5),()=>BG.city({kind:'sf'}),t=>({cam:cam(t,1.12,1.03,3),fy:1400,bob:1,w:guy({...JJ,inR:ball(0,-14,.85,-40)},t,'cheer',700,1760,1.0),u:BIG('MOST EVER',t,.2,'#ffd12e',130)+CHIP('FIRST 7 SEASONS',t,.1)}));
add(wt('c8d','asked',0,w0('c8d')+12.5),()=>BG.press(),t=>({cam:cam(t,1.12,1.03,3),fy:1330,w:guy({...JJ,inR:mic},t,'hold',700,1700,.95),u:CHIP('AFTER THE LOSS',t,.1)}));
// VERDICT
add(w0('v1'),()=>BG.storm(),t=>({cam:cam(t,1.12,1.03,4),fy:1400,w:guy({...JJ},t,'sad',700,1760,.95),u:(t<3.4?BIG('LOST A STEP?',t,.2,'#fff',120):COUNT(67,t,3.4,.8,{lab:'YARDS A GAME, 2 YEARS',c:'#ff5a4a'}))}));
add(wt('v1','and',0,W0('v1',7.3))-.1,()=>BG.studio({l:'LOST A STEP?',m:'THE CASE',r:'YES OR NO'}),t=>({cam:cam(t,1.12,1.03,3),fy:1380,w:guy({...JJ},t,'shrug',700,1760,1.0),u:BIG('HIS OWN WORDS',t,.2,'#ff5a4a',110)}));
add(w0('v2'),()=>BG.snowfield(),t=>{let w='';const n=Math.min(7,Math.floor(P(t,.8,3.2,'none')*7.99));for(let i=0;i<7;i++){const top=1960-(i<n?560:0);w+=`<rect x="${330+i*130}" y="${top}" width="100" height="${1960-top}" fill="#4f2683" stroke="#111" stroke-width="7"/>`+(i<n?txt("'"+String(20+i).padStart(2,'0'),380+i*130,top+70,38):'')}w+=guy({...JJ},t,n>=7?'cheer':'idle',190,1760,.8);return{cam:cam(t,1.08,1.02,5),fy:1440,w,u:BIG('7 STRAIGHT 1,000-YD SEASONS',t,.3,'#ffd12e',80)}});
add(wt('v2','with',0,W0('v2',4.3))-.1,()=>BG.practice({s:'PRACTICE · MINNESOTA'}),t=>({cam:cam(t,1.12,1.03,3),fy:1380,w:guy({...QBV,inR:ball(0,-14,.85,-40)},t,'throw',480,1760,.95)+guy({...JJ},t,'cheer',950,1760,.95),u:BIG('THE OLD JEFFERSON',t,.3,'#ffd12e',100)}));
add(w0('v3'),()=>BG.city({kind:'dallas'}),t=>({cam:cam(t,1.12,1.03,4),fy:1400,w:guy({...JJ},t,'idle',700,1760,1.0),u:BIG('OUR TAKE',t,.1,'#fff',90,960,150)+(t>1.1?BIG('LOST IT FOR A WHILE',t,1.1,'#ff5a4a',100,960,300):'')}));
add(wt('v3','sprained',0,W0('v3',2.6))-.5,()=>BG.locker({c:'#4f2683',dark:.4}),t=>{let w='';[[0,'#e0ad83'],[.8,'#d9a57c'],[1.6,'#c9915e']].forEach(([a,sk])=>{if(t>a-.3)w+=guy({...QBV,skin:sk},t-a,'idle',mix(-180,300+a*260,P(t,a-.3,a+.2,'power2.out')),1760,.8)});return{cam:cam(t,1.12,1.03,3),fy:1380,w:w+guy({...JJ,mood2:'shock'},t,'idle',1180,1760,.85),u:BIG('ANKLE + QB MERRY-GO-ROUND',t,.2,'#ff5a4a',80)}});
add(wt('v3','but',0,W0('v3',6))-.1,night(VKC,98,{glow:'#6b4fb0'}),t=>({cam:cam(t,1.12,1.03,3),fy:1380,bob:1,w:guy({...JJ},t,'cheer',700,1760,1.0),u:BIG('IT CAME BACK',t,.2,'#ffd12e',120)}));
add(wt('v3','the',0,W0('v3',7.4))-.1,()=>BG.bayou(),t=>({cam:cam(t,1.12,1.03,3),fy:1380,w:pers({...KID,inR:ball(0,-14,.7,-40)},t,'run',350+t*120,1760,.8),u:BIG('#308',t,.3,'#ff5a4a',130)}));
add(wt('v3','just',0,W0('v3',10.5))-.4,()=>BG.practice({c:'#2b3a4a',s:'INDOOR FIELD'}),t=>({cam:cam(t,1.12,1.03,3),fy:1380,w:guy({...QBV,inR:ball(0,-14,.85,-40)},t,'throw',460,1760,.92)+guy({...JJ},t,'run',800+t*90,1760,.95),u:BIG('THROW HIM THE BALL',t,.3,'#ffd12e',100)}));
add(w0('end'),()=>BG.press(),t=>({cam:cam(t,1.12,1.03,3),fy:1380,w:guy({...JJ},t,'shrug',700,1760,1.0),u:BIG('STEP or NO STEP?',t,.2,'#ffd12e',110)+(t>1.6?BIG('COMMENT ↓',t,1.6,'#fff',90,960,400):'')}));
add(wt('end','and',0,w0('end')+4.0),day(['#203731','#ffb612','#ffffff'],130),t=>({cam:cam(t,1.12,1.03,3),fy:1420,w:pers({hat:'hair',hc:'#2b1d14',shirt:'#203731',trim:'#ffb612',pants:'#3b5575',skin:'#e0ad83',mood:'smug'},t,'idle',700,1760,.95),u:BIG('SEND TO A PACKERS FAN',t,.2,'#ffd12e',90)+(t>1.0?BIG('WASHED?',t,1.0,'#fff',100,960,400):'')}));
add(wt('end','next',0,w0('end')+7.2),()=>BG.stadium({cols:['#125740','#ffffff','#4f2683'],wall:'#125740',trim:'#fff',seed:97}),t=>({cam:cam(t,1.12,1.03,3),fy:1380,w:guy({...JJ},t,'point',700,1760,1.0),u:CHIP('NEXT: AT THE JETS, SUNDAY',t,.1)}));

add(SEG.end[1]+.15,()=>BG.tunnel({c:'#ff6b1a'}),t=>({cam:cam(t,1.08,1.02,2),fy:1300,w:'',u:`<rect width="1920" height="1080" fill="#0b0f14" opacity=".55"/>`+pop(960,470,bk(t,.05,.35),txt('FOLLOW',0,0,170,{f:'#fff'}))+pop(960,670,bk(t,.25,.35),txt('FOR MORE',0,0,170,{f:'#ff6b1a'}))}));

add(wt('h6','philadelphia',0,W0('h6',6.5))-.1,()=>BG.draft(),t=>({cam:cam(t,1.25,1.1,3),fy:1420,w:pers({...JJC,shirt:'#2b2f3a',trim:'#fff',mood:'shock'},t,'idle',700,1760,1.1),u:BIG('PHILLY TAKES REAGOR',t,.3,'#ff5a4a',90)}));
add(wt('h9c','laughs',0,W0('h9c',5))-.1,()=>BG.paris(),t=>({cam:cam(t,1.2,1.06,3),fy:1380,w:pers({...JJC,shirt:'#1c1c24',trim:'#ffd12e',mood:'happy'},t,'idle',700,1760,1.05),u:BIG('NOT USED TO DRESSING UP',t,.3,'#ffd12e',80)}));

add(wt('h5','once',0,W0('h5',3))-.1,()=>BG.storm(),t=>({cam:cam(t,1.13,1.03,3),fy:1400,w:guy({...JJL,mood2:'sad'},t,'sad',700,1760,1.0),u:BIG('2 WEEKS, NO TD',t,.3,'#ff5a4a',100)}));
add(wt('h3','low',0,W0('h3',4.5))-.1,night(['#2e7d32','#ffd12e','#ffffff'],77),t=>({cam:cam(t,1.13,1.03,3),fy:1400,w:guy({hc:'#2e7d32',hs:'#ffd12e',shirt:'#2e7d32',trim:'#fff',stripes:1,num:'',skin:'#8a5a3a'},t,'run',300+t*90,1760,1.0),u:BIG('IF HE WORKED AT IT',t,.5,'#ffd12e',90)}));
add(wt('h7b','hug',0,W0('h7b',5))-.1,night(['#fb4f14','#000000','#ffffff'],113),t=>({cam:cam(t,1.3,1.12,3),fy:1380,w:guy({hc:'#000000',hs:'#fb4f14',shirt:'#fb4f14',trim:'#000',stripes:1,num:'',skin:'#7a4a2e',mood:'happy',R:[430,95],L:[-120,130]},t,'idle',560,1760,1.0)+guy({...JJ,mood:'happy',L:[-330,165],R:[120,130]},t,'idle',840,1760,1.0),u:BIG('A HUG AT MIDFIELD',t,.2,'#ffd12e',100)}));
SH.sort((a,b)=>a[0]-b[0]);
