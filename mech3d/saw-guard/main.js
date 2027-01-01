import {r,S,cam,THREE,W,H,D,M,add,ext,box,cyl,steel,cv,wear,draw} from './base.js';
// HOW A CIRCULAR SAW'S LOWER GUARD SNAPS BACK (mech3d/circular-saw-guard, Dec 30 2026)
const DUR=53.5,RDUR=41.1,WA=[[0,0],[1.725,1.9],[2.9,3.4],[7.05,8.0],[10.7,11.9],[15.9,11.91],[21.0,15.1],[24.6,17.7],[27.7,17.71],[32.2,23.0],[35.8,26.1],[37.0,27.3],[38.37,28.46],[39.0,29.2],[40.4,30.0],[46.5,34.2],[51.3,38.6],[53.5,41.1]],cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lp=(a,b,u)=>a+(b-a)*u,out=x=>1-Math.pow(1-cl(x),3);
// voice line starts (starts.json)
const L=[0,3.0,7.3,11.3,16.5,21.0,24.6,27.7,32.2,35.8,41.4,46.9,50.5];
// ---------------- materials
let sd=21;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const grain=cv(1024,512,(g,w,h)=>{g.fillStyle='#d2a76a';g.fillRect(0,0,w,h);for(let i=0;i<140;i++){const y=rnd()*h,a=3+rnd()*10,p=rnd()*6,v=rnd();g.strokeStyle=v>.5?`rgba(130,80,35,${.12+rnd()*.3})`:`rgba(245,215,165,${.1+rnd()*.25})`;g.lineWidth=.8+rnd()*3.5;g.beginPath();for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x/190+p)*a);g.stroke()}for(let i=0;i<5;i++){const x=rnd()*w,y=rnd()*h;g.fillStyle='rgba(110,60,25,.35)';g.beginPath();g.ellipse(x,y,16+rnd()*10,7,0,0,7);g.fill()}});
grain.colorSpace=THREE.SRGBColorSpace;
const wood=(rx,ry)=>{const t=grain.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return new THREE.MeshStandardMaterial({map:t,roughness:.78,bumpMap:wear,bumpScale:.5})};
M.wood=wood(.6,.35);M.woodE=new THREE.MeshStandardMaterial({color:'#c9965a',roughness:.85,bumpMap:wear,bumpScale:1.5});
M.ply=wood(.25,.5);M.ply.color.set('#b98c58');
M.guardY=new THREE.MeshPhysicalMaterial({color:'#f2b705',roughness:.42,clearcoat:.5,clearcoatRoughness:.3,metalness:.1,roughnessMap:wear,bumpMap:wear,bumpScale:.3});
M.alu=steel('#4f565d',.88,{envMapIntensity:.4,metalness:.25});M.alu2=steel('#565d64',.85,{envMapIntensity:.4,metalness:.3});M.carb=steel('#4a4f55',.45);M.chrome2=steel('#aab1b7',.32);
M.floor=new THREE.MeshStandardMaterial({color:'#4b4f54',roughness:.92,bumpMap:wear,bumpScale:2});
M.dust=new THREE.MeshStandardMaterial({color:'#e6c48e',roughness:1});M.groove=new THREE.MeshStandardMaterial({color:'#3b2716',roughness:1});
M.horse=new THREE.MeshStandardMaterial({color:'#b5874f',roughness:.8,bumpMap:wear,bumpScale:1});
M.cord=new THREE.MeshStandardMaterial({color:'#1d2024',roughness:.6});
const sector=(r0,r1,a0,a1)=>{const s=new THREE.Shape();if(r0<=0){s.moveTo(0,0);s.absarc(0,0,r1,a0,a1,false);s.closePath();return s}s.absarc(0,0,r1,a0,a1,false);s.absarc(0,0,r0,a1,a0,true);s.closePath();return s};
const ring=(r0,r1)=>{const s=new THREE.Shape();s.absarc(0,0,r1,0,Math.PI*2,false);const h=new THREE.Path();h.absarc(0,0,r0,0,Math.PI*2,true);s.holes.push(h);return s};
const ex=(p,s,m,z0,z1,b=.006,cs=64)=>add(p,ext(s,z1-z0,Math.min(b,(z1-z0)/3),cs),m,0,0,z0);
// ---------------- world: floor, sawhorses, board, bench
const YT=-0.47,YB=-0.89,X0=0.4,BW=1.53;
{const f=add(S,new THREE.PlaneGeometry(60,60),M.floor,0,-8.4,0);f.rotation.x=-Math.PI/2}
export const horses=new THREE.Group();S.add(horses);
for(const z of[-0.8,-3.4]){box(horses,M.horse,-1.6,3.6,YB-.35,YB,z-.17,z+.17);for(const x of[-1.4,3.4])for(const s of[-1,1]){const l=add(horses,new THREE.BoxGeometry(.2,8,.24),M.horse,x,YB-.35-3.9,z+s*.5);l.rotation.x=s*.13}}
export const keeper=new THREE.Group();S.add(keeper);box(keeper,M.wood,X0,X0+BW,YB,YT,-5,-.016);
export const offc=new THREE.Group();S.add(offc);const offIn=new THREE.Group();offc.add(offIn);offc.position.set(0,YB,.016);box(offIn,M.wood,X0,X0+BW,0,YT-YB,0,.9);
const bridge=box(S,M.woodE,0,1,YB,YT,-.016,.016);
export const bench=new THREE.Group();S.add(bench);box(bench,M.ply,-4,3.5,YT-.22,YT,-2.6,1.9);box(bench,M.horse,-3.8,3.3,YT-.6,YT-.22,1.5,1.7);
M.groove.color.set('#120c07');const groove=box(bench,M.groove,0,1,YT-.001,YT+.004,-.05,.05);const gd=[box(bench,M.dust,0,1,YT-.001,YT+.012,.05,.11),box(bench,M.dust,0,1,YT-.001,YT+.012,-.11,-.05)];
// ---------------- the saw (SAW group: origin = arbor, blade plane z=0, +x = cutting direction)
export const SAW=new THREE.Group();S.add(SAW);
// base plate (shoe) with the blade slot
box(SAW,M.alu,-1.45,1.25,-.47,-.43,-1.05,-.14);box(SAW,M.alu,-1.45,1.25,-.47,-.43,.14,.3);box(SAW,M.alu,1.14,1.25,-.47,-.43,-.14,.14);box(SAW,M.alu,-1.45,-1.14,-.47,-.43,-.14,.14);
// motor + gearbox + D-handle, rebuilt Jan 1 2027 so it reads as a circular saw from every side
const MX=-.22,MY=.28,MR=.46;
{cyl(SAW,M.shell,MR,.95,MX,MY,-.77,64);// motor housing (orange), axis parallel to the arbor
 cyl(SAW,M.shell,MR*.93,.1,MX,MY,-1.28,64);const ec=cyl(SAW,M.alu2,MR*.8,.08,MX,MY,-1.35,64);for(let i=0;i<6;i++){const v=box(SAW,M.dark,-.25,.25,-.015,.015,-1.4,-1.38);v.position.x=MX;v.position.y=MY-.2+i*.08}// end cap
  for(const a of[30,210]){const bc=cyl(SAW,M.grip,.09,.1,MX+Math.cos(a*D)*.3,MY+Math.sin(a*D)*.3,-1.4,20)}// brush caps
 for(let i=0;i<10;i++){const a=(200+i*14)*D;const v=box(SAW,M.dark,-.018,.018,-.06,.06,-.02,.02);v.position.set(MX+Math.cos(a)*(MR+.002),MY+Math.sin(a)*(MR+.002),-1.1);v.rotation.z=a}// side vents
 cyl(SAW,M.alu2,.36,.18,-.05,.1,-.24,48);cyl(SAW,M.alu2,.3,.06,0,0,-.15,40);// gearbox
 box(SAW,M.alu2,-.55,.35,-.43,-.12,-.75,-.16);}
// D-handle: orange loop rising out of the motor housing, black rubber grip, trigger underneath, front knob
const tube=(pts,R,m,n=80)=>{const cu=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));return add(SAW,new THREE.TubeGeometry(cu,n,R,20),m)};
const HZ=-.5;
tube([[-.5,.66,HZ],[-.95,.9,HZ],[-1.22,1.12,HZ],[-1.15,1.3,HZ],[-.75,1.36,HZ],[-.2,1.3,HZ],[.18,1.08,HZ],[.2,.8,HZ],[.1,.66,HZ]],.12,M.shell);
{const g=tube([[-1.2,1.22,HZ],[-1.05,1.34,HZ],[-.7,1.38,HZ],[-.3,1.33,HZ]],.135,M.grip,40);}
{const b=add(SAW,new THREE.CylinderGeometry(.2,.32,.75,32),M.shell,-.22,.62,HZ+.02);b.rotation.z=Math.PI/2;b.scale.set(1,1,.75)}
export const GRIP={c:[-.6,1.6,HZ],a:-.1};
export const trig=add(SAW,new THREE.BoxGeometry(.09,.24,.1),M.grip,-.55,1.14,HZ);trig.rotation.z=-.5;
{const kp=add(SAW,new THREE.CylinderGeometry(.09,.13,.42,20),M.shell,.42,.78,-.72);kp.rotation.z=-.35;const kn=add(SAW,new THREE.SphereGeometry(.2,24,16),M.grip,.52,1.02,-.72);kn.scale.set(1.15,.75,1.15);
 const cu=new THREE.CatmullRomCurve3([[-1.22,1.12,HZ],[-1.5,.9,HZ-.05],[-1.9,.5,-.8],[-2.8,-.2,-1.0],[-4,-.5,-1.2],[-7,-1.5,-2]].map(p=>new THREE.Vector3(...p)));add(SAW,new THREE.TubeGeometry(cu,60,.045,10),M.cord);
 const sr=add(SAW,new THREE.CylinderGeometry(.06,.045,.3,16),M.grip,-1.33,1.02,HZ);sr.rotation.z=.9;}
// upper guard (fixed): rim, inner wall, feet, spring anchor bar
const UA0=-16*D,UA1=196*D;
ex(SAW,sector(1.10,1.15,UA0,UA1),M.alu,-.15,.17);ex(SAW,sector(0,1.15,UA0,UA1),M.alu,-.15,-.12);
box(SAW,M.alu,1.0,1.2,-.43,-.3,-.22,-.14);box(SAW,M.alu,-1.2,-1.0,-.43,-.3,-.22,-.14);
const PA=118*D,PR=.64;{const b=add(SAW,new THREE.BoxGeometry(.5,.07,.03),M.alu2,0,0,.15);b.position.set(Math.cos(PA)*.87,Math.sin(PA)*.87,.15);b.rotation.z=PA;cyl(SAW,M.chrome2,.03,.06,Math.cos(PA)*PR,Math.sin(PA)*PR,.145,16)}
// cover (outer wall, pops off) with arrow decal + screws
export const cover=new THREE.Group();SAW.add(cover);const CM=M.alu.clone(),CM2=M.alu2.clone(),CS=M.chrome2.clone();ex(cover,sector(0,1.15,UA0,UA1),CM,.17,.2);cyl(cover,CM2,.2,.05,0,0,.22,40);
const screws=[];for(const a of[30,150,90])screws.push(cyl(S,CS,.04,.02,Math.cos(a*D)*.95,Math.sin(a*D)*.95,.205,16));screws.forEach(o=>{S.remove(o);SAW.add(o)});
{const s=new THREE.Shape();const a0=40*D,a1=120*D,R0=.78,R1=.9;s.absarc(0,0,R1,a0,a1,false);s.lineTo(Math.cos(a1+.12)*.84,Math.sin(a1+.12)*.84);s.lineTo(Math.cos(a1)*(R0-.05),Math.sin(a1)*(R0-.05));s.absarc(0,0,R0,a1,a0,true);s.closePath();const CD=M.dark.clone();const m=add(cover,new THREE.ShapeGeometry(s,24),CD,0,0,.201);m.castShadow=false;window.CMS=[CM,CM2,CD,CS]}
// blade: plate + 24 teeth with carbide tips, paint mark; and a blur disc for speed
export const blade=new THREE.Group();SAW.add(blade);
{const s=new THREE.Shape();const n=24;for(let k=0;k<n;k++){const a=k/n*Math.PI*2,da=Math.PI*2/n;const p=(r,b)=>[r*Math.cos(b),r*Math.sin(b)];if(k==0)s.moveTo(...p(.93,a));else s.lineTo(...p(.93,a));s.lineTo(...p(1.0,a+da*.12));s.lineTo(...p(.985,a+da*.45));s.absarc(0,0,.93,a+da*.6,a+da,false)}
 const h=new THREE.Path();h.absarc(0,0,.05,0,7,true);s.holes.push(h);add(blade,ext(s,.022,.003,6),M.blade,0,0,-.011);
 for(let k=0;k<24;k++){const a=k/24*Math.PI*2+Math.PI*2/24*.1;const t=box(blade,M.carb,-.014,.014,-.022,.022,-.016,.016);t.position.set(Math.cos(a)*.985,Math.sin(a)*.985,0);t.rotation.z=a}
 box(blade,M.bolt,.3,.55,-.025,.025,.011,.013);
 cyl(blade,M.chrome2,.16,.03,0,0,.026,40);cyl(blade,M.chrome2,.09,.07,0,0,.07,6);}
const blurT=cv(512,512,(g,w,h)=>{const c=w/2;const q=g.createRadialGradient(c,c,0,c,c,c);q.addColorStop(0,'rgba(92,97,103,1)');q.addColorStop(.9,'rgba(80,85,92,1)');q.addColorStop(.93,'rgba(110,114,120,.9)');q.addColorStop(.97,'rgba(90,94,100,.6)');q.addColorStop(1,'rgba(90,94,100,0)');g.fillStyle=q;g.fillRect(0,0,w,h);g.strokeStyle='rgba(255,255,255,.05)';for(let R=40;R<230;R+=9){g.lineWidth=1;g.beginPath();g.arc(c,c,R,0,7);g.stroke()}});
blurT.wrapS=blurT.wrapT=THREE.ClampToEdgeWrapping;
const blurM=new THREE.MeshStandardMaterial({map:blurT,transparent:true,metalness:.15,roughness:.7,color:'#8a8f96',depthWrite:false});
export const blur=new THREE.Group();SAW.add(blur);for(const z of[.0125,-.0125]){const d=add(blur,new THREE.CircleGeometry(1.0,96),blurM,0,0,z);d.castShadow=false;if(z<0)d.rotation.y=Math.PI}
// lower guard (rotates about the arbor): rim, two side walls, arm + hub ring, spring hook
const LA0=-160*D,LA1=-22*D;
export const LG=new THREE.Group();SAW.add(LG);
ex(LG,sector(1.04,1.08,LA0,LA1),M.guardY,-.07,.07);ex(LG,sector(.72,1.08,LA0,LA1),M.guardY,.07,.095);ex(LG,sector(.24,1.08,LA0,LA1),M.guardY,-.095,-.07);
ex(LG,sector(.17,.76,-104*D,-76*D),M.guardY,.095,.12);
export const hubR=ex(LG,ring(.17,.25),M.brass,.095,.13,.004);
ex(LG,ring(.2,.66),M.arm,.075,.088,.003);const HA=-90*D;cyl(LG,M.chrome2,.022,.05,Math.cos(HA+.5)*.26,Math.sin(HA+.5)*.26,.145,12);
// coil (clock) spring between the hub ring and the anchor pin; rebuilt each frame
const spr=add(SAW,new THREE.BufferGeometry(),steel('#f07a1f',.35));spr.castShadow=true;let lastS=-1;
class Sp extends THREE.Curve{constructor(th){super();this.th=th}getPoint(u){const T=(179.4+360)*D+this.th,r=.28+(.6-.28)*u,ph=PA-(1-u)*T,z=0;
 // ends bend into the hook / pin
 return new THREE.Vector3(r*Math.cos(ph),r*Math.sin(ph),z)}}
const HK0=HA+.5;// hook angle at rest
// ---------------- hand on the grip (gloved), sleeve off frame
export const hand=new THREE.Group();SAW.add(hand);{const GRr=.245+.01,fr=.085,hs=new THREE.Group();hand.add(hs);hs.scale.setScalar(.55);
 for(let i=0;i<4;i++){const x=-.27+i*.18,len=[.95,1.02,1.0,.88][i]*Math.PI;const tor=add(hs,new THREE.TorusGeometry(GRr+fr,fr,10,28,len),M.glove,x,0,0);tor.rotation.set(0,Math.PI/2,0);
  add(hs,new THREE.SphereGeometry(fr*1.02,14,10),M.glove,x,(GRr+fr)*Math.sin(len),(GRr+fr)*Math.cos(len))}
 const palm=add(hs,new THREE.CapsuleGeometry(.13,.5,6,14),M.glove,0,.08,-.38);palm.rotation.set(0,0,Math.PI/2);palm.scale.set(1,1,1.3);
 const th=add(hs,new THREE.CapsuleGeometry(.06,.28,6,12),M.glove,.36,.27,.17);th.rotation.set(.5,0,Math.PI/2-.25);
 const cf=add(hs,new THREE.CylinderGeometry(.21,.23,.36,24),M.glove,.03,.22,-.6);cf.rotation.x=-.9;
 const sl=add(hs,new THREE.CylinderGeometry(.26,.34,24,24),M.sleeve,.03,7.86,-9.87);sl.rotation.x=-.9}
hand.position.set(...GRIP.c);hand.rotation.set(0,0,GRIP.a);hand.children[0].rotation.x=window.HRX??.7;
// ---------------- sawdust (instanced)
const ND=260;const dust=new THREE.InstancedMesh(new THREE.BoxGeometry(.022,.014,.018),M.dust,ND);dust.castShadow=false;S.add(dust);const DS=[];for(let i=0;i<ND;i++)DS.push([rnd(),rnd(),rnd(),rnd()]);
// ---------------- motion
const seg=(t,K)=>{for(let i=K.length-1;i>=0;i--)if(t>=K[i][0])return K[i][1](t);return K[0][1](t)};
const mv=(t0,t1,a,b,e=ss)=>[t0,t=>lp(a,b,e((t-t0)/(t1-t0)))];const lin=x=>cl(x);
// phases: A hook 0-6.6 | B coast 6.6-10.7 | C bench 10.7-15.9 | D feed 15.9-21 | E cutaway 21-40.3 | F safety 40.3-46.4 | G end 46.4-51.3 | H loop 51.3-
const PH=t=>t<10.7?'A':t<15.9?'C':t<51.3?'D':'H';
const SK=[[0,t=>lp(.6,1.6,lin(t/1.2))],mv(1.2,1.85,1.6,3.4,x=>x),[1.85,()=>3.4],mv(2.9,6.45,-1.1,1.05,x=>x),mv(6.45,7.05,1.05,3.4,x=>x),[7.05,()=>3.4],
 [10.7,t=>lp(.9,-1.3,ss((t-10.9)/4.6))],
 mv(15.9,20.4,-1.9,.25,x=>ss(x)*.3+x*.7),[20.4,()=>.25],mv(25.0,26.8,.25,.55),[26.8,()=>.55],mv(32.3,35.0,.55,1.4),[35.0,()=>1.4],
 mv(36.1,37.0,1.4,2.85,x=>x*x*.4+x*.6),mv(37.0,37.6,2.85,3.0,x=>x),[37.6,()=>3.0],mv(39.0,39.4,3.0,3.4,x=>x),[39.4,()=>3.4],
 mv(51.3,DUR+.04,0.0,.6,x=>x)];
const Sf=t=>seg(t,SK);
// saw lift (y): held in the air when off the board
const Yf=t=>t<1.85?0:t<2.9?.25*ss((t-1.9)/.8):t<7.05?0:t<10.7?.25*ss((t-7.1)/.6):t<15.9?0:t<39.4?0:t<51.3?.25*ss((t-39.5)/.8):0;
// slow motion rate (physical time per video second)
const RATE=t=>t>=37.0&&t<39.0?.05:1;
// blade speed 0..1
const WF=t=>t<7.55?1:t<10.7?Math.max(0,1-Math.pow((t-7.55)/2.9,1.4)):t<15.9?Math.max(.15,.9-.75*(t-10.7)/5.2):t<15.95?0:t<16.3?ss((t-15.95)/.35):t<41.9?1:t<51.3?Math.max(0,1-Math.pow((t-41.9)/2.7,1.3)):1;
// offcut: attached / falling / gone
const OFF=[[0,-1],[1.22,1],[2.9,-1],[6.6,1],[15.9,-1],[36.4,1],[51.3,-1]];// [start, state] state -1 attached, 1 falls from start
function offState(t){let k=OFF[0];for(const o of OFF)if(t>=o[0])k=o;if(k[1]<0)return 0;const u=(t-k[0])*(k[0]>36&&t<39?.45:1);return u}
// physical time tau, blade angle, guard angle: integrate once
const thmin=(()=>{const P=[];for(let a=-160;a<=-22;a+=1.5){P.push([1.08,a*D]);P.push([1.04,a*D])}for(let r=.24;r<=1.08;r+=.04){P.push([r,LA1]);P.push([r,LA0])}
 return (s,y)=>{if(y>.02)return 0;const x0=X0-s,x1=X0+BW-s;for(let th=0;th<=150;th+=.5){let ok=true;for(const[r,a]of P){const x=r*Math.cos(a-th*D),yy=r*Math.sin(a-th*D);if(x>x0+.004&&x<x1-.004&&yy<YT-.004&&yy>YB){ok=false;break}}if(ok)return th}return 150}})();
const FPS=600,NT=Math.ceil(DUR*FPS)+2,TH=new Float32Array(NT),BA=new Float32Array(NT),TAU=new Float32Array(NT);let SNAPS=[];
{let th=0,om=0,ba=0,tau=0,pm=0;for(let i=0;i<NT;i++){const t=i/FPS,dt=1/FPS*RATE(t);tau+=dt;ba+=WF(t)*95*dt;
  let m=PH(t)=='C'?125:thmin(Sf(t),Yf(t));
  const K=600,c=6;om+=(-K*(th+25)-c*om)*dt;th+=om*dt;
  if(m>0&&th<m){th=m;om=Math.max(om,(m-pm)/Math.max(dt,1e-6))}
  if(th<0){if(om<-200)SNAPS.push([+t.toFixed(3),-om]);th=0;om=-om*.18;if(Math.abs(om)<30)om=0}
  pm=m;TH[i]=th;BA[i]=ba;TAU[i]=tau}}
const at=(A,t)=>{const k=cl(t,0,DUR)*FPS,i=Math.floor(k),u=k-i;return lp(A[Math.min(i,NT-1)],A[Math.min(i+1,NT-1)],u)};
window.SNAPS=SNAPS;window.THs=[];for(let t=0;t<DUR;t+=.25)window.THs.push(+at(TH,t).toFixed(1));
// cutting? (blade in wood) for sawdust + sound
const cutting=t=>{const p=PH(t);if(p=='C')return WF(t)>.2;if(t>1.85&&t<2.9)return false;const s=Sf(t);return Yf(t)<.01&&WF(t)>.5&&s+.9>X0&&s+.3<X0+BW};
window.CUT=[];for(let t=0;t<DUR;t+=.05)window.CUT.push(cutting(t)?1:0);window.WF=[];for(let t=0;t<DUR;t+=.05)window.WF.push(+WF(t).toFixed(3));
const dm=new THREE.Matrix4(),dq=new THREE.Quaternion(),de=new THREE.Euler();
function dustAt(t){let n=0;const tau=at(TAU,t);for(let i=0;i<ND;i++){const[a,b,c,e]=DS[i];const life=.55;const per=life;const ph=(tau+a*per)%per,tb=tau-ph;// birth (physical)
  // video time of birth ~ approx: search back with rate (only matters in slow-mo)
  let tv=t-ph/RATE(t);if(!cutting(tv)||ph>life){dm.makeScale(0,0,0);dust.setMatrixAt(i,dm);continue}
  const s=Sf(tv),pc=PH(tv);const x0=s+(pc=='C'?.85:.86),y0=YT+.01;const vx=1.2+2.4*b,vy=2.2+2.6*c,vz=(e-.5)*1.6;const p=[x0+vx*ph*.5,y0+vy*ph-4.9*ph*ph,(e-.5)*.05+vz*ph];
  if(pc=='C'){p[0]=s-.86-vx*ph*.4}
  de.set(a*9+ph*20,b*9+ph*14,0);dq.setFromEuler(de);dm.compose(new THREE.Vector3(...p),dq,new THREE.Vector3(1,1,1).multiplyScalar(.7+c));dust.setMatrixAt(i,dm);n++}
 dust.instanceMatrix.needsUpdate=true}
function state(t){const p=PH(t),s=Sf(t),y=Yf(t),th=at(TH,t),w=WF(t),ba=at(BA,t);
 SAW.position.set(s,y,0);SAW.rotation.set(0,0,0);
 if(p=='C'){SAW.rotation.set(0,0,0)}
 LG.rotation.z=-th*D;
 blade.rotation.z=ba;blur.rotation.z=ba;blur.visible=w>.25;blade.visible=true;blurM.opacity=.55*cl((w-.25)/.3);
 // spring
 const k=Math.round(th*2)/2;if(k!==lastS){lastS=k;spr.geometry.dispose();const g=new THREE.TubeGeometry(new Sp(k*D),300,.021,8);g.scale(1,1,2.6);spr.geometry=g;spr.position.z=.145}
 // world objects per phase
 const bc=p=='C';bench.visible=bc;horses.visible=keeper.visible=!bc;
 const os=offState(t);offc.visible=!bc&&os<1.6;offIn.rotation.x=os>0?2.2*os*os:0;offc.position.y=YB-(os>0?5*os*os:0);offc.position.z=.016+(os>0?.5*os:0);
 const bx0=Math.max(X0,s+.9),bx1=X0+BW;bridge.visible=!bc&&bx1>bx0+.002&&(os<=0);bridge.scale.x=Math.max(.001,bx1-bx0);bridge.position.x=(bx0+bx1)/2;
 if(bc){const g0=s-.88,g1=.9+.88;groove.scale.x=g1-g0;groove.position.x=(g0+g1)/2;for(const o of gd){o.scale.x=Math.max(.001,g1-g0-.3);o.position.x=(g0+g1)/2+.15}}
 hand.visible=false;
 // trigger pull
 trig.rotation.z=w>.99||cutting(t)?-.5+.25:-.5;
 // cover: off 22.6-40.6
 // screws back out, then the cover fades away (no flying cover); reverse when it goes back on
 const sc=t<22.75?0:t<23.25?ss((t-22.75)/.5):t<40.9?1:t<41.3?1-ss((t-40.9)/.4):0,cf=t<23.15?0:t<23.75?ss((t-23.15)/.6):t<40.4?1:t<40.95?1-ss((t-40.4)/.55):0;
 screws.forEach((o,i)=>{o.position.z=.205+sc*.09;o.rotation.y=sc*12+i});cover.position.z=cf*.12;cover.visible=cf<.995;for(const m of window.CMS){m.transparent=cf>0;m.opacity=1-cf;m.depthWrite=cf<.5}for(const o of screws){o.visible=cf<.995}CS.transparent=cf>0;CS.opacity=1-cf;
 dustAt(t);
 return{th,s,y,w,p}}
// ---------------- cameras: [t0,t1,from,to,ease,mode] mode 'w' world, 's' follows the saw (x)
const f=(p,l,v=32)=>({p,l,f:v});
const C=[
 [0,1.85,f([3.4,2.8,-10.6],[.4,-.1,-.5],30),f([3.0,2.5,-9.8],[.4,-.15,-.5],30),'','s',1],
 [1.85,2.9,f([3.6,.2,3.0],[3.4,-.35,0]),f([3.75,.1,2.6],[3.4,-.4,0]),'','w'],
 [2.9,4.9,f([-.2,1.9,5.6],[.1,.45,-.45],34),f([.1,1.8,5.3],[.1,.45,-.45],34),'','s',1.7],
 [4.9,7.05,f([1.3,-.1,3.4],[.5,-.35,0]),f([1.0,-.1,3.3],[.3,-.35,0]),'','s',2.4],
 [7.05,8.3,f([3.6,1.2,4.6],[3.3,.3,-.4],34),f([3.5,1.1,4.2],[3.3,.25,-.4],34),'','w',1.5],
 [8.3,10.7,f([4.2,-.6,2.8],[3.4,.1,0]),f([4.0,-.5,2.4],[3.4,.1,0]),'','w',2.3],
 [10.7,13.0,f([3.2,4.6,6.6],[.1,-.5,-.2],34),f([2.8,4.3,6.2],[-.2,-.5,-.2],34),'','w',1.35],
 [13.0,15.9,f([2.6,4.4,6.4],[-.3,-.5,-.2],34),f([2.2,4.2,6.2],[-.6,-.5,-.2],34),'','w',1.45],
 [15.9,18.3,f([-.4,.9,6.6],[-.4,.1,-.3],34),f([.1,.7,6.0],[0,0,-.3],34),'','w'],
 [18.3,21.0,f([1.3,-.75,3.2],[.9,-.5,0]),f([1.2,-.7,2.8],[.8,-.5,0]),'','w'],
 [21.0,22.7,f([1.6,1.0,4.6],[.4,.2,0]),f([1.3,.9,4.2],[.35,.15,0]),'','w'],
 [22.7,24.5,f([1.2,1.2,4.8],[.25,.3,.1]),f([1.0,1.0,4.4],[.25,.25,.1]),'','w'],
 [24.5,27.5,f([.6,-.1,2.2],[.25,-.15,.1]),f([.45,-.2,1.85],[.3,-.2,.1]),'','s',3.0],
 [27.5,29.6,f([-.2,.6,2.1],[-.05,.25,.1]),f([-.15,.5,1.8],[-.05,.2,.1]),'','s',3.0],
 [29.6,32.2,f([.3,.2,2.3],[0,.05,.1]),f([.2,.1,2.0],[0,0,.1]),'','s',3.0],
 [32.2,35.9,f([.5,.3,3.0],[.1,0,.1]),f([.2,.25,2.5],[0,0,.1]),'','s',3.0],
 [35.9,37.0,f([2.6,.2,4.8],[1.8,-.3,0]),f([2.9,.1,4.4],[2.4,-.3,0]),'','w'],
 [37.0,39.0,f([3.0,-.45,2.7],[3.0,-.45,.1]),f([3.15,-.45,2.55],[3.1,-.45,.1]),'','w',2.7],
 [39.0,40.4,f([4.0,-.2,3.4],[3.3,-.3,0]),f([4.1,.1,4.2],[3.3,-.2,0]),'','w'],
 [40.4,43.4,f([5.2,1.4,5.6],[3.2,.2,-.3],34),f([4.9,1.2,5.0],[3.2,.2,-.3],34),'','w'],
 [43.4,46.5,f([4.3,-.3,3.4],[3.4,-.1,0]),f([4.1,-.4,3.0],[3.4,-.1,0]),'','w'],
 [46.5,48.6,f([1.4,.4,5.2],[3.1,0,-.3],34),f([2.0,.6,4.9],[3.2,0,-.3],34),'','w'],
 [48.6,51.3,f([4.4,-.8,2.6],[3.4,-.15,0]),f([4.2,-.6,3.2],[3.4,-.1,0]),'','w'],
 [51.3,DUR+.1,f([4.2,3.2,-8.6],[.6,-.1,-.5],30),f([3.4,2.8,-10.6],[.4,-.1,-.5],30),'','s',1]];
const V3=a=>new THREE.Vector3(...a);const ZK=window.ZK||1.8;
function pose(t,s){const k=C.find(c=>t>=c[0]&&t<c[1])||C[C.length-1];const u0=cl((t-k[0])/(k[1]-k[0])),u=lp(u0,ss(u0),.5),m=(a,b)=>a.map((v,i)=>lp(v,b[i],u));
 let p=V3(m(k[2].p,k[3].p)),l=V3(m(k[2].l,k[3].l));p.sub(l).multiplyScalar(k[6]||ZK).add(l);if(k[5]=='s'){p.x+=s.s;l.x+=s.s;p.y+=s.y;l.y+=s.y}cam.up.set(0,1,0);
 let sh=0;for(const[h]of SNAPS)if(t>=h&&t<h+.3)sh+=.012*Math.exp(-(t-h)*16);p.x+=Math.sin(t*113)*sh;p.y+=Math.cos(t*97)*sh;
 if(window.CAMO){p=V3(window.CAMO[0]);l=V3(window.CAMO[1]);p.x+=s.s;l.x+=s.s;p.y+=s.y;l.y+=s.y}
 cam.position.copy(p);cam.lookAt(l);cam.fov=window.CAMO?window.CAMO[2]:lp(k[2].f,k[3].f,u);cam.updateProjectionMatrix();return k}
// ---------------- overlay
const cvs=document.createElement('canvas');cvs.width=W;cvs.height=H;const g=cvs.getContext('2d');document.body.appendChild(cvs);
const OR='#ff8a2a',YE='#f5c518';
function tx(s,x,y,z,c,al='left',it=0,wt=800){g.font=`${it?'italic ':''}${wt} ${z}px 'Liberation Sans',sans-serif`;g.textAlign=al;g.textBaseline='alphabetic';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=14;g.shadowOffsetY=3;g.lineJoin='round';g.lineWidth=z*.09;g.strokeStyle='rgba(8,10,14,.55)';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y);g.shadowBlur=0;g.shadowOffsetY=0}
const scr=(p,local=1)=>{SAW.updateMatrixWorld(true);const v=V3(p);if(local)v.applyMatrix4(SAW.matrixWorld);v.project(cam);return[(v.x+1)*W/2,(1-v.y)*H/2]};
const lgp=(r,a,z)=>{const th=-LG.rotation.z;return[r*Math.cos(a*D-th),r*Math.sin(a*D-th),z]};// point on the lower guard (saw-local)
function tag(t,a,b,s,p,dx,dy,local=1){if(t<a||t>b)return;const[x,y]=scr(p,local),u=out((t-a)/.28);g.globalAlpha=cl((b-t)/.12);g.strokeStyle='#fff';g.lineWidth=5;g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=8;g.beginPath();g.arc(x,y,12,0,7);g.stroke();g.beginPath();g.moveTo(x+dx*.06,y+dy*.06);g.lineTo(x+dx*u,y+dy*u);g.stroke();g.shadowBlur=0;if(u>.7){g.font=`italic 800 64px 'Liberation Sans',sans-serif`;const w=g.measureText(s).width;let X=x+dx;if(dx<0&&X-w<50)X=50+w;if(dx>=0&&X+w>1030)X=1030-w;const Y=y+dy+(dy<0?-20:76),x0=dx<0?X-w:X;g.fillStyle='rgba(14,17,22,.86)';g.beginPath();g.roundRect(x0-26,Y-62,w+52,84,30);g.fill();tx(s,X,Y,64,'#fff',dx<0?'right':'left',1)}g.globalAlpha=1}
function pill(t,a,b,s,y,col=OR,ic=0,z=54){if(t<a||t>b)return;g.globalAlpha=Math.min(out((t-a)/.25),cl((b-t)/.05));g.font=`italic 800 ${z}px 'Liberation Sans',sans-serif`;const w=g.measureText(s).width+(ic?150:100);g.fillStyle='rgba(14,17,22,.86)';g.strokeStyle=col;g.lineWidth=5;g.beginPath();g.roundRect(W/2-w/2,y,w,92,46);g.fill();g.stroke();
 if(ic==1){g.fillStyle='#2fb35a';g.beginPath();g.arc(W/2-w/2+52,y+41,25,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.moveTo(W/2-w/2+40,y+42);g.lineTo(W/2-w/2+50,y+53);g.lineTo(W/2-w/2+65,y+30);g.stroke()}
 if(ic==2){g.fillStyle='#d8322a';g.beginPath();g.arc(W/2-w/2+52,y+41,25,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.moveTo(W/2-w/2+42,y+31);g.lineTo(W/2-w/2+62,y+51);g.moveTo(W/2-w/2+62,y+31);g.lineTo(W/2-w/2+42,y+51);g.stroke()}
 tx(s,W/2+(ic?30:0),y+64,z,'#fff','center',1);g.globalAlpha=1}
function big(t,a,b,s,x,y,z,c='#fff'){if(t<a||t>b)return;const u=out((t-a)/.18);g.save();g.globalAlpha=Math.min(1,cl((b-t)/.12));g.translate(x,y);g.scale(.8+.2*u,.8+.2*u);tx(s,0,0,z,c,'center',1,900);g.restore()}
function pop(t,h,s,x,y,z=120){if(t<h||t>h+.6)return;const u=(t-h);g.save();g.globalAlpha=cl((.6-u)/.18);g.translate(x,y);g.rotate(-.08);g.scale(.6+.5*out(u/.12),.6+.5*out(u/.12));tx(s,0,0,z,YE,'center',1,900);g.restore()}
function curl(t,a,b,lab,cw,R=170,ly=-60,c0=[0,0,.3],lc=1,a00=-Math.PI/2){if(t<a||t>b)return;const[x,y]=scr(c0,lc),u=out((t-a)/.35);g.globalAlpha=cl((b-t)/.15);const s=cw?1:-1,a0=a00-s*1.1,a1=a0+s*2.2*u;g.lineCap='round';for(const[c,w]of[['#1d1b16',30],[YE,20]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,R,Math.min(a0,a1),Math.max(a0,a1));g.stroke()}
 const ex_=x+R*Math.cos(a1),ey=y+R*Math.sin(a1),tx_=-Math.sin(a1)*s,ty=Math.cos(a1)*s;g.fillStyle=YE;g.strokeStyle='#1d1b16';g.lineWidth=5;g.beginPath();g.moveTo(ex_+tx_*44,ey+ty*44);g.lineTo(ex_+Math.cos(a1)*34,ey+Math.sin(a1)*34);g.lineTo(ex_-Math.cos(a1)*34,ey-Math.sin(a1)*34);g.closePath();g.stroke();g.fill();if(u>.6&&lab){g.font=`italic 800 62px 'Liberation Sans',sans-serif`;const lw=g.measureText(lab).width/2+30;g.fillStyle='rgba(14,17,22,.86)';g.beginPath();g.roundRect(x-lw,y-R+ly-58,2*lw,80,30);g.fill();tx(lab,x,y-R+ly,62,'#fff','center',1)}g.globalAlpha=1}
function arrow(t,a,b,p,d,len=170,lab='',ldx=0,ldy=-40,local=1){if(t<a||t>b)return;const[x,y]=scr(p,local),[x2,y2]=scr(p.map((v,i)=>v+d[i]*.3),local);let vx=x2-x,vy=y2-y;const n=Math.hypot(vx,vy)||1;vx/=n;vy/=n;const u=out((t-a)/.3),Ln=len*(u+.06*Math.sin(t*9));g.globalAlpha=cl((b-t)/.15);
 const sx=x-vx*(Ln+20),sy=y-vy*(Ln+20),ex_=x-vx*20,ey=y-vy*20;g.lineCap='round';for(const[c,w]of[['#1d1b16',30],[YE,20]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(sx,sy);g.lineTo(ex_-vx*20,ey-vy*20);g.stroke()}
 g.fillStyle=YE;g.strokeStyle='#1d1b16';g.lineWidth=5;g.beginPath();g.moveTo(ex_,ey);g.lineTo(ex_-vx*50-vy*34,ey-vy*50+vx*34);g.lineTo(ex_-vx*50+vy*34,ey-vy*50-vx*34);g.closePath();g.stroke();g.fill();if(lab&&u>.6){g.font=`italic 800 58px 'Liberation Sans',sans-serif`;const lw=g.measureText(lab).width/2+50;{const X=Math.max(lw,Math.min(W-lw,sx+ldx)),Y=sy+ldy;g.fillStyle='rgba(14,17,22,.86)';g.beginPath();g.roundRect(X-lw+20,Y-56,2*lw-40,76,28);g.fill();tx(lab,X,Y,58,'#fff','center',1)}}g.globalAlpha=1}
let CAP=[];export function setCaps(c){CAP=c}
const SN=SNAPS.filter(x=>x[1]>1000).map(x=>x[0]);
function over(t,st,tr){
 // hook (also the loop-in at the very end)
 const hk=(a,b)=>{big(t,a,b,'CIRCULAR SAW',W/2,330,112,OR);big(t,a,b,'IT HIDES ITS BLADE',W/2,450,80)};
 hk(-1,2.85);if(t>52.6)hk(52.6,DUR+1);
 tag(t,1.95,2.85,'LOWER GUARD',lgp(1.08,-120,.08),-60,-260);for(const h of SN)if(t>36&&t<39.0&&h>38)pop(t,h,'SNAP!',W/2+(t<3?190:0),t<3?1180:330,t<3?110:170);
 pill(t,3.0,5.3,'CUTS BOARDS',260,OR);arrow(t,-1,1.15,[1.3,-.2,-.3],[1,0,0],170,'PUSH',-60,-50);pill(t,3.0,10.6,'SAFETY GLASSES ON',1240,'#2fb35a',1,50);if(t>4.2&&t<5.4)arrow(t,4.2,5.4,[-.55,1.12,-.5],[0,1,0],150,'SQUEEZE',0,-40);if(t>5.4&&t<6.9)arrow(t,5.4,6.9,[1.3,-.2,-.3],[1,0,0],170,'PUSH',-60,-50);
 pill(t,7.35,8.6,'LET GO',260,'#fff');big(t,8.65,9.6,'STILL SPINNING',W/2,360,104,OR);tag(t,8.7,10.65,'LOWER GUARD',lgp(1.08,-95,.08),-110,-300);
 pill(t,11.0,15.8,'GUARD NOT COVERING',260,'#d8322a',2);pill(t,11.0,15.8,'ILLUSTRATION',1240,'#fff',0,50);tag(t,11.6,12.85,'CUTS THE BENCH',[Math.min(st.s+1.55,1.6),YT+.01,0],60,-330,0);if(t>12.8)arrow(t,12.9,15.8,[-1.5,.1,.3],[-1,0,0],270,'WALKS BACKWARD',0,-60);curl(t,11.0,15.8,'',0,200,-60,[0,0,.3],1,Math.PI/2);
 tag(t,16.4,18.2,'LOWER GUARD',lgp(1.08,-60,.08),110,-300);if(st.th>3)arrow(t,18.6,20.9,[X0-st.s,-.55,.1],[-1,0,0],170,'WOOD PUSHES IT',-40,90);
 big(t,21.0,22.6,'HOW DOES IT',W/2,330,120);big(t,21.4,22.6,'SNAP BACK?',W/2,460,120,OR);
 pill(t,22.0,39.0,"ILLUSTRATION: DON'T OPEN A SAW",1240,'#fff',0,50);
 tag(t,24.9,27.3,'RING',lgp(.25,-40,.13),130,-280);curl(t,25.8,27.3,'',1,230,-60,[0,0,.13],1,Math.PI/2);
 pill(t,27.75,29.55,'ON MANY SAWS',260,'#fff');tag(t,28.15,29.55,'COIL SPRING',[Math.cos(200*D)*.45,Math.sin(200*D)*.45,.15],-60,-300);tag(t,29.6,30.8,'SPRING END: SAW',[Math.cos(PA)*PR,Math.sin(PA)*PR,.16],-40,-260);tag(t,30.85,32.15,'SPRING END: GUARD',lgp(.26,-90+28.6,.15),120,-330);
 pill(t,32.6,35.5,'WINDS TIGHTER',260,OR);curl(t,32.35,35.5,'GUARD OPENS',1,250,-60,[0,0,.15],1,Math.PI/2);
 pill(t,37.05,38.3,'SLOW MOTION',260,'#fff');curl(t,37.1,38.9,'GUARD SNAPS SHUT',0,260,590,[0,0,.15],1,Math.PI/2);pill(t,15.95,20.9,'SAFETY GLASSES ON',1240,'#2fb35a',1,50);pill(t,21.0,39.0,'SAFETY GLASSES ON',1140,'#2fb35a',1,44);
 pill(t,40.45,43.4,'WAIT FOR BLADE TO STOP',260,'#d8322a',2);pill(t,43.45,46.45,'NEVER WEDGE IT OPEN',260,'#d8322a',2);pill(t,46.6,51.2,'STICKS? UNPLUG, THEN SERVICE IT',1240,'#fff',0,46);
 big(t,46.8,51.25,'GUARD NOT SNAP SHUT?',W/2,330,70);big(t,47.6,51.25,'TELL ME BELOW',W/2,450,104,OR);
 let c=null;for(const x of CAP)if(tr>=x[0]-.02&&tr<x[1])c=x;if(c){g.font="800 72px 'Liberation Sans',sans-serif";const w=g.measureText(c[2]).width+70;g.fillStyle='rgba(10,12,16,.55)';g.beginPath();g.roundRect(W/2-w/2,1380,w,100,30);g.fill();tx(c[2],W/2,1452,72,'#fff','center',0,800)}}
export function seek(tr){let t=53.5;for(let i=1;i<WA.length;i++)if(tr<=WA[i][1]){const[a0,b0]=WA[i-1],[a1,b1]=WA[i];t=a0+(a1-a0)*(tr-b0)/(b1-b0);break}const s=state(t);pose(t,s);r.shadowMap.autoUpdate=true;draw();g.clearRect(0,0,W,H);g.drawImage(r.domElement,0,0);const v=g.createRadialGradient(W/2,H*.48,H*.3,W/2,H*.5,H*.72);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=v;g.fillRect(0,0,W,H);over(t,s,tr)}
window.isBlur=t=>false;window.WA=WA;window.OPENER={DURATION:RDUR,seek,setCaps,jpg:()=>cvs.toDataURL('image/jpeg',.93),ready:true};
