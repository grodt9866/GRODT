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
// PEAK (0-cut): Buffalo, day, the catch frozen before the result; camera rushes into the sky at the end
const CUT=SEG.tease[0]-.42;
add(0,day(BUFC,61),t=>{const r=catchPlay(t*.9+.5,false);r.fy=1320+120*(1-P(t,0,.5));const k=P(t,CUT-.55,CUT,'power2.in');r.cam={z:r.cam.z+k*2.2,x:0,y:0};r.fy=mix(r.fy,330,k);r.u=(t>CUT-.6?'':(t<1.6?'':SB('BILLS',27,'VIKINGS',23,t,1.6,{mid:'4TH & 18',k:.5,y:245,x:250}))+CHIP('2022 · AT BUFFALO',t,.3));return r});
// TEASE
const tz=CUT;
add(tz,night(VKC,62),t=>({cam:cam(t,1.15,1.03,3),fy:1360,bob:1,w:guy({...JJ,inR:ball(0,-14,.85,-40)},t,'hold',700,1760,1.0),u:(t<.3?`<rect width="1920" height="1080" fill="#8fcbf2" opacity="${1-t/.3}"/>`:'')+COUNT(9522,t,.8,1.6,{lab:'YARDS · FIRST 7 SEASONS'})}));
add(wt('tease','but',0,tz+4.3),()=>BG.office(),t=>({cam:cam(t,1.12,1.03,3),fy:1330,w:pers({...SUITP,inR:watch},t,'hold',560,1700,.95)+`<g>${pl({...JJ,x:1000,y:1700-384*.6,s:.6,mood:'calm',L:[-130,150],R:[130,150]})}</g>`,u:BIG('HALF A STEP?',t,.4,'#ff5a4a',120)}));
add(wt('tease','so',0,tz+6.8),()=>BG.tunnel({c:'#ffc62f'}),t=>({cam:cam(t,1.15,1.03,2),fy:1380,w:guy({...JJ},t,'shrug',700,1760,1.0),u:pop(960,230,bk(t,.1),txt('?',0,60,220,{f:'#ffd12e'}))}));
add(wt('tease','louisiana',0,tz+8),()=>BG.street(),t=>({cam:cam(t,1.12,1.04,1.5),fy:1380,w:pers({...KID,inR:ball(0,-14,.7,-40)},t,'run',600+t*80,1760,.8),u:CHIP('LOUISIANA',t,.1)}));
add(wt('tease','buffalo',0,tz+9.3),day(BUFC,63),t=>{const r=catchPlay(t*.8+1.0,false);r.u=CHIP('BUFFALO',t,.05);return r});
add(wt('tease','slump',0,tz+10.1),()=>BG.storm(),t=>({cam:cam(t,1.12,1.03,2),fy:1380,w:guy({...JJ},t,'sad',700,1760,1.0),u:CHIP('THE SLUMP',t,.05)}));
add(wt('tease','settle',0,tz+11),()=>BG.trophy(),t=>({cam:cam(t,1.12,1.03,2),fy:1300,w:'',u:BIG('LOST A STEP?',t,.1,'#ffd12e',130,960,240)}));
// CHAPTER 1: St. Rose
const c1=w0('c1a');
add(c1,()=>BG.street(),t=>({cam:cam(t,1.15,1.04,4),fy:1380,w:pers({...KID,shirt:'#2e6fb5',trim:'#fff'},t,'idle',420,1760,.7)+pers({...KID,shirt:'#c0392b'},t,'idle',650,1760,.95)+pers({...KID,shirt:'#2e8b57'},t,'idle',900,1760,1.0),u:CHIP('ST. ROSE, LOUISIANA',t,.2)+BIG('3 BROTHERS',t,3.6,'#ffd12e',110)}));
add(w0('c1a')+6.6,night(LSUC,64),t=>({cam:cam(t,1.13,1.03,4),fy:1380,w:guy({...LSU,num:'',skin:'#8a5a3a',inR:ball(0,-14,.85,-40)},t,'throw',700,1760,1.0),u:COUNT(32,t,1.2,1.2,{lab:'STARTS AT QB'})+CHIP('LSU',t,.1)}));
add(w0('c1b'),()=>BG.locker({c:'#2e7d32'}),t=>({cam:cam(t,1.12,1.03,4),fy:1380,w:pers({...KID,shirt:'#2e7d32',trim:'#fff'},t,'idle',700,1760,.72),u:BIG(`5'7" · 155 LB`,t,1.2,'#ffd12e',110)+CHIP('FRESHMAN',t,.1)}));
add(w0('c1b')+5.0,day(['#2e7d32','#ffd12e','#ffffff'],65),t=>({cam:cam(t,1.12,1.03,3),fy:1400,w:guy({hc:'#2e7d32',hs:'#ffd12e',shirt:'#2e7d32',trim:'#fff',stripes:1,num:'',skin:'#8a5a3a',inR:ball(0,-14,.8,-40)},t,'throw',700,1760,.8),u:BIG('QUARTERBACK',t,.3,'#fff',110)}));
add(w0('c1c'),night(['#2e7d32','#ffd12e','#ffffff'],66),t=>({cam:cam(t,1.15,1.03,3),fy:1380,w:guy({hc:'#2e7d32',hs:'#ffd12e',shirt:'#2e7d32',trim:'#fff',stripes:1,num:'',skin:'#8a5a3a'},t,'cheer',700,1760,.75+P(t,.2,1.5)*.3),u:BIG(`6'3"`,t,.9,'#ffd12e',150)+CHIP('SENIOR YEAR',t,.1)}));
add(w0('c1c')+4.2,()=>BG.office(),t=>({cam:cam(t,1.12,1.03,5),fy:1330,w:pers({...KID,mood:'calm',inR:paper},t,'hold',700,1700,.9),u:pop(960,250,bk(t,1.5,.3),txt('#308',0,70,230,{f:'#ff5a4a'}))+(t>1.5?pop(960,420,bk(t,1.9),txt('WR IN THE COUNTRY',0,0,48)):'')}));
add(w0('c1c')+10.0,()=>noFg(BG.home({team:['#461d7c','#fdd023']})),t=>({cam:cam(t,1.12,1.03,3),fy:1420,w:pers({...KID,mood:'sad'},t,'idle',700,1760,.9),u:stars2(2,t,.2)}));
add(w0('c1d'),()=>noFg(BG.home({dark:1,team:['#461d7c','#fdd023']})),t=>({cam:cam(t,1.12,1.03,4),fy:1420,w:pers({...KID,mood:'mad',inR:paper},t,'hold',700,1760,.9),u:CHIP('SIGNING DAY',t,.8)+BIG('SCHOOLWORK FIRST',t,2.4,'#fff',90)}));
add(w0('c1d')+5.0,()=>BG.locker({c:'#461d7c'}),t=>({cam:cam(t,1.12,1.03,3),fy:1360,w:pers({hat:'beanie',hc:'#461d7c',hs:'#fdd023',shirt:'#461d7c',trim:'#fdd023',pants:'#2f3a44',skin:'#e0ad83',inR:paper,mood:'happy'},t,'hold',700,1720,.95),u:BIG('HELD FOR HIM',t,.6,'#ffd12e',110)}));
add(wt('c1d','so',0,w0('c1d')+8.5),()=>BG.storm(),t=>({cam:cam(t,1.12,1.03,3),fy:1400,w:pers({...KID,mood:'calm'},t,'idle',700,1760,.9),u:BIG('DOUBTED EARLY',t,.4,'#ffd12e',110)}));
// CHAPTER 2: LSU
add(w0('c2a'),day(LSUC,67),t=>({cam:cam(t,1.15,1.03,4),fy:1380,w:guy({...LSU,num:9,skin:'#e0ad83',inR:ball(0,-14,.85,-40)},t,'throw',480,1760,.95)+guy({...JJL},t,'idle',980,1760,.95),u:CHIP('CH 2 · LSU',t,.1)+(t>4.5?COUNT(54,t,4.5,1,{lab:'CATCHES IN 2018'}):'')}));
add(w0('c2a')+7.4,()=>BG.tunnel({c:'#461d7c'}),t=>({cam:cam(t,1.12,1.03,3),fy:1380,w:guy({...JJL},t,'point',700,1760,.95),u:BIG('THE SLOT',t,.6,'#ffd12e',120)+CHIP('2019',t,.1)}));
add(w0('c2b'),night(['#bf5700','#ffffff','#bf5700'],69),t=>STAT.td(t,{us:JJL,them:TEX,n:3}),1330);
add(w0('c2b')+4.2,()=>BG.city({kind:'chicago'}),t=>({cam:cam(t,1.12,1.03,3),fy:1400,w:guy({...JJL},t,'dance',700,1760,1.0),u:BIG('THE GRIDDY',t,.3,'#ffd12e',120)}));
add(w0('c2b')+7.6,()=>BG.combine(),t=>({cam:cam(t,1.12,1.03,3),fy:1400,w:pers({...KID,shirt:'#2b6cb0',skin:'#7a4a2e'},t,'idle',700,1760,.9).replace('',''),u:CHIP('NEW ORLEANS WEIGHT ROOM',t,.2)+BIG('2017',t,1.0,'#ffd12e',140)}));
add(w0('c2c'),night(['#841617','#fdf9d8','#841617'],70,{glow:'#c8343c'}),t=>STAT.pass(t,{us:JJL,them:OU,v:227,label:'REC YARDS'}),1190);
add(w0('c2c')+4.6,night(['#461d7c','#fdd023','#841617'],71),t=>STAT.td(t,{us:JJL,them:OU,n:4}),1330);
add(w0('c2c')+8.6,()=>BG.trophy(),t=>({cam:cam(t,1.12,1.03,3),fy:1340,w:guy({...JJL,inR:cup},t,'hold',700,1700,.9),u:BIG('CFP RECORD',t,.3,'#ffd12e',120)+CHIP('4 TD · FIRST HALF',t,.1)}));
add(w0('c2d'),night(LSUC,72),t=>({cam:cam(t,1.12,1.03,3),fy:1380,bob:1,w:conf(t,['#461d7c','#fdd023','#fff'])+guy({...JJL},t,'cheer',700,1760,1.0),u:BIG('NATIONAL CHAMPS',t,.2,'#ffd12e',110)}));
add(w0('c2d')+2.6,()=>BG.office(),t=>({cam:cam(t,1.12,1.03,3),fy:1330,w:guy({...JJL,mood2:'mad'},t,'idle',700,1720,.9),u:BIG('4 WRs FIRST',t,.2,'#ff5a4a',120)}));
// CHAPTER 3: draft
const pick=(n,nm,t,a)=>pop(960,240,bk(t,a,.25),`<rect x="-330" y="-90" width="660" height="180" rx="22" fill="#12161b" stroke="#111" stroke-width="9"/>`+txt('PICK '+n,-170,28,70,{f:'#ffd12e',ns:1})+txt(nm,150,28,64,{ns:1}));
add(w0('c3a'),()=>noFg(BG.home({team:['#4f2683','#ffc62f']})),t=>{const b0=w0('c3a'),ts=[wt('c3a','ruggs',0,b0+2)-b0,wt('c3a','judy',0,b0+3.0)-b0,wt('c3a','lamb',0,b0+4.2)-b0,wt('c3a','lamb',0,b0+4.2)-b0+1.25],nm=[[12,'RUGGS'],[15,'JEUDY'],[17,'LAMB'],[21,'REAGOR']];let i=ts.length-1;while(i>0&&t<ts[i])i--;return{cam:cam(t,1.12,1.03,6),fy:1420,w:pers({...KID,shirt:'#461d7c',trim:'#fdd023',mood:i>1?'mad':'calm'},t,'idle',700,1760,.95),u:(t<ts[0]?BIG('4 WRs FIRST',t,.3,'#ff5a4a',110):pick(nm[i][0],nm[i][1],t,ts[i]))+CHIP('APRIL 2020',t,.1)}});
add(wt('c3a','ruggs',0,w0('c3a')+2)-.15,()=>BG.office(),t=>{t+=wt('c3a','ruggs',0,w0('c3a')+2)-.15-w0('c3a');const b0=w0('c3a'),ts=[wt('c3a','ruggs',0,b0+2)-b0,wt('c3a','judy',0,b0+3.0)-b0,wt('c3a','lamb',0,b0+4.2)-b0,wt('c3a','lamb',0,b0+4.2)-b0+1.25],nm=[[12,'RUGGS'],[15,'JEUDY'],[17,'LAMB'],[21,'REAGOR']];let i=ts.length-1;while(i>0&&t<ts[i])i--;return{cam:cam(t,1.2,1.05,6),fy:1330,w:pers({...KID,shirt:'#461d7c',trim:'#fdd023',mood:i>1?'mad':'calm'},t,'idle',700,1700,.9),u:(t<ts[0]?BIG('4 WRs FIRST',t,.3,'#ff5a4a',110):pick(nm[i][0],nm[i][1],t,ts[i]))+CHIP('APRIL 2020',t,.1)}});
add(w0('c3b'),night(VKC,73),t=>({cam:cam(t,1.13,1.03,3),fy:1380,bob:1,w:guy({...JJ},t,'cheer',700,1760,1.0),u:pick(22,'JEFFERSON',t,.2)}));
add(wt('c3b','so',0,w0('c3b')+7.2)-2.6,()=>BG.city({kind:'seattle'}),t=>({cam:cam(t,1.12,1.03,4),fy:1400,w:guy({...VK,num:'',skin:'#7a4a2e',inR:suit},t,'run',1000-t*120,1760,.9),u:BIG('TRADED AWAY',t,.6,'#ff5a4a',110)+CHIP('STEFON DIGGS',t,.1)}));
add(wt('c3b','so',0,w0('c3b')+7.2),night(VKC,74,{glow:'#6b4fb0'}),t=>({cam:cam(t,1.12,1.03,4),fy:1380,w:guy({...JJ},t,'idle',700,1760,1.0),u:BIG('#308 → STAR',t,.4,'#ffd12e',110)}));
add(wt('c3b','combine',0,w0('c3b')+12)-.6,()=>BG.combine(),t=>({cam:cam(t,1.12,1.03,3),fy:1400,w:pers({...KID,shirt:'#59636d',trim:'#fff',skin:'#8a5a3a'},t,'run',300+t*260,1760,.9)+speed(t*.6,1500,6),u:COUNT(4.43,t,.8,.9,{f:n=>n.toFixed(2),lab:'40-YARD DASH',suf:'s'})}));
add(wt('c3b','remember',0,w0('c3b')+17.5),()=>BG.tunnel({c:'#ffc62f'}),t=>({cam:cam(t,1.15,1.03,2),fy:1380,w:guy({...JJ},t,'idle',700,1760,1.0),u:BIG('4.43',t,.2,'#ffd12e',170)}));
// CHAPTER 4: rookie
add(w0('c4a'),night(VKC,75),t=>STAT.pass(t,{us:JJ,them:TEN,v:175,label:'REC YARDS'}),1190);
add(w0('c4a')+4.4,day(VKC,76),t=>STAT.td(t,{us:JJ,them:TEN,label:'71-YD TD'}),1330);
add(w0('c4b'),()=>BG.city({kind:'dallas'}),t=>STAT.rush(t,{us:{...VK,num:33,skin:'#7a4a2e'},them:TEN,v:181}),1330);
add(w0('c4b')+3.8,night(VKC,77),t=>({cam:cam(t,1.12,1.03,3),fy:1380,w:guy({...JJ},t,'cheer',500,1760,.9)+guy({...VK,num:33,skin:'#7a4a2e'},t,'cheer',900,1760,.9),u:BIG('175 + 175',t,.3,'#ffd12e',130)+CHIP('A FIRST',t,.1)}));
add(w0('c4b')+8.4,()=>noFg(BG.home({dark:1,team:['#4f2683','#ffc62f']})),t=>({cam:cam(t,1.12,1.03,3),fy:1420,w:guy({...JJ},t,'sad',700,1760,.95),u:SB('TITANS',31,'VIKINGS',30,t,.2,{k:.6,mid:'FINAL'})}));
add(w0('c4c'),day(['#0076b6','#b0b7bc','#ffffff'],78),t=>({cam:cam(t,1.12,1.03,4),fy:1380,w:guy({...JJ},t,'idle',700,1760,1.0),u:COUNT(1400,t,.8,1.5,{lab:'ROOKIE YARDS'})+CHIP('2020',t,.1)}));
add(w0('c4c')+6.8,night(VKC,79,{glow:'#6b4fb0'}),t=>{const top=mix(1960,1330,P(t,.3,2,'power2.out'));return{cam:cam(t,1.1,1.03,4),fy:mix(1400,1280,P(t,.3,2,'power2.out')),w:pillar(700,top,360,'#4f2683','2 SEASONS',Math.round(3016*P(t,.3,2)).toLocaleString('en-US'))+pl({...JJ,x:700,y:top-384*.8-6,s:.8,mood:'happy',L:[-150,-120],R:[150,-120]}),u:BIG('MOST EVER',t,2.2,'#ffd12e',100,1480,420)}});
// CHAPTER 5: Buffalo (shown again, this time to the end)
add(w0('c5a'),()=>BG.city({kind:'seattle'}),t=>({cam:cam(t,1.12,1.03,4),fy:1400,w:guy({...JJ},t,'idle',700,1760,1.0),u:SB('BILLS',27,'VIKINGS',23,t,.4,{k:.6,mid:'2:00 LEFT'})+CHIP('2022 · WEEK 10',t,.1)}));
add(w0('c5a')+6.2,day(BUFC,80),t=>({cam:cam(t,1.15,1.03,3),fy:1380,w:guy({...BUF,num:'',skin:'#7a4a2e'},t,'idle',450,1760,.95)+guy({...JJ},t,'idle',950,1760,.95),u:BIG('4TH & 18',t,.1,'#ff5a4a',150)}));
add(w0('c5b'),day(BUFC,81,{cols:['#00338d','#c60c30','#ffffff','#ffffff']}),t=>{const r=catchPlay(t*.75,true);r.u=(t>2.6?COUNT(32,t,2.6,.8,{lab:'YARDS',x:1560,y:150,z:110}):'');return r});
add(w0('c5b')+6.0,day(BUFC,82),t=>{const r=catchPlay(t*.5+1.2,true);r.cam.z-=.1;r.fy=1300;r.u=BIG('ONE HAND',t,.2,'#ffd12e',90,1500,140);return r});
add(w0('c5c'),()=>BG.storm(),t=>({cam:cam(t,1.12,1.03,3),fy:1380,w:guy({...QBV,num:''},t,'sad',560,1760,.95)+guy({...JJ},t,'idle',900,1760,.9),u:BIG('1-YARD LINE',t,.4,'#fff',110)}));
add(w0('c5c')+4.0,night(BUFC,84,{glow:'#3a6aa5'}),t=>{const r=STAT.fumble(t,{us:{...BUF,num:17,skin:'#e0ad83'},them:VK,label:'FUMBLE'});r.u=`<rect x='-3000' y='-3000' width='8000' height='8000' fill='#06122e' opacity='.42'/>`+r.u;return r},1330);
add(w0('c5c')+7.6,()=>BG.tunnel({c:'#ffc62f'}),t=>({cam:cam(t,1.12,1.03,3),fy:1400,bob:1,w:guy({...VK,num:'',skin:'#7a4a2e'},t,'cheer',700,1760,1.0),u:SB('VIKINGS',33,'BILLS',30,t,.3,{k:.6,mid:'FINAL · OT'})}));
add(w0('c5c')+11.4,()=>BG.locker({c:'#00338d'}),t=>({cam:cam(t,1.12,1.03,3),fy:1380,w:guy({...JJ,inR:ball(0,-14,.85,-40)},t,'hold',700,1760,1.0),u:COUNT(193,t,.3,1.2,{lab:'10 CATCHES · YARDS'})}));
add(w0('c5c')+14.6,()=>BG.trophy(),t=>({cam:cam(t,1.12,1.03,3),fy:1340,w:guy({...JJ,inR:cup},t,'hold',700,1700,.95),u:BIG('MOMENT OF THE YEAR',t,.3,'#ffd12e',90)}));
add(w0('c5d'),night(['#0076b6','#b0b7bc','#ffffff'],86),t=>STAT.pass(t,{us:JJ,them:DET,v:223,label:'REC YARDS'}),1190);
add(wt('c5d','vikings',0,w0('c5d')+4.2),()=>BG.city({kind:'chicago'}),t=>({cam:cam(t,1.12,1.03,3),fy:1400,w:guy({...JJ},t,'idle',700,1760,1.0),u:BIG('VIKINGS RECORD',t,.3,'#ffd12e',110)+CHIP('REGULAR SEASON · ONE GAME',t,.1)}));
add(wt('c5d','that',0,w0('c5d')+7.6),night(VKC,87,{glow:'#6b4fb0'}),t=>({cam:cam(t,1.12,1.03,3),fy:1380,bob:1,w:conf(t,['#4f2683','#ffc62f','#fff'])+guy({...JJ,inR:cup},t,'hold',700,1760,1.0),u:COUNT(1809,t,.2,1.2,{lab:'MOST IN THE NFL'})+CHIP('2022',t,.1)}));
add(wt('c5d','giants',0,w0('c5d')+12.4),()=>BG.storm(),t=>({cam:cam(t,1.12,1.03,3),fy:1400,w:guy({...NYG,num:'',skin:'#7a4a2e'},t,'cheer',480,1760,.9)+guy({...JJ},t,'sad',950,1760,.9),u:SB('GIANTS',31,'VIKINGS',24,t,.2,{k:.6,mid:'WILD CARD'})}));
add(wt('c5d','jefferson',0,w0('c5d')+16.2),()=>BG.tunnel({c:'#9fb0bb'}),t=>({cam:cam(t,1.12,1.03,3),fy:1380,w:guy({...JJ},t,'sad',700,1760,1.0),u:COUNT(47,t,.2,.8,{lab:'YARDS',c:'#ff5a4a'})}));
add(wt('c5d','but',0,w0('c5d')+19.5),()=>BG.city({kind:'seattle'}),t=>({cam:cam(t,1.12,1.03,3),fy:1400,w:guy({...JJ},t,'run',300+t*200,1760,1.0)+speed(t*.6,1500,6),u:BIG('A STEP SLOW?',t,.3,'#fff',110)+(t>1.4?BIG('NOT YET',t,1.4,'#ffd12e',110,960,400):'')}));
// CHAPTER 6: the money
add(w0('c6a'),()=>BG.office(),t=>({cam:cam(t,1.12,1.03,4),fy:1330,w:guy({...JJ,inR:money,R:[230,170]},t,'hold',700,1700,.95),u:COUNT(140,t,1.6,1.2,{pre:'$',suf:'M',lab:'4 YEARS'})+CHIP('JUNE 2024',t,.1)}));
add(w0('c6a')+6.2,()=>noFg(BG.home({team:['#4f2683','#ffc62f']})),t=>({cam:cam(t,1.12,1.03,3),fy:1420,w:guy({...JJ,inR:money,R:[200,150]},t,'hold',700,1760,.95),u:bars([['NEW DEAL',140,'#ffc62f'],['ROOKIE DEAL',13,'#9aa3ab']],t,.1,{f:v=>'$'+Math.round(v)+'M',y:110,w:900})}));
add(w0('c6b'),day(VKC,88),t=>STAT.td(t,{us:JJ,them:SF,label:'97-YD TD'}),1330);
add(w0('c6b')+4.6,night(VKC,89),t=>({cam:cam(t,1.12,1.03,3),fy:1380,bob:1,w:guy({...JJ},t,'cheer',700,1760,1.0),u:COUNT(1533,t,.1,1,{lab:'2024 YARDS'})+CHIP('14-3',t,1.8)}));
add(w0('c6b')+9.4,()=>BG.storm(),t=>({cam:cam(t,1.12,1.03,3),fy:1400,w:guy({...LAR,num:'',skin:'#7a4a2e'},t,'cheer',480,1760,.9)+guy({...JJ},t,'sad',950,1760,.9),u:SB('RAMS',27,'VIKINGS',9,t,.3,{k:.6,mid:'WILD CARD'})}));
add(wt('c6b','still',0,w0('c6b')+15),()=>BG.tunnel({c:'#7fc4ff'}),t=>({cam:cam(t,1.12,1.03,3),fy:1380,w:guy({...JJ,inR:ball(0,-14,.85,-40)},t,'hold',700,1760,1.0),u:BIG('NO LOST STEP',t,.3,'#ffd12e',110)}));
// CHAPTER 7: the slump
add(w0('c7a'),()=>noFg(BG.home({dark:1,team:['#4f2683','#ffc62f']})),t=>({cam:cam(t,1.12,1.03,4),fy:1420,w:guy({...JJ},t,'sad',700,1760,.95),u:BIG('2 TD',t,1.6,'#ff5a4a',150)+CHIP('2025',t,.1)}));
add(w0('c7a')+5.0,()=>BG.locker({c:'#4f2683',dark:.4}),t=>({cam:cam(t,1.1,1.03,4),fy:1360,w:'',u:bars([['2020-24',96.5,'#ffc62f'],['SINCE',67,'#ff5a4a']],t,.6,{f:v=>(v>80?v.toFixed(1):'~'+Math.round(v))+' YDS/G',y:330,w:900})}));
add(w0('c7b'),day(VKC,90,{night:false}),t=>{let w='';[[0,'#e0ad83'],[1.6,'#d9a57c'],[3.0,'#c9915e']].forEach(([a,sk],i)=>{if(t>a-.2&&t<a+1.3)w+=guy({...QBV,skin:sk},t-a,'run',mix(-180,400,P(t,a-.2,a+.3,'power2.out'))-mix(0,620,P(t,a+.85,a+1.25,'power2.in')),1760,.9)});return{cam:cam(t,1.1,1.03,5),fy:1380,w:w+guy({...JJ,mood2:'shock'},t,'idle',1060,1760,.85),u:BIG('NEW QB AGAIN',t,.4,'#fff',100)}});
add(wt('c7b','analyst',0,w0('c7b')+5.6),()=>BG.office(),t=>({cam:cam(t,1.12,1.03,3),fy:1330,w:pers({...SUITP,inR:mic},t,'hold',700,1700,.95),u:BIG('LOST HALF A STEP',t,1.2,'#ff5a4a',100)+CHIP('CHRIS SIMMS',t,.2)}));
// CHAPTER 8: Cousins comes back, the record
add(w0('c8a'),()=>BG.locker({c:'#101820'}),t=>({cam:cam(t,1.12,1.03,3),fy:1400,w:pers({...SUITP,shirt:'#4f2683',trim:'#ffc62f',inR:paper},t,'hold',700,1760,.95),u:BIG('3RD-ROUND PICK',t,.8,'#ffd12e',100)+CHIP('NOV 2026 · TRADE',t,.1)}));
add(w0('c8a')+4.4,day(VKC,98),t=>({cam:cam(t,1.12,1.03,3),fy:1380,w:guy({...QBV,inR:ball(0,-14,.85,-40)},t,'run',300+t*120,1760,1.0),u:BIG('KIRK COUSINS',t,.3,'#ffd12e',110)}));
add(w0('c8b'),day(['#101820','#0085ca','#a5acaf'],91),t=>STAT.td(t,{us:JJ,them:CAR,label:'64-YD TD'}),1330);
add(w0('c8b')+4.6,day(['#101820','#0085ca','#a5acaf'],92),t=>STAT.pass(t,{us:JJ,them:CAR,v:219,label:'REC YARDS'}),1190);
add(w0('c8b')+9.0,()=>BG.locker({c:'#4f2683'}),t=>({cam:cam(t,1.12,1.03,3),fy:1360,w:guy({...JJ},t,'cheer',700,1720,.95),u:BIG('LOOKS LIKE HIMSELF',t,.3,'#ffd12e',90)+CHIP('DEC 6 · CAROLINA',t,.1)}));
add(w0('c8c'),day(VKC,93,{night:false}),t=>{const a=mix(1960,1960-393/590*780,P(t,.6,1.8,'power2.out')),b=mix(1960,1180,P(t,3.6,4.8,'power2.out'));return{cam:cam(t,1.08,1.02,6),fy:1420,w:pillar(450,a,300,'#9aa3ab','BEFORE COUSINS',Math.round(393*P(t,.6,1.8)))+(t>3.4?pillar(950,b,300,'#ffc62f','WITH COUSINS',Math.round(590*P(t,3.6,4.8))):''),u:CHIP('7 GAMES vs 6 GAMES',t,.1)}});
add(w0('c8d'),night(['#5a1414','#ffb612','#4f2683'],94),t=>{const tp=wt('c8d','passes',0,w0('c8d')+3.6)+.15-w0('c8d'),h=k=>1960-k/9522*400,k=9463/9522+P(t,tp,tp+.5,'power2.out')*59/9522,jp=t>tp+.6?Math.abs(S((t-tp-.6)*6))*50:0;return{cam:cam(t,1.08,1.02,5),fy:1560,bob:1,w:pillar(450,h(9487),300,'#9aa3ab','HOLT','9,487')+pillar(950,mix(1960,h(9522),k),300,'#4f2683','JEFFERSON',Math.round(9522*k).toLocaleString('en-US'))+pl({...JJ,x:950,y:mix(1960,h(9522),k)-384*.7-6-jp,s:.7,mood:'happy',L:[-150,-120],R:[150,-120]}),u:CHIP('DEC 26 · FIRST 7 SEASONS',t,.1)}});
add(wt('c8d','most',0,w0('c8d')+5),()=>BG.city({kind:'chicago'}),t=>({cam:cam(t,1.12,1.03,3),fy:1400,bob:1,w:guy({...JJ,inR:ball(0,-14,.85,-40)},t,'cheer',700,1760,1.0),u:BIG('MOST EVER',t,.2,'#ffd12e',130)+CHIP('FIRST 7 SEASONS',t,.1)}));
add(wt('c8d','minnesota',0,w0('c8d')+9.6),()=>noFg(BG.home({dark:1,team:['#4f2683','#ffc62f']})),t=>({cam:cam(t,1.12,1.03,3),fy:1420,w:guy({...JJ},t,'idle',700,1760,.95),u:SB('COMMANDERS',17,'VIKINGS',10,t,.3,{k:.6,mid:'FINAL'})}));
add(wt('c8d','asked',0,w0('c8d')+12.5),()=>BG.office(),t=>({cam:cam(t,1.12,1.03,3),fy:1330,w:guy({...JJ,inR:mic},t,'hold',700,1700,.95),u:CHIP('AFTER THE 17-10 LOSS',t,.1)}));
// VERDICT
add(w0('v1'),()=>BG.storm(),t=>({cam:cam(t,1.12,1.03,4),fy:1400,w:guy({...JJ},t,'sad',700,1760,.95),u:(t<3?BIG('LOST A STEP?',t,.2,'#fff',120):'')+(t>3.4?COUNT(67,t,3.4,.8,{lab:'YARDS A GAME, 2 YEARS',c:'#ff5a4a'}):'')}));
add(w0('v1')+7.4,()=>BG.tunnel({c:'#9fb0bb'}),t=>({cam:cam(t,1.12,1.03,3),fy:1380,w:guy({...JJ},t,'sad',700,1760,1.0),u:BIG('0 PLAYOFF WINS',t,.2,'#ff5a4a',110)}));
add(w0('v2'),day(VKC,95,{night:false}),t=>{let w='';const n=Math.min(7,Math.floor(P(t,.8,3.2,'none')*7.99));for(let i=0;i<7;i++){const top=1960-(i<n?560:0);w+=`<rect x="${210+i*140}" y="${top}" width="110" height="${1960-top}" fill="#4f2683" stroke="#111" stroke-width="7"/>`+(i<n?txt("'"+String(20+i).padStart(2,'0'),265+i*140,top+70,40):'')}return{cam:cam(t,1.08,1.02,5),fy:1440,w,u:BIG('7 STRAIGHT 1,000-YD',t,.4,'#ffd12e',100)}});
add(w0('v2')+5.2,night(VKC,96),t=>({cam:cam(t,1.12,1.03,3),fy:1380,w:guy({...QBV,inR:ball(0,-14,.85,-40)},t,'throw',480,1760,.95)+guy({...JJ},t,'cheer',950,1760,.95),u:COUNT(590,t,.5,1,{lab:'IN 6 GAMES WITH COUSINS'})}));
add(wt('v2','and',0,w0('v2')+11),()=>BG.combine(),t=>({cam:cam(t,1.12,1.03,3),fy:1400,w:guy({...JJ,inR:ball(0,-14,.85,-40)},t,'run',250+t*180,1760,1.0)+speed(t*.6,1500,6),u:BIG('4.43',t,.3,'#ffd12e',150)}));
add(wt('v2','carolina',0,w0('v2')+13.4),night(['#101820','#0085ca','#a5acaf'],99,{glow:'#0085ca'}),t=>{const tc=wt('v2','end',0,w0('v2')+16.8)+.15-wt('v2','carolina',0,w0('v2')+13.4),r=STAT.td(Math.max(0,t-(tc-1.05)),{us:JJ,them:CAR,label:'64 YARDS · TD'});r.u=r.u+CHIP('DEC 6 · CAROLINA',t,.1);return r},1330);
add(w0('v3'),()=>BG.city({kind:'dallas'}),t=>({cam:cam(t,1.12,1.03,4),fy:1400,w:guy({...JJ},t,'cheer',700,1760,1.0),u:BIG('OUR TAKE',t,.1,'#fff',90,960,150)+(t>1.2?BIG('NO STEP LOST',t,1.2,'#ffd12e',130,960,300):'')}));
add(wt('v3','slump',0,w0('v3')+2.3)-.2,()=>BG.locker({c:'#4f2683',dark:.4}),t=>{let w='';[[0,'#e0ad83'],[.8,'#d9a57c'],[1.6,'#c9915e']].forEach(([a,sk])=>{if(t>a-.3)w+=guy({...QBV,skin:sk},t-a,'idle',mix(-180,300+a*260,P(t,a-.3,a+.2,'power2.out')),1760,.8)});return{cam:cam(t,1.12,1.03,3),fy:1380,w:w+guy({...JJ,mood2:'shock'},t,'idle',1180,1760,.85),u:BIG('QB MERRY-GO-ROUND',t,.2,'#ff5a4a',90)}});
add(wt('v3','put',0,w0('v3')+5)-.1,()=>BG.street(),t=>({cam:cam(t,1.12,1.03,3),fy:1380,bob:1,w:guy({...QBV,inR:ball(0,-14,.85,-40)},t,'hold',460,1760,.92)+guy({...JJ},t,'cheer',960,1760,.95),u:(t<1.1?BIG('COUSINS BACK',t,.2,'#ffd12e',110):BIG('JEFFERSON BACK',t,1.1,'#ffd12e',110))}));
add(w0('end'),()=>BG.tunnel({c:'#ffc62f'}),t=>({cam:cam(t,1.12,1.03,3),fy:1380,w:guy({...JJ},t,'shrug',700,1760,1.0),u:BIG('STEP or NO STEP?',t,.2,'#ffd12e',110)+(t>1.6?BIG('COMMENT ↓',t,1.6,'#fff',90,960,400):'')}));
add(wt('end','and',0,w0('end')+4.0),()=>noFg(BG.home({team:['#203731','#ffb612']})),t=>({cam:cam(t,1.12,1.03,3),fy:1420,w:pers({hat:'hair',hc:'#2b1d14',shirt:'#203731',trim:'#ffb612',pants:'#3b5575',skin:'#e0ad83',mood:'smug'},t,'idle',700,1760,.95),u:BIG('SEND TO A PACKERS FAN',t,.2,'#ffd12e',90)+(t>1.0?BIG('WASHED?',t,1.0,'#fff',100,960,400):'')}));
add(wt('end','next',0,w0('end')+7.2),()=>BG.stadium({cols:['#125740','#ffffff','#4f2683'],wall:'#125740',trim:'#fff',seed:97}),t=>({cam:cam(t,1.12,1.03,3),fy:1380,w:guy({...JJ},t,'point',700,1760,1.0),u:CHIP('NEXT: AT THE JETS, SUNDAY',t,.1)}));
// END CARD
add(SEG.end[1]+.15,()=>BG.tunnel({c:'#ff6b1a'}),t=>({cam:cam(t,1.08,1.02,2),fy:1300,w:'',u:`<rect width="1920" height="1080" fill="#0b0f14" opacity=".55"/>`+pop(960,470,bk(t,.05,.35),txt('FOLLOW',0,0,170,{f:'#fff'}))+pop(960,670,bk(t,.25,.35),txt('FOR MORE',0,0,170,{f:'#ff6b1a'}))}));
SH.sort((a,b)=>a[0]-b[0]);
