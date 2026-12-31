import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const W=1080,H=1920;export {THREE};
export const r=new THREE.WebGLRenderer({antialias:!window.FAST,preserveDrawingBuffer:true});r.setSize(W,H);r.setPixelRatio(1);r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.08;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;
export const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,W/H,.03,400);
const pm=new THREE.PMREMGenerator(r);S.environment=pm.fromScene(new RoomEnvironment(),.03).texture;S.environmentIntensity=.6;
const key=new THREE.DirectionalLight('#ffe2bd',3.1);key.position.set(-30,70,60);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:20,far:180});key.shadow.bias=-.0006;key.shadow.normalBias=.02;key.shadow.radius=4;S.add(key);
const rim=new THREE.DirectionalLight('#7fb2ff',1.7);rim.position.set(60,25,-20);S.add(rim);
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
{const t=cv(1080,1920,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#20262e');q.addColorStop(.4,'#4a5560');q.addColorStop(.6,'#272d35');q.addColorStop(1,'#0c0e11');g.fillStyle=q;g.fillRect(0,0,w,h);g.filter='blur(18px)';g.fillStyle='#9fc4e8';g.fillRect(640,360,330,430);g.fillStyle='#2a3440';g.fillRect(795,350,20,450);g.fillRect(630,565,350,20);g.fillStyle='#1a1f26';g.fillRect(0,820,w,40);g.fillRect(0,560,520,26);for(let i=0;i<9;i++){g.fillStyle=['#c2571d','#3d5d73','#c79a3a','#6b2d1c'][i%4];g.fillRect(20+i*56,470+(i%3)*14,40,90)}g.strokeStyle='#1d1510';for(let i=0;i<6;i++){g.lineWidth=16;g.beginPath();g.moveTo(70+i*80,230);g.lineTo(70+i*80,390);g.stroke()}g.filter='none'});t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.repeat.set(.9,.9);window.bgt=t;S.background=t;S.backgroundIntensity=.75}
const cl01=x=>Math.max(0,Math.min(.1,x));export function draw(){const d=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);bgt.offset.set(cl01(.05+d.x*.12),cl01(.05+d.y*.1));r.render(S,cam)}
