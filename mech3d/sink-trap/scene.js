import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
export const W=1080,H=1920;export {THREE};
export const r=new THREE.WebGLRenderer({antialias:!window.NOAA,preserveDrawingBuffer:true});r.setSize(720,1280);r.setPixelRatio(1);r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.localClippingEnabled=true;
export const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(36,W/H,.05,200);
const pm=new THREE.PMREMGenerator(r);S.environment=pm.fromScene(new RoomEnvironment(),.03).texture;S.environmentIntensity=.45;
const key=new THREE.DirectionalLight('#ffe2bd',3.2);key.position.set(8,16,12);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-9,right:9,top:12,bottom:-6,near:1,far:60});key.shadow.bias=-.0005;key.shadow.normalBias=.02;S.add(key);key.target.position.set(1,3,0);S.add(key.target);
const rim=new THREE.DirectionalLight('#7fb2ff',1.1);rim.position.set(-6,5,-8);S.add(rim);
const fill=new THREE.DirectionalLight('#ffffff',.7);fill.position.set(-3,3,12);S.add(fill);
let sd=7;export const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;export const D=Math.PI/180;
function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const wear=cv(512,512,(g,w,h)=>{g.fillStyle='#8a8a8a';g.fillRect(0,0,w,h);for(let i=0;i<160;i++){const x=rnd()*w,y=rnd()*h,R=10+rnd()*60,v=90+rnd()*110|0,q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,`rgba(${v},${v},${v},.28)`);q.addColorStop(1,`rgba(${v},${v},${v},0)`);g.fillStyle=q;g.fillRect(x-R,y-R,2*R,2*R)}});
const grainT=(base,dk,lt)=>{const t=cv(1024,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<70;i++){const y=rnd()*h,a=2+rnd()*8,p=rnd()*6,v=rnd();g.strokeStyle=v>.5?`rgba(${dk},${.12+rnd()*.3})`:`rgba(${lt},${.1+rnd()*.25})`;g.lineWidth=.8+rnd()*3;g.beginPath();for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x/170+p)*a);g.stroke()}});t.colorSpace=THREE.SRGBColorSpace;return t};
const pine=grainT('#d8b07a','120,72,30','245,215,165'),oak=grainT('#a77a4c','80,48,22','200,160,110');
const conc=cv(512,512,(g,w,h)=>{g.fillStyle='#9a9892';g.fillRect(0,0,w,h);for(let i=0;i<3000;i++){const v=110+rnd()*80|0;g.fillStyle=`rgba(${v},${v},${v-4},.35)`;g.fillRect(rnd()*w,rnd()*h,2,2)}});conc.colorSpace=THREE.SRGBColorSpace;
const soilT=cv(512,512,(g,w,h)=>{g.fillStyle='#6b4f36';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const v=rnd();g.fillStyle=v>.6?`rgba(130,102,76,.35)`:v>.3?`rgba(84,62,44,.35)`:`rgba(110,100,88,.3)`;const s=.6+rnd()*1.8;g.beginPath();g.ellipse(rnd()*w,rnd()*h,s,s*.7,rnd()*3,0,7);g.fill()}});soilT.colorSpace=THREE.SRGBColorSpace;
const tileT=cv(512,512,(g,w,h)=>{g.fillStyle='#bfc3c0';g.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(let x=0;x<2;x++){const v=232+rnd()*14|0;g.fillStyle=`rgb(${v},${v},${v-4})`;g.fillRect(x*256+((y%2)*128)%256+5,y*128+5,246,118);if(y%2)g.fillRect(0,y*128+5,123,118)}});tileT.colorSpace=THREE.SRGBColorSpace;
const std=(o)=>new THREE.MeshStandardMaterial(o);
export const CLIP=new THREE.Plane(new THREE.Vector3(0,0,-1),0); // keep z<=0 for pipes
export const M={
 pine:std({map:pine,roughness:.75,bumpMap:pine,bumpScale:.4}),
 oak:std({map:oak,roughness:.55,bumpMap:oak,bumpScale:.3}),
 conc:std({map:conc,roughness:.95,bumpMap:conc,bumpScale:.6}),
 soil:std({map:soilT,roughness:1,bumpMap:soilT,bumpScale:1}),
 floor:std({color:'#4f4c48',roughness:.9,map:conc}),
 dry:std({color:'#56697a',roughness:.9,bumpMap:wear,bumpScale:.15}),
 tile:std({map:tileT,roughness:.25}),
 counter:std({color:'#2d3033',roughness:.3,metalness:.1,bumpMap:wear,bumpScale:.1}),
 ss:std({color:'#c9ced2',metalness:1,roughness:.28,roughnessMap:wear}),
 iron:std({color:'#2a2b2c',metalness:.6,roughness:.55,bumpMap:wear,bumpScale:.3}),
 cut:std({color:'#f07a1f',roughness:.55}),
 pvcO:std({color:'#f1f0ea',roughness:.38,clippingPlanes:[CLIP],clipShadows:true}),
 pvcI:std({color:'#c4c1b8',roughness:.55,side:THREE.BackSide,clippingPlanes:[CLIP]}),
 pvcE:std({color:'#f07a1f',roughness:.5}),
 sewO:std({color:'#3b3d40',metalness:.35,roughness:.6,clippingPlanes:[CLIP],clipShadows:true,bumpMap:wear,bumpScale:.4}),
 sewI:std({color:'#2a2622',roughness:.9,side:THREE.BackSide,clippingPlanes:[CLIP]}),
 wax:std({color:'#efe6d0',roughness:.6}),
 flame:new THREE.MeshBasicMaterial({color:'#ffc35a',transparent:true,opacity:.95})};
M.floor.map.repeat.set(20,20);
export const add=(p,g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
export const box=(p,m,x0,x1,y0,y1,z0,z1)=>add(p,new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
const cbox=(p,m,x0,x1,y0,y1,z0,z1)=>{const o=box(p,m,x0,x1,y0,y1,z0,z1);box(p,M.cut,x0+.002,x1-.002,y0+.002,y1-.002,z1-.002,z1+.006).castShadow=false;return o};
// studio
{const f=add(S,new THREE.PlaneGeometry(80,80),M.floor,0,-2.6,0);f.rotation.x=-Math.PI/2;f.castShadow=false}
{const t=cv(1080,1920,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#26303b');q.addColorStop(.45,'#5f6874');q.addColorStop(.62,'#46423c');q.addColorStop(1,'#181614');g.fillStyle=q;g.fillRect(0,0,w,h)});t.colorSpace=THREE.SRGBColorSpace;S.background=t;S.backgroundIntensity=.8}
// ---- path helpers (xy plane, z=0)
class Arc extends THREE.Curve{constructor(cx,cy,R,a0,a1){super();Object.assign(this,{cx,cy,R,a0:a0*D,a1:a1*D})}getPoint(u,o=new THREE.Vector3()){const a=this.a0+(this.a1-this.a0)*u;return o.set(this.cx+this.R*Math.cos(a),this.cy+this.R*Math.sin(a),0)}}
const L3=(a,b)=>new THREE.LineCurve3(new THREE.Vector3(a[0],a[1],0),new THREE.Vector3(b[0],b[1],0));
export function cpath(parts){const p=new THREE.CurvePath();parts.forEach(c=>p.add(Array.isArray(c)?L3(c[0],c[1]):new Arc(...c)));return p}
function segs(g,parts,R,mats,cap0){for(const c of parts){if(Array.isArray(c[0])){const[a,b]=c,len=Math.hypot(b[0]-a[0],b[1]-a[1]);const geo=new THREE.CylinderGeometry(R,R,len,32,1,true);for(const m of mats){const o=add(g,geo,m,(a[0]+b[0])/2,(a[1]+b[1])/2,0);o.rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0])-Math.PI/2;if(m.side==THREE.BackSide)o.castShadow=false}}
 else{const[cx,cy,Rr,a0,a1]=c;const lo=Math.min(a0,a1),hi=Math.max(a0,a1);const geo=new THREE.TorusGeometry(Rr,R,24,48,(hi-lo)*D);for(const m of mats){const o=add(g,geo,m,cx,cy,0);o.rotation.z=lo*D;if(m.side==THREE.BackSide)o.castShadow=false}}}}
export function pipe(par,parts,R,O=M.pvcO,I=M.pvcI){const g=new THREE.Group();par.add(g);segs(g,parts,R,[O,I]);return g}
export function wpipe(par,parts,R,m){const g=new THREE.Group();par.add(g);segs(g,parts,R,[m]);g.traverse(o=>o.castShadow=false);return g}
// sample a CurvePath as a polyline with lengths
export function sampler(path,n=400){const P=path.getSpacedPoints(n),L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+P[i].distanceTo(P[i-1]));const tot=L[L.length-1];return{len:tot,at(s,o=new THREE.Vector3()){s=Math.max(0,Math.min(tot,s));let i=1;while(i<L.length-1&&L[i]<s)i++;const u=(s-L[i-1])/((L[i]-L[i-1])||1);return o.copy(P[i-1]).lerp(P[i],u)},sAtY(y,from=0){for(let i=1;i<P.length;i++)if(L[i]>=from&&((P[i-1].y-y)*(P[i].y-y)<=0))return L[i];return tot}}}
// ---- BLOCK. front cut face of structure at z=ZB (just behind the pipes); floors come forward to ZF with slots for pipes
const ZB=-.3,ZF=1.3,X0=-3.4,X1=5.0;
export const block=new THREE.Group();S.add(block);
box(block,M.soil,X0,X1,-2.6,-.4,-1.6,ZB);box(block,M.cut,X0,X1,-.42,-.4,-1.6,ZB+.004);                      // soil behind the pipes
// basement slab: back part + front pieces with slots at the floor drain (-1.8) and stack (3.3)
box(block,M.conc,X0,X1,-.4,0,-1.6,ZB);
for(const[a,b]of[[X0,3.02],[3.58,X1]])cbox(block,M.conc,a,b,-.4,0,ZB,ZF);
box(block,M.conc,X0,X1,0,3.5,-1.6,-1.3);                        // basement wall
for(const x of[-2.9,-1.45,0,1.6,3.0,4.55]){if(Math.abs(x-3.3)<.3)continue;cbox(block,M.pine,x-.07,x+.07,3.5,4.22,-1.6,ZF)}  // joists
for(const[a,b]of[[X0,3.06],[3.54,X1]])cbox(block,M.pine,a,b,4.22,4.4,-1.6,ZF);   // subfloor (stack slot)
for(const[a,b]of[[X0,3.06],[3.54,X1]])cbox(block,M.oak,a,b,4.4,4.44,-1.6,ZF);    // wood floor
box(block,M.dry,X0,X1,4.44,9.8,-1.6,-1.45);                     // kitchen wall
box(block,M.tile,-.35,2.75,7.45,8.55,-1.45,-1.42);              // backsplash
// cabinet (front removed): sides, back, bottom
const CW=std({color:'#f2efe8',roughness:.5});
cbox(block,CW,-.35,-.29,4.44,7.3,-1.42,.62);cbox(block,CW,2.69,2.75,4.44,7.3,-1.42,.62);cbox(block,CW,-.29,2.69,4.44,4.75,-1.42,.62);box(block,CW,-.29,2.69,4.75,7.3,-1.42,-1.36);
// countertop with sink hole (bowl x .5..1.9, z -.7...7)
for(const[a,b,c,d]of[[-.45,.5,-1.45,.82],[1.9,2.85,-1.45,.82],[.5,1.9,-1.45,-.7],[.5,1.9,.7,.82]])box(block,M.counter,a,b,7.3,7.44,c,d);
// sink bowl (stainless)
export const bowl=new THREE.Group();block.add(bowl);
box(bowl,M.ss,.5,1.9,6.72,6.76,-.7,.7);for(const[a,b,c,d]of[[.5,.53,-.7,.7],[1.87,1.9,-.7,.7],[.5,1.9,-.7,-.67],[.5,1.9,.67,.7]])box(bowl,M.ss,a,b,6.72,7.42,c,d);
for(const[a,b,c,d]of[[.44,1.96,-.76,-.7],[.44,1.96,.7,.76],[.44,.5,-.7,.7],[1.9,1.96,-.7,.7]])box(bowl,M.ss,a,b,7.42,7.45,c,d); // rim
{const d=add(bowl,new THREE.CylinderGeometry(.17,.17,.012,24),M.iron,1.2,6.77,0);const s=add(bowl,new THREE.TorusGeometry(.17,.02,8,24),M.ss,1.2,6.775,0);s.rotation.x=Math.PI/2}
{const f=new THREE.Group();bowl.add(f);box(f,M.ss,1.12,1.28,7.44,7.56,-1.2,-1.04);const sp=add(f,new THREE.CylinderGeometry(.045,.045,.7,12),M.ss,1.2,7.85,-1.12);const n=add(f,new THREE.CylinderGeometry(.045,.045,.55,12),M.ss,1.2,8.2,-.86);n.rotation.x=Math.PI/2;add(f,new THREE.SphereGeometry(.045,12,8),M.ss,1.2,8.2,-1.12);add(f,new THREE.CylinderGeometry(.05,.05,.12,12),M.ss,1.2,8.14,-.6)}
export const sinkW=box(bowl,std({color:'#7fb6d8',roughness:.05,transparent:true,opacity:.55}),.53,1.87,6.76,7.2,-.67,.67);sinkW.castShadow=false;
// ---- PIPES
export const P={};const Q={};
Q.straight=([[[1.2,6.76],[1.2,6.45]],[1.45,6.45,.25,180,270],[[1.45,6.2],[3.11,6.2]]]);
Q.trap=([[[1.2,6.76],[1.2,5.5]],[1.55,5.5,.35,180,360],[[1.9,5.5],[1.9,5.95]],[2.15,5.95,.25,180,90],[[2.15,6.2],[3.11,6.2]]]);
Q.stack=([[[3.3,6.42],[3.3,-.8]]]);
Q.sewer=([[[-1.05,-1.0],[5.2,-1.0]]]);
Q.fd=([[[-1.8,0],[-1.8,-1.5]],[-1.45,-1.5,.35,180,360],[[-1.1,-1.5],[-1.1,-1.25]],[-.85,-1.25,.25,180,90],[[-.85,-1.0],[-.6,-1.0]]]);
export const straight=pipe(block,Q.straight,.16),trap=pipe(block,Q.trap,.16),stack=pipe(block,Q.stack,.19);
pipe(block,Q.sewer,.22,M.sewO,M.sewI);{const c=add(block,new THREE.CylinderGeometry(.235,.235,.06,32),M.sewO,-1.05,-1.0,0);c.rotation.z=Math.PI/2}pipe(block,Q.fd,.16);
// stack cap (removed when the vent goes on) and vent
export const cap=add(block,new THREE.CylinderGeometry(.21,.21,.08,24,1),M.pvcO,3.3,6.44,0);
export const vent=pipe(block,[[[3.3,6.4],[3.3,12.5]]],.19);
// couplings (fittings) — slightly wider rings
const ring=(x,y,R,rx=0)=>{const o=add(block,new THREE.CylinderGeometry(R,R,.16,28,1,true),M.pvcO,x,y,0);o.rotation.z=rx;return o};
export const trapRings=[ring(1.2,6.3,.185),ring(2.7,6.2,.185,Math.PI/2)];export const straightRings=[ring(2.2,6.2,.185,Math.PI/2)];
ring(3.3,4.1,.215);{const h=add(block,new THREE.CylinderGeometry(.225,.225,.6,28,1,true),M.pvcO,3.3,6.2,0);const h2=add(block,new THREE.CylinderGeometry(.19,.19,.16,28,1,true),M.pvcO,3.03,6.2,0);h2.rotation.z=Math.PI/2}ring(3.3,.6,.215);ring(-1.8,-.55,.185);
// floor drain grate
{const gm=std({color:'#3a3a3a',metalness:.7,roughness:.5});add(block,new THREE.CylinderGeometry(.26,.26,.02,32),gm,-1.8,.01,0);add(block,new THREE.CylinderGeometry(.31,.31,.004,32),std({color:'#1c1b1a',roughness:1}),-1.8,.002,0);for(const dx of[-.15,-.075,0,.075,.15])box(block,std({color:'#0c0c0c',roughness:1}),-1.8+dx-.018,-1.8+dx+.018,.0205,.022,-.17,.17);}
// water inside traps: inner tube clipped by the front plane and a level plane
export const LV={k:new THREE.Plane(new THREE.Vector3(0,-1,0),5.98),f:new THREE.Plane(new THREE.Vector3(0,-1,0),-1.16)};
const WM=(pl)=>std({color:'#3d8fc6',roughness:.08,metalness:.0,transparent:true,opacity:.86,side:THREE.DoubleSide,clippingPlanes:[CLIP,pl],emissive:'#0d3350',emissiveIntensity:.35});
export const wK=wpipe(block,[[[1.2,6.2],[1.2,5.5]],[1.55,5.5,.35,180,360],[[1.9,5.5],[1.9,6.2]]],.15,WM(LV.k));
export const wF=wpipe(block,[[[-1.8,-.7],[-1.8,-1.5]],[-1.45,-1.5,.35,180,360],[[-1.1,-1.5],[-1.1,-.7]]],.15,WM(LV.f));
// water surfaces (half discs) inside the legs
const surfM=std({color:'#9fd0ee',roughness:.05,transparent:true,opacity:.9,side:THREE.DoubleSide,clippingPlanes:[CLIP]});
export const surf=[1.2,1.9,-1.8,-1.1].map(x=>{const o=add(block,new THREE.CircleGeometry(.15,24),surfM,x,0,0);o.rotation.x=-Math.PI/2;o.castShadow=false;return o});
// candle on the basement floor
export const candle=new THREE.Group();block.add(candle);candle.position.set(-1.05,0,.55);add(candle,new THREE.CylinderGeometry(.09,.09,.32,20),M.wax,0,.16,0);add(candle,new THREE.CylinderGeometry(.008,.008,.05,6),M.iron,0,.345,0);
export const flame=add(candle,new THREE.SphereGeometry(.035,12,10),M.flame,0,.4,0);flame.scale.set(1,2.2,1);flame.castShadow=false;{const c=add(flame,new THREE.SphereGeometry(.016,10,8),new THREE.MeshBasicMaterial({color:'#fffbe8'}),0,-.012,0);c.castShadow=false}
export const glow=new THREE.PointLight('#ffb050',0,2.2);glow.position.set(0,.45,0);candle.add(glow);
// ---- gas sprites + water drops
const puff=cv(128,128,(g,w,h)=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,.95)');q.addColorStop(.45,'rgba(255,255,255,.45)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,h)});puff.colorSpace=THREE.SRGBColorSpace;
export function puffs(n,col){return[...Array(n)].map(()=>{const m=new THREE.SpriteMaterial({map:puff,color:col,transparent:true,depthWrite:false,opacity:0});const s=new THREE.Sprite(m);S.add(s);s.userData={p:rnd(),q:rnd(),w:rnd(),sz:.7+rnd()*.6};return s})}
export const dropM=std({color:'#6fb3e0',roughness:.06,emissive:'#123a55',emissiveIntensity:.3});
export const drops=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,8),dropM,160);drops.frustumCulled=false;S.add(drops);
export const dsd=[...Array(160)].map(()=>({p:rnd(),s:.026+rnd()*.022,j:rnd()-.5}));
export function arrow(col='#ff8a2a'){const g=new THREE.Group();const m=std({color:col,emissive:col,emissiveIntensity:.35,roughness:.4});add(g,new THREE.CylinderGeometry(.06,.06,.7,12),m,0,.45,0);add(g,new THREE.ConeGeometry(.15,.28,16),m,0,0,0).rotation.x=Math.PI;S.add(g);return g}
export function draw(){r.render(S,cam)}
