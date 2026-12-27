/* Scene file for "One Yard to Go" (stat video in the split-field look). Times come from lines.json. */
const L=LINES.map(l=>l.start),DUR=34.0,SRC='NFLVERSE PLAY-BY-PLAY · 3RD & 4TH-AND-1 · WEEKS 1–15, 2026';
const SK=['#7a4e35','#5b3826','#9c6b4a','#c79270','#6a4430'];
const BLUE={j:'#2E5FD0',p:'#EDE7DA',h:'#1B3A86',s:'#1B3A86',st:'#EDE7DA',nc:'#fff'},DEN={j:'#FB4F14',p:'#F3F1EC',h:'#0B2545',s:'#0B2545',st:'#FB4F14',nc:'#fff'},DEF={j:'#E9E5DC',p:'#3A4048',h:'#2A2F36',s:'#E9E5DC',st:'#8d959c',nc:'#2A2F36'};
const wob=(i,t,a=.07)=>Math.sin(t*9+i*2.1)*a;
const qbY=p=>key(p,[[.08,-.95],[.6,-.55],[.85,-.6],[1.55,2.5],[2.4,2.7]]),qbZ=p=>key(p,[[.85,0],[1.2,1.3],[1.55,.72],[1.68,.86],[1.8,.78]]); // he gathers, goes over the top and lands ON the pile, still in view
/* p = seconds after the snap. kind 'hand' (handoff, stuffed unless win) or 'keep' (QB up the middle) */
function play(kind,p,T,o={}){const a=[],go=cl(p/.25),set=p<=0;const push=kind=='keep'?key(p,[[.1,0],[.8,.35],[1.55,1.5],[2.4,1.9]]):o.win?key(p,[[.2,0],[1.5,.7],[2.4,1.2]]):key(p,[[.2,0],[1.2,-.45],[2.4,-.7]]);
 for(let i=0;i<5;i++){const X=(i-2)*1.12,w=p>.1?wob(i,p):0;a.push({...T,X:X+w,Y:push*(1-Math.abs(i-2)*.12)-.05,skin:SK[i],n:[72,64,55,66,78][i],low:set?.85:.42,arms:set?'down':'block',lean:w*.6})}
 const dl=[-2.5,-.85,.85,2.5];dl.forEach((X,i)=>{const w=p>.1?wob(i+7,p):0,pen=kind=='hand'&&!o.win&&(i==1||i==2)?(o.rush?key(p,[[.45,0],[1.15,-2.1],[1.95,-2.9]]):key(p,[[.5,0],[1.7,-1.15]])):0;a.push({...DEF,front:1,X:X+w+(pen?(i==1?.35:-.35)*Math.min(1,-pen):0),Y:.95+Math.max(push,-.5)+pen*.7,skin:SK[(i+2)%5],n:[91,97,99,94][i],low:set?.85:.35,arms:set?'down':'block',lean:-w*.5})});
 [-3.3,-.2,3].forEach((X,i)=>{const fill=kind=='hand'?key(p,[[.35,0],[1.55,1]]):key(p,[[.35,0],[1.2,.8],[1.8,1]]);const tx=kind=='hand'?(o.win?1.7:.35)+(i-1)*.75:(i-1)*.9,ty=kind=='hand'?(o.win?3.2:(o.rush?.1:1.15)+Math.abs(i-1)*.3):4.3;a.push({...DEF,front:1,X:lerp(X,tx,fill),Y:lerp(4.6,ty,fill),skin:SK[(i*2+1)%5],n:[52,54,58][i],run:fill>0&&fill<1?p*1.7+i*.3:null,low:.2,arms:fill>.8?'block':'down'})});
 [-5.6,5.6].forEach((X,i)=>a.push({...DEF,front:1,X,Y:9+go*1.2,skin:SK[i],n:[24,21][i],run:p>0&&p<2?p*1.5:null}));
 const qn=o.qn??12,rn=o.rn??28;
 if(kind=='hand'){const qy=key(p,[[0,-.95],[.95,-3.1],[1.5,-3.7],[2.4,-4]]),qx=key(p,[[0,0],[.95,-.45],[1.7,-1.75],[2.4,-2.1]]);const has=p>1.0;
  a.push({...T,X:qx,Y:qy,n:qn,skin:SK[3],low:set?.35:.08,run:p>0&&p<1.6?p*1.6:null,arms:p<.15?'down':has?'down':['down','carry'],ball:!has&&p>.12?'r':null,lean:p>0&&p<1?-.08:0});
  const ry=o.rush?key(p,[[.15,-6.3],[1.0,-3.3],[1.4,-2.15],[1.6,-2.45],[1.95,-2.6]]):o.win?key(p,[[.15,-6.3],[1.0,-3.3],[1.75,0],[2.5,3]]):key(p,[[.15,-6.3],[1.0,-3.3],[1.7,-.85],[2.4,-1.1]]),rx=o.win?key(p,[[1,.15],[1.75,1.5],[2.5,2]]):key(p,[[1,.15],[1.4,.4],[1.75,o.rush?-.05:.4]]);
  a.push({...T,X:rx,Y:ry,n:rn,skin:SK[1],low:set?.3:.1,run:p>.15&&p<(o.win?9:o.rush?1.4:1.75)?p*1.9:null,arms:has?'carry':'down',ball:has?'r':null,lean:o.rush&&p>1.35?key(p,[[1.35,0],[1.45,-.2],[1.72,1.62],[1.8,1.42],[1.9,1.52]]):!o.win&&p>1.7?-.16*ease((p-1.7)/.5):.05})}
 else{const air=p>.85;a.push({...T,X:.12,Y:qbY(p)-.02,Z:qbZ(p),n:qn,skin:SK[3],low:set?.35:air?0:lerp(.35,.6,ease(p/.6)),run:p>0&&p<.6?p*2.1:null,arms:p<.1?'down':air?['down','up']:'carry',ball:p>.1?'r':null,lean:air?key(p,[[.85,.1],[1.55,.3]]):p>0?.08:0});
  a.push({...T,X:key(p,[[.2,-2.3],[1.6,-1.7]]),Y:key(p,[[.2,-4.4],[1.6,-1.7],[2.4,-1.3]]),n:rn,skin:SK[1],run:p>.2&&p<1.7?p*1.8:null})}
 return a}
const CAM=(k)=>({x:0,y:lerp(-17,-14.2,k),h:lerp(5.2,4.7,k),f:lerp(1760,1800,k),hor:600});
const DIV=[[0,540],[3.5,540],[4.0,680],[7.45,680],[7.95,400],[12.0,400],[12.5,700],[17.35,700],[17.8,400],[19.35,400],[19.75,540],[22.0,540],[22.5,660],[25.05,660],[25.5,420],[27.1,420]];
function halves(t,cl_,cr_,fnL,fnR,d){d=d??key(t,DIV);const a=View([0,d],cl_),b=View([d,W],cr_);clipView(a,()=>fnL(a,d));clipView(b,()=>fnR(b,d));divider(d);return d}
const CAPS=[{t:0,end:1.98,text:'NFL teams keep calling *the wrong play*'},{t:1.98,end:3.55,text:'with *one yard* to go.'},{t:3.55,end:5.42,text:'Their favorite call is *the handoff.*'},{t:5.42,end:7.48,text:'It works *69\u00a0percent* of the time.'},{t:7.48,end:9.95,text:'Let the quarterback *run it up the middle*'},{t:9.95,end:12.05,text:'and it works *84 percent* of the time.'},{t:12.05,end:13.05,text:"Here's *why.*"},{t:13.05,end:15.65,text:'On a handoff, the ball goes *backward* first,'},{t:15.65,end:17.55,text:'so the defense gets a *head start.*'},{t:17.55,end:19.38,text:'The quarterback just *falls forward.*'},{t:19.38,end:22.0,text:'Teams still hand it off *three times* as often.'},{t:22.0,end:23.0,text:'Look at *Denver.*'},{t:23.0,end:25.2,text:'Handoffs: *8\u00a0for\u00a015.*'},{t:25.2,end:27.33,text:'Bo Nix up the middle: *7\u00a0for\u00a08.*'},{t:27.33,end:28.85,text:"That's like having *the key in your hand*"},{t:28.85,end:30.28,text:'and climbing *through the window.*'},{t:30.28,end:32.15,text:'Send this to a *Broncos\u00a0fan.*'}];
const pop=(t,a,d=.32)=>t<a?0:back((t-a)/d);

const PN=[-4.3,-1.25]; // where numbers are painted on the grass (yards)
function sceneA(t){const p=.55+t*.55,sh=t>1.52&&t<1.8?Math.sin(t*90)*6*(1.8-t)/.28:0;g.save();g.translate(sh,0);
 halves(t,CAM(1.5-t*.25),CAM(1.5-t*.25),(v,d)=>{field(v,{gain:1,t});squad(v,play('hand',p,BLUE));if(t>.7)tag(d/2+20,712,'HANDOFF',{s:44,k:pop(t,.7)});},
 (v,d)=>{field(v,{gain:1,t});squad(v,play('keep',p*.85,BLUE));if(t>.9)tag((d+W)/2,712,'QB RUNS IT',{s:44,k:pop(t,.9)})});if(t>1.5)tag(300,1300,'WRONG CALL',{s:66,bg:OR,c:INK,r:-.06,k:pop(t,1.5,.25)});g.restore();bench(t,t<1.5?['watch','watch']:['no','no'],-1)}
function sceneB(t){const p=(t-3.93)*.78;halves(t,CAM(ease((t-3.58)/3.6)),CAM(0),(v,d)=>{field(v,{gain:1,t});turf(v,'69%',.15,PN[0],PN[1],2.9,WHT,seg(t,5.55,.3));squad(v,play('hand',p,BLUE));if(p>1.95)tag(d/2+20,712,'31% STOPPED',{s:44,bg:RED,k:pop(t,3.93+1.95/.78)})},
 v=>{field(v,{gain:1,t});squad(v,play('keep',0,BLUE));dim(v)});bench(t,t<5?['watch','watch']:t<6.4?['watch','head']:['head','head'],-1)}
function sceneC(t){const p=(t-7.85)*.72;halves(t,CAM(.6),CAM(ease((t-7.5)/4)),(v,d)=>{field(v,{gain:1,t});turf(v,'69%',.25,PN[0],PN[1],1.7,WHT);squad(v,play('hand',2.4,BLUE));dim(v)},
 (v,d)=>{field(v,{gain:1,t});turf(v,'84%',-.75,PN[0],PN[1],2.4,OR,seg(t,10.2,.3));ring(v,.12,qbY(p));squad(v,play('keep',p,BLUE));if(p>1.25)tag((d+W)/2,712,'FIRST DOWN',{s:50,bg:GRN,c:INK,k:pop(t,7.85+1.25/.72)})});bench(t,t>9.6&&t<11.6?['cheer','cheer']:['watch','watch'],1)}
const TIGHT=k=>({x:0,y:lerp(-16,-14.1,k),h:lerp(5.4,6,k),f:1500,hor:600});
function sceneD(t){const pl=t<15.4?key(t,[[12.6,0],[15.3,1.02]]):key(t,[[15.4,1.02],[17.3,1.95]]),pr=t<17.6?0:(t-17.6)*1.05;
 halves(t,TIGHT(ease((t-12.1)/2)),TIGHT(ease((t-17.4)/.8)),(v,d)=>{field(v,{gain:1,t});ribbon(v,[[0,-.6],[-.3,-3.2]],cl((pl-.1)/.85),RED,.5);const L_=play('hand',pl,BLUE,{rush:1});if(t>16.2)for(const q of L_)if((q.n==97||q.n==99)&&q.front)ring(v,q.X,q.Y,RED,.8);squad(v,L_);
   if(pl>1.74){const q=v.p(1.75,-2.6,.75);for(let i=0;i<3;i++){const a=t*6+i*2.1,x=q[0]+Math.cos(a)*q[2]*.5,y=q[1]-q[2]*.35+Math.sin(a)*q[2]*.14;g.fillStyle='#FFD23F';g.beginPath();for(let k=0;k<10;k++){const r=k%2?7:17,b=k*Math.PI/5-1.57;g.lineTo(x+Math.cos(b)*r,y+Math.sin(b)*r)}g.fill()}}
   if(t>14.45&&t<16.35)tag(d*.5+20,712,'BACKWARD',{s:52,bg:RED,k:pop(t,14.45)});if(t>16.35&&t<17.6)tag(d*.5+20,712,'HEAD START',{s:48,bg:WHT,c:INK,k:pop(t,16.35)});if(t>17.45)dim(v,.55*seg(t,17.45,.25))},
 (v,d)=>{field(v,{gain:1,t});ribbon(v,[[.12,-.9],[.12,1.6]],cl(pr/1.4),'#FFD23F',.5);if(pr>0)ring(v,.12,qbY(pr));squad(v,play('keep',pr,BLUE));if(t<17.7)dim(v,.55*(1-seg(t,17.45,.25)));if(t>18.3)tag((d+W)/2,712,'FORWARD',{s:50,bg:'#FFD23F',c:INK,k:pop(t,18.3)})});
 bench(t,t<16.1?['watch','watch']:t<17.5?['head','laugh']:t<18.5?['watch','watch']:['cheer','cheer'],t<17.5?-1:1)}
/* every play is one football on the grass: past the orange line = first down */
const DOT=(n,w,seed)=>Array.from({length:n},(_,i)=>{const ok=i<w,j=i+seed*1000;return{ok,X:(rnd(j)-.5)*9,Y:ok?1.6+rnd(j+.5)*12.5:.4-rnd(j+.5)*4.2,o:rnd(j+.7),r:rnd(j+.9)*3}}).sort((a,b)=>b.Y-a.Y);
const D1=DOT(468,324,1),D2=DOT(158,132,2);
function sceneE(t){const u=t-19.42,c={x:0,y:-23,h:lerp(8,11,ease(u/.7)),f:1250,hor:560};const f=(D,n,side)=>(v,d)=>{field(v,{gain:1,t});for(const q of D){const k=cl((u-.1-q.o*1.25)/.28);if(k<=0)continue;const p=v.p(q.X*.93,q.Y,(1-k)*5);g.globalAlpha=cl(k*2);if(q.ok)ball(p[0],p[1],p[2]*.32,q.r,side?'#FF762E':'#8a4a24');else{g.fillStyle='#d92f2f';g.beginPath();g.arc(p[0],p[1],p[2]*.16,0,7);g.fill()}g.globalAlpha=1}
  turf(v,String(n),side?-1.5:.7,-8.4,-4.4,side?3:3.4,side?OR:WHT,seg(u,.9,.35));if(u>.5)tag(side?(d+W)/2-10:d/2+30,690,side?'QB RUNS':'HANDOFFS',{s:40,k:pop(u,.5+side*.12)})};
 halves(t,c,c,f(D1,468,0),f(D2,158,1));bench(t,['no','no'])}
function sceneF(t){const p1=(t-22.35)*.85,p2=t<25.2?0:(t-25.3)*.95;
 halves(t,CAM(ease((t-22)/3)),CAM(ease((t-25.2)/2)),(v,d)=>{field(v,{gain:1,t});turf(v,'8/15',.15,PN[0],PN[1],2.9,WHT,seg(t,24.0,.3));squad(v,play('hand',p1,DEN,{qn:10,rn:20}));if(t>25.2)dim(v,.55*seg(t,25.2,.25))},
 (v,d)=>{field(v,{gain:1,t});turf(v,'7/8',-.65,PN[0],PN[1],2.3,OR,seg(t,26.3,.3));if(p2>0)ring(v,.12,qbY(p2));squad(v,play('keep',p2,DEN,{qn:10,rn:20}));if(t<25.45)dim(v,.55*(1-seg(t,25.2,.25)));if(t>25.2)tag((d+W)/2,712,'BO NIX',{s:46,bg:DEN.h,bd:OR,k:pop(t,25.2)})});
 bench(t,t<24.1?['watch','watch']:t<25.2?['head','head']:t<26.35?['watch','watch']:['cheer','cheer'],t<25.2?-1:1)}
function sceneG(t){const u=t-27.38,v=View([0,W],{x:-.35*ease(u/2.6),y:-13.9+ease(u/3)*1.4,h:4.1,f:1600,hor:600});clipView(v,()=>{field(v,{t});
 const b=v.p(0,2),s=b[2],X=x=>b[0]+x*s,Y=z=>b[1]-z*s;g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(b[0],b[1]+4,s*4.4,s*.35,0,0,7);g.fill();
 g.fillStyle='#E9DFC9';g.fillRect(X(-4),Y(4),8*s,4*s);for(let i=1;i<10;i++){g.fillStyle='rgba(120,100,70,.18)';g.fillRect(X(-4),Y(i*.4),8*s,3)}
 g.fillStyle='#7d3a2b';g.beginPath();g.moveTo(X(-4.6),Y(3.9));g.lineTo(X(-3.4),Y(5.4));g.lineTo(X(3.4),Y(5.4));g.lineTo(X(4.6),Y(3.9));g.fill();g.fillStyle='#5e2a1f';g.fillRect(X(-4.6),Y(3.98),9.2*s,.14*s);
 // window (open) on the left
 g.fillStyle='#fff';g.fillRect(X(-3.1),Y(2.9),2.5*s,1.95*s);g.fillStyle='#1a2436';g.fillRect(X(-2.95),Y(2.76),2.2*s,1.67*s);g.fillStyle='rgba(160,200,230,.5)';g.fillRect(X(-2.95),Y(2.76),2.2*s,.5*s);g.fillStyle='#fff';g.fillRect(X(-2.95),Y(2.28),2.2*s,.09*s);
 // door on the right, wide open welcome light
 g.fillStyle='#fff';g.fillRect(X(.95),Y(2.95),1.9*s,2.95*s);g.fillStyle='#2E5FD0';g.fillRect(X(1.1),Y(2.8),1.6*s,2.8*s);g.fillStyle='#244da9';g.fillRect(X(1.3),Y(2.55),1.2*s,.95*s);g.fillRect(X(1.3),Y(1.35),1.2*s,1.05*s);g.fillStyle='#FFD23F';g.beginPath();g.arc(X(2.48),Y(1.35),s*.1,0,7);g.fill();
 const dk=pop(t,28.0);if(dk>0){tag(X(1.9),Y(3.35),'FRONT DOOR',{s:36,k:dk})}
 // player wriggling in head first: legs and belt outside, one round hand with the key
 const wg=Math.sin(u*11),cx=X(-1.85),cy=Y(1.12),kk=s*2.5/100;g.save();g.translate(cx,cy+ (1-ease(u/.5))*30-ease((t-28.9)/1.2)*22);g.scale(kk,kk);g.rotate(-.12+wg*.03);g.lineCap='round';
 for(const d of[-1,1]){const kx=d*15+wg*d*5,ky=26+wg*d*7,fx=d*19-wg*7,fy=52+wg*d*12;g.lineWidth=15;g.strokeStyle=DEN.p;g.beginPath();g.moveTo(d*7,0);g.lineTo(kx,ky);g.stroke();g.lineWidth=10.5;g.strokeStyle=DEN.s;g.beginPath();g.moveTo(kx,ky);g.lineTo(fx,fy);g.stroke();g.fillStyle='#14171c';g.beginPath();g.roundRect(fx-7,fy-2,14,9,4);g.fill()}
 g.fillStyle=DEN.p;g.beginPath();g.ellipse(0,-3,17,13,0,0,7);g.fill();g.fillStyle=DEN.j;g.beginPath();g.roundRect(-15,-26,30,18,5);g.fill();g.fillStyle='#14171c';g.fillRect(-15,-11,30,3.5);
 g.strokeStyle=SK[1];g.lineWidth=8.5;g.beginPath();g.moveTo(14,-20);g.quadraticCurveTo(34,-18,40,-2+wg*2);g.stroke();g.fillStyle=WHT;g.beginPath();g.arc(41,wg*2,6,0,7);g.fill();
 const gl=1+.12*Math.sin(u*8);g.save();g.translate(43,7+wg*2);g.rotate(.25+wg*.12);g.scale(gl,gl);g.strokeStyle='#FFD23F';g.lineWidth=3.6;g.beginPath();g.arc(0,6,5.4,0,7);g.moveTo(0,11.5);g.lineTo(0,30);g.moveTo(0,23);g.lineTo(6,23);g.moveTo(0,29);g.lineTo(7,29);g.stroke();g.restore();g.restore();
 g.fillStyle='#fff';g.fillRect(X(-3.25),Y(1.02),2.8*s*.36,.14*s);if(t>28.0&&t<30.3)tag(X(-.45),Y(-.35),'THE KEY',{s:36,bg:'#FFD23F',c:INK,k:pop(t,28.0)})});bench(t,['laugh','laugh'])}
function sceneH(t){const u=t-30.32;halves(t,CAM(ease(u/2)),CAM(ease(u/2)),(v,d)=>{field(v,{gain:1,t});turf(v,'8/15',.2,PN[0],PN[1],2.7,WHT);squad(v,play('hand',1.2+u*.7,DEN,{qn:10,rn:20}))},(v,d)=>{field(v,{gain:1,t});turf(v,'7/8',0,PN[0],PN[1],2.5,OR);squad(v,play('keep',.6+u*.8,DEN,{qn:10,rn:20}))},540);bench(t,['phone','phone'])}
const endImg=new Image();endImg.src=ENDCARD;
function draw(t){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle=INK;g.fillRect(0,0,W,H);
 if(t<3.58)sceneA(t);else if(t<7.5)sceneB(t);else if(t<12.1)sceneC(t);else if(t<19.42)sceneD(t);else if(t<22.07)sceneE(t);else if(t<27.38)sceneF(t);else if(t<30.32)sceneG(t);else if(t<32.15)sceneH(t);else{const k=back((t-32.15)/.3);g.save();g.translate(540,960);g.scale(lerp(1.06,1,cl(k)),lerp(1.06,1,cl(k)));g.drawImage(endImg,-540,-960,1080,1920);g.restore();return}
 for(const c of[3.58,7.5,12.1,19.42,22.07,27.38,30.32]){const k=1-Math.abs(t-c-.02)/.07;if(k>0){g.fillStyle=`rgba(255,255,255,${.35*k})`;g.fillRect(0,0,W,H)}}
 const src='NFLVERSE · 3RD & 4TH DOWN · WEEKS 1–15, 2026',o={src};if(t>1.98&&t<5.55)o.strip='1 YARD TO GO';else if(t>=5.55&&t<7.5)o.strip='324 OF 468';else if(t>=10.2&&t<12.1)o.strip='132 OF 158';else if(t>20.6&&t<22.07)o.strip='468 VS 158';else if(t>23.28&&t<25.2)o.marks=[8,15,Math.floor(cl((t-23.2)/1.1)*15)];else if(t>25.7&&t<27.38)o.marks=[7,8,Math.floor(cl((t-25.6)/.75)*8)];
 board(t,CAPS,o)}
window.OPENER={ready:false,DURATION:DUR,seek:draw};
Promise.all([document.fonts.load('900 60px Inter'),document.fonts.load('800 60px Inter'),document.fonts.load('700 60px Inter'),endImg.decode(),wmImg.decode()]).then(()=>{OPENER.ready=true;draw(0)});
