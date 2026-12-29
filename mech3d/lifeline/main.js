import {r,S,cam,THREE,ring,rot,drum,pawls,springs,setPawl,lineX,scroll,pads,ringMat,flecks,draw,hot,D,W,H} from './scene.js';
// ---- timeline. Lines start at L[]; T0 of the fall in the hook and in the main slow-mo beat.
const L=[0,4.0,9.95,15.0,19.7,23.35,29.6],DUR=35.75;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lp=(a,b,u)=>a+(b-a)*u,out=x=>1-Math.pow(1-cl(x),3);
const HIT0=2.32,HIT=20.05,HIT2=32.15; // lock moments: hook, slow-mo, tug test
// lock angle: rotor angles are chosen so the pawl tips meet a tooth face
const st=30*D;
// drum speed (rad/s, clockwise = paying out)
function wSpd(t){if(t<HIT0)return 21;if(t<L[1])return 0;if(t<9.5)return 1.5*Math.sin((t-L[1])*1.75);if(t<L[3])return .12*Math.sin((t-9.5)*2.6);if(t<HIT)return .3+8.5*Math.pow(cl((t-15.3)/4.2),1.6)*(t>19.55?cl(1-(t-19.55)/.5,.06,1):1);if(t<24.9)return 0;if(t<28.6)return .34*(1-ss((t-26.9)/1.7));if(t<31.75)return .9*Math.sin((t-L[6])*2.2)*cl((31.75-t)*3);if(t<HIT2)return 6.5;if(t<32.8)return 0;if(t<34.3)return 2.6;return 2.6+18.4*ss((t-34.3)/1.3)}
const dt=1/240,TH=[0];for(let i=1;i<=DUR*240+240;i++)TH.push(TH[i-1]-wSpd((i-.5)*dt)*dt);
// snap: shift each free-spinning stretch so theta lands on a tooth at the lock moments
const at=t=>{if(t<0)return -21*t;const x=cl(t*240,0,TH.length-2),i=x|0;return lp(TH[i],TH[i+1],x-i)};
// at every close-up on the mechanism one pawl must sit at the same tooth (half turns)
const near=v=>Math.round(v/Math.PI)*Math.PI-.052;const AN=[[0,1.3,HIT0],[4.2,9.3,10.4],[15.3,19.2,HIT],[29.7,31.7,HIT2]];const EA=[];let sum=0;for(const[a,b,h]of AN){const e=near(at(h)+sum)-at(h)-sum;EA.push(e);sum+=e}
const slip0=at(24.9),slip1=at(28.6);const ringSlip=t=>t<24.9?0:t<28.6?at(t)-slip0:t<29.55?slip1-slip0:0; // brake: rotor AND toothed ring creep together
const theta=t=>at(t)+AN.reduce((s,[a,b],i)=>s+EA[i]*ss((t-a)/(b-a)),0);
// a pawl may only swing out as far as the gap in front of it allows, so it never passes through a tooth
const gapU=d=>{const R=2.55+.4*Math.sin(cl(1-d/(24.3*D))*Math.PI/2)-.07,sn=cl((R*R-4.66-.32)/4.64,-1,1);return cl((Math.asin(sn)/D+17)/65)};
const IDLE=.36;const pawlU=t=>{for(const h of[HIT0,HIT,HIT2]){if(t<h&&t>h-.9){const d=theta(t)-theta(h);if(d<24*D)return Math.max(IDLE,Math.min(1,gapU(d)+(1-gapU(0))*ss(1-d/(5*D))))}}
  if(t<HIT0)return IDLE;if(t<L[1]-.05)return 1;if(t<15.6)return 0;if(t<HIT)return IDLE*ss((t-17.6)/1.35);if(t<29.55)return 1;if(t<31.75)return 0;if(t<HIT2)return IDLE*ss((t-31.75)/.2);if(t<32.8)return 1;if(t<34.35)return 0;return IDLE*ss((t-34.35)/.9)};
// cameras: [t0,t1, from{p,l,f}, to{p,l,f}, ease]
const C=[
 [0,2.5,{p:[4.4,1.0,19.5],l:[.35,-.3,-.7],f:33},{p:[1.9,3.5,6.0],l:[.6,1.75,0],f:33},'h'],
 [2.5,4.0,{p:[1.9,3.5,6.0],l:[.6,1.75,0],f:33},{p:[4.6,.6,20.5],l:[.2,-.6,-.8],f:33},'q'],
 [4.0,6.9,{p:[12.5,1.6,15.5],l:[.7,-1.9,-1.2],f:33},{p:[14.2,1.2,10],l:[.7,-1.2,-1.2],f:33}],
 [6.9,9.95,{p:[8.8,-3.2,1.6],l:[1.8,-1.2,-1.3],f:34},{p:[8.6,.6,2.6],l:[1.8,-.5,-1.3],f:34}],
 [9.95,12.9,{p:[-1.4,3.7,5.6],l:[.55,1.55,0],f:34},{p:[1.9,3.3,4.3],l:[.75,1.45,0],f:34}],
 [12.9,15.0,{p:[-1.1,.1,3.5],l:[.75,1.15,.1],f:32},{p:[-.3,-.1,3.0],l:[.8,1.2,.1],f:32}],
 [15.0,17.35,{p:[-2.2,-1.2,10.5],l:[0,.1,0],f:34},{p:[-.6,.6,8.6],l:[0,.3,0],f:34}],
 [17.35,19.7,{p:[.5,.9,6.6],l:[.75,1.6,0],f:32},{p:[.6,1.2,5.6],l:[.85,1.75,0],f:32},'r'],
 [19.7,21.7,{p:[.2,2.7,3.3],l:[1.15,2.5,.05],f:32},{p:[.5,2.5,2.9],l:[1.2,2.55,.05],f:32}],
 [21.7,23.35,{p:[1.6,1.2,7.0],l:[.2,.7,0],f:34},{p:[1.0,.6,10.6],l:[0,.1,0],f:34}],
 [23.35,25.4,{p:[-3.0,-1.6,11.5],l:[0,-.1,0],f:34},{p:[-4.2,-.6,9.5],l:[-.8,0,0],f:34}],
 [25.4,29.6,{p:[-5.6,.9,3.9],l:[-3.05,-.3,.3],f:32},{p:[-4.7,-1.2,4.4],l:[-2.95,-.2,.3],f:32}],
 [29.6,31.75,{p:[3.6,-1.2,19.5],l:[.3,-.9,-.9],f:33},{p:[2.7,-.6,17.5],l:[.3,-.8,-.9],f:33}],
 [31.75,32.8,{p:[1.7,3.3,6.6],l:[.5,1.4,0],f:33},{p:[1.5,3.4,6.0],l:[.6,1.6,0],f:33}],
 [32.8,34.3,{p:[-1.6,.6,10.4],l:[0,.15,0],f:34},{p:[-.7,.9,9.2],l:[0,.15,0],f:34}],
 [34.3,DUR+.1,{p:[2.2,1.0,14],l:[.2,-.1,-.4],f:33},{p:[4.4,1.0,19.5],l:[.35,-.3,-.7],f:33},'s']];
let TC=null;function pose(t){rear.clippingPlanes=t>=4&&t<9.95?cut:[];const k=C.find(c=>t>=c[0]&&t<c[1])||C[C.length-1],u0=(t-k[0])/(k[1]-k[0]),u=k[4]=='q'?ss(cl(u0*1.8)):k[4]=='h'?ss((u0-.12)/.66):k[4]=='s'?ss(u0):lp(u0,ss(u0),.5),m=(a,b)=>a.map((v,i)=>lp(v,b[i],u));const p=m(k[2].p,k[3].p),l=m(k[2].l,k[3].l);let sh=0;for(const[h,a]of[[HIT0,.11],[HIT,.05],[HIT2,.05]])if(t>=h&&t<h+.55)sh+=a*Math.exp(-(t-h)*8);
  if(t<HIT0)sh+=.012;p[0]+=Math.sin(t*113)*sh;p[1]+=Math.cos(t*97)*sh;l[1]+=Math.sin(t*131)*sh*.6;if(k[4]=='r'){const a=theta(t),c=Math.cos(a),s=Math.sin(a);for(const v of[p,l]){const x=v[0],y=v[1];v[0]=x*c-y*s;v[1]=x*s+y*c}cam.up.set(-s,c,0)}else cam.up.set(0,1,0);cam.position.set(...p);cam.lookAt(...l);cam.fov=lp(k[2].f,k[3].f,u);cam.updateProjectionMatrix()}
function state(t){const th=theta(t),u=pawlU(t);rot.rotation.z=th;drum.rotation.z=th;ring.rotation.z=ringSlip(t);setPawl(u);scroll(-th*2.2/.55);
  lineX.x=2.2+(t<HIT0?Math.sin(t*61)*.03:0)+[HIT0,HIT2].reduce((a,h)=>a+(t>h&&t<h+.8?Math.sin((t-h)*70)*.09*Math.exp(-(t-h)*5):0),0);
  let f=-1;for(const h of[HIT0,HIT,HIT2])if(t>=h)f=(t-h)*(h==HIT?.55:1);flecks(f);
  const g1=t>11.4&&t<13.0?.5+.5*Math.sin((t-11.4)*7):0,g2=t>13.2&&t<15?.5+.5*Math.sin((t-13.2)*7):0;pawls.forEach(p=>{p.mat.emissive.set('#ff7a1e');p.mat.emissiveIntensity=.38*g1});springs.forEach(p=>{p.mat.emissive.set('#ff7a1e');p.mat.emissiveIntensity=.7*g2});
  const heat=t>25.2&&t<29.6?ss((t-25.4)/2.6):0;pads.forEach(p=>{p.m.emissive.set('#ff3b00');p.m.emissiveIntensity=1.5*heat});ringMat.emissive.set('#ff3b00');ringMat.emissiveIntensity=.04*heat;
  if(heat){hot.position.set(-2.62,-.75,.62);hot.intensity=5*heat}else if(f>=0&&f<.5){hot.position.set(1.4,2.6,1.2);hot.intensity=7*(1-f*2)}else hot.intensity=0;pose(TC==null||(t>=17.36&&t<19.69)?t:TC)}
// ---- overlay
const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');document.body.appendChild(cv);const acc=document.createElement('canvas');acc.width=W;acc.height=H;const ag=acc.getContext('2d');
const OR='#ff8a2a';function tx(s,x,y,z,c,al='left',it=0,wt=800){g.font=`${it?'italic ':''}${wt} ${z}px Inter,'Liberation Sans',sans-serif`;g.textAlign=al;g.textBaseline='alphabetic';g.shadowColor='rgba(0,0,0,.75)';g.shadowBlur=14;g.shadowOffsetY=3;g.fillStyle=c;g.fillText(s,x,y);g.shadowBlur=0;g.shadowOffsetY=0}
const bk=(x,y,w,h)=>{const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'rgba(8,12,18,.62)');q.addColorStop(.55,'rgba(8,12,18,.4)');q.addColorStop(1,'rgba(8,12,18,0)');g.save();g.translate(x,y);g.scale(w,h);g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()};
function stat(t,a,b,k,v,un,x=70,y=330){if(t<a||t>b)return;const u=out((t-a)/.3),o=cl((b-t)/.2);g.globalAlpha=Math.min(u,o);const X=x-40*(1-u);bk(x+300,y+50,560,210);tx('///',X,y,40,OR,'left',1);tx(k,X+66,y,42,'#fff','left',1);tx(v,X,y+118,124,'#fff','left',1);if(un){g.font="italic 800 124px Inter,'Liberation Sans',sans-serif";const w=g.measureText(v).width;tx(un,X+w+22,y+118,54,'#fff','left',1)}g.globalAlpha=1}
function meter(t,a,b,k,v){if(t<a||t>b)return;g.globalAlpha=Math.min(out((t-a)/.3),cl((b-t)/.2));bk(370,365,560,190);tx('///',70,330,40,OR,'left',1);tx(k,136,330,42,'#fff','left',1);for(let i=0;i<20;i++){g.fillStyle=i/20<v?(i>13?OR:'#fff'):'rgba(255,255,255,.22)';g.beginPath();const x=74+i*25;g.moveTo(x+10,362);g.lineTo(x+22,362);g.lineTo(x+12,418);g.lineTo(x,418);g.fill()}g.globalAlpha=1}
function tag(t,a,b,s,p,dx,dy){if(t<a||t>b)return;const q=new THREE.Vector3(...p).project(cam),x=(q.x+1)*W/2,y=(1-q.y)*H/2,u=out((t-a)/.35);g.globalAlpha=cl((b-t)/.2);g.strokeStyle='#fff';g.lineWidth=4;g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=8;g.beginPath();g.arc(x,y,11,0,7);g.stroke();g.beginPath();g.moveTo(x+dx*.06,y+dy*.06);g.lineTo(x+dx*u,y+dy*u);g.stroke();g.shadowBlur=0;if(u>.7)tx(s,x+dx,y+dy+(dy<0?-18:52),50,'#fff',dx<0?'right':'left',1);g.globalAlpha=1}
let CAP=[];export function setCaps(c){CAP=c}
function over(t){
  if(t<2.4){g.globalAlpha=cl((2.4-t)/.15);tx('FALL OFF A ROOF?',W/2,352,100,'#fff','center',1,900);g.globalAlpha=1}
  stat(t,2.45,3.95,'SELF-RETRACTING LIFELINE','LOCKED','');
  tag(t,4.6,6.85,'LIFELINE',[2.2,-4.95,-1.2],-330,130);tag(t,5.6,6.88,'DRUM',[2.72,.5,-2.15],-60,-360);
  tag(t,11.35,12.85,'PAWL',[.75,1.4,.3],120,-330);
  tag(t,13.35,14.95,'WEAK SPRING',[.72,.85,.25],-40,-430);
  tag(t,26.0,29.4,'BRAKE PAD',[-3.05,.25,.5],150,-300);
  meter(t,15.5,19.65,'DRUM SPEED',cl(.12+.9*Math.pow(cl((t-15.4)/3.9),1.5)));
  stat(t,21.75,23.3,'DRUM','LOCKED','');
  stat(t,26.1,29.4,'BRAKE','SLIPS','');
  stat(t,32.2,32.8,'TUG TEST','LOCKS','');stat(t,32.95,34.4,'NO LOCK','DON’T USE','');
  let c=null;for(const x of CAP)if(t>=x[0]-.02&&t<x[1])c=x;if(c)tx(c[2],W/2,1452,66,'#fff','center',0,800)}
export function seek(t){t=((t%DUR)+DUR)%DUR;const spd=Math.abs(wSpd(t)),n=t>=17.35&&t<19.7?16:spd>12?8:spd>3?5:1,sh=1/30*.55;ag.globalAlpha=1;
  TC=t;for(let i=0;i<n;i++){state(t+(n>1?(i/(n-1)-.5)*sh:0));if(window.FAST&&n>1)cam.setViewOffset(W,H,[-.375,.125,-.125,.375,-.25,.25,0,.44][i%8],[.125,.375,-.375,-.125,-.44,0,.25,-.25][i%8],W,H);else cam.clearViewOffset();draw();ag.globalAlpha=1/(i+1);ag.drawImage(r.domElement,0,0)}
  state(t);g.globalAlpha=1;g.drawImage(acc,0,0);const v=g.createRadialGradient(W/2,H*.48,H*.3,W/2,H*.5,H*.72);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=v;g.fillRect(0,0,W,H);over(t)}
window.isBlur=t=>Math.abs(wSpd(t))>3;window.OPENER={DURATION:DUR,seek,setCaps,jpg:()=>cv.toDataURL('image/jpeg',.93),ready:true};
