import AN from './an.json';
import {r,S,cam,THREE,W,H,D,M,add,ext,box,cyl,steel,cv,wear,draw} from './base.js';
// TAPE MEASURE SPRING (backup Short, Dec 30 2026). 1 unit = 1 inch. Board end face at x=-34, board top y=0.
const DUR=49.6,DURN=49.6,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lp=(a,b,u)=>a+(b-a)*u,out=x=>1-Math.pow(1-cl(x),3);
const ramp=(t,a,b)=>ss((t-a)/(b-a));
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
// ---------------- materials
M.chrome=steel('#d5dade',.22);M.chrome2=steel('#aab1b7',.32);M.bolt=steel('#c9ced3',.4);
M.case=new THREE.MeshPhysicalMaterial({color:'#d4500f',roughness:.42,clearcoat:.5,clearcoatRoughness:.3,roughnessMap:wear,bumpMap:wear,bumpScale:.35});
M.rubber=new THREE.MeshStandardMaterial({color:'#23262b',roughness:.75,metalness:.05,bumpMap:wear,bumpScale:.8});
M.cutp=new THREE.MeshStandardMaterial({color:'#ff6a10',roughness:.55});M.brassP=steel('#d4a24a',.3,{bumpScale:.02,roughnessMap:null});
M.spr=steel('#ffffff',.26,{side:THREE.DoubleSide,vertexColors:true});M.drum=steel('#59616a',.5);M.drumb=new THREE.MeshStandardMaterial({color:'#41464d',roughness:.8,metalness:.25,bumpMap:wear,bumpScale:.6});
M.glove=new THREE.MeshPhysicalMaterial({color:'#2c2f34',roughness:.55,clearcoat:.25,clearcoatRoughness:.5,bumpMap:wear,bumpScale:2.6});M.seam=new THREE.MeshStandardMaterial({color:'#8a8f96',roughness:.9});M.knit=new THREE.MeshStandardMaterial({color:'#7d838b',roughness:.97,bumpMap:wear,bumpScale:4});M.sleeve=new THREE.MeshStandardMaterial({color:'#2f4560',roughness:.9,bumpMap:wear,bumpScale:1.4});
M.paint=new THREE.MeshStandardMaterial({color:'#f5c518',roughness:.5});
const grain=cv(1024,512,(g,w,h)=>{g.fillStyle='#c99a5e';g.fillRect(0,0,w,h);for(let i=0;i<120;i++){const y=rnd()*h,a=4+rnd()*14,p=rnd()*6,v=rnd();g.strokeStyle=v>.5?`rgba(120,70,28,${.12+rnd()*.3})`:`rgba(240,205,150,${.1+rnd()*.25})`;g.lineWidth=.8+rnd()*3.5;g.beginPath();for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x/170+p)*a);g.stroke()}});grain.colorSpace=THREE.SRGBColorSpace;
const gTop=grain.clone();gTop.repeat.set(1/14,1/6);gTop.needsUpdate=true;
M.wood=new THREE.MeshStandardMaterial({map:gTop,roughness:.7,bumpMap:wear,bumpScale:.5});
const endg=cv(512,256,(g,w,h)=>{g.fillStyle='#b88a52';g.fillRect(0,0,w,h);for(let R=8;R<700;R+=9+rnd()*8){g.strokeStyle=`rgba(110,66,26,${.25+rnd()*.3})`;g.lineWidth=2+rnd()*3;g.beginPath();g.arc(w*.5,h*1.9,R,0,7);g.stroke()}});endg.colorSpace=THREE.SRGBColorSpace;
M.endw=new THREE.MeshStandardMaterial({map:endg,roughness:.8});
M.bench=new THREE.MeshStandardMaterial({color:'#3b3f45',roughness:.85,metalness:.15,bumpMap:wear,bumpScale:1});
// ---------------- world: bench + board (2x6 flat) + pencil mark
{const FY=-30;{const fl=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.MeshStandardMaterial({color:'#8d8a84',roughness:.92,bumpMap:wear,bumpScale:1.5,roughnessMap:wear}));fl.rotation.x=-Math.PI/2;fl.position.y=FY;fl.receiveShadow=true;S.add(fl)}
 const hw=new THREE.MeshStandardMaterial({map:(()=>{const t=grain.clone();t.repeat.set(1/20,1/4);t.needsUpdate=true;return t})(),roughness:.75,color:'#d8c3a0',bumpMap:wear,bumpScale:.5});
 for(const X of[-27,1]){box(S,hw,X-.75,X+.75,-5.0,-1.5,-15,15);for(const zs of[-1,1])for(const xs of[-1,1]){const lg=add(S,new THREE.BoxGeometry(1.5,27,3.5),hw,X+xs*3.2,-5-13.3,zs*11.5);lg.rotation.z=xs*.24;lg.rotation.x=-zs*.12}
  box(S,hw,X-.75,X+.75,-18,-15,-11.2,11.2)}
 const bd=new THREE.Mesh(new THREE.BoxGeometry(42,1.5,5.5),[M.endw,M.endw,M.wood,M.wood,M.wood,M.wood]);bd.position.set(-13,-.75,0);bd.castShadow=bd.receiveShadow=true;S.add(bd);
 const pen=new THREE.MeshStandardMaterial({color:'#2a2622',roughness:.9});
 const v1=null;
 {const pc=new THREE.Group();S.add(pc);const pm=new THREE.MeshStandardMaterial({color:'#b8262a',roughness:.55});const wd=new THREE.MeshStandardMaterial({color:'#d9b07a',roughness:.8});
  box(pc,pm,-3.2,3.2,-.18,.18,-.5,.5);const tip=add(pc,new THREE.ConeGeometry(.42,1.2,4),wd,3.8,0,0);tip.rotation.z=-Math.PI/2;tip.scale.set(1,1,.45);box(pc,pen,4.25,4.5,-.06,.06,-.1,.1);pc.position.set(-19,.12,1.9);pc.rotation.y=.35;pc.scale.set(.75,.6,.6);}
 for(const[x,z,a]of[[2.5,1.9,.4],[4.2,1.2,2.1],[-16,2.0,1.2]]){const sw=new THREE.Group();S.add(sw);const zc=steel('#c7b9a0',.35);cyl(sw,zc,.06,1.6,0,0,0,12);const hd=cyl(sw,zc,.16,.06,0,0,.8,20);sw.position.set(x,.08,z);sw.rotation.y=a;}
 {const dm=new THREE.MeshStandardMaterial({color:'#e2c18e',roughness:.95});const n=260,im=new THREE.InstancedMesh(new THREE.BoxGeometry(.05,.02,.05),dm,n);const o=new THREE.Object3D();for(let i=0;i<n;i++){const x=-33.6+Math.pow(rnd(),1.6)*40,z=-2.6+rnd()*5.2;o.position.set(x,.01,z);o.rotation.set(0,rnd()*6,0);const s=.6+rnd()*1.8;o.scale.set(s,1,s*.7);o.updateMatrix();im.setMatrixAt(i,o.matrix)}im.receiveShadow=true;S.add(im)}}
// ---------------- the tape measure case. local: x -1.6..1.6 (mouth at -x), y 0..3, z -.8...8
export const CG=new THREE.Group();S.add(CG);{const sh=cv(256,256,(g,w,h)=>{const q=g.createRadialGradient(w/2,h/2,10,w/2,h/2,w/2);q.addColorStop(0,'rgba(0,0,0,.75)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,w,h)});const m=new THREE.Mesh(new THREE.PlaneGeometry(4.4,2.4),new THREE.MeshBasicMaterial({map:sh,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(.1,.004,0);CG.add(m)}
const C=[.1,1.5],RD=.75,RMAX=1.2,KB=.0254;
const plate=()=>{const s=new THREE.Shape();s.moveTo(-1.6,0);s.lineTo(1.0,0);s.absarc(1.0,.6,.6,-Math.PI/2,0);s.lineTo(1.6,2.4);s.absarc(1.0,2.4,.6,0,Math.PI/2);s.lineTo(-1.0,3.0);s.absarc(-1.0,2.4,.6,Math.PI/2,Math.PI);s.lineTo(-1.6,0);return s};
M.caseIn=M.case.clone();M.caseIn.color.set('#7a2a08');M.caseIn.clearcoat=.1;add(CG,ext(plate(),.12,.02),M.caseIn,0,0,-.8);
// perimeter walls (cut paint on their front faces at z .66-.68)
const WZ0=-.68,WZ1=.66;
for(const b of[[-1.6,1.0,0,.16],[-1.0,1.0,2.84,3.0],[1.44,1.6,.6,2.4],[-1.6,-1.44,.36,2.4]]){box(CG,M.case,b[0],b[1],b[2],b[3],WZ0,WZ1);const c=box(CG,M.cutp,b[0],b[1],b[2],b[3],WZ1,WZ1+.02);c.castShadow=false}
for(const[cx,cy,a0]of[[1.0,.6,-Math.PI/2],[1.0,2.4,0],[-1.0,2.4,Math.PI/2]]){const s=new THREE.Shape();s.absarc(cx,cy,.6,a0,a0+Math.PI/2,false);s.absarc(cx,cy,.44,a0+Math.PI/2,a0,true);add(CG,ext(s,WZ1-WZ0,.0,24),M.case,0,0,WZ0);const c=add(CG,ext(s,.02,0,24),M.cutp,0,0,WZ1);c.castShadow=false}
const BUMP=[];// black rubber bumpers on the outside corners
for(const[x,y,a]of[[1.0,.6,-45],[1.0,2.4,45],[-1.0,2.4,135]]){const q=add(CG,new THREE.CylinderGeometry(.62,.62,1.62,32,1,true,(90-a-40)*D,80*D),M.rubber,x,y,0);q.rotation.x=Math.PI/2;BUMP.push(q)}
box(CG,M.rubber,-1.66,-1.6,.0,.36,-.8,.8);// nose bumper under the mouth
// mouth guide (floor under the blade inside)
box(CG,M.chrome2,-1.44,-.95,.16,.19,-.52,.52);
// post (fixed to the back plate), slot
const post0=0;const post=cyl(CG,M.brassP,.12,1.1,C[0],C[1],-.13,32);cyl(CG,M.chrome2,.2,.06,C[0],C[1],-.65,6);box(CG,M.rubber,C[0]-.02,C[0]+.02,C[1]+.03,C[1]+.125,-.3,.3);
// drum (rotates about the post)
export const DG=new THREE.Group();DG.position.set(C[0],C[1],0);CG.add(DG);
{const s=new THREE.Shape();s.absarc(0,0,RD,0,Math.PI*2,false);const h=new THREE.Path();h.absarc(0,0,.68,0,Math.PI*2,true);s.holes.push(h);add(DG,ext(s,1.04,.01,72),M.drum,0,0,-.52);
 const c=add(DG,(()=>{const g=new THREE.RingGeometry(.68,RD,72);return g})(),M.cutp,0,0,.521);c.castShadow=false;
 cyl(DG,M.drumb,RD,.04,0,0,-.5,72);
 box(DG,M.paint,-.05,.05,.69,.74,.5,.53);// paint tick on the drum rim (shows it turning)
 box(DG,M.brassP,-.07,.07,.58,.69,-.45,.45);}
// blade roll on the drum (yellow, rebuilt when its radius changes)
const NW=30,PW=8.4,ringT=cv(1024,1024,(g,w,h)=>{g.fillStyle='#d49a12';g.fillRect(0,0,w,h);g.lineCap='round';for(let k=0;k<NW;k++){const v=rnd();g.strokeStyle=`rgb(${226+v*20|0},${168+v*26|0},${24+v*24|0})`;g.lineWidth=6.2;g.beginPath();for(let a=0;a<=6.3;a+=.03){const R=280+(k+a/6.283)*PW;g.lineTo(w/2+R*Math.cos(a),h/2+R*Math.sin(a))}g.stroke()}g.strokeStyle='rgba(30,20,4,.95)';g.lineWidth=2.4;g.beginPath();for(let a=0;a<NW*6.283;a+=.02){const R=280+a/6.283*PW+PW/2;g.lineTo(w/2+R*Math.cos(a),h/2+R*Math.sin(a))}g.stroke()});ringT.colorSpace=THREE.SRGBColorSpace;
M.rollF=new THREE.MeshStandardMaterial({map:ringT,roughness:.45,metalness:.35});M.rollS=new THREE.MeshStandardMaterial({color:'#e7b21a',roughness:.38,metalness:.35});
const rollF=add(CG,new THREE.BufferGeometry(),M.rollF,C[0],C[1],.5);const rollS=add(CG,new THREE.BufferGeometry(),M.rollS,C[0],C[1],0);rollS.rotation.x=Math.PI/2;let lastR=-1;
function setRoll(R){if(Math.abs(R-lastR)<.003)return;lastR=R;rollF.geometry.dispose();rollF.geometry=(()=>{const g=new THREE.RingGeometry(RD,R,128,1),p=g.attributes.position,uv=g.attributes.uv,K=.5*(512)/(280+44*5.2)/R*1024/1024;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),rr=Math.hypot(x,y),a=Math.atan2(y,x),q=(280+(rr-RD)/(RMAX-RD)*NW*PW)/1024;uv.setXY(i,.5+q*Math.cos(a),.5+q*Math.sin(a))}return g})();rollS.geometry.dispose();rollS.geometry=new THREE.CylinderGeometry(R,R,1.0,96,1,true)}
// blade texture: 40 inches, 102 px per inch, numbers upright for a viewer on +z
const PXI=102,bladeT=cv(4096,128,(g,w,h)=>{g.fillStyle='#f2c21b';g.fillRect(0,0,w,h);g.fillStyle='#1a1a1a';
 for(let i=0;i<=40*16;i++){const x=i*PXI/16,l=i%16==0?46:i%8==0?34:i%4==0?24:i%2==0?16:10;g.fillRect(x-1.2,0,2.4,l);g.fillRect(x-1.2,h-l,2.4,l)}
 g.font="900 58px 'Liberation Sans',sans-serif";g.textAlign='center';g.textBaseline='middle';for(let i=1;i<40;i++){if(i%12==0){g.fillStyle='#c8241b';g.fillRect(i*PXI-40,36,80,58);g.fillStyle='#fff'}else g.fillStyle='#1a1a1a';g.fillText(String(i),i*PXI,66)}});
bladeT.colorSpace=THREE.SRGBColorSpace;bladeT.wrapS=bladeT.wrapT=THREE.ClampToEdgeWrapping;bladeT.anisotropy=16;
M.blade=new THREE.MeshStandardMaterial({map:bladeT,color:'#d6c69a',roughness:.66,metalness:.05,envMapIntensity:.4,side:THREE.DoubleSide});
const BY=.2;// blade centre height (local)
export const BG=new THREE.Group();BG.position.set(-1.6,BY,0);CG.add(BG);
const bladeO=add(BG,(()=>{const g=new THREE.PlaneGeometry(1,1,1,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setZ(i,.035*(4*y*y))}g.computeVertexNormals();return g})(),M.blade,0,.006,0);bladeO.rotation.x=-Math.PI/2;bladeO.castShadow=false;
const bladeU=add(BG,new THREE.BoxGeometry(1,.01,1),M.rollS,0,-.001,0);
const bladeA=box(CG,M.rollS,-1.6,-.95,BY-.006,BY+.006,-.5,.5);// inside, under the shoe
const bladeB=add(CG,new THREE.BoxGeometry(1,.012,1),M.rollS,0,0,0);
// hook (world group, placed at the blade end)
export const HK=new THREE.Group();CG.add(HK);{box(HK,M.bolt,-.045,0,0,BY+.012,-.55,.55);box(HK,M.bolt,-.045,.38,BY+.006,BY+.02,-.45,.45);for(const z of[-.25,.25])cyl(HK,M.chrome,.04,.02,.25,BY+.025,z,12).rotation.x=0;}
// lock: slider on the nose, rod, rubber shoe
export const LK=new THREE.Group();CG.add(LK);{box(LK,M.rubber,-1.72,-1.6,1.15,1.55,-.3,.3);for(let i=0;i<4;i++)box(LK,M.rubber,-1.76,-1.72,1.2+i*.1,1.24+i*.1,-.28,.28);
 box(LK,M.brassP,-1.6,-1.42,1.3,1.38,-.06,.06);box(LK,M.brassP,-1.42,-1.34,.44,1.38,-.06,.06);box(LK,M.brassP,-1.42,-1.08,.30,.46,-.42,.42)}
// spring (flat spiral ribbon, rebuilt from the drum angle)
const spr=add(CG,new THREE.BufferGeometry(),M.spr,C[0],C[1],0);let lastPhi=-99;
const RIN=.15,ROUT=.655,SP=.04,N0=3,HZ=.4,TH=.015;
function setSpring(phi,w){if(Math.abs(phi-lastPhi)<.002)return;lastPhi=phi;const T=N0+phi/(2*Math.PI),n=Math.ceil(T*90),P=[];
 const ri=k=>k<T-1?RIN+SP*k:RIN+SP*(T-1)+(ROUT-RIN-SP*(T-1))*(k-(T-1)),ro=k=>k<1?RIN+(ROUT-SP*(T-1)-RIN)*k:ROUT-SP*(T-k);
 for(let i=0;i<=n;i++){const u=i/n,k=u*T,th=Math.PI/2-k*2*Math.PI,R=RIN+(ROUT-RIN)*Math.pow(u,1+1.3*cl(phi/PHIM))+.006*Math.sin(k*2.3+1)*u;P.push([R,th])}
 const pos=[],q=(a,b,c,d)=>pos.push(...a,...b,...c,...a,...c,...d);
 for(let i=0;i<n;i++){const[R0,t0]=P[i],[R1,t1]=P[i+1];const v=(R,t,o,z)=>[(R+o)*Math.cos(t),(R+o)*Math.sin(t),z];
  q(v(R0,t0,-TH,HZ),v(R0,t0,TH,HZ),v(R1,t1,TH,HZ),v(R1,t1,-TH,HZ));q(v(R0,t0,TH,-HZ),v(R0,t0,-TH,-HZ),v(R1,t1,-TH,-HZ),v(R1,t1,TH,-HZ));
  q(v(R0,t0,TH,HZ),v(R0,t0,TH,-HZ),v(R1,t1,TH,-HZ),v(R1,t1,TH,HZ));q(v(R0,t0,-TH,-HZ),v(R0,t0,-TH,HZ),v(R1,t1,-TH,HZ),v(R1,t1,-TH,-HZ))}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));{const col=[];for(let i=0;i<n;i++){const u=i/n,c=u<.09?[.1,.95,.3]:u>.91?[1,.45,.05]:[.72,.78,.86];for(let k=0;k<24;k++)col.push(...c)}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3))}g.computeVertexNormals();spr.geometry.dispose();spr.geometry=g}
// inner end tab in the post slot
box(CG,M.brassP,C[0]-.02,C[0]+.02,C[1]+.1,C[1]+.17,-.42,.42);
// cover (pops off toward the viewer)
export const CV=new THREE.Group();CG.add(CV);const SCR=[];{add(CV,ext(plate(),.12,.02),M.case,0,0,.68);const dec=cv(512,512,(g,w,h)=>{g.fillStyle='#202327';g.fillRect(0,0,w,h);g.strokeStyle='#3a3e44';g.lineWidth=10;g.beginPath();g.arc(w/2,h/2,226,0,7);g.stroke();g.textAlign='center';g.fillStyle='#ff7a1a';g.font="italic 900 96px 'Liberation Sans',sans-serif";g.fillText('HHF',w/2,190);g.fillStyle='#e8e8e8';g.font="900 70px 'Liberation Sans',sans-serif";g.fillText('25 FT',w/2,380);g.globalAlpha=.35;g.fillStyle='#000';for(let i=0;i<40;i++){g.fillRect(40+rnd()*430,40+rnd()*430,2+rnd()*14,1.5)}g.globalAlpha=1});dec.colorSpace=THREE.SRGBColorSpace;dec.center.set(.5,.5);dec.rotation=Math.PI/2;dec.wrapS=dec.wrapT=THREE.ClampToEdgeWrapping;dec.repeat.set(1,1);M.dec=new THREE.MeshStandardMaterial({map:dec,roughness:.75,bumpMap:wear,bumpScale:.5});const d=cyl(CV,[M.rubber,M.dec,M.rubber],.95,.04,C[0],C[1],.82,64);cyl(CV,M.chrome2,.16,.04,C[0],C[1],.85,6);
 {}for(const[x,y]of[[-1.2,2.5],[1.25,.35],[1.25,2.6]]){const sc=cyl(CV,M.chrome2,.07,.03,x,y,.815,16);const sl=box(sc,M.rubber,-.05,.05,-.012,.012,-.02,.02);sl.position.set(0,.016,0);SCR.push(sc)}}
const CVM=[];{const mm=new Map();CV.traverse(o=>{if(!o.isMesh)return;const f=m=>{if(!mm.has(m)){const c=m.clone();mm.set(m,c);CVM.push(c)}return mm.get(m)};o.material=Array.isArray(o.material)?o.material.map(f):f(o.material)})}
// ---------------- timeline
const CXB=-6.4,HOOKX=-34,LH=26;
const zipL=(t,a,b,L0)=>L0*(1-Math.pow(cl((t-a)/(b-a)),2))+.05*Math.pow(cl((t-a)/(b-a)),2);
const jolt=t=>{let x=0;for(const h of[.95,9.55,43.45])if(t>h&&t<h+.35)x-=.06*Math.sin((t-h)*40)*Math.exp(-(t-h)*14);return x};
function CP(t){return[CXB+jolt(t),0,0]}
function LO(t){if(t<.3)return LH;if(t<2.8)return zipL(t,.3,.95,LH);if(t<4.6)return lp(.05,LH,ramp(t,2.8,3.95));if(t<9.0)return LH;if(t<11.95)return zipL(t,9.0,9.55,LH);
 if(t<14.95)return LH;if(t<16.5)return .05+(LH-.05)*(1-ramp(t,14.95,16.45));
 if(t<30.45)return .05;if(t<34.1)return lp(.05,20,ramp(t,30.45,34.1));if(t<39.5)return lp(20,24,ramp(t,34.1,35.6));if(t<43.45)return 24*(1-Math.pow(cl((t-39.5)/3.95),1.7))+.05;
 if(t<46.6)return .05;return lp(.05,LH,ramp(t,46.6,48.6))}
// hook end drop (blade tip bends down over the board end while hooked)
const HD0=-.205;function HY(t){const up=(a)=>HD0*(1-ramp(t,a,a+.05)),dn=(a)=>HD0*ramp(t,a,a+.12);
 if(t<2.8)return up(.3);if(t<9.0)return t<3.95?0:dn(3.95);if(t<11.95)return up(9.0);if(t<16.5)return up(14.95);if(t<46.6)return 0;return t<48.6?0:dn(48.6)}
function LKs(t){if(t<2.68)return 1-ramp(t,.1,.25);if(t<7.95)return ramp(t,5.9,6.15);if(t<11.95)return 1-ramp(t,8.45,8.7);if(t<16.5)return 1-ramp(t,14.82,14.98);return ramp(t,36.1,36.3)*(1-ramp(t,39.15,39.35))+ramp(t,48.85,49.05)}
const PEEK=t=>0;
const COV=t=>ramp(t,19.0,20.4)*(1-ramp(t,44.05,44.85)),SCW=t=>ramp(t,18.2,18.95)*(1-ramp(t,44.85,45.3));
const RR=L=>Math.sqrt(RMAX*RMAX-KB*L),PHI=L=>(2/KB)*(RMAX-RR(L)),PHIM=PHI(24);
function state(t){const c=CP(t);CG.position.set(...c);const L=LO(t),R=RR(L),phi=PHI(L),lk=LKs(t);
 DG.rotation.z=-phi;rollF.rotation.z=-phi;{const q=0;M.spr.emissive.setRGB(.22*q,.06*q,0);M.spr.color.set('#ffffff')}setRoll(R);setSpring(phi,.35+.65*cl(phi/PHIM));
 // outside blade: from the mouth (-1.6) to the hook
 const hy=HY(t),a=Math.asin(cl(-hy/Math.max(L,.5),-1,1));BG.rotation.z=a;const x0=-1.6-L*Math.cos(a);bladeO.scale.set(L,1,1);bladeO.position.x=-L/2;bladeT.repeat.set(L/40,1);bladeT.offset.set(0,0);bladeU.scale.set(L,1,1);bladeU.position.x=-L/2;HK.position.set(x0,hy,0);bladeO.visible=bladeU.visible=L>.02;
 // inside run: guide G -> tangent on the roll
 const G=[-.95,BY],dx=G[0]-C[0],dy=G[1]-C[1],d=Math.hypot(dx,dy),b=Math.atan2(dy,dx)+Math.acos(R/d),T=[C[0]+R*Math.cos(b),C[1]+R*Math.sin(b)];
 const ln=Math.hypot(T[0]-G[0],T[1]-G[1]);bladeB.scale.set(ln+.02,1,1);bladeB.position.set((G[0]+T[0])/2,(G[1]+T[1])/2,0);bladeB.rotation.z=Math.atan2(T[1]-G[1],T[0]-G[0]);
 LK.position.y=-.094*lk;
 const sw=SCW(t);for(const q of SCR){q.position.z=.815+.22*sw;q.rotation.y=sw*12}const cv0=COV(t);CV.position.set(5.5*ss((cv0-.3)/.7),.15*cv0,1.0*ss(cv0/.35));CV.rotation.y=-.35*ss((cv0-.3)/.7);CV.visible=cv0<.97;for(const b of BUMP)b.visible=cv0<.05;
 {const pk=PEEK(t);for(const m of CVM){const tr=pk>.001;if(m.transparent!==tr){m.transparent=tr;m.needsUpdate=true}m.opacity=1-pk;m.depthWrite=pk<.5}CV.visible=CV.visible&&pk<.97;CV.traverse(o=>{if(o.isMesh)o.castShadow=pk<.3})}
 return{L,R,phi,lk,c}}
// ---------------- cameras  [t0,t1,from,to,mode]  mode 'c' = offsets from the case position, 'w' = world
const f=(p,l,v=32)=>({p,l,f:v});
const SH0=f([-1.3,4.4,11.0],[-.4,1.75,0],40),SH1=f([-1.2,4.1,10.4],[-.4,1.7,0],40);
const CAMS=[
 [0,.3,SH0,f([-2.5,4.2,9.5],[-.7,.9,0],40),'c'],
 [.3,.95,f([2.2,3.4,7.4],[-3.2,.2,0],40),f([2.0,3.1,6.8],[-3.2,.2,0],40),'c'],
 [.95,2.68,f([-9,3.4,11.5],[-6.5,.6,0],42),f([-8.5,3.1,9.8],[-6.5,.7,0],42),'w'],
 [2.68,3.75,f([2.0,4.4,13.5],[-3.0,.9,0]),f([1.6,4.0,12.5],[-3.4,.9,0]),'c'],
 [3.75,4.55,f([-30.4,1.1,4.6],[-33.9,-.1,0]),f([-30.9,.9,4.0],[-33.9,-.1,0]),'w'],
 [4.55,5.65,f([-9.6,4.3,2.6],[-10,.2,.2]),f([-10.1,2.2,1.5],[-10,.2,.2]),'w'],
 [5.65,7.95,f([-5.4,4.4,6.6],[-1.3,1.3,0]),f([-4.8,4.0,6.0],[-1.4,1.2,0]),'c'],
 [7.95,8.98,f([-4.8,4.0,6.0],[-1.4,1.2,0]),f([-4.4,3.8,5.6],[-1.4,1.2,0]),'c'],
 [8.98,9.55,SH1,SH0,'c'],
 [9.55,11.95,f([-4.6,3.4,6.4],[-1.2,1.0,0]),f([-3.8,3.0,5.6],[-1.3,1.0,0]),'c'],
 [11.95,14.85,f([-30.6,2.3,2.6],[-28.0,.15,.35]),f([-29.4,2.0,2.3],[-27.0,.15,.35]),'w'],
 [14.85,16.55,f([2.6,2.6,8.0],[-3.4,.9,0]),f([2.0,2.4,7.6],[-3.2,.9,0]),'c'],
 [16.55,18.6,f([.6,2.0,9.6],[.1,1.5,0]),f([1.9,2.3,9.4],[.1,1.45,0]),'c'],
 [18.6,21.95,f([-.5,1.2,10.0],[.1,1.4,0]),f([.4,1.7,9.2],[.1,1.45,0]),'c'],
 [21.95,23.7,f([2.4,.7,7.4],[.1,1.4,0]),f([1.8,.95,6.7],[.1,1.45,0]),'c'],
 [23.7,26.7,f([1.6,3.5,7.4],[.1,1.5,0],36),f([1.1,3.0,6.8],[.1,1.5,0],36),'c'],
 [26.7,28.2,f([.9,2.7,6.4],[.1,1.5,0],36),f([.6,2.4,5.9],[.1,1.5,0],36),'c'],
 [28.2,30.35,f([.5,2.2,6.6],[.1,1.6,0],36),f([.3,2.5,6.0],[.1,1.8,0],36),'c'],
 [30.35,34.3,f([2.7,2.1,8.6],[-.5,1.2,0]),f([2.0,2.3,7.8],[-.4,1.25,0]),'c'],
 [34.3,36.0,f([.3,1.5,5.6],[.1,1.5,0]),f([.2,1.6,4.9],[.1,1.5,0]),'c'],
 [36.0,39.0,f([-2.0,1.3,4.6],[-1.1,.9,0],34),f([-1.9,1.2,4.0],[-1.15,.85,0],34),'c'],
 [39.0,43.95,f([1.6,2.8,8.2],[-.1,1.35,0]),f([.7,1.9,6.6],[.1,1.45,0]),'c'],
 [43.95,46.4,f([.9,1.9,9.4],[0,1.4,0]),f([2.4,2.7,10.6],[-.2,1.6,0]),'c'],
 [46.4,48.6,f([2.4,2.7,10.6],[-.2,1.6,0]),SH1,'s'],
 [48.6,DUR+.1,SH1,SH0,'c']];
const V3=a=>new THREE.Vector3(...a);
const key=S.children.find(o=>o.isDirectionalLight&&o.castShadow);S.add(key.target);const KO=key.position.clone();
function pose(t,c){const k=CAMS.find(q=>t>=q[0]&&t<q[1])||CAMS[CAMS.length-1];const u0=cl((t-k[0])/(k[1]-k[0])),u=k[4]=='s'?ss(u0):lp(u0,ss(u0),.5),m=(a,b)=>a.map((v,i)=>lp(v,b[i],u));
 let p=V3(m(k[2].p,k[3].p)),l=V3(m(k[2].l,k[3].l));if(k[4]!='w'){const o=V3(c);p.add(o);l.add(o)}
 let sh=0;for(const h of[.95,9.55,43.45])if(t>=h&&t<h+.3)sh+=.012*Math.exp(-(t-h)*14);p.x+=Math.sin(t*113)*sh+.025*Math.sin(t*.9)+.012*Math.sin(t*2.3);p.y+=Math.cos(t*97)*sh+.018*Math.sin(t*1.3+1);
 cam.position.copy(p);cam.up.set(0,1,0);cam.lookAt(l);cam.fov=lp(k[2].f,k[3].f,u);cam.updateProjectionMatrix();
 key.target.position.copy(l);key.position.copy(l).add(KO);key.shadow.camera.updateProjectionMatrix()}
// ---------------- overlay
r.setSize(720,1280);r.setPixelRatio(1);
const cvs=document.createElement('canvas');cvs.width=W;cvs.height=H;const g=cvs.getContext('2d');document.body.appendChild(cvs);
const OR='#ff8a2a',YE='#f5c518',GR='#2fb35a',RD_='#d8322a';
function tx(s,x,y,z,c,al='left',it=0,wt=800){g.font=`${it?'italic ':''}${wt} ${z}px 'Liberation Sans',sans-serif`;g.textAlign=al;g.textBaseline='alphabetic';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=14;g.shadowOffsetY=3;g.lineJoin='round';g.lineWidth=z*.09;g.strokeStyle='rgba(8,10,14,.55)';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y);g.shadowBlur=0;g.shadowOffsetY=0}
const scr=(p,local=1)=>{CG.updateMatrixWorld(true);const v=V3(p);if(local)v.applyMatrix4(CG.matrixWorld);v.project(cam);return[(v.x+1)*W/2,(1-v.y)*H/2]};
function tag(t,a,b,s,p,dx,dy,local=1){if(t<a||t>b)return;const[x,y]=scr(p,local);dy=dy<0?Math.max(dy,(t>21.9&&t<43.9?420:350)-y+20):Math.min(dy,1150-74-y);const u=out((t-a)/.16);g.globalAlpha=cl((b-t)/.05);g.strokeStyle='#fff';g.lineWidth=5;g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=8;g.beginPath();g.arc(x,y,12,0,7);g.stroke();g.beginPath();g.moveTo(x+dx*.06,y+dy*.06);g.lineTo(x+dx*u,y+dy*u);g.stroke();g.shadowBlur=0;if(u>.5){g.font=`italic 800 70px 'Liberation Sans',sans-serif`;const w=g.measureText(s).width;let X=x+dx;if(dx<0&&X-w<60)X=60+w;if(dx>=0&&X+w>1020)X=1020-w;if(dx>=0&&X<60)X=60;{const Y=y+dy+(dy<0?-20:74),x0=dx<0?X-w:X;g.fillStyle='rgba(12,14,18,.8)';g.beginPath();g.roundRect(x0-24,Y-64,w+48,88,26);g.fill();tx(s,X,Y,70,'#fff',dx<0?'right':'left',1)}}g.globalAlpha=1}
function pill(t,a,b,s,y,col=OR,ic=0,fs=58){if(t<a||t>b)return;g.globalAlpha=Math.min(out((t-a)/.08),cl((b-t)/.05));g.font=`italic 800 ${fs}px 'Liberation Sans',sans-serif`;const w=g.measureText(s).width+(ic?150:100),hh=fs*1.7;g.fillStyle='rgba(14,17,22,.86)';g.strokeStyle=col;g.lineWidth=5;g.beginPath();g.roundRect(W/2-w/2,y,w,hh,hh/2);g.fill();g.stroke();
 if(ic==1){g.fillStyle=GR;g.beginPath();g.arc(W/2-w/2+52,y+hh/2,25,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.moveTo(W/2-w/2+40,y+hh/2+1);g.lineTo(W/2-w/2+50,y+hh/2+12);g.lineTo(W/2-w/2+65,y+hh/2-11);g.stroke()}
 if(ic==2){g.fillStyle=RD_;g.beginPath();g.arc(W/2-w/2+52,y+hh/2,25,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.moveTo(W/2-w/2+42,y+hh/2-10);g.lineTo(W/2-w/2+62,y+hh/2+10);g.moveTo(W/2-w/2+62,y+hh/2-10);g.lineTo(W/2-w/2+42,y+hh/2+10);g.stroke()}
 tx(s,W/2+(ic?30:0),y+hh*.69,fs,'#fff','center',1);g.globalAlpha=1}
function big(t,a,b,s,x,y,z,c='#fff'){if(t<a||t>b)return;const u=out((t-a)/.18);g.save();g.globalAlpha=Math.min(1,cl((b-t)/.12));g.translate(x,y);g.scale(.8+.2*u,.8+.2*u);tx(s,0,0,z,c,'center',1,900);g.restore()}
function pop(t,h,s,x,y,z=150,e=99){if(t<h||t>h+.85||t>e)return;const u=(t-h);g.save();g.globalAlpha=cl((.85-u)/.2);g.translate(x,y);g.rotate(-.08);g.scale(.6+.5*out(u/.12),.6+.5*out(u/.12));tx(s,0,0,z,YE,'center',1,900);g.restore()}
function curl(t,a,b,lab,cw,R,c0,ly=-60){if(t<a||t>b)return;const[x,y]=scr(c0),u=out((t-a)/.35);g.globalAlpha=cl((b-t)/.06);const s=cw?1:-1,a0=-Math.PI/2-s*1.1,a1=a0+s*2.2*u;g.lineCap='round';for(const[c,w]of[['#1d1b16',30],[YE,20]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,R,Math.min(a0,a1),Math.max(a0,a1));g.stroke()}
 const ex=x+R*Math.cos(a1),ey=y+R*Math.sin(a1),tx_=-Math.sin(a1)*s,ty=Math.cos(a1)*s;g.fillStyle=YE;g.strokeStyle='#1d1b16';g.lineWidth=5;g.beginPath();g.moveTo(ex+tx_*44,ey+ty*44);g.lineTo(ex+Math.cos(a1)*34,ey+Math.sin(a1)*34);g.lineTo(ex-Math.cos(a1)*34,ey-Math.sin(a1)*34);g.closePath();g.stroke();g.fill();if(u>.6&&lab){g.font=`italic 800 62px 'Liberation Sans',sans-serif`;const w=g.measureText(lab).width;g.fillStyle='rgba(12,14,18,.8)';g.beginPath();g.roundRect(x-w/2-24,y-R+ly-56,w+48,78,26);g.fill();tx(lab,x,y-R+ly,62,'#fff','center',1)}g.globalAlpha=1}
function arrow(t,a,b,p,d,len,lab,ldy=-40){if(t<a||t>b)return;const[x,y]=scr(p),[x2,y2]=scr(p.map((v,i)=>v+d[i]*.3));let vx=x2-x,vy=y2-y;const n=Math.hypot(vx,vy)||1;vx/=n;vy/=n;const u=out((t-a)/.3),Ln=len*(u+.06*Math.sin(t*9));g.globalAlpha=cl((b-t)/.06);
 const sx=x-vx*(Ln+20),sy=y-vy*(Ln+20),ex=x-vx*20,ey=y-vy*20;g.lineCap='round';for(const[c,w]of[['#1d1b16',30],[YE,20]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(sx,sy);g.lineTo(ex-vx*20,ey-vy*20);g.stroke()}
 g.fillStyle=YE;g.strokeStyle='#1d1b16';g.lineWidth=5;g.beginPath();g.moveTo(ex,ey);g.lineTo(ex-vx*50-vy*34,ey-vy*50+vx*34);g.lineTo(ex-vx*50+vy*34,ey-vy*50-vx*34);g.closePath();g.stroke();g.fill();if(lab&&u>.6)tx(lab,(sx+ex)/2,Math.min(sy,ey)+ldy,58,'#fff','center',1);g.globalAlpha=1}
function meter(t,a,b,v){if(t<a||t>b)return;g.globalAlpha=Math.min(out((t-a)/.1),cl((b-t)/.06));const x=140,y=250,w=800,h=58;g.font=`italic 800 58px 'Liberation Sans',sans-serif`;{const w=g.measureText('SPRING LOAD').width;g.fillStyle='rgba(12,14,18,.8)';g.beginPath();g.roundRect(x-20,y-80,w+40,74,24);g.fill()}tx('SPRING LOAD',x,y-18,58,'#fff','left',1);g.fillStyle='rgba(14,17,22,.86)';g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.roundRect(x,y,w,h,29);g.fill();g.stroke();
 const q=g.createLinearGradient(x,0,x+w,0);q.addColorStop(0,GR);q.addColorStop(.6,YE);q.addColorStop(1,RD_);g.fillStyle=q;g.beginPath();g.roundRect(x+5,y+5,Math.max(0,(w-10)*v),h-10,18);g.fill();g.globalAlpha=1}
function banner(t,a,b,s){if(t<a||t>b)return;g.globalAlpha=Math.min(out((t-a)/.1),cl((b-t)/.06));const L=s.split('|');g.font=`800 54px 'Liberation Sans',sans-serif`;const w=Math.min(1040,Math.max(...L.map(x=>g.measureText(x).width))+190);const y0=150,hh=150;g.fillStyle='rgba(165,24,18,.93)';g.beginPath();g.roundRect(W/2-w/2,y0,w,hh,40);g.fill();
 g.fillStyle=YE;g.beginPath();g.moveTo(W/2-w/2+62,y0+38);g.lineTo(W/2-w/2+100,y0+112);g.lineTo(W/2-w/2+24,y0+112);g.closePath();g.fill();g.fillStyle='#1d1b16';g.font="900 48px 'Liberation Sans',sans-serif";g.textAlign='center';g.fillText('!',W/2-w/2+62,y0+106);L.forEach((x,i)=>tx(x,W/2+40,y0+64+i*62,54,'#fff','center',0,800));g.globalAlpha=1}
let CAP=[];export function setCaps(c){CAP=c}
function over(t,s,T){
 if(t<1.95){g.globalAlpha=cl((1.95-t)/.12);g.fillStyle='rgba(12,14,18,.72)';g.beginPath();g.roundRect(60,165,W-120,205,40);g.fill();g.globalAlpha=1}
 big(t,-1,1.95,"SOMETHING HIDDEN",W/2,250,74);big(t,-1,1.95,'YANKS IT HOME',W/2,345,74,OR);pill(t,-1,2.62,'TAPE MEASURE',395,YE,0,50);pop(t,.4,'ZIP!',W/2-150,690,190,.95);
 pill(t,2.75,3.65,'PULL IT OUT',300);arrow(t,2.72,3.95,[-2.6,BY,.3],[-1,0,0],190,'PULL',-50);arrow(t,46.6,48.5,[-2.6,BY,.3],[-1,0,0],190,'PULL',-50);tag(t,3.85,4.45,'HOOK',[HK.position.x-.02,HK.position.y+BY*.5,.5],-80,-300);pill(t,4.62,5.6,'BIG NUMBERS = INCHES',940,YE,0,50);pill(t,4.88,5.6,'SMALL LINES = FRACTIONS',1060,YE,0,50);tag(t,4.92,5.28,'1/2 IN',[-9.5,.21,0],60,-300,0);tag(t,5.3,5.6,'THIS ONE: 24 IN',[-10,.21,0],60,-330,0);
 tag(t,5.75,7.85,'LOCK',[-1.72,1.3-.094*s.lk,.3],60,-330);pill(t,6.2,7.85,'IT STAYS PUT',300,GR,1);
 tag(t,8.05,8.92,'LOCK OFF',[-1.72,1.25,.3],60,-330);pop(t,9.5,'ZIP!',W/2,1000,190);
 tag(t,12.15,14.75,'SHARP STEEL EDGE',[-27.3,.05,.5],40,-280,0);pill(t,12.4,14.75,"DON'T LET IT FLY",300,RD_,2);
 pill(t,14.95,15.75,'GUIDE IT BACK SLOWLY',300,GR,1);pill(t,15.8,16.5,'WEAR SAFETY GLASSES',300,GR,1);
 
 arrow(t,19.0,19.95,[0.9,2.35,1.0],[1,0,0],170,'COVER OFF',-50);banner(t,16.6,21.6,"SPRING'S LOADED:|DON'T OPEN A REAL ONE");
 tag(t,22.15,23.6,'DRUM',[C[0]+.5,C[1]-.52,.53],160,300);tag(t,22.15,23.6,'BLADE',[C[0]-.7,C[1]+.85,.5],-60,-300);
 tag(t,24.0,26.6,'ONE FLAT STEEL STRIP',[C[0]+.35,C[1]+.25,HZ],80,-360);
 tag(t,26.9,28.1,'FIXED POST',[C[0]-.05,C[1]+.05,.42],-60,-420);
 tag(t,28.6,30.25,'HOOKS THE DRUM',[C[0]+.02,C[1]+.66,.3],60,-280);
 arrow(t,30.5,34.2,[-1.9,BY,0],[-1,0,0],190,'PULL',-50);curl(t,31.3,33.0,'DRUM TURNS',1,240,[C[0],C[1],.5]);tag(t,33.1,34.2,'WINDS TIGHTER',[C[0]+.2,C[1]+.1,HZ],90,-380);
 meter(t,30.5,34.3,cl(s.phi/PHIM));meter(t,39.05,43.9,cl(s.phi/PHIM));
 tag(t,36.35,38.9,'LOCK PINS THE BLADE',[-1.25,BY+.012,.42],60,-420);pill(t,37.7,38.9,'NOTHING TURNS',330,GR,1);arrow(t,35.85,37.0,[-1.66,1.6,.3],[0,-1,0],90,'PRESS',-30);big(t,45.0,49.7,'EVER HAD ONE BITE YOU?',W/2,300,72,YE);
 curl(t,39.5,43.4,'SPRING UNWINDS',0,240,[C[0],C[1],.5]);arrow(t,41.0,43.9,[-1.75,BY,0],[1,0,0],170,'REELS IN',-60);
 arrow(t,-.4,.42,[-1.66,2.35,.3],[0,1,0],110,'');arrow(t,5.65,6.35,[-1.66,1.62,.3],[0,-1,0],110,'');arrow(t,8.25,8.92,[-1.66,2.35,.3],[0,1,0],110,'');arrow(t,14.88,15.25,[-1.66,2.35,.3],[0,1,0],110,'');arrow(t,48.7,49.4,[-1.66,1.62,.3],[0,-1,0],110,'');
 
 
 let c=null;if(t>1.95)for(const x of CAP)if(T>=x[0]-.02&&T<x[1])c=x;if(c){g.font="800 72px 'Liberation Sans',sans-serif";const w=g.measureText(c[2]).width+70;g.fillStyle='rgba(10,12,16,.78)';g.beginPath();g.roundRect(W/2-w/2,1225,w,100,30);g.fill();tx(c[2],W/2,1297,72,'#fff','center',0,800)}}
const W4=T=>{for(let i=1;i<AN.length;i++)if(T<=AN[i][0]||i==AN.length-1){const[a,b]=AN[i-1],[c,d]=AN[i];return b+(d-b)*cl((T-a)/(c-a))}};window.W4=W4;
const EXP=t=>t>=11.95&&t<16.55?.82:t>=4.55&&t<5.65?.9:1.08;
export function seek(T){const t=W4(T);r.toneMappingExposure=EXP(t);S.environmentIntensity=t>=11.95&&t<16.55?.3:.6;const s=state(t);pose(t,s.c);r.shadowMap.autoUpdate=true;draw();g.clearRect(0,0,W,H);g.imageSmoothingQuality='high';g.drawImage(r.domElement,0,0,W,H);const v=g.createRadialGradient(W/2,H*.48,H*.3,W/2,H*.5,H*.72);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=v;g.fillRect(0,0,W,H);over(t,s,T)}
window.isBlur=t=>false;window.OPENER={DURATION:DURN,seek,setCaps,jpg:()=>cvs.toDataURL('image/jpeg',.93),ready:true};
