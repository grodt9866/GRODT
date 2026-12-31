import {r,S,cam,THREE,W,H,D,M,add,box,cyl,steel,cv,wear,draw} from './base.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const DUR=49.7,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lp=(a,b,u)=>a+(b-a)*u,out=x=>1-Math.pow(1-cl(x),3);
const PI=Math.PI;
// ---------------- materials
let sd=9;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const conc=cv(1024,1024,(g,w,h)=>{g.fillStyle='#8d8a84';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=100+rnd()*70|0;g.fillStyle=`rgba(${v},${v-2},${v-6},.22)`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1+rnd()*3)}for(let i=0;i<14;i++){const x=rnd()*w,y=rnd()*h,R=60+rnd()*160,q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,'rgba(60,55,50,.18)');q.addColorStop(1,'rgba(60,55,50,0)');g.fillStyle=q;g.fillRect(x-R,y-R,2*R,2*R)}g.strokeStyle='rgba(50,48,45,.5)';g.lineWidth=3;g.beginPath();g.moveTo(0,h*.62);g.lineTo(w,h*.62);g.stroke()});conc.colorSpace=THREE.SRGBColorSpace;conc.repeat.set(6,6);
const tread=cv(512,64,(g,w,h)=>{g.fillStyle='#777';g.fillRect(0,0,w,h);g.fillStyle='#222';for(let i=0;i<32;i++){g.fillRect(i*16,0,7,h*.42);g.fillRect(i*16+8,h*.58,7,h*.42)}g.fillRect(0,h*.46,w,h*.08)});tread.repeat.set(1,1);
M.floor=new THREE.MeshStandardMaterial({map:conc,roughness:.88,bumpMap:wear,bumpScale:.5});
M.orange=new THREE.MeshPhysicalMaterial({color:'#e2570f',roughness:.42,clearcoat:.45,clearcoatRoughness:.3,roughnessMap:wear,bumpMap:wear,bumpScale:.3,side:THREE.DoubleSide});
M.cutO=new THREE.MeshStandardMaterial({color:'#f2641a',roughness:.6,side:THREE.DoubleSide});
M.rubber=new THREE.MeshStandardMaterial({color:'#1d1f22',roughness:.82,bumpMap:tread,bumpScale:2,side:THREE.DoubleSide});
M.side=new THREE.MeshStandardMaterial({color:'#2a2c30',roughness:.7});
M.paintT=new THREE.MeshPhysicalMaterial({color:'#3c5f7d',roughness:.35,metalness:.3,clearcoat:.9,clearcoatRoughness:.15});
M.under=new THREE.MeshStandardMaterial({color:'#1b1d20',roughness:.8,metalness:.3,bumpMap:wear,bumpScale:.6});
M.chrome=steel('#d6dade',.18,{bumpScale:.1});M.rim=steel('#b8bec4',.3,{bumpScale:.2});M.inner=steel('#6c737a',.5,{side:THREE.DoubleSide});M.frame=steel('#3d4248',.6);
M.oil=new THREE.MeshStandardMaterial({color:'#9a5c08',emissive:'#3a1f00',emissiveIntensity:.4,roughness:.25,side:THREE.DoubleSide});
M.oilF=new THREE.MeshStandardMaterial({color:'#b8720c',emissive:'#4a2800',emissiveIntensity:.45,roughness:.2});
M.drop=new THREE.MeshBasicMaterial({color:'#ffe07a',toneMapped:false});
M.ball=steel('#eef1f4',.12,{bumpScale:0});M.yel=new THREE.MeshStandardMaterial({color:'#f2b705',roughness:.6});M.glass=new THREE.MeshPhysicalMaterial({color:'#18222b',roughness:.05,metalness:.4,clearcoat:1});
M.glove=new THREE.MeshStandardMaterial({color:'#2c2e31',roughness:.9,bumpMap:wear,bumpScale:1.5});M.sleeve=new THREE.MeshStandardMaterial({color:'#5c4a32',roughness:.92,bumpMap:wear,bumpScale:1.6});
M.plateT=new THREE.MeshStandardMaterial({color:'#e9e4d8',roughness:.5});
// ---------------- floor + light
box(S,M.floor,-80,40,-.3,0,-30,40);
S.add(new THREE.HemisphereLight('#dfe8f0','#3a3530',.5));
const fill=new THREE.PointLight('#ffe9d0',26,22,1.6);fill.position.set(3,3.5,9);S.add(fill);
const fill2=new THREE.PointLight('#cfe0ff',12,14,1.6);fill2.position.set(-3,2.2,6);S.add(fill2);
// ---------------- truck (pivots about the front axle)
const AX0=3.4,FX=-36;
const TR=new THREE.Group();TR.position.set(FX,4,0);S.add(TR);const TB=new THREE.Group();TB.position.set(-FX,-4,0);TR.add(TB);
function sideShape(){const s=new THREE.Shape();s.moveTo(-54,6.6);s.lineTo(-54,12.6);s.lineTo(-31,12.9);s.lineTo(-27,19.5);s.lineTo(-13,19.5);s.lineTo(-12,13.2);s.lineTo(13.4,13.2);s.lineTo(13.4,5.6);s.lineTo(5.2,5.6);s.absarc(0,AX0+.3,5.2,0,PI,false);s.lineTo(FX+5.2,5.9);s.absarc(FX,4.3,5.2,0,PI,false);s.lineTo(-54,6.6);return s}
const sg=new THREE.ExtrudeGeometry(sideShape(),{depth:.35,bevelEnabled:true,bevelThickness:.12,bevelSize:.12,bevelSegments:2,curveSegments:40});
for(const z of[7.9,-8.25]){const m=add(TB,sg,M.paintT,0,0,z)}
box(TB,M.paintT,-12,13.4,12.6,13.3,-8.1,8.2);// bed rails top
box(TB,M.under,-12,13.2,7.6,8.0,-7.9,7.9);// bed floor
box(TB,M.paintT,13.0,13.5,5.6,13.2,-8.1,8.2);// tailgate
add(TB,new RoundedBoxGeometry(1.3,1.7,17.4,3,.35),M.chrome,14.0,5.6,0);box(TB,M.under,13.2,13.5,5.0,6.2,-7.6,7.6);// bumper
box(TB,M.paintT,-54,-31,9.5,12.9,-7.9,7.9);box(TB,M.paintT,-31,-12,12.9,13.4,-7.9,7.9);
box(TB,M.glass,-27.6,-13.2,13.6,19.0,-7.85,7.85);box(TB,M.paintT,-27,-13,19.0,19.6,-7.9,7.9);
for(const z of[-3.6,3.6])box(TB,M.under,-50,12.5,6.0,7.4,z-.45,z+.45);// frame rails
{const ax=add(TB,new THREE.CylinderGeometry(.5,.5,12.6,28),M.under,0,AX0,0);ax.rotation.x=PI/2;const df=add(TB,new THREE.SphereGeometry(1.35,32,20),M.under,0,AX0,-1.2);df.scale.set(1,1,.8)}
for(const z of[-3.6,3.6]){box(TB,M.under,-3.2,3.2,AX0+.45,AX0+.75,z-.4,z+.4)}// leaf spring pads
// tail light
for(const z of[-7.9,7.9])box(TB,new THREE.MeshStandardMaterial({color:'#8e1410',emissive:'#400',roughness:.3}),13.2,13.6,9.5,12.4,z-.6,z+.6);
// wheels: tire lathe profile, rim, brake drum
function tireGeo(){const p=[];const R=4,r=2.55,w=1.3;p.push(new THREE.Vector2(r,-w*.92));for(let i=0;i<=28;i++){const a=-PI/2+PI*i/28;p.push(new THREE.Vector2(R-.6+.6*Math.cos(a),w*Math.sin(a)))}p.push(new THREE.Vector2(r,w*.92));const g=new THREE.LatheGeometry(p,96);g.rotateX(PI/2);return g}
function wheel(parent,x,y,z,flat){const G=new THREE.Group();G.position.set(x,y,z);parent.add(G);const tg=tireGeo();const t=add(G,tg,M.rubber,0,0,0);
 const rm=add(G,new THREE.CylinderGeometry(2.55,2.55,2.2,48),M.rim,0,0,0);rm.rotation.x=PI/2;const hb=add(G,new THREE.CylinderGeometry(1.0,1.1,.4,32),M.chrome,0,0,(z>0?1:-1)*1.15);hb.rotation.x=PI/2;
 for(let i=0;i<6;i++){const a=i*PI/3;const n=add(G,new THREE.CylinderGeometry(.16,.16,.3,6),M.chrome,1.45*Math.cos(a),1.45*Math.sin(a),(z>0?1:-1)*1.15);n.rotation.x=PI/2}
 for(let i=0;i<6;i++){const a=i*PI/3+PI/6;const h=add(G,new THREE.CylinderGeometry(.35,.35,.08,20),M.frame,1.9*Math.cos(a),1.9*Math.sin(a),(z>0?1:-1)*1.12);h.rotation.x=PI/2}
 const o=tg.attributes.position.array.slice();return{G,t,o}}
const RW=wheel(TB,0,AX0,6.4,true),RW2=wheel(TB,0,AX0,-6.4),FW=wheel(TB,FX,4,6.4),FW2=wheel(TB,FX,4,-6.4);
{const dr=add(TB,new THREE.CylinderGeometry(1.75,1.75,.8,40),M.frame,0,AX0,5.15);dr.rotation.x=PI/2;const hp=add(TB,new THREE.CylinderGeometry(.9,.9,.3,28),M.under,0,AX0,5.65);hp.rotation.x=PI/2;
 for(let i=0;i<6;i++){const a=i*PI/3;const st=add(TB,new THREE.CylinderGeometry(.11,.11,.7,10),M.chrome,1.45*Math.cos(a),AX0+1.45*Math.sin(a),5.9);st.rotation.x=PI/2}}
// flat tire squish: clamp vertices below the floor, bulge sideways
function squish(wh,cy){const p=wh.t.geometry.attributes.position,a=p.array,o=wh.o;for(let i=0;i<a.length;i+=3){let y=o[i+1],x=o[i],z=o[i+2];const fl=-cy+.02;if(y<fl){const d=fl-y;y=fl;x*=1+.05*d;z*=1+.09*d}a[i]=x;a[i+1]=y;a[i+2]=z}p.needsUpdate=true;wh.t.geometry.computeVertexNormals()}
// wheel chock at the front tire
{const s=new THREE.Shape();s.moveTo(FX+1.52,0);s.lineTo(FX+3.78,2);s.lineTo(FX+4.9,2);s.lineTo(FX+5.9,0);s.lineTo(FX+1.52,0);const g=new THREE.ExtrudeGeometry(s,{depth:2.2,bevelEnabled:true,bevelThickness:.08,bevelSize:.08,bevelSegments:2});const m=add(S,g,M.yel,0,0,5.3)}
// ---------------- jack stand (slides in)
export const STD=new THREE.Group();S.add(STD);{for(let i=0;i<4;i++){const a=i*PI/2+PI/4;const top=new THREE.Vector3(.18*Math.cos(a),1.6,.18*Math.sin(a)),bot=new THREE.Vector3(1.0*Math.cos(a),0,1.0*Math.sin(a));const len=top.distanceTo(bot);const m=add(STD,new THREE.BoxGeometry(.22,len,.12),M.frame,(top.x+bot.x)/2,(top.y+bot.y)/2,(top.z+bot.z)/2);m.lookAt(bot.clone().add(new THREE.Vector3(0,0,0)));m.rotateX(PI/2);
  box(STD,M.frame,bot.x-.2,bot.x+.2,0,.08,bot.z-.2,bot.z+.2)}
 const tb=add(STD,new THREE.CylinderGeometry(.32,.4,.5,24),M.frame,0,1.6,0);const col=add(STD,new THREE.CylinderGeometry(.22,.22,1.9,20),M.chrome,0,2.4,0);
 for(let i=0;i<6;i++)box(STD,M.frame,-.24,.24,1.75+i*.3,1.82+i*.3,.2,.25);
 box(STD,M.frame,-.42,.42,3.35,3.5,-.5,.5);box(STD,M.frame,-.42,-.32,3.5,3.75,-.5,.5);box(STD,M.frame,.32,.42,3.5,3.75,-.5,.5);
 const pin=add(STD,new THREE.CylinderGeometry(.06,.06,.9,10),M.yel,.0,1.75,0);pin.rotation.x=PI/2}
// ---------------- the bottle jack (local: pump + handle on +x, cut face on +z)
export const J=new THREE.Group();J.position.set(0,0,3.4);J.rotation.y=0;S.add(J);
export const CV=new THREE.Group();J.add(CV);// front halves (the cover)
const half=(par,m,R,h,x,y,front,open=true)=>{const g=new THREE.CylinderGeometry(R,R,h,48,1,open,front?-PI/2:PI/2,PI);return add(par,g,m,x,y,0)};
const cutRect=(par,m,x0,x1,y0,y1,z=0)=>{const o=add(par,new THREE.PlaneGeometry(x1-x0,y1-y0),m,(x0+x1)/2,(y0+y1)/2,z);o.castShadow=false;return o};
const ring=(par,m,r0,r1,y,front)=>{const g=new THREE.RingGeometry(r0,r1,48,1,front?0:PI,PI);g.rotateX(-PI/2);if(!front)g.rotateY(0);const o=add(par,g,m,0,y,0);return o};
// base plate (whole)
{const g=new RoundedBoxGeometry(3.1,.26,2.1,3,.08);add(J,g,M.orange,.35,.13,0)}
// base block y .26-.48 r .78 + pump housing x .7-1.75 y .26-.95
half(J,M.orange,.78,.22,0,.37,false,false);half(CV,M.orange,.78,.22,0,.37,true,false);
box(J,M.orange,.72,1.78,.26,.95,-.42,0);box(CV,M.orange,.72,1.78,.26,.95,0,.42);
// outer shell (reservoir) r .74-.78, y .48-2.55
half(J,M.orange,.78,2.07,0,1.515,false);half(J,M.inner,.74,2.07,0,1.515,false);half(CV,M.orange,.78,2.07,0,1.515,true);
// top cap ring + collar
ring(J,M.orange,.42,.78,2.55,false);ring(CV,M.orange,.42,.78,2.55,true);
{const c=new THREE.TorusGeometry(.6,.06,10,48,PI);c.rotateX(PI/2);add(J,c,M.orange,0,2.56,0);const c2=new THREE.TorusGeometry(.6,.06,10,48,PI);c2.rotateX(-PI/2);add(CV,c2,M.orange,0,2.56,0)}
// inner (ram) cylinder r .42-.48 y .48-2.55 (back half only; front half in cover)
half(J,M.inner,.48,2.07,0,1.515,false);half(J,M.inner,.42,2.07,0,1.515,false);half(CV,M.inner,.48,2.07,0,1.515,true);
// cut faces (orange) on the back halves
for(const s of[-1,1]){cutRect(J,M.cutO,s>0?.74:-.78,s>0?.78:-.74,.48,2.55,.001);cutRect(J,M.cutO,s>0?.42:-.48,s>0?.48:-.42,.48,2.55,.001)}
cutRect(J,M.cutO,-.78,.72,.26,.48,.001);cutRect(J,M.cutO,.72,1.78,.26,.95,.001);
// reservoir oil (back half annulus) + cut face
const RLEV=2.05;half(J,M.oil,.74,RLEV-.48,0,(RLEV+.48)/2,false);cutRect(J,M.oil,.48,.74,.48,RLEV,.002);cutRect(J,M.oil,-.74,-.48,.48,RLEV,.002);ring(J,M.oil,.48,.74,RLEV,false);
// channels in the base (drawn on the cut face, oil coloured)
const CH=[[.42,1.38,.28,.36],[1.38,1.52,.28,.5],[.2,.42,.28,.36],[-.42,-.2,.28,.36],[-.66,-.42,.28,.36],[-.7,-.58,.28,.5],[.74,1.33,.66,.74]];
for(const c of CH)cutRect(J,M.oilF,c[0],c[1],c[2],c[3],.003);
cutRect(J,M.oilF,1.36,1.54,.28,.5,.0032);cutRect(J,M.oilF,.93,1.2,.6,.8,.0032);{const sm=new THREE.MeshStandardMaterial({color:'#2b2f34',roughness:.5});cutRect(J,sm,1.36,1.54,.47,.5,.0036);cutRect(J,sm,.93,.96,.6,.8,.0036)}
// pump cylinder r .13-.18 x 1.45 y .95-1.75 + inside oil
const PX=1.45;half(J,M.inner,.18,.8,PX,1.35,false);half(J,M.inner,.13,.8,PX,1.35,false);half(CV,M.orange,.18,.8,PX,1.35,true);
cutRect(J,M.cutO,PX+.13,PX+.18,.95,1.75,.002);cutRect(J,M.cutO,PX-.18,PX-.13,.95,1.75,.002);cutRect(J,M.cutO,PX-.18,PX+.18,.5,.95,.0015);
const pumpOil=cutRect(J,M.oilF,PX-.13,PX+.13,.5,1,.003);const pumpOilB=half(J,M.oil,.13,1,PX,1,false,false);
// pump piston (plunger) + link + pivot post + socket + handle
export const PL=new THREE.Group();J.add(PL);{const p=add(PL,new THREE.CylinderGeometry(.12,.12,1.35,24),M.chrome,0,.675,0);const e=add(PL,new THREE.CylinderGeometry(.1,.1,.12,16),M.frame,0,1.4,0)}
const PVX=.98,PVY=2.42;{box(J,M.orange,PVX-.09,PVX+.09,2.5,PVY,-.22,-.12);box(CV,M.orange,PVX-.09,PVX+.09,2.5,PVY,.12,.22);const p=add(J,new THREE.CylinderGeometry(.05,.05,.5,10),M.chrome,PVX,PVY,0);p.rotation.x=PI/2}
// fix post height: post from collar top (2.55) up to pivot
{const g=new THREE.BoxGeometry(.18,.25,.1);for(const z of[-.17,.17]){add(z<0?J:CV,g,M.orange,PVX,2.5,z)}}
export const HS=new THREE.Group();HS.position.set(PVX,PVY,0);J.add(HS);
{const s=add(HS,new THREE.CylinderGeometry(.13,.13,1.2,20),M.frame,.75,0,0);s.rotation.z=PI/2;const h=add(HS,new THREE.CylinderGeometry(.075,.075,6.4,16),M.chrome,4.3,0,0);h.rotation.z=PI/2;const grip=add(HS,new THREE.CylinderGeometry(.11,.11,1.1,16),M.side,7.0,0,0);grip.rotation.z=PI/2;
 const arm=box(HS,M.frame,-.05,.5,-.06,.06,-.1,.1)}
const LINK=add(J,new THREE.BoxGeometry(.06,.3,.16),M.frame,0,0,0);
// hand on the grip + sleeve running off frame
export const HAND=new THREE.Group();S.add(HAND);{const g=add(HAND,new RoundedBoxGeometry(.95,.7,.75,4,.3),M.glove,0,0,0);const th=add(HAND,new RoundedBoxGeometry(.3,.28,.55,3,.13),M.glove,-.35,.2,.35);
 const cuff=add(HAND,new THREE.CylinderGeometry(.42,.42,.5,20),M.glove,.05,.55,.35);cuff.rotation.x=.5;const d=new THREE.Vector3(.94,.2,.27).normalize();const sl=add(HAND,new THREE.CylinderGeometry(.42,.5,30,20),M.sleeve,d.x*15.2,d.y*15.2+.15,d.z*15.2);sl.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d)}
// ram (full chrome) + saddle
export const RAM=new THREE.Group();J.add(RAM);{const c=add(RAM,new THREE.CylinderGeometry(.4,.4,2.15,40),M.chrome,0,1.075,0);const sdl=add(RAM,new THREE.CylinderGeometry(.46,.42,.16,30),M.frame,0,2.22,0);for(let i=0;i<6;i++){box(RAM,M.frame,-.38+i*.15,-.33+i*.15,2.3,2.36,-.3,.3)}
 box(RAM,M.plateT,-.24,.24,1.55,1.85,.36,.4)}
const ramOilB=half(J,M.oil,.42,1,0,1,false,false);const ramOil=cutRect(J,M.oilF,-.42,.42,.48,1,.003);
// check balls
export const BO=add(J,new THREE.SphereGeometry(.075,24,16),M.ball,PX,.4,.0),BI=add(J,new THREE.SphereGeometry(.07,24,16),M.ball,1.05,.7,0);
// release valve: knob on the left + needle
export const KN=new THREE.Group();KN.position.set(-.95,.32,0);J.add(KN);{const k=add(KN,new THREE.CylinderGeometry(.14,.14,.22,8),M.chrome,-.2,0,0);k.rotation.z=PI/2;const sl=add(KN,new THREE.BoxGeometry(.05,.24,.04),M.frame,-.32,0,0)}
export const ND=add(J,new THREE.CylinderGeometry(.04,.025,.4,12),M.chrome,-.8,.32,0);ND.rotation.z=PI/2;
// plate on the shell
{const pl=new THREE.Mesh(new THREE.CylinderGeometry(.785,.785,.5,32,1,true,-.5,1.0),new THREE.MeshStandardMaterial({map:cv(256,128,(g,w,h)=>{g.fillStyle='#f0ebe0';g.fillRect(0,0,w,h);g.fillStyle='#222';g.font='900 54px sans-serif';g.textAlign='center';g.fillText('HHF-6',w/2,58);g.font='800 38px sans-serif';g.fillText('6 TON',w/2,108)}),roughness:.5,side:THREE.DoubleSide}));pl.position.set(0,1.75,0);pl.rotation.y=-.0;CV.add(pl)}
// flowing oil drops
const NP=90,DR=new THREE.InstancedMesh(new THREE.SphereGeometry(.032,10,8),M.drop,NP);J.add(DR);DR.castShadow=false;
// ---------------- timelines
// pump cycles [t0, period, n, phase0]
const CYC=[[-.18,.75,4],[2.3,.78,4],[9.9,.75,3],[20.95,1.5,3],[26.4,3.8,1],[31.9,2.0,1],[33.7,1.4,1],[35.3,.78,4]];
const PU=10,PD=-12;
function phi(t){for(const[t0,p,n]of CYC){if(t>=t0&&t<t0+p*n){const u=((t-t0)/p)%1;return u<.5?lp(PU,PD,ss(u*2)):lp(PD,PU,ss((u-.5)*2))}}
 if(t>=38.7&&t<39.2)return lp(PU,PD,ss((t-38.7)/.5));if(t>=39.2&&t<41.8)return lp(PD,PU,ss((t-39.2)/2.6));return PU}
const pbOf=f=>PVY+.47*Math.sin(f*D)-1.4;// plunger bottom y
const KL=t=>t<12.6?(t<2.3?.62:t<6?.52:.7):.13;
const VOPEN=t=>(t>=13.4&&t<14.1)?1:(t>=42.75?ss((t-42.75)/1.0):0);
const DT=1/240,NS=Math.ceil(DUR/DT)+2,RAMA=new Float32Array(NS),VEL=new Float32Array(NS),SO=new Float32Array(NS),SI=new Float32Array(NS),SR=new Float32Array(NS);
{let ram=.15,pp=pbOf(phi(0)),so=0,si=0,sr=0;for(let i=0;i<NS;i++){const t=i*DT,pb=pbOf(phi(t)),d=pb-pp;pp=pb;VEL[i]=d/DT;
  if(d<0){ram+=-d*KL(t);so+=-d}else si+=d;
  const v=VOPEN(t);if(v>0){const tgt=t<20?.95:.55;const dr=Math.min(ram-tgt,(t<20?.5:t<45.6?.08:.45)*DT*v);if(dr>0){ram-=dr;sr+=dr*6}}
  
  RAMA[i]=ram;SO[i]=so;SI[i]=si;SR[i]=sr}}
const smp=(A,t)=>{const k=cl(t/DT,0,NS-2),i=Math.floor(k),u=k-i;return lp(A[i],A[i+1],u)};
const ramAt=t=>smp(RAMA,t);
const STAND_IN=t=>t<12.4?0:t<13.3?ss((t-12.4)/.9):(t<42.4?1:0);
const WHEEL=t=>t<17.0?0:t<17.5?ss((t-17)/.5):t<18.4?1+ss((t-17.5)/.9):t<45.6?2:0;// 0 on, 1 off studs, 2 rolled away
const COVER=t=>t<19.75?0:t<20.6?ss((t-19.75)/.85):t<45.6?1:0;
const KNOB=t=>(t<8.3?1:t<9.3?1-ss((t-8.3)/1):0)+(t>=13.35&&t<13.5?.08*ss((t-13.35)/.15):t>=13.5&&t<14.1?.08*(1-ss((t-13.5)/.6)):0)+(t>=42.7?.5*ss((t-42.7)/1.1):0);
// paths for drops (jack-local x,y)
const POUT=[[PX,.9],[PX,.4],[PX,.32],[.42,.32],[.25,.32],[.1,.5],[0,.7]],PIN=[[.5,1.6],[.6,.9],[.74,.7],[1.0,.7],[1.33,.7],[PX,.75],[PX,.9]],PREL=[[0,.6],[-.3,.32],[-.64,.32],[-.64,.5],[-.62,.9],[-.6,1.6]];
const plen=P=>{let L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return L};const PL1=plen(POUT),PL2=plen(PIN),PL3=plen(PREL);
const at=(P,L,s)=>{s=cl(s,0,L[L.length-1]);let i=1;while(i<L.length-1&&L[i]<s)i++;const u=(s-L[i-1])/(L[i]-L[i-1]||1);return[lp(P[i-1][0],P[i][0],u),lp(P[i-1][1],P[i][1],u)]};
const m4=new THREE.Matrix4();
function drops(t){let k=0;const v=smp(VEL,t),vo=VOPEN(t)>0&&t>42&&ramAt(t)>.56;
 const put=(P,L,off,on)=>{const Lt=L[L.length-1];for(let j=0;j<30&&k<NP;j++){let s=((j*.09+off)%Lt+Lt)%Lt;const[x,y]=at(P,L,s);m4.makeTranslation(x,y,.03);DR.setMatrixAt(k,m4);if(!on)DR.setMatrixAt(k,m4.makeScale(0,0,0));k++}};
 const show=COVER(t)>.6;put(POUT,PL1,smp(SO,t)*3.2,show&&v<-.02);put(PIN,PL2,smp(SI,t)*3.2,show&&v>.02);put(PREL,PL3,smp(SR,t)*1.0,show&&vo);DR.instanceMatrix.needsUpdate=true}
function state(t){const f=phi(t),ram=ramAt(t);HS.rotation.z=f*D;const ae=[PVX+.47*Math.cos(f*D),PVY+.47*Math.sin(f*D)];PL.position.set(PX,ae[1]-1.4-.0,0);LINK.position.set((ae[0]+PX)/2,ae[1]-.06,0);LINK.rotation.z=Math.atan2(ae[0]-PX,.3)*.5;
 const pb=PL.position.y;pumpOil.scale.y=(pb-.5)/.5;pumpOil.position.y=(.5+pb)/2;pumpOilB.scale.y=(pb-.5);pumpOilB.position.y=(.5+pb)/2;
 RAM.position.y=.48+ram;ramOil.scale.y=Math.max(.001,ram/.52);ramOil.position.y=.48+ram/2;ramOilB.scale.y=Math.max(.001,ram);ramOilB.position.y=.48+ram/2;
 const v=smp(VEL,t);const open=cl(-v*2.2),inop=cl(v*2.2);BO.position.y=lp(.405,.33,open);BI.position.x=lp(1.0,1.12,inop);
 const kn=KNOB(t);KN.rotation.x=-kn*2*PI;ND.position.x=-.8-kn*.5;
 let ramE=ram;if(FORCE&&FORCE.drop){ramE=lp(ram,.15,FORCE.drop);RAM.position.y=.48+ramE}const sad=2.75+ramE,sOn=FORCE?FORCE.stand:STAND_IN(t),wh=WHEEL(t),wOn=wh<.01||t>=45.6;let ay=sad+.5;if(sOn>.99)ay=Math.max(ay,4.2);if(wOn)ay=Math.max(ay,(t<15||(FORCE&&FORCE.drop>0))?AX0:4.0);
 TR.rotation.z=Math.asin((ay-AX0)/36);
 if(t<15||FORCE)squish(RW,ay);else{squish(RW,99)}
 RW.G.position.set(wh>1?-(wh-1)*12:0,AX0,6.4+cl(wh)*1.6);RW.G.rotation.z=wh>1?(wh-1)*12/4:0;RW.G.visible=!(wh>=1.99&&t<45.6);
 STD.position.set(lp(14,0,sOn),0,1.0);STD.visible=sOn>0;
 const cu=COVER(t);CV.position.set(0,cu*4.5,cu*.6);CV.rotation.x=-cu*.25;CV.visible=cu<.97;
 J.updateMatrixWorld(true);const ge=new THREE.Vector3(7.0,0,0);HS.localToWorld(ge);HAND.position.copy(ge);HAND.position.y+=.05;HAND.rotation.y=0;HAND.visible=!(t>=19.6&&t<35.2)&&!(t>=38.6&&t<45.6);
 drops(t);return{ram,ay,f}}
// ---------------- cameras [t0,t1,from,to] ; 'j' = jack-local coords
const f=(p,l,v=36,j=0)=>({p,l,f:v,j});
const C=[
 [0,1.25,f([31,15,25],[0,5.5,2],40),f([29,14,23.5],[0,5.3,2],40)],
 [1.25,2.3,f([16.5,2.7,13.5],[2,2.9,3.4],38),f([15.5,2.6,12.6],[2,2.9,3.4],38)],
 [2.3,4.2,f([7,.45,16],[0,.9,6.4],34),f([6.4,.45,15],[0,.9,6.4],34)],
 [4.2,5.9,f([-8.5,.55,10.5],[0,.7,6.6],32),f([-7.6,.55,9.8],[0,.7,6.6],32)],
 [5.9,8.1,f([-24.5,2.6,14.5],[-32.5,1.2,6.4],36),f([-26.2,2.2,12.5],[-32.5,1.1,6.4],36)],
 [8.1,9.7,f([-3.6,1.3,3.4],[-1.0,.35,0],32,1),f([-3.2,1.2,3.0],[-1.0,.35,0],32,1)],
 [9.7,10.9,f([19,4.5,15],[4,2.6,4.2],38),f([18,4.3,14],[4,2.6,4.2],38)],
 [10.9,12.3,f([4.6,2.6,4.4],[0,3.3,3.4],34),f([4.4,2.75,4.1],[0,3.5,3.4],34)],
 [12.3,14.1,f([8.5,2.8,-1.5],[0,2.2,1.8],36),f([7.8,2.7,-1.0],[0,2.4,1.8],36)],
 [14.1,17.0,f([10,1.3,-4.5],[0,2.3,2.0],36),f([9.2,1.35,-4.0],[0,2.3,2.0],36)],
 [17.0,19.6,f([9,2.6,14],[0,2.2,3.4],36),f([4,1.9,10.5],[0,1.6,3.4],36)],
 [19.6,20.9,f([.6,1.6,7.2],[.35,1.4,0],34,1),f([.6,1.55,6.4],[.35,1.4,0],34,1)],
 [20.9,22.8,f([2.6,2.4,4.6],[1.3,1.5,0],32,1),f([2.4,2.3,4.1],[1.3,1.5,0],32,1)],
 [22.8,24.6,f([1.4,1.1,3.2],[1.0,.5,0],30,1),f([1.3,1.0,2.9],[1.0,.5,0],30,1)],
 [24.6,26.2,f([.4,1.6,4.2],[.1,1.0,0],32,1),f([.35,1.5,3.8],[.1,1.0,0],32,1)],
 [26.2,28.5,f([.75,1.3,5.0],[.7,1.0,0],32,1),f([.75,1.25,4.6],[.7,1.0,0],32,1)],
 [28.5,30.9,f([0,1.3,3.8],[0,1.0,0],32,1),f([0,1.25,3.4],[0,1.0,0],32,1)],
 [30.9,33.6,f([2.4,1.8,4.4],[1.4,1.5,0],32,1),f([2.3,1.75,4.0],[1.4,1.5,0],32,1)],
 [33.6,35.2,f([5.2,3.5,5.6],[0,3.7,3.4],32),f([4.8,3.5,5.3],[0,3.75,3.4],32)],
 [35.2,36.8,f([12,3.6,12.5],[2.5,2.4,3.5],38),f([11.2,3.4,11.6],[2.5,2.4,3.5],38)],
 [36.8,38.6,f([4.2,1.8,8.6],[1.3,.55,3.5],34),f([3.9,1.75,8.0],[1.3,.55,3.5],34)],
 [38.6,41.0,f([1.5,1.0,3.0],[1.2,.6,0],30,1),f([1.45,.95,2.7],[1.2,.6,0],30,1)],
 [41.0,42.4,f([6.5,2.6,7.5],[0,3.4,3.4],34),f([6.0,2.6,7.0],[0,3.45,3.4],34)],
 [42.4,44.0,f([-2.2,1.1,3.2],[-.7,.45,0],30,1),f([-2.0,1.05,2.9],[-.7,.45,0],30,1)],
 [44.0,45.6,f([-.7,1.7,5.0],[-.3,1.15,0],32,1),f([-.65,1.65,4.6],[-.3,1.15,0],32,1)],
 [45.6,47.0,f([20,2.4,22],[0,3.0,4],38),f([18.5,2.4,20.5],[0,3.0,4],38)],
 [47.0,48.3,f([16.5,2.7,13.5],[2,2.9,3.4],38),f([15.5,2.6,12.6],[2,2.9,3.4],38)],
 [48.3,DUR+.1,f([31,15,25],[0,5.5,2],40),f([29,14,23.5],[0,5.3,2],40)]];
const V3=a=>new THREE.Vector3(...a);const jw=a=>{J.updateMatrixWorld(true);return J.localToWorld(V3(a))};
function pose(t){const k=C.find(c=>t>=c[0]&&t<c[1])||C[C.length-1];const u0=cl((t-k[0])/(k[1]-k[0])),u=lp(u0,ss(u0),.5),m=(a,b)=>a.map((v,i)=>lp(v,b[i],u));
 let p=V3(m(k[2].p,k[3].p)),l=V3(m(k[2].l,k[3].l));if(k[2].j){p=l.clone().add(p.clone().sub(l).multiplyScalar(1.55));p=jw(p.toArray());l=jw(l.toArray())}
 cam.up.set(0,1,0);cam.position.copy(p);cam.lookAt(l);cam.fov=k[2].f;cam.updateProjectionMatrix();return k}
// ---------------- overlay
const cvs=document.createElement('canvas');cvs.width=W;cvs.height=H;const g=cvs.getContext('2d');document.body.appendChild(cvs);
const OR='#ff8a2a',YE='#f5c518',RED='#d8322a',GRN='#2fb35a';
function tx(s,x,y,z,c,al='left',it=0,wt=800){g.font=`${it?'italic ':''}${wt} ${z}px 'Liberation Sans',sans-serif`;g.textAlign=al;g.textBaseline='alphabetic';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=14;g.shadowOffsetY=3;g.lineJoin='round';g.lineWidth=z*.09;g.strokeStyle='rgba(8,10,14,.55)';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y);g.shadowBlur=0;g.shadowOffsetY=0}
const scr=v=>{const q=v.clone().project(cam);return[(q.x+1)*W/2,(1-q.y)*H/2]};
function tag(t,a,b,s,v,dx,dy){if(t<a||t>b)return;const[x,y]=scr(v),u=out((t-a)/.28);g.globalAlpha=cl((b-t)/.12);g.strokeStyle='#fff';g.lineWidth=5;g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=8;g.beginPath();g.arc(x,y,12,0,7);g.stroke();g.beginPath();g.moveTo(x+dx*.06,y+dy*.06);g.lineTo(x+dx*u,y+dy*u);g.stroke();g.shadowBlur=0;if(u>.7){g.font=`italic 800 62px 'Liberation Sans',sans-serif`;const w=g.measureText(s).width;let X=x+dx;if(dx<0&&X-w<60)X=60+w;if(dx>=0&&X+w>960)X=960-w;tx(s,X,y+dy+(dy<0?-20:66),62,'#fff',dx<0?'right':'left',1)}g.globalAlpha=1}
function pill(t,a,b,s,y,col=OR,ic=0){if(t<a||t>b)return;g.globalAlpha=Math.min(out((t-a)/.25),cl((b-t)/.12));g.font=`italic 800 54px 'Liberation Sans',sans-serif`;const w=Math.min(1040,g.measureText(s).width+(ic?150:100));g.fillStyle='rgba(14,17,22,.88)';g.strokeStyle=col;g.lineWidth=5;g.beginPath();g.roundRect(W/2-w/2,y-4,w,92,46);g.fill();g.stroke();
 if(ic==1){g.fillStyle=GRN;g.beginPath();g.arc(W/2-w/2+52,y+41,25,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.moveTo(W/2-w/2+40,y+42);g.lineTo(W/2-w/2+50,y+53);g.lineTo(W/2-w/2+65,y+30);g.stroke()}
 if(ic==2){g.fillStyle=RED;g.beginPath();g.arc(W/2-w/2+52,y+41,25,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.moveTo(W/2-w/2+42,y+31);g.lineTo(W/2-w/2+62,y+51);g.moveTo(W/2-w/2+62,y+31);g.lineTo(W/2-w/2+42,y+51);g.stroke()}
 tx(s,W/2+(ic?30:0),y+60,54,'#fff','center',1);g.globalAlpha=1}
function big(t,a,b,s,x,y,z,c='#fff'){if(t<a||t>b)return;const u=out((t-a)/.18);g.save();g.globalAlpha=Math.min(1,cl((b-t)/.12));g.translate(x,y);g.scale(.8+.2*u,.8+.2*u);tx(s,0,0,z,c,'center',1,900);g.restore()}
function arr(x,y,vx,vy,len,w=1,al=1){const n=Math.hypot(vx,vy)||1;vx/=n;vy/=n;const ex=x+vx*len,ey=y+vy*len;g.globalAlpha=al;g.lineCap='round';for(const[c,lw]of[['#1d1b16',18*w],[YE,11*w]]){g.strokeStyle=c;g.lineWidth=lw;g.beginPath();g.moveTo(x,y);g.lineTo(ex-vx*12*w,ey-vy*12*w);g.stroke()}
 g.fillStyle=YE;g.strokeStyle='#1d1b16';g.lineWidth=4;g.beginPath();g.moveTo(ex+vx*12*w,ey+vy*12*w);g.lineTo(ex-vx*18*w-vy*20*w,ey-vy*18*w+vx*20*w);g.lineTo(ex-vx*18*w+vy*20*w,ey-vy*18*w-vx*20*w);g.closePath();g.stroke();g.fill();g.globalAlpha=1}
function curl(t,a,b,x,y,R,cw,lab){if(t<a||t>b)return;const u=out((t-a)/.4);g.globalAlpha=cl((b-t)/.15);const s0=-PI*.8,s1=s0+(cw?1:-1)*PI*1.3*u;for(const[c,w]of[['#1d1b16',20],[YE,12]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,R,s0,s1,!cw);g.stroke()}const ex=x+R*Math.cos(s1),ey=y+R*Math.sin(s1),dx=(cw?-1:1)*Math.sin(s1),dy=(cw?1:-1)*Math.cos(s1);
 g.fillStyle=YE;g.strokeStyle='#1d1b16';g.lineWidth=4;g.beginPath();g.moveTo(ex+dx*26,ey+dy*26);g.lineTo(ex-dy*22,ey+dx*22);g.lineTo(ex+dy*22,ey-dx*22);g.closePath();g.stroke();g.fill();if(lab)tx(lab,x,y+R+80,52,'#fff','center',1);g.globalAlpha=1}
function bracket(t,a,b,p0,p1,lab,side=1,col=YE){if(t<a||t>b)return;const[x0,y0]=scr(p0),[x1,y1]=scr(p1);g.globalAlpha=Math.min(out((t-a)/.2),cl((b-t)/.12));const X=Math.max(x0,x1)+side*40;g.strokeStyle='#1d1b16';g.lineWidth=14;g.beginPath();g.moveTo(X-16,y0);g.lineTo(X,y0);g.lineTo(X,y1);g.lineTo(X-16,y1);g.stroke();g.strokeStyle=col;g.lineWidth=7;g.stroke();tx(lab,X+24,(y0+y1)/2+20,58,col,'left',1,900);g.globalAlpha=1}
let CAP=[];export function setCaps(c){CAP=c}
function over(t,s){
 const hook=(a,b)=>{big(t,a,b,'ONE HAND.',W/2,330,124);big(t,a+.5,b,'ONE PICKUP.',W/2,470,124,OR)};
 hook(0,1.45);hook(47.0,DUR);pill(t,1.45,2.3,'BOTTLE JACK',300,OR);pill(t,47.6,DUR,'BOTTLE JACK',540,OR);
 pill(t,2.4,3.9,'FLAT TIRE',300,RED,2);pill(t,4.3,5.9,'WHEEL OFF THE GROUND',300,GRN,1);
 pill(t,6.0,7.1,'FLAT, SOLID CONCRETE',300,GRN,1);pill(t,7.1,8.1,'WHEELS CHOCKED',300,GRN,1);tag(t,7.2,8.05,'CHOCK',V3([FX+4.4,2.0,7.5]),60,-260);
 pill(t,8.2,9.7,'TWIST IT SHUT (CLOCKWISE)',300,OR);curl(t,8.25,9.6,W/2+20,860,120,1,'');tag(t,8.3,9.6,'RELEASE VALVE',jw([-1.2,.36,.1]),-40,-330);
 pill(t,9.8,10.9,'PUMP THE HANDLE',300,OR);
 tag(t,11.0,12.25,'RAM',jw([.3,2.75+s.ram-.6,.35]),160,-260);
 pill(t,12.4,14.05,'JACK STANDS HOLD IT',300,GRN,1);tag(t,13.0,14.05,'JACK STAND',V3([0,2.6,1.0]),-80,-300);
 pill(t,14.2,16.95,'NEVER UNDER A JACK-ONLY LIFT',300,RED,2);pill(t,14.35,15.85,'STAND HOLDS THE TRUCK',420,GRN,1);pill(t,15.95,16.95,'JACK ALONE: NEVER',420,RED,2);
 big(t,17.65,19.55,'HOW?',W/2,420,160,OR);
 tag(t,21.1,22.75,'PUMP PISTON',jw([PX+.12,PL.position.y+.3,0]),120,-300);
 tag(t,23.4,24.55,'STEEL BALL',jw([PX,BO.position.y,.05]),-120,-330);tag(t,24.9,26.15,'BIG RAM',jw([0,.48+s.ram+.4,.4]),150,220);
 if(t>=26.3&&t<30.85){const al=Math.min(out((t-26.3)/.3),cl((30.85-t)/.12));const pb=PL.position.y,yb=.48+s.ram;
  const[a1,b1]=scr(jw([PX,pb-.02,0]));arr(a1,b1+70,0,-1,60,.8,al);
  for(let i=0;i<7;i++){const x=-.36+i*.12;const[xa,ya]=scr(jw([x,yb-.02,0]));arr(xa,ya+70,0,-1,60,.8,al)}}
 pill(t,26.4,28.45,'SAME PUSH, EVERY SQUARE INCH',300,OR);pill(t,28.7,30.85,'MORE AREA = MORE PUSH',300,OR);
 tag(t,26.6,28.4,'1 PUSH',jw([PX,.98,0]),-20,-380);
 bracket(t,31.95,33.55,jw([PX+.18,pbOf(PU)+1.35,0]),jw([PX+.18,pbOf(PD)+1.35,0]),'A LOT');
 pill(t,33.75,35.15,'RAM: BARELY MOVES',300,OR);
 big(t,35.3,36.75,"NOT STRONGER.",W/2,330,110);pill(t,36.85,38.55,'JUST DOZENS OF PUMPS',300,OR);
 tag(t,39.4,40.95,'SEATS SHUT',jw([PX,.42,.05]),-160,-320);tag(t,39.9,40.95,'REFILLS',jw([1.05,.7,.05]),120,-520);
 pill(t,41.05,42.35,'TRUCK STAYS UP',300,GRN,1);
 curl(t,42.6,43.95,W/2-30,900,120,0,'');pill(t,42.5,44.0,'OPEN IT SLOWLY',300,YE);
 tag(t,44.1,45.55,'OIL HEADS HOME',jw([-.62,1.2,.05]),-20,-380);
 pill(t,45.7,46.95,'DOWN IT COMES',300,OR);
 let c=null;for(const x of CAP)if(t>=x[0]-.02&&t<x[1])c=x;if(c&&t>=1.45&&t<47.0){g.font="800 72px 'Liberation Sans',sans-serif";const w=g.measureText(c[2]).width+70;g.fillStyle='rgba(10,12,16,.55)';g.beginPath();g.roundRect(W/2-w/2,1380,w,100,30);g.fill();tx(c[2],W/2,1452,72,'#fff','center',0,800)}
 g.globalAlpha=.85;tx('HARD HAT FACTS',W/2,1800,40,'#fff','center',0,900);g.globalAlpha=1}
let FORCE=null,DROP=0;const MODE=window.MODE||'';
function camSet(p,l,fv){cam.up.set(0,1,0);cam.position.set(...p);cam.lookAt(...l);cam.fov=fv;cam.updateProjectionMatrix()}
function ytA(t){const st=state(t*2.3/3.9);const u=ss(t/3.9);camSet([lp(5.6,5.0,u),lp(1.0,1.1,u),lp(7.6,6.9,u)],[0,2.9,3.4],36);draw();g.clearRect(0,0,W,H);g.drawImage(r.domElement,0,0);vig();
 big(t,0,2.55,'A COLUMN',W/2,330,124);big(t,.45,2.55,'OF OIL.',W/2,470,130,OR);pill(t,2.6,3.9,'BOTTLE JACK',300,OR);tag(t,.9,2.5,'OIL INSIDE',jw([0,1.2,.6]),150,280);capDraw(t,0,99);wm()}
function ytB(t){let sc;const IM=t>=2.0&&t<9.8;
 if(t<2.0){sc=12.4+t*.85;}else sc=14.1;
 FORCE={stand:IM?(t<3.9?1-ss((t-3.1)/.8):0):1,drop:IM?ss((t-6.75)/.2):0};
 const st=state(sc);FORCE=null;
 if(t<2.0)camSet([lp(8.5,7.8,t/2.0),2.8,lp(-1.5,-1.0,t/2.0)],[0,2.3,1.8],36);
 else if(t<9.8){const u=ss((t-2.0)/7.8);camSet([lp(18,16.5,u),lp(2.3,2.2,u),lp(9.5,8.6,u)],[0,2.8,3.4],38)}
 else{const u=ss((t-9.8)/3.5);camSet([lp(7.6,7.1,u),2.7,lp(-1.0,-.6,u)],[0,2.5,1.8],36)}
 draw();g.clearRect(0,0,W,H);if(IM){g.filter='grayscale(.75) brightness(.85)'}g.drawImage(r.domElement,0,0);g.filter='none';vig();
 pill(t,.1,1.95,'JACK STANDS HOLD IT',300,GRN,1);
 if(IM){big(t,2.1,4.2,'PICTURE THIS',W/2,330,110,'#ddd');pill(t,4.3,7.5,'JACKS CAN FAIL',300,YE);pill(t,7.6,9.75,'NOTHING ELSE HOLDING IT',300,RED,2)}
 pill(t,9.9,13.3,'THE STANDS MATTER MORE',300,GRN,1);capDraw(t,0,99);wm()}
function vig(){const v=g.createRadialGradient(W/2,H*.48,H*.3,W/2,H*.5,H*.72);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.4)');g.fillStyle=v;g.fillRect(0,0,W,H)}
function capDraw(t,a,b){let c=null;for(const x of CAP)if(t>=x[0]-.02&&t<x[1])c=x;if(c&&t>=a&&t<b){g.font="800 72px 'Liberation Sans',sans-serif";const w=g.measureText(c[2]).width+70;g.fillStyle='rgba(10,12,16,.55)';g.beginPath();g.roundRect(W/2-w/2,1380,w,100,30);g.fill();tx(c[2],W/2,1452,72,'#fff','center',0,800)}}
function wm(){g.globalAlpha=.85;tx('HARD HAT FACTS',W/2,1800,40,'#fff','center',0,900);g.globalAlpha=1}
export function seek(t){if(MODE=='yta')return ytA(t);if(MODE=='ytb')return ytB(t);const s=state(t);pose(t);draw();g.clearRect(0,0,W,H);g.drawImage(r.domElement,0,0);const v=g.createRadialGradient(W/2,H*.48,H*.3,W/2,H*.5,H*.72);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.4)');g.fillStyle=v;g.fillRect(0,0,W,H);over(t,s)}
window.isBlur=t=>false;window.OPENER={DURATION:MODE=='yta'?3.9:MODE=='ytb'?13.3:DUR,seek,setCaps,jpg:()=>cvs.toDataURL('image/jpeg',.93),ready:true};
