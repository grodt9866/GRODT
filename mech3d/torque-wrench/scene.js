import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const W=1080,H=1920;export {THREE};
export const r=new THREE.WebGLRenderer({antialias:!window.FAST,preserveDrawingBuffer:true});r.setSize(W,H);r.setPixelRatio(1);r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.08;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;
export const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,W/H,.05,200);
const pm=new THREE.PMREMGenerator(r);S.environment=pm.fromScene(new RoomEnvironment(),.03).texture;S.environmentIntensity=.6;
const key=new THREE.DirectionalLight('#ffe2bd',3.1);key.position.set(-4,9,11);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:34});key.shadow.bias=-.0006;key.shadow.normalBias=.02;key.shadow.radius=4;S.add(key);
const rim=new THREE.DirectionalLight('#7fb2ff',1.7);rim.position.set(8,3,-2);S.add(rim);
export const hot=new THREE.PointLight('#ff6a1e',0,5,1.6);S.add(hot);
let sd=5;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;export const D=Math.PI/180;
export function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
export const wear=cv(1024,1024,(g,w,h)=>{g.fillStyle='#8a8a8a';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){const x=rnd()*w,y=rnd()*h,R=20+rnd()*110,v=90+rnd()*110|0,q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,`rgba(${v},${v},${v},.28)`);q.addColorStop(1,`rgba(${v},${v},${v},0)`);g.fillStyle=q;g.fillRect(x-R,y-R,2*R,2*R)}
  for(let i=0;i<1500;i++){const v=rnd()>.5?225:60;g.strokeStyle=`rgba(${v},${v},${v},${.08+rnd()*.22})`;g.lineWidth=.6+rnd();const x=rnd()*w,y=rnd()*h,a=rnd()*6.3,l=10+rnd()*90;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}});wear.repeat.set(.28,.28);
const turned=cv(1024,1024,(g,w,h)=>{g.fillStyle='#777';g.fillRect(0,0,w,h);for(let R=4;R<760;R+=1.6){const v=95+rnd()*50|0;g.strokeStyle=`rgba(${v},${v},${v},.4)`;g.lineWidth=1.6;g.beginPath();g.arc(w/2,h/2,R,0,7);g.stroke()}});turned.repeat.set(.19,.19);turned.offset.set(.5,.5);
const grain=cv(1024,512,(g,w,h)=>{g.fillStyle='#c99a5e';g.fillRect(0,0,w,h);for(let i=0;i<120;i++){const y=rnd()*h,a=4+rnd()*14,p=rnd()*6,v=rnd();g.strokeStyle=v>.5?`rgba(120,70,28,${.12+rnd()*.3})`:`rgba(240,205,150,${.1+rnd()*.25})`;g.lineWidth=.8+rnd()*3.5;g.beginPath();for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x/170+p)*a);g.stroke()}});grain.colorSpace=THREE.SRGBColorSpace;grain.repeat.set(.2,.6);
export const steel=(c,ro,o={})=>new THREE.MeshStandardMaterial({color:c,metalness:1,roughness:ro,roughnessMap:wear,bumpMap:wear,bumpScale:.6,...o});
export const M={iron:steel('#7c848b',.68),blade:steel('#b9c0c6',.5,{roughnessMap:turned,bumpMap:turned,bumpScale:.12}),tip:steel('#e0b15a',.4),dark:steel('#2b3036',.8),arm:steel('#4b5259',.72),bolt:steel('#c9ced3',.42),spring:steel('#eef2f5',.28),alu:steel('#8f979e',.66),
 shell:new THREE.MeshPhysicalMaterial({color:'#c8430a',roughness:.45,clearcoat:.4,clearcoatRoughness:.35,roughnessMap:wear,bumpMap:wear,bumpScale:.4}),
 wall:new THREE.MeshStandardMaterial({color:'#3a434c',roughness:.8,metalness:.2,bumpMap:wear,bumpScale:1}),
 pcb:new THREE.MeshStandardMaterial({color:'#1c6b45',roughness:.5}),chip:new THREE.MeshStandardMaterial({color:'#15171a',roughness:.4}),
 dog:new THREE.MeshPhysicalMaterial({color:'#8e2c17',roughness:.42,clearcoat:.55,clearcoatRoughness:.25,bumpMap:wear,bumpScale:.8}),
 cut:new THREE.MeshStandardMaterial({color:'#f07a1f',roughness:.55})};
export const add=(p,g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
export const ext=(s,d,b=.05,cs=60)=>{const g=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:cs});g.translate(0,0,b);return toCreasedNormals(g,.3)};
export const box=(p,m,x0,x1,y0,y1,z0,z1)=>add(p,new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
export const cyl=(p,m,R,h,x,y,z,n=40)=>{const o=add(p,new THREE.CylinderGeometry(R,R,h,n),m,x,y,z);o.rotation.x=Math.PI/2;return o};
const pol=(R,a)=>[R*Math.cos(a),R*Math.sin(a)];
const lerp=(a,b,u)=>a+(b-a)*u;
M.grip=new THREE.MeshStandardMaterial({color:'#25282d',roughness:.62,metalness:.1,bumpMap:wear,bumpScale:.5});
M.brass=steel('#d4a24a',.36);M.glove=new THREE.MeshStandardMaterial({color:'#b8874f',roughness:.85,bumpMap:wear,bumpScale:1.2});M.sleeve=new THREE.MeshStandardMaterial({color:'#2f4560',roughness:.9,bumpMap:wear,bumpScale:1.4});
M.plate=steel('#6c747b',.62);M.paint=new THREE.MeshStandardMaterial({color:'#f5c518',roughness:.5});
M.shell.side=THREE.DoubleSide;M.inner=steel('#5d646b',.6,{side:THREE.BackSide});
// ---- layout (wrench-local: x along the wrench from the drive, y sideways in the turning plane, z toward camera)
export const PIV=1.1,LEND=2.32,TR0=.27,TR1=.34,TX0=.92,TX1=5.0;
// half tube (back half kept; cut edges painted orange)
function half(p,r0,r1,x0,x1,m){const g=new THREE.Group();g.rotation.z=-Math.PI/2;g.position.x=(x0+x1)/2;p.add(g);const L=x1-x0;
 const o=add(g,new THREE.CylinderGeometry(r1,r1,L,56,1,true,Math.PI/2,Math.PI),m);const i=add(g,new THREE.CylinderGeometry(r0,r0,L,56,1,true,Math.PI/2,Math.PI),M.inner);
 for(const s of[1,-1]){const b=add(g,new THREE.BoxGeometry(r1-r0,L,.02),M.cut,s*(r0+r1)/2,0,.0)}
 for(const s of[1,-1]){const q=add(g,new THREE.RingGeometry(r0,r1,40,1,Math.PI,Math.PI),M.cut,0,s*L/2,0);q.rotation.x=s*Math.PI/2;q.material.side=THREE.DoubleSide}return g}
// ---- static steel plate with bolts behind
export const PL=new THREE.Group();S.add(PL);{box(PL,M.plate,-1.9,1.9,-1.9,1.9,-1.4,-.95);box(PL,M.iron,-.5,.5,-9,9,-3.2,-1.4);box(PL,M.iron,-3.2,3.2,-9,9,-3.6,-3.2);for(const[x,y]of[[-1.35,-1.35],[1.35,-1.35],[-1.35,1.35],[1.35,1.35]]){cyl(PL,M.dark,.5,.08,x,y,-.91,6);cyl(PL,M.bolt,.36,.32,x,y,-.75,6)}
 const w=add(PL,new THREE.CylinderGeometry(.75,.75,.06,40),M.bolt,0,0,-.92);w.rotation.x=Math.PI/2}
// the bolt we tighten (turns with the head): hex hidden in socket, paint stripe on the washer face
export const boltG=new THREE.Group();S.add(boltG);{const s=add(boltG,new THREE.BoxGeometry(.09,.3,.02),M.paint,0,-.58,-.885);cyl(boltG,M.bolt,.4,.06,0,0,-.86,6)}
// reference mark on plate

// ---- wrench group W (rotates about the bolt), head group Hd (pivots about PIV inside W)
export const WG=new THREE.Group();S.add(WG);const W_=WG;export const HdI=new THREE.Group();HdI.position.set(-PIV,0,0);const HdP=new THREE.Group();HdP.position.set(PIV,0,0);W_.add(HdP);HdP.add(HdI);
// head: ratchet disc + neck + lever (in HdI, coordinates wrench-local)
{const s=new THREE.Shape();s.absarc(0,0,.5,Math.PI*.42,Math.PI*1.58,false);s.lineTo(.92,-.3);s.lineTo(.92,.3);s.closePath();add(HdI,ext(s,.5,.05),M.shell,0,0,-.25);
 cyl(HdI,M.dark,.34,.12,0,0,.28,40);cyl(HdI,M.bolt,.16,.06,0,0,.36,24);// ratchet cap + reverse lever stub
 box(HdI,M.dark,-.1,.1,.32,.6,.12,.24);
 const sk=cyl(HdI,M.bolt,.33,.62,0,0,-.56,40);const sk2=cyl(HdI,M.dark,.335,.08,0,0,-.5,40);
 box(HdI,M.iron,.9,LEND,-.105,.105,-.14,.14);// lever bar
 box(HdI,M.iron,LEND-.03,LEND,-.13,.13,-.16,.16);// lever end pad
}
export const pin=cyl(W_,M.bolt,.075,.8,PIV,0,0,20);cyl(W_,M.dark,.11,.05,PIV,0,.41,20);
// tube + grip sleeve
half(W_,TR0,TR1,TX0,TX1,M.shell);
// scale ticks on top edge of tube
for(let i=0;i<9;i++){const q=add(W_,new THREE.CylinderGeometry(TR1+.002,TR1+.002,.014,40,1,true,Math.PI/2+.12,i%2?.35:.6),i?M.dark:M.paint,3.95+i*.1,0,0);q.rotation.z=-Math.PI/2;q.castShadow=false}
// pivot block (brass) and plunger
export const blk=new THREE.Group();W_.add(blk);add(blk,new THREE.BoxGeometry(.16,.2,.26),M.brass,0,0,0);
export const plg=new THREE.Group();W_.add(plg);{const c=cyl(plg,M.bolt,.24,.1,.05,0,0,32);c.rotation.set(0,0,Math.PI/2);const c2=cyl(plg,M.dark,.12,.22,.18,0,0,24);c2.rotation.set(0,0,Math.PI/2);box(plg,M.brass,-.01,.01,-.11,.11,-.13,.13)}
// spring
class Hx extends THREE.Curve{constructor(L){super();this.L=L}getPoint(t){const e=.03,u=Math.max(0,Math.min(1,(t-e)/(1-2*e))),a=t*Math.PI*2*11;return new THREE.Vector3(u*this.L,.2*Math.cos(a),.2*Math.sin(a))}}
export const spr=add(W_,new THREE.BufferGeometry(),M.spring);let lastL=0;
// adjuster nut + threaded rod + grip
export const adj=new THREE.Group();W_.add(adj);{const n=cyl(adj,M.dark,.25,.12,0,0,0,6);n.rotation.set(0,0,Math.PI/2);const r=cyl(adj,M.bolt,.1,2.0,1.0,0,0,16);r.rotation.set(0,0,Math.PI/2);
 const th=new THREE.Mesh(new THREE.TubeGeometry(new (class extends THREE.Curve{getPoint(t){const a=t*Math.PI*2*40;return new THREE.Vector3(.1+t*1.9,.105*Math.cos(a),.105*Math.sin(a))}})(),800,.012,5),M.bolt);adj.add(th)}
export const grip=new THREE.Group();W_.add(grip);export const gripR=new THREE.Group();grip.add(gripR);{const g=half(gripR,.36,.44,0,1.7,M.grip);for(let i=0;i<12;i++){const a=Math.PI/2+(i+.5)*Math.PI/12;box(gripR,M.dark,.15,1.55,.445*Math.cos(a)-.02,.445*Math.cos(a)+.02,-.445*Math.sin(a)-.02,-.445*Math.sin(a)+.02).rotation.x=0}
 const e=cyl(gripR,M.dark,.44,.1,1.7,0,0,40);e.rotation.set(0,0,Math.PI/2);}
// ---- glove + sleeve on the grip end (sleeve runs off frame). palm behind/top, fingers curl over the top to the front
export const hand=new THREE.Group();W_.add(hand);{const GR=.445,fr=.095;
 for(let i=0;i<4;i++){const x=-.36+i*.24,len=[.92,1.0,.97,.85][i]*Math.PI;const tor=add(hand,new THREE.TorusGeometry(GR+fr,fr,10,28,len),M.glove,x,0,0);tor.rotation.set(0,Math.PI/2,0);
  const tip=add(hand,new THREE.SphereGeometry(fr*1.02,14,10),M.glove,x,(GR+fr)*Math.sin(len),-(GR+fr)*Math.cos(len)*-1);tip.position.set(x,(GR+fr)*Math.sin(len),(GR+fr)*-Math.cos(len)*-1)}
 const palm=add(hand,new THREE.CapsuleGeometry(.2,.75,6,14),M.glove,-.0,.12,-.6);palm.rotation.set(0,0,Math.PI/2);palm.scale.set(1,1,1.3);
 const th=add(hand,new THREE.CapsuleGeometry(.09,.42,6,12),M.glove,.55,.42,.26);th.rotation.set(.5,0,Math.PI/2-.25);
 const cf=add(hand,new THREE.CylinderGeometry(.33,.35,.55,24),M.glove,.05,.35,-.95);cf.rotation.x=-.9;
 const sl=add(hand,new THREE.CylinderGeometry(.4,.46,9,24),M.sleeve,.05,3.2,-4.55);sl.rotation.x=-.9}
// ---- solve the pose. A = tube angle (deg), dl = head deflection (deg, +ccw rel. to tube), set 0..1, twist (rad of grip), beta block tilt (deg)
export const SE0=4.55;
export function pose3(A,dl,set,tw,beta){A*=D;dl*=D;beta*=D;W_.rotation.z=A;HdP.rotation.z=dl;
 // keep the drive on the bolt: W_.position = -R(A)*(piv + R(dl)*(-piv))
 const px=PIV-PIV*Math.cos(dl),py=-PIV*Math.sin(dl);W_.position.set(-(px*Math.cos(A)-py*Math.sin(A)),-(px*Math.sin(A)+py*Math.cos(A)),0);boltG.rotation.z=A+dl;
 // lever tip (wrench-local)
 const lx=PIV+(LEND-PIV)*Math.cos(dl),ly=(LEND-PIV)*Math.sin(dl);
 // block: sits on lever pad, tilts by beta about its lever-side corner
 const bw=.16,bh=.2;blk.rotation.z=dl-beta;const c=[bw/2,0];const ca=Math.cos(dl-beta),sa=Math.sin(dl-beta);blk.position.set(lx+c[0]*ca,ly+c[0]*sa,0);
 // plunger face rests on the far side of the block (longest x extent)
 const ext_=bw/2*Math.abs(ca)+bh/2*Math.abs(sa);const fx=blk.position.x+ext_;plg.position.set(fx,0,0);
 const se=SE0-.55*set;adj.position.set(se,0,0);grip.position.set(se-.12,0,0);gripR.rotation.x=tw;hand.position.set(se+1.05,0,0);hand.visible=true;
 const L=se-.06-(fx+.1);if(Math.abs(L-lastL)>.002){lastL=L;spr.geometry.dispose();spr.geometry=new THREE.TubeGeometry(new Hx(L),420,.035,8)}spr.position.set(fx+.1,0,0);
 return{lx,ly}}
{const t=cv(1080,1920,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#20262e');q.addColorStop(.4,'#6d4a30');q.addColorStop(.6,'#3a2517');q.addColorStop(1,'#120d0a');g.fillStyle=q;g.fillRect(0,0,w,h);g.filter='blur(18px)';g.fillStyle='#e8a860';g.fillRect(640,360,330,430);g.fillStyle='#4a2f1c';g.fillRect(795,350,20,450);g.fillRect(630,565,350,20);g.fillStyle='#2c1c12';g.fillRect(0,820,w,40);g.fillRect(0,560,520,26);for(let i=0;i<9;i++){g.fillStyle=['#c2571d','#3d5d73','#c79a3a','#6b2d1c'][i%4];g.fillRect(20+i*56,470+(i%3)*14,40,90)}g.strokeStyle='#1d1510';for(let i=0;i<6;i++){g.lineWidth=16;g.beginPath();g.moveTo(70+i*80,230);g.lineTo(70+i*80,390);g.stroke()}g.filter='none'});t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.repeat.set(.9,.9);window.bgt=t;S.background=t;S.backgroundIntensity=.75}
// ---- flying bits: steel sparks / aluminum chips / sawdust. each burst is a pure function of time
function bits(n,col,em,size){const im=new THREE.InstancedMesh(new THREE.TetrahedronGeometry(size),new THREE.MeshStandardMaterial({color:col,emissive:em,emissiveIntensity:em=='#000'?0:2.2,metalness:em=='#000'?0:.6,roughness:.5}),n);im.frustumCulled=false;S.add(im);const d=[...Array(n)].map(()=>({a:rnd()*6.28,v:rnd(),z:rnd()*2-1,s:.4+rnd()*1.1,r:rnd()*9,p:rnd()}));return{im,d}}
export const spark=bits(200,'#ffd0a0','#ff7a20',.024),chips=bits(90,'#e8ecef','#000',.035),dust=bits(240,'#e2b679','#000',.022);const dm=new THREE.Object3D();
export function burst(b,dt,x,y,z,dir,spread,sp,life){b.im.visible=dt>=0&&dt<life*1.6;if(!b.im.visible)return;b.d.forEach((f,i)=>{const a=dir+(f.a/6.28-.5)*spread,v=sp*(.25+f.v),d=dt*(1-dt*.15);dm.position.set(x+Math.cos(a)*v*d,y+Math.sin(a)*v*d-3*dt*dt,z+f.z*sp*.35*d);dm.rotation.set(f.r+dt*9,f.r*2+dt*7,0);dm.scale.setScalar(f.s*Math.max(0,1-dt/(life*(.5+f.p))));dm.updateMatrix();b.im.setMatrixAt(i,dm.matrix)});b.im.instanceMatrix.needsUpdate=true}
export function stream(b,t,on,x,y,z,dir,spread,sp,life){b.im.visible=on>0;if(!on)return;b.d.forEach((f,i)=>{const dt=((t/life+f.p)%1)*life,a=dir+(f.a/6.28-.5)*spread,v=sp*(.4+f.v);dm.position.set(x+Math.cos(a)*v*dt,y+Math.sin(a)*v*dt-4*dt*dt,z+f.z*.5*dt+.03*f.z);dm.rotation.set(f.r+dt*9,f.r*2+dt*7,0);dm.scale.setScalar(i/b.d.length<on?f.s*(1-dt/life*.6):0);dm.updateMatrix();b.im.setMatrixAt(i,dm.matrix)});b.im.instanceMatrix.needsUpdate=true}
const cl01=x=>Math.max(0,Math.min(.1,x));export function draw(){const d=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);bgt.offset.set(cl01(.05+d.x*.12),cl01(.05+d.y*.1));r.render(S,cam)}

