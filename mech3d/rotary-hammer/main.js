import {r,S,cam,THREE,W,H,D,M,add,box,cyl,steel,cv,wear,draw} from './base.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const DUR=57.2,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lp=(a,b,u)=>a+(b-a)*u,out=x=>1-Math.pow(1-cl(x),3);
const PI=Math.PI;const MODE=window.MODE||'';
let sd=9;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const hsh=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
// ---------------- materials
const conc=cv(1024,1024,(g,w,h)=>{g.fillStyle='#9a968e';g.fillRect(0,0,w,h);for(let i=0;i<12000;i++){const v=110+rnd()*70|0;g.fillStyle=`rgba(${v},${v-2},${v-6},.25)`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1+rnd()*3)}for(let i=0;i<40;i++){const x=rnd()*w,y=rnd()*h,R=3+rnd()*5;g.fillStyle='rgba(60,58,55,.45)';g.beginPath();g.arc(x,y,R,0,7);g.fill()}for(let i=0;i<18;i++){const x=rnd()*w,y=rnd()*h,R=60+rnd()*160,q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,'rgba(70,65,60,.16)');q.addColorStop(1,'rgba(70,65,60,0)');g.fillStyle=q;g.fillRect(x-R,y-R,2*R,2*R)}});conc.colorSpace=THREE.SRGBColorSpace;
const wallT=conc.clone();wallT.repeat.set(1.2,1.2);wallT.needsUpdate=true;
const cutC=cv(512,512,(g,w,h)=>{g.fillStyle='#b3aea3';g.fillRect(0,0,w,h);for(let i=0;i<420;i++){const v=90+rnd()*90|0;g.fillStyle=`rgb(${v+10},${v+4},${v-6})`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,3+rnd()*12,2+rnd()*8,rnd()*3,0,7);g.fill()}});cutC.colorSpace=THREE.SRGBColorSpace;cutC.repeat.set(.5,.5);
M.floor=new THREE.MeshStandardMaterial({map:conc,roughness:.9,bumpMap:wear,bumpScale:.5});conc.repeat.set(3,3);
M.wall=new THREE.MeshStandardMaterial({map:wallT,roughness:.92,bumpMap:wear,bumpScale:1.4});
M.wcut=new THREE.MeshStandardMaterial({map:cutC,roughness:.95});
M.orange=new THREE.MeshPhysicalMaterial({color:'#e2570f',roughness:.42,clearcoat:.45,clearcoatRoughness:.3,roughnessMap:wear,bumpMap:wear,bumpScale:.3,side:THREE.DoubleSide});
M.blue=new THREE.MeshPhysicalMaterial({color:'#2f6f9a',roughness:.45,clearcoat:.4,clearcoatRoughness:.3,roughnessMap:wear,bumpMap:wear,bumpScale:.3,side:THREE.DoubleSide});
M.cutY=new THREE.MeshStandardMaterial({color:'#ffd23f',roughness:.6,side:THREE.DoubleSide});
M.grip=new THREE.MeshStandardMaterial({color:'#222428',roughness:.75,metalness:.05,bumpMap:wear,bumpScale:.8,side:THREE.DoubleSide});
M.chrome=steel('#d6dade',.2,{bumpScale:.1});M.inner=steel('#6c737a',.5,{side:THREE.DoubleSide});M.frame=steel('#3d4248',.6);
M.copper=steel('#c8743c',.35);M.pipeC=steel('#c97a45',.38);M.conduit=steel('#a9b0b6',.45);
M.brassP=steel('#e0b04a',.3,{bumpScale:.1});
M.air=new THREE.MeshStandardMaterial({color:'#8fd8ff',emissive:'#2a8fd0',emissiveIntensity:.9,roughness:.3,transparent:true,opacity:.8,side:THREE.DoubleSide});
M.clear=new THREE.MeshStandardMaterial({color:'#dfe9ef',roughness:.15,metalness:0,transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide});
M.hose=new THREE.MeshStandardMaterial({color:'#2a2d31',roughness:.7});
M.dust=new THREE.MeshBasicMaterial({color:'#b7b0a4',transparent:true,opacity:.5,depthWrite:false});
M.chip=new THREE.MeshStandardMaterial({color:'#a8a297',roughness:.9});
M.glove=new THREE.MeshStandardMaterial({color:'#b98a52',roughness:.85,bumpMap:wear,bumpScale:1.2});M.sleeve=new THREE.MeshStandardMaterial({color:'#33404f',roughness:.92,bumpMap:wear,bumpScale:1.6});
M.hot=new THREE.MeshStandardMaterial({color:'#9aa1a8',metalness:1,roughness:.35,emissive:'#ff4a00',emissiveIntensity:0});
// ---------------- room: slab + basement wall (face at x=0)
box(S,M.floor,-6,30,-.3,0,-20,20);
S.add(new THREE.HemisphereLight('#dfe8f0','#3a3530',.5));
const fill=new THREE.PointLight('#ffe9d0',22,24,1.6);fill.position.set(6,7,8);S.add(fill);
const fill2=new THREE.PointLight('#cfe0ff',10,16,1.6);fill2.position.set(3,3,-4);S.add(fill2);
const WB=box(S,M.wall,-4,0,0,10,-9,0);// back half of wall (z<0)
const WF=box(S,M.wall,-4,0,0,10,0,9);// front half (hides on cutaway)
const TY=4.2;// tool axis height
const WCUT=new THREE.Group();S.add(WCUT);{const p=add(WCUT,new THREE.PlaneGeometry(4,10),M.wcut,-2,5,.002);p.castShadow=false;
 const hole=add(WCUT,new THREE.PlaneGeometry(1.1,.26),new THREE.MeshStandardMaterial({color:'#3e3b37',roughness:1}),-.55,TY,.004);hole.castShadow=false;
 for(const y of[0,10])box(WCUT,M.cutY,-4,0,y-.04,y+.04,.0,.01);box(WCUT,M.cutY,-.04,0,0,10,0,.012)}
const decal=(r0,r1,col,op)=>{const m=new THREE.Mesh(new THREE.RingGeometry(r0,r1,40),new THREE.MeshStandardMaterial({color:col,roughness:1,transparent:true,opacity:op,depthWrite:false}));m.rotation.y=PI/2;S.add(m);return m};
const CRT=decal(.0,.2,'#4a4640',.9);CRT.position.set(.004,TY,0);const CR2=decal(.2,.34,'#d6d0c4',.55);CR2.position.set(.004,TY,0);
const SCUFF=decal(.06,.17,'#e2ddd2',.8);SCUFF.position.set(.004,TY+.9,0);
// pipes on the wall
{const p=add(S,new THREE.CylinderGeometry(.1,.1,10,20),M.pipeC,.14,5,-2.6);const c=add(S,new THREE.CylinderGeometry(.12,.12,10,20),M.conduit,.16,5,2.9);
 const jb=new RoundedBoxGeometry(.3,.9,.9,3,.05);add(S,jb,M.conduit,.18,6.2,2.9);for(const y of[2,8]){box(S,M.frame,0,.28,y-.05,y+.05,-2.75,-2.45);box(S,M.frame,0,.3,y-.05,y+.05,2.75,3.05)}}
// ---------------- rotary hammer. local: axis = +x away from the wall, bit tip at -x, front (+z) halves in CV
export const TW=new THREE.Group();TW.position.set(0,TY,0);S.add(TW);// twist pivot (bit axis)
export const T=new THREE.Group();TW.add(T);
export const CV=new THREE.Group();T.add(CV);
const half=(par,m,R,len,x,front,open=true,R2)=>{const g=new THREE.CylinderGeometry(R2??R,R,len,48,1,open,front?-PI/2:PI/2,PI);g.rotateZ(PI/2);return add(par,g,m,x,0,0)};
const cutRect=(par,m,x0,x1,y0,y1,z=0)=>{const o=add(par,new THREE.PlaneGeometry(x1-x0,y1-y0),m,(x0+x1)/2,(y0+y1)/2,z);o.castShadow=false;return o};
const disk=(par,m,R,x,front)=>{const g=new THREE.CircleGeometry(R,40,front?PI/2:-PI/2,PI);g.rotateY(PI/2);return add(par,g,m,x,0,0)};
// barrel 0.95..3.0 r .36 ; nose .62..0.95
half(T,M.orange,.36,2.05,1.975,false);half(CV,M.orange,.36,2.05,1.975,true);
half(T,M.orange,.36,.33,.785,false,true,.24);half(CV,M.orange,.36,.33,.785,true,true,.24);
half(T,M.inner,.32,2.05,1.975,false);
for(const s of[-1,1]){cutRect(T,M.cutY,.95,3.0,s>0?.32:-.36,s>0?.36:-.32,.003)}
// gearbox + motor housing
const gb=box(T,M.orange,2.95,3.75,-.5,.42,-.42,0);box(CV,M.orange,2.95,3.75,-.5,.42,0,.42);
const mh=box(T,M.orange,3.0,3.75,-1.85,-.5,-.38,0);box(CV,M.orange,3.0,3.75,-1.85,-.5,0,.38);
{const inn=new THREE.MeshStandardMaterial({color:'#3b3f45',roughness:.7,side:THREE.DoubleSide});cutRect(T,inn,3.0,3.7,-1.8,.38,-.3)}
cutRect(T,M.cutY,2.95,3.75,.38,.42,.003);cutRect(T,M.cutY,2.95,3.75,-.5,-.46,.003);cutRect(T,M.cutY,3.71,3.75,-1.85,.42,.003);cutRect(T,M.cutY,3.0,3.04,-1.85,-.5,.003);cutRect(T,M.cutY,3.0,3.75,-1.85,-1.81,.003);
// motor: copper armature + shaft
{const a=add(T,new THREE.CylinderGeometry(.24,.24,.8,28),M.copper,3.37,-1.15,-.05);for(let i=0;i<10;i++){box(T,M.frame,3.13+i*.0,3.61,-1.55+i*.08,-1.53+i*.08,-.05,.2)}
 const sh=add(T,new THREE.CylinderGeometry(.05,.05,1.0,12),M.chrome,3.37,-.45,-.05)}
// D-handle
{box(T,M.grip,3.75,4.55,.18,.42,-.18,.18);box(T,M.grip,3.75,4.55,-1.85,-1.6,-.2,.2);add(T,new RoundedBoxGeometry(.34,2.2,.36,4,.12),M.grip,4.42,-.72,0)}
export const TRG=new THREE.Group();TRG.position.set(4.22,.02,0);T.add(TRG);add(TRG,new RoundedBoxGeometry(.12,.32,.14,3,.04),M.frame,0,-.16,0);
// side handle (collar on the nose, grip going down)
{const c=add(T,new THREE.TorusGeometry(.3,.06,12,32),M.grip,.82,0,0);c.rotation.y=PI/2;add(T,new RoundedBoxGeometry(.28,1.7,.28,4,.1),M.grip,.86,-1.15,0);box(T,M.frame,.8,.92,-.36,-.28,-.06,.06)}
// chuck + dust cap
half(T,M.grip,.2,.4,.42,false);half(CV,M.grip,.2,.4,.42,true);half(T,M.frame,.16,.25,.74,false);half(CV,M.frame,.16,.25,.74,true);
cutRect(T,M.cutY,.22,.62,.16,.2,.003);cutRect(T,M.cutY,.22,.62,-.2,-.16,.003);
// plate + mode dial (top of barrel, x 2.4)
{const tex=cv(128,256,(g,w,h)=>{g.fillStyle='#f0ebe0';g.fillRect(0,0,w,h);g.save();g.translate(w/2,h/2);g.rotate(-Math.PI/2);g.fillStyle='#222';g.font='900 52px sans-serif';g.textAlign='center';g.fillText('HHF-26',0,-4);g.font='800 30px sans-serif';g.fillText('SDS-PLUS',0,40);g.restore()});const gg=new THREE.CylinderGeometry(.364,.364,.6,32,1,true,-.42,.84);gg.rotateZ(PI/2);tex.repeat.set(-1,-1);const pl=new THREE.Mesh(gg,new THREE.MeshStandardMaterial({map:tex,roughness:.5,side:THREE.DoubleSide}));pl.position.set(1.6,0,0);CV.add(pl)}
const dialT=cv(512,512,(g,w,h)=>{g.fillStyle='#2a2d32';g.beginPath();g.arc(256,256,256,0,7);g.fill();g.strokeStyle='#fff';g.fillStyle='#fff';g.lineWidth=14;const ic=(a,k)=>{const x=256+175*Math.cos(a),y=256+175*Math.sin(a);g.save();g.translate(x,y);if(k!=2){g.beginPath();g.arc(0,0,38,.3,5.2);g.stroke();g.beginPath();g.moveTo(38*Math.cos(5.2)+22,38*Math.sin(5.2)-4);g.lineTo(38*Math.cos(5.2)-8,38*Math.sin(5.2)-20);g.lineTo(38*Math.cos(5.2)-2,38*Math.sin(5.2)+20);g.fill()}if(k>0){const o=k==1?44:0;g.fillRect(o-10,-30,20,60);g.fillRect(o-30,-38,60,22)}g.restore()};ic(-PI/2-.9,0);ic(-PI/2,1);ic(-PI/2+.9,2)});
const DIAL=new THREE.Group();DIAL.position.set(2.4,.36,0);T.add(DIAL);{const base=add(DIAL,new THREE.CylinderGeometry(.33,.33,.06,40),new THREE.MeshStandardMaterial({map:dialT,roughness:.5}),0,.03,0)}
export const KNB=new THREE.Group();KNB.position.set(2.4,.42,0);T.add(KNB);{add(KNB,new THREE.CylinderGeometry(.06,.06,.08,24),M.grip,0,.04,0);box(KNB,M.grip,0,.2,0,.07,-.035,.035);box(KNB,new THREE.MeshStandardMaterial({color:'#ff7a1a',roughness:.4}),.12,.2,.07,.08,-.03,.03)}
// ---- mechanism (back half + whole moving parts)
const XC=3.3,CR=.25,LR=.65,XS=1.7;
const crank=new THREE.Group();crank.position.set(XC,0,-.05);T.add(crank);{const w=add(crank,new THREE.CylinderGeometry(.34,.34,.12,40),M.frame,0,0,0);w.rotation.x=PI/2;for(let i=0;i<24;i++){const a=i/24*2*PI;const t=box(crank,M.frame,-.03,.03,.32,.4,-.06,.06);t.position.set(.36*Math.cos(a),.36*Math.sin(a),0);t.rotation.z=a-PI/2}
 add(crank,new THREE.CylinderGeometry(.06,.06,.2,14),M.chrome,CR,0,.08).rotation.x=PI/2}
const ROD=add(T,new THREE.BoxGeometry(LR,.09,.07),M.chrome,0,0,.04);
const dpm=steel('#8d99a4',.4,{side:THREE.DoubleSide});export const DP=new THREE.Group();T.add(DP);half(DP,dpm,.27,.35,.175,false,false);disk(DP,dpm,.27,0,false);disk(DP,dpm,.27,.35,false);{const c=add(DP,new THREE.PlaneGeometry(.35,.54),new THREE.MeshStandardMaterial({color:'#7a8793',metalness:.5,roughness:.4,side:THREE.DoubleSide}),.175,0,.001);for(const x of[.08,.14])box(DP,M.frame,x-.015,x+.015,-.275,.275,0,.004)}
export const FP=new THREE.Group();T.add(FP);{const m=new THREE.MeshStandardMaterial({color:'#c38420',metalness:.9,roughness:.32,side:THREE.DoubleSide});half(FP,m,.27,.3,.15,false,false);disk(FP,m,.27,0,false);disk(FP,m,.27,.3,false);add(FP,new THREE.PlaneGeometry(.3,.54),new THREE.MeshStandardMaterial({color:'#b5781c',metalness:.6,roughness:.35,side:THREE.DoubleSide}),.15,0,.001).castShadow=false;for(const x of[.07,.23])box(FP,M.frame,x-.015,x+.015,-.275,.275,0,.004)}
export const ST=new THREE.Group();T.add(ST);{const m=steel('#3f6a92',.35,{side:THREE.DoubleSide});half(ST,m,.14,.45,.225,false,false);disk(ST,m,.14,0,false);disk(ST,m,.14,.45,false);add(ST,new THREE.PlaneGeometry(.45,.28),new THREE.MeshStandardMaterial({color:'#4f7ea8',metalness:.5,roughness:.35,side:THREE.DoubleSide}),.225,0,.001).castShadow=false;
 half(ST,m,.24,.06,.42,false,false);disk(ST,m,.24,.39,false);disk(ST,m,.24,.45,false)}
const AIR=half(T,M.air,.26,1,0,false,false);AIR.castShadow=false;AIR.receiveShadow=false;AIR.renderOrder=3;
// bit: shank + fluted body + carbide tip (rotates as a group about x)
export const BIT=new THREE.Group();T.add(BIT);
const flute=cv(512,64,(g,w,h)=>{g.fillStyle='#8a9198';g.fillRect(0,0,w,h);g.fillStyle='#3d4248';for(let i=-4;i<20;i++){g.beginPath();g.moveTo(i*40,0);g.lineTo(i*40+22,0);g.lineTo(i*40+22+40,h);g.lineTo(i*40+40,h);g.fill()}});
{const sh=add(BIT,new THREE.CylinderGeometry(.09,.09,.85,24),steel('#c5cbd0',.3),0,0,0);sh.rotation.z=PI/2;sh.position.x=1.25-.425;
 const fl=add(BIT,new THREE.CylinderGeometry(.1,.1,1.35,24),new THREE.MeshStandardMaterial({map:flute,metalness:.9,roughness:.35}),0,0,0);fl.rotation.z=PI/2;fl.position.x=.42-.675;
 const tip=add(BIT,new THREE.ConeGeometry(.12,.16,4),M.hot,0,0,0);tip.rotation.z=PI/2;tip.position.x=-.93-.08;
 for(const z of[-.03,.03])box(BIT,M.hot,-1.0,-.9,-.11,.11,z-.015,z+.015)}
const BITH=BIT.children.filter(c=>c.material===M.hot);
// dust shroud (clear cup at the wall) + hose
const SHR=new THREE.Group();T.add(SHR);{const g=new THREE.CylinderGeometry(.14,.55,.2,40,1,true);g.rotateZ(-PI/2);const c=add(SHR,g,M.clear,.1,0,0);c.castShadow=false;c.renderOrder=4;
 const rim=add(SHR,new THREE.TorusGeometry(.55,.02,8,40),M.hose,.02,0,0);rim.rotation.y=PI/2;
 const hp=new THREE.CatmullRomCurve3([new THREE.Vector3(.12,-.5,0),new THREE.Vector3(.3,-1.6,-.4),new THREE.Vector3(.7,-4.0,-1.5),new THREE.Vector3(2,-4.08,-5),new THREE.Vector3(4,-4.08,-12)]);add(SHR,new THREE.TubeGeometry(hp,60,.11,12),M.hose)}
const NDU=90,DU=new THREE.InstancedMesh(new THREE.SphereGeometry(.014,6,4),M.dust,NDU);S.add(DU);DU.castShadow=false;
const NCH=34,CH=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.03,0),M.chip,NCH);S.add(CH);CH.castShadow=false;
// gloved hands: on the D-handle and on the side handle; sleeves run off frame
function hand(par,x,y,dir){const G=new THREE.Group();G.position.set(x,y,0);par.add(G);add(G,new RoundedBoxGeometry(.5,.62,.62,4,.2),M.glove,0,0,0);add(G,new RoundedBoxGeometry(.2,.22,.42,3,.09),M.glove,-.24,.18,.22);for(let k=0;k<4;k++){add(G,new RoundedBoxGeometry(.17,.13,.5,3,.06),M.glove,-.25,-.2+k*.135,.02);add(G,new THREE.SphereGeometry(.05,10,8),M.sleeve,-.33,-.2+k*.135,.27).scale.set(.6,1,.3)}
 const d=new THREE.Vector3(...dir).normalize();const sl=add(G,new THREE.CylinderGeometry(.3,.38,16,18),M.sleeve,d.x*8.2,d.y*8.2,d.z*8.2);sl.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d);const cf=add(G,new THREE.CylinderGeometry(.3,.3,.3,18),M.glove,d.x*.33,d.y*.33,d.z*.33);cf.quaternion.copy(sl.quaternion);return G}
const H1=hand(T,4.42,-.55,[.92,-.12,-.36]),H2=hand(T,.86,-1.25,[.8,-.28,-.53]);
// ---------------- hammer drill (blue) standing on the slab, cut open, at world (7.5, 0, 3.0)
export const HD=new THREE.Group();HD.position.set(10.5,2.45,4.0);HD.rotation.y=-.35;S.add(HD);
{half(HD,M.blue,.3,1.8,1.5,false);half(HD,M.inner,.26,1.8,1.5,false);for(const s of[-1,1])cutRect(HD,M.cutY,.6,2.4,s>0?.26:-.3,s>0?.3:-.26,.003);
 box(HD,M.blue,1.75,2.25,-1.85,-.25,-.26,.0);cutRect(HD,M.cutY,1.75,2.25,-1.85,-.25,.003);
 box(HD,M.grip,1.4,2.6,-2.45,-1.85,-.42,.42);// battery
 box(HD,M.frame,2.2,2.25,-.55,-.3,-.05,.05)}
export const HCV=new THREE.Group();HD.add(HCV);{half(HCV,M.blue,.3,1.8,1.5,true);box(HCV,M.blue,1.75,2.25,-1.85,-.25,0,.26);const nose=half(HCV,M.blue,.3,.1,.55,true)}
export const HSP=new THREE.Group();HD.add(HSP);// spindle group (moves in/out, rotates)
const ridged=(par,x,face)=>{const G=new THREE.Group();G.position.x=x;par.add(G);const d=add(G,new THREE.CylinderGeometry(.22,.22,.06,40),M.chrome,0,0,0);d.rotation.z=PI/2;
 for(let i=0;i<10;i++){const p=new THREE.Group();p.rotation.x=i/10*2*PI;G.add(p);add(p,new THREE.BoxGeometry(.06,.06,.17),M.brassP,face*.06,0,.12)}return G};
const DA=ridged(HD,1.74,-1);// fixed disc facing -x
const DB=ridged(HSP,1.58,1);// spinning disc facing +x
{const sp=add(HSP,new THREE.CylinderGeometry(.06,.06,1.9,14),M.chrome,.7,0,0);sp.rotation.z=PI/2;const ch=add(HSP,new THREE.CylinderGeometry(.18,.22,.5,32),M.frame,-.15,0,0);ch.rotation.z=PI/2;
 for(let i=0;i<3;i++){const j=box(HSP,M.chrome,-.55,-.38,.0,.05,-.03,.03);j.position.set(-.45,.11*Math.cos(i*2.1),.11*Math.sin(i*2.1))}
 const b=add(HSP,new THREE.CylinderGeometry(.07,.07,1.3,18),new THREE.MeshStandardMaterial({map:flute,metalness:.9,roughness:.35}),-1.0,0,0);b.rotation.z=PI/2}
{const sp=add(HD,new THREE.CylinderGeometry(.1,.1,.25,14),M.frame,2.05,0,0);sp.rotation.z=PI/2;}
// ---------------- timeline
// mode: 0 off, 1 drill only, 2 drill+hammer ; slow-mo windows for the mechanism
const SLOW=[[30.3,43.1]];
const isSlow=t=>SLOW.some(([a,b])=>t>=a&&t<b);
function mode(t){if(t<2.75)return 2;if(t<8.2)return 1;if(t<10.5)return 0;if(t<27.0)return t>=21.5&&t<22.7?0:2;if(t<30.3)return 0;if(t<43.6)return 3;if(t<47.6)return 2;if(t<54.8)return 0;return 2}
// slow-mo phase: cycles per second while explaining
function slowU(t){// mechanism phase u(t) in cycles
 if(t<35.8)return (t-30.3)*.42;const u0=(35.8-30.3)*.42;// = 2.31
 if(t<40.6)return u0+(t-35.8)*.22;const u1=u0+4.8*.22;// hold near the gap minimum
 const tgt=Math.floor(u1)+1.43;return lp(u1,tgt,ss((t-40.6)/.9))}
const JAM=t=>t<18.6?0:t<20.6?ss((t-18.6)/.5)*(1+.04*Math.sin((t-18.6)*30)*Math.exp(-(t-19.1)*3)):t<21.6?1:t<22.5?1-ss((t-21.6)/.9):0;
const COVER=t=>t<29.1?0:t<30.0?ss((t-29.1)/.9):t<47.6?1:0;
const DIALP=t=>t<2.6?1:t<3.3?1-ss((t-2.6)/.5)*2:t<10.3?-1:t<10.6?-1+ss((t-10.3)/.25)*0:t<10.75?lp(-1,0,ss((t-10.5)/.2)):t<11.5?0:t<12.0?ss((t-11.5)/.3):t<13.2?1:t<13.6?1-ss((t-13.2)/.3):0;// -1 drill, 0 drill+hammer, 1 hammer only
function mech(t){const m=mode(t);let u=0,rot=0,strike=0;
 if(m==3){u=slowU(t);rot=t*.6}
 else if(m==2){u=hsh(Math.floor(t*30))*1;rot=t*16}
 else if(m==1){u=0;rot=t*16}
 else {u=.0;rot=t<8.2?8.2*16:t*0}
 return{m,u,rot}}
function kin(u){const f=((u%1)+1)%1;const th=2*PI*f;const xp=XC+CR*Math.cos(th)-Math.sqrt(LR*LR-(CR*Math.sin(th))**2);
 const xd=xp-.2;const bump=f<.25?0:f<.55?((f-.25)/.3)**2:1-ss((f-.55)/.45);const xf=XS+.24*(1-bump);const sk=f>=.55&&f<.72?.05*Math.sin(PI*(f-.55)/.17):0;return{th,xp,xd,xf,sk,f}}
let lastK=null;
function state(t){const M_=mech(t),k=kin(M_.u);lastK=k;
 crank.rotation.z=k.th;const pin=new THREE.Vector3(XC+CR*Math.cos(k.th),CR*Math.sin(k.th),0);const wr=new THREE.Vector3(k.xp,0,0);
 // crank pin world position in T local: crank rotation is -th so the pin sits at angle -th... recompute
 const pa=k.th,px=XC+CR*Math.cos(pa),py=CR*Math.sin(pa);
 // match piston kinematics to the drawn pin (mirror in y only, x the same)
 ROD.position.set((px+k.xp)/2,py/2,.04);ROD.rotation.z=Math.atan2(py,px-k.xp);ROD.scale.x=Math.hypot(px-k.xp,py)/LR;
 DP.position.x=k.xd;const ham=M_.m>=2;const sk=ham?k.sk:0;
 FP.position.x=ham?k.xf-.3+.3:XS+.24;FP.position.x=(ham?k.xf:XS+.24);
 ST.position.x=XS-.45-sk;BIT.position.x=-sk*1.0;BIT.rotation.x=M_.rot;
 const fr=FP.position.x+.3,gap=Math.max(.02,k.xd-fr);AIR.scale.x=gap;AIR.position.x=fr+gap/2;M.air.emissiveIntensity=ham?cl(.5+.12/gap,.5,2.2):.5;AIR.visible=COVER(t)>.5;
 // twist when jammed
 const j=JAM(t);TW.rotation.x=-j*.55;const DO=t>=2.75&&t<12.0;TW.position.x=DO?.97:0;TW.position.y=TY+(DO?.9:0);SCUFF.visible=t>=3.8&&t<12.0;SCUFF.scale.setScalar(.6+.4*cl((t-3.8)/3));
 TRG.position.x=4.22+(t>=21.45&&t<22.8?.07*ss((t-21.45)/.2):0);
 // dial knob
 KNB.rotation.y=-DIALP(t)*.9;
 // bit heat
 const heat=t>=5.2&&t<10.5?ss((t-5.2)/2.2)*(t<9.5?1:1-ss((t-9.5)/1)):0;M.hot.emissiveIntensity=heat*2.2;
 // cover
 const cu=COVER(t);CV.position.set(0,cu*2.4,cu*.9);CV.rotation.x=-cu*.2;CV.visible=cu<.97;WF.visible=cu<.5;WCUT.visible=cu>=.5;
 // dust + chips
 const hamOn=M_.m==2||M_.m==3,fast=M_.m==2;
 for(let i=0;i<NDU;i++){const a=hsh(i*3.1)*6.28+t*(fast?2.5:.4),R=.12+.35*hsh(i*7.7),x=.03+.14*hsh(i*1.3);m4.makeTranslation(x,TY+R*Math.sin(a),R*Math.cos(a));const on=hamOn&&cu<.5&&!(t>=8.2&&t<13.3);if(!on)m4.makeScale(0,0,0);DU.setMatrixAt(i,m4)}DU.instanceMatrix.needsUpdate=true;
 for(let i=0;i<NCH;i++){let life=M_.m==3?(((M_.u-.55-hsh(i)*.25)%1)+1)%1:((t*2.2+hsh(i*5))%1);const tip=-.95;let x,y,z;
  if(life<.35){const q=life/.35;x=lp(tip,0,q);y=TY+(hsh(i*9)-.5)*.14;z=.06}else{const q=(life-.35)/.65;x=q*(.9+.5*hsh(i*3));y=TY+(hsh(i*9)-.5)*.2+q*.7-q*q*2.2;z=.06+q*.6*hsh(i*4)}
  if(cu<.5){x=Math.min(x,.16);z=Math.min(z,.2);y=Math.max(y,TY-.4)}m4.makeRotationFromEuler(new THREE.Euler(life*9+i,life*7,i)).setPosition(x,y,z);
  const on=hamOn&&!(t>=8.2&&t<13.3)&&(cu>.5||x>0);if(!on)m4.makeScale(0,0,0);CH.setMatrixAt(i,m4)}CH.instanceMatrix.needsUpdate=true;
 SHR.visible=cu<.5;
 const hc=t<49.15?0:ss((t-49.15)/.6);HCV.position.set(0,hc*2.5,hc*.8);HCV.visible=hc<.97;
 // hammer drill discs
 const hd=t>=47.6&&t<55?1:0;const hr=t>=47.6?(t<49.0?(t-47.6)*2.0:(t<52.3?2.8+(t-49)*1.2:6.76+(t-52.3)*14)):0;HSP.rotation.x=hr;
 const saw=x=>{const f=((x%1)+1)%1;return f<.85?f/.85:1-(f-.85)/.15};HSP.position.x=-.06*saw(hr*10/(2*PI));
 return{M_,k,gap,heat}}
const m4=new THREE.Matrix4();
// ---------------- cameras [t0,t1,from,to]; positions in world, j=1: relative to tool (T) local
const f=(p,l,v=36,j=0)=>({p,l,f:v,j});
const C=[
 [0,1.0,f([2.6,5.4,11.6],[1.4,3.6,0],40),f([2.4,5.3,10.8],[1.4,3.6,0],40)],
 [1.0,1.95,f([1.2,.9,3.0],[.2,0,0],34,1),f([1.0,.8,2.6],[.2,0,0],34,1)],
 [1.95,2.75,f([2.3,.2,8.5],[2.2,-.6,0],36,1),f([2.2,.2,7.8],[2.2,-.6,0],36,1)],
 [2.75,3.8,f([2.45,2.1,1.2],[2.55,.36,0],30,1),f([2.45,1.95,1.05],[2.55,.36,0],30,1)],
 [3.8,6.3,f([.6,.6,2.6],[-.4,0,0],34,1),f([.5,.5,2.3],[-.4,0,0],34,1)],
 [6.3,8.2,f([-.3,.35,1.6],[-.9,0,0],32,1),f([-.35,.3,1.4],[-.9,0,0],32,1)],
 [8.2,10.3,f([2.3,2.4,1.5],[2.5,.36,0],32,1),f([2.35,2.2,1.3],[2.5,.36,0],32,1)],
 [10.3,11.5,f([2.45,1.9,1.0],[2.55,.36,0],30,1),f([2.48,1.8,.92],[2.55,.36,0],30,1)],
 [11.5,13.4,f([3.1,1.6,.9],[2.5,.36,0],30,1),f([3.0,1.5,.8],[2.5,.36,0],30,1)],
 [13.4,15.6,f([11,6.5,13],[0,5.2,0],38),f([10,6.2,12],[0,5.2,0],38)],
 [15.6,18.4,f([2.6,-.3,9.0],[2.4,-.6,0],38,1),f([2.4,-.4,8.2],[2.4,-.6,0],38,1)],
 [18.4,21.4,f([-3.5,1.2,4.6],[1.8,-.3,0],36,1),f([-3.2,1.1,4.2],[1.8,-.3,0],36,1)],
 [21.4,22.8,f([6.6,.9,4.6],[3.9,-.5,0],36,1),f([6.3,.8,4.2],[3.9,-.5,0],36,1)],
 [22.8,25.3,f([1.3,.9,3.0],[.1,0,0],34,1),f([1.1,.8,2.6],[.1,0,0],34,1)],
 [25.3,27.1,f([6,5.6,8.5],[1.6,3.8,0],36),f([5.4,5.3,7.6],[1.6,3.8,0],36)],
 [27.1,29.06,f([2.3,1.0,5.2],[2.2,0,0],34,1),f([2.2,.8,4.4],[2.2,0,0],34,1)],
 [29.06,30.3,f([2.2,1.2,6.5],[2.0,0,0],36,1),f([2.1,1.0,5.8],[2.0,0,0],36,1)],
 [30.3,32.86,f([3.0,.3,4.6],[2.9,-.1,0],32,1),f([2.95,.25,4.1],[2.9,-.1,0],32,1)],
 [32.86,34.45,f([2.35,.25,3.6],[2.3,0,0],30,1),f([2.3,.2,3.2],[2.3,0,0],30,1)],
 [34.45,35.8,f([2.0,.3,3.6],[2.0,0,0],30,1),f([1.95,.25,3.2],[2.0,0,0],30,1)],
 [35.8,37.4,f([2.05,.3,4.4],[1.95,0,0],32,1),f([1.95,.28,4.1],[1.95,0,0],32,1)],
 [37.4,39.0,f([1.5,-.35,3.6],[1.75,0,0],32,1),f([1.45,-.3,3.3],[1.75,0,0],32,1)],
 [39.0,39.8,f([1.45,.3,2.0],[1.15,0,0],30,1),f([1.4,.27,1.8],[1.15,0,0],30,1)],
 [39.8,40.65,f([-.5,.45,2.6],[-.7,0,0],32,1),f([-.55,.4,2.3],[-.7,0,0],32,1)],
 [40.65,43.6,f([2.2,.15,2.6],[2.2,0,0],30,1),f([2.2,.12,2.3],[2.2,0,0],30,1)],
 [43.6,46.4,f([2.2,.8,11],[1.9,-.5,0],36,1),f([2.0,.7,9.8],[1.9,-.5,0],36,1)],
 [46.4,47.7,f([2.6,-.2,9.6],[2.4,-.7,0],38,1),f([2.5,-.25,8.8],[2.4,-.7,0],38,1)],
 [47.7,49.1,f([15.5,3.6,10.5],[10.4,1.8,4.0],36),f([14.8,3.3,9.6],[10.4,1.8,4.0],36)],
 [49.1,50.7,f([11.0,3.1,7.4],[12.06,2.45,4.57],32),f([11.31,2.78,6.64],[12.06,2.45,4.57],30)],
 [50.7,52.3,f([12.6,2.3,6.6],[12.06,2.45,4.57],30),f([12.5,2.35,6.3],[12.06,2.45,4.57],30)],
 [52.3,54.85,f([9.4,2.85,9.98],[11.44,1.65,4.34],34),f([9.7,2.7,9.3],[11.44,1.65,4.34],34)],
 [54.85,DUR+.1,f([2.8,5.5,12.4],[1.4,3.6,0],40),f([2.6,5.4,11.6],[1.4,3.6,0],40)]];
const V3=a=>new THREE.Vector3(...a);const tw=a=>{T.updateMatrixWorld(true);return T.localToWorld(V3(a))};
const lw=a=>{TW.updateMatrixWorld(true);const q=new THREE.Vector3(...a);return q.add(TW.position)};
function pose(t){const k=C.find(c=>t>=c[0]&&t<c[1])||C[C.length-1];const u0=cl((t-k[0])/(k[1]-k[0])),u=lp(u0,ss(u0),.5),m=(a,b)=>a.map((v,i)=>lp(v,b[i],u));
 let p=V3(m(k[2].p,k[3].p)),l=V3(m(k[2].l,k[3].l));if(k[2].j){p=lw(p.toArray());l=lw(l.toArray())}
 const dr=k[2].j?.006:.03;p.x+=dr*Math.sin(t*1.3);p.y+=dr*Math.sin(t*1.7+1);l.x+=dr*.4*Math.sin(t*.9);cam.up.set(0,1,0);cam.position.copy(p);cam.lookAt(l);cam.fov=k[2].f;cam.updateProjectionMatrix();return k}
// ---------------- overlay
const cvs=document.createElement('canvas');cvs.width=W;cvs.height=H;const g=cvs.getContext('2d');document.body.appendChild(cvs);
const OR='#ff8a2a',YE='#f5c518',RED='#d8322a',GRN='#2fb35a',BL='#7fd3ff';
function tx(s,x,y,z,c,al='left',it=0,wt=800){g.font=`${it?'italic ':''}${wt} ${z}px 'Liberation Sans',sans-serif`;g.textAlign=al;g.textBaseline='alphabetic';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=14;g.shadowOffsetY=3;g.lineJoin='round';g.lineWidth=z*.09;g.strokeStyle='rgba(8,10,14,.55)';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y);g.shadowBlur=0;g.shadowOffsetY=0}
const scr=v=>{const q=v.clone().project(cam);return[(q.x+1)*W/2,(1-q.y)*H/2]};
// labels live in the y band 280-1250 and never under the captions (1380-1480)
function tag(t,a,b,s,v,dx,dy){if(t<a||t>b)return;const[x,y]=scr(v),u=out((t-a)/.28);g.globalAlpha=cl((b-t)/.12);g.strokeStyle='#fff';g.lineWidth=5;g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=8;g.beginPath();g.arc(x,y,12,0,7);g.stroke();g.beginPath();g.moveTo(x+dx*.06,y+dy*.06);g.lineTo(x+dx*u,y+dy*u);g.stroke();g.shadowBlur=0;if(u>.7){g.font=`italic 800 62px 'Liberation Sans',sans-serif`;const w=g.measureText(s).width;let X=x+dx;if(dx<0&&X-w<60)X=60+w;if(dx>=0&&X+w>960)X=960-w;tx(s,X,y+dy+(dy<0?-20:66),62,'#fff',dx<0?'right':'left',1)}g.globalAlpha=1}
function pill(t,a,b,s,y,col=OR,ic=0){if(t<a||t>b)return;g.globalAlpha=Math.min(out((t-a)/.25),cl((b-t)/.12));g.font=`italic 800 54px 'Liberation Sans',sans-serif`;const w=Math.min(1040,g.measureText(s).width+(ic?150:100));g.fillStyle='rgba(14,17,22,.88)';g.strokeStyle=col;g.lineWidth=5;g.beginPath();g.roundRect(W/2-w/2,y-4,w,92,46);g.fill();g.stroke();
 if(ic==1){g.fillStyle=GRN;g.beginPath();g.arc(W/2-w/2+52,y+41,25,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.moveTo(W/2-w/2+40,y+42);g.lineTo(W/2-w/2+50,y+53);g.lineTo(W/2-w/2+65,y+30);g.stroke()}
 if(ic==2){g.fillStyle=RED;g.beginPath();g.arc(W/2-w/2+52,y+41,25,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.moveTo(W/2-w/2+42,y+31);g.lineTo(W/2-w/2+62,y+51);g.moveTo(W/2-w/2+62,y+31);g.lineTo(W/2-w/2+42,y+51);g.stroke()}
 tx(s,W/2+(ic?30:0),y+60,54,'#fff','center',1);g.globalAlpha=1}
function big(t,a,b,s,x,y,z,c='#fff'){if(t<a||t>b)return;const u=out((t-a)/.18);g.save();g.globalAlpha=Math.min(1,cl((b-t)/.12));g.translate(x,y);g.scale(.8+.2*u,.8+.2*u);tx(s,0,0,z,c,'center',1,900);g.restore()}
function arr(x,y,vx,vy,len,w=1,al=1,col=YE){const n=Math.hypot(vx,vy)||1;vx/=n;vy/=n;const ex=x+vx*len,ey=y+vy*len;g.globalAlpha=al;g.lineCap='round';for(const[c,lw]of[['#1d1b16',18*w],[col,11*w]]){g.strokeStyle=c;g.lineWidth=lw;g.beginPath();g.moveTo(x,y);g.lineTo(ex-vx*12*w,ey-vy*12*w);g.stroke()}
 g.fillStyle=col;g.strokeStyle='#1d1b16';g.lineWidth=4;g.beginPath();g.moveTo(ex+vx*12*w,ey+vy*12*w);g.lineTo(ex-vx*18*w-vy*20*w,ey-vy*18*w+vx*20*w);g.lineTo(ex-vx*18*w+vy*20*w,ey-vy*18*w-vx*20*w);g.closePath();g.stroke();g.fill();g.globalAlpha=1}
function curl(t,a,b,x,y,R,cw,col=YE){if(t<a||t>b)return;const u=out((t-a)/.4);g.globalAlpha=cl((b-t)/.15);const s0=-PI*.8,s1=s0+(cw?1:-1)*PI*1.3*u;for(const[c,w]of[['#1d1b16',20],[col,12]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,R,s0,s1,!cw);g.stroke()}const ex=x+R*Math.cos(s1),ey=y+R*Math.sin(s1),dx=(cw?-1:1)*Math.sin(s1),dy=(cw?1:-1)*Math.cos(s1);
 g.fillStyle=col;g.strokeStyle='#1d1b16';g.lineWidth=4;g.beginPath();g.moveTo(ex+dx*26,ey+dy*26);g.lineTo(ex-dy*22,ey+dx*22);g.lineTo(ex+dy*22,ey-dx*22);g.closePath();g.stroke();g.fill();g.globalAlpha=1}
function slowTag(t,a,b){if(t<a||t>b)return;g.globalAlpha=Math.min(out((t-a)/.3),cl((b-t)/.15));g.fillStyle='rgba(14,17,22,.85)';g.beginPath();g.roundRect(60,1180,330,70,35);g.fill();g.strokeStyle=BL;g.lineWidth=4;g.stroke();tx('SUPER SLOW-MO',225,1228,36,BL,'center',1,900);g.globalAlpha=1}
let CAP=[];export function setCaps(c){CAP=c}
function capDraw(t,a,b){let c=null;for(const x of CAP)if(t>=x[0]-.02&&t<x[1])c=x;if(c&&t>=a&&t<b){g.font="800 72px 'Liberation Sans',sans-serif";const w=g.measureText(c[2]).width+70;g.fillStyle='rgba(10,12,16,.55)';g.beginPath();g.roundRect(W/2-w/2,1380,w,100,30);g.fill();tx(c[2],W/2,1452,72,'#fff','center',0,800)}}
function wm(){g.globalAlpha=.85;tx('HARD HAT FACTS',W/2,1800,40,'#fff','center',0,900);g.globalAlpha=1}
function vig(){const v=g.createRadialGradient(W/2,H*.48,H*.3,W/2,H*.5,H*.72);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.4)');g.fillStyle=v;g.fillRect(0,0,W,H)}
function dlab(t){if(t<8.3||t>13.35)return;const L=[['DRILL',-1,10.3,10.75],['DRILL+HAMMER',0,10.75,11.45],['HAMMER ONLY',1,11.45,13.35]];
 g.font="italic 800 42px 'Liberation Sans',sans-serif";const ws=L.map(q=>g.measureText(q[0]).width+34),tot=ws.reduce((p,c)=>p+c,0)+2*18;let cx=W/2-tot/2;for(const[k,[n,ix,a,b]]of L.entries()){const on=t>=a&&t<b;const w=ws[k],X=cx+w/2,Y=1225;cx+=w+18;g.globalAlpha=on?1:.75;
  g.fillStyle=on?'rgba(242,100,26,.97)':'rgba(14,17,22,.85)';g.strokeStyle='#fff';g.lineWidth=on?4:2;g.beginPath();g.roundRect(X-w/2,Y-50,w,68,30);g.fill();g.stroke();tx(n,X,Y,42,'#fff','center',1);g.globalAlpha=1}}
function over(t,s){
 const hook=(a,b)=>{big(t,a,b,'AIR IS PUNCHING',W/2,330,108);big(t,a+.35,b,'THIS CONCRETE.',W/2,460,112,OR)};
 hook(0,1.6);hook(55.0,DUR);big(t,1.6,2.75,'ROTARY HAMMER',W/2,400,118,OR);big(t,55.5,DUR,'ROTARY HAMMER',W/2,600,96,'#ffffff');
 pill(t,2.8,3.8,'DRILL ONLY = JUST SPINS',300,OR);pill(t,3.9,6.25,'BARELY SCRATCHES',300,RED,2);curl(t,4.0,6.2,W/2,980,150,1);
 pill(t,6.35,8.1,'SLOW + HOT BIT',300,RED,2);tag(t,6.5,8.1,'HOT',tw([-.95,0,.1]),-40,-260);
 pill(t,8.25,10.25,'THE DIAL PICKS THE JOB',300,OR);
 const dl=(a,b,s,ix)=>{const ang=-PI/2+ix*.9;tag(t,a,b,s,tw([2.4+.17*Math.sin(ang)*0,.42,.0]).add(new THREE.Vector3(0,0,0)),ix<0?-60:ix>0?60:0,ix==0?-420:-330)};
 pill(t,10.3,10.75,'DRILL',300,OR);pill(t,10.75,11.45,'DRILL + HAMMER',300,OR);pill(t,11.5,13.35,'HAMMER ONLY: CHISELING',300,OR);dlab(t);
 pill(t,13.4,15.55,'CHECK FOR WIRES + PIPES',300,YE);tag(t,13.7,15.5,'PIPE',V3([.25,6.4,-2.6]),-60,-150);tag(t,13.9,15.5,'WIRES',V3([.3,5.6,2.9]),60,-150);
 pill(t,15.6,17.3,'SIDE HANDLE ON, BOTH HANDS',300,GRN,1);pill(t,17.35,18.35,'FEET SET',300,GRN,1);tag(t,15.8,17.3,'SIDE HANDLE',tw([.86,-.6,.15]),-60,-300);
 pill(t,18.45,21.35,'BIT JAMS = TOOL TWISTS',300,RED,2);curl(t,18.7,21.3,W/2,900,190,0,RED);
 pill(t,21.4,22.75,'LET GO OF THE TRIGGER',300,GRN,1);tag(t,21.5,22.75,'TRIGGER',tw([4.22,-.15,.1]),-80,-300);
 pill(t,22.85,24.4,'CONCRETE DUST = SILICA',300,YE);pill(t,24.45,26.95,'SHROUD + VAC + SAFETY GLASSES',300,GRN,1);tag(t,24.5,25.4,'SHROUD',tw([.15,.5,.1]),-40,-300);tag(t,25.4,26.9,'VAC HOSE',tw([.32,-1.6,-.35]),140,-180);
 big(t,27.1,28.95,'HOW DOES AIR',W/2,330,104);big(t,27.4,28.95,'HIT THAT HARD?',W/2,455,104,OR);
 pill(t,29.1,30.25,'COVER OFF',300,OR);
 slowTag(t,30.4,43.05);
 tag(t,30.4,32.8,'MOTOR',tw([3.37,-.85,.2]),-160,-120);tag(t,30.9,32.8,'PISTON',tw([s.k.xd+.17,.15,.1]),-100,-300);
 if(t>=31.0&&t<32.8){const[x,y]=scr(tw([s.k.xd+.17,-.35,.1]));const v=Math.sin(2*PI*slowU(t)+PI/2);arr(x-90,y+90,v<0?-1:1,0,150,.8)}
 tag(t,32.9,35.75,'TRAPPED AIR',tw([s.k.xd-.06,.2,.1]),-60,-330);tag(t,34.5,35.75,'LOOSE PISTON',tw([FP.position.x+.15,-.2,.1]),-80,300);
 if(t>=35.9&&t<38.9){const[x,y]=scr(tw([FP.position.x+.05,0,.1]));const ph=((slowU(t)%1)+1)%1;if(ph>.25&&ph<.6)arr(x+40,y,-1,0,190,.9,cl((.6-ph)*8))}
 tag(t,37.3,38.95,'STRIKER',tw([XS-.25,.12,.1]),-60,-330);
 pill(t,39.1,40.6,'IT SLAMS THE BIT',300,OR);
 pill(t,40.7,41.9,"PISTONS DON'T TOUCH",300,OR);pill(t,42.0,43.5,'AIR DOES THE HITTING',300,BL);
 if(t>=40.8&&t<43.5){const xd=s.k.xd,fr=FP.position.x+.3;const[x0,y0]=scr(tw([fr,.33,.1])),[x1]=scr(tw([xd,.33,.1]));g.globalAlpha=cl((t-40.8)/.3);g.strokeStyle='#1d1b16';g.lineWidth=14;g.beginPath();g.moveTo(x0,y0+18);g.lineTo(x0,y0);g.lineTo(x1,y0);g.lineTo(x1,y0+18);g.stroke();g.strokeStyle=BL;g.lineWidth=7;g.stroke();{const X=Math.min(800,Math.max(280,(x0+x1)/2)),Y=Math.max(380,y0-40);g.fillStyle='rgba(14,17,22,.85)';g.beginPath();g.roundRect(X-230,Y-56,460,76,36);g.fill();tx('GAP: JUST AIR',X,Y,54,'#fff','center',1,900)}g.globalAlpha=1}
 pill(t,43.7,46.4,'THOUSANDS OF BIG HITS A MINUTE',300,OR);
 pill(t,46.5,47.65,'LIGHT PRESSURE',300,GRN,1);
 pill(t,47.8,49.1,'HAMMER DRILL?',300,BL);
 tag(t,49.4,51.9,'BUMPY DISCS',HD.localToWorld(V3([1.65,.25,.05])),-60,-330);
 pill(t,52.4,53.6,'TONS OF TINY TAPS',300,BL);pill(t,53.6,54.8,'YOU PUSH HARD',300,RED);
 if(t>=53.6&&t<54.8){const[x,y]=scr(HD.localToWorld(V3([2.9,-.2,0])));arr(x+180,y,-1,0,160,1,cl((t-53.6)/.2))}
 capDraw(t,1.95,55.0);wm()}

function camSet(p,l,fv){cam.up.set(0,1,0);cam.position.set(...p);cam.lookAt(...l);cam.fov=fv;cam.updateProjectionMatrix()}
function ytPose(){HD.position.set(2.5,2.45,3.4);HD.rotation.y=-.2;HCV.position.set(0,0,0);HCV.visible=true}
function ytA(t){state(t*.53);ytPose();HSP.rotation.x=t*14;HSP.position.x=-.03*Math.abs(Math.sin(t*60));
 const u=ss(t/4.9);if(t<2.1)camSet([lp(2.5,2.4,t/2.1),lp(4.5,4.3,t/2.1),lp(13.0,12.2,t/2.1)],[2.7,2.6,1.6],42);else{const v=ss((t-2.1)/2.8);camSet([lp(1.6,1.4,v),lp(5.3,5.1,v),lp(6.4,5.8,v)],[.6,3.9,0],36)}
 draw();g.clearRect(0,0,W,H);g.drawImage(r.domElement,0,0);vig();
 big(t,0,2.1,'HAMMER DRILL',W/2,330,112,BL);big(t,.45,2.1,'OR ROTARY HAMMER?',W/2,460,96,OR);
 pill(t,2.2,4.9,'ON CONCRETE: BIG GAP',300,OR);capDraw(t,0,99);wm()}
function ytB(t){state(54.9+t*.5);ytPose();const ham=t<4.15;HSP.rotation.x=ham?t*14:0;HSP.position.x=ham?-.03*Math.abs(Math.sin(t*60)):0;
 if(t<2.0){const v=ss(t/2.0);camSet([lp(1.6,1.6,v),lp(3.8,3.6,v),lp(12.0,11.4,v)],[3.3,1.7,3.6],38)}else if(t<4.15){const v=ss((t-2)/2.15);camSet([lp(4.6,4.4,v),lp(2.6,2.5,v),lp(8.6,8.0,v)],[3.3,1.5,3.6],36)}
 else if(t<6.3){const v=ss((t-4.15)/2.15);camSet([lp(6.4,6.0,v),lp(5.3,5.1,v),lp(7.4,6.9,v)],[1.5,3.7,0],36)}else{const v=ss((t-6.3)/2.2);camSet([lp(2.4,2.2,v),lp(4.7,4.6,v),lp(4.6,4.1,v)],[.7,4.0,0],36)}
 draw();g.clearRect(0,0,W,H);g.drawImage(r.domElement,0,0);vig();
 big(t,0,1.3,'MY TAKE',W/2,360,120,YE);pill(t,1.4,4.1,'A FEW HOLES IN BRICK?',300,BL);pill(t,2.7,4.1,"HAMMER DRILL'S FINE",410,GRN,1);pill(t,4.2,DURY,'A BASEMENT OF ANCHORS?',300,OR);pill(t,5.98,DURY,'ROTARY HAMMER, HANDS DOWN',410,GRN,1);capDraw(t,0,99);wm()}
const DURY=8.5;
export function seek(t){if(MODE=='yta')return ytA(t);if(MODE=='ytb')return ytB(t);const s=state(t);pose(t);draw();g.clearRect(0,0,W,H);g.drawImage(r.domElement,0,0);vig();over(t,s)}
window.isBlur=t=>false;window.OPENER={DURATION:MODE=='yta'?4.9:MODE=='ytb'?DURY:DUR,seek,setCaps,jpg:()=>cvs.toDataURL('image/jpeg',.93),ready:true};
