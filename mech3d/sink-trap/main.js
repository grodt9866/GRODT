import {r,S,cam,THREE,W,H,D,M,CLIP,block,bowl,sinkW,straight,trap,stack,cap,vent,trapRings,straightRings,LV,wK,wF,surf,candle,flame,glow,puffs,drops,dsd,arrow,cpath,sampler,draw,rnd} from './scene.js';
const DUR=42.6,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lp=(a,b,u)=>a+(b-a)*u,out=x=>1-Math.pow(1-cl(x),3),inn=x=>cl(x)**2;
// word anchors
const SEWER=1.22,ONE=3.02,START=4.22,GAS=5.82,KIT=7.58,BEND=9.02,WAT=11.46,PLUG=12.62,PAST=13.68,FULL=14.84,PLUN=16.32,PULL=17.36,OUT=18.2,VENT=19.76,ROOF=21.4,AIR=22.06,STAYS=23.42,DRAIN=25.42,BASE=27.08,DRIES=29.24,CAND=31.22,POUR=32.9,MONTH=34.34,NOW=35.8,STINK=37.26,SEND=38.18,END=40.43;
// moving pipe groups get their own clip planes so the half-cut moves with them
function own(g){const pl=new THREE.Plane(new THREE.Vector3(0,0,-1),0);g.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.clippingPlanes=[pl]}});return pl}
trapRings.forEach(o=>{block.remove(o);trap.add(o)});straightRings.forEach(o=>{block.remove(o);straight.add(o)});
const TP=own(trap),SP=own(straight);
const VB=new THREE.Plane(new THREE.Vector3(0,1,0),-6.4);vent.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.clippingPlanes=[CLIP,VB]}});
// gas paths
const A=(cx,cy,R,a0,a1)=>[cx,cy,R,a0,a1];
const G1=sampler(cpath([[[5.2,-1],[3.3,-1]],[[3.3,-1],[3.3,6.2]],[[3.3,6.2],[1.45,6.2]],A(1.45,6.45,.25,270,180),[[1.2,6.45],[1.2,6.78]]]));
const G2=sampler(cpath([[[5.2,-1],[3.3,-1]],[[3.3,-1],[3.3,6.2]],[[3.3,6.2],[2.15,6.2]],A(2.15,5.95,.25,90,180),[[1.9,5.95],[1.9,5.5]],A(1.55,5.5,.35,360,180),[[1.2,5.5],[1.2,6.78]]]));
const GV=sampler(cpath([[[5.2,-1],[3.3,-1]],[[3.3,-1],[3.3,12.5]]]));
const GF=sampler(cpath([[[5.2,-1],[-.85,-1]],A(-.85,-1.25,.25,90,180),[[-1.1,-1.25],[-1.1,-1.5]],A(-1.45,-1.5,.35,360,180),[[-1.8,-1.5],[-1.8,.02]]]));
const W2=sampler(cpath([[[1.2,6.9],[1.2,5.5]],A(1.55,5.5,.35,180,360),[[1.9,5.5],[1.9,5.95]],A(2.15,5.95,.25,180,90),[[2.15,6.2],[3.3,6.2]],[[3.3,6.2],[3.3,-1]],[[3.3,-1],[5.2,-1]]]));
const WF=sampler(cpath([[[-1.8,3.4],[-1.8,-1.5]]]));
const gP=puffs(95,'#9fb06a'),gV=puffs(30,'#9fb06a'),gF=puffs(45,'#9fb06a'),plS=puffs(75,'#9db55a'),plF=puffs(40,'#a8b878'),vap=puffs(14,'#ffffff');
// water levels
const KMAX=5.98,KLOW=5.12,FMAX=-1.16,FLOW=-1.84;
const Lk=t=>t<10.8?KLOW:t<12.1?lp(KLOW,KMAX,ss((t-10.8)/1.3)):t<16.5?KMAX:t<17.6?lp(KMAX,KLOW,inn((t-16.5)/1.1)):t<20.4?KLOW:t<21.3?lp(KLOW,KMAX,ss((t-20.4)/.9)):KMAX-(t>22.2&&t<23.8?.05*Math.abs(Math.sin((t-22.2)*9)):0);
const Lf=t=>t<27.6?FMAX:t<29.3?lp(FMAX,FLOW,ss((t-27.6)/1.7)):t<33.25?FLOW:t<34.1?lp(FLOW,FMAX,ss((t-33.25)/.85)):FMAX;
const swap=t=>ss((t-BEND)/.45),swapIn=t=>out((t-BEND-.05)/.5);
const leakK=t=>t<9.3?1:(t>=17.7&&t<21.0)?1:0, leakF=t=>(t>=29.3&&t<34.0)?1:0;
const trapThrough=t=>t>=17.5&&t<21.0;
const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),ps=new THREE.Vector3(),tmp=new THREE.Vector3();
function flow(arr,smp,t,stopS,alpha,spd=1.6,jit=.07,tail=0){const L=smp.len;arr.forEach((s,i)=>{const u=s.userData;let d=((t*spd+u.p*L*1.3)%(L*1.3));let a=alpha;if(d>L){a=0}
 if(stopS!=null&&d>stopS-.05){d=stopS-.05-u.q*.35;a*=.9}
 smp.at(d,ps);ps.x+=Math.sin(t*2.1+u.w*9)*jit;ps.y+=Math.cos(t*1.7+u.q*9)*jit*.6;ps.z=-.04+(u.w-.5)*.08;s.position.copy(ps);const sz=(.22+.12*u.sz)*(1+.15*Math.sin(t*3+u.p*20));s.scale.set(sz,sz,1);
 s.material.opacity=a*.55*cl(d/.6)*cl((L-d)/.4+tail);})}
function plume(arr,t,x,y,amt,startT,h=2.6,spread=1.1){arr.forEach((s,i)=>{const u=s.userData;const per=2.4,ph=((t/per+u.p)%1);const k=ph;const yy=y+k*h,sp=k*spread*(u.q-.5)*2;s.position.set(x+sp+Math.sin(t*1.3+u.w*7)*.08*k,yy,(u.w-.5)*.8*k+.05);const sz=.25+k*(.9+.5*u.sz);s.scale.set(sz,sz,1);s.material.opacity=amt*.72*Math.sin(Math.PI*k)*(1-.2*k)})}
let leakAmt={k:0,f:0};
function lag(t,fn,dt=.7){let a=0;for(let k=0;k<6;k++){const tt=t-k*dt/6;a=Math.max(a,fn(tt)*(1-k/6))}return a}
function state(t){
 // swap straight -> trap
 const so=ss((t-BEND-.05)/.3),si=ss((t-BEND-.15)/.35);straight.position.z=0;SP.constant=0;straight.visible=so<.99;straight.traverse(o=>{if(o.isMesh){o.material.transparent=so>0&&so<1;o.material.opacity=1-so}});trap.traverse(o=>{if(o.isMesh){o.material.transparent=si<1;o.material.opacity=si}});
 trap.position.z=.4*(1-si);TP.constant=trap.position.z;trap.visible=t>=BEND+.15;
 wK.visible=surf[0].visible=surf[1].visible=t>=10.7;
 // water levels
 const lk=Lk(t),lf=Lf(t);LV.k.constant=lk;LV.f.constant=lf;surf[0].position.y=surf[1].position.y=lk;surf[0].visible=surf[1].visible=wK.visible&&lk>5.52;
 surf[2].position.y=surf[3].position.y=lf;surf[2].visible=surf[3].visible=lf>-1.48;
 // sink water: fills 13.9-14.7, drains 15.4-17.9
 const sw=t<13.9?0:t<14.7?ss((t-13.9)/.8):t<15.4?1:1-ss((t-15.4)/2.5);sinkW.visible=sw>.01;sinkW.scale.y=Math.max(.01,sw);sinkW.position.y=6.76+.22*sw;
 // cap + vent
 const vc=ss((t-VENT+.1)/.5);cap.position.y=6.44+.8*vc;cap.visible=vc<.98;const vu=out((t-VENT-.25)/1.4);vent.visible=t>VENT+.25;vent.position.y=-6.2*(1-vu);
 // gas in pipes
 const ga=t<9.0?1:t<11.6?0:1;
 if(t<9.3){flow(gP,G1,t,null,ga*(1-ss((t-8.9)/.4)))}
 else{let st=trapThrough(t)?null:G2.sAtY(lk+.06,10.2);flow(gP,G2,t,st,ss((t-11.4)/.6))}
 flow(gV,GV,t,null,t>VENT+1?ss((t-VENT-1)/.8):0,1.6,.07,.6);
 let sf=leakF(t)||t<29.3?null:null;flow(gF,GF,t,(t>=29.3&&t<33.6)?null:GF.sAtY(lf+.06,6.3),t>DRAIN-.6?1:0);
 plume(plS,t,1.2,6.8,lag(t,leakK),0,2.8,1.2);plume(plF,t,-1.8,.05,lag(t,leakF),0,2.6,1.3);
 // vapour during dry-out
 vap.forEach((s,i)=>{const u=s.userData,k=((t*.5+u.p)%1);s.position.set(-1.8+(u.q-.5)*.3,lf+.05+k*1.6,(u.w-.5)*.2);const sz=.12+k*.3;s.scale.set(sz,sz,1);s.material.opacity=(t>27.5&&t<29.5?.35:0)*Math.sin(Math.PI*k)});
 // drops: fill (10.2-11.5), gush (15.4-18.3), refill (20.3-21.2), gush2 (22.0-23.7) along W2; pour (32.9-33.9) along WF
 let n=0;const put=(p,s)=>{sc.set(s,s*1.25,s);m4.compose(p,q,sc);drops.setMatrixAt(n++,m4)};
 const runs=[[39.0,42.7,60,W2.len,4.0],[10.7,12.0,30,2.2,1.6],[15.4,18.3,114,W2.len,5.5],[20.3,21.2,30,2.2,1.6],[22.0,23.7,110,W2.len,5.5]];
 dsd.forEach((d,i)=>{let done=false;for(const[a,b,cnt,len,sp]of runs){if(t>=a&&t<b&&i<cnt*1.4){const s=((t-a)*sp+d.p*len)%len;if(t-a>d.p*len/sp*.9||true){W2.at(s,ps);ps.x+=d.j*.12;ps.z=-.06+d.j*.06;if(a<12||(a>20&&a<21.5)){if(ps.y<Lk(t)+.03&&ps.x<2.0)ps.set(0,-60,0)}const ok=(t-a)*sp>s-d.p*0||true;put(ps,d.s);done=true;break}}}
  if(!done&&t>=32.9&&t<33.9&&i<60){const s=((t-32.9)*7+d.p*WF.len)%WF.len;WF.at(s,ps);ps.x+=d.j*.08;ps.z=-.04+d.j*.05;if(ps.y<lf+.02)ps.set(0,-60,0);put(ps,d.s*.9);done=true}
  if(!done){ps.set(0,-60,0);put(ps,.01)}});drops.instanceMatrix.needsUpdate=true;
 // candle
 candle.visible=t>DRAIN-.5&&t<35.6;candle.scale.setScalar(1);flame.scale.set(1+.1*Math.sin(t*23),2.2+.35*Math.sin(t*17)+.2*Math.sin(t*41),1);glow.intensity=candle.visible?1.4+.3*Math.sin(t*19):0;fg.visible=candle.visible;fg.position.set(-1.05,.41,.56);fg.scale.set(.32+.03*Math.sin(t*21),.42,1);fg.material.opacity=.55;
 // air arrows into vent
 arrows.forEach((a,i)=>{const on=t>=AIR-.1&&t<24.3;a.visible=on;const k=((t*.9+i/3)%1);a.position.set(3.3,10.6-k*1.6,.0+.0);a.scale.setScalar(.8)});
 pose(t)}
const arrows=[0,1,2].map(()=>arrow('#bfe6ff'));const fg=puffs(1,'#ffb347')[0];fg.material.blending=THREE.AdditiveBlending;
// cameras [t0,t1,{p,l,f},{p,l,f},ease]
const f=(p,l,v=36)=>({p,l,f:v});
const F0=f([2.6,8.6,8.4],[1.35,6.5,0]),F0b=f([2.45,8.4,7.6],[1.35,6.5,0]);
const C=[
 [0,1.9,F0,F0b,'s'],
 [1.9,START-.1,f([2.6,7.6,8.8],[1.6,6.0,0]),f([2.3,3.2,15.5],[2.0,2.6,0]),'s'],
 [START-.1,GAS-.2,f([4.7,-.2,4.3],[3.3,-1.0,0]),f([4.3,.3,3.7],[3.3,-.4,0]),''],
 [GAS-.2,KIT-.1,f([4.6,2.6,6.8],[3.1,3.6,0]),f([3.3,7.4,5.0],[1.8,6.6,0]),'s'],
 [KIT-.1,BEND-.2,f([2.3,8.7,4.6],[1.2,7.4,0]),f([2.1,8.9,4.2],[1.2,7.5,0]),''],
 [BEND-.2,WAT-.1,f([3.6,6.9,5.4],[1.8,5.9,0]),f([3.2,6.7,4.8],[1.8,5.9,0]),''],
 [WAT-.1,PLUG-.15,f([2.05,5.75,2.7],[1.55,5.55,0]),f([1.85,5.65,2.35],[1.55,5.5,0]),''],
 [PLUG-.15,FULL-.25,f([3.0,6.45,2.9],[2.1,5.95,0]),f([2.65,6.25,2.45],[2.0,5.95,0]),''],
 [FULL-.25,PLUN+.05,f([1.6,8.9,3.5],[1.2,7.0,-.1]),f([1.5,8.7,3.1],[1.2,7.0,-.1]),''],
 [PLUN+.05,OUT+.25,f([2.0,5.65,2.9],[1.55,5.5,0]),f([1.75,5.55,2.5],[1.55,5.45,0]),''],
 [OUT+.25,VENT-.2,f([2.8,7.2,6.8],[1.5,6.3,0]),f([2.6,7.3,6.3],[1.5,6.4,0]),''],
 [VENT-.2,AIR-.2,f([2.9,7.9,12.8],[2.5,8.0,0]),f([2.8,8.1,12.0],[2.5,8.2,0]),''],
 [AIR-.2,23.1,f([4.7,10.6,4.3],[3.3,9.9,0]),f([4.5,10.3,4.0],[3.3,9.7,0]),''],
 [23.1,DRAIN-.4,f([2.35,5.95,3.0],[1.6,5.7,0]),f([2.05,5.85,2.6],[1.6,5.7,0]),''],
 [DRAIN-.4,BASE-.1,f([-.5,.9,5.0],[-1.55,-.55,0]),f([-.7,.6,4.4],[-1.55,-.6,0]),''],
 [BASE-.1,DRIES+.1,f([-.75,-.55,3.7],[-1.45,-1.3,0]),f([-.95,-.85,3.1],[-1.45,-1.3,0]),''],
 [DRIES+.1,CAND-.25,f([-.3,1.7,4.8],[-1.6,.7,0]),f([-.5,1.5,4.3],[-1.6,.6,0]),''],
 [CAND-.25,POUR-.15,f([-.45,1.0,3.2],[-1.45,.4,.15]),f([-.6,.9,2.8],[-1.45,.4,.15]),''],
 [POUR-.15,NOW-.3,f([-.4,-.75,4.0],[-1.5,-1.0,0]),f([-.6,-.9,3.4],[-1.5,-1.1,0]),''],
 [NOW-.3,38.6,f([2.6,6.6,6.6],[1.6,5.8,0]),f([1.2,3.6,19.5],[1.0,3.4,0]),'s'],
 [38.6,41.0,f([3.4,7.2,13],[1.3,5.6,0]),F0,'s'],
 [41.0,DUR+.1,F0,F0,'']];
function pose(t){const k=C.find(c=>t>=c[0]&&t<c[1])||C[C.length-1],u0=(t-k[0])/(k[1]-k[0]),e=k[4],u=e=='q'?out(u0*1.4):e=='s'?ss(u0):lp(u0,ss(u0),.5),mm=(a,b)=>a.map((v,i)=>lp(v,b[i],u));const p=mm(k[2].p,k[3].p),l=mm(k[2].l,k[3].l);
 let sh=0;for(const[h,a]of[[PULL,.025],[FULL+.6,.02]])if(t>=h&&t<h+.6)sh+=a*Math.exp(-(t-h)*6);p[0]+=Math.sin(t*113)*sh;p[1]+=Math.cos(t*97)*sh;cam.position.set(...p);cam.lookAt(...l);cam.fov=lp(k[2].f,k[3].f,u);cam.updateProjectionMatrix()}
// ---- overlay
const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');document.body.appendChild(cv);
const OR='#ff8a2a';function tx(s,x,y,z,c,al='left',it=0,wt=800){g.font=`${it?'italic ':''}${wt} ${z}px Inter,'Liberation Sans',sans-serif`;g.textAlign=al;g.textBaseline='alphabetic';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=14;g.shadowOffsetY=3;g.lineJoin='round';g.lineWidth=z*.09;g.strokeStyle='rgba(8,10,14,.55)';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y);g.shadowBlur=0;g.shadowOffsetY=0}
function plate(x,y,w,h){g.fillStyle='rgba(12,15,20,.78)';g.beginPath();g.roundRect(x,y,w,h,26);g.fill()}
function stat(t,a,b,k,v,y=300,vz=96,col='#fff'){if(t<a||t>b)return;const u=out((t-a)/.22),o=cl((b-t)/.12);g.globalAlpha=Math.min(u,o);g.font=`italic 800 ${vz}px Inter,'Liberation Sans',sans-serif`;const w=Math.min(W-60,Math.max(g.measureText(v).width,g.measureText(k).width*vz/52)+90);plate(W/2-w/2,y-70,w,vz+130);tx(k,W/2,y,52,OR,'center',1);tx(v,W/2,y+vz+20,vz,col,'center',1);g.globalAlpha=1}
function chip(t,a,b,s,y,col=OR,z=46){if(t<a||t>b)return;g.globalAlpha=Math.min(out((t-a)/.25),cl((b-t)/.12));g.font=`italic 800 ${z}px Inter,'Liberation Sans',sans-serif`;const w=g.measureText(s).width+90;g.fillStyle='rgba(14,17,22,.86)';g.strokeStyle=col;g.lineWidth=5;g.beginPath();g.roundRect(W/2-w/2,y-60,w,84,42);g.fill();g.stroke();g.fillStyle=col;g.beginPath();g.arc(W/2-w/2+40,y-18,12,0,7);g.fill();tx(s,W/2+18,y,z,'#fff','center',1);g.globalAlpha=1}
function tag(t,a,b,s,p,dx,dy,col='#fff'){if(t<a||t>b)return;const v=new THREE.Vector3(...p).project(cam),x=(v.x+1)*W/2,y=(1-v.y)*H/2,u=out((t-a)/.28);g.globalAlpha=cl((b-t)/.12);g.strokeStyle='#fff';g.lineWidth=5;g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=8;g.beginPath();g.arc(x,y,12,0,7);g.stroke();g.beginPath();g.moveTo(x+dx*.06,y+dy*.06);g.lineTo(x+dx*u,y+dy*u);g.stroke();g.shadowBlur=0;if(u>.7){g.font=`italic 800 72px Inter,'Liberation Sans',sans-serif`;const tw=g.measureText(s).width;let X=x+dx;const al=dx<0?'right':'left';if(al=='left'&&X+tw>W-130)X=W-130-tw;if(al=='right'&&X-tw<40)X=40+tw;tx(s,X,y+dy+(dy<0?-20:76),72,col,al,1)}g.globalAlpha=1}
let CAP=[];export function setCaps(c){CAP=c}
function over(t){
 if(t<3.4||t>41.9){g.globalAlpha=t>41.9?out((t-41.9)/.25):1;tx('THIS SINK SHOULD',W/2,330,92,'#fff','center',1,900);tx('SMELL LIKE',W/2,460,120,'#fff','center',1,900);tx('A SEWER',W/2,600,140,OR,'center',1,900);g.globalAlpha=1}
 tag(t,.05,1.9,'NO TRAP',[1.3,6.4,0],260,170,'#ff9a6a');
 tag(t,START+.1,GAS-.3,'SEWER LINE',[3.7,-1.0,0],-40,-420);
 tag(t,GAS+.2,KIT-.15,'SEWER GAS',[2.6,6.2,0],-40,420,'#d6e59a');
 tag(t,10.3,PLUG-.2,'THE TRAP',[1.55,5.2,0],230,-560);
 tag(t,PLUG+.1,FULL-.35,'WATER SEAL',[1.9,KMAX-.05,0],-60,-380);
 stat(t,PLUN+.1,OUT+.2,'A RUSH OF WATER','PULLS THE SEAL',300,88);
 tag(t,VENT+.2,AIR-.3,'VENT',[3.3,8.6,0],-60,-300);
 chip(t,ROOF-.4,AIR-.3,'USUALLY OUT THE ROOF',1180);
 chip(t,AIR,23.0,'AIR IN = SEAL STAYS',1180,'#7fd4ff');
 tag(t,STAYS-.1,DRAIN-.5,'STILL FULL',[1.9,KMAX-.05,0],-60,-380,'#9ff0a0');
 tag(t,DRAIN+.2,BASE-.2,'FLOOR DRAIN',[-1.8,0,0],60,-380);
 chip(t,27.5,DRIES-.1,'TIME-LAPSE: WEEKS',330);
 tag(t,DRIES+.2,CAND-.4,'DRY TRAP = OPEN PIPE',[-1.8,.05,0],60,-420,'#d6e59a');
 stat(t,POUR+.1,MONTH+.5,'REFILL IT','ABOUT ONCE A MONTH',300,84);
 stat(t,MONTH+.55,37.4,"SMELL WON'T QUIT?",'CALL A PLUMBER',300,96);
 stat(t,37.5,40.1,'ROTTEN-EGG SMELL NEAR GAS?','GET OUT. CALL THE GAS CO.',300,70);
 let c=null;for(const x of CAP)if(t>=x[0]-.02&&t<x[1])c=x;if(c)tx(c[2],W/2,1452,86,'#fff','center',0,800)}
export function seek(t){t=((t%DUR)+DUR)%DUR;state(t);draw();g.globalAlpha=1;g.imageSmoothingQuality="high";g.drawImage(r.domElement,0,0,W,H);const v=g.createRadialGradient(W/2,H*.48,H*.3,W/2,H*.5,H*.72);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=v;g.fillRect(0,0,W,H);over(t)}
window.isBlur=t=>false;window.OPENER={DURATION:DUR,seek,setCaps,jpg:()=>cv.toDataURL('image/jpeg',.93),ready:true};
