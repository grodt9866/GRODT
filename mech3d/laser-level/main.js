import {r,S,cam,THREE,W,H,D,M,add,box,cyl,steel,cv,wear,draw} from './base.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const DUR=54.1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lp=(a,b,u)=>a+(b-a)*u,out=x=>1-Math.pow(1-cl(x),3);
// voice line starts (place.json)
const L=[0,2.382,7.131,10.425,15.262,19.896,23.011,29.33,34.346,40.873,45.574,51.163];
const BUMPS=[29.5,35.95];
// ---------------- materials
let sd=9;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const grain=cv(1024,256,(g,w,h)=>{g.fillStyle='#b98a52';g.fillRect(0,0,w,h);for(let i=0;i<70;i++){const y=rnd()*h,a=2+rnd()*6,p=rnd()*6;g.strokeStyle=rnd()>.5?`rgba(110,64,26,${.15+rnd()*.3})`:`rgba(235,200,145,${.1+rnd()*.25})`;g.lineWidth=.8+rnd()*3;g.beginPath();for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x/150+p)*a);g.stroke()}});grain.colorSpace=THREE.SRGBColorSpace;
const ply=cv(1024,1024,(g,w,h)=>{g.fillStyle='#8a8276';g.fillRect(0,0,w,h);for(let i=0;i<4000;i++){const v=110+rnd()*60|0;g.fillStyle=`rgba(${v},${v-4},${v-10},.25)`;g.fillRect(rnd()*w,rnd()*h,2+rnd()*3,2+rnd()*3)}});ply.colorSpace=THREE.SRGBColorSpace;ply.repeat.set(4,4);
M.wallP=new THREE.MeshStandardMaterial({color:'#8a8378',roughness:.92,bumpMap:wear,bumpScale:.35});
M.floor=new THREE.MeshStandardMaterial({map:ply,roughness:.85,bumpMap:wear,bumpScale:.6});
M.wood=new THREE.MeshStandardMaterial({map:grain,roughness:.6});
M.orange=new THREE.MeshPhysicalMaterial({color:'#e2570f',roughness:.45,clearcoat:.4,clearcoatRoughness:.35,roughnessMap:wear,bumpMap:wear,bumpScale:.3});
M.rubber=new THREE.MeshStandardMaterial({color:'#24272c',roughness:.75,bumpMap:wear,bumpScale:.6});
M.glass=new THREE.MeshPhysicalMaterial({color:'#1b2a22',roughness:.08,metalness:.2,clearcoat:1});
M.copper=steel('#f5a265',.16,{bumpScale:.2});M.poleN=new THREE.MeshStandardMaterial({color:'#c62a1e',roughness:.45});M.poleS=new THREE.MeshStandardMaterial({color:'#2456b8',roughness:.45});M.brass=steel('#d4a24a',.34);M.chrome=steel('#cfd4d8',.25);M.nick=steel('#bfc5ca',.3);M.alu=steel('#9aa1a8',.5);M.frame=steel('#4a5058',.6);M.leg=steel('#2e3238',.5);
M.lens=new THREE.MeshStandardMaterial({color:'#103018',emissive:'#33ff66',emissiveIntensity:0,roughness:.2});
M.led=new THREE.MeshStandardMaterial({color:'#142016',emissive:'#30ff60',emissiveIntensity:0});
const GL=new THREE.Color('#3dff6a');
// ---------------- room
const WZ=-7;
box(S,M.wallP,-12,12,0,12,WZ-.3,WZ);box(S,M.floor,-12,12,-.2,0,-8,14);
box(S,M.wood,-12,12,0,.35,WZ,WZ+.06);box(S,M.wallP,-9.3,-9,0,12,WZ,14);box(S,M.wallP,9,9.3,0,12,WZ,14);box(S,M.wallP,-9.3,9.3,0,12,14,14.3);// baseboard
// shelves drift by eye: [x0,x1,bottom y at x0,tilt deg]
const SH=[[1.3,2.7,4.52,0],[3.0,4.4,4.6,.9],[4.7,6.1,4.73,1.8]];
for(const[x0,x1,y,a]of SH){const g=new THREE.Group();g.position.set(x0,y,WZ);g.rotation.z=a*D;S.add(g);box(g,M.wood,0,x1-x0,0,.09,0,.75);
 for(const bx of[.22,x1-x0-.22]){box(g,M.frame,bx-.03,bx+.03,-.5,0,0,.04);box(g,M.frame,bx-.03,bx+.03,-.05,0,0,.6);const s=cyl(g,M.chrome,.02,.01,bx,-.3,.045,12)}}
// ---------------- tripod
const BHC=[0,3.78,0];
{const legs=[0,120,240].map(a=>a*D+.4);for(const a of legs){const x=1.25*Math.sin(a),z=1.25*Math.cos(a),top=new THREE.Vector3(.12*Math.sin(a),3.45,.12*Math.cos(a)),bot=new THREE.Vector3(x,0,z);const len=top.distanceTo(bot);const m=add(S,new THREE.CylinderGeometry(.045,.035,len,16),M.leg,(top.x+bot.x)/2,(top.y+bot.y)/2,(top.z+bot.z)/2);m.lookAt(bot);m.rotateX(Math.PI/2);
  const f=add(S,new THREE.CylinderGeometry(.06,.07,.06,16),M.rubber,x,.03,z)}
 cyl(S,M.leg,.16,.18,0,3.5,0,24).rotation.x=0;add(S,new THREE.CylinderGeometry(.06,.06,.3,16),M.alu,0,3.62,0);add(S,new THREE.SphereGeometry(.11,24,16),M.chrome,...BHC)}
export const knob=new THREE.Group();knob.position.set(.16,3.7,0);S.add(knob);{const k=add(knob,new THREE.CylinderGeometry(.07,.07,.09,20),M.rubber,0,0,0);k.rotation.z=Math.PI/2;for(let i=0;i<8;i++){const b=add(knob,new THREE.BoxGeometry(.1,.02,.02),M.rubber,0,.07*Math.cos(i*Math.PI/4),.07*Math.sin(i*Math.PI/4));}box(knob,M.paint,.045,.055,.04,.075,-.01,.01)}
// ---------------- the laser: BH rotates (roll about z) at the ball; T = tool, base at y=0
export const BH=new THREE.Group();BH.position.set(...BHC);S.add(BH);
export const T=new THREE.Group();T.position.set(0,.17,0);BH.add(T);{const mp=add(BH,new THREE.CylinderGeometry(.1,.12,.08,28),M.leg,0,.13,0);const st=add(BH,new THREE.CylinderGeometry(.04,.04,.06,16),M.alu,0,.075,0)}
const TW=.31,TH=.8,TF=-.25,TB=.05;// half width, height, front z, cover seam z
{const t=.03;box(T,M.orange,-TW,TW,0,t,TF,TB);box(T,M.orange,-TW,TW,TH-t,TH,TF,TB);box(T,M.orange,-TW,-TW+t,0,TH,TF,TB);box(T,M.orange,TW-t,TW,0,TH,TF,TB);
 // front face with windows
 box(T,M.orange,-TW,TW,0,.43,TF-.03,TF);box(T,M.orange,-TW,TW,.55,TH,TF-.03,TF);box(T,M.orange,-TW,-.08,.43,.55,TF-.03,TF);box(T,M.orange,.08,TW,.43,.55,TF-.03,TF);
 box(T,M.glass,-.08,.08,.43,.55,TF-.02,TF-.01);
 // rubber bumpers on corners
 for(const x of[-1,1])for(const y of[0,1]){add(T,new RoundedBoxGeometry(.1,.14,.36,3,.03),M.rubber,x*(TW-.01),y?TH-.05:.05,(TF+TB)/2-.02)}
 // base plate + chassis
 box(T,M.frame,-.26,.26,t,.045,-.2,.2);box(T,M.frame,-.25,-.22,.045,.7,-.06,.06);box(T,M.frame,.22,.25,.045,.7,-.06,.06);box(T,M.frame,-.25,.25,.68,.72,-.06,.06);
 // magnet mounts + magnets
 for(const x of[-1,1]){box(T,M.frame,x*.04-(x<0?.1:0),x*.04+(x>0?.1:0),.045,.12,-.1,.1);box(T,M.nick,x>0?.045:-.135,x>0?.135:-.045,.12,.155,-.09,.09);box(T,x>0?M.poleN:M.poleS,x>0?.045:-.135,x>0?.135:-.045,.155,.16,-.09,.09)}
 // rubber stop posts
 for(const x of[-1,1]){const p=add(T,new THREE.CylinderGeometry(.015,.015,.2,12),M.rubber,x*.222,.145,0)}
 // LED + power button on top
 const led=cyl(T,M.led,.025,.02,.18,TH+.005,.0,16);led.rotation.x=0;}
// back cover (comes off)
export const cover=new THREE.Group();T.add(cover);{box(cover,M.orange,-TW,TW,0,TH,TB+.17,TB+.2);box(cover,M.orange,-TW,TW,0,.03,TB,TB+.17);box(cover,M.orange,-TW,TW,TH-.03,TH,TB,TB+.17);box(cover,M.orange,-TW,-TW+.03,0,TH,TB,TB+.17);box(cover,M.orange,TW-.03,TW,0,TH,TB,TB+.17);
 for(const x of[-1,1])for(const y of[0,1]){add(cover,new RoundedBoxGeometry(.1,.14,.24,3,.03),M.rubber,x*(TW-.01),y?TH-.05:.05,TB+.1)}
 box(cover,M.paint,-.22,.22,.5,.58,TB+.2,TB+.205);box(cover,M.rubber,-.22,.22,.36,.46,TB+.2,TB+.204);
 for(const[x,y]of[[-.22,.2],[.22,.2],[-.22,.68],[.22,.68]])cyl(cover,M.chrome,.018,.01,x,y,TB+.205,12)}
// pendulum (pivot at y=.66 in T)
const PV=.66;export const P=new THREE.Group();P.position.set(0,PV,0);T.add(P);
export const gim=new THREE.Group();gim.position.set(0,PV,0);T.add(gim);
{const ring=add(gim,new THREE.TorusGeometry(.055,.012,10,32),M.chrome,0,0,0);cyl(gim,M.chrome,.012,.14,0,0,0,10);const pin=add(gim,new THREE.CylinderGeometry(.01,.01,.5,10),M.chrome,0,0,0);pin.rotation.z=Math.PI/2;pin.scale.y=.95;
 box(P,M.brass,-.022,.022,-.13,-.01,-.02,.02);
 box(P,M.alu,-.09,.09,-.27,-.12,-.13,.08);box(P,M.brass,-.095,.095,-.135,-.12,-.135,.085);
 const l1=cyl(P,M.lens,.028,.05,0,-.165,-.15,24);const l2=cyl(P,M.lens,.022,.05,0,-.225,-.15,24);
 box(P,M.frame,-.06,.06,-.24,-.15,.08,.088);box(P,M.chip,-.03,.03,-.22,-.18,.09,.1);
 box(P,M.brass,-.02,.02,-.42,-.27,-.02,.02);
 box(P,M.copper,-.17,.17,-.45,-.42,-.12,.12);}
// lock: bar behind the magnets, arm to the pad, slider out the right side
export const LK=new THREE.Group();T.add(LK);{box(LK,M.frame,-.03,.33,-.01,.01,.13,.17);box(LK,M.frame,-.015,.015,-.01,.01,0,.15);box(LK,M.rubber,-.03,.03,.01,.03,-.04,.04);box(LK,M.rubber,.31,.34,-.035,.05,.11,.19)}
// ---------------- laser lines on the wall + fan
const lineG=new THREE.Group();S.add(lineG);
const lm=(o,c)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});
const hC=add(lineG,new THREE.PlaneGeometry(24,.016),lm(1,'#9dffb5'),0,0,0),hG=add(lineG,new THREE.PlaneGeometry(24,.09),lm(.8,'#1fff4f'),0,0,0);
const vC=add(lineG,new THREE.PlaneGeometry(.016,24),lm(1,'#9dffb5'),0,0,0),vG=add(lineG,new THREE.PlaneGeometry(.09,24),lm(.8,'#1fff4f'),0,0,0);
for(const m of[hC,hG,vC,vG]){m.castShadow=m.receiveShadow=false}
const spot=add(lineG,new THREE.CircleGeometry(.08,24),lm(.8,'#bfffcf'),0,0,.002);spot.castShadow=false;
// the beam fan (horizontal sheet from the window to the wall)
const fanGeo=new THREE.BufferGeometry();fanGeo.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(9),3));const fan=new THREE.Mesh(fanGeo,lm(.06,'#2cff5c'));fan.material.side=THREE.DoubleSide;S.add(fan);
const fanGeo2=new THREE.BufferGeometry();fanGeo2.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(9),3));const fan2=new THREE.Mesh(fanGeo2,lm(.022,'#2cff5c'));fan2.material.side=THREE.DoubleSide;S.add(fan2);
// ---------------- timelines
const seg=(t,K)=>{for(let i=K.length-1;i>=0;i--)if(t>=K[i][0])return K[i][1](t);return K[0][1](t)};
const mv=(t0,t1,a,b)=>[t0,t=>lp(a,b,ss((t-t0)/(t1-t0)))];
const TK=[[0,()=>3.5],[2.3,t=>lp(3.5,3,ss((t-2.3)/.6))],[L[3]-.05,()=>7],mv(10.7,11.7,7,3),mv(15.5,16.3,3,7.5),mv(18.9,19.7,7.5,3),mv(26.2,27.1,3,-2.5),mv(27.4,28.4,-2.5,0),mv(44.6,45.4,0,3),mv(50.6,51.0,3,3.5)];
const thc=t=>seg(t,TK);
const lockI=t=>(t>=L[3]-.05&&t<12.05)||(t>=45.85&&t<50.55)?1:0;
const slider=t=>t<45.6?0:t<45.85?ss((t-45.6)/.25):t<50.3?1:t<50.55?1-ss((t-50.3)/.25):0;
const lineOn=t=>!(t>=L[3]-.05&&t<12.05);
const coverU=t=>t<21.4?0:t<22.3?ss((t-21.4)/.9):t<50.0?1:t<50.85?1-ss((t-50.0)/.85):0;
// pendulum sim (world angle phi, deg), deterministic from t=0
const W0=2*Math.PI*2.1,ZE=.12,LP=.17,G=32.2,dt=1/600,PH=[],LOC=[];
{let ph=thc(0)*D,om=0,px0=null,pv=0;const pivX=t=>-(.17+PV)*Math.sin(thc(t)*D);let bi=0;
 for(let i=0;i<=DUR/dt+2;i++){const t=i*dt,th=thc(t)*D,x=pivX(t);const v=px0===null?0:(x-px0)/dt,a=(v-pv)/dt;px0=x;pv=v;
  if(lockI(t)){ph=th;om=0}else{if(bi<BUMPS.length&&t>=BUMPS[bi]){om+=1.2;bi++}const al=-(G/LP)*Math.sin(ph)*(W0*W0/(G/LP))-2*ZE*W0*om-(i>2?a:0)/LP*Math.cos(ph)*.2;om+=al*dt;ph+=om*dt;
   const lo=ph-th,lim=4*D;if(lo>lim){ph=th+lim;om=Math.min(om,0)}if(lo<-lim){ph=th-lim;om=Math.max(om,0)}}
  if(i%10==0){PH.push(ph/D)}}}
const phf0=0;const phf=t=>{const k=t*60,i=Math.floor(k),u=k-i;return lp(PH[Math.min(i,PH.length-1)],PH[Math.min(i+1,PH.length-1)],u)};
window.PHF=phf;
function state(t){const th=thc(t),ph=phf(t),lk=lockI(t);BH.rotation.z=th*D;knob.rotation.x=-th*D*14;
 P.rotation.z=(ph-th)*D;gim.rotation.z=(ph-th)*D*.5;
 const sl=slider(t);LK.position.y=.085+.095*Math.max(sl,0)+(lk&&t<13?.095:0);
 const cu=coverU(t);cover.position.set(0,cu*1.4,cu*.5);cover.rotation.x=-cu*.5;cover.visible=cu<.97;
 // laser emitter world pos
 T.updateMatrixWorld(true);const E=new THREE.Vector3(0,-.165,-.18);P.localToWorld(E);
 const range=Math.abs(ph-th)>3.9&&!lk;const flash=range&&(Math.floor(t*4)%2==1);const on=lineOn(t)&&!flash;
 lineG.visible=on;lineG.position.set(E.x,E.y,WZ+.003);lineG.rotation.z=ph*D;
 // fan: E to wall endpoints (clipped)
 const half=6,cz=Math.cos(ph*D),sz=Math.sin(ph*D);const f=fanGeo.attributes.position.array;f.set([E.x,E.y,E.z,E.x-half*cz,E.y-half*sz,WZ+.01,E.x+half*cz,E.y+half*sz,WZ+.01]);fanGeo.attributes.position.needsUpdate=true;fanGeo.computeBoundingSphere();
 const E2=new THREE.Vector3(0,-.225,-.18);P.localToWorld(E2);const f2=fanGeo2.attributes.position.array;f2.set([E2.x,E2.y,E2.z,E.x+sz*(E.y),E.y-cz*(E.y),WZ+.01,E.x-sz*6,E.y+cz*6,WZ+.01]);fanGeo2.attributes.position.needsUpdate=true;fanGeo2.computeBoundingSphere();
 fan.visible=fan2.visible=on&&t>=1.0;
 M.lens.emissiveIntensity=on?2.2:0;M.led.emissiveIntensity=lineOn(t)?(range?(Math.floor(t*4)%2?0:3):2.5):0;M.led.emissive.set(range?'#ff3020':'#30ff60');
 return{th,ph,lk,E,range,on}}
// ---------------- cameras [t0,t1,from,to,ease]
const f=(p,l,v=36)=>({p,l,f:v});
const C=[
 [0,2.35,f([.3,5.65,3.8],[-.1,4.0,-4],40),f([.28,5.6,3.45],[-.1,4.0,-4],40)],
 [2.35,4.55,f([-3.6,4.55,-3.4],[-1.4,4.45,-7],40),f([-.9,4.6,-3.2],[1.0,4.45,-7],40)],
 [4.55,7.1,f([.8,5.3,6.8],[.6,4.35,-5],46),f([.6,5.15,6.0],[.6,4.35,-5],46)],
 [7.1,10.4,f([3.1,5.05,-1.9],[3.5,4.7,-7],42),f([3.7,5.0,-2.2],[3.9,4.7,-7],42)],
 [10.4,12.75,f([.3,6.4,5.9],[-.15,2.9,-7],42),f([.25,6.3,5.4],[-.15,2.9,-7],42)],[12.75,15.2,f([1.3,5.2,-1.0],[-.6,4.3,-7],42),f([1.1,5.15,-1.6],[-.6,4.35,-7],42)],
 [15.2,17.45,f([-.5,6.3,5.6],[.2,2.9,-7],42),f([-.45,6.25,5.2],[.2,2.9,-7],42)],[17.45,19.85,f([-1.6,4.8,-2.6],[-1.4,4.4,-7],42),f([-1.3,4.78,-3.0],[-1.2,4.4,-7],42)],
 [19.85,21.35,f([.85,4.6,2.3],[0,4.32,0],34),f([.55,4.5,1.65],[0,4.32,0],34)],
 [21.35,23.0,f([.4,4.5,1.5],[0,4.35,0],34),f([.32,4.45,1.3],[0,4.35,0],34)],
 [23.0,25.6,f([.14,4.52,1.0],[0,4.42,0],34),f([.1,4.5,.88],[0,4.42,0],34)],
 [25.6,27.3,f([.75,4.15,1.55],[0,4.3,0],36),f([.68,4.18,1.45],[0,4.3,0],36)],[27.3,29.3,f([-.6,4.0,2.2],[0,4.2,0],38),f([-.5,4.05,2.0],[0,4.2,0],38)],
 [29.3,31.75,f([-.3,4.42,1.15],[0,4.3,0],34),f([-.22,4.4,1.0],[0,4.3,0],34)],
 [31.75,34.3,f([.22,4.3,.8],[0,4.12,0],34),f([.16,4.25,.66],[0,4.13,0],34)],
 [34.3,36.0,f([.3,4.2,.55],[0,4.14,0],34),f([.26,4.19,.5],[0,4.14,0],34)],[36.0,38.2,f([.38,4.3,.66],[0,4.16,0],36),f([.33,4.28,.58],[0,4.16,0],36)],
 [38.2,40.85,f([.9,4.5,2.4],[-.3,4.5,-7],38),f([.8,4.5,2.1],[-.3,4.5,-7],38)],
 [40.85,43.1,f([-.32,4.47,1.2],[0,4.33,0],34),f([-.26,4.45,1.08],[0,4.33,0],34)],[43.1,45.5,f([.2,4.75,1.3],[0,4.35,0],36),f([.15,4.7,1.15],[0,4.35,0],36)],
 [45.5,47.0,f([1.5,4.5,1.25],[.12,4.25,0],34),f([1.4,4.48,1.15],[.12,4.25,0],34)],[47.0,48.6,f([.9,4.85,2.6],[-.2,4.45,-7],40),f([.8,4.85,2.35],[-.2,4.45,-7],40)],
 [48.6,50.95,f([1.1,5.4,4.8],[-.4,4.3,-4],42),f([1.0,5.35,4.4],[-.4,4.3,-4],42)],
 [50.95,DUR+.1,f([.3,5.65,3.8],[-.1,4.0,-4],40),f([.28,5.6,3.45],[-.1,4.0,-4],40)]];
const V3=a=>new THREE.Vector3(...a);
let shake=0;
function pose(t){const k=C.find(c=>t>=c[0]&&t<c[1])||C[C.length-1];const u0=cl((t-k[0])/(k[1]-k[0])),u=lp(u0,ss(u0),.5),m=(a,b)=>a.map((v,i)=>lp(v,b[i],u));
 const p=V3(m(k[2].p,k[3].p)),l=V3(m(k[2].l,k[3].l));let sh=0;for(const b of BUMPS)if(t>=b&&t<b+.4)sh+=.006*Math.exp(-(t-b)*12);p.x+=Math.sin(t*113)*sh;p.y+=Math.cos(t*97)*sh;
 cam.up.set(0,1,0);cam.position.copy(p);cam.lookAt(l);cam.fov=k[2].f;cam.updateProjectionMatrix();return k}
// ---------------- overlay
const cvs=document.createElement('canvas');cvs.width=W;cvs.height=H;const g=cvs.getContext('2d');document.body.appendChild(cvs);
const OR='#ff8a2a',YE='#f5c518',RED='#d8322a',GRN='#2fb35a';
function tx(s,x,y,z,c,al='left',it=0,wt=800){g.font=`${it?'italic ':''}${wt} ${z}px 'Liberation Sans',sans-serif`;g.textAlign=al;g.textBaseline='alphabetic';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=14;g.shadowOffsetY=3;g.lineJoin='round';g.lineWidth=z*.09;g.strokeStyle='rgba(8,10,14,.55)';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y);g.shadowBlur=0;g.shadowOffsetY=0}
const scr=(v)=>{const q=v.clone().project(cam);return[(q.x+1)*W/2,(1-q.y)*H/2]};
const wp=(o,p)=>{o.updateMatrixWorld(true);return o.localToWorld(V3(p))};
function tag(t,a,b,s,v,dx,dy){if(t<a||t>b)return;const[x,y]=scr(v),u=out((t-a)/.28);g.globalAlpha=cl((b-t)/.12);g.strokeStyle='#fff';g.lineWidth=5;g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=8;g.beginPath();g.arc(x,y,12,0,7);g.stroke();g.beginPath();g.moveTo(x+dx*.06,y+dy*.06);g.lineTo(x+dx*u,y+dy*u);g.stroke();g.shadowBlur=0;if(u>.7){g.font=`italic 800 62px 'Liberation Sans',sans-serif`;const w=g.measureText(s).width;let X=x+dx;if(dx<0&&X-w<60)X=60+w;if(dx>=0&&X+w>960)X=960-w;tx(s,X,y+dy+(dy<0?-20:66),62,'#fff',dx<0?'right':'left',1)}g.globalAlpha=1}
function pill(t,a,b,s,y,col=OR,ic=0){if(t<a||t>b)return;g.globalAlpha=Math.min(out((t-a)/.25),cl((b-t)/.12));g.font=`italic 800 54px 'Liberation Sans',sans-serif`;const w=Math.min(1040,g.measureText(s).width+(ic?150:100));g.fillStyle='rgba(14,17,22,.86)';g.strokeStyle=col;g.lineWidth=5;g.beginPath();g.roundRect(W/2-w/2,y-4,w,92,46);g.fill();g.stroke();
 if(ic==1){g.fillStyle=GRN;g.beginPath();g.arc(W/2-w/2+52,y+41,25,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.moveTo(W/2-w/2+40,y+42);g.lineTo(W/2-w/2+50,y+53);g.lineTo(W/2-w/2+65,y+30);g.stroke()}
 if(ic==2){g.fillStyle=RED;g.beginPath();g.arc(W/2-w/2+52,y+41,25,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.moveTo(W/2-w/2+42,y+31);g.lineTo(W/2-w/2+62,y+51);g.moveTo(W/2-w/2+62,y+31);g.lineTo(W/2-w/2+42,y+51);g.stroke()}
 tx(s,W/2+(ic?30:0),y+60,54,'#fff','center',1);g.globalAlpha=1}
function big(t,a,b,s,x,y,z,c='#fff'){if(t<a||t>b)return;const u=out((t-a)/.18);g.save();g.globalAlpha=Math.min(1,cl((b-t)/.12));g.translate(x,y);g.scale(.8+.2*u,.8+.2*u);tx(s,0,0,z,c,'center',1,900);g.restore()}
function arrowS(t,a,b,x,y,vx,vy,len,lab='',ldy=-40){if(t<a||t>b)return;const n=Math.hypot(vx,vy)||1;vx/=n;vy/=n;const u=out((t-a)/.3),Ln=len*u;g.globalAlpha=cl((b-t)/.15);const sx=x,sy=y,ex=x+vx*Ln,ey=y+vy*Ln;g.lineCap='round';for(const[c,w]of[['#1d1b16',30],[YE,20]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(sx,sy);g.lineTo(ex-vx*20,ey-vy*20);g.stroke()}
 g.fillStyle=YE;g.strokeStyle='#1d1b16';g.lineWidth=5;g.beginPath();g.moveTo(ex+vx*20,ey+vy*20);g.lineTo(ex-vx*30-vy*34,ey-vy*30+vx*34);g.lineTo(ex-vx*30+vy*34,ey-vy*30-vx*34);g.closePath();g.stroke();g.fill();if(lab&&u>.6)tx(lab,sx,sy+ldy,58,'#fff','center',1);g.globalAlpha=1}
function dash(t,a,b,p0,p1,col,ext=1.6){if(t<a||t>b)return;const[x0,y0]=scr(p0),[x1,y1]=scr(p1);const mx=(x0+x1)/2,my=(y0+y1)/2,dx=(x1-x0)/2*ext,dy=(y1-y0)/2*ext;g.globalAlpha=Math.min(out((t-a)/.25),cl((b-t)/.12));g.setLineDash([26,16]);g.lineWidth=8;g.strokeStyle='#14161a';g.beginPath();g.moveTo(mx-dx,my-dy);g.lineTo(mx+dx,my+dy);g.stroke();g.lineWidth=5;g.strokeStyle=col;g.stroke();g.setLineDash([]);g.globalAlpha=1}
let CAP=[];export function setCaps(c){CAP=c}
function pend(t,a,b){if(t<a||t>b)return;const ang=(phf(t)-thc(t))*D*4;const cx=900,cy=560,R=300;g.globalAlpha=Math.min(out((t-a)/.2),cl((b-t)/.15));
 g.fillStyle='rgba(14,17,22,.78)';g.beginPath();g.roundRect(cx-120,cy-70,240,R+150,28);g.fill();g.strokeStyle=OR;g.lineWidth=4;g.stroke();
 g.setLineDash([18,12]);g.lineWidth=5;g.strokeStyle='#fff';g.beginPath();g.moveTo(cx,cy);g.lineTo(cx,cy+R);g.stroke();g.setLineDash([]);
 g.lineCap='round';const ex=cx-Math.sin(ang)*R,ey=cy+Math.cos(ang)*R;for(const[c,w]of[['#1d1b16',16],[YE,9]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(cx,cy);g.lineTo(ex,ey);g.stroke()}
 g.fillStyle=YE;g.beginPath();g.arc(ex,ey,18,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(cx,cy,9,0,7);g.fill();
 tx('SWING',cx,cy-18,40,'#fff','center',1);tx('(x4)',cx,cy+R+60,34,YE,'center',1);g.globalAlpha=1}
function over(t,s){pend(t,29.45,31.7);pend(t,35.9,38.15);
 const hook=(a,b)=>{big(t,a,b,"THE TOOL'S CROOKED.",W/2,300,92);big(t,a+.85,b,"THE LINE ISN'T.",W/2,430,120,OR);pill(t,a-.3,b,'SELF-LEVELING LASER',505,GRN);
  dash(t,a,b,wp(T,[-TW,TH,TB+.2]),wp(T,[TW,TH,TB+.2]),OR,2.2)};
 hook(0,L[1]-.08);hook(L[11]-.05,DUR);
 
 big(t,L[1]+.05,4.5,'SELF-LEVELING',W/2,330,120,OR);big(t,L[1]+.3,4.5,'LASER',W/2,460,120);
 pill(t,4.65,7.0,'ONE LEVEL LINE, WHOLE WALL',330,GRN,1);
 pill(t,7.2,10.3,'SHELVES HUNG BY EYE',300,RED,2);
 for(const[i,a]of[[1,8.85],[2,9.05]]){const[x0,x1,y,an]=SH[i];const xm=(x0+x1)/2;tag(t,a,10.3,i==2?'DRIFT':'',V3([xm,y+(xm-x0)*Math.tan(an*D),WZ+.2]),i==2?-40:0,i==2?-260:0)}
 pill(t,10.55,12.0,'SET IT ROUGHLY LEVEL',300,OR);tag(t,10.6,12.0,'TILT KNOB',wp(knob,[0,0,0]),150,-170);
 pill(t,12.1,13.2,'SWITCH ON',300,GRN,1);pill(t,12.9,14.05,'WAIT TILL IT STOPS MOVING',300,OR);pill(t,14.15,15.15,'STILL = READY',300,GRN,1);
 pill(t,16.3,18.3,'TOO CROOKED = FLASHING',300,RED,2);big(t,17.5,19.75,'ONLY A FEW',W/2,470,100);big(t,17.7,19.75,'DEGREES',W/2,590,110,OR);
 big(t,L[5]+.05,21.3,'HOW DOES IT',W/2,330,120);big(t,L[5]+.4,21.3,'DO THAT?',W/2,460,130,OR);
 tag(t,24.4,26.4,'PENDULUM',wp(P,[.09,-.2,.08]),140,-280);tag(t,24.0,25.6,'PIVOT',wp(gim,[0,0,.05]),-150,-200);
 if(t>=25.8&&t<27.4){const[x,y]=scr(wp(P,[0,-.1,.1]));arrowS(t,25.8,27.4,x+250,y-140,0,1,300,'GRAVITY',-50)}
 pill(t,27.3,29.25,"CASE TILTS. PENDULUM DOESN'T.",300,OR);
 pill(t,29.7,31.7,'IT SWINGS',300,OR);tag(t,32.0,34.25,'MAGNET',wp(T,[.09,.15,.09]),120,-420);tag(t,32.9,34.25,'COPPER PLATE',wp(P,[-.12,-.43,.12]),-60,-300);
 tag(t,34.45,36.0,'COPPER: NOT MAGNETIC',wp(P,[-.1,-.43,.12]),-20,-300);
 if(false){const k=t*60|0,v=(PH[Math.min(k+1,PH.length-1)]-PH[k])-0;const[x,y]=scr(wp(P,[0,-.435,.12]));if(Math.abs(v)>.002)arrowS(t,36.0,38.4,W/2+(v>0?110:-110),y+150,v>0?-1:1,0,200,'DRAG',90)}
 pill(t,36.1,38.1,'DRAG SLOWS EVERY SWING',300,OR);pill(t,38.5,40.7,'SWING DIES FAST',300,GRN,1);
 tag(t,41.0,42.9,"DOESN'T HOLD IT",wp(T,[-.09,.15,.09]),-40,-330);big(t,43.25,45.35,'CALM DOWN.',W/2,420,140,OR);
 tag(t,45.65,47.0,'LOCK',wp(LK,[.34,.01,.15]),60,-260);pill(t,47.05,48.55,'LOCKED = NOT SELF-LEVELING',300,RED,2);
 pill(t,48.75,50.9,'NEVER LOOK INTO THE BEAM',300,RED,2);
 let c=null;for(const x of CAP)if(t>=x[0]-.02&&t<x[1])c=x;if(c&&t>=L[1]-.1&&t<L[11]-.1){g.font="800 72px 'Liberation Sans',sans-serif";const w=g.measureText(c[2]).width+70;g.fillStyle='rgba(10,12,16,.55)';g.beginPath();g.roundRect(W/2-w/2,1380,w,100,30);g.fill();tx(c[2],W/2,1452,72,'#fff','center',0,800)}
 // watermark
 g.globalAlpha=.85;tx('HARD HAT FACTS',W/2,1800,40,'#fff','center',0,900);g.globalAlpha=1}
export function seek(t){const s=state(t);pose(t);r.shadowMap.autoUpdate=true;draw();g.clearRect(0,0,W,H);g.drawImage(r.domElement,0,0);const v=g.createRadialGradient(W/2,H*.48,H*.3,W/2,H*.5,H*.72);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=v;g.fillRect(0,0,W,H);over(t,s)}
window.isBlur=t=>false;window.OPENER={DURATION:DUR,seek,setCaps,jpg:()=>cvs.toDataURL('image/jpeg',.93),ready:true};
