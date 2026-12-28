/* Scene file for "First-and-10: Run It or Throw It?" (stat video, split-field look). Times from lines.json / Whisper word times. */
const DUR=33.7;
const SK=['#7a4e35','#5b3826','#9c6b4a','#c79270','#6a4430'];
const GEN={j:'#0F7C74',p:'#EDE7DA',h:'#0B3B37',s:'#0B3B37',st:'#EDE7DA',nc:'#fff'};
const LAC={j:'#0080C6',p:'#F3F1EC',h:'#F3F1EC',s:'#0080C6',st:'#FFC20E',nc:'#FFC20E',t:'#FFC20E'};
const DEF={j:'#E9E5DC',p:'#3A4048',h:'#2A2F36',s:'#E9E5DC',st:'#8d959c',nc:'#2A2F36'};
const SUB0={...SUB},SUBG={j:'#687684',p:'#E9E5DC',h:'#F6F4EE',s:'#687684',st:'#FF762E',nc:'#fff',t:'#687684'};
const wob=(i,t,a=.07)=>Math.sin(t*9+i*2.1)*a;
const pop=(t,a,d=.32)=>t<a?0:back((t-a)/d);
const strip=o=>o;
/* PASS PLAY. p = seconds after the snap. Returns players; a.ball = ball in flight {X,Y,Z} */
function pass(p,T,o={}){const a=[],set=p<=0,bk=key(p,[[.1,0],[.7,-.85],[2.8,-1.2]]);
 for(let i=0;i<5;i++){const X=(i-2)*1.12,w=p>.1?wob(i,p):0;a.push({...T,X:X+w,Y:bk-.05,skin:SK[i],n:null,low:set?.85:.45,arms:set?'down':'block',lean:-.05})}
 [-2.5,-.85,.85,2.5].forEach((X,i)=>{const w=p>.1?wob(i+7,p):0,up=p>1.05&&p<1.9&&(i==1||i==2);a.push({...DEF,front:1,X:X+w,Y:bk+.92,skin:SK[(i+2)%5],n:null,low:set?.85:.4,arms:set?'down':up?'up':'block',lean:.04})});
 [-3.3,-.2,3].forEach((X,i)=>{const k=key(p,[[.2,0],[1.6,1]]);a.push({...DEF,front:1,X:lerp(X,X*1.2+(i==2?.6:0),k),Y:lerp(4.6,8.2+i*.3,k),skin:SK[(i*2+1)%5],n:null,run:k>0&&k<1?p*1.7+i:null,low:.2,arms:'down'})});
 const wx=key(p,[[0,2.4],[1.2,2.3],[1.9,1.6],[2.9,1.3]]),wy=key(p,[[0,0],[1.2,6.2],[1.9,8.6],[2.9,11.4]]),caught=p>=1.9;
 a.push({...DEF,front:1,X:wx+key(p,[[0,.6],[1.9,1.1]]),Y:wy+key(p,[[0,6.5],[1.2,1.2],[1.9,.9],[2.9,-.6]]),skin:SK[0],n:null,run:p>0?p*1.8:null,low:.15,arms:'down'});
 a.push({...T,X:wx,Y:wy,skin:SK[1],n:null,run:p>0&&p<2.9?p*1.9:null,low:.1,arms:caught?'carry':p>1.7?'up':'down',ball:caught?'r':null,lean:caught?.06:0});
 const qy=key(p,[[0,-.95],[.95,-4.9],[1.3,-5.1]]),thr=p>1.05,arms=p<.1?'down':!thr?'carry':p<1.35?['down','up']:'down';
 a.push({...T,X:-.45,Y:qy,skin:SK[3],n:null,low:set?.35:.1,run:p>0&&p<.95?p*1.6:null,arms,ball:p>.12&&!thr?'r':null,lean:p>0&&p<.95?-.08:p<1.35&&thr?.12:0});
 if(thr&&!caught){const k=cl((p-1.1)/.8);a.ball={X:lerp(-.15,wx,k),Y:lerp(-5,wy,k),Z:lerp(2.3,1.7,k)+(o.arc??3.2)*Math.sin(Math.PI*k),r:p*14}}
 return a}
function flyBall(v,b){if(!b)return;const q=v.p(b.X,b.Y,b.Z),s=v.p(b.X,b.Y);g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(s[0],s[1],s[2]*.2,s[2]*.06,0,0,7);g.fill();ball(q[0],q[1],q[2]*.2,b.r)}
/* RUN PLAY = the kit's handoff from play(): copy of the One Yard to Go handoff, gaining about 4 yards */
function run(p,T,o={}){const a=[],set=p<=0,push=o.stuff?key(p,[[.2,0],[1.2,-.4],[2.4,-.6]]):key(p,[[.2,0],[1.5,.7],[2.6,1.4]]);
 for(let i=0;i<5;i++){const X=(i-2)*1.12,w=p>.1?wob(i,p):0;a.push({...T,X:X+w,Y:push*(1-Math.abs(i-2)*.12)-.05,skin:SK[i],n:null,low:set?.85:.42,arms:set?'down':'block',lean:w*.6})}
 [-2.5,-.85,.85,2.5].forEach((X,i)=>{const w=p>.1?wob(i+7,p):0;a.push({...DEF,front:1,X:X+w,Y:.95+push,skin:SK[(i+2)%5],n:null,low:set?.85:.35,arms:set?'down':'block',lean:-w*.5})});
 const ry=o.stuff?key(p,[[.15,-6.3],[1.0,-3.3],[1.6,-.9],[2.4,-1.1]]):key(p,[[.15,-6.3],[1.0,-3.3],[1.8,1.2],[2.7,4.2]]),rx=key(p,[[1,.15],[1.8,.9],[2.7,1.3]]),has=p>1.0;
 [-3.3,-.2,3].forEach((X,i)=>{const f=key(p,[[.35,0],[1.7,1]]);a.push({...DEF,front:1,X:lerp(X,rx+(i-1)*.9,f),Y:lerp(4.6,(o.stuff?.4:ry+1.3)+Math.abs(i-1)*.4,f),skin:SK[(i*2+1)%5],n:null,run:f>0&&f<1?p*1.7+i*.3:null,low:.2,arms:f>.8?'block':'down'})});
 const qy=key(p,[[0,-.95],[.95,-3.1],[1.5,-3.7],[2.4,-4]]),qx=key(p,[[0,0],[.95,-.45],[1.7,-1.75],[2.4,-2.1]]);
 a.push({...T,X:qx,Y:qy,skin:SK[3],n:null,low:set?.35:.08,run:p>0&&p<1.6?p*1.6:null,arms:p<.15||has?'down':['down','carry'],ball:!has&&p>.12?'r':null});
 a.push({...T,X:rx,Y:ry,skin:SK[1],n:null,low:set?.3:.1,run:p>.15&&p<2.7?p*1.9:null,arms:has?'carry':'down',ball:has?'r':null,lean:o.tackle?key(p,[[2.55,.05],[2.85,1.25]]):.05,low:o.tackle&&p>2.6?.3:(set?.3:.1)});
 if(o.tackle&&p>2.6)a.tk={X:rx,Y:ry};
 return a}
const CAM=(k)=>({x:0,y:lerp(-17,-14.2,k),h:lerp(5.2,4.7,k),f:lerp(1760,1800,k),hor:600});
const PCAM=(k)=>({x:lerp(.5,.9,k),y:lerp(-16,-15,k),h:lerp(5.6,5.3,k),f:1550,hor:560});
const RCAM=(k)=>({x:lerp(.2,.6,k),y:lerp(-11.5,-10.8,k),h:4.2,f:1650,hor:600});
function stars(v,X,Y,t){const q=v.p(X,Y,1.7);for(let i=0;i<3;i++){const a=t*6+i*2.1,x=q[0]+Math.cos(a)*q[2]*.6,y=q[1]+Math.sin(a)*q[2]*.16;g.fillStyle='#FFD23F';g.beginPath();for(let k=0;k<10;k++){const r=k%2?7:17,b=k*Math.PI/5-1.57;g.lineTo(x+Math.cos(b)*r,y+Math.sin(b)*r)}g.fill()}}
function halves(t,cl_,cr_,fnL,fnR,d){const a=View([0,d],cl_),b=View([d,W],cr_);clipView(a,()=>fnL(a,d));clipView(b,()=>fnR(b,d));divider(d);return d}
const PN=[-2.7,-1.1];
const CAPS=[{t:0,end:2.68,text:'Teams run *more than they pass.*'},{t:2.68,end:3.94,text:'They *shouldn\'t.*'},
 {t:3.94,end:5.08,text:'In a close game,'},{t:5.08,end:7.42,text:'a run gets you *4.5 yards.*'},
 {t:7.42,end:9.68,text:'Throw it, and you get *7.2.*'},{t:9.68,end:11.54,text:'*Sacks and incompletions* included.'},
 {t:11.54,end:14.86,text:'A run slams into a *wall of big guys* at the line.'},{t:14.86,end:16.8,text:'A pass just flies *over the wall.*'},
 {t:16.8,end:19.66,text:'So passes move the chains *30 percent* of the time.'},{t:19.66,end:20.96,text:'Runs? *Eleven.*'},
 {t:20.96,end:24.1,text:'In this spot, nobody runs more than *the Chargers.*'},{t:24.1,end:25.52,text:'*68 percent* of the time.'},
 {t:25.52,end:28.1,text:"Like taking *the stairs* when the elevator's right there."},{t:28.1,end:31.35,text:'Think the run sets up *play-action?* Make your case.'},{t:31.35,end:32.8,text:'Send this to a *Chargers fan.*'}];
const WCAM=k=>({x:0,y:lerp(-11,-10.4,k),h:6,f:1500,hor:470});
function brick(v,Y,x0,x1,hgt,k){if(k<=0)return;const b=v.p(0,Y,0),s=b[2],top=hgt*ease(k);const X=x=>b[0]+x*s,Z=z=>b[1]-z*s;
 g.fillStyle='rgba(0,0,0,.3)';g.fillRect(X(x0),Z(0)-2,(x1-x0)*s,.25*s);g.fillStyle='#b5523b';g.fillRect(X(x0),Z(top),(x1-x0)*s,top*s);
 g.strokeStyle='#e9d8c4';g.lineWidth=Math.max(2,s*.05);const rh=.34;for(let r=0;r*rh<top;r++){const z=r*rh;g.beginPath();g.moveTo(X(x0),Z(z));g.lineTo(X(x1),Z(z));g.stroke();for(let x=x0+(r%2?.45:0);x<x1;x+=.9){g.beginPath();g.moveTo(X(x),Z(z));g.lineTo(X(x),Z(Math.min(top,z+rh)));g.stroke()}}
 g.fillStyle='#8f3d2b';g.fillRect(X(x0),Z(top),(x1-x0)*s,.12*s)}

/* A 0-3.94: both plays at once, pushed in */
function sceneA(t){const p=.3+t*.7;halves(t,RCAM(t*.15),PCAM(.1+t*.1),(v,d)=>{field(v,{gain:10,t});squad(v,run(p,GEN));if(t>1.6)tag(d/2+20,712,'RUN',{s:48,k:pop(t,1.6)})},
 (v,d)=>{field(v,{gain:10,t});const L_=pass(p,GEN);squad(v,L_);flyBall(v,L_.ball);if(t>1.75)tag((d+W)/2,712,'PASS',{s:48,k:pop(t,1.75)})},540);bench(t,['watch','watch'],0)}
/* B 3.94-7.42: the run, tackled at 4.5 */
function sceneB(t){const p=(t-3.95)*1.25,d=key(t,[[3.94,540],[4.4,720]]);halves(t,RCAM(.6+ease((t-3.94)/3.4)*.4),PCAM(0),(v,dd)=>{field(v,{gain:10,t});turf(v,'4.5',.3,PN[0],PN[1],2.6,WHT,seg(t,5.9,.3));const L_=run(p,GEN,{tackle:1});squad(v,L_);if(L_.tk&&t<7.0)stars(v,L_.tk.X,L_.tk.Y,t);if(t>6.15)tag(dd/2+20,712,'STOPPED',{s:44,bg:RED,k:pop(t,6.15)})},
 v=>{field(v,{gain:10,t});squad(v,pass(0,GEN));dim(v)},d);bench(t,t<6.1?['watch','watch']:['watch','head'],-1)}
/* C 7.42-11.54: the pass, caught past 7.2 */
function sceneC(t){const p=(t-7.44)*1.1,d=key(t,[[7.42,720],[7.85,380]]);halves(t,RCAM(1),PCAM(ease((t-7.42)/4)),(v,dd)=>{field(v,{gain:10,t});turf(v,'4.5',.3,PN[0],PN[1],2.6,WHT,1-seg(t,7.42,.3));squad(v,run(3.2,GEN,{tackle:1}));dim(v)},
 (v,dd)=>{field(v,{gain:10,t});turf(v,'7.2',1.9,-4.2,-2.4,2.8,OR,seg(t,8.3,.3));const L_=pass(Math.min(p,2.9),GEN);squad(v,L_);flyBall(v,L_.ball);
  if(t>9.2&&t<9.72)tag((dd+W)/2,712,'CAUGHT',{s:44,bg:GRN,c:INK,k:pop(t,9.2)});if(t>9.72&&t<10.26)tag((dd+W)/2,712,'SACKS',{s:42,bg:RED,k:pop(t,9.72)});if(t>10.26)tag((dd+W)/2,712,'INCOMPLETIONS',{s:34,bg:RED,k:pop(t,10.26)})},d);
 bench(t,t<9.2?['watch','watch']:['laugh','watch'],1)}
/* D 11.54-16.8: the wall of big guys. Runner slams into it (tight cut on impact), then the ball sails over */
function sceneD(t){const u=t-11.54,tight=t>=13.12&&t<14.86,cam=tight?{x:.2,y:-7.4,h:4.2,f:1500,hor:470}:WCAM(ease(u/5));const v=View([0,W],cam);clipView(v,()=>{field(v,{gain:10,t});
 const wk=seg(t,11.7,.5),big=[-3.6,-2.2,-.75,.75,2.2,3.6].map((X,i)=>({...DEF,front:1,X,Y:1.55,skin:SK[(i+1)%5],n:null,low:.25,arms:'block',lean:Math.sin(t*3+i)*.03}));
 const far=[];if(t>=14.86){const p=(t-14.9),wx=key(p,[[0,3.2],[1.4,2.4],[2.0,2.1]]),wy=key(p,[[0,7.5],[1.4,9.2],[2.0,10.6]]),got=p>1.4;far.push({...DEF,front:1,X:2.9,Y:wy+.9,skin:SK[0],n:null,low:.15,run:p*1.6},{...GEN,X:wx,Y:wy,skin:SK[1],n:null,low:.1,run:p*1.8,arms:got?'carry':p>1.1?'up':'down',ball:got?'r':null})}
 squad(v,far);squad(v,big);brick(v,1.15,-4.5,4.5,1.55,wk);if(t>12.5&&t<13.12)tag(540,820,'WALL OF BIG GUYS',{s:44,bg:INK,k:pop(t,12.5)});
 if(t<14.86){const p=t-12.0,ry=key(p,[[0,-1.9],[1.1,.55],[1.35,.15],[1.9,-.25],[3.4,-.35]]),down=p>1.2;
  squad(v,[{...GEN,X:.2,Y:ry,skin:SK[1],n:null,run:p>0&&p<1.1?p*2:null,low:down?.3:.1,arms:'carry',ball:'r',lean:down?key(p,[[1.2,0],[1.5,-.35],[1.9,-.25]]):.08}]);
  if(p>1.08){stars(v,.2,.7,t);if(tight)tag(540,1330,'BOUNCED',{s:50,bg:RED,k:pop(t,13.2)})}}
 else{const p=(t-14.9),qY=-1.7,k=cl((p-.2)/1.2),wx=key(p,[[0,3.2],[1.4,2.4],[2.0,2.1]]),wy=key(p,[[0,7.5],[1.4,9.2],[2.0,10.6]]),got=p>1.4;
  squad(v,[{...GEN,X:0,Y:qY,skin:SK[3],n:null,low:.1,arms:p<.2?'carry':p<.55?['down','up']:'down',ball:p<.2?'r':null,lean:p<.55?.1:0}]);
  if(p>.2&&!got)flyBall(v,{X:lerp(0,wx,k),Y:lerp(qY,wy,k),Z:lerp(2.3,1.7,k)+5.2*Math.sin(Math.PI*k),r:t*14});
  if(t>15.6)tag(540,760,'OVER THE WALL',{s:46,bg:'#FFD23F',c:INK,k:pop(t,15.6)})}});
 bench(t,t<13.12?['watch','watch']:t<14.86?['head','no']:t<16.0?['watch','watch']:['laugh','laugh'],0)}
/* E 16.8-20.96: 100 plays as a 10x10 grid of big dots; orange = moved the chains */
const GRID=[];for(let r=0;r<10;r++)for(let c=0;c<10;c++)GRID.push({X:(c-4.5)*.6,Y:12-r,r});
function sceneE(t){const u=t-16.8,c={x:0,y:-12,h:lerp(8,9,ease(u/.8)),f:1300,hor:470};
 const f=(w,n,side,at)=>(v,d)=>{field(v,{t});const cx=side?(d+W)/2-5:d/2-5,st=40;g.fillStyle='rgba(11,16,22,.55)';rr(cx-st*5-14,790,st*10+28,st*10+28,18);g.fill();for(let i=0;i<100;i++){const r=Math.floor(i/10),c=i%10,k=cl((u-.15-r*.05)/.25);if(k<=0)continue;const on=i<w&&t>at;g.fillStyle=on?OR:'#9aa4ad';g.beginPath();g.arc(cx+(c-4.5)*st,804+(r+.5)*st,16*back(k),0,7);g.fill();if(on){g.strokeStyle='#fff';g.lineWidth=3;g.stroke()}}
  turf(v,n+'%',0,.5,2.3,2.6,side?OR:'#FFD23F',seg(t,at,.3));if(u>.4)tag(side?(d+W)/2-10:d/2+30,640,side?'PASSES':'RUNS',{s:40,k:pop(u,.4+side*.12)});if(u>.5)tag(side?(d+W)/2-10:d/2+30,720,'OUT OF 100',{s:26,bg:'rgba(11,16,22,.75)',k:pop(u,.5)})};
 halves(t,c,c,f(11,11,0,19.75),f(30,30,1,17.9),540);bench(t,t<19.75?['watch','watch']:['no','no'])}
/* F 20.96-25.52: the Chargers. Run, run, run */
function sceneF(t){const a=t<23.0,p=a?(t-21.1)*1.1:(t-23.0)*1.15,d=a?key(t,[[20.96,540],[21.4,760]]):760;
 halves(t,a?RCAM(ease((t-20.96)/2)*.6):{x:-.2,y:-12.2,h:4.6,f:1700,hor:600},PCAM(.3),(v,dd)=>{field(v,{gain:10,t});turf(v,'68%',.3,PN[0],PN[1],2.8,'#FFC20E',seg(t,24.1,.3));squad(v,run(p,LAC,{stuff:!a}));if(t>21.5)tag(dd/2+20,712,a?'CHARGERS RUN IT':'AND AGAIN',{s:40,bg:'#0080C6',bd:'#FFC20E',k:pop(t,a?21.5:23.05)})},
 v=>{field(v,{gain:10,t});squad(v,pass(0,LAC));dim(v)},d);bench(t,t<23.0?['watch','no']:t<24.1?['head','watch']:['no','watch'],-1)}
/* G 25.52-28.1: the stairs next to an open elevator */
function sceneG(t){const u=t-25.52,v=View([0,W],{x:.3*ease(u/2.4),y:-13.9+ease(u/2.6)*1.2,h:4.2,f:1600,hor:600});clipView(v,()=>{field(v,{t});
const b=v.p(0,2),s=b[2],X=x=>b[0]+x*s,Y=z=>b[1]-z*s;g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(b[0],b[1]+4,s*4.6,s*.35,0,0,7);g.fill();
 g.fillStyle='#E9DFC9';g.fillRect(X(-4.4),Y(5.2),8.8*s,5.2*s);
 // stairs on the left: 9 steps up to the top floor
 for(let i=0;i<9;i++){g.fillStyle=i%2?'#9aa6b2':'#aeb9c4';g.fillRect(X(-4.2+i*.36),Y((i+1)*.5),(3.4-i*.36)*s,.5*s);g.fillStyle='#5d6b78';g.fillRect(X(-4.2+i*.36),Y((i+1)*.5),.36*s,.07*s)}
 g.strokeStyle='#5d6b78';g.lineWidth=s*.07;g.beginPath();g.moveTo(X(-4.1),Y(1.3));g.lineTo(X(-.9),Y(5.1));g.stroke();
 // the elevator on the right: doors slid open, warm light, a gold button
 g.fillStyle='#c9ced4';g.fillRect(X(.9),Y(3.6),2.6*s,3.6*s);const op=ease((t-25.8)/.6);g.fillStyle='#ffe7a3';g.fillRect(X(1.1),Y(3.3),2.2*s,3.3*s);
 g.fillStyle='#8d959c';g.fillRect(X(1.1),Y(3.3),1.1*s*(1-op)+.05*s,3.3*s);g.fillRect(X(3.3)-(1.1*s*(1-op)+.05*s),Y(3.3),1.1*s*(1-op)+.05*s,3.3*s);
 g.fillStyle='#FFC20E';g.beginPath();g.arc(X(3.75),Y(1.8),s*.13,0,7);g.fill();g.fillStyle='#17324a';rr(X(1.55),Y(4.25),1.3*s,.5*s,6);g.fill();g.fillStyle='#FFD23F';g.font=F(900,s*.36);g.textAlign='center';g.fillText('▲ 10',X(2.2),Y(3.86));
 // a Chargers ball carrier trudging up the steps
 const step=Math.min(8,Math.floor(u*3.2)),bob=Math.abs(Math.sin(u*8.2))*.12,px=-3.95+step*.36+.2,pz=(step+1)*.5;const q=[X(px),Y(pz+bob),s];
 player(q[0],q[1],s,{...LAC,n:null,skin:SK[1],run:u*1.3,low:.25,arms:'carry',ball:'r',lean:.18});
 if(u>.9){for(let i=0;i<3;i++){const k=((u*1.5+i/3)%1);g.fillStyle='rgba(120,190,255,.85)';g.beginPath();g.ellipse(q[0]+s*(.45+i*.12),q[1]-s*2.1+k*s*.8,s*.05,s*.08,0,0,7);g.fill()}}
 if(t>26.0)tag(X(-2.3),Y(5.7),'STAIRS = RUN',{s:38,bg:'#0080C6',bd:'#FFC20E',k:pop(t,26.0)});if(t>26.9)tag(X(2.2),Y(5.7),'ELEVATOR = PASS',{s:38,bg:'#FFD23F',c:INK,k:pop(t,26.9)})});bench(t,['laugh','laugh'],0)}
/* H 28.1-31.35: play-action? (fake the run, throw it). 31.35-33.0: send it, bench phones */
function sceneH(t){if(t<31.35){const u=t-28.1,v=View([0,W],PCAM(.2+u*.08));clipView(v,()=>{field(v,{gain:10,t});const p=.2+u*.85,L_=pass(p,LAC);if(p<.9)L_.push({...LAC,X:-1.2,Y:key(p,[[0,-6],[.9,-2.2]]),skin:SK[2],n:null,run:p*1.9,low:.12,arms:'carry'});squad(v,L_);flyBall(v,L_.ball);if(t>28.4&&t<29.6)tag(540,712,'FAKE THE RUN',{s:44,bg:'#0080C6',bd:'#FFC20E',k:pop(t,28.4)});if(t>29.6)tag(540,712,'MAKE YOUR CASE',{s:44,bg:'#FFD23F',c:INK,k:pop(t,29.6)})});bench(t,t<29.6?['watch','watch']:['laugh','no'],0);return}
 const u=t-31.35;halves(t,RCAM(.5+u*.2),PCAM(.4+u*.3),(v,d)=>{field(v,{gain:10,t});squad(v,run(1.6+u*.9,LAC))},(v,d)=>{field(v,{gain:10,t});const L_=pass(1.2+u*.9,LAC);squad(v,L_);flyBall(v,L_.ball)},540);bench(t,['phone','phone'])}
const endImg=new Image();endImg.src=ENDCARD;
function draw(t0){const t=t0<3.464?t0:t0<6.769?3.94+(t0-3.464)*1.0593:t0+.671;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle=INK;g.fillRect(0,0,W,H);Object.assign(SUB,t>=20.96&&t<33.0?SUBG:SUB0);
 if(t<3.94)sceneA(t);else if(t<7.42)sceneB(t);else if(t<11.54)sceneC(t);else if(t<16.8)sceneD(t);else if(t<20.96)sceneE(t);else if(t<25.52)sceneF(t);else if(t<28.1)sceneG(t);else if(t<32.8)sceneH(t);else{const k=back((t-32.8)/.3);g.save();g.translate(540,960);g.scale(lerp(1.06,1,cl(k)),lerp(1.06,1,cl(k)));g.drawImage(endImg,-540,-960,1080,1920);g.restore();return}
 for(const c of[3.94,7.42,11.54,13.12,14.86,16.8,20.96,23.0,25.52,28.1,31.35]){const k=1-Math.abs(t-c-.02)/.07;if(k>0){g.fillStyle=`rgba(255,255,255,${.35*k})`;g.fillRect(0,0,W,H)}}
 const o={src:'NFLVERSE · 1ST & 10 · Q1–3 · WITHIN 8 · WK 1–15 2026'};
 if(t>1.6&&t<3.94)o.strip='1ST & 10';else if(t>5.9&&t<7.42)o.strip='3,018 RUNS';else if(t>8.3&&t<11.54)o.strip='2,669 PASSES';else if(t>17.9&&t<19.66)o.strip='788 OF 2,669';else if(t>19.75&&t<20.96)o.strip='337 OF 3,018';else if(t>24.1&&t<25.52)o.strip='LAC: 116 OF 171';
 board(t,CAPS,o)}
window.OPENER={ready:false,DURATION:DUR,seek:draw};
Promise.all([document.fonts.load('900 60px Inter'),document.fonts.load('800 60px Inter'),document.fonts.load('700 60px Inter'),endImg.decode(),wmImg.decode()]).then(()=>{OPENER.ready=true;draw(0)});
