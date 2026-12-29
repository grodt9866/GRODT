// ---------------------------------------------------------------- GUESS THE PLAY #2: THE CATCH (Benchwarmer)
// Dec 26, 2026. Built from example-guess-the-play (order, mystery look, ONE high TV sideline camera, 6 s spoken clues).
// Facts (Wikipedia "The Catch", Getty caption): Jan 10, 1982, NFC Championship, Candlestick Park. 3rd & 3 at the DAL 6, 0:58, DAL 27-21.
// Montana (#16) rolled right chased by Too Tall Jones, Larry Bethea, D.D. Lewis; pump fake got Jones in the air; threw high to the back of
// the end zone. Clark (#87) cut left across the back, stopped, reversed right and leapt over Everson Walls (#24). TD 0:51, PAT 28-27.
// Uniforms drawn: SF red jerseys, gold pants/helmets (home); DAL white jerseys, silver helmets (away). No logos.
const K=BW;
const PLAY_NO=2;
const END0=36.4, DURATION=39.2;
$('end').src='file:///home/claude/bwassets/endcard-play-1080x1920.png';
K.look=K.LOOKS.mystery; Object.defineProperty(K,'heroes',{get:()=>S.p<5.6?['jm','dc']:['dc']});
K.field.hashes='nfl'; K.pscale=1.9; K.bscale=2.0; K.heroTop=true;
const SF={jersey:'#AA0000',num:'#F4F4F4',helm:'#B3995D',helmStripe:'#AA0000',pants:'#B3995D',sock:'#AA0000',glove:'#e9e2d0'};
const DAL={jersey:'#F4F4F4',num:'#003594',helm:'#A5ACAF',helmStripe:'#003594',pants:'#9fb3c8',sock:'#003594',glove:'#e9e2d0'};
const pl=(id,num,team,keys,extra)=>K.player(Object.assign({id,num,team,keys},extra||{}));
// ---------------------------------------------------------------- the play (p = seconds from the snap). 49ers attack y=100; end line y=110.
const JM=pl('jm',16,SF,[[0,29,93],[0.6,30,90.6],[1.3,32.5,88.6],[2.4,38,88.2],[3.2,42.5,88.6],[3.6,44,89],[4.3,46.5,89.6],[4.9,47.2,89.0]],{reach:[3.35,3.45],fall:[4.55,5.1],fallDir:-1});
JM.stiff=[4.15,4.4]; JM.stiffA=-2.5; // throwing arm up
const DC=pl('dc',87,SF,[[0,46,94],[0.9,44,99.5],[1.7,40.5,104.5],[2.6,34,106.8],[3.1,33.5,107],[3.6,34.5,107.5],[4.6,39.5,108.4],[5.3,41.6,108.7],[5.9,42,108.8],[6.6,42.6,109.1]],{jump:[5.0,6.1,6.0],reach:[5.0,6.5],reachA:-3.0,reachB:-3.3,reachLong:1.4});
pl('ew',24,DAL,[[0,44.5,98],[0.9,43,101.5],[1.7,39.5,105],[2.6,34.5,106],[3.1,34,106.1],[3.6,35,106.4],[4.6,39.5,107.3],[5.3,41.2,107.7],[5.9,41.4,107.7]],{jump:[5.0,5.75,2.1],reach:[5.0,5.5]});
pl('fs',88,SF,[[0,40,94],[1.0,42,99],[1.6,43,100.5]],{fall:[1.6,2.0],fallDir:1});
pl('tj',72,DAL,[[0,31,95],[0.8,32,92.5],[1.6,35,90.5],[2.6,40,89.8],[3.3,43,90.2],[4.0,44.5,90.3],[4.5,46.5,90.4],[5.0,47,89.8]],{jump:[3.35,3.95,1.3],reach:[3.35,3.8]});
pl('lb',65,DAL,[[0,26,95],[1,28,92],[2.2,34,90],[3.5,42,90],[4.5,45.5,90.9],[5.2,46.6,90.2]]);
pl('dl',50,DAL,[[0,36,97.5],[1.2,40,94],[2.6,44,92],[4.3,47.5,91.2],[5.0,48,90.8]]);
[23.5,26.5,29.5,32.5,35.5].forEach((x,i)=>pl('ol'+i,[71,68,56,51,62][i],SF,[[0,x,93.6],[1.5,x+1.5,92.4],[3,x+4,91.8],[5,x+5,91.8]],{stance:.35}));
[28,35].forEach((x,i)=>pl('dt'+i,[78,63][i],DAL,[[0,x,95],[1.5,x+1.2,93.5],[3,x+3.5,93],[5,x+4.5,92.8]]));
pl('rb0',32,SF,[[0,26.5,90],[1,27,91.5],[3,30,91.5],[5,33,91.4]]);
pl('rb1',30,SF,[[0,31.5,90],[1.2,34,92.5],[3,37,92],[5,39,92]]);
pl('wl',85,SF,[[0,15,94],[1.5,17,101],[4,22,104],[6,25,105]]);
pl('db0',26,DAL,[[0,20,103],[3,26,104],[5.5,31,105.5]]);
pl('db1',43,DAL,[[0,28,102],[3,33,103],[5.5,36.5,105.5]]);
pl('db2',41,DAL,[[0,47,100],[1,45,100.5],[2,44.5,101],[5,42.5,103.5]]);
K.carriers=[];
K.ball.keys=[[0,29,94,0.3],[0.15,29,93.2,3.4],[4.35,46.8,89.6,4.7],[5.55,41.8,108.7,14.8,7]];
const ZK=1.8; // the high TV camera foreshortens heights ~0.56x while players are drawn full height
// v2 (Audrey r1): the ball stays in the hands. Held z follows the drawn hands (pscale) and #87's leap; never on the turf.
const jz=(o,p)=>o.jump&&p>o.jump[0]&&p<o.jump[1]?(u=>4*o.jump[2]*u*(1-u))((p-o.jump[0])/(o.jump[1]-o.jump[0])):0;
K.ballPos=p=>{if(p>=0.15&&p<4.35){const [x,y]=JM.f(p);return [x+.3,y,1.9*ZK,1,'held']}
  if(p>=5.55){const [x,y]=DC.f(p);const r=Math.max(0,Math.min(1,(p-5.0)/.25)*Math.min(1,(7.0-p)/.25));const hu=64-24*(1+1.4*r)*Math.cos(-3.0*r);const h=jz(DC,p);return [x,y,h+(10.2-1.4*h/6)*Math.max(52,hu)/121,1,'held']} // v4: ball locked between the hands, comes down with the arms
  return K.ballAt(p)};
K.trail=[{p0:4.35,p1:5.55}];
K.lines.los=null;K.lines.fd=null;
// ---------------------------------------------------------------- overlays
H('h0','NAME THIS PLAY<br><b>#'+PLAY_NO+' · MEDIUM</b>',132);
H('h1','CLUE 1<br><b>58 SECONDS LEFT</b>',118);
H('h2','CLUE 2<br><b>DOWN 6 · 3RD DOWN</b>',116);
H('h3','CLUE 3 · <b>JAN. 1982</b><br>SUPER BOWL TRIP<br>ON THE LINE',104);
H('h5','NOWHERE<br><b>TO GO</b>',130);
H('h6','TOO<br><b>HIGH?</b>',140);
H('h8','NAME IT<br><b>IN THE COMMENTS</b>',112);
H('h9','THE<br><b>CATCH</b>',150);
H('h10','SEND THIS TO A<br><b>COWBOYS FAN</b>',116);
// scorebug stays grey with no team names until the reveal (they would give it away)
$('bug').innerHTML=`<div class="tm" style="background:#1d2733"><small>AWAY</small><span class="sc" id="sA">27</span></div><div class="tm" style="background:#1d2733"><small>HOME</small><span class="sc" id="sH">21</span></div><div class="dd"><span id="dd"><b>3RD &amp; 3</b></span></div><div class="clk" id="clk">0:58</div>`;
const lt3=document.createElement('div');lt3.id='low';lt3.style.cssText='position:absolute;left:0;right:0;top:1350px;bottom:0;opacity:0;background:linear-gradient(rgba(13,19,26,0),#0d131a 70px)';$('stage').insertBefore(lt3,$('bug'));
$('bug').style.top='1412px'; $('bug').style.right='60px';
$('case').style.height='350px'; $('case').style.top='1480px'; $('caseH').style.fontSize='60px';
// v2 (Audrey r1): solid band behind every headline so it never sits on a player's head
const band=document.createElement('div');band.style.cssText='position:absolute;left:0;right:0;top:110px;height:400px;background:linear-gradient(#111820 82%,rgba(17,24,32,0))';$('stage').insertBefore(band,$('head'));tl.set(band,{opacity:0},36.4);
$('caseH').textContent='THE ANSWER';
$('caseRows').innerHTML=['JAN. 10, 1982','<span>49ERS WIN 28-27</span>'].map((r,i)=>`<div class="row" id="cr${i}" style="font-size:58px;margin:8px 0">${r}</div>`).join('');
const caption=()=>{};
const clk=p=>'0:'+String(Math.max(52,58-Math.floor(Math.max(0,p)))).padStart(2,'0');
gsap.ticker.lagSmoothing(0);
// THE TV CAMERA: high on the right sideline, level with (ty) the ball, only pans and zooms.
const TV=(tx,ty,f,o)=>({cx:84,cy:ty,cz:68,tx:tx-(o==null?9:o),ty,tz:0,f:f*1.25});
K.LOOKS.day=Object.assign({},K.LOOKS.day,{sky:['#101a26','#22303f'],crowd:'#1c2733'});
// ---------------------------------------------------------------- timeline (39.2 s)
// 0 COLD OPEN, peak first: the ball arriving high, #87 already in the air
head('h0',0); gsap.set(heads.h0,{opacity:1});
play(5.45,0); play(5.9,0,1.75,'none'); cam(TV(41.6,107.6,9000,10),0); cam(TV(41.8,108,10000,10),0,1.75,'sine.inOut');
// 1.75 VHS rewind to the snap
head(null,1.75); tl.set(K.fx,{rewind:1},1.75).set(K.fx,{rewind:0},2.3);
play(-0.6,1.75,0.55,'power1.inOut'); cam(TV(36,97,3000),1.75,0.55,'power2.inOut');
// 2.3 THE CLUES, 6 s each, spoken; the play builds in slow motion underneath (one TV camera that pans and zooms)
tl.fromTo('#bug',{opacity:1,y:240},{opacity:1,y:0,duration:.25,ease:'back.out(1.6)',immediateRender:false},2.3);
tl.set('#low',{opacity:1},2.3).set('#low',{opacity:0},26.4);
head('h1',2.35); head('h2',8.35); head('h3',14.35);
play(1.2,2.3,6,'none'); cam(TV(30.5,92.5,5200,3),2.3); cam(TV(31.5,90,8200,2.5),2.3,6,'sine.inOut');
tl.fromTo('#clk',{scale:1},{scale:1.22,duration:.22,yoyo:true,repeat:5,ease:'sine.inOut',transformOrigin:'50% 50%',immediateRender:false},2.9);
play(3.0,8.3,6,'none'); cam(TV(34,89,6400,2.5),8.3,0.6,'power2.inOut'); cam(TV(43,89,6000,2.5),8.9,5.4,'sine.inOut');
tl.fromTo('#dd',{scale:1},{scale:1.2,duration:.22,yoyo:true,repeat:3,ease:'sine.inOut',transformOrigin:'50% 50%',immediateRender:false},8.6);
play(4.2,14.3,6,'none'); cam(TV(42,98,2900,4),14.3,6,'sine.inOut');
K.marks.push({type:'ring',follow:'tj',z:1.4,r:120,on:(p,T)=>T>15.3&&T<17.8?Math.min(1,(T-15.3)/.2):0});
tl.to({},{duration:20.3-2.3,onUpdate:function(){$('clk').textContent=clk(S.p)}},2.3);
// 20.3 THE THROW, then the ball hangs in slow motion while the camera pans to the back line
tl.set('#clk',{textContent:'0:54'},20.3); head('h5',20.3); play(4.6,20.3,0.7,'none'); cam(TV(45,90,4200,3),20.3,0.7,'power2.out');
head('h6',21.2); play(5.3,21.0,2.0,'none'); cam(TV(42,106,4800,4),21.0,2.0,'sine.inOut');
// 23.0 THE LEAP at 0.25x: #87 at the top of the jump, arms straight up, over #24
play(5.75,23.0,1.8,'none'); cam(TV(41.8,108,6800,8.5),23.0,1.8,'power2.out'); play(6.15,24.8,0.5,'none'); cam(TV(41.8,108.2,6800,5),24.7,0.6,'power2.inOut');
K.marks.push({type:'ring',follow:'dc',z:1,r:150,on:(p,T)=>T>23.8&&T<25.3?Math.min(1,(T-23.8)/.2):0});
// 25.3 TOUCHDOWN
const TD=25.3;
tl.set('#stamp',{top:430},TD-.05); play(6.6,TD,0.8,'power2.out'); stamp('TOUCHDOWN',TD,26.35);
tl.set(K.fx,{flash:.4},TD).to(K.fx,{flash:0,duration:.25},TD+.02).set(BW.cam,{shake:7},TD).set(BW.cam,{shake:0},TD+.25);
tl.set('#sH',{textContent:27},TD).fromTo('#sH',{scale:1.8},{scale:1,duration:.25,ease:'back.out(2)',immediateRender:false},TD).set('#dd',{innerHTML:'<b>TOUCHDOWN</b>'},TD).set('#clk',{textContent:'0:51'},TD);
head(null,TD);
// 26.4 COUNTDOWN, 1 s a number, over a slow replay of the leap from the same camera
head('h8',26.4); play(5.0,26.4); play(6.0,26.4,4.0,'none'); cam(TV(41.5,106.5,6000,9),26.4); cam(TV(41.8,108,7600,9),26.4,4.0,'sine.inOut');
tl.set('#bug',{opacity:0},26.4);
tl.set('#stamp',{top:1230,left:-420,right:420},27.4);
['3','2','1'].forEach((n,i)=>tl.set('#stamp span',{textContent:n},27.45+i).fromTo('#stamp',{opacity:1,scale:1.2},{opacity:1,scale:1,duration:.14,ease:'power3.out',immediateRender:false},27.45+i).set('#stamp',{opacity:0},28.15+i));
// 30.5 REVEAL: flash, full team colors, the answer card
head('h9',30.5); tl.to({},{duration:.01,onStart:()=>{K.look=K.LOOKS.day},onReverseComplete:()=>{K.look=K.LOOKS.mystery}},30.5); tl.set(K.fx,{flash:.8},30.5).to(K.fx,{flash:0,duration:.35},30.52);
play(5.3,30.5); play(5.9,30.5,3.1,'none'); cam(TV(41.6,107.4,6000,7),30.5); cam(TV(41.8,108,6800,7),30.5,6,'sine.inOut');
tl.fromTo('#case',{opacity:1,y:900,rotation:4},{opacity:1,y:60,rotation:-1.5,duration:.3,ease:'power3.out',immediateRender:false},30.8);
[0,1].forEach(i=>tl.set('#cr'+i,{opacity:1},31.15+i*0.35));
// 33.6 the share line (after the reveal only)
tl.set('#case',{opacity:0},33.6); head('h10',33.6); play(6.4,33.6,2.8,'none');
// 36.4 End card + "Follow for the next play."
head(null,36.4); tl.fromTo('#end',{opacity:1,scale:1.08},{opacity:1,scale:1,duration:.3,ease:'power2.out',immediateRender:false},36.4);
tl.set({},{},DURATION);
