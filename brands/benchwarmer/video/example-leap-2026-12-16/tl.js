// ---------------------------------------------------------------- THE LEAP (Benchwarmer evening, history) Dec 16, 2026
const K=BW, wt=(li,w,n)=>K.wordT(TIMING,li,w,n);
const END0=LE[LE.length-1]+0.3, DURATION=END0+0.9;
K.noGlow=true; K.look=Object.assign({},K.LOOKS.day,{ez:'#22324a'}); K.field.hashes='nfl';
const DEN={jersey:'#FF762E',num:'#111820',helm:'#111820',helmStripe:'#111820',pants:'#F4F4F4',sock:'#111820',glove:'#e9e2d0'};
const NO={jersey:'#687684',num:'#F4F4F4',helm:'#3a4450',helmStripe:'#3a4450',pants:'#c9ced3',sock:'#3a4450',glove:'#e9e2d0'};
const tagOn=id=>()=>S['tag_'+id]>0;
const hideIf=(o,fn)=>{const f=o.f;o.f=p=>fn(p)?[-5000,-5000,0,0]:f(p);return o};
const pl=(id,num,team,keys,extra)=>hideIf(K.player(Object.assign({id,num,team,keys,tagOn:tagOn(id)},extra||{})),p=>p>=150);
// Saints kick a PAT toward y=100; LOS = the 15 (y=85). Play clock: -4..0 line up, 0 snap, 1.45 block, 2.35 scoop, ~10.2 at the goal line (y=0).
const pre=(k,dy)=>[[-4,k[0][1]+(k[0][1]-26.67)*0.25,k[0][2]+dy]].concat(k);
const LS=pl('ls',48,NO,pre([[0,26.67,84.6],[0.6,26.67,84.3],[1.3,26.6,84.0],[2.0,26.4,83.4]],-5),{tag:'LONG SNAPPER',tagBg:'#c9ced3'});
pl('ho',6,NO,pre([[0,27.4,78.2],[1.6,27.4,78.2],[2.6,25,76],[4.0,20,72]],-5));
pl('kk',3,NO,pre([[0,29.5,75.4],[0.9,28.6,76.6],[1.25,27.6,77.6],[2.0,26,77],[3.2,20,73],[5,12,62]],-5));
[20.5,22.6,24.6,28.7,30.8,32.8].forEach((x,i)=>pl('gl'+i,[67,75,63,62,79,85][i],NO,pre([[0,x,84.6],[0.8,x+(x-26.67)*.05,84.1],[1.6,x,83.6],[3.2,x-3,80],[6,x-8,70]],-5)));
[18.8,34.6].forEach((x,i)=>pl('wg'+i,[89,82][i],NO,pre([[0,x,83.9],[1,x+(i?.8:-.8),84.4],[2.5,x+(i?-1:1),81],[5,x-6,68]],-5)));
// Broncos block team
const SI=pl('si',31,DEN,pre([[0,26.9,91.2],[0.6,26.8,88.8],[0.95,26.7,86.9],[1.6,26.7,83.6],[2.1,26.4,82.9]],6),{tag:'JUSTIN SIMMONS · #31 DEN',tagBg:'#F4F4F4',jump:[0.95,1.6,2.3],reach:[1.0,1.45]});
const PA=pl('pa',34,DEN,pre([[0,19.6,86.2],[0.9,20.4,85.2],[1.6,21.6,81.6],[2.35,22.5,78.6],[3.0,16,72],[3.8,7.5,62,'lin'],[6.4,3.0,36,'lin'],[8.4,1.15,16,'lin'],[9.0,1.4,10.5,'lin'],[10.2,4,-1.5,'lin'],[10.9,6.5,-6]]),{tag:'WILL PARKS · #34 DEN',tagBg:'#F4F4F4'});
[21.5,23.6,25.6,27.7,29.8,31.8].forEach((x,i)=>pl('bl'+i,[94,95,97,99,51,90][i],DEN,pre([[0,x,85.9],[0.8,x+(x-26.6)*.05,85.0],[1.6,x,84.4],[3,x-2,82],[6,x-6,72]],6)));
pl('bx0',24,DEN,pre([[0,16.8,86.6],[1,17.8,84.6],[2.5,16,80],[6,8,60]],6));pl('bx1',22,DEN,pre([[0,36.6,86.6],[1,35.6,84.8],[2.5,32,80],[6,20,64]],6));
const RV=hideIf(K.player({id:'rv',num:'',team:{jersey:'#3b2a8c',num:'#F4F4F4',helm:'#241773',helmStripe:'#241773',pants:'#F4F4F4',sock:'#241773',glove:'#e9e2d0'},keys:[[200,30,62],[201,28,46],[202,26,30],[203,25,12],[203.8,25,-2],[204.4,25,-6]],tag:'SUNDAY · RAVENS',tagBg:'#F4F4F4',tagOn:p=>p>=150&&tl.time()>L[1]+0.95&&tl.time()<L[3]?1:0}),p=>p<150);
[[16,44],[36,52],[20,30]].forEach(([x,y],i)=>hideIf(K.player({id:'ch'+i,num:'',team:{jersey:'#F4F4F4',num:'#111820',helm:'#c9ced3',helmStripe:'#c9ced3',pants:'#c9ced3',sock:'#F4F4F4',glove:'#e9e2d0'},keys:[[200,x,y+14],[204,x+(26-x)*.5,y-14]],tagOn:()=>0}),p=>p<150));
K.carriers=[{id:'pa',from:2.35,to:150},{id:'rv',from:150,to:1e9}];
// ball: snap 0->0.38 to the holder, kicked 1.25, smothered at 1.45, falls back, bounces, Parks at 2.35
K.ball.keys=[[0,26.67,84.4,0.3],[0.38,27.3,78.4,0.45,0.25],[1.25,27.4,78.3,0.25],[1.45,26.75,84.0,3.2,0.6],[1.95,24.2,80.6,0.15,1.1,'tumble'],[2.2,23.2,79.4,0.15,0.6,'tumble'],[2.35,22.7,78.9,0.4,0.15,'tumble']];
K.trail=[{p0:1.25,p1:1.45}];
// ---------------------------------------------------------------- overlays
H('h0','THIS LEAP<br><b>GOT BANNED</b>',126);H('h0b','IT WON<br><b>THE GAME</b>',140);H('h6c','<span class="band">FIRST EVER</span><br><span class="band"><b>GAME-WINNING</b></span><br><span class="band"><b>DEFENSIVE 2-PT</b></span>',92);H('hj','<span class="band">LONG SNAPPERS:</span><br><span class="band"><b>RELIEVED</b></span>',120);H('h6b','BRONCOS WIN<br><b>25-23</b>',128);
H('h1','LAST SUNDAY:<br><b>+2 ON A PAT</b>',118);
H('h2','UNTIL<br><b>2015</b>',150);
H('h3','NOV. 13,<br><b>2016</b>',150);
H('h3b','TIED<br><b>23-23</b>',150);
H('h4','OVER THE<br><b>SNAPPER</b>',140);
H('h5','DOWN THE<br><b>SIDELINE</b>',130);
H('h6','ALMOST<br><b>OUT!</b>',150);H('h3c','ONE KICK FROM<br><b>SAINTS 24-23</b>',112);
H('h8','MARCH 2017:<br><b>LEAP BANNED</b>',118);
H('h9','WHICH WAS<br><b>CRAZIER?</b>',140);
$('bug').innerHTML=`<div class="tm" style="background:#FF762E;color:#111820"><small>DEN</small><span class="sc" id="sDEN">23</span></div><div class="tm" style="background:#687684;color:#F4F4F4"><small>NO</small><span class="sc" id="sNO">23</span></div><div class="dd"><span id="dd">4TH · <b>PAT</b></span></div><div class="clk" id="clk">1:28</div>`;
$('rules').innerHTML=`<div class="rule" id="rR" style="top:1150px;background:#111820;border:6px solid #FF762E"><div class="ic" style="background:#FF762E;color:#111820">+2</div><div class="tx"><small>SUN, DEC 13 · RAVENS vs BUCS</small>BLOCKED PAT, RETURNED</div></div>
<div class="rule" id="rA" style="top:1150px;background:#2a1414;border:6px solid #d9452b"><div class="ic" style="background:#d9452b">✗</div><div class="tx"><small>NFL, BEFORE 2015</small>DEFENSE CAN'T SCORE</div></div>
<div class="rule" id="rB" style="top:1150px;background:#0f2a1b;border:6px solid #2fbf63"><div class="ic" style="background:#2fbf63;color:#0f2a1b">✓</div><div class="tx"><small>NFL, 2015 ON</small>RETURN IT FOR 2</div></div>
<div class="rule" id="rF" style="top:1150px;background:#0f2a1b;border:6px solid #2fbf63"><div class="ic" style="background:#2fbf63;color:#0f2a1b">1ST</div><div class="tx"><small>FIRST EVER IN THE NFL</small>GAME-WINNING D 2-PT</div></div>
<div class="rule" id="rX" style="top:1150px;background:#111820;border:6px solid #d9452b"><div class="ic" style="background:#d9452b">✗</div><div class="tx"><small>THE REASON:</small>PLAYER SAFETY</div></div>`;
$('votes').innerHTML=`<div class="vote" id="vA" style="left:60px;background:#FF762E;color:#111820;border:8px solid #111820"><big style="font-size:104px">SIMMONS</big><small>THE LEAP</small><small style="font-size:48px;margin-top:6px;letter-spacing:1px">WON IT 25-23</small></div><div class="vote" id="vB" style="right:60px;background:#3b2a8c;color:#F4F4F4;border:8px solid #111820"><big style="font-size:104px">RAVENS</big><small>+2 OFF A PAT</small><small style="font-size:48px;margin-top:6px;letter-spacing:1px">LOST 33-32</small></div>`;
const big=document.createElement('div');big.id='big';big.style.cssText='position:absolute;left:60px;right:60px;top:520px;height:430px;border-radius:34px;background:#111820;border:10px solid #FF762E;opacity:0;display:flex;align-items:center;gap:40px;padding:0 50px;box-sizing:border-box;font-family:Anton;color:#F4F4F4;box-shadow:0 16px 0 rgba(0,0,0,.4)';
big.innerHTML='<div id="bigI" style="width:200px;height:200px;border-radius:100px;background:#d9452b;display:flex;align-items:center;justify-content:center;font-size:150px;flex:none">✗</div><div style="font-size:120px;line-height:1"><small style="display:block;font-size:60px;color:#FF762E;letter-spacing:3px">NFL, BEFORE 2015</small>DEAD BALL</div>';$('stage').insertBefore(big,$('cap'));
const st=document.createElement('style');st.textContent='#bug .dd b{color:#FF762E} .band{background:#111820;padding:0 22px;border-radius:14px;display:inline-block;margin:4px 0}';document.head.appendChild(st);
const caption=K.captions(TIMING,$('cap'),{0:[2,1,2,2,2,2,3,2],1:[2,3,2,3,2],2:[2,2,2,2,2],3:[2,3,2,2,3],4:[2,2,2,2,3],5:[1,2,3,2,2,3],6:[2,2,2,2,3],7:[2,1,2],8:[2,3,3],9:[1,3],10:[3]});
const card=(id,t,out,from)=>{tl.fromTo(id,{opacity:1,x:from||-1100},{opacity:1,x:0,duration:.22,ease:'power3.out',immediateRender:false},t);if(out)tl.set(id,{opacity:0},out)};
// ---------------------------------------------------------------- timeline
const tBan0=wt(0,'banned'), tTied=wt(3,'tied'), t128=wt(3,'128'), tSnap=wt(4,'snap'), tLeaps=wt(4,'leaps'), tScoop=wt(5,'scoops'), tSide=wt(5,'sideline'),
      tNear=wt(6,'nearly'), tTwo=wt(6,'two'), tWin=wt(6,'win'), tMarch=wt(7,'march'), tLeap7=wt(7,'banned'), tRav=wt(8,'ravens');
// 0 COLD OPEN (peak first): low sideline cam, Simmons already rising over the snapper, the kick smothered at ~0.9 s
cam({cx:31,cy:94,cz:1.6,tx:26.7,ty:86.0,tz:3.4,f:1900},0); tl.to(BW.cam,{f:2100,duration:1.2,ease:'none'},0);
cam({cx:21.5,cy:97,cz:3.0,tx:26.7,ty:85,tz:2.3,f:1500},1.2); tl.to(BW.cam,{cx:23.5,cy:95.5,f:1680,duration:L[1]-1.23,ease:'none'},1.2);
play(1.05,0); play(1.45,0,0.9,'sine.in'); play(1.75,0.9,L[1]-0.93,'power1.out');
tl.set(S,{tag_si:1},0).set(S,{tag_si:0},2.1); head('h0',0); gsap.set(heads.h0,{opacity:1});
tl.set(K.fx,{flash:.45},0.9).to(K.fx,{flash:0,duration:.15},0.92).set(BW.cam,{shake:9},0.9).set(BW.cam,{shake:0},1.15);
K.marks.push({type:'ring',x:26.75,y:84.2,z:3.0,r:110,on:(p,t)=>t>0.9&&t<tBan0?Math.min(1,(t-0.9)/.25):0});
head('h0b',wt(0,'won')); head(null,tBan0); stamp('BANNED',tBan0,L[1]-0.03); tl.set(BW.cam,{shake:7},tBan0).set(BW.cam,{shake:0},tBan0+0.2);
// 1 SUNDAY: whip up to a high stadium orbit, players walking back to the line; Ravens card
head(null,L[1]);
const tR=L[1]-0.03; play(200,tR); play(203.9,tR,L[2]-tR-0.1,'none'); play(-3,L[2]); play(-2.2,L[2],L[3]-L[2],'none');
tl.to({},{duration:L[2]-tR,onUpdate(){if(S.p<150)return;const [x,y]=RV.f(S.p);if(tl.time()<wt(1,'two'))Object.assign(BW.cam,{cx:x+5.5,cy:y+7,cz:3.4,tx:x,ty:y-1.5,tz:1.1,f:1650});else Object.assign(BW.cam,{cx:x-2.5,cy:y-8.5,cz:2.2,tx:x,ty:y+1,tz:1.3,f:1750})}},tR);
K.marks.push({type:'arrow',a:[30,62,0.1],b:[25,-2,0.1],h:0,col:'#FF762E',w:16,on:(p,t)=>p>=150&&p<205?Math.min(1,(p-200)/3.8):0});

card('#rR',L[1]+0.2,L[2]);  stamp('+2',wt(1,'points'),L[2]);
K.marks.push({type:'arrow',a:[26.7,84,0.2],b:[26.7,4,0.2],h:6,col:'#FF762E',w:16,on:(p,t)=>t>wt(1,'two')&&t<L[2]?Math.min(1,(t-wt(1,'two'))/.7):0});
// 2 UNTIL 2015 (NFL rule): coach cam top-down, X card then the 2015 check card
head(null,L[2]); cam({cx:36,cy:99,cz:11,tx:26.7,ty:84,tz:-2.5,f:1500},L[2]); tl.to(BW.cam,{cx:33,f:1750,duration:wt(2,'score')-L[2],ease:'none'},L[2]); cam({cx:44,cy:100,cz:3.2,tx:26.7,ty:86,tz:3.5,f:1500},wt(2,"couldn't")); tl.to(BW.cam,{cx:41,f:1650,duration:L[3]-wt(2,"couldn't"),ease:'none'},wt(2,"couldn't")); tl.fromTo(big,{opacity:1,scale:1.3,y:-80},{opacity:1,scale:1,y:0,duration:.2,ease:'power3.out',immediateRender:false},L[2]+0.05).fromTo('#bigI',{scale:1},{scale:1.35,duration:.12,yoyo:true,repeat:1,immediateRender:false},wt(2,'all')).set(big,{opacity:0},L[3]); tl.set(BW.cam,{shake:8},wt(2,'all')).set(BW.cam,{shake:0},wt(2,'all')+0.2);

// 3 NOV 13 2016: all-22 behind the kicking team, teams settle into the PAT, scorebug + clock
head('h3',L[3]); cam({cx:26.7,cy:60,cz:8,tx:26.7,ty:84,tz:1,f:3000},L[3]); tl.to(BW.cam,{cy:62,cz:7,f:3300,duration:tTied-L[3],ease:'none'},L[3]);
play(-2.2,L[3]); play(0,L[3],tTied-L[3]+0.6,'power1.out');
tl.fromTo('#bug',{opacity:1,y:200},{opacity:1,y:0,duration:.25,ease:'back.out(1.6)',immediateRender:false},L[3]);
head('h3b',tTied); cam({cx:38,cy:80,cz:2.4,tx:26.7,ty:86,tz:1.4,f:2000},tTied); tl.to(BW.cam,{cy:81.5,f:2200,duration:t128-tTied+0.3,ease:'none'},tTied);
cam({cx:26.7,cy:96,cz:9,tx:26.7,ty:82,tz:0,f:1500},t128+0.3); tl.to(BW.cam,{cz:7,f:1650,duration:L[4]-t128-0.3,ease:'none'},t128+0.3); head('h3c',t128+0.3); tl.fromTo('#clk',{scale:1.7},{scale:1,duration:.22,ease:'back.out(2)',immediateRender:false},t128);
tl.set(S,{tag_ls:1},t128+0.5).set(S,{tag_ls:0},L[4]+1.2); K.lines.los=85;
// 4 THE LEAP: low behind the holder, real time to the snap, then slow-mo as Simmons takes off
head('h4',L[4]); cam({cx:34,cy:68,cz:8,tx:26.7,ty:85.5,tz:1.4,f:1600},L[4]); tl.to(BW.cam,{cx:32,cy:71,cz:6.5,f:1850,duration:tLeaps-0.1-L[4],ease:'sine.in'},L[4]);
play(0,L[4]); play(0.2,tSnap-0.15,0.3,'none'); play(0.95,tSnap+0.15,tLeaps-tSnap,'none'); play(1.42,tLeaps+0.15,L[5]-tLeaps-0.2,'sine.out');
tl.set(S,{tag_si:1},L[4]+0.3).set(S,{tag_si:0},L[5]);
cam({cx:31,cy:93,cz:1.3,tx:26.7,ty:86.5,tz:2.0,f:2100},tLeaps-0.1); tl.set(S,{tag_si:0},tLeaps-0.1); tl.to(BW.cam,{f:2400,cy:92,duration:L[5]-tLeaps,ease:'none'},tLeaps-0.1);
// 5 BLOCKED + THE RETURN: flash on "Blocked", scoop, chase cam down the sideline with a yard counter
head(null,L[5]); play(1.47,L[5]-0.05,0.55,'sine.out'); cam({cx:36,cy:80.5,cz:3.4,tx:26.7,ty:84.2,tz:2.6,f:2600},L[5]-0.05); tl.to(BW.cam,{f:2900,duration:0.6,ease:'none'},L[5]-0.05);
tl.set('#stamp',{top:330},0);
K.marks.push({type:'ring',x:26.75,y:84.1,z:2.9,r:150,on:(p,t)=>t>L[5]-0.05&&t<L[5]+0.8?Math.min(1,(t-L[5]+0.05)/.2):0});
tl.set(K.fx,{flash:.7},L[5]+0.05).to(K.fx,{flash:0,duration:.25},L[5]+0.07).set(BW.cam,{shake:12},L[5]+0.05).set(BW.cam,{shake:0},L[5]+0.35);
stamp('BLOCKED',L[5]+0.05,tScoop-0.2);
play(2.35,L[5]+0.5,tScoop-L[5]-0.3,'none'); tl.set(S,{tag_pa:1},tScoop).set(S,{tag_pa:0},tScoop+1.6);
tl.to(BW.cam,{cx:36,cy:84,cz:7,tx:22,ty:79,f:1500,duration:tScoop-L[5]-0.5,ease:'power2.out'},L[5]+0.55);
play(7.6,tScoop+0.2,L[6]-tScoop-0.2,'none'); head('h5',tSide-0.3);
tl.to({},{duration:tWin-tScoop-0.25,onUpdate:function(){if(S.p<2.5)return;const [x,y]=PA.f(S.p);const tt=tl.time();if(tt>wt(5,'yards')&&tt<=tSide+0.9)Object.assign(BW.cam,{cx:x-3.5,cy:y+8,cz:3.0,tx:x+1,ty:y-3,tz:1.1,f:1700});else if(tt>tScoop+1.7&&tt<=tSide+0.9)Object.assign(BW.cam,{cx:x+5,cy:y+6.5,cz:3.6,tx:x+0.5,ty:y-2,tz:1.1,f:1700});else if(tt>tSide+0.9&&tt<tWin)Object.assign(BW.cam,{cx:x+4,cy:y+13,cz:9,tx:x+1,ty:y-5,tz:0.5,f:1350+Math.max(0,tt-tSide-0.9)*120});else Object.assign(BW.cam,{cx:x+9,cy:y+11,cz:6,tx:x+1,ty:y-6,tz:1.0,f:1550})}},tScoop+0.25);
tl.set('#yds',{opacity:1},tScoop+0.3).to('#yds',{duration:tTwo-tScoop,ease:'none',onUpdate:function(){const y=Math.max(0,Math.min(84,Math.round(84-PA.f(S.p)[1])));$('yds').innerHTML=y+'<small> / 84 YDS</small>'}},tScoop+0.3).set('#yds',{opacity:0},tWin);
// 6 NEARLY OUT: slow-mo by the sideline, ring on the feet, then +2 and the final
head('h6',tNear); play(8.6,L[6],tNear-L[6]+0.6,'sine.inOut'); play(10.2,tNear+0.6,tTwo+0.05-tNear-0.6,'none'); play(10.9,tTwo+0.05,tWin-tTwo-0.05,'power2.out');
K.marks.push({type:'arrow',a:[0.05,42,0.05],b:[0.05,6,0.05],h:0.3,col:'#FFFFFF',w:16,on:(p,t)=>t>tSide&&t<tTwo?1:0});
K.marks.push({type:'arrow',a:[0,0,0.05],b:[53.3,0,0.05],h:0.3,col:'#FF762E',w:30,on:(p,t)=>t>tSide+0.9&&t<tWin+0.6?1:0});
const gl=document.createElement('div');gl.textContent='GOAL LINE';gl.style.cssText='position:absolute;left:80px;top:1290px;font-family:Anton;font-size:72px;background:#F4F4F4;color:#111820;padding:0 24px;border-radius:14px;opacity:0;box-shadow:0 8px 0 rgba(0,0,0,.35)';$('stage').insertBefore(gl,$('cap'));tl.fromTo(gl,{opacity:1,x:-500},{opacity:1,x:0,duration:.18,ease:'power3.out',immediateRender:false},999).set(gl,{opacity:0},999);
K.marks.push({type:'text',text:'GOAL LINE',get x(){return PA.f(S.p)[0]+4.5},y:0,z:0.3,size:64,col:'#F4F4F4',on:(p,t)=>t>tTwo-0.45&&t<tTwo+0.05?1:0});
const ez=document.createElement('div');ez.textContent='END ZONE';ez.style.cssText='position:absolute;left:80px;top:1170px;font-family:Anton;font-size:92px;color:#F4F4F4;background:#FF762E;color:#111820;padding:0 28px;border-radius:16px;opacity:0;box-shadow:0 10px 0 rgba(0,0,0,.35)';$('stage').insertBefore(ez,$('cap'));tl.fromTo(ez,{opacity:1,scale:1.3},{opacity:1,scale:1,duration:.14,ease:'back.out(2)',immediateRender:false},tTwo+0.05).set(ez,{opacity:0},tWin);

K.marks.push({type:'ring',follow:'pa',x:1.2,y:15.5,z:.2,r:100,on:(p,t)=>t>tNear&&t<tTwo-0.2?Math.min(1,(t-tNear)/.25):0});
stamp('+2',tTwo+0.12,tWin); tl.set('#stamp',{x:-200,y:-110},tTwo+0.11).set('#stamp',{x:0,y:0},tWin); tl.set(K.fx,{flash:0},tTwo); head(null,tTwo); tl.set('#yds',{innerHTML:'84<small> YDS</small>'},tTwo+0.05).set('#yds',{opacity:0},tTwo+0.5); head('h6b',tWin); tl.set('#sDEN',{textContent:25},tTwo+0.05).set('#dd',{innerHTML:'BRONCOS <b>LEAD</b>'},tTwo+0.05); tl.set(BW.cam,{shake:6},tTwo+0.12).set(BW.cam,{shake:0},tTwo+0.32);
tl.fromTo('#sDEN',{scale:1.8},{scale:1,duration:.25,ease:'back.out(2)',immediateRender:false},tTwo+0.05).set('#clk',{textContent:'FINAL'},tWin).set('#dd',{innerHTML:'BRONCOS <b>WIN</b>'},tWin);
head('h6c',tWin+1.0); cam({cx:13,cy:4,cz:2.4,tx:6.5,ty:-6,tz:1.3,f:2300},tWin); tl.to(BW.cam,{f:3000,duration:L[7]-tWin,ease:'none'},tWin); tl.set('#bug',{opacity:0},L[7]+0.15);
// 8 THE BAN: VHS rewind to the leap, freeze, red X card
const B7=L[7]+0.15;
head('h8',B7); tl.set(K.fx,{rewind:1},B7).set(K.fx,{rewind:0},B7+0.45);
play(1.3,B7,0.45,'power1.inOut');
cam({cx:26.7,cy:93,cz:20,tx:26.7,ty:84.4,tz:0,f:1500},B7); tl.to(BW.cam,{f:1750,duration:L[8]-B7,ease:'none'},B7);
K.marks.push({type:'x',x:26.7,y:84.6,z:2.6,r:120,col:'#d9452b',on:(p,t)=>t>tMarch&&t<L[8]?Math.min(1,(t-tMarch)/.3):0});
const tJ=L[8]; tl.fromTo('#rX',{opacity:0,x:0,scale:0.85},{opacity:1,x:0,scale:1,duration:.2,ease:'back.out(1.6)',immediateRender:false},B7+0.1).set('#rX',{opacity:0},L[8]); head(null,B7+0.1); stamp('BANNED',tLeap7,L[8]); tl.set('#stamp',{y:330},tLeap7-0.01).set('#stamp',{y:0},L[8]); tl.set(S,{tag_si:0},tJ).set(K.ball,{visible:false},tJ).set(K.ball,{visible:true},L[8]); cam({cx:26.67,cy:78.4,cz:1.7,tx:26.67,ty:84.1,tz:2.75,f:1400},tJ); tl.to(BW.cam,{f:1520,duration:L[8]-tJ,ease:'none'},tJ);
// 9 DEBATE over the frozen leap
const ph=document.createElement('div');ph.textContent='PHEW.';ph.style.cssText='position:absolute;left:640px;top:930px;font-family:Anton;font-size:110px;color:#FF762E;background:#111820;padding:0 26px;border-radius:18px;opacity:0;transform:rotate(-6deg)';$('stage').insertBefore(ph,$('cap'));

head('h9',L[8]); play(1.3,L[8]); cam({cx:26.7,cy:96,cz:2.6,tx:26.7,ty:85,tz:2.4,f:1500},L[8]); tl.to(BW.cam,{f:1700,duration:END0-L[8],ease:'none'},L[8]);
tl.fromTo('#vA',{opacity:0,x:0,scale:1.4,rotation:-8},{opacity:1,x:0,scale:1,rotation:-3,duration:.2,ease:'back.out(1.6)',immediateRender:false},L[8]+0.03)
  .fromTo('#vB',{opacity:0,x:0,scale:1.4,rotation:8},{opacity:1,x:0,scale:1,rotation:3,duration:.2,ease:'back.out(1.6)',immediateRender:false},Math.max(tRav,L[8]+0.7))
  .set('#vs',{opacity:1},Math.max(tRav,L[8]+0.7)+0.15);
tl.fromTo(['#vA','#vB'],{scale:1},{scale:1.08,duration:.18,yoyo:true,repeat:1,immediateRender:false},wt(8,'which')); tl.to('#vA',{rotation:-6,duration:.25},wt(8,'crazier')); tl.to('#vB',{rotation:6,duration:.25},wt(8,'crazier'));
tl.to('#vA',{scale:1.12,duration:.15},L[8]+0.6).to('#vA',{scale:0.95,duration:.15},Math.max(tRav,L[8]+0.7)).to('#vB',{scale:1.12,duration:.15},Math.max(tRav,L[8]+0.95)).to(['#vA','#vB'],{scale:1,duration:.15},wt(8,'which'));
tl.set(['#vA','#vB','#vs'],{opacity:0},L[10]-0.12);
tl.to('#vA',{scale:1.15,duration:.12},wt(9,'simmons')).to('#vA',{scale:1,duration:.15},wt(9,'simmons')+0.3).to('#vB',{scale:1.15,duration:.12},wt(9,'ravens')).to('#vB',{scale:1,duration:.15},wt(9,'ravens')+0.3); tl.to(BW.cam,{shake:5,duration:.01},wt(9,'comment')).to(BW.cam,{shake:0,duration:.01},wt(9,'comment')+0.15);
const tR2=Math.max(tRav,L[8]+0.7); play(202.6,tR2); play(204.2,tR2,L[10]-tR2-0.05,'none'); tl.to({},{duration:L[10]-tR2-0.02,onUpdate(){if(S.p<150)return;const [x,y]=RV.f(S.p);const tt=tl.time();if(tt<wt(8,'which'))Object.assign(BW.cam,{cx:x-2.5,cy:y-8.5,cz:2.2,tx:x,ty:y+1,tz:-0.5,f:1800});else if(tt<L[9])Object.assign(BW.cam,{cx:x+5,cy:y-7,cz:3.2,tx:x,ty:y+1,tz:-0.3,f:1650});else Object.assign(BW.cam,{cx:x-4,cy:y-6,cz:1.6,tx:x,ty:y+1.5,tz:-0.2,f:2050+(tt-L[9])*250})}},tR2);
// 10 End card
head(null,L[10]); tl.fromTo('#end',{opacity:1,scale:1.08},{opacity:1,scale:1,duration:.3,ease:'power2.out',immediateRender:false},L[10]-0.1);
const ca=document.createElement('div');ca.innerHTML='COMMENT<br><span style="color:#FF762E">SIMMONS</span> OR <span style="color:#a99cf0">RAVENS</span>';ca.style.cssText='position:absolute;left:0;right:0;top:1540px;text-align:center;font-family:Anton;font-size:104px;line-height:1.05;color:#F4F4F4;opacity:0;z-index:50';$('stage').appendChild(ca);tl.fromTo(ca,{opacity:1,scale:1.4},{opacity:1,scale:1,duration:.2,ease:'back.out(2)',immediateRender:false},L[10]+0.05).to(ca,{scale:1.08,duration:.2,yoyo:true,repeat:3},L[10]+0.4);
tl.set({},{},DURATION);
tl.set('#cap',{opacity:0},tJ).set('#cap',{opacity:1},L[8]);

tl.to(big,{scale:1.1,duration:wt(2,'score')-L[2]-0.3,ease:'none'},L[2]+0.3); tl.fromTo('#bigI',{scale:1.7,rotation:-25},{scale:1,rotation:0,duration:.22,ease:'back.out(2.5)',immediateRender:false},wt(2,"couldn't")); tl.set(BW.cam,{shake:8},wt(2,"couldn't")).set(BW.cam,{shake:0},wt(2,"couldn't")+0.2);

cam({cx:-4,cy:84,cz:13,tx:26.7,ty:91,tz:-9,f:1400},wt(2,'nfl'));


tl.set(K.fx,{flash:.3},tSide+0.9).to(K.fx,{flash:0,duration:.12},tSide+0.93);

tl.fromTo('#rX',{scale:1},{scale:1.12,duration:.15,yoyo:true,repeat:1,immediateRender:false},wt(7,'player')); tl.to(BW.cam,{f:'+=350',duration:.35,ease:'power2.out'},wt(7,'player'));
