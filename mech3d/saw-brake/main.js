import {r,S,cam,THREE,W,H,D,M,P,Q,TOP,DY,arm,A,blade,sig,led,setBrake,burr,wireM,wires,dog,nick,board,woodM,drops,guard,hot,spark,chips,dust,burst,stream,draw} from './scene.js';
const DUR=41.7,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lp=(a,b,u)=>a+(b-a)*u,out=x=>1-Math.pow(1-cl(x),3);
// key moments
const HIT0=2.95,CUT1=3.93,TOUCH=13.55,BURN=15.95,FIRE=19.42,BITE=19.72,STOP=24.42,DROP=29.12,RESET=36.2;
function wSpd(t){if(t<HIT0+.03)return 22;if(t<CUT1)return 0;if(t<7.9)return 2.2;if(t<9.85)return 9;if(t<12.6)return lp(6,1.3,ss((t-9.85)/1.6));if(t<TOUCH)return .7;if(t<BURN)return .05;if(t<BITE)return .22;if(t<STOP)return .02+.2*Math.pow(1-(t-BITE)/(STOP-BITE),.7);if(t<RESET)return 0;return lp(6,22,ss((t-39)/2))}
const TH=[0];for(let i=1;i<=(DUR+1)*240;i++)TH.push(TH[i-1]-wSpd((i-.5)/240)/240);const th0=t=>{const x=cl(t*240,0,TH.length-2),i=x|0;return lp(TH[i],TH[i+1],x-i)},ph=(()=>{const T=10*D,w=3.9*D-th0(TOUCH+.05);return w-Math.floor(w/T)*T})(),theta=t=>th0(t)+ph;
const drop=t=>t<CUT1?ss((t-HIT0-.05)/.13):t<DROP?0:t<RESET?(()=>{const u=cl((t-DROP)/.42);return u<1?u*u*(2.2-1.2*u):1+.03*Math.exp(-(t-DROP-.42)*7)*Math.sin((t-DROP-.42)*26)*-1})():0;
const brakeU=t=>t<CUT1?cl((t-HIT0)/.04):t<BURN+.06?0:t<FIRE?.34*out((t-BURN-.06)/1.6)+.02*Math.max(0,Math.sin((t-BURN)*30))*Math.exp(-(t-BURN)*4):t<RESET?(t<BITE?.34+.38*Math.pow((t-FIRE)/(BITE-FIRE),1.6):.72+.28*out((t-BITE)/2.2)):0;
const broke=t=>t<CUT1?cl((t-HIT0)/.03):t<BURN?0:t<RESET?out((t-BURN)/.25):0;
const dogX=t=>t<HIT0?lp(3.15,2.02,Math.pow(t/HIT0,1.15)):t<CUT1?2.02+.1*out((t-HIT0)/.2):t<9.85?9:t<TOUCH?(t<12.2?lp(4.0,2.5,ss((t-9.85)/2.35)):lp(2.5,2.02,ss((t-12.2)/(TOUCH-12.2)))):t<RESET?2.02+(t>DROP?.08*out((t-DROP)/.3):0):20;
const boardX=t=>t>=7.7&&t<9.85?lp(2.9,-1.7,(t-7.7)/2.15):t>=37.6?lp(4.4,2.12,Math.pow(cl((t-37.6)/(DUR-37.6)),.62)):30;
const loc=(x,y,z,t)=>{const a=-36*D*drop(t),X=x-P[0],Y=y-P[1];return[P[0]+X*Math.cos(a)-Y*Math.sin(a),P[1]+X*Math.sin(a)+Y*Math.cos(a),z]};
// cameras: [t0,t1,from,to,ease,local-to-arm]
const f=(p,l,v=33)=>({p,l,f:v});
const C=[
 [0,HIT0,f([6.2,5.0,16.0],[1.55,.55,0]),f([5.2,3.6,10.6],[1.6,1.1,0]),'l'],
 [HIT0,CUT1,f([5.2,3.6,10.6],[1.6,1.1,0]),f([5.6,4.0,14.4],[1.2,.2,0]),'q'],
 [CUT1,5.95,f([-5.5,2.6,11.5],[-.2,.1,0]),f([-3.0,1.6,10],[0,.1,0])],
 [5.95,7.9,f([1.6,1.5,6.2],[.25,.3,0],32),f([2.6,2.5,5.6],[.6,1.1,0],32)],
 [7.9,9.85,f([6.4,3.9,9.6],[2.0,1.0,-.3]),f([5.2,3.4,8.8],[1.7,1.05,-.3])],
 [9.85,11.6,f([7.4,3.9,9.6],[2.9,1.1,0]),f([6.2,3.2,7.4],[2.75,1.25,0])],
 [11.6,13.3,f([4.6,2.8,5.4],[2.6,1.35,0],32),f([4.0,2.5,4.4],[2.45,1.38,0],32)],
 [13.3,14.95,f([3.2,2.3,3.6],[2.2,1.32,0],32),f([2.8,2.1,3.1],[2.12,1.32,0],32)],
 [14.95,17.42,f([-4.6,-.4,4.3],[-3.75,-1.2,0],32),f([-4.05,-1.05,2.5],[-3.8,-1.5,.1],32)],
 [17.42,19.3,f([-5.2,-.3,3.9],[-3.95,-.95,0],33),f([-4.7,-.1,4.6],[-3.7,-.8,0],33)],
 [19.3,22.7,f([-4.2,.6,6.2],[-3.1,-.6,0],33),f([-3.1,-.2,4.6],[-2.75,-.65,0],33),'q'],
 [22.7,24.4,f([-1.3,-.5,2.6],[-2.3,-.72,.05],32),f([-1.55,-.35,2.2],[-2.33,-.75,.05],32)],
 [24.4,26.95,f([-2.0,.3,6.0],[-2.35,-.45,0],33),f([-1.6,.9,10.6],[-1.6,-.15,0],33),'q'],
 [26.95,29.05,f([5.0,2.8,18.5],[-.9,-.5,0]),f([4.0,2.4,17.2],[-.95,-.55,0])],
 [29.05,31.3,f([4.0,2.4,17.2],[-.95,-.55,0]),f([3.0,1.9,17.6],[-.9,-1.1,0]),'q'],
 [31.3,33.95,f([-1.2,.3,4.4],[-2.55,-.7,0],33),f([-1.7,-.2,3.2],[-2.45,-.75,0],33),'',1],
 [33.95,RESET,f([-.6,2.5,5.6],[2.0,1.1,0],33),f([.35,2.0,3.3],[2.25,1.38,0],32),'q'],
 [RESET,37.85,f([-3.4,3.6,17.5],[0,.9,0]),f([-.6,3.6,16],[0,1.0,0])],
 [37.85,DUR+.1,f([5.4,3.0,8.6],[2.9,1.15,-.3]),f([6.2,5.0,16.0],[1.55,.55,0]),'s']];
function pose(t){const k=C.find(c=>t>=c[0]&&t<c[1])||C[C.length-1],u0=(t-k[0])/(k[1]-k[0]),e=k[4],u=e=='q'?out(u0*1.5):e=='l'?lp(u0,u0*u0,.6):e=='s'?ss(u0):lp(u0,ss(u0),.5),m=(a,b)=>a.map((v,i)=>lp(v,b[i],u));let p=m(k[2].p,k[3].p),l=m(k[2].l,k[3].l);if(k[5]){p=loc(...p,t);l=loc(...l,t)}
 let sh=0;for(const[h,a]of[[HIT0,.16],[BITE,.045],[STOP,.05],[DROP+.36,.12]])if(t>=h&&t<h+.55)sh+=a*Math.exp(-(t-h)*8);if(t<HIT0)sh+=.008;p[0]+=Math.sin(t*113)*sh;p[1]+=Math.cos(t*97)*sh;l[1]+=Math.sin(t*131)*sh*.6;cam.position.set(...p);cam.lookAt(...l);cam.fov=lp(k[2].f,k[3].f,u);cam.updateProjectionMatrix()}
const touched=t=>(t>=HIT0&&t<CUT1)||(t>=TOUCH&&t<RESET);
function state(t){arm.rotation.z=-36*D*drop(t);blade.rotation.z=theta(t);const u=brakeU(t),bk=broke(t);setBrake(u,bk);burr.visible=u>.74;burr.scale.setScalar(1);burr.children.forEach((o,i)=>o.visible=(u-.72)/.28>i/36);
 dog.position.set(dogX(t),DY,0);nick.visible=(t>HIT0+.1&&t<CUT1)||(t>20&&t<RESET);dog.visible=dogX(t)<8;board.position.x=boardX(t);board.visible=boardX(t)<9;const wet=t>30;woodM.color.set(wet?'#5a3d28':'#ffffff');woodM.roughness=wet?.12:.8;woodM.clearcoat=wet?1:0;drops.forEach(d=>d.visible=wet);
 guard.visible=t>=RESET;guard.position.set(0,TOP+.05+3.2*(1-out((t-RESET-.05)/.55))+.66*ss((3.25-boardX(t))/.6),0);
 const heat=t>=15.05&&t<BURN+.5?(t<BURN?ss((t-15.05)/.8):1-(t-BURN)/.5):0;wireM.emissiveIntensity=5*heat;hot.intensity=0;if(heat){hot.position.set(-3.83,-1.45,.55);hot.color.set('#ff6a1e');hot.intensity=3.5*heat}
 const red=touched(t);led.emissive.set(red?'#ff2a10':'#2bff7a');led.color.set(red?'#a10':'#0a4');
 const on=t<HIT0?.0:t>=4.6&&t<7.95?1:t>=7.95&&t<TOUCH?.75:0;sig.forEach((o,i)=>{const q=((t*.75+i/3)%1);o.scale.setScalar(.65+q*1.5);o.material.opacity=on*.75*Math.sin(q*Math.PI)});
 // bits
 if(t<CUT1){burst(spark,t-HIT0,-2.3,-.6,.1,60*D,3.2,6,.5);burst(chips,t-HIT0,-2.3,-.6,.2,90*D,2.6,4,.7)}else{burst(spark,t<BURN+1.4?(t-BURN)*.6:t<RESET?(t-STOP)*.6:-1,...(t<BURN+1.4?[-3.83,-1.55,.2]:[-2.3,-.75,.1]),90*D,t<BURN+1.4?6.2:3,t<BURN+1.4?1.1:2.4,.45);const c=(t-BITE)*.35;if(t>=BITE&&t<BITE+3.2)burst(chips,c,-2.42,-.65,.12,110*D,2.6,1.3,.9);else chips.im.visible=false}
 stream(dust,t,t>=8.05&&t<9.85?1:0,2.05,TOP+.25,.02,-60*D,1.0,4.2,.55);pose(TC??t)}
// ---- overlay
const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');document.body.appendChild(cv);const acc=document.createElement('canvas');acc.width=W;acc.height=H;const ag=acc.getContext('2d');let TC=null;
const OR='#ff8a2a';function tx(s,x,y,z,c,al='left',it=0,wt=800){g.font=`${it?'italic ':''}${wt} ${z}px Inter,'Liberation Sans',sans-serif`;g.textAlign=al;g.textBaseline='alphabetic';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=14;g.shadowOffsetY=3;g.lineJoin='round';g.lineWidth=z*.09;g.strokeStyle='rgba(8,10,14,.55)';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y);g.shadowBlur=0;g.shadowOffsetY=0}
const bk=(x,y,w,h)=>{const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'rgba(8,12,18,.66)');q.addColorStop(.55,'rgba(8,12,18,.42)');q.addColorStop(1,'rgba(8,12,18,0)');g.save();g.translate(x,y);g.scale(w,h);g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()};
function stat(t,a,b,k,v,x=90,y=330){if(t<a||t>b)return;const u=out((t-a)/.22),o=cl((b-t)/.12);g.globalAlpha=Math.min(u,o);const X=x-40*(1-u);bk(x+320,y+60,600,220);tx('///',X,y,46,OR,'left',1);tx(k,X+74,y,48,'#fff','left',1);tx(v,X,y+128,128,'#fff','left',1);g.globalAlpha=1}
// live readout of the signal on the blade
function wave(t,a,b,amp,note,col){if(t<a||t>b)return;const u=out((t-a)/.25);g.globalAlpha=Math.min(u,cl((b-t)/.12));bk(440,400,640,260);tx('///',90,320,46,OR,'left',1);tx('BLADE SIGNAL',164,320,48,'#fff','left',1);g.lineWidth=9;g.lineJoin='round';g.strokeStyle=col;g.shadowColor=col;g.shadowBlur=16;g.beginPath();for(let x=0;x<=720;x+=6){const ph=(x/60-t*7),s=Math.tanh(4*Math.sin(ph*Math.PI/1.5)),A=typeof amp=='function'?amp(x/720):amp;g.lineTo(90+x*u,430-s*52*A)}g.stroke();g.shadowBlur=0;if(note)tx(note,90,570,64,col,'left',1);g.globalAlpha=1}
function tag(t,a,b,s,p,dx,dy,arml){if(t<a||t>b)return;const q=new THREE.Vector3(...(arml?loc(...p,t):p)).project(cam),x=(q.x+1)*W/2,y=(1-q.y)*H/2,u=out((t-a)/.28);g.globalAlpha=cl((b-t)/.12);g.strokeStyle='#fff';g.lineWidth=5;g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=8;g.beginPath();g.arc(x,y,12,0,7);g.stroke();g.beginPath();g.moveTo(x+dx*.06,y+dy*.06);g.lineTo(x+dx*u,y+dy*u);g.stroke();g.shadowBlur=0;if(u>.7)tx(s,x+dx,y+dy+(dy<0?-20:66),62,'#fff',dx<0?'right':'left',1);g.globalAlpha=1}
let CAP=[];export function setCaps(c){CAP=c}
function over(t){
 if(t<HIT0){tx('IT CAN',W/2,330,150,'#fff','center',1,900);tx('FEEL YOU',W/2,470,150,OR,'center',1,900)}
 stat(t,HIT0+.12,CUT1,'BLADE','GONE');
 wave(t,4.7,7.9,1,'','#62d2ff');wave(t,7.95,9.83,.93+.05*Math.sin(t*19),'DRY WOOD: NO CHANGE','#62d2ff');
 const dr=ss((t-14.0)/.35);wave(t,11.7,14.95,1-.82*dr,t>14.2?'READS AS SKIN!':'',t>14.15?'#ff5a3a':'#62d2ff');
 if(t>=TOUCH+.04&&t<TOUCH+.75){const q=new THREE.Vector3(2.03,1.45,.12).project(cam),x=(q.x+1)*W/2,y=(1-q.y)*H/2,u=(t-TOUCH-.04)/.71,R=60+230*out(u);g.save();g.globalCompositeOperation='lighter';g.globalAlpha=1-u;const z=g.createRadialGradient(x,y,0,x,y,R);z.addColorStop(0,'#fff');z.addColorStop(.2,'rgba(140,220,255,.9)');z.addColorStop(1,'rgba(60,150,255,0)');g.fillStyle=z;g.beginPath();g.arc(x,y,R,0,7);g.fill();g.strokeStyle='#d8f4ff';g.lineWidth=7;for(let i=0;i<7;i++){const a=i*.9+.3,k=(i*37%11)/11;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a+.18)*R*.45,y+Math.sin(a+.18)*R*.45);g.lineTo(x+Math.cos(a-.08)*R*(.65+.4*k),y+Math.sin(a-.08)*R*(.65+.4*k));g.stroke()}g.restore()}
 tag(t,15.1,16.1,'FUSE WIRE',[-3.83,-1.58,.2],-30,-560);
 tag(t,17.6,19.25,'SPRING',[-3.95,-.72,.3],70,-330);
 tag(t,20.3,22.6,'ALUMINUM',[-2.95,-.55,.3],-20,-470);
 stat(t,24.45,26.9,'STOPS IN UNDER','5 MS');
 tag(t,34.55,36.15,'JUST A NICK',[2.13,1.52,.12],-60,-330);
 if(t>=TOUCH+.05&&t<STOP){g.globalAlpha=Math.min(out((t-TOUCH-.05)/.25),cl((STOP-t)/.1));g.fillStyle='rgba(14,17,22,.82)';g.strokeStyle=OR;g.lineWidth=5;g.beginPath();g.roundRect(W/2-245,152,490,82,41);g.fill();g.stroke();g.globalAlpha*=.7+.3*Math.sin(t*5);g.fillStyle=OR;g.beginPath();g.arc(W/2-198,193,13,0,7);g.fill();g.globalAlpha=1;tx('SUPER SLOW-MO',W/2+22,209,46,'#fff','center',1)}
 stat(t,29.3,31.2,'BLADE','DROPS');
 stat(t,31.7,33.9,'BRAKE + BLADE','TOAST');
 stat(t,36.4,37.8,'ALWAYS','GUARD ON');stat(t,38.75,41.45,'SOAKED WOOD','FOOLS IT');
 let c=null;for(const x of CAP)if(t>=x[0]-.02&&t<x[1])c=x;if(c)tx(c[2],W/2,1452,72,'#fff','center',0,800)}
export function seek(t){t=((t%DUR)+DUR)%DUR;const spd=wSpd(t),dropFast=(t>HIT0&&t<HIT0+.25),n=window.PREVIEW?1:dropFast?6:spd>12?8:spd>5?5:spd>1?3:1,sh=1/30*.6;ag.globalAlpha=1;TC=t;
 for(let i=0;i<n;i++){state(n>1?Math.max(0,Math.min(DUR-.001,t+(i/(n-1)-.5)*sh)):t);if(n>2)cam.setViewOffset(W,H,[-.375,.125,-.125,.375,-.25,.25,0,.44,-.44,.06][i%10],[.125,.375,-.375,-.125,-.44,0,.25,-.25,.44,-.06][i%10],W,H);else cam.clearViewOffset();r.shadowMap.autoUpdate=i==0;draw();ag.globalAlpha=1/(i+1);ag.drawImage(r.domElement,0,0)}
 cam.clearViewOffset();cam.updateProjectionMatrix();g.globalAlpha=1;g.drawImage(acc,0,0);const v=g.createRadialGradient(W/2,H*.48,H*.3,W/2,H*.5,H*.72);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=v;g.fillRect(0,0,W,H);over(t)}
window.isBlur=t=>wSpd(t)>1||(t>HIT0&&t<HIT0+.25);window.OPENER={DURATION:DUR,seek,setCaps,jpg:()=>cv.toDataURL('image/jpeg',.93),ready:true};
