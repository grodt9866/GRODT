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
function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const wear=cv(1024,1024,(g,w,h)=>{g.fillStyle='#8a8a8a';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){const x=rnd()*w,y=rnd()*h,R=20+rnd()*110,v=90+rnd()*110|0,q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,`rgba(${v},${v},${v},.28)`);q.addColorStop(1,`rgba(${v},${v},${v},0)`);g.fillStyle=q;g.fillRect(x-R,y-R,2*R,2*R)}
  for(let i=0;i<1500;i++){const v=rnd()>.5?225:60;g.strokeStyle=`rgba(${v},${v},${v},${.08+rnd()*.22})`;g.lineWidth=.6+rnd();const x=rnd()*w,y=rnd()*h,a=rnd()*6.3,l=10+rnd()*90;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}});wear.repeat.set(.28,.28);
const turned=cv(1024,1024,(g,w,h)=>{g.fillStyle='#777';g.fillRect(0,0,w,h);for(let R=4;R<760;R+=1.6){const v=95+rnd()*50|0;g.strokeStyle=`rgba(${v},${v},${v},.4)`;g.lineWidth=1.6;g.beginPath();g.arc(w/2,h/2,R,0,7);g.stroke()}});turned.repeat.set(.19,.19);turned.offset.set(.5,.5);
const grain=cv(1024,512,(g,w,h)=>{g.fillStyle='#c99a5e';g.fillRect(0,0,w,h);for(let i=0;i<120;i++){const y=rnd()*h,a=4+rnd()*14,p=rnd()*6,v=rnd();g.strokeStyle=v>.5?`rgba(120,70,28,${.12+rnd()*.3})`:`rgba(240,205,150,${.1+rnd()*.25})`;g.lineWidth=.8+rnd()*3.5;g.beginPath();for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x/170+p)*a);g.stroke()}});grain.colorSpace=THREE.SRGBColorSpace;grain.repeat.set(.2,.6);
const steel=(c,ro,o={})=>new THREE.MeshStandardMaterial({color:c,metalness:1,roughness:ro,roughnessMap:wear,bumpMap:wear,bumpScale:.6,...o});
export const M={iron:steel('#7c848b',.68),blade:steel('#b9c0c6',.5,{roughnessMap:turned,bumpMap:turned,bumpScale:.12}),tip:steel('#e0b15a',.4),dark:steel('#2b3036',.8),arm:steel('#4b5259',.72),bolt:steel('#c9ced3',.42),spring:steel('#eef2f5',.28),alu:steel('#8f979e',.66),
 shell:new THREE.MeshPhysicalMaterial({color:'#c8430a',roughness:.45,clearcoat:.4,clearcoatRoughness:.35,roughnessMap:wear,bumpMap:wear,bumpScale:.4}),
 wall:new THREE.MeshStandardMaterial({color:'#3a434c',roughness:.8,metalness:.2,bumpMap:wear,bumpScale:1}),
 pcb:new THREE.MeshStandardMaterial({color:'#1c6b45',roughness:.5}),chip:new THREE.MeshStandardMaterial({color:'#15171a',roughness:.4}),
 dog:new THREE.MeshPhysicalMaterial({color:'#8e2c17',roughness:.42,clearcoat:.55,clearcoatRoughness:.25,bumpMap:wear,bumpScale:.8}),
 cut:new THREE.MeshStandardMaterial({color:'#f07a1f',roughness:.55})};
export const add=(p,g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const ext=(s,d,b=.05,cs=60)=>{const g=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:cs});g.translate(0,0,b);return toCreasedNormals(g,.3)};
const box=(p,m,x0,x1,y0,y1,z0,z1)=>add(p,new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
const cyl=(p,m,R,h,x,y,z,n=40)=>{const o=add(p,new THREE.CylinderGeometry(R,R,h,n),m,x,y,z);o.rotation.x=Math.PI/2;return o};
const pol=(R,a)=>[R*Math.cos(a),R*Math.sin(a)];
export const P=[-3.4,-1.4],Q=[-3.05,.2],TOP=1.15;
// ---- arm group: swings about P. Everything that drops lives in here, in un-dropped world coordinates (offset by -P)
export const arm=new THREE.Group();arm.position.set(P[0],P[1],0);S.add(arm);export const A=new THREE.Group();A.position.set(-P[0],-P[1],0);arm.add(A);
// ---- blade: 36 carbide teeth, top turns toward +x, front teeth cut downward (clockwise from the front)
export const blade=new THREE.Group();A.add(blade);const N=36,st=360/N*D;
{const s=new THREE.Shape();for(let k=0;k<N;k++){const a=-k*st;// going clockwise; tooth face looks clockwise
  const p=[pol(2.42,a+.075),pol(2.44,a+.012),pol(2.2,a-.002),pol(2.13,a-.03),pol(2.15,a-.06),pol(2.27,a-.085)];p.forEach((q,i)=>(k||i)?s.lineTo(...q):s.moveTo(...q))}s.closePath();
 let h=new THREE.Path();h.absarc(0,0,.2,0,Math.PI*2);s.holes.push(h);
 for(let k=0;k<4;k++){const a=k*90*D+.3;const h=new THREE.Path();const n=14;for(let i=0;i<=n;i++){const u=i/n,q=pol(1.15+.62*u,a+.35*u);i?h.lineTo(...q):h.moveTo(...q)}for(let i=n;i>=0;i--){const u=i/n,q=pol(1.15+.62*u,a+.35*u+.05);h.lineTo(...q)}h.closePath();s.holes.push(h)}
 add(blade,ext(s,.07,.008,24),M.blade,0,0,-.035);
 const ts=new THREE.Shape();ts.moveTo(2.24,-.012);ts.lineTo(2.5,.012);ts.lineTo(2.475,.1);ts.lineTo(2.26,.075);ts.closePath();const tg=ext(ts,.13,.01,2);const im=new THREE.InstancedMesh(tg,M.tip,N),m=new THREE.Matrix4();for(let k=0;k<N;k++){m.makeRotationZ(-k*st);m.setPosition(0,0,-.065);im.setMatrixAt(k,m)}im.castShadow=im.receiveShadow=true;blade.add(im);
 cyl(blade,M.dark,.62,.14,0,0,.1,64);cyl(blade,M.bolt,.33,.24,0,0,.27,6);cyl(blade,M.dark,.17,.3,0,0,.32,24)}
// signal glow: rings that run out along the blade
export const sig=[];for(let i=0;i<3;i++){const m=new THREE.MeshBasicMaterial({color:'#62d2ff',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});const o=new THREE.Mesh(new THREE.RingGeometry(.94,1,96),m);o.position.z=.045;A.add(o);sig.push(o)}
// ---- arm casting behind the blade
{const s=new THREE.Shape();s.moveTo(P[0]-.1,P[1]-.5);s.quadraticCurveTo(-1.6,-1.25,-.1,-.62);s.absarc(0,0,.62,-Math.PI/2,Math.PI/2,false);s.quadraticCurveTo(-1.6,.1,P[0]-.1,P[1]+.5);s.absarc(P[0],P[1],.5,Math.PI/2,Math.PI*1.5,false);add(A,ext(s,.4,.05),M.arm,0,0,-1.12);cyl(A,M.dark,.4,.75,0,0,-.42,40);cyl(A,M.bolt,.3,.12,P[0],P[1],-.68,6)}
// ---- brake cartridge: orange box, open at the front so you see inside
export const cart=new THREE.Group();A.add(cart);
{const x0=-4.75,x1=-2.72,y0=-1.95,y1=.6;box(cart,M.wall,x0,x1,y0,y1,-.6,-.46);
 const f=(a,b,c,d)=>add(cart,ext((()=>{const s=new THREE.Shape();s.moveTo(a,c);s.lineTo(b,c);s.lineTo(b,d);s.lineTo(a,d);s.closePath();return s})(),.98,.03,2),M.shell,0,0,-.62);f(x0-.12,x0,y0-.12,y1+.12);f(x0,x1,y1,y1+.12);f(x0,x1-.25,y0-.12,y0);
 for(const[x,y]of[[x0+.16,y1-.16],[x0+.16,y0+.17]])cyl(cart,M.bolt,.075,.08,x,y,-.42,6);
 box(cart,M.pcb,-4.55,-3.55,-.32,.4,-.45,-.38);box(cart,M.chip,-4.4,-3.98,-.18,.24,-.38,-.29);for(let i=0;i<6;i++){box(cart,M.bolt,-4.45+0,-4.4,-.14+i*.06,-.115+i*.06,-.37,-.34);box(cart,M.bolt,-3.98,-3.93,-.14+i*.06,-.115+i*.06,-.37,-.34)}cyl(cart,M.tip,.09,.16,-3.7,-.18,-.3,24);cyl(cart,M.bolt,.07,.14,-3.7,.03,-.3,24)}
export const led=new THREE.MeshStandardMaterial({color:'#0c3',emissive:'#2bff7a',emissiveIntensity:2});cyl(cart,led,.055,.07,-3.7,.26,-.35,20);
// ---- aluminum brake block, hinged at Q. rotation 0 = teeth buried
export const pawl=new THREE.Group();pawl.position.set(Q[0],Q[1],0);cart.add(pawl);
{const s=new THREE.Shape(),q=(x,y)=>[x-Q[0],y-Q[1]];s.absarc(0,0,.3,Math.PI*.15,Math.PI*1.05,false);s.lineTo(...q(-3.22,-.75));s.lineTo(...q(-2.98,-1.42));s.lineTo(...q(-2.6,-1.62));s.lineTo(...q(...pol(2.36,210*D)));for(let a=209;a>=192;a--)s.lineTo(...q(...pol(2.36,a*D)));s.lineTo(...q(...pol(2.62,185*D)));s.closePath();const h=new THREE.Path();h.absarc(0,0,.1,0,7);
 add(pawl,ext(s,.56,.035),M.alu,0,0,-.28);cyl(pawl,M.bolt,.15,.1,0,0,.31,6);cyl(cart,M.dark,.1,.5,Q[0],Q[1],-.4,20)}
// torn aluminum burrs where the teeth went in
export const burr=new THREE.Group();cart.add(burr);for(let i=0;i<34;i++){const a=(192.5+rnd()*17)*D,[x,y]=pol(2.36-rnd()*.03,a);const o=add(burr,new THREE.TetrahedronGeometry(.02+rnd()*.032),M.alu,x,y,(rnd()<.5?-1:1)*(.1+rnd()*.17));o.rotation.set(rnd()*6,rnd()*6,rnd()*6);o.scale.set(1,1+rnd()*1.4,.7)}
// ---- spring between the cartridge wall and the block
class Hx extends THREE.Curve{getPoint(t){const e=.045,u=Math.max(0,Math.min(1,(t-e)/(1-2*e))),a=t*Math.PI*2*8.5;return new THREE.Vector3(u,.29*Math.cos(a),.29*Math.sin(a))}}
export const spr=add(cart,new THREE.BufferGeometry(),M.spring);const sprG=[];export const SF=[-4.68,-.98];cyl(cart,M.bolt,.36,.0,0,0,0);{const o=add(cart,new THREE.CylinderGeometry(.36,.36,.08,32),M.dark,-4.7,-.98,0);o.rotation.z=Math.PI/2}
const seat=add(pawl,new THREE.CylinderGeometry(.35,.35,.07,32),M.dark,-3.16-Q[0],-.98-Q[1],0);seat.rotation.z=Math.PI/2+.3;
let lastL=0;function setSpring(L){if(Math.abs(L-lastL)<.002)return;lastL=L;class C extends Hx{getPoint(t){const v=super.getPoint(t);v.x*=L;return v}}spr.geometry.dispose();spr.geometry=new THREE.TubeGeometry(new C(),300,.05,8)}
// ---- fuse wire
export const wireM=new THREE.MeshStandardMaterial({color:'#d8894a',metalness:1,roughness:.35,emissive:'#ff5a10',emissiveIntensity:0});export const wires=[0,1].map(()=>add(cart,new THREE.BufferGeometry(),wireM));
const POST=[-4.35,-1.62];cyl(cart,M.bolt,.1,.75,POST[0],POST[1],-.1,24);cyl(cart,M.dark,.14,.06,POST[0],POST[1],.29,24);
for(const x of[-3.98,-3.68]){box(cart,M.tip,x-.05,x+.05,-1.92,-1.63+.0,-.02,.18)}
const hk=cyl(pawl,M.bolt,.075,.72,-2.86-Q[0],-1.36-Q[1],.06,20);
export function setBrake(u,brk,w){const a=-16*D*(1-u);pawl.rotation.z=a;const R=(x,y)=>{x-=Q[0];y-=Q[1];return[Q[0]+x*Math.cos(a)-y*Math.sin(a),Q[1]+x*Math.sin(a)+y*Math.cos(a)]};const b=R(-3.2,-.98),dx=b[0]-SF[0],dy=b[1]-SF[1],L=Math.hypot(dx,dy);spr.position.set(SF[0]+.03,SF[1],0);spr.rotation.z=Math.atan2(dy,dx);setSpring(L-.04);
 const h=R(-2.86,-1.36),z=.2,h2=[h[0],h[1]-.09],p=[POST[0],POST[1]+.09],mid=-3.83,yl=-1.6;const V=(x,y,zz=z)=>new THREE.Vector3(x,y,zz);
 const c=brk; // after it burns, each end curls away
 const left=[V(p[0]-.1,p[1]-.1),V(p[0],p[1]+.01),V(-3.98,yl),V(mid+.01-.19*c,yl+.16*c,z+.1*c)],right=[V(h[0]+.09,h[1]-.02),V(...h2),V(lerp(-3.68,h[0]-.22,c),yl-.10*c),V(lerp(mid-.01,h[0]-.36,c),yl+.02*c,z+.12*c)];
 [left,right].forEach((q,i)=>{wires[i].geometry.dispose();wires[i].geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q,false,'centripetal'),60,.022+.008*0,8)})}
const lerp=(a,b,u)=>a+(b-a)*u;
// ---- table: cast iron, cut away in front of the blade, orange on the cut
{box(S,M.iron,-9,9,.85,TOP,-6,-.12);box(S,M.cut,-9,2.85,.87,TOP-.02,-.13,-.105);box(S,M.iron,2.9,9,.85,TOP,-.12,1.0);box(S,M.cut,2.885,2.91,.87,TOP-.02,-.1,.98);box(S,M.cut,2.9,9,.87,TOP-.02,.99,1.015);
 for(let i=0;i<4;i++)box(S,M.iron,-9,9,.3,.85,-1.9-i*1.2,-1.75-i*1.2);
 const w=add(S,new THREE.PlaneGeometry(40,18),M.wall,0,-8.1,-6.2);w.receiveShadow=true;
 // fixed trunnion with an arc slot the blade shaft slides down
 const s=new THREE.Shape();s.moveTo(-1.5,.8);s.lineTo(1.9,.8);s.lineTo(1.9,-3.9);s.lineTo(-1.5,-3.9);s.closePath();const h=new THREE.Path(),c=P,R=Math.hypot(P[0],P[1]),a0=Math.atan2(-P[1],-P[0]);for(let i=0;i<=20;i++){const a=a0+.13-i/20*.9,q=[c[0]+(R+.48)*Math.cos(a),c[1]+(R+.48)*Math.sin(a)];i?h.lineTo(...q):h.moveTo(...q)}for(let i=20;i>=0;i--){const a=a0+.13-i/20*.9;h.lineTo(c[0]+(R-.48)*Math.cos(a),c[1]+(R-.48)*Math.sin(a))}h.closePath();s.holes.push(h);add(S,ext(s,.25,.04),M.dark,0,0,-1.6);for(const[x,y]of[[-1.2,.45],[1.6,.45],[1.6,-3.6],[-1.2,-3.6]])cyl(S,M.bolt,.13,.12,x,y,-1.32,6)}
// ---- hot dog + push stick (origin = tip that touches the blade)
export const dog=new THREE.Group();S.add(dog);const DR=.34,DY=TOP+DR;
{class C extends THREE.Curve{getPoint(t){return new THREE.Vector3(DR+t*2.3,0,.1*Math.sin(t*Math.PI))}}add(dog,new THREE.TubeGeometry(new C(),60,DR,32),M.dog);const e=new C();const s1=add(dog,new THREE.SphereGeometry(DR,32,24),M.dog,DR,0,0),s2=add(dog,new THREE.SphereGeometry(DR,32,24),M.dog,DR+2.3,0,0);add(dog,new THREE.SphereGeometry(.07,16,12),M.dog,2*DR+2.3,0,0).scale.x=1.6;
 const ch=new THREE.MeshStandardMaterial({color:'#2c0c06',roughness:.85});for(let i=0;i<5;i++){const q=e.getPoint(.08+i*.2);class G extends THREE.Curve{getPoint(u){const a=(-.55+u*1.5);return new THREE.Vector3((u-.5)*.34,(DR+.004)*Math.sin(a),(DR+.004)*Math.cos(a))}}add(dog,new THREE.TubeGeometry(new G(),24,.026,8),ch,q.x,0,q.z)}
 class Mu extends THREE.Curve{getPoint(u){const t=.02+u*.95,q=e.getPoint(t),a=Math.PI/2+.5*Math.sin(u*Math.PI*11)-.25;return new THREE.Vector3(q.x,(DR+.03)*Math.sin(a),q.z+(DR+.03)*Math.cos(a))}}add(dog,new THREE.TubeGeometry(new Mu(),260,.05,10),new THREE.MeshPhysicalMaterial({color:'#e0a008',roughness:.3,clearcoat:.8}));
 const s=new THREE.Shape();s.moveTo(2.98,-DR+.02);s.lineTo(5.2,-DR+.02);s.lineTo(9,2.6);s.lineTo(8.5,3.3);s.lineTo(5,.75);s.lineTo(3.0,.5);s.closePath();add(dog,ext(s,.3,.05),M.shell,.12,0,-.15)}
// a shallow nick on the tip
export const nick=new THREE.Group();dog.add(nick);{class K extends THREE.Curve{getPoint(u){const a=(-.42+u*.95),R=DR+.002;return new THREE.Vector3(DR-R*Math.cos(a)*Math.cos(.42),R*Math.sin(a),R*Math.cos(a)*Math.sin(.42))}}const a=add(nick,new THREE.TubeGeometry(new K(),24,.036,10),new THREE.MeshStandardMaterial({color:'#4d120a',roughness:.8}));const b=add(nick,new THREE.TubeGeometry(new K(),24,.022,10),new THREE.MeshStandardMaterial({color:'#f3b79c',roughness:.7}));b.position.set(-.02,0,.012)}
// ---- boards (cut away at the blade, like the table)
export const woodM=new THREE.MeshPhysicalMaterial({map:grain,roughness:.8,bumpMap:grain,bumpScale:.6});export const board=new THREE.Group();S.add(board);{const o=add(board,new THREE.BoxGeometry(6,.62,1.9),woodM,3,TOP+.315,-1.07);const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(2,0);s.lineTo(6,2.9);s.lineTo(5.5,3.6);s.lineTo(1.8,1.05);s.lineTo(0,.8);s.closePath();add(board,ext(s,.3,.05),M.shell,6.05,TOP+.03,-1.1)}
export const drops=[];for(let i=0;i<46;i++){const m=new THREE.MeshPhysicalMaterial({color:'#7fa3b5',roughness:.05,transparent:true,opacity:.38,clearcoat:1});if(i)m.dispose();const o=add(board,new THREE.SphereGeometry(1,14,10),i?drops[0].material:m,.15+rnd()*4.2,0,0);const f=rnd()<.6;const R=.018+rnd()*.03;o.scale.set(R,R*(f?1.35:.5),R*(f?.6:1));o.position.y=f?TOP+.08+rnd()*.5:TOP+.63;o.position.z=f?-.115:-.2-rnd()*1.6;o.castShadow=false;drops.push(o)}
// ---- clear guard over the blade
export const guard=new THREE.Group();S.add(guard);{const s=new THREE.Shape();s.moveTo(-2.9,0);s.lineTo(2.75,0);s.quadraticCurveTo(2.6,1.55,.6,1.62);s.lineTo(-1.4,1.62);s.quadraticCurveTo(-2.8,1.5,-2.9,0);const cl=new THREE.MeshPhysicalMaterial({color:'#d9f0ff',roughness:.08,transparent:true,opacity:.2,clearcoat:1,depthWrite:false,side:THREE.DoubleSide});for(const z of[-.42,.36]){const o=add(guard,ext(s,.06,.01),cl,0,0,z);o.castShadow=false}
 class E extends THREE.Curve{constructor(p){super();this.p=p}getPoint(t){const q=s.getPointAt(t);return new THREE.Vector3(q.x,q.y,0)}}for(const z of[-.39,.39]){const o=add(guard,new THREE.TubeGeometry(new E(),160,.045,8,true),M.shell,0,0,z)}for(const[x,y]of[[-2.2,1.25],[0,1.62],[2.0,1.25]]){const o=cyl(guard,M.bolt,.05,.8,x,y,0,16)}}
{const s=new THREE.Shape();s.moveTo(-2.62,-2.6);s.quadraticCurveTo(-2.95,-.6,-2.35,1.3);s.lineTo(-2.0,1.3);s.lineTo(-2.0,1.05);s.quadraticCurveTo(-2.62,-.4,-2.3,-2.6);s.closePath();add(guard,ext(s,.07,.012),M.arm,-.32,0,-.035)}
// ---- background: a shop at golden hour, far out of focus
{const t=cv(1080,1920,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#20262e');q.addColorStop(.4,'#6d4a30');q.addColorStop(.6,'#3a2517');q.addColorStop(1,'#120d0a');g.fillStyle=q;g.fillRect(0,0,w,h);g.filter='blur(18px)';g.fillStyle='#e8a860';g.fillRect(640,360,330,430);g.fillStyle='#4a2f1c';g.fillRect(795,350,20,450);g.fillRect(630,565,350,20);g.fillStyle='#2c1c12';g.fillRect(0,820,w,40);g.fillRect(0,560,520,26);for(let i=0;i<9;i++){g.fillStyle=['#c2571d','#3d5d73','#c79a3a','#6b2d1c'][i%4];g.fillRect(20+i*56,470+(i%3)*14,40,90)}g.strokeStyle='#1d1510';for(let i=0;i<6;i++){g.lineWidth=16;g.beginPath();g.moveTo(70+i*80,230);g.lineTo(70+i*80,390);g.stroke()}g.filter='none'});t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.repeat.set(.9,.9);window.bgt=t;S.background=t;S.backgroundIntensity=.75}
// ---- flying bits: steel sparks / aluminum chips / sawdust. each burst is a pure function of time
function bits(n,col,em,size){const im=new THREE.InstancedMesh(new THREE.TetrahedronGeometry(size),new THREE.MeshStandardMaterial({color:col,emissive:em,emissiveIntensity:em=='#000'?0:2.2,metalness:em=='#000'?0:.6,roughness:.5}),n);im.frustumCulled=false;S.add(im);const d=[...Array(n)].map(()=>({a:rnd()*6.28,v:rnd(),z:rnd()*2-1,s:.4+rnd()*1.1,r:rnd()*9,p:rnd()}));return{im,d}}
export const spark=bits(200,'#ffd0a0','#ff7a20',.024),chips=bits(90,'#e8ecef','#000',.035),dust=bits(240,'#e2b679','#000',.022);const dm=new THREE.Object3D();
export function burst(b,dt,x,y,z,dir,spread,sp,life){b.im.visible=dt>=0&&dt<life*1.6;if(!b.im.visible)return;b.d.forEach((f,i)=>{const a=dir+(f.a/6.28-.5)*spread,v=sp*(.25+f.v),d=dt*(1-dt*.15);dm.position.set(x+Math.cos(a)*v*d,y+Math.sin(a)*v*d-3*dt*dt,z+f.z*sp*.35*d);dm.rotation.set(f.r+dt*9,f.r*2+dt*7,0);dm.scale.setScalar(f.s*Math.max(0,1-dt/(life*(.5+f.p))));dm.updateMatrix();b.im.setMatrixAt(i,dm.matrix)});b.im.instanceMatrix.needsUpdate=true}
export function stream(b,t,on,x,y,z,dir,spread,sp,life){b.im.visible=on>0;if(!on)return;b.d.forEach((f,i)=>{const dt=((t/life+f.p)%1)*life,a=dir+(f.a/6.28-.5)*spread,v=sp*(.4+f.v);dm.position.set(x+Math.cos(a)*v*dt,y+Math.sin(a)*v*dt-4*dt*dt,z+f.z*.5*dt+.03*f.z);dm.rotation.set(f.r+dt*9,f.r*2+dt*7,0);dm.scale.setScalar(i/b.d.length<on?f.s*(1-dt/life*.6):0);dm.updateMatrix();b.im.setMatrixAt(i,dm.matrix)});b.im.instanceMatrix.needsUpdate=true}
const cl01=x=>Math.max(0,Math.min(.1,x));export function draw(){const d=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);bgt.offset.set(cl01(.05+d.x*.12),cl01(.05+d.y*.1));r.render(S,cam)}
export {DY};
