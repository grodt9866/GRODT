import {r,S,cam,THREE,W,H,D,M,PIV,LEND,TR0,WG,pose3,hand as HAND,boltG,spark,burst,draw} from './scene.js';
const DUR=39.2,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lp=(a,b,u)=>a+(b-a)*u,out=x=>1-Math.pow(1-cl(x),3);
// key moments
const CK0=.22,RW1=2.9,PULL=11.95,SLIP=18.45,HIT=20.94,CLK=22.45,KEEP=23.2,RW2=28.0,CK2=29.36,REL=30.1,WIND=34.1,BACK=37.9,DM=6.4;
const seg=(t,K)=>{for(let i=K.length-1;i>=0;i--)if(t>=K[i][0])return K[i][1](t);return K[0][1](t)};
const Af=t=>seg(t,[[0,t=>lp(63.5,62,t/CK0)],[CK0,t=>62-6*ss((t-CK0)/2.6)],[RW1,t=>lp(56,62,ss((t-RW1)/.45))],[3.4,()=>62],[PULL,t=>62-5*ss((t-PULL)/5.8)],[17.8,t=>57-.5*cl((t-17.8)/5)],[KEEP,t=>56.5-12*ss((t-KEEP-.2)/4.6)],[RW2,t=>lp(44.5,62,ss((t-RW2)/.4))],[28.45,t=>lp(62,58.5,ss((t-28.45)/(CK2-28.45)))],[CK2,()=>58.5],[REL,t=>58.5+.6*ss((t-REL)/.4)],[BACK,t=>lp(59.1,63.5,ss((t-BACK)/(DUR-BACK)))]]);
const wob=(t,h)=>t>h&&t<h+.6?.9*Math.exp(-(t-h)*9)*Math.sin((t-h)*60):0;
const Df=t=>seg(t,[[0,()=>.4],[CK0,t=>lp(.4,DM,out((t-CK0)/.07))+wob(t,CK0+.07)],[RW1,t=>lp(DM,0,ss((t-RW1)/.4))],[3.4,()=>0],[PULL,t=>.5*ss((t-PULL-1.5)/3)],[19.6,t=>lp(.5,DM,Math.pow(cl((t-19.6)/(HIT-19.6)),2))+wob(t,HIT)*.8],[RW2,t=>lp(DM,0,ss((t-RW2)/.35))],[28.4,()=>0],[CK2,t=>lp(0,DM,out((t-CK2)/.07))+wob(t,CK2+.07)],[REL,t=>lp(DM,0,ss((t-REL)/.35))],[REL+.4,()=>0]]);
const Bf=t=>{const d=Df(t);let b=d*5.2;if(t>=SLIP&&t<HIT+.1)b=Math.max(b,lp(2.6,14,ss((t-SLIP)/1.2)));return b};
const Sf=t=>t<3.2?.7:t<8.0?.15:t<10.4?lp(.15,.7,ss((t-8.0)/2.4)):t<WIND?.7:t<36.3?lp(.7,.06,ss((t-WIND)/2.2)):.06;
const Tf=t=>Sf(t)*11;
// camera shots: [t0,t1,from,to,ease,mode]  mode 'w' world, 'l' rides the wrench (wrench-local coords)
const f=(p,l,v=33)=>({p,l,f:v});
const C=[
 [0,1.45,f([2.05,-.25,6.8],[1.9,0,0]),f([2.0,-.2,6.0],[1.85,0,0]),'','l'],
 [1.45,RW1,f([1.9,1.38,16.0],[1.9,1.38,0]),f([1.85,1.36,15.0],[1.85,1.36,0]),'s','w'],
 [RW1,3.5,f([1.85,1.36,15.0],[1.85,1.36,0]),f([4.22,-1.57,7.35],[3.7,0,0]),'q','l'],
 [3.5,5.0,f([4.22,-1.57,7.35],[3.7,0,0]),f([3.48,-1.22,5.95],[3.3,0,0],32),'','l'],
 [5.0,6.45,f([2.97,-0.79,3.32],[2.45,0,0],32),f([2.66,-0.61,2.71],[2.4,0,0],32),'','l'],
 [6.45,8.0,f([2.52,0.88,4.2],[2.0,0,0],32),f([1.58,0.79,4.02],[1.4,0,0],32),'','l'],
 [8.0,9.9,f([6.5,-2.45,9.1],[4.4,0,0]),f([5.68,-1.93,7.7],[4.1,0,0]),'','l'],
 [9.9,PULL,f([4.86,2.48,4.2],[4.25,.2,0],32),f([4.42,2.0,3.32],[4.25,.25,0],32),'','l'],
 [PULL,14.0,f([.55,.9,8.0],[.3,.5,0]),f([.45,.7,6.8],[.25,.4,0]),'','w'],
 [14.0,15.5,f([2.56,-0.96,3.32],[2.3,0,0],32),f([2.39,-0.7,2.8],[2.3,0,0],32),'','l'],
 [15.5,17.95,f([3.8,-1.75,5.6],[3.1,0,0],32),f([3.43,-1.4,4.73],[2.9,0,0],32),'','l'],
 [17.95,21.7,f([2.55,-.45,2.9],[2.3,.05,0],32),f([2.4,-.3,2.35],[2.3,.08,0],32),'','l'],
 [21.7,KEEP,f([2.43,-0.53,7.35],[1.9,0,0]),f([2.23,-0.35,9.45],[1.7,0,0]),'q','l'],
 [KEEP,25.8,f([.5,.6,7.4],[.15,.3,0]),f([.4,.5,6.4],[.1,.2,0]),'','w'],
 [25.8,RW2,f([1.7,1.9,13.5],[1.3,1.7,0]),f([1.6,1.8,12.5],[1.25,1.6,0]),'','w'],
 [RW2,REL,f([1.6,2.3,11.0],[1.3,2.0,0]),f([1.5,2.1,10.0],[1.2,1.9,0]),'','w'],
 [REL,31.7,f([5.6,-2.8,9.45],[4.9,0,0]),f([5.15,-2.27,8.4],[4.8,0,0]),'','l'],
 [31.7,WIND,f([1.01,-1.57,6.83],[.75,0,0]),f([0.74,-1.22,5.77],[.65,0,0]),'','l'],
 [WIND,36.4,f([4.45,2.52,4.2],[4.1,.25,0],32),f([4.05,2.09,3.5],[4.05,.25,0],32),'','l'],
 [36.4,BACK,f([4.12,-1.57,6.48],[3.6,0,0]),f([3.65,-1.4,5.6],[3.3,0,0],32),'','l'],
 [BACK,DUR+.1,f([3.5,-.8,5.6],[3.3,0,0]),f([2.05,-.25,6.8],[1.9,0,0]),'s','l']];
const V3=(a)=>new THREE.Vector3(...a);const ROT=-12*D,rw=v=>{const c=Math.cos(ROT),s=Math.sin(ROT);return new THREE.Vector3(v.x*c-v.y*s,v.x*s+v.y*c,v.z)};
function pose(t){const k=C.find(c=>t>=c[0]&&t<c[1])||C[C.length-1];HAND.visible=k[5]=='w'||k[0]==RW1;const u0=(t-k[0])/(k[1]-k[0]),e=k[4],u=e=='q'?out(u0*1.4):e=='s'?ss(u0):lp(u0,ss(u0),.5),m=(a,b)=>a.map((v,i)=>lp(v,b[i],u));
 let p=V3(m(k[2].p,k[3].p)),l=V3(m(k[2].l,k[3].l));if(k[5]=='w'){p=rw(p);l=rw(l)}
 if(k[5]=='l'){WG.updateMatrixWorld(true);p.applyMatrix4(WG.matrixWorld);l.applyMatrix4(WG.matrixWorld)}
 if(k[0]==RW1){ // swoop: blend from world start to local end
  WG.updateMatrixWorld(true);const p0=rw(V3(k[2].p)),l0=rw(V3(k[2].l)),p1=V3(k[3].p).applyMatrix4(WG.matrixWorld),l1=V3(k[3].l).applyMatrix4(WG.matrixWorld);p=p0.lerp(p1,u);l=l0.lerp(l1,u)}
 if(false){WG.updateMatrixWorld(true);const p0=V3(k[2].p).applyMatrix4(WG.matrixWorld),l0=V3(k[2].l).applyMatrix4(WG.matrixWorld);p=p0.lerp(rw(V3(k[3].p)),u);l=l0.lerp(rw(V3(k[3].l)),u)}
 let sh=0;for(const[h,a]of[[CK0+.06,.05],[HIT,.035],[CK2+.06,.04]])if(t>=h&&t<h+.5)sh+=a*Math.exp(-(t-h)*9);p.x+=Math.sin(t*113)*sh;p.y+=Math.cos(t*97)*sh;
 cam.position.copy(p);cam.up.set(0,1,0);cam.lookAt(l);cam.fov=lp(k[2].f,k[3].f,u);cam.updateProjectionMatrix()}
let LT={lx:0,ly:0};
function state(t){LT=pose3(Af(t)-12,Df(t),Sf(t),Tf(t),Bf(t));
 const c=(dt)=>dt>=0&&dt<.6;spark.im.visible=false;for(const h of[HIT])if(c(t-h)){WG.updateMatrixWorld(true);const q=V3([LT.lx,LT.ly+.13,.1]).applyMatrix4(WG.matrixWorld);burst(spark,(t-h)*.5,q.x,q.y,.15,(Af(t)-12+90)*D,2.4,1.2,.35)}
 pose(TC??t)}
// ---- overlay
const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');document.body.appendChild(cv);const acc=document.createElement('canvas');acc.width=W;acc.height=H;const ag=acc.getContext('2d');let TC=null;
const OR='#ff8a2a',YE='#f5c518';function tx(s,x,y,z,c,al='left',it=0,wt=800){g.font=`${it?'italic ':''}${wt} ${z}px 'Liberation Sans',sans-serif`;g.textAlign=al;g.textBaseline='alphabetic';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=14;g.shadowOffsetY=3;g.lineJoin='round';g.lineWidth=z*.09;g.strokeStyle='rgba(8,10,14,.55)';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y);g.shadowBlur=0;g.shadowOffsetY=0}
const bk=(x,y,w,h)=>{const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'rgba(8,12,18,.66)');q.addColorStop(.55,'rgba(8,12,18,.42)');q.addColorStop(1,'rgba(8,12,18,0)');g.save();g.translate(x,y);g.scale(w,h);g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()};
function stat(t,a,b,k,v,x=90,y=330,z=118){if(t<a||t>b)return;const u=out((t-a)/.22),o=cl((b-t)/.12);g.globalAlpha=Math.min(u,o);const X=x-40*(1-u);bk(x+320,y+60,600,220);tx('///',X,y,46,OR,'left',1);tx(k,X+74,y,48,'#fff','left',1);tx(v,X,y+z,z,'#fff','left',1);g.globalAlpha=1}
const scr=(p,local=1)=>{WG.updateMatrixWorld(true);const v=V3(p);if(local)v.applyMatrix4(WG.matrixWorld);v.project(cam);return[(v.x+1)*W/2,(1-v.y)*H/2]};
function tag(t,a,b,s,p,dx,dy,local=1){if(t<a||t>b)return;const[x,y]=scr(p,local),u=out((t-a)/.28);g.globalAlpha=cl((b-t)/.12);g.strokeStyle='#fff';g.lineWidth=5;g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=8;g.beginPath();g.arc(x,y,12,0,7);g.stroke();g.beginPath();g.moveTo(x+dx*.06,y+dy*.06);g.lineTo(x+dx*u,y+dy*u);g.stroke();g.shadowBlur=0;if(u>.7)tx(s,x+dx,y+dy+(dy<0?-20:66),62,'#fff',dx<0?'right':'left',1);g.globalAlpha=1}
function pill(t,a,b,s,y,col=OR,ic=0){if(t<a||t>b)return;g.globalAlpha=Math.min(out((t-a)/.25),cl((b-t)/.12));g.font=`italic 800 46px 'Liberation Sans',sans-serif`;const w=g.measureText(s).width+(ic?150:100);g.fillStyle='rgba(14,17,22,.86)';g.strokeStyle=col;g.lineWidth=5;g.beginPath();g.roundRect(W/2-w/2,y,w,82,41);g.fill();g.stroke();
 if(ic==1){g.fillStyle='#2fb35a';g.beginPath();g.arc(W/2-w/2+52,y+41,25,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.moveTo(W/2-w/2+40,y+42);g.lineTo(W/2-w/2+50,y+53);g.lineTo(W/2-w/2+65,y+30);g.stroke()}
 if(ic==2){g.fillStyle='#d8322a';g.beginPath();g.arc(W/2-w/2+52,y+41,25,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.moveTo(W/2-w/2+42,y+31);g.lineTo(W/2-w/2+62,y+51);g.moveTo(W/2-w/2+62,y+31);g.lineTo(W/2-w/2+42,y+51);g.stroke()}
 tx(s,W/2+(ic?30:0),y+57,46,'#fff','center',1);g.globalAlpha=1}
// yellow force arrow along screen direction from p (local) in local dir d
function arrow(t,a,b,p,d,len=170,lab='',ldx=0,ldy=-40){if(t<a||t>b)return;const[x,y]=scr(p),[x2,y2]=scr(p.map((v,i)=>v+d[i]*.3));let vx=x2-x,vy=y2-y;const n=Math.hypot(vx,vy)||1;vx/=n;vy/=n;const u=out((t-a)/.3),L=len*(u+.06*Math.sin(t*9));g.globalAlpha=cl((b-t)/.15);
 const sx=x-vx*(L+20),sy=y-vy*(L+20),ex=x-vx*20,ey=y-vy*20;g.strokeStyle='#1d1b16';g.lineWidth=30;g.lineCap='round';g.beginPath();g.moveTo(sx,sy);g.lineTo(ex-vx*20,ey-vy*20);g.stroke();g.strokeStyle=YE;g.lineWidth=20;g.beginPath();g.moveTo(sx,sy);g.lineTo(ex-vx*20,ey-vy*20);g.stroke();
 g.fillStyle=YE;g.strokeStyle='#1d1b16';g.lineWidth=5;g.beginPath();g.moveTo(ex,ey);g.lineTo(ex-vx*50-vy*34,ey-vy*50+vx*34);g.lineTo(ex-vx*50+vy*34,ey-vy*50-vx*34);g.closePath();g.stroke();g.fill();if(lab&&u>.6)tx(lab,sx+ldx,sy+ldy,58,'#fff','center',1);g.globalAlpha=1}
function curl(t,a,b,lab,cw=1){if(t<a||t>b)return;const[x,y]=scr([0,0,.4],0),R=150,u=out((t-a)/.35);g.globalAlpha=cl((b-t)/.15);const a0=-2.4,a1=a0+2.2*u;g.lineCap='round';for(const[c,w]of[['#1d1b16',30],[YE,20]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,R,a0,a1);g.stroke()}const ex=x+R*Math.cos(a1),ey=y+R*Math.sin(a1),tx_=-Math.sin(a1),ty=Math.cos(a1);g.fillStyle=YE;g.strokeStyle='#1d1b16';g.lineWidth=5;g.beginPath();g.moveTo(ex+tx_*40,ey+ty*40);g.lineTo(ex+Math.cos(a1)*32,ey+Math.sin(a1)*32);g.lineTo(ex-Math.cos(a1)*32,ey-Math.sin(a1)*32);g.closePath();g.stroke();g.fill();if(u>.6)tx(lab,x,y-R-60,58,'#fff','center',1);g.globalAlpha=1}
function flash(t,h,p){if(t<h||t>h+.6)return;const[x,y]=scr(p),u=(t-h)/.6,R=50+200*out(u);g.save();g.globalCompositeOperation='lighter';g.globalAlpha=1-u;const z=g.createRadialGradient(x,y,0,x,y,R);z.addColorStop(0,'#fff');z.addColorStop(.25,'rgba(255,220,140,.9)');z.addColorStop(1,'rgba(255,150,40,0)');g.fillStyle=z;g.beginPath();g.arc(x,y,R,0,7);g.fill();g.strokeStyle='#fff3c8';g.lineWidth=8;for(let i=0;i<8;i++){const a=i*.785+.2;g.beginPath();g.moveTo(x+Math.cos(a)*R*.4,y+Math.sin(a)*R*.4);g.lineTo(x+Math.cos(a)*R*.85,y+Math.sin(a)*R*.85);g.stroke()}g.restore()}
function pop(t,h,s,x,y,z=150){if(t<h||t>h+.95)return;const u=(t-h);g.save();g.globalAlpha=cl((.95-u)/.25);g.translate(x,y);g.rotate(-.08);g.scale(.6+.5*out(u/.18),.6+.5*out(u/.18));tx(s,0,0,z,YE,'center',1,900);g.restore()}
function meter(t,a,b){if(t<a||t>b)return;g.globalAlpha=Math.min(out((t-a)/.3),cl((b-t)/.15));const x=150,y=360,w=780,h=60;bk(W/2,y+40,520,150);g.fillStyle='rgba(14,17,22,.85)';g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.roundRect(x,y,w,h,30);g.fill();g.stroke();
 const sp=.62,v=t<KEEP?sp:sp+.36*ss((t-KEEP-.2)/4.6);g.fillStyle='#2fb35a';g.beginPath();g.roundRect(x+6,y+6,(w-12)*Math.min(v,sp),h-12,24);g.fill();if(v>sp){g.fillStyle='#e0352b';g.fillRect(x+(w-12)*sp,y+6,(w-12)*(v-sp),h-12)}
 g.fillStyle='#fff';g.fillRect(x+(w-12)*sp,y-16,8,h+32);tx('SET',x+(w-12)*sp+4,y-28,54,'#fff','center',1);tx('BOLT TORQUE',x,y+h+66,54,'#fff','left',1);if(v>sp+.05)tx('TOO TIGHT',x+w,y+h+66,54,'#ff5a4a','right',1);g.globalAlpha=1}
let CAP=[];export function setCaps(c){CAP=c}
function over(t){
 if(t<RW1){const u=out(t/.25);g.globalAlpha=Math.min(1,cl((RW1-t)/.15));tx("IT DOESN'T",W/2,330,150*(.8+.2*u),'#fff','center',1,900);tx('STOP',W/2,490,170*(.8+.2*u),OR,'center',1,900);g.globalAlpha=1;pill(t,.15,RW1,'CLICK TORQUE WRENCH',560,OR)}
 flash(t,CK0+.05,[LEND,TR0,.12]);pop(t,CK0+.05,'CLICK!',W/2+170,1120,140);
 if(t>RW1&&t<3.45){g.globalAlpha=Math.sin((t-RW1)/.55*Math.PI);tx('◀◀ REWIND',W/2,330,64,'#fff','center',1);g.globalAlpha=1}
 tag(t,4.95,6.4,'SPRING',[3.5,.2,0],60,-330);tag(t,6.15,7.55,'PIVOT BLOCK',[LEND+.09,0,.14],-60,-230);tag(t,7.2,7.95,'HEAD LEVER',[1.7,0,.15],-40,-330);
 arrow(t,9.0,9.88,[3.0,0,.05],[-1,0,0],160,'SQUEEZE',0,-70);tag(t,10.65,11.9,'YOUR SETTING',[4.05,.36,0],140,-300);
 curl(t,12.9,14.05,'BOLT FIGHTS BACK');arrow(t,14.15,15.45,[LEND,.14,.14],[0,1,0],120,'TRIES TO TIP',0,-60);arrow(t,15.6,17.85,[2.6,0,.1],[-1,0,0],170,'SPRING HOLDS',0,-70);
 pill(t,SLIP-.15,CLK+.1,'SUPER SLOW-MO',300,OR);
 flash(t,HIT,[LT.lx,LT.ly+.13,.12]);tag(t,19.1,20.4,'SLIPS',[LEND+.1,.06,.14],-50,-320);tag(t,HIT+.15,21.7,'HITS THE TUBE',[LT.lx,LT.ly+.13,.12],40,-340);pop(t,HIT+.03,'CLICK!',W/2,760,170);pop(t,CLK-.1,'CLICK!',W/2+60,900,120);
 meter(t,KEEP,RW2);pill(t,KEEP+.1,33.6,'STOP AT THE CLICK',600,'#2fb35a',1);pill(t,28.5,33.6,'NOT A BREAKER BAR',710,'#d8322a',2);
 flash(t,CK2+.05,[LEND,TR0,.12]);pop(t,CK2+.05,'CLICK!',W/2+120,900,110);
 tag(t,35.0,36.4,'LOWEST MARK',[3.95,.36,0],120,-320);tag(t,35.6,36.4,'NOT ZERO',[3.95,.36,0],120,300);
 let c=null;for(const x of CAP)if(t>=x[0]-.02&&t<x[1])c=x;if(c)tx(c[2],W/2,1452,72,'#fff','center',0,800)}
const fast=t=>(t>RW1&&t<3.45)||(t>RW2&&t<28.45)||(t>CK0&&t<CK0+.25)||(t>CK2&&t<CK2+.25)||(t>BACK&&t<DUR);
export function seek(t){t=((t%DUR)+DUR)%DUR;const n=window.PREVIEW?1:fast(t)?5:1,sh=1/30*.6;ag.globalAlpha=1;TC=t;
 for(let i=0;i<n;i++){TC=n>1?Math.max(0,Math.min(DUR-.001,t+(i/(n-1)-.5)*sh)):t;state(TC);r.shadowMap.autoUpdate=i==0;draw();ag.globalAlpha=1/(i+1);ag.drawImage(r.domElement,0,0)}
 TC=t;state(t);cam.updateProjectionMatrix();g.globalAlpha=1;g.drawImage(acc,0,0);const v=g.createRadialGradient(W/2,H*.48,H*.3,W/2,H*.5,H*.72);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=v;g.fillRect(0,0,W,H);over(t)}
window.isBlur=t=>fast(t);window.OPENER={DURATION:DUR,seek,setCaps,jpg:()=>cv.toDataURL('image/jpeg',.93),ready:true};
