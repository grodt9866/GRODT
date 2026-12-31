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
{const f=add(S,new THREE.PlaneGeometry(80,80),M.floor,0,-.42,0);f.rotation.x=-Math.PI/2;f.castShadow=false}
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
// ===== DRYER VENT SCENE (units ~ feet). Section plane z=0; structure ends at z=ZB with orange cut faces; ducts at z=0 half-clipped.
const ZB=-.24;
export const block=new THREE.Group();S.add(block);
M.vinyl=std({map:tileT.clone(),color:'#b9b2a6',roughness:.45});M.vinyl.map.repeat.set(3,3);
M.gyp=std({color:'#eeebe4',roughness:.9,bumpMap:wear,bumpScale:.05});
M.paint=std({color:'#cfd8d4',roughness:.8});
M.osb=std({color:'#b89865',roughness:.9,bumpMap:wear,bumpScale:.3});
M.side=std({color:'#6f8796',roughness:.6});
M.wht=std({color:'#f4f4f1',roughness:.35,metalness:.05});
M.dk=std({color:'#2c3036',roughness:.5});
M.galv=std({color:'#b9bfc4',metalness:.85,roughness:.32,roughnessMap:wear,side:THREE.DoubleSide,clippingPlanes:[CLIP],clipShadows:true});
M.galvE=std({color:'#ff8a2a',roughness:.5});
M.tape=std({color:'#d7dde2',metalness:.95,roughness:.22,bumpMap:wear,bumpScale:.15});
M.foil=std({color:'#c9c7c2',metalness:.9,roughness:.38,side:THREE.DoubleSide,clippingPlanes:[CLIP],clipShadows:true,bumpMap:wear,bumpScale:.2});
M.screw=std({color:'#8d9298',metalness:1,roughness:.3});
M.yel=std({color:'#e8b81c',roughness:.45,metalness:.3});
M.cord=std({color:'#202225',roughness:.6});
// floor (laundry vinyl) and studio sill
box(block,M.conc,-4.4,3.4,-.42,-.06,-3,1.8);box(block,M.vinyl,-4.4,1.0,-.06,0,-3,1.8);box(block,M.cut,-4.4,3.4,-.42,-.06,1.8,1.806).castShadow=false;
// exterior grade outside
box(block,M.soil,1.68,3.4,-.42,-.1,-3,1.8);
// WALL layers x: drywall 1.0-1.05, cavity 1.05-1.5, OSB 1.5-1.55, siding 1.55-1.68. y 0..8
const WT=8.2;
const cutF=(x0,x1,y0,y1)=>{const o=box(block,M.cut,x0+.003,x1-.003,y0+.003,y1-.003,ZB,ZB+.006);o.castShadow=false};
box(block,M.paint,1.0,1.05,0,WT,-3,ZB);cutF(1.0,1.05,0,WT);
box(block,M.osb,1.5,1.55,0,WT,-3,ZB);cutF(1.5,1.55,0,WT);
for(let y=0;y<WT;y+=.36){const o=box(block,M.side,1.55,1.68,y,y+.38,-3,ZB);o.rotation.z=-.06;cutF(1.55,1.68,y,y+.36)}
box(block,M.pine,1.05,1.5,0,.15,-3,ZB);cutF(1.05,1.5,0,.15);box(block,M.pine,1.05,1.5,WT-.3,WT,-3,ZB);cutF(1.05,1.5,WT-.3,WT);
box(block,M.pine,1.05,1.5,.15,WT-.3,-1.45,-1.32);                       // stud behind the cavity
box(block,std({color:'#f2c9d0',roughness:1}),1.06,1.49,.15,WT-.3,-2.9,-1.46); // insulation in next bay
// baseboard
box(block,M.wht,.94,1.0,0,.3,-3,1.8);
// outlet + gas stub on the drywall face (behind the duct plane)
export const outlet=new THREE.Group();block.add(outlet);box(outlet,M.wht,.985,1.0,1.55,2.05,-1.0,-.7);for(const y of[1.68,1.92]){box(outlet,M.dk,.98,.986,y-.04,y+.04,-.9,-.88);box(outlet,M.dk,.98,.986,y-.04,y+.04,-.82,-.8)}
{const gp=add(block,new THREE.CylinderGeometry(.05,.05,.5,16),M.iron,.78,.3,-.85);gp.rotation.z=Math.PI/2;const v=add(block,new THREE.BoxGeometry(.12,.12,.12),M.yel,.62,.3,-.85);const h=box(block,std({color:'#d9261c',roughness:.5}),.6,.64,.36,.5,-.88,-.82)}
export const holes={};const HM=std({color:'#141414',roughness:1});for(const[k,ys]of[['f',[1.2]],['l',[.6,6.9]],['s',[.6]]]){const g=new THREE.Group();block.add(g);holes[k]=g;for(const y of ys)for(const[x0,x1]of[[1.0,1.05],[1.5,1.68]]){const o=box(g,HM,x0-.004,x1+.004,y-.2,y+.2,ZB+.003,ZB+.011);o.castShadow=false}}
// ---- DRYER (front/door faces -x). group moves on x when pulled out
export const dryer=new THREE.Group();S.add(dryer);
box(dryer,M.wht,-2.95,-.7,.08,3.15,.24,2.47);
box(dryer,M.wht,-2.95,-.7,3.15,3.75,.24,.55);box(dryer,M.dk,-2.6,-1.05,3.25,3.62,.55,.565);box(dryer,std({color:'#7fd0ff',emissive:'#3aa0e0',emissiveIntensity:.6}),-1.75,-1.35,3.36,3.5,.566,.57);
for(const x of[-2.35,-.95]){const k=add(dryer,new THREE.CylinderGeometry(.11,.11,.06,24),std({color:'#cfd3d6',metalness:.6,roughness:.3}),x,3.44,.59);k.rotation.x=Math.PI/2}
for(const z of[.4,2.3])for(const x of[-2.8,-.85])add(dryer,new THREE.CylinderGeometry(.07,.07,.08,12),M.dk,x,.04,z);
{const d=add(dryer,new THREE.TorusGeometry(.72,.09,16,48),std({color:'#9aa3ab',metalness:.8,roughness:.3}),-1.82,1.65,2.49);const gl=add(dryer,new THREE.CircleGeometry(.68,48),std({color:'#28313a',roughness:.08,metalness:.4}),-1.82,1.65,2.48);box(dryer,M.dk,-2.7,-.95,.25,.32,2.46,2.48)}
export const outletStub=add(dryer,new THREE.CylinderGeometry(.17,.17,.32,24,1,true),M.galv,-.75,.6,.12);outletStub.rotation.x=Math.PI/2;
// lint screen (slides up out of the top front)
export const screen=new THREE.Group();dryer.add(screen);box(screen,M.dk,-2.85,-2.55,2.0,3.4,-.6,-.56);box(screen,M.dk,-2.85,-2.55,2.0,3.4,.56,.6);box(screen,std({color:'#3b4148',roughness:.6,transparent:true,opacity:.85}),-2.72,-2.68,2.05,3.38,-.56,.56);
export const lintPad=box(screen,std({color:'#d6cfc4',roughness:1,bumpMap:wear,bumpScale:.6,transparent:true}),-2.74,-2.66,2.15,3.3,-.5,.5);
box(dryer,M.dk,-2.88,-2.52,3.14,3.16,-.62,.62); // slot
// ---- FOIL hose geometry (ribbed, crushable). pts in xy plane
export function foilGeo(pts,R,crush=null,ribs=11){const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],0)),false,'centripetal');const L=c.getLength(),N=Math.max(40,Math.round(L*60)),A=28,pos=[],idx=[];
 for(let i=0;i<=N;i++){const u=i/N,p=c.getPointAt(u),t=c.getTangentAt(u),n=new THREE.Vector3(-t.y,t.x,0);const s=u*L,rib=1+.075*Math.cos(s*ribs*Math.PI*2);let cf=1;if(crush){const d=(s-crush[0])/crush[1];cf=1-crush[2]*Math.exp(-d*d)}
  for(let j=0;j<=A;j++){const a=Math.PI/2+j/A*Math.PI;const rr=R*rib;pos.push(p.x+n.x*Math.cos(a)*rr*cf,p.y+n.y*Math.cos(a)*rr*cf,Math.sin(a)*rr*(1+(1-cf)*.5))}}
 for(let i=0;i<N;i++)for(let j=0;j<A;j++){const a=i*(A+1)+j,b=a+A+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();g.userData={curve:c,L};return g}
export const foil=new THREE.Mesh(foilGeo([[-.6,.6],[0,.6],[.4,.32],[.7,.55],[1.0,1.15],[1.4,1.2],[1.8,1.2]],.17,[1.0,.22,.45]),M.foil);foil.castShadow=true;S.add(foil);
// ---- METAL runs (cylinders + torus elbows) at z=0
export const Q={
 conn:[[-.6,.6],[0.05,.6]],
 long:[[[0.05,.6],[1.03,.6]],[1.03,.9,.3,270,360],[[1.33,.9],[1.33,6.6]],[1.63,6.6,.3,180,90],[[1.63,6.9],[2.0,6.9]]],
 short:[[[0.05,.6],[2.0,.6]]]};
export const longRun=new THREE.Group(),shortRun=new THREE.Group();S.add(longRun,shortRun);
pipe(longRun,Q.long,.17,M.galv,M.galv);pipe(shortRun,Q.short,.17,M.galv,M.galv);
export const conn=new THREE.Mesh(foilGeo([[-.62,.6],[-.3,.6],[.08,.6]],.175,null,14),M.foil);S.add(conn);
const collar=(g,x,y,rot=0,R=.19,w=.14,m=M.galv)=>{const o=add(g,new THREE.CylinderGeometry(R,R,w,28,1,true),m,x,y,0);o.rotation.z=rot;return o};
// joints: crimped collars
collar(longRun,.55,.6,Math.PI/2);collar(longRun,1.33,3.6,0);collar(shortRun,.9,.6,Math.PI/2);
export const clampA=collar(S,.05,.6,Math.PI/2,.2,.07,std({color:'#8f969c',metalness:1,roughness:.25}));
// screws at the long-run joint x=.55 (tips poke INTO the duct)
export const screws=new THREE.Group();S.add(screws);
for(const[y,s]of[[.6+.17,-1],[.6-.17,1]]){const g=new THREE.Group();screws.add(g);g.position.set(.55,y,-.02);g.userData.s=s;const sh=add(g,new THREE.CylinderGeometry(.012,.012,.2,8),M.screw,0,0,0);const hd=add(g,new THREE.CylinderGeometry(.04,.04,.025,12),M.screw,0,-s*.11,0);const tip=add(g,new THREE.ConeGeometry(.013,.04,8),M.screw,0,s*.12,0);if(s<0)tip.rotation.x=Math.PI}
export const tapes=[collar(S,.55,.6,Math.PI/2,.2,.3,M.tape),collar(S,1.33,3.6,0,.195,.24,M.tape),collar(S,.9,.6,Math.PI/2,.195,.24,M.tape)];
// ---- exterior hood with flap (group y moves to the active exit)
export const hood=new THREE.Group();S.add(hood);
box(hood,M.wht,1.68,2.06,-.34,.34,-.34,ZB+.02);box(hood,M.wht,1.68,1.7,-.4,.4,-.4,ZB+.02);
export const flap=new THREE.Group();hood.add(flap);flap.position.set(2.06,.3,0);{const pin=add(hood,new THREE.CylinderGeometry(.03,.03,.66,12),M.iron,2.075,.3,-.0);pin.rotation.x=Math.PI/2}box(flap,std({color:'#e9e9e4',roughness:.4}),0,.03,-.62,0,-.3,.3);
// ---- lint sprites
const puffT=cv(128,128,(g,w,h)=>{for(let k=0;k<26;k++){const x=30+rnd()*68,y=30+rnd()*68,R=10+rnd()*22,q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,h)}});puffT.colorSpace=THREE.SRGBColorSpace;
export function puffs(n,col,add_=false){return[...Array(n)].map(()=>{const m=new THREE.SpriteMaterial({map:puffT,color:col,transparent:true,depthWrite:false,opacity:0,blending:add_?THREE.AdditiveBlending:THREE.NormalBlending});const s=new THREE.Sprite(m);S.add(s);s.userData={p:rnd(),q:rnd(),w:rnd(),sz:.7+rnd()*.6};return s})}
// lint clumps: solid little fuzz balls (mesh) so they read as stuff, not smoke
const fuzzM=std({color:'#bdb6ad',roughness:1,bumpMap:wear,bumpScale:1.2});
export const fuzz=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,2),fuzzM,260);fuzz.frustumCulled=false;fuzz.castShadow=true;S.add(fuzz);
export const heat=new THREE.PointLight('#ff7a2a',0,1.6);heat.position.set(.4,.4,.15);S.add(heat);
export function draw(){r.render(S,cam)}
