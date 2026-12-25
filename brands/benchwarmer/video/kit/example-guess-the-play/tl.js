// ---------------------------------------------------------------- GUESS THE PLAY: MUSIC CITY MIRACLE (Benchwarmer, no-narration guess format)
// v5, Dec 24, 2026. Kai: "The pacing of the video and hints are too fast, also match the camera angle with how the play was shown."
// PACING: each clue holds 6 s, the hand-back 1.6 s, the throw 2.4 s. CAMERA: ONE TV camera, high on the sideline (K.TV), that only
// pans and zooms like the broadcast; never a behind-the-play, chase or low corner shot.
// Facts: Jan 8, 2000, AFC Wild Card, Nashville. Bills 16-15 with 16 s left after Christie's FG. High, short kick fielded by
// FB Lorenzo Neal (#41) at the TEN 25, handed back to TE Frank Wycheck (#89), who drifted right and threw across the field
// to WR Kevin Dyson (#87): 75 yards down the left sideline, TD with 3 s left. Titans won 22-16. (ESPN, NFL.com, Nashville Scene)
// Uniforms: Titans dark blue jerseys, white helmets; Bills white jerseys, red helmets (game photos).
const K=BW;
const PLAY_NO=1;                 // series number: the next one in data/guess-the-play.json
// CLUE SPEED (Kai, Dec 24, 2026, about 2.4 s a clue: "The clues still come too fast", then "The clues still come way to fast"): 6 s a clue. WARP = [seconds on screen, seconds in the
// timeline below]; it slows only the clue section (the kick floats up in slow motion under it), so every time written below stays as is.
const WARP=[[0,0],[2.3,2.3],[8.35,4.75],[14.35,7.15],[20.35,10.3],[39.95,29.9]];
const warp=t=>{for(let i=1;i<WARP.length;i++)if(t<=WARP[i][0]){const a=WARP[i-1],b=WARP[i];return a[1]+(t-a[0])*(b[1]-a[1])/(b[0]-a[0])}return t-10.05};
const _seek=tl.seek.bind(tl);tl.seek=(t,q)=>_seek(warp(t),q);
const END0=37.95, DURATION=39.95;  // GUESS THE PLAY runs 36-42 s
$('end').src='file:///home/claude/bwassets/endcard-play-1080x1920.png'; // FOLLOW FOR THE NEXT PLAY
K.look=K.LOOKS.mystery; Object.defineProperty(K,'heroes',{get:()=>S.p<3.94?['neal','wy','dy']:['wy','dy']}); // only the players who touch the ball are filled in; the reveal switches to K.LOOKS.day
K.field.hashes='nfl'; K.pscale=1.5; K.bscale=1.7; K.heroTop=true;
const TEN={jersey:'#14294B',num:'#F4F4F4',helm:'#F4F4F4',helmStripe:'#4B92DB',pants:'#F4F4F4',sock:'#14294B',glove:'#e9e2d0'};
const BUF={jersey:'#F4F4F4',num:'#00338D',helm:'#C60C30',helmStripe:'#00338D',pants:'#F4F4F4',sock:'#00338D',glove:'#e9e2d0'};
const pl=(id,num,team,keys,extra)=>K.player(Object.assign({id,num,team,keys},extra||{}));
// ---------------------------------------------------------------- the play (p = play seconds from the kick). Titans return toward y=100.
const NEAL=pl('neal',41,TEN,[[0,26,41],[2.2,26.3,29],[3.2,26.2,25.9],[3.8,25.6,26.6],[4.2,25.2,27.6],[5,23.5,29.5],[8,20,36]]);
const WY=pl('wy',89,TEN,[[0,22,34],[3.0,27.6,22.6],[3.8,28.6,23.6],[5.6,36,25.8],[6.3,37.2,26.6],[6.9,37.6,26.9]],{fall:[6.45,7.0],fallDir:1,stiff:[5.35,6.3],stance:.35});
const DY=pl('dy',87,TEN,[[0,11,16],[3.2,9.5,21],[5.4,7.6,24.4],[6.6,7.1,25.2],[8,7.0,37,'lin'],[12,8.4,72,'lin'],[15.2,9.2,100,'lin'],[15.9,10.5,104.5]]);
// Titans blockers: five drift right with Wycheck (sell it), four set the wall on the left sideline for Dyson
[[16,46],[21,48],[31,48],[36,46],[41,44]].forEach(([x,y],i)=>pl('tr'+i,[52,55,99,92,58][i],TEN,[[0,x,y],[3.2,x+2,y-12],[5.6,x+5,y-14],[8,x+6,y-10],[11,x+6,y-6]]));
[[6,44],[11,46],[46,47],[49,42]].forEach(([x,y],i)=>pl('tl'+i,[23,36,81,26][i],TEN,[[0,x,y],[3.2,i<2?x+1:x-26,y-10],[5.6,i<2?x+3:x-34,y-12],[7.4,i<2?x+5:x-36,y-8],[10,i<2?x+7:x-35,y-2]]));
// Bills coverage (kick from their 30 = y 70): sprint down, then all bend toward Wycheck's side
const BX=[4,9,14,18,30,36,40,49];
BX.forEach((x,i)=>{const left=x<12;
  pl('b'+i,[24,31,27,40,53,57,45,38,51,29][i],BUF,[[0,x,71],[3.2,x+(26.5-x)*.25,36],[5.6,x+(36-x)*.45+ (left?-2:0),30.2+(i%3)*2.4],[6.6,left?x+6:x+(36-x)*.6,28.8+(i%3)*2.6],[8.5,left?9:x*.5+8,left?33:36],[11,left?9.5:x*.4+9+(i%3)*2,left?40:52+(i%4)*3],[15.5,left?10:x*.35+9.5+(i%3)*3,left?42:72+(i%5)*4]],
    left?{fall:[8.0,8.6],fallDir:i?1:-1}:{})});
// Christie (kicker) is the last man with a shot at Dyson and dives; two Bills trail him the whole way
pl('k2',2,BUF,[[-1.6,26.7,78],[-1.2,26.7,77.5],[0,26.7,70.5],[3,25,60],[6.6,20,58],[9.4,11.5,53.5],[9.9,9.6,54.5],[16,9.6,54.5]],{fall:[9.4,9.9],fallDir:-1});
pl('c1',35,BUF,[[0,21,71],[3.2,22,40],[5.6,21,30],[7.0,13,31],[8.2,10.5,36],[12,10,69.5,'lin'],[14.4,10.6,90,'lin'],[15.2,10.8,96]],{fall:[14.3,14.8],fallDir:1});
pl('c2',22,BUF,[[0,32,71],[3.2,30,42],[5.6,27,31],[7.2,17,32],[8.4,13.5,34.5],[12,13,65,'lin'],[15.2,14,90,'lin']]);
K.carriers=[{id:'neal',from:3.2,to:3.45},{id:'wy',from:3.8,to:5.6},{id:'dy',from:6.6,to:null}];
K.ball.keys=[[0,26.7,70,0.25],[3.2,26.4,25.9,1.4,9.5,'tumble'],[3.45,26.4,26.1,1.25],[3.8,28.7,23.7,1.25,.25],[5.6,36.2,25.8,1.5],[6.6,7.3,25.2,1.4,2.8]];
K.trail=[{p0:0,p1:3.2},{p0:5.6,p1:6.6}];
K.lines.los=null;K.lines.fd=null;
// ---------------------------------------------------------------- overlays
H('h0','NAME THIS PLAY<br><b>#'+PLAY_NO+' · EASY</b>',132); // level: EASY, MEDIUM or HARD
H('h1','CLUE 1<br><b>16 SECONDS LEFT</b>',118);
H('h2','CLUE 2<br><b>DOWN BY 1</b>',130);
H('h3','CLUE 3<br><b>JAN. 2000 PLAYOFFS</b>',112);
H('h4','HANDED<br><b>BACK</b>',130);
H('h5','EVERYONE<br><b>CHASES HIM</b>',128);
H('h6','FORWARD<br><b>OR BACKWARD?</b>',120);
H('h8','NAME IT<br><b>IN THE COMMENTS</b>',112);
H('h9','THE MUSIC CITY<br><b>MIRACLE</b>',122);
// scorebug stays grey until the reveal (team colors would give it away)
$('bug').innerHTML=`<div class="tm" style="background:#1d2733"><small>BUF</small><span class="sc" id="sB">16</span></div><div class="tm" style="background:#1d2733"><small>TEN</small><span class="sc" id="sT">15</span></div><div class="dd"><span id="dd"><b>KICKOFF</b></span></div><div class="clk" id="clk">0:16</div>`;
const lt3=document.createElement('div');lt3.id='low';lt3.style.cssText='position:absolute;left:0;right:0;top:1350px;bottom:0;opacity:0;background:linear-gradient(rgba(13,19,26,0),#0d131a 70px)';$('stage').insertBefore(lt3,$('bug')); // solid lower third: no half-hidden players around the scorebug
$('bug').style.top='1412px'; $('bug').style.right='140px'; Object.assign($('yds').style,{top:'170px',left:0,right:0,textAlign:'center',fontSize:'230px'}); // clear of the app's own title and buttons
$('case').style.height='470px'; $('case').style.top='880px';
$('caseH').textContent='THE ANSWER';
$('caseRows').innerHTML=['JAN. 8, 2000','<span>TITANS WIN 22-16</span>'].map((r,i)=>`<div class="row" id="cr${i}" style="font-size:72px;margin:22px 0">${r}</div>`).join('');
const caption=()=>{}; // no captions: the guess format runs on headlines; Edward's two lines repeat the headline / end card
// clock runs from the touch (p 3.2) to the touchdown (p 15.2): 0:16 -> 0:03
const clk=p=>{const s=Math.max(3,Math.ceil(16-Math.max(0,p-3.2)*13/12));return '0:'+String(s).padStart(2,'0')};
gsap.ticker.lagSmoothing(0);
// THE TV CAMERA: high on the right sideline, level with (ty) the ball; the left sideline is the far one, so the return runs left to right.
const TV=(tx,ty,f)=>({cx:97,cy:ty,cz:42,tx,ty,tz:0,f});
K.LOOKS.day=Object.assign({},K.LOOKS.day,{sky:['#101a26','#22303f'],crowd:'#1c2733'}); // dark stands so the answer headline reads
// ---------------------------------------------------------------- timeline (29.9 s)
// 0  COLD OPEN, peak first: the whole cross-field throw in one TV shot
head('h0',0); gsap.set(heads.h0,{opacity:1});
play(5.95,0); play(6.75,0,1.75,'none'); cam(TV(25,25.6,4000),0);
// 1.75  VHS rewind to the kickoff
head(null,1.75); tl.set(K.fx,{rewind:1},1.75).set(K.fx,{rewind:0},2.3);
play(-1.6,1.75,0.55,'power1.inOut'); cam(TV(31,49,2250),1.75,0.55,'power2.inOut');
// 2.3 THE CLUES, 2.4 s each. Camera holds for clue 1, then one slow pan with the kick.
tl.fromTo('#bug',{opacity:1,y:240},{opacity:1,y:0,duration:.25,ease:'back.out(1.6)',immediateRender:false},2.3);
head('h1',2.35); head('h2',4.75); head('h3',7.15);
play(0,2.3,1.5,'none'); play(3.2,3.8,5.75,'none'); // the kick goes up during clue 1, so the shot is never still
cam(TV(31,48,2330),2.3,2.6,'none'); tl.fromTo('#clk',{scale:1},{scale:1.22,duration:.22,yoyo:true,repeat:5,ease:'sine.inOut',transformOrigin:'50% 50%',immediateRender:false},2.9);
cam(TV(31,33,2450),4.92,4.3,'sine.inOut');
// 9.55 THE HAND-BACK: same camera, zoomed in; beat on the exchange
head('h4',10.3); play(3.85,9.55,1.0,'none'); play(3.95,10.55,0.5,'none');
cam(TV(27.5,26.5,3800),9.3,0.7,'power2.inOut'); tl.set('#dd',{innerHTML:'<b>RETURN</b>'},9.55);
K.marks.push({type:'ring',follow:'wy',z:1.4,r:130,on:(p,T,t=warp(T))=>t>10.35&&t<11.0?Math.min(1,(t-10.35)/.2):0});
tl.set(K,{pscale:2.0,bscale:2.1},1.95).to(K,{pscale:1.5,bscale:1.7,duration:1.6,ease:'sine.inOut'},8.0); // bigger players while the shot is wide
// 11.05 THE DRIFT: pan with #89 while the Bills pile in
head('h5',11.9); play(5.5,11.05,2.3,'none'); cam(TV(28.5,27,3400),11.05,2.2,'sine.inOut');
// 13.35 THE THROW across the field, slow; blue line at the throw spot; ring on the catch
head('h6',13.35); play(5.6,13.35,0.4,'none'); play(6.6,13.75,2.0,'none'); cam(TV(26,26,3800),13.2,0.6,'power2.inOut');
tl.set(K.lines,{los:25.8},13.35).set(K.lines,{los:null},16.1);
K.marks.push({type:'ring',x:7.3,y:25.2,z:1,r:120,on:(p,T,t=warp(T))=>t>15.6&&t<16.1?Math.min(1,(t-15.6)/.2):0});
// 15.75 THE RUN down the far sideline: the TV camera pans with him, yard counter, TOUCHDOWN at 20.9
const R0=16.0, TD=20.9;
play(6.75,15.75,0.25,'none'); head(null,16.1); play(15.2,R0,TD-R0,'none'); play(15.9,TD,0.7,'power2.out');
const TC={u:0}; tl.to(TC,{u:1,duration:.9,ease:'sine.inOut'},R0).to({},{duration:21.7-R0,onUpdate:function(){const [x,y]=DY.f(S.p),u=TC.u;Object.assign(BW.cam,TV(26+(13-26)*u,26*(1-u)+(y+1.5)*u,3800+(5000-3800)*u))}},R0);
tl.set('#yds',{opacity:1},R0+.3).to('#yds',{duration:TD-R0-.2,ease:'none',onUpdate:function(){const y=Math.max(0,Math.min(75,Math.round(DY.f(S.p)[1]-25)));$('yds').innerHTML=y+'<small> YDS</small>'}},R0+.3).set('#yds',{opacity:0},TD+.1);
tl.to({},{duration:TD-2.3,onUpdate:function(){$('clk').textContent=clk(S.p)}},2.3);
tl.set('#stamp',{top:1000},TD-.1); stamp('TOUCHDOWN',TD,21.7); tl.set('#stamp',{top:860,left:-540},21.72); tl.set('#clk',{textContent:'0:03'},TD+.05);
tl.set(K.fx,{flash:.4},TD).to(K.fx,{flash:0,duration:.25},TD+.02).set(BW.cam,{shake:7},TD).set(BW.cam,{shake:0},TD+.25);
tl.set('#sT',{textContent:21},TD).fromTo('#sT',{scale:1.8},{scale:1,duration:.25,ease:'back.out(2)',immediateRender:false},TD).set('#dd',{innerHTML:'<b>TOUCHDOWN</b>'},TD);
// 21.7 COUNTDOWN, 1 s a number, over a slow replay of the throw from the same camera
head('h8',21.7); play(5.4,21.7); play(6.7,21.7,2.9,'none'); cam(TV(25,25.6,4000),21.7);
['3','2','1'].forEach((n,i)=>tl.set('#stamp span',{textContent:n},21.75+i).fromTo('#stamp',{opacity:1,scale:1.2},{opacity:1,scale:1,duration:.14,ease:'power3.out',immediateRender:false},21.75+i).set('#stamp',{opacity:0},22.35+i));
tl.set('#dd',{innerHTML:'<b>REPLAY</b>'},21.7).set('#sT',{textContent:15},21.7).set('#clk',{textContent:'0:14'},21.7);
tl.set('#low',{opacity:1},2.3).set('#low',{opacity:0},24.7);
tl.set('#bug',{opacity:0},24.7);
// 24.7 REVEAL: flash, full team colors, the answer card (3.2 s)
head('h9',24.7); tl.to({},{duration:.01,onStart:()=>{K.look=K.LOOKS.day},onReverseComplete:()=>{K.look=K.LOOKS.mystery}},24.7); tl.set(K.fx,{flash:.8},24.7).to(K.fx,{flash:0,duration:.35},24.72);
play(9.0,24.7); play(11.2,24.7,3.2,'none'); tl.to({},{duration:3.2,onUpdate:function(){const [x,y]=DY.f(S.p);Object.assign(BW.cam,TV(28,y+2,3500))}},24.7);
tl.fromTo('#case',{opacity:1,y:900,rotation:4},{opacity:1,y:60,rotation:-1.5,duration:.3,ease:'power3.out',immediateRender:false},25.0);
[0,1].forEach(i=>tl.set('#cr'+i,{opacity:1},25.35+i*0.35));
// 27.9 End card + "Follow for the next play."
head(null,27.95); tl.set('#case',{opacity:0},28.05); tl.fromTo('#end',{opacity:1,scale:1.08},{opacity:1,scale:1,duration:.3,ease:'power2.out',immediateRender:false},27.9);
tl.set({},{},DURATION);
