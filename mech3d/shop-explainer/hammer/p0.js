import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';const toCN=(g,a=.5)=>toCreasedNormals(g,a);

import {r,S,cam,THREE,W,H,D,M,add,ext,box,cyl,steel,cv,wear,draw} from "./base.js";
// SHOP EXPLAINER: SEESE nail puller hammer. 53.3 photo px = 1 unit, about 1.64 units = 1 inch. Traced from the seller's photo.
const DUR=46,B=10.5,C0=22.5,D0=34.8,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lp=(a,b,u)=>a+(b-a)*u,out=x=>1-Math.pow(1-cl(x),3),ramp=(t,a,b)=>ss((t-a)/(b-a)),PI=Math.PI,V=(x,y,z)=>new THREE.Vector3(x,y,z);
const V3=a=>new THREE.Vector3(...a);const std=o=>new THREE.MeshStandardMaterial(o),phy=o=>new THREE.MeshPhysicalMaterial(o);let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
let NL=0;const tex=(u,rep)=>{NL++;const t=new THREE.TextureLoader().load(u,()=>{NL--});t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=16;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
const grain=(c0,a,b2,seed)=>{sd=seed;const t=cv(1024,512,(g,w,h)=>{g.fillStyle=c0;g.fillRect(0,0,w,h);for(let i=0;i<190;i++){const y=rnd()*h,p=rnd()*6,q=3+rnd()*9,v=rnd();g.strokeStyle=(v>.5?a:b2)+(.1+rnd()*.28)+')';g.lineWidth=.8+rnd()*3;g.beginPath();for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x/170+p)*q);g.stroke()}});t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t};
const bx=(p,m,x0,x1,y0,y1,z0,z1,us=1)=>{const o=box(p,m,x0,x1,y0,y1,z0,z1),g=o.geometry,P=g.attributes.position,N=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<P.count;i++){const X=P.getX(i)+x0,Y=P.getY(i)+y0,Z=P.getZ(i)+z0;if(Math.abs(N.getY(i))>.5)u.setXY(i,X*us,Z*us);else if(Math.abs(N.getZ(i))>.5)u.setXY(i,X*us,Y*us);else u.setXY(i,Z*us,Y*us)}return o};
