// ---------------------------------------------------------------- THE IMMACULATE RECEPTION (Benchwarmer evening, history)
const K=BW, wt=(li,w,n)=>K.wordT(TIMING,li,w,n);
const END0=LE[LE.length-1]+0.3, DURATION=END0+1.4;
K.look=K.LOOKS.night; K.field.hashes='nfl';
// teams (1972 colors only; no logos)
const PIT={jersey:'#16181b',num:'#FFB612',helm:'#16181b',helmStripe:'#FFB612',pants:'#FFB612',sock:'#16181b',glove:'#e9e2d0'};
const OAK={jersey:'#f1f1ee',num:'#16181b',helm:'#aeb6bd',helmStripe:'#16181b',pants:'#aeb6bd',sock:'#16181b',glove:'#e9e2d0'};
const tagOn=id=>()=>S['tag_'+id]>0;
const pl=(id,num,team,keys,extra)=>K.player(Object.assign({id,num,team,keys,tagOn:tagOn(id)},extra||{}));
// offense (Steelers, driving toward y=100). LOS = own 40.
const QB=pl('qb',12,PIT,[[0,26.67,38.9],[0.9,26.67,34.2],[1.8,23.2,32.6],[2.5,26.5,31.4],[3.0,29.2,32.0],[4.6,29.6,33.5]],{tag:'BRADSHAW'});
const FQ=pl('fq',33,PIT,[[0,24.2,35.2],[0.8,22.2,39.5],[2.2,26.2,50.5],[3.4,31.6,60.5],[4.0,33.4,64.4],[4.4,33.1,64.2]],{tag:'FUQUA',fall:[4.0,4.45],fallDir:-1});
const HA=pl('ha',32,PIT,[[0,29.2,35.2],[1.0,30,38.4],[1.9,30.4,39.6],[3.0,33,47],[4.0,35.4,54],[4.72,36.5,57.3],[5.6,39.6,61.5,'lin'],[7.0,45.4,72,'lin'],[8.4,48.9,85,'lin'],[9.7,49.3,98.5,'lin'],[10.3,47.8,104]],{tag:'HARRIS',reach:[4.5,4.72]});
[21.7,24.2,26.67,29.1,31.6].forEach((x,i)=>pl('ol'+i,[57,60,52,61,74][i],PIT,[[0,x,39.3],[1.2,x+(i-2)*.25,38.2],[3,x+(i-2)*.5,37.2],[5,x+(i-2)*.6,37]]));
pl('wr1',82,PIT,[[0,6,39.3],[1.5,7,49],[3,9.5,60],[5,12,68],[8,20,82]]);
pl('wr2',25,PIT,[[0,47,39.3],[1.5,46,50],[3,43.5,61],[5,41,67],[8,44,78]]);
// defense (Raiders)
[22.6,25.4,28.1,30.9].forEach((x,i)=>pl('dl'+i,[77,75,72,83][i],OAK,[[0,x,40.8],[1.2,x+(i<2?-.8:.6),38.6],[2.4,x+(i<2?-2.2:-1),35],[3.2,x+(i<2?-.5:-1.5),33.6],[4.5,x,34]]));
[19.5,26.67,34].forEach((x,i)=>pl('lb'+i,[54,50,58][i],OAK,[[0,x,45],[1.5,x+(i-1)*-1,50],[3,x+(i-1)*-1.5,52],[5,x,55]]));
pl('cb1',43,OAK,[[0,7,46],[1.5,7.5,51],[3,9.8,60.5],[5,12.5,68],[8,21,80]]);
pl('cb2',22,OAK,[[0,46,46],[1.5,45.5,52],[3,43,61.5],[5,41.5,68],[8,44.5,79]]);
const TA=pl('ta',32,OAK,[[0,30,58],[2.0,30.6,63],[3.4,32.4,66.4],[4.0,33.9,65.1],[4.6,34.5,64]],{tag:'TATUM',tagBg:'#F4F4F4'});
pl('sf',44,OAK,[[0,22,60],[4.0,30.5,64],[5.0,36,63.5],[6.6,45,70.5],[7.15,47.9,74.2],[7.6,47.6,75.4]],{fall:[7.15,7.6],fallDir:1});
// ball: snap to the QB, the throw, the ricochet, Harris
K.carriers=[{id:'qb',from:0,to:3.0},{id:'ha',from:4.72,to:null}];
K.ball.keys=[[3.0,29.5,32.3,2.1],[4.0,33.6,64.6,2.0,8.5],[4.72,36.3,57.6,0.45,2.4,'tumble']];
K.trail=[{p0:3.0,p1:4.0},{p0:4.0,p1:4.72}];
K.lines.los=40;K.lines.fd=50;
// ---------------------------------------------------------------- overlays
H('h0','THE CATCH THEY<br><b>STILL ARGUE ABOUT</b>',112);
H('h2','DOWN<br><b>7-6</b>',140);
H('h3','4TH &amp; 10<br><b>22 SECONDS</b>',134);
H('h4','LAST<br><b>CHANCE</b>',140);
H('h5','BANG-BANG<br><b>COLLISION</b>',128);
H('h6','IT FLIES<br><b>BACKWARD</b>',134);
H('h7','OFF THE<br><b>SHOESTRINGS</b>',128);
H('h8','60 YARDS.<br><b>TOUCHDOWN.</b>',128);
H('h9','HERE\'S<br><b>THE FIGHT</b>',140);
H('h10','THE 1972<br><b>RULE</b>',140);
H('h12','RAIDERS<br><b>APPEAL</b>',140);
H('h13','WHO<br><b>TOUCHED IT?</b>',140);
// scorebug
$('bug').innerHTML=`<div class="tm" style="background:#aeb6bd;color:#16181b"><small>OAK</small><span class="sc" id="sOAK">7</span></div><div class="tm" style="background:#16181b;color:#FFB612"><small>PIT</small><span class="sc" id="sPIT">6</span></div><div class="dd"><span id="dd">4TH &amp; <b>10</b></span></div><div class="clk" id="clk">0:22</div>`;
// case file
$('caseH').textContent='CASE FILE';
$('caseRows').innerHTML=['DATE: <span>DEC. 23, 1972</span>','GAME: <span>AFC DIVISIONAL</span>','RAIDERS vs STEELERS','STADIUM: THREE RIVERS','QUESTION: <span>WHO TOUCHED IT?</span>'].map((r,i)=>`<div class="row" id="cr${i}">${r}</div>`).join('');
$('stampP').textContent='APPEAL PENDING';
// rule cards
$('rules').innerHTML=`<div class="rule" id="rA" style="top:1175px;background:#2a1414;border:6px solid #d9452b"><div class="ic" style="background:#d9452b">✗</div><div class="tx"><small>OFF FUQUA ONLY</small>HARRIS CAN'T CATCH IT</div></div>
<div class="rule" id="rB" style="top:1175px;background:#0f2a1b;border:6px solid #2fbf63"><div class="ic" style="background:#2fbf63;color:#0f2a1b">✓</div><div class="tx"><small>TATUM TOUCHED IT</small>TOUCHDOWN</div></div>`;
$('votes').innerHTML=`<div class="vote" id="vA" style="left:60px;background:#f1f1ee;color:#16181b;border:8px solid #aeb6bd"><big>TATUM</big><small>RAIDERS #32</small></div><div class="vote" id="vB" style="right:60px;background:#16181b;color:#FFB612;border:8px solid #FFB612"><big>FUQUA</big><small>STEELERS #33</small></div>`;
const caption=K.captions(TIMING,$('cap'),{0:[3,4,3,3],2:[2,2,3],3:[3,4,4],4:[2,3,3],5:[2,2,2,3,3],6:[4,3],7:[3,2,3,3],8:[2,1,2,3],10:[4,3,2,3,2],11:[4,3],12:[4,3,3,2],13:[4,2,3]});
// ---------------------------------------------------------------- timeline
const tHits=wt(5,'hits'), tScoop=wt(7,'scoops'), tTD=wt(8,'touchdown'), tWin=wt(8,'win'), tFuqua10=wt(10,'fuqua'), tTatum11=wt(11,'tatum');
// 0  COLD OPEN, peak first: low sideline cam, the ricochet already in the air, Harris scoops it by ~1.3 s
cam({cx:45,cy:47,cz:4.2,tx:35.2,ty:58.5,tz:1.4,f:1550},0); tl.to(BW.cam,{cx:44,cy:49.5,tx:36.6,ty:59.4,duration:L[1],ease:'none'},0);
play(4.42,0); play(4.72,0,1.3,'none'); play(5.25,1.3,L[1]-1.3,'power1.out');
tl.set(S,{tag_ha:1},1.25).set(S,{tag_ha:0},L[1]); head('h0',0); gsap.set(heads.h0,{opacity:1});
tl.set(K.fx,{flash:.35},1.3).to(K.fx,{flash:0,duration:.12},1.32).set(BW.cam,{shake:7},1.3).set(BW.cam,{shake:0},1.5);
K.marks.push({type:'ring',x:36.5,y:57.4,z:.6,r:120,on:(p,t)=>t>1.3&&t<3.2?Math.min(1,(t-1.3)/.3):0});
// 1  CASE FILE over a slow, sepia, high orbit of the stadium
head(null,L[1]); cam({cx:-8,cy:-6,cz:40,tx:26.7,ty:50,tz:0,f:1250,shake:0},L[1]); tl.to(BW.cam,{cx:8,cy:-14,duration:L[3]-L[1],ease:'none'},L[1]);
play(0,L[1]); tl.set(K.fx,{sepia:.55},L[1]).set(K.fx,{sepia:0},L[3]);
tl.fromTo('#case',{opacity:1,y:900,rotation:4},{opacity:1,y:0,rotation:-1.5,duration:.32,ease:'power3.out',immediateRender:false},L[1]-0.05);
[0,1].forEach(i=>tl.set('#cr'+i,{opacity:1},L[1]+0.35+i*0.55));
tl.set('#cr2',{opacity:1},L[2]).set('#cr3',{opacity:1},L[2]+0.8);
tl.to('#case',{y:-1300,rotation:-6,duration:.22,ease:'power3.in'},L[3]-0.18).set('#case',{opacity:0},L[3]);
tl.fromTo('#bug',{opacity:1,y:200},{opacity:1,y:0,duration:.25,ease:'back.out(1.6)',immediateRender:false},L[2]);
head('h2',L[2]+1.2);
// 3  ALL-22 broadcast cam behind the offense, pre-snap, down + distance lines
head('h3',L[3]); cam({cx:26.67,cy:14,cz:26,tx:26.67,ty:52,tz:0,f:1350},L[3]); tl.to(BW.cam,{cy:17,cz:23,duration:L[4]-L[3],ease:'none'},L[3]);
tl.fromTo('#dd',{scale:1.6},{scale:1,duration:.2,ease:'back.out(2)',immediateRender:false},L[3]);
// 4  SNAP: Bradshaw scrambles and throws; camera rides the drop then lifts with the throw
head('h4',L[4]); tl.set(S,{tag_qb:1},L[4]).set(S,{tag_qb:0},L[4]+2.2).set(S,{tag_fq:1},wt(4,'frenchy')-0.2);
play(0,L[4]); play(3.0,L[4],L[5]-L[4]-0.8,'none'); play(3.62,L[5]-0.8,0.8,'none');
cam({cx:27,cy:20,cz:18,tx:27,ty:42,f:1500},L[4]); tl.to(BW.cam,{cy:24,ty:47,duration:L[5]-0.8-L[4],ease:'sine.inOut'},L[4]);
tl.to(BW.cam,{cx:30,cy:36,cz:13,tx:33,ty:62,duration:0.8,ease:'power2.in'},L[5]-0.8);
const CLK={v:22};tl.to(CLK,{v:18,duration:L[6]-L[4],ease:'none',onUpdate:()=>{$('clk').textContent='0:'+String(Math.ceil(CLK.v)).padStart(2,'0')}},L[4]);
// 5  COLLISION: slow-mo into the hit, slam zoom + freeze on "hits"
head('h5',L[5]); tl.set(S,{tag_ta:1},L[5]+0.2);
play(4.0,L[5],tHits-L[5],'sine.out'); play(4.06,tHits+0.35,LE[5]+0.3-(tHits+0.35),'none');
cam({cx:42,cy:55,cz:6,tx:33.7,ty:64.6,tz:1.6,f:1500},L[5]); tl.to(BW.cam,{f:2100,cx:40,cy:57.5,duration:tHits-L[5],ease:'power2.in'},L[5]);
tl.set(K.fx,{flash:.7},tHits).to(K.fx,{flash:0,duration:.3},tHits+0.02).set(BW.cam,{shake:12},tHits).set(BW.cam,{shake:0},tHits+0.3);
K.marks.push({type:'ring',x:33.7,y:64.6,z:2.0,r:110,on:(p,t)=>t>tHits&&t<L[6]?Math.min(1,(t-tHits)/.25):0});
// 6  BALL FLIES BACKWARD: tracking the tumbling ball, slow
head('h6',L[6]); tl.set(S,{tag_ta:0,tag_fq:0},L[6]);
play(4.06,L[6]); play(4.5,L[6],L[7]-L[6],'none');
cam({cx:45,cy:50,cz:6.5,tx:35,ty:61.5,tz:1.8,f:1600},L[6]); tl.to(BW.cam,{cy:48,tx:36,ty:59,duration:L[7]-L[6],ease:'none'},L[6]);
// 7  THE SCOOP: low and close, real-time snap to the catch on "scoops"
head('h7',L[7]); tl.set(S,{tag_ha:1},L[7]);
play(4.5,L[7]); play(4.72,L[7],tScoop-L[7]+0.15,'sine.in'); play(5.1,tScoop+0.15,L[8]-tScoop-0.15,'none');
cam({cx:43,cy:52,cz:3.2,tx:36.4,ty:57.5,tz:1.0,f:1750},L[7]); tl.to(BW.cam,{f:2050,duration:tScoop-L[7]+0.15,ease:'power1.in'},L[7]);
tl.set(K.fx,{flash:.4},tScoop+0.15).to(K.fx,{flash:0,duration:.2},tScoop+0.17);
// 8  THE RUN: chase cam down the sideline, yard counter, TOUCHDOWN stamp, final score
head('h8',L[8]); tl.set(S,{tag_ha:0},L[8]+0.6);
play(5.1,L[8]); play(10.1,L[8],tTD-L[8]+0.4,'none'); play(10.3,tTD+0.4,0.6,'power2.out');
const chase=()=>{const [x,y]=HA.f(S.p);return {x,y}};
gsap.ticker.lagSmoothing(0);
tl.set(BW.cam,{f:1650},L[8]);
tl.to({},{duration:L[9]-L[8],onUpdate:function(){const {x,y}=chase();Object.assign(BW.cam,{cx:x-7,cy:y-12,cz:5.5,tx:x-2.5,ty:y+5,tz:1.1})}},L[8]);
tl.set('#yds',{opacity:1},L[8]).to('#yds',{duration:tTD-L[8]+0.3,ease:'none',onUpdate:function(){const y=Math.max(0,Math.min(60,Math.round(HA.f(S.p)[1]-40)));$('yds').innerHTML=y+'<small> YDS</small>'}},L[8]).set('#yds',{opacity:0},tTD+0.4);
stamp('TOUCHDOWN',tTD,L[9]-0.05);
tl.set(K.fx,{flash:.5},tTD).to(K.fx,{flash:0,duration:.25},tTD+0.02).set(BW.cam,{shake:9},tTD).set(BW.cam,{shake:0},tTD+0.25);
tl.set('#sPIT',{textContent:13},tWin).fromTo('#sPIT',{scale:1.8},{scale:1,duration:.25,ease:'back.out(2)',immediateRender:false},tWin)
  .set('#clk',{textContent:'FINAL'},tWin).set('#dd',{innerHTML:'STEELERS <b>WIN</b>'},tWin);
// 9  HERE'S THE FIGHT: VHS rewind back to the collision, whip to the coach cam (top-down)
head('h9',L[9]); tl.set(K.fx,{rewind:1},L[9]).set(K.fx,{rewind:0},L[9]+0.75);
play(4.0,L[9],0.75,'power1.inOut');
tl.set('#bug',{opacity:0},L[9]);
tl.to(BW.cam,{cx:30,cy:52,cz:20,tx:34,ty:62,tz:0,f:1400,duration:.75,ease:'power2.inOut'},L[9]);
// 10  RULE: only Fuqua touched it -> no catch. Coach cam, chalk arrows from the collision to Harris
head('h10',L[10]); cam({cx:34.6,cy:50,cz:26,tx:34.8,ty:61,tz:0,f:2150},L[10]);
tl.set(S,{tag_fq:1,tag_ha:1},L[10]);
K.marks.push({type:'arrow',a:[33.2,64.2,2],b:[36.3,57.9,1.2],h:2.2,col:'#d9452b',w:16,on:(p,t)=>t>tFuqua10-0.1&&t<L[11]?Math.min(1,(t-tFuqua10+0.1)/.5):0});
tl.fromTo('#rA',{opacity:1,x:-1100},{opacity:1,x:0,duration:.22,ease:'power3.out',immediateRender:false},tFuqua10).set('#rA',{opacity:0},L[11]);
head(null,tFuqua10+0.3);
// 11  Tatum touched it -> touchdown
tl.set(S,{tag_fq:0,tag_ta:1},L[11]);
K.marks.push({type:'ring',x:33.9,y:65.1,z:1,r:120,col:'#2fbf63',on:(p,t)=>t>tTatum11&&t<L[12]?Math.min(1,(t-tTatum11)/.3):0});
K.marks.push({type:'arrow',a:[34.2,64.8,2],b:[36.3,57.9,1.2],h:2.2,col:'#2fbf63',w:16,on:(p,t)=>t>tTatum11+0.3&&t<L[12]?Math.min(1,(t-tTatum11-0.3)/.5):0});
tl.fromTo('#rB',{opacity:1,x:1100},{opacity:1,x:0,duration:.22,ease:'power3.out',immediateRender:false},tTatum11).set('#rB',{opacity:0},L[12]);
cam({cx:42.5,cy:55.5,cz:8,tx:34.6,ty:62.5,tz:1,f:1700},L[11]); tl.to(BW.cam,{f:1950,duration:L[12]-L[11],ease:'none'},L[11]);
// 12  The joke: the case file comes back, APPEAL PENDING slams on
head('h12',L[12]); tl.set(S,{tag_ta:0,tag_ha:0},L[12]); tl.set(K.fx,{sepia:.55},L[12]).set(K.fx,{sepia:0},L[13]);
cam({cx:-8,cy:-6,cz:40,tx:26.7,ty:50,tz:0,f:1250},L[12]); tl.to(BW.cam,{cx:4,duration:L[13]-L[12],ease:'none'},L[12]);
tl.set(['#cr0','#cr1','#cr2','#cr3','#cr4'],{opacity:1},L[12]);
tl.fromTo('#case',{opacity:1,y:1200,rotation:-4},{opacity:1,y:0,rotation:1,duration:.28,ease:'power3.out',immediateRender:false},L[12]);
const tAppeal=wt(12,'appeal'); tl.fromTo('#stampP',{opacity:1,scale:2.6},{opacity:1,scale:1,duration:.14,ease:'power4.in',immediateRender:false},tAppeal-0.12)
  .set(BW.cam,{shake:8},tAppeal+0.02).set(BW.cam,{shake:0},tAppeal+0.22);
tl.to('#case',{y:-1300,duration:.2,ease:'power3.in'},L[13]-0.15).set('#case',{opacity:0},L[13]);
// 13  Debate: frozen collision behind two vote cards
head('h13',L[13]); play(4.0,L[13]); tl.set(S,{tag_ta:0,tag_fq:0},L[13]);
cam({cx:41,cy:56,cz:5.5,tx:33.7,ty:64.6,tz:2.8,f:1700},L[13]); tl.to(BW.cam,{f:1900,duration:END0-L[13],ease:'none'},L[13]);
tl.fromTo('#vA',{opacity:1,x:-700,rotation:-8},{opacity:1,x:0,rotation:-3,duration:.24,ease:'back.out(1.4)',immediateRender:false},wt(13,'tatum'))
  .fromTo('#vB',{opacity:1,x:700,rotation:8},{opacity:1,x:0,rotation:3,duration:.24,ease:'back.out(1.4)',immediateRender:false},wt(13,'fuqua'))
  .set('#vs',{opacity:1},wt(13,'fuqua')+0.15);
tl.set(['#vA','#vB','#vs'],{opacity:0},L[14]);
// 14  End card
head(null,L[14]); tl.set(S,{tag_ta:0,tag_fq:0},L[14]); tl.fromTo('#end',{opacity:1,scale:1.08},{opacity:1,scale:1,duration:.3,ease:'power2.out',immediateRender:false},L[14]-0.1);
tl.set({},{},DURATION);
