import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const W=1080,H=1920;
const r=new THREE.WebGLRenderer({antialias:!window.FAST,preserveDrawingBuffer:true});r.setSize(W,H);r.setPixelRatio(1);r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;r.shadowMap.enabled=true;r.localClippingEnabled=true;r.shadowMap.type=THREE.PCFShadowMap;
export const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,W/H,.05,200);
const pm=new THREE.PMREMGenerator(r);S.environment=pm.fromScene(new RoomEnvironment(),.03).texture;S.environmentIntensity=.55;
const key=new THREE.DirectionalLight('#ffe2bd',3.2);key.position.set(-5,8,10);key.castShadow=true;key.shadow.mapSize.set(window.FAST?1024:2048,window.FAST?1024:2048);Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:30});key.shadow.bias=-.0006;key.shadow.normalBias=.02;key.shadow.radius=4;S.add(key);
const rim=new THREE.DirectionalLight('#7fb2ff',1.6);rim.position.set(8,3,-2);S.add(rim);
export const hot=new THREE.PointLight('#ff6a1e',0,6,1.6);S.add(hot);
let sd=5;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
// worn-metal roughness: smudges + fine scratches
const wear=cv(1024,1024,(g,w,h)=>{g.fillStyle='#8a8a8a';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){const x=rnd()*w,y=rnd()*h,R=20+rnd()*110,v=90+rnd()*110|0,q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,`rgba(${v},${v},${v},.28)`);q.addColorStop(1,`rgba(${v},${v},${v},0)`);g.fillStyle=q;g.fillRect(x-R,y-R,2*R,2*R)}
  for(let i=0;i<1500;i++){const v=rnd()>.5?225:60;g.strokeStyle=`rgba(${v},${v},${v},${.08+rnd()*.22})`;g.lineWidth=.6+rnd();const x=rnd()*w,y=rnd()*h,a=rnd()*6.3,l=10+rnd()*90;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}});
wear.repeat.set(.28,.28);
const turned=cv(1024,1024,(g,w,h)=>{g.fillStyle='#777';g.fillRect(0,0,w,h);for(let R=4;R<760;R+=1.6){const v=70+rnd()*130|0;g.strokeStyle=`rgba(${v},${v},${v},.5)`;g.lineWidth=1.6;g.beginPath();g.arc(w/2,h/2,R,0,7);g.stroke()}});
const steel=(c,ro,o={})=>new THREE.MeshStandardMaterial({color:c,metalness:1,roughness:ro,roughnessMap:wear,bumpMap:wear,bumpScale:.6,...o});
const M={ring:steel('#8d949b',.62),rotor:steel('#5c636b',.7),pawl:steel('#e0b15a',.5),drum:steel('#70777e',.6),dark:steel('#2b3036',.8),bolt:steel('#c9ced3',.42),spring:steel('#dfe5ea',.3),
  shell:new THREE.MeshPhysicalMaterial({color:'#e2560f',roughness:.42,metalness:0,clearcoat:.5,clearcoatRoughness:.35,roughnessMap:wear,bumpMap:wear,bumpScale:.4}),pad:new THREE.MeshStandardMaterial({color:'#4a2f22',roughness:.95,bumpMap:wear,bumpScale:3})};
const rope=cv(256,256,(g,w,h)=>{g.fillStyle='#8b9197';g.fillRect(0,0,w,h);g.transform(1,0,.5,1,0,0);for(let i=-8;i<10;i++){const x=i*32,q=g.createLinearGradient(x,0,x+32,0);q.addColorStop(0,'#1d2024');q.addColorStop(.35,'#d3dade');q.addColorStop(.65,'#a2a9af');q.addColorStop(1,'#1d2024');g.fillStyle=q;g.fillRect(x,0,32.5,h)}g.resetTransform()});
const ropeT=(u,v)=>{const t=rope.clone();t.repeat.set(u,v);t.needsUpdate=true;return t};
const add=(p,g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const ext=(s,d,b=.05)=>{const g=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:4,curveSegments:120});g.translate(0,0,b);return toCreasedNormals(g,.12)};
const pol=(R,a)=>[R*Math.cos(a),R*Math.sin(a)],D=Math.PI/180;
// ---- toothed ring (N inside teeth; steep faces catch a pawl turning clockwise)
const N=12,LOCK=62.5*D;export const ring=new THREE.Group();S.add(ring);
{const s=new THREE.Shape();s.absarc(0,0,3.32,0,Math.PI*2);const h=new THREE.Path();const st=360/N*D;for(let k=0;k<N;k++){const a=LOCK-k*st;const p=[pol(2.95,a+.006),pol(2.52,a),pol(2.55,a-.09)];for(let j=1;j<=6;j++){const u=j/6;p.push(pol(2.55+(2.95-2.55)*Math.sin(u*Math.PI/2),a-.09-(st-.1)*u))}p.forEach((q,i)=>(k||i)?h.lineTo(...q):h.moveTo(...q))}h.closePath();s.holes.push(h);
 add(ring,ext(s,.78,.045),M.ring,0,0,-.42);for(let k=0;k<N;k++){const[x,y]=pol(3.14,LOCK-k*st-.2);add(ring,new THREE.CylinderGeometry(.075,.075,.1,6),M.bolt,x,y,.37).rotation.x=Math.PI/2}}
// ---- rotor + pawls
export const rot=new THREE.Group();S.add(rot);
{const s=new THREE.Shape();s.absarc(0,0,1.78,0,Math.PI*2);for(let k=0;k<6;k++){const[x,y]=pol(1.02,k*60*D+.35);const h=new THREE.Path();h.absarc(x,y,.24,0,Math.PI*2);s.holes.push(h)}
 const m=M.rotor.clone();m.roughnessMap=turned.clone();m.roughnessMap.repeat.set(.27,.27);m.roughnessMap.offset.set(.5,.5);m.bumpMap=m.roughnessMap;m.bumpScale=.5;add(rot,ext(s,.3,.04),m,0,0,-.42);
 add(rot,new THREE.CylinderGeometry(.62,.66,.3,48),M.dark,0,0,.02).rotation.x=Math.PI/2;add(rot,new THREE.CylinderGeometry(.36,.36,.26,6),M.bolt,0,0,.24).rotation.x=Math.PI/2;add(rot,new THREE.CylinderGeometry(.17,.19,.2,32),M.dark,0,0,.4).rotation.x=Math.PI/2}
const PL=1.6,PR=1.45;export const pawls=[],springs=[];
const ps=new THREE.Shape();ps.moveTo(-.2,-.17);ps.absarc(0,0,.27,Math.PI*1.2,Math.PI*.5,true);ps.bezierCurveTo(.5,.34,.95,.3,1.3,.16);ps.lineTo(1.58,.12);ps.lineTo(1.62,-.1);ps.bezierCurveTo(1.2,-.16,.9,-.34,.45,-.3);ps.lineTo(0,-.27);ps.closePath();
class Hx extends THREE.Curve{getPoint(t){const a=t*Math.PI*2*9,R=(t<.05||t>.95)?0:.085;return new THREE.Vector3(t,R*Math.cos(a),R*Math.sin(a))}}
for(let k=0;k<2;k++){const g=new THREE.Group();g.rotation.z=k*Math.PI;rot.add(g);const p=new THREE.Group();p.position.set(0,PR,-.1);g.add(p);const mat=M.pawl.clone();add(p,ext(ps,.36,.045),mat);add(p,new THREE.CylinderGeometry(.15,.15,.16,32),M.bolt,0,0,.4).rotation.x=Math.PI/2;add(p,new THREE.BoxGeometry(.2,.035,.03),M.dark,0,0,.485);
 add(g,new THREE.CylinderGeometry(.08,.08,.4,24),M.bolt,.62,.62,.08).rotation.x=Math.PI/2;const sm=M.spring.clone();const sp=add(g,new THREE.TubeGeometry(new Hx(),260,.022,8),sm);pawls.push({p,mat});springs.push({sp,mat:sm})}
export function setPawl(u){const a=(-17+65*u)*D;for(let k=0;k<2;k++){pawls[k].p.rotation.z=a;const ax=.62,ay=.62,bx=.95*Math.cos(a)+.2*Math.sin(a),by=PR+.95*Math.sin(a)-.2*Math.cos(a),dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy),sp=springs[k].sp;sp.position.set(ax,ay,.2);sp.rotation.set(0,0,Math.atan2(dy,dx));sp.scale.set(L,1,1)}}
// ---- drum + lifeline
export const drum=new THREE.Group();S.add(drum);
{const c=(R,h,m,z)=>{const o=add(drum,new THREE.CylinderGeometry(R,R,h,96),m,0,0,z);o.rotation.x=Math.PI/2;return o};c(1.95,1.5,M.drum,-1.42);c(2.75,.12,M.drum,-.66);c(2.75,.12,M.drum,-2.2);
 for(let i=0;i<7;i++){const t=ropeT(60,1);add(drum,new THREE.TorusGeometry(2.1,.105,16,160),steel('#fff',.5,{map:t,bumpMap:t,bumpScale:3,roughnessMap:null}),0,0,-.86-i*.2)}
 for(let k=0;k<5;k++){const[x,y]=pol(2.35,k*72*D);add(drum,new THREE.CylinderGeometry(.13,.13,.05,6),M.bolt,x,y,-.58).rotation.x=Math.PI/2}}
const lt=ropeT(1,26),lb=lt;const line=add(S,new THREE.CylinderGeometry(.105,.105,14,20),steel('#fff',.5,{map:lt,bumpMap:lb,bumpScale:3,roughnessMap:null}),2.2,-7,-1.26);
export const lineX=line.position;export const scroll=v=>{lt.offset.y=v};
// ---- housing: orange shell, cut open at the front
{const s=new THREE.Shape(),R=3.72;s.absarc(0,0,R,-22*D,202*D);s.bezierCurveTo(-3.3,-2.6,-2.4,-4,-1.2,-4.15);s.lineTo(1.6,-4.15);s.bezierCurveTo(2.9,-4,3.35,-2.6,R*Math.cos(-22*D),R*Math.sin(-22*D));const h=new THREE.Path();h.absarc(0,0,3.36,0,Math.PI*2);s.holes.push(h);add(S,ext(s,.95,.09),M.shell,0,0,-.55);
 const s2=new THREE.Shape(s.getPoints(400));const h2=new THREE.Path();h2.absarc(0,0,3.0,0,Math.PI*2);s2.holes.push(h2);const rm=M.shell.clone();rm.side=THREE.DoubleSide;window.rear=rm;window.cut=[new THREE.Plane(new THREE.Vector3(-1,0,0),.4)];add(S,ext(s2,1.9,.05),rm,0,0,-2.5);add(S,new THREE.CylinderGeometry(3.4,3.4,.12,96),M.dark,0,0,-2.62).rotation.x=Math.PI/2;
 for(const a of[25,70,115,160,205,335]){const[x,y]=pol(3.545,a*D);add(S,new THREE.CylinderGeometry(.115,.115,.1,6),M.bolt,x,y,.42).rotation.x=Math.PI/2}
 add(S,new THREE.CylinderGeometry(.42,.52,.7,40),M.bolt,0,3.98,-.9);add(S,new THREE.TorusGeometry(.62,.17,24,80),M.bolt,0,4.85,-.9);
 const nz=add(S,new THREE.CylinderGeometry(.3,.36,.5,40),M.dark,2.2,-4.35,-1.26)}
// ---- friction brake pads that squeeze the toothed ring
export const pads=[];for(const a of[188,8]){const g=new THREE.Group();g.rotation.z=a*D;S.add(g);const m=M.pad.clone();add(g,new THREE.BoxGeometry(.42,1.15,.14),m,3.1,0,.46);add(g,new THREE.BoxGeometry(.6,1.35,.12),M.dark,3.15,0,.58);for(const y of[-.45,.45])add(g,new THREE.CylinderGeometry(.09,.09,.08,6),M.bolt,3.2,y,.67).rotation.x=Math.PI/2;pads.push({g,m})}
export const ringMat=M.ring;
// ---- background: an unfinished roof at golden hour, far out of focus
{const t=cv(1080,1920,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#2b3b50');q.addColorStop(.38,'#a9764c');q.addColorStop(.52,'#d99a55');q.addColorStop(.6,'#4b3322');q.addColorStop(1,'#1a120d');g.fillStyle=q;g.fillRect(0,0,w,h);g.filter='blur(16px)';g.strokeStyle='#3a2416';for(let i=0;i<9;i++){g.lineWidth=36;g.beginPath();g.moveTo(-200+i*190,h*.74);g.lineTo(120+i*190,h*.2);g.stroke()}g.strokeStyle='#8a5a33';for(let i=0;i<9;i++){g.lineWidth=9;g.beginPath();g.moveTo(-218+i*190,h*.74);g.lineTo(102+i*190,h*.2);g.stroke()}g.fillStyle='#5b3b24';g.fillRect(0,h*.72,w,70);g.filter='blur(7px)';for(let i=0;i<16;i++){g.fillStyle=`rgba(255,${190+rnd()*50|0},${120+rnd()*80|0},${.25+rnd()*.4})`;g.beginPath();g.arc(rnd()*w,h*(.52+rnd()*.22),10+rnd()*24,0,7);g.fill()}g.filter='none'});t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;
 t.repeat.set(.9,.9);window.bgt=t;S.background=t;S.backgroundIntensity=.62}
// ---- flying steel flecks
const FN=260,fl=new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.02),new THREE.MeshStandardMaterial({color:'#ffd0a0',emissive:'#ff7a20',emissiveIntensity:2.2,metalness:.6,roughness:.4}),FN);S.add(fl);const fd=[...Array(FN)].map(()=>({a:rnd()*6.3,v:1.2+rnd()*5,z:.6+rnd()*3.4,s:.35+rnd()*1.1,r:rnd()*9,k:rnd()<.5?0:1,j:rnd()}));const dm=new THREE.Object3D();
export function flecks(dt,th){fl.visible=dt>=0&&dt<1.6;if(!fl.visible)return;fd.forEach((f,i)=>{const a=LOCK+f.k*Math.PI,[x,y]=pol(2.75,a),d=dt*(1-dt*.2);dm.position.set(x+Math.cos(f.a)*f.v*d*.8,y+Math.sin(f.a)*f.v*d*.8-2.2*dt*dt,.15+f.z*d*.5);dm.rotation.set(f.r+dt*9,f.r*2+dt*7,0);dm.scale.setScalar(f.s*Math.max(0,1-dt/(.7+f.j*.8)));dm.updateMatrix();fl.setMatrixAt(i,dm.matrix)});fl.instanceMatrix.needsUpdate=true}
export function draw(){const d=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);bgt.offset.set(cl01(.05+d.x*.12),cl01(.05+d.y*.1));r.render(S,cam)}
const cl01=x=>Math.max(0,Math.min(.1,x));
export {r,THREE,D,LOCK};
