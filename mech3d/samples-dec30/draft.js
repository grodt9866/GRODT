import './df.js';
import {r,S,cam,THREE,W,H,D,M,box,add,std,cv,rnd,key,puffs} from './base.js';
import {cl,ss,lp,out,tx,stat,chip,tag,shoot,run,g} from './over.js';
const DUR=19.6,B=new THREE.Group();S.add(B);
key.position.set(-7,9,11);key.intensity=2.1;key.target.position.set(0,0,0);Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-7});key.shadow.camera.updateProjectionMatrix();S.environmentIntensity=.32;
const lamp=new THREE.PointLight('#ffc98a',16,12);lamp.position.set(-3.4,1.2,2.6);S.add(lamp);
const wall=std({color:'#4f6a70',roughness:.92}),white=std({color:'#ece8df',roughness:.45}),vinyl=std({color:'#f4f4f1',roughness:.3}),dark=std({color:'#0c0f13',roughness:1});
// opening half sizes: window unit WX,WY ; rough opening +GAP
const WX=1.5,WY=1.95,G=.075,OX=WX+G,OY=WY+G;
for(const[a,b,c,d]of[[-7,-OX,-5,6],[OX,7,-5,6],[-OX,OX,OY,6],[-OX,OX,-5,-OY]])box(B,wall,a,b,c,d,-.05,0);
for(const[a,b]of[[-OX-.13,-OX],[OX,OX+.13],[OX+.13,OX+.26],[-OX-.26,-OX-.13]])box(B,M.pine,a,b,-5,6,-.5,-.05);
box(B,M.pine,-OX,OX,-OY-.14,-OY,-.5,-.05);box(B,M.pine,-OX,OX,OY,OY+.5,-.5,-.05);
// cut edges of the drywall round the opening
for(const s of[-1,1]){box(B,white,s*OX-.004,s*OX+.004,-OY,OY,-.05,.001);box(B,white,-OX,OX,s*OY-.004,s*OY+.004,-.05,.001)}
// window unit: frame + two sashes + lock
const fr=(m,x0,x1,y0,y1,t,z0,z1)=>{box(B,m,x0,x0+t,y0,y1,z0,z1);box(B,m,x1-t,x1,y0,y1,z0,z1);box(B,m,x0+t,x1-t,y1-t,y1,z0,z1);box(B,m,x0+t,x1-t,y0,y0+t,z0,z1)};
fr(vinyl,-WX,WX,-WY,WY,.12,-.42,-.01);fr(vinyl,-WX+.12,WX-.12,-.04,WY-.12,.13,-.34,-.22);fr(vinyl,-WX+.12,WX-.12,-WY+.12,.12,.15,-.21,-.08);
const gl=new THREE.MeshPhysicalMaterial({color:'#bcd6ea',roughness:.03,transparent:true,opacity:.16,clearcoat:1,envMapIntensity:1.4});for(const[a,b,z]of[[.08,WY-.24,-.28],[-WY+.26,-.02,-.15]]){const o=box(B,gl,-WX+.24,WX-.24,a,b,z-.01,z+.01);o.castShadow=false}
box(B,M.ss,-.16,.16,.12,.17,-.2,-.09);{const l=box(B,M.ss,-.05,.2,.17,.2,-.17,-.11);l.rotation.y=.2}
// shims
for(const[x,y]of[[1,1.25],[1,-1.05],[-1,1.25],[-1,-1.05]])box(B,M.oak,Math.min(x*WX,x*OX),Math.max(x*WX,x*OX),y,y+.16,-.4,-.03);
// outside: winter dusk
{const T=cv(1024,1024,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#1c3050');q.addColorStop(.6,'#5f7fa6');q.addColorStop(1,'#a9bdd2');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<26;i++){const x=rnd()*w,b=h*.72+rnd()*60,s=60+rnd()*110;g.fillStyle=`rgba(24,40,56,${.55+rnd()*.35})`;for(let k=0;k<4;k++){g.beginPath();g.moveTo(x,b-s*2+k*s*.35);g.lineTo(x-s*(.25+k*.13),b-s*1.2+k*s*.45);g.lineTo(x+s*(.25+k*.13),b-s*1.2+k*s*.45);g.fill()}}g.fillStyle='#d5e0ec';g.fillRect(0,h*.76,w,h)});T.colorSpace=THREE.SRGBColorSpace;const o=add(B,new THREE.PlaneGeometry(17,17),new THREE.MeshBasicMaterial({map:T}),0,1,-8);o.castShadow=o.receiveShadow=false}
const snow=puffs(90,'#ffffff');
// casing: right piece comes off
const CW=.42,wood=M.oak.clone();wood.color.set('#6b4632');const casing=(x0,x1,y0,y1,p=B)=>{box(p,wood,x0,x1,y0,y1,.002,.07);};
casing(-WX-CW+.04,-WX+.04,-WY-CW+.04,WY+CW-.04);casing(-WX+.04,WX-.04,WY-.04,WY+CW-.04);casing(-WX+.04,WX-.04,-WY-CW+.04,-WY+.04);
const trim=new THREE.Group();B.add(trim);casing(WX-.04,WX+CW-.04,-WY-CW+.04,WY+CW-.04,trim);box(trim,wood,WX+.27,WX+CW-.04,-WY-CW+.04,WY+CW-.04,.07,.1);
box(B,wood,-WX-CW+.04,-WX-CW+.15,-WY-CW+.04,WY+CW-.04,.07,.1);
// cold glow in the gap + foam
box(B,dark,WX,OX,-OY,OY,-.5,-.46).castShadow=false;box(B,dark,WX-.001,WX+.003,-OY,OY,-.46,-.012).castShadow=false;box(B,dark,OX-.003,OX+.002,-OY,OY,-.46,-.06).castShadow=false;
const foamM=std({color:'#f0d9a0',roughness:.85});const blobs=[];for(let i=0;i<330;i++){const y=lp(-OY+.03,OY-.03,i/329);const o=add(B,new THREE.SphereGeometry(1,12,10),foamM,(WX+OX)/2+(rnd()-.5)*.012,y,-.03+(rnd()-.5)*.012);o.userData={s:.042+rnd()*.012,y};blobs.push(o)}
const noz=new THREE.Group();B.add(noz);{const v=new THREE.Vector3(1.5,-.9,3.2),L=v.length();const t=add(noz,new THREE.CylinderGeometry(.045,.018,L,18),std({color:'#e8762a',roughness:.4}),v.x/2,v.y/2,v.z/2);t.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize())}
// table + two incense holders
box(B,M.oak,-2.3,2.5,-2.86,-2.74,.08,1.0);for(const x of[-2.2,2.28])box(B,M.oak,x,x+.12,-5,-2.86,.8,.92);
const SX=[.3,1.68],SZ=.34,brass=std({color:'#c79a4a',metalness:1,roughness:.3}),ember=new THREE.MeshBasicMaterial({color:'#ff6a20'});
const inc=new THREE.Group();B.add(inc);for(const x of SX){add(inc,new THREE.CylinderGeometry(.16,.2,.09,28),brass,x,-2.69,SZ);const s=add(inc,new THREE.CylinderGeometry(.014,.014,1.0,8),std({color:'#6b4a2c',roughness:.9}),x,-2.2,SZ);const e=add(inc,new THREE.SphereGeometry(.022,10,8),ember,x,-1.69,SZ)}
const NS=150,sm=[puffs(NS,'#eef2f6'),puffs(NS,'#eef2f6')],cold=puffs(110,'#7cc4ff');
const F=x=>x-Math.floor(x);
const TR=6.0,FO=11.0,FE=14.0; // trim off, foam start, foam done
const wind=t=>t<FO?1:0,LIT=t=>t<TR-.1||t>=15.4;
function smoke(arr,x0,t,w){arr.forEach((s,i)=>{const u=s.userData,L=2.6,k=F(t/L+i/NS),a=k*L;const rise=1.15*a*(1-.0*w),wob=.05*Math.sin(a*4-t*3.2+x0)*a;
 const p=w*Math.max(0,a-.12);x0;const gust=1+.10*Math.sin(t*4.1-a*1.5)+.03*Math.sin(t*9);
 s.position.set(x0+wob+(u.q-.5)*.07*a+p*p*.0+w*gust*.8*Math.pow(Math.max(0,a-.1),1.15),-1.67+rise*(1-.55*w)+w*.09*Math.sin(t*5-a*3)*a,SZ+(u.w-.5)*.07*a+w*.55*a);
 const z=.05+.13*a+w*.05*a;s.scale.set(z,z*(1.3),1);s.material.opacity=(.55+.1*w)*cl(k/.03)*Math.pow(1-k,1.2)})}
function state(t){
 inc.visible=LIT(t);sm.flat().forEach(s=>s.visible=LIT(t));smoke(sm[0],SX[0],t,0);smoke(sm[1],SX[1],t,wind(t));
 snow.forEach(s=>{const u=s.userData,k=F(t*.09*(1+u.sz*.4)+u.p);s.position.set((u.q-.5)*8+.4*Math.sin(t+u.p*9),4.5-k*8,-2-u.w*4);s.scale.setScalar(.06+.05*u.sz);s.material.opacity=.8});
 const a=ss((t-TR)/1.3),b=ss((t-14.2)/.95),k=a*(1-b);trim.position.set(3.4*ss((k-.18)/.82),0,.3*ss(k/.3));trim.rotation.z=0;trim.visible=!(k>=.999);
 trim.traverse(o=>{if(o.isMesh){if(!o.userData.c){o.material=o.material.clone();o.userData.c=1}o.material.transparent=false}});
 const fy=lp(-OY,OY+.2,cl((t-FO)/(FE-FO)));blobs.forEach(o=>{const s=o.userData.s*out((fy-o.userData.y)/.35);o.visible=s>.002;o.scale.set(s,s*1.05,s*.8)});
 noz.visible=t>FO-.35&&t<FE+.05;noz.position.set((WX+OX)/2,Math.min(OY-.05,fy),-.0+.5*(1-out((t-FO+.35)/.3)));
 cold.forEach((s,i)=>{const u=s.userData,k=F(t*.75+u.p),y=lp(-1.9,1.9,u.q);s.position.set((WX+OX)/2+(u.w-.5)*.08+k*.95,y+.05*Math.sin(t*5+u.p*20+k*5)*k,-.1+k*.7);const z=.25+.75*k;s.scale.set(z,.028+.03*k,1);s.material.opacity=(t>TR+.5?1:0)*(y>fy+.05||t<FO?1:0)*(t<FE?1:0)*.75*Math.sin(Math.PI*k)});
 shoot(C,t)}
const C=[
 [0,2.6,[[1.6,-.5,8.4],[1.33,-.95,0]],[[1.6,-.6,7.8],[1.36,-1.0,0]],''],
 [2.6,4.3,[[.5,-.8,3.8],[.3,-.95,0]],[[.45,-.85,3.2],[.3,-.95,0]],''],
 [4.3,TR-.1,[[2.4,-.9,4.6],[2.05,-1.15,0]],[[2.3,-.95,4.0],[2.0,-1.15,0]],''],
 [TR-.1,8.3,[[2.5,-.1,4.4],[1.6,-.3,0]],[[1.95,.0,2.0],[1.58,-.1,0]],'s'],
 [8.3,FO-.2,[[1.8,1.2,1.5],[1.54,1.15,-.1]],[[1.72,1.25,1.1],[1.54,1.22,-.1]],''],
 [FO-.2,FE+.1,[[2.3,-1.2,3.4],[1.7,-1.1,.1]],[[2.2,1.2,3.4],[1.65,1.0,.1]],''],
 [FE+.1,15.4,[[2.2,-.2,4.6],[1.65,-.3,0]],[[2.1,-.25,4.2],[1.65,-.3,0]],''],[15.4,DUR+.1,[[1.8,-.7,5.4],[1.5,-1.0,0]],[[1.6,-.5,8.4],[1.33,-.95,0]],'s']];
function over(t){
 if(t<2.55){const a=t<2.4?1:cl((2.55-t)/.15);g.globalAlpha=a;tx('THIS WINDOW',W/2,320,112,'#fff','center',1,900);tx('IS SHUT.',W/2,440,112,'#fff','center',1,900);if(t>.9){g.globalAlpha=a*out((t-.9)/.2);tx('WATCH THE SMOKE.',W/2,560,96,'#ff8a2a','center',1,900)}g.globalAlpha=1}
 chip(t,2.75,4.25,'BY THE GLASS: STRAIGHT UP',330,'#9ff0a0');
 chip(t,4.4,TR-.1,'BY THE TRIM: IT TAKES OFF',330);
 tag(t,7.2,8.25,'OPEN GAP',[(WX+OX)/2,.1,0],-160,-330,'#8fd0ff');
 tag(t,8.6,FO-.3,'SHIM',[(WX+OX)/2,1.33,-.03],-230,-260);
 chip(t,FE+.2,15.35,'LET IT CURE, THEN TRIM',330);chip(t,FO+.1,FE,'FLAMES OUT FIRST',450,'#ff6a5a');chip(t,FO+.1,FE,'WINDOW + DOOR FOAM',330);
 stat(t,17.4,DUR+.2,'GAP SEALED','STRAIGHT UP',320,120,'#9ff0a0');}
run(DUR,state,over);
