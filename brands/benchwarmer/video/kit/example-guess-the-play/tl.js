// ---------------------------------------------------------------- GUESS THE PLAY: MUSIC CITY MIRACLE (Benchwarmer, no-narration guess format)
// Facts: Jan 8, 2000, AFC Wild Card, Nashville. Bills 16-15 with 16 s left after Christie's FG. High, short kick fielded by
// FB Lorenzo Neal (#41) at the TEN 25, handed back to TE Frank Wycheck (#89), who drifted right and threw across the field
// to WR Kevin Dyson (#87): 75 yards down the left sideline, TD with 3 s left. Titans won 22-16. (ESPN, NFL.com, Nashville Scene)
const K=BW;
const END0=27.95, DURATION=29.6;
K.look=K.LOOKS.day; K.field.hashes='nfl';
const TEN={jersey:'#F4F4F4',num:'#0C2340',helm:'#0C2340',helmStripe:'#4B92DB',pants:'#4B92DB',sock:'#0C2340',glove:'#e9e2d0'};
const BUF={jersey:'#00338D',num:'#F4F4F4',helm:'#F4F4F4',helmStripe:'#C60C30',pants:'#F4F4F4',sock:'#00338D',glove:'#e9e2d0'};
const pl=(id,num,team,keys,extra)=>K.player(Object.assign({id,num,team,keys},extra||{}));
// ---------------------------------------------------------------- the play (p = play seconds from the kick). Titans return toward y=100.
const NEAL=pl('neal',41,TEN,[[0,26,41],[2.2,26.3,29],[3.2,26.2,25.9],[3.8,25.8,25.1],[5,23.5,28.5],[8,20,36]]);
const WY=pl('wy',89,TEN,[[0,22,34],[3.0,24.2,23.6],[3.8,25.4,24.2],[5.6,36,25.8],[6.3,37.2,26.6],[6.9,37.6,26.9]],{fall:[6.3,6.9],fallDir:1});
const DY=pl('dy',87,TEN,[[0,11,16],[3.2,9.5,21],[5.4,7.6,24.4],[6.6,7.1,25.2],[8,7.0,37,'lin'],[12,8.4,72,'lin'],[15.2,9.2,100,'lin'],[15.9,10.5,104.5]]);
// Titans blockers: five drift right with Wycheck (sell it), four set the wall on the left sideline for Dyson
[[16,46],[21,48],[31,48],[36,46],[41,44]].forEach(([x,y],i)=>pl('tr'+i,[52,55,99,92,58][i],TEN,[[0,x,y],[3.2,x+2,y-12],[5.6,x+5,y-14],[8,x+6,y-10],[11,x+6,y-6]]));
[[6,44],[11,46],[46,47],[49,42]].forEach(([x,y],i)=>pl('tl'+i,[23,36,81,26][i],TEN,[[0,x,y],[3.2,i<2?x+1:x-26,y-10],[5.6,i<2?x+3:x-34,y-12],[7.4,i<2?x+5:x-36,y-8],[10,i<2?x+7:x-35,y-2]]));
// Bills coverage (kick from their 30 = y 70): sprint down, then all bend toward Wycheck's side
const BX=[4,9,14,19,23,30,34,39,44,49];
BX.forEach((x,i)=>{const left=x<12;
  pl('b'+i,[24,31,27,40,53,57,45,38,51,29][i],BUF,[[0,x,71],[3.2,x+(26.5-x)*.25,36],[5.6,x+(36-x)*.45+ (left?-2:0),29],[6.6,left?x+6:x+(36-x)*.6,27.5],[8.5,left?9:x*.5+8,left?33:36],[11,left?9.5:x*.4+9+(i%3)*2,left?40:52+(i%4)*3],[15.5,left?10:x*.35+9.5+(i%3)*3,left?42:72+(i%5)*4]],
    left?{fall:[8.0,8.6],fallDir:i?1:-1}:{})});
pl('k2',2,BUF,[[-0.5,26.7,76],[0,26.7,70.5],[3,25,58],[6.6,20,48],[11,14,70],[15.5,12,90]]);
K.carriers=[{id:'neal',from:3.2,to:3.8},{id:'wy',from:3.8,to:5.6},{id:'dy',from:6.6,to:null}];
K.ball.keys=[[0,26.7,70,0.25],[3.2,26.4,25.9,1.4,17,'tumble'],[5.6,36.2,25.8,1.5],[6.6,7.3,25.2,1.4,2.8]];
K.trail=[{p0:0,p1:3.2},{p0:5.6,p1:6.6}];
K.lines.los=null;K.lines.fd=null;
// ---------------------------------------------------------------- overlays
H('h0','NAME<br><b>THIS PLAY</b>',150);
H('h1','CLUE 1<br><b>16 SECONDS LEFT</b>',118);
H('h2','CLUE 2<br><b>DOWN BY 1</b>',130);
H('h3','CLUE 3<br><b>PLAYOFFS</b>',130);
H('h4','#41 HANDS<br><b>IT BACK</b>',130);
H('h5','EVERYONE<br><b>CHASES #89</b>',128);
H('h6','FORWARD<br><b>OR BACKWARD?</b>',120);
H('h7','75<br><b>YARDS</b>',150);
H('h8','NAME IT<br><b>IN THE COMMENTS</b>',112);
H('h9','THE MUSIC CITY<br><b>MIRACLE</b>',122);
H('h10','DID YOU<br><b>GET IT?</b>',150);
$('bug').innerHTML=`<div class="tm" style="background:#00338D;color:#F4F4F4"><small>BUF</small><span class="sc" id="sB">16</span></div><div class="tm" style="background:#0C2340;color:#4B92DB"><small>TEN</small><span class="sc" id="sT">15</span></div><div class="dd"><span id="dd"><b>KICKOFF</b></span></div><div class="clk" id="clk">0:16</div>`;
$('caseH').textContent='THE ANSWER';
$('caseRows').innerHTML=['DATE: <span>JAN. 8, 2000</span>','GAME: <span>AFC WILD CARD</span>','BILLS vs TITANS','RETURN: <span>75 YARDS</span>','FINAL: <span>TITANS 22-16</span>'].map((r,i)=>`<div class="row" id="cr${i}">${r}</div>`).join('');
const caption=()=>{}; // no captions: the guess format runs on headlines; Edward's two lines repeat the headline / end card
// clock runs from the touch (p 3.2) to the touchdown (p 15.2): 0:16 -> 0:03
const clk=p=>{const s=Math.max(3,Math.ceil(16-Math.max(0,p-3.2)*13/12));return '0:'+String(s).padStart(2,'0')};
gsap.ticker.lagSmoothing(0);
// ---------------------------------------------------------------- timeline
// 0  COLD OPEN, peak first: the cross-field throw already in the air, low cam behind #89
head('h0',0); gsap.set(heads.h0,{opacity:1});
play(5.75,0); play(6.45,0,2.0,'none');
cam({cx:40,cy:13,cz:12,tx:21,ty:26,tz:0,f:1550},0); tl.to(BW.cam,{cx:30,tx:10,ty:26.5,duration:2.0,ease:'sine.inOut'},0);
// 2  VHS rewind to the kickoff
head(null,2.0); tl.set(K.fx,{rewind:1},2.0).set(K.fx,{rewind:0},2.75);
play(-0.5,2.0,0.75,'power1.inOut');
cam({cx:-2,cy:0,cz:30,tx:26.7,ty:48,tz:0,f:1450},2.0,0.75,'power2.inOut');
// 2.75 CLUES over a slow high orbit, scorebug in
tl.to(BW.cam,{cx:6,cy:-12,duration:3.45,ease:'none'},2.75);
tl.fromTo('#bug',{opacity:1,y:200},{opacity:1,y:0,duration:.25,ease:'back.out(1.6)',immediateRender:false},2.75);
head('h1',2.75); head('h2',3.9); head('h3',5.05);
tl.fromTo('#clk',{scale:1.5},{scale:1,duration:.2,ease:'back.out(2)',immediateRender:false},2.85);
// 6.2 THE KICK: all-22 behind the return team, ball hangs and falls toward the lens
head(null,6.2); play(-0.5,6.2); play(0,6.2,0.35,'none'); play(3.2,6.55,2.85,'none');
cam({cx:26.7,cy:-4,cz:24,tx:26.7,ty:46,tz:0,f:1350},6.2); tl.to(BW.cam,{cy:8,cz:13,ty:28,tz:1,f:1450,duration:3.2,ease:'sine.inOut'},6.2);
// 9.4 HANDOFF: low sideline cam, real time
head('h4',9.4); play(3.8,9.4,0.6,'none');
cam({cx:41,cy:19,cz:4.5,tx:25.5,ty:25,tz:1.2,f:1600},9.4);
// 10.0 THE DRIFT: track #89 to the right, Bills pile in
head('h5',10.0); play(5.6,10.0,1.8,'none');
cam({cx:42,cy:12,cz:10,tx:27,ty:27,tz:0.5,f:1350},10.0); tl.to(BW.cam,{cx:48,tx:35,ty:27.5,duration:1.8,ease:'sine.inOut'},10.0);
// 11.8 THE THROW: sideline-high cam looking across the field, slow-mo; blue line at the throw spot; freeze on the catch
head('h6',11.8); play(6.6,11.8,1.7,'sine.inOut');
cam({cx:47,cy:19,cz:9,tx:28,ty:26,tz:0.5,f:1450},11.8); tl.to(BW.cam,{cx:40,cy:17,tx:9,ty:25.6,tz:0.8,f:1650,duration:1.7,ease:'sine.inOut'},11.8);
tl.set(K.lines,{los:25.8},11.8).set(K.lines,{los:null},14.0);
K.marks.push({type:'ring',x:7.1,y:25.2,z:1,r:120,on:(p,t)=>t>13.5&&t<14.0?Math.min(1,(t-13.5)/.2):0});
// 14.0 THE RUN: chase cam down the left sideline, yard counter, TOUCHDOWN
head('h7',14.0); head(null,14.9); play(15.2,14.0,5.0,'none'); play(15.9,19.0,1.0,'power2.out');
tl.set(BW.cam,{f:1600},14.0);
tl.to({},{duration:6.2,onUpdate:function(){const [x,y]=DY.f(S.p);Object.assign(BW.cam,{cx:x+11,cy:y-13,cz:9,tx:x+2,ty:y+6,tz:0.5})}},14.0);
tl.set('#yds',{opacity:1},14.0).to('#yds',{duration:5.2,ease:'none',onUpdate:function(){const y=Math.max(0,Math.min(75,Math.round(DY.f(S.p)[1]-25)));$('yds').innerHTML=y+'<small> YDS</small>'}},14.0).set('#yds',{opacity:0},19.4);
tl.to({},{duration:13.4,onUpdate:function(){$('clk').textContent=clk(S.p)}},6.2);
stamp('TOUCHDOWN',19.0,20.2); tl.set('#clk',{textContent:'0:03'},19.65);
tl.set(K.fx,{flash:.55},19.0).to(K.fx,{flash:0,duration:.25},19.02).set(BW.cam,{shake:9},19.0).set(BW.cam,{shake:0},19.25);
tl.set('#sT',{textContent:21},19.0).fromTo('#sT',{scale:1.8},{scale:1,duration:.25,ease:'back.out(2)',immediateRender:false},19.0).set('#dd',{innerHTML:'<b>TITANS LEAD</b>'},19.0);
// 20.2 COUNTDOWN: high cam over the end zone, 3-2-1
head('h8',20.2); cam({cx:30,cy:70,cz:30,tx:12,ty:100,tz:0,f:1300},20.2); tl.to(BW.cam,{cx:36,cy:74,duration:3.0,ease:'none'},20.2);
['3','2','1'].forEach((n,i)=>stamp(n,20.45+i*0.9,20.45+i*0.9+0.75));
tl.set('#bug',{opacity:0},23.2);
// 23.2 REVEAL: flash, the answer card over a sepia freeze of the throw
head('h9',23.2); tl.set(K.fx,{flash:.8},23.2).to(K.fx,{flash:0,duration:.35},23.22);
play(6.0,23.2); cam({cx:66,cy:25.5,cz:24,tx:22,ty:25.5,tz:0,f:1150},23.2); tl.to(BW.cam,{f:1250,duration:3.4,ease:'none'},23.2);
tl.set(K.fx,{sepia:.45},23.2).set(K.fx,{sepia:0},26.6);
tl.fromTo('#case',{opacity:1,y:900,rotation:4},{opacity:1,y:60,rotation:-1.5,duration:.3,ease:'power3.out',immediateRender:false},23.35);
[0,1,2,3,4].forEach(i=>tl.set('#cr'+i,{opacity:1},23.7+i*0.45));
tl.to('#case',{y:-1300,rotation:-6,duration:.22,ease:'power3.in'},26.4).set('#case',{opacity:0},26.6);
// 26.6 one-word debate line over the touchdown replay
head('h10',26.6); play(14.2,26.6); play(15.9,26.6,1.35,'power1.out');
cam({cx:22,cy:96,cz:6,tx:9,ty:100,tz:1.2,f:1500},26.6); tl.to(BW.cam,{f:1700,duration:1.35,ease:'none'},26.6);
// 27.95 End card + "Follow for more."
head(null,27.95); tl.fromTo('#end',{opacity:1,scale:1.08},{opacity:1,scale:1,duration:.3,ease:'power2.out',immediateRender:false},27.85);
tl.set({},{},DURATION);
