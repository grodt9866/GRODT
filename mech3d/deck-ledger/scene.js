import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
export const W=1080,H=1920;export {THREE};
export const r=new THREE.WebGLRenderer({antialias:!window.NOAA,preserveDrawingBuffer:true});r.setSize(720,1280);r.setPixelRatio(1);r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
export const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(36,W/H,.05,200);
const pm=new THREE.PMREMGenerator(r);S.environment=pm.fromScene(new RoomEnvironment(),.03).texture;S.environmentIntensity=.55;
const key=new THREE.DirectionalLight('#ffe2bd',3.0);key.position.set(9,14,12);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:1,far:50});key.shadow.bias=-.0005;key.shadow.normalBias=.02;S.add(key);key.target.position.set(2,0,0);S.add(key.target);
const rim=new THREE.DirectionalLight('#7fb2ff',1.3);rim.position.set(-6,5,-8);S.add(rim);
const fill=new THREE.DirectionalLight('#ffffff',.5);fill.position.set(-3,2,12);S.add(fill);
let sd=7;export const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;export const D=Math.PI/180;
function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const wear=cv(512,512,(g,w,h)=>{g.fillStyle='#8a8a8a';g.fillRect(0,0,w,h);for(let i=0;i<160;i++){const x=rnd()*w,y=rnd()*h,R=10+rnd()*60,v=90+rnd()*110|0,q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,`rgba(${v},${v},${v},.28)`);q.addColorStop(1,`rgba(${v},${v},${v},0)`);g.fillStyle=q;g.fillRect(x-R,y-R,2*R,2*R)}});
// wood grain along u (x of texture)
const grainT=(base,dk,lt)=>{const t=cv(1024,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<70;i++){const y=rnd()*h,a=2+rnd()*8,p=rnd()*6,v=rnd();g.strokeStyle=v>.5?`rgba(${dk},${.12+rnd()*.3})`:`rgba(${lt},${.1+rnd()*.25})`;g.lineWidth=.8+rnd()*3;g.beginPath();for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x/170+p)*a);g.stroke()}for(let i=0;i<5;i++){const x=rnd()*w,y=rnd()*h;g.fillStyle=`rgba(${dk},.35)`;g.beginPath();g.ellipse(x,y,14,6,0,0,7);g.fill()}});t.colorSpace=THREE.SRGBColorSpace;return t};
const pine=grainT('#d8b07a','120,72,30','245,215,165'),cedar=grainT('#7d6a55','50,38,26','170,150,125'),osbT=cv(512,512,(g,w,h)=>{g.fillStyle='#c9a46a';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){const v=rnd();g.fillStyle=v>.5?`rgba(130,85,40,${.2+rnd()*.3})`:`rgba(235,200,140,${.2+rnd()*.3})`;g.save();g.translate(rnd()*w,rnd()*h);g.rotate(rnd()*6);g.fillRect(-18,-5,36,10);g.restore()}});osbT.colorSpace=THREE.SRGBColorSpace;
const conc=cv(512,512,(g,w,h)=>{g.fillStyle='#9a9892';g.fillRect(0,0,w,h);for(let i=0;i<3000;i++){const v=110+rnd()*80|0;g.fillStyle=`rgba(${v},${v},${v-4},.35)`;g.fillRect(rnd()*w,rnd()*h,2,2)}});conc.colorSpace=THREE.SRGBColorSpace;
const wrapT=cv(512,256,(g,w,h)=>{g.fillStyle='#eef1f3';g.fillRect(0,0,w,h);g.fillStyle='rgba(60,110,170,.55)';g.font='bold 34px sans-serif';for(let y=50;y<h;y+=110)for(let x=-((y/110|0)%2)*120;x<w;x+=260)g.fillText('HOUSE WRAP',x,y)});wrapT.colorSpace=THREE.SRGBColorSpace;
const std=(o)=>new THREE.MeshStandardMaterial(o);
export const M={
 pine:std({map:pine,roughness:.75,bumpMap:pine,bumpScale:.4}),
 ptw:std({map:grainT('#9a8a5c','70,60,30','170,160,110'),roughness:.8}), // pressure-treated (greenish)
 deck:std({map:(cedar.rotation=Math.PI/2,cedar.repeat.set(1,2.5),cedar),roughness:.6,bumpMap:cedar,bumpScale:.5}),
 osb:std({map:osbT,roughness:.85}),
 wrap:std({map:wrapT,roughness:.6}),
 side:std({color:'#8fa9b8',roughness:.55,bumpMap:wear,bumpScale:.3}),
 conc:std({map:conc,roughness:.95,bumpMap:conc,bumpScale:.6}),
 floor:std({color:'#5d5a55',roughness:.9,map:conc}),
 steel:std({color:'#c3c9cf',metalness:1,roughness:.38,roughnessMap:wear}),
 galv:std({color:'#b8bfc4',metalness:.9,roughness:.45,roughnessMap:wear,bumpMap:wear,bumpScale:.2}),
 alu:std({color:'#d6dadd',metalness:.85,roughness:.3}),
 cut:std({color:'#f07a1f',roughness:.55}),
 wire:std({color:'#f0d24a',roughness:.5}),copper:std({color:'#c87a45',metalness:1,roughness:.3})};
M.rim=M.pine.clone();M.sheath=M.osb.clone();M.cutR=M.cut.clone();M.cutS=M.cut.clone(); // these rot
export const add=(p,g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
export const box=(p,m,x0,x1,y0,y1,z0,z1)=>add(p,new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
const ZF=3.0;// front cut plane of the house block
const cbox=(p,m,x0,x1,y0,y1,z0,z1)=>{const o=box(p,m,x0,x1,y0,y1,z0,z1);if(z1>=ZF-.001)box(p,m==M.rim?M.cutR:m==M.sheath?M.cutS:M.cut,x0+.002,x1-.002,y0+.002,y1-.002,z1-.002,z1+.006).castShadow=false;return o};
// ---- studio floor + backdrop
{const f=add(S,new THREE.PlaneGeometry(80,80),M.floor,0,-3,0);f.rotation.x=-Math.PI/2;f.castShadow=false;M.floor.map.repeat.set(20,20)}
{const t=cv(1080,1920,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#2a3440');q.addColorStop(.45,'#6a7480');q.addColorStop(.62,'#4a4640');q.addColorStop(1,'#1a1816');g.fillStyle=q;g.fillRect(0,0,w,h)});t.colorSpace=THREE.SRGBColorSpace;S.background=t;S.backgroundIntensity=.8}
// ---- HOUSE block (x<0 inside). z from -3 to 3, front cut at z=3
export const house=new THREE.Group();S.add(house);
cbox(house,M.conc,-.7,0,-3,0,-3,ZF);                 // foundation wall
cbox(house,M.ptw,-.48,0,0,.125,-3,ZF);                // sill plate
cbox(house,M.rim,-.125,0,.125,.895,-3,ZF);            // rim joist
for(const z of[-2.67,-1.33,0,1.33,2.6])cbox(house,M.pine,-3.2,-.125,.125,.895,z-.0625,z+.0625); // floor joists
cbox(house,M.osb,-3.2,-.125,.895,.97,-3,ZF);          // subfloor
cbox(house,M.pine,-.29,0,.97,1.095,-3,ZF);            // bottom plate
for(const z of[-2.67,-1.33,0,1.33,2.6])cbox(house,M.pine,-.29,0,1.095,4.6,z-.0625,z+.0625); // studs
cbox(house,M.sheath,0,.04,0,4.6,-3,ZF);               // sheathing over rim + studs
export const wrapLo=cbox(house,M.wrap,.04,.048,0,.87,-3,ZF),wrapHi=cbox(house,M.wrap,.048,.056,.87,4.6,-3,ZF);
// interior hidden stuff for the safety beat: cable stapled to the sill, water pipe in the joist bay
export const cable=add(house,new THREE.CylinderGeometry(.03,.03,6,12),M.wire,-.36,.155,0);cable.rotation.x=Math.PI/2;cable.scale.y=.99;
export const pipe=add(house,new THREE.CylinderGeometry(.045,.045,6,16),M.copper,-.6,.7,0);pipe.rotation.x=Math.PI/2;
// lap siding: rows of boards, the zone around the ledger can slide off
export const sideCut=new THREE.Group(),sideKeep=new THREE.Group();house.add(sideCut,sideKeep);
for(let k=0;k<9;k++){const y0=-.25+k*.55,grp=(y0<1.05&&y0>-.5)?sideCut:sideKeep;const o=cbox(grp,M.side,.056,.15,y0,y0+.6,-3,ZF);o.rotation.z=-2.2*D;o.position.x+=.0}
// ---- DECK (moves as a group for the sag). lx = ledger back face
export const deck=new THREE.Group();S.add(deck);
export const ledger=new THREE.Group();deck.add(ledger);box(ledger,M.ptw,0,.125,0,.77,-2.95,2.95);// local: back face at x=0, bottom at y=0
export const nails=[];for(let i=0;i<8;i++){const g=new THREE.Group();ledger.add(g);g.position.set(.125,i%2?.22:.55,-2.6+i*.74);const s=add(g,new THREE.CylinderGeometry(.02,.02,.42,8),M.steel,-.21,0,0);s.rotation.z=Math.PI/2;const h=add(g,new THREE.CylinderGeometry(.045,.045,.014,16),M.steel,.007,0,0);h.rotation.z=Math.PI/2;nails.push(g)}
export const bolts=[];for(let i=0;i<8;i++){const g=new THREE.Group();ledger.add(g);g.position.set(.125,i%2?.2:.57,-2.55+i*.73);const s=add(g,new THREE.CylinderGeometry(.03,.03,.36,12),M.galv,-.18,0,0);s.rotation.z=Math.PI/2;const w=add(g,new THREE.CylinderGeometry(.07,.07,.012,20),M.galv,.006,0,0);w.rotation.z=Math.PI/2;const n=add(g,new THREE.CylinderGeometry(.06,.06,.05,6),M.galv,.035,0,0);n.rotation.z=Math.PI/2;
 const back=new THREE.Group();g.add(back);const w2=add(back,new THREE.CylinderGeometry(.07,.07,.012,20),M.galv,-.312,0,0);w2.rotation.z=Math.PI/2;const n2=add(back,new THREE.CylinderGeometry(.06,.06,.05,6),M.galv,-.34,0,0);n2.rotation.z=Math.PI/2;g.userData.back=back;bolts.push(g)}
export const JZ=[-2.6,-1.3,0,1.3,2.6];
export const joists=JZ.map(z=>{const g=new THREE.Group();deck.add(g);box(g,M.ptw,0,6.42,0,.6,z-.0625,z+.0625);
 for(const s of[-1,1]){const n=add(g,new THREE.CylinderGeometry(.01,.01,.3,6),M.steel,.12,.42,z+s*.04);n.rotation.set(s*.5,0,-1.05);}return g});
export const HM=std({color:'#c4cacf',metalness:.75,roughness:.32});export const hangers=JZ.map(z=>{const g=new THREE.Group();deck.add(g);const t=.012;box(g,HM,0,.5,-.02,0,z-.075,z+.075);for(const s of[-1,1]){box(g,HM,0,.5,-.02,.48,z+s*.0625+(s<0?-t:0),z+s*.0625+(s>0?t:0));box(g,HM,-.012,0,-.02,.48,s<0?z-.2:z+.0625+t,s<0?z-.0625-t:z+.2);for(const y of[.08,.24,.4]){const d=add(g,new THREE.CylinderGeometry(.018,.018,.01,10),M.steel,.006,y,z+s*.14);d.rotation.z=Math.PI/2}}return g});
export const beam=new THREE.Group();deck.add(beam);box(beam,M.ptw,6.15,6.6,-.5,.27,-3,3);for(const z of[-2.4,2.4])box(beam,M.ptw,6.23,6.52,-3,-.5,z-.145,z+.145);
export const boards=[];for(let i=0;i<14;i++){const x0=.3+i*.465;const o=box(deck,M.deck,x0,x0+.45,.87,.96,-3.05,3.05);boards.push(o);o.userData.home=o.position.clone()}
// flashing: Z shape, local origin at ledger top-back corner
export const flash=new THREE.Group();S.add(flash);{const t=.008;box(flash,M.alu,-.012,-.004,0,.45,-2.98,2.98);box(flash,M.alu,-.012,.15,0,t,-2.98,2.98);box(flash,M.alu,.142,.15,-.12,t,-2.98,2.98)}
// water drops (instanced). each drop path is a pure function of time, set from main.js
export const dropM=new THREE.MeshPhysicalMaterial({color:'#9fc6dc',roughness:.05,transparent:true,opacity:.75,clearcoat:1});
export const drops=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,8),dropM,90);drops.frustumCulled=false;S.add(drops);
export const dsd=[...Array(90)].map(()=>({z:-2.8+rnd()*5.8,p:rnd(),s:.008+rnd()*.006,y0:rnd()}));
// arrows for load (orange)
export function arrow(){const g=new THREE.Group();const m=std({color:'#ff8a2a',emissive:'#ff6a10',emissiveIntensity:.4,roughness:.4});add(g,new THREE.CylinderGeometry(.05,.05,.7,12),m,0,.45,0);add(g,new THREE.ConeGeometry(.13,.25,16),m,0,0,0).rotation.x=Math.PI;S.add(g);return g}
export function draw(){r.render(S,cam)}
