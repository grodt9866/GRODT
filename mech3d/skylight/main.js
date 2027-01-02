import './fl.js';
import {r,S,cam,THREE,W,H,D,M,box,add,std,cv,rnd,key} from './base.js';
import {cl,ss,lp,out,tx,stat,chip,tag,run,g} from './over.js';
// ===== SKYLIGHT build-along (units ~ feet). Roof block in local coords: deck top y=0, +z = downhill (toward camera).
const DUR=46.5,ODUR=44.0,RED='#ff5a4a',GRN='#7fe08a',OR='#ff8a2a',BLU='#9fd0ff';
const TH=26.6*D,cT=Math.cos(TH),sT=Math.sin(TH);
const LW=(x,y,z)=>[x,y*cT-z*sT,y*sT+z*cT];
// word anchors (words.json, after the 0.6 s payoff beat)
const SKIP=3.04,START=5.2,SHING=7.06,BEAD=8.48,SUN=10.0,CRACK=10.9,WATER=11.94,CAULK=13.5,SO1=16.56,MEMB=17.5,EACH=19.94,BUT2=22.22,METAL=24.26,PIECE=25.14,STEP=26.4,TOP=28.92,HEAD=30.98,UNDER=33.2,DRY=35.28,ROOF=36.26,SEND=38.78;
const KN=[[0,0],[2.14,1.56],[3.52,3.04],[5.58,5.2],[7.32,7.06],[10.3,10.0],[13.82,13.5],[16.84,16.56],[17.82,17.5],[20.24,19.94],[22.54,22.22],[24.58,24.26],[25.44,25.14],[26.68,26.4],[29.22,28.92],[31.4,30.98],[33.66,33.2],[35.26,35.28],[36.44,36.26],[39.0,38.3],[46.5,44.0]];
const warp=t=>{for(let i=1;i<KN.length;i++)if(t<=KN[i][0]){const[a,b]=KN[i-1],[c,d]=KN[i];return b+(d-b)*(t-a)/(c-a)}return ODUR};
const R=new THREE.Group();R.rotation.x=TH;S.add(R);
key.position.set(6,14,10);key.target.position.set(0,0,0);Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-7});key.shadow.camera.updateProjectionMatrix();key.intensity=2.6;key.color.set('#f2f4ff');
const under=new THREE.PointLight('#ffe9cc',10,9);under.position.set(...LW(.2,-2.6,2.2));S.add(under);
const X0=-3.4,X1=3.4,Z0=-3.6,Z1=3.6,FX=1.0,FZ=1.25;
// textures
const osbT=cv(512,512,(g,w,h)=>{g.fillStyle='#c79a5e';g.fillRect(0,0,w,h);for(let i=0;i<700;i++){const v=rnd();g.fillStyle=v>.5?`rgba(120,80,35,${.15+rnd()*.25})`:`rgba(235,200,140,${.15+rnd()*.25})`;g.save();g.translate(rnd()*w,rnd()*h);g.rotate(rnd()*3);g.fillRect(-14,-4,20+rnd()*26,5+rnd()*8);g.restore()}});osbT.colorSpace=THREE.SRGBColorSpace;osbT.repeat.set(2,2);
const granT=cv(512,256,(g,w,h)=>{g.fillStyle='#3b3836';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=40+rnd()*60|0;g.fillStyle=`rgba(${v+8},${v+4},${v},.6)`;g.fillRect(rnd()*w,rnd()*h,2,2)}});granT.colorSpace=THREE.SRGBColorSpace;
const memT=cv(512,512,(g,w,h)=>{g.fillStyle='#35393e';g.fillRect(0,0,w,h);for(let i=0;i<2500;i++){const v=45+rnd()*35|0;g.fillStyle=`rgba(${v},${v},${v+4},.35)`;g.fillRect(rnd()*w,rnd()*h,2,2)}g.strokeStyle='rgba(200,205,210,.18)';g.lineWidth=3;for(let y=30;y<h;y+=120){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}});memT.colorSpace=THREE.SRGBColorSpace;
const ulT=cv(512,512,(g,w,h)=>{g.fillStyle='#b9bcbf';g.fillRect(0,0,w,h);g.strokeStyle='rgba(60,70,80,.35)';g.lineWidth=4;for(let y=60;y<h;y+=170){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}for(let i=0;i<1500;i++){g.fillStyle='rgba(255,255,255,.2)';g.fillRect(rnd()*w,rnd()*h,2,2)}});ulT.colorSpace=THREE.SRGBColorSpace;ulT.repeat.set(2,2);
const mat={osb:std({map:osbT,roughness:.85,bumpMap:osbT,bumpScale:.4}),ul:std({map:ulT,roughness:.85,color:'#6c7278'}),mem:std({map:memT,roughness:.92,bumpMap:memT,bumpScale:.25}),
 shin:std({map:granT,roughness:.95,bumpMap:granT,bumpScale:1.2}),steel:std({color:'#9aa2a9',metalness:.65,roughness:.38}),
 frame:std({color:'#4b3b2d',metalness:.55,roughness:.4}),glass:std({color:'#203c52',metalness:.55,roughness:.03,transparent:true,opacity:.95}),
 dry:std({color:'#ece8df',roughness:.93}),caulk:std({color:'#ecebe4',roughness:.28})};
const bx=(p,m,x0,x1,y0,y1,z0,z1)=>box(p,m,x0,x1,y0,y1,z0,z1);
const cutz=(p,m,x0,x1,y0,y1,z0,z1)=>{const o=bx(p,m,x0,x1,y0,y1,z0,z1);if(z1>=Z1-.01){const c=bx(p,M.cut,x0+.002,x1-.002,y0+.002,y1-.002,z1-.002,z1+.006);c.castShadow=false}return o};
// ---- framing: rafters, doubled trimmers, headers; deck with hole; drywall (vaulted) with lined shaft
for(const x of[-3.0,-2.0,2.0,3.0])cutz(R,M.pine,x-.0625,x+.0625,-.66,-.06,Z0,Z1);
for(const s of[-1,1]){cutz(R,M.pine,s>0?FX:-FX-.25,s>0?FX+.25:-FX,-.66,-.06,Z0,Z1)}
for(const s of[-1,1]){const z=s*FZ;bx(R,M.pine,-FX,FX,-.66,-.06,s>0?z:z-.25,s>0?z+.25:z)}
const dk=(x0,x1,z0,z1)=>cutz(R,mat.osb,x0,x1,-.06,0,z0,z1);
dk(X0,-FX,Z0,Z1);dk(FX,X1,Z0,Z1);dk(-FX,FX,Z0,-FZ);dk(-FX,FX,FZ,Z1);
const ul=(x0,x1,z0,z1)=>cutz(R,mat.ul,x0,x1,0,.005,z0,z1);
ul(X0,-FX,Z0,Z1);ul(FX,X1,Z0,Z1);ul(-FX,FX,Z0,-FZ);ul(-FX,FX,FZ,Z1);
const dw=(x0,x1,z0,z1)=>cutz(R,mat.dry,x0,x1,-.71,-.66,z0,z1);
dw(X0,-FX-.05,Z0,Z1);dw(FX+.05,X1,Z0,Z1);dw(-FX-.05,FX+.05,Z0,-FZ-.05);dw(-FX-.05,FX+.05,FZ+.05,Z1);
for(const s of[-1,1]){bx(R,mat.dry,s>0?FX:-FX-.05,s>0?FX+.05:-FX,-.71,-.06,-FZ,FZ);bx(R,mat.dry,-FX,FX,-.71,-.06,s>0?FZ:-FZ-.05,s>0?FZ+.05:-FZ)}
// posts to the studio floor
for(const[x,z]of[[-3.0,3.2],[3.0,3.2],[-3.0,-3.2],[3.0,-3.2]]){const p=LW(x,-.66,z);const yb=window.FLOORY;const o=add(S,new THREE.BoxGeometry(.3,p[1]-yb,.3),M.pine,x,(p[1]+yb)/2,p[2]);}
// ---- skylight (deck-mounted): frame + glass
bx(R,mat.frame,-FX,-FX+.1,0,.42,-FZ,FZ);bx(R,mat.frame,FX-.1,FX,0,.42,-FZ,FZ);bx(R,mat.frame,-FX+.1,FX-.1,0,.42,-FZ,-FZ+.1);bx(R,mat.frame,-FX+.1,FX-.1,0,.42,FZ-.1,FZ);bx(R,mat.glass,-FX+.1,FX-.1,.42,.445,-FZ+.1,FZ-.1).castShadow=false;{const sl=new THREE.PointLight('#e8f0ff',5,3.2);sl.position.set(...LW(0,-.1,0));S.add(sl)}
bx(R,mat.frame,-FX,FX,.42,.46,-FZ,-FZ+.1);bx(R,mat.frame,-FX,FX,.42,.46,FZ-.1,FZ);bx(R,mat.frame,-FX,-FX+.1,.42,.46,-FZ,FZ);bx(R,mat.frame,FX-.1,FX,.42,.46,-FZ,FZ);
// ---- shingle courses
const E=.42,K=18,courses=[];
for(let k=0;k<K;k++){const zd=Z1-k*E,zu=Math.max(Z0,zd-E-.03);if(zd<=Z0+.05)break;const G=new THREE.Group();R.add(G);
 const kind=zd-E-.02>=FZ?'low':zd>-FZ?'side':'up';const off=(k%2)*.5;
 for(let i=-5;i<=5;i++){let a=i+off-.5+.02,b=i+off+.5-.02;a=Math.max(a,X0);b=Math.min(b,X1);if(b-a<.05)continue;
  const segs=kind=='side'?[[a,Math.min(b,-FX-.03)],[Math.max(a,FX+.03),b]]:[[a,b]];
  for(const[p,q]of segs){if(q-p<.04)continue;const gm=new THREE.BoxGeometry(q-p,.03,zd-zu);const o=new THREE.Mesh(gm,mat.shin);o.castShadow=o.receiveShadow=true;o.position.set((p+q)/2,.028+(kind=='up'&&zd>-2.4?.014:0),(zd+zu)/2);o.rotation.x=-Math.atan(.03/(zd-zu));G.add(o);
   if(zd>=Z1-.01){const c=bx(G,M.cut,p+.002,q-.002,.014,.042,zd-.002,zd+.004);c.castShadow=false}}}
 courses.push({G,k,zd,zu,kind})}
{const c4=courses.find(c=>c.k==4);bx(c4.G,mat.shin,-1.03,1.03,.012,.042,FZ+.005,Z1-5*E)}
const low=courses.filter(c=>c.kind=='low'),side=courses.filter(c=>c.kind=='side'),up=courses.filter(c=>c.kind=='up');
// ---- flashing pieces
const piece=(parts)=>{const G=new THREE.Group();R.add(G);for(const p of parts)bx(G,...p);return G};
const apron=piece([[mat.steel,-1.35,1.35,.05,.058,FZ,1.72],[mat.steel,-1.35,1.35,0,.3,FZ,FZ+.012]]);
const headF=piece([[mat.steel,-1.15,1.15,.018,.024,-1.8,-FZ],[mat.steel,-1.15,1.15,0,.3,-FZ-.012,-FZ]]);
const steps=side.map((c,j)=>{const z1=Math.min(c.zd-.06,FZ+.05),z0=Math.max(c.zd-.64,-FZ-.02);return[-1,1].map(s=>piece([[mat.steel,s>0?FX+.012:-FX-.33,s>0?FX+.33:-FX-.012,.004,.010,z0,z1],[mat.steel,s>0?FX:-FX-.012,s>0?FX+.012:-FX,0,.3,z0,z1]]))});
// ---- membrane collar (bottom, sides, top)
const mem=[piece([[mat.mem,-1.5,1.5,.006,.011,FZ,1.75],[mat.mem,-FX-.02,FX+.02,0,.34,FZ+.001,FZ+.008]]),
 piece([[mat.mem,-1.5,-FX,.011,.016,-1.75,1.75],[mat.mem,-FX-.008,-FX-.001,0,.34,-FZ-.02,FZ+.02]]),
 piece([[mat.mem,FX,1.5,.011,.016,-1.75,1.75],[mat.mem,FX+.001,FX+.008,0,.34,-FZ-.02,FZ+.02]]),
 piece([[mat.mem,-1.5,1.5,.016,.021,-1.75,-FZ],[mat.mem,-FX-.02,FX+.02,0,.34,-FZ-.008,-FZ-.001]])];
// ---- caulk bead: short segments around the frame base
const bead=[],cracks=[];{const rad=.034;const side=(x,z,len,alongX,dir)=>{const G=new THREE.Group();G.position.set(x,.05,z);R.add(G);const o=add(G,new THREE.CylinderGeometry(rad,rad,len,14),mat.caulk,0,0,0);o.rotation.set(alongX?0:Math.PI/2,0,alongX?Math.PI/2:0);G.userData={len,alongX,dir,o};bead.push(G);return G};
 side(-FX-.034,0,2*FZ+.07,0,-1);side(0,-FZ-.034,2*FX+.07,1,1);side(FX+.034,0,2*FZ+.07,0,1);side(0,FZ+.034,2*FX+.07,1,-1);
 const cm=std({color:'#1c1a18',roughness:.9});for(const[x,z,ax]of[[-FX-.034,.15,0],[-FX-.034,-.55,0],[-FX-.034,.8,0],[FX+.034,-.2,0],[FX+.034,.6,0],[-.4,-FZ-.034,1],[.5,FZ+.034,1]]){const c=add(R,new THREE.CylinderGeometry(rad*1.04,rad*1.04,.007,14,1,false,0,Math.PI*1.3),cm,x,.05,z);c.rotation.set(ax?0:Math.PI/2,ax?0:.6,ax?Math.PI/2:0);c.visible=false;cracks.push(c)}}
const beadOrder=bead.map((b,i)=>i);
// ---- stain on the ceiling + drips (interior)
const stT=cv(512,512,(g,w,h)=>{g.filter='blur(6px)';for(const[R_,a]of[[210,.35],[160,.4],[110,.45]]){g.beginPath();for(let i=0;i<=80;i++){const q=i/80*6.283,rr=R_*(1+.08*Math.sin(q*3+R_)+.04*Math.sin(q*7));g.lineTo(w/2+rr*Math.cos(q),h/2+rr*Math.sin(q))}g.closePath();const q=g.createRadialGradient(w/2,h/2,R_*.3,w/2,h/2,R_);q.addColorStop(0,`rgba(150,105,50,${a*.5})`);q.addColorStop(.85,`rgba(120,75,30,${a})`);q.addColorStop(1,'rgba(110,70,30,0)');g.fillStyle=q;g.fill()}});stT.colorSpace=THREE.SRGBColorSpace;
const stain=new THREE.Mesh(new THREE.PlaneGeometry(1.3,1.0),std({map:stT,transparent:true,depthWrite:false,roughness:.6,polygonOffset:true,polygonOffsetFactor:-4}));stain.rotation.x=Math.PI/2;stain.position.set(-.25,-.7115,FZ+.6);R.add(stain);
const dripM=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,8),std({color:'#9ccbe3',roughness:.05,emissive:'#123e58',emissiveIntensity:.35,transparent:true,opacity:.85}),4);dripM.frustumCulled=false;S.add(dripM);
// ---- water drops running on the roof (local coords)
const NW=90,wm=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8),std({color:'#bfe4f7',roughness:.02,metalness:.15,emissive:'#15435e',emissiveIntensity:.25,transparent:true,opacity:.5,depthWrite:false}),NW);wm.frustumCulled=false;R.add(wm);
const WD=[...Array(NW)].map((_,i)=>({x:X0+.3+rnd()*(X1-X0-.6),ph:rnd(),s:.025+rnd()*.015,j:rnd()}));
const pool=new THREE.Mesh(new THREE.BoxGeometry(2.0,.05,.34),std({color:'#9fd3ef',roughness:.0,metalness:.3,transparent:true,opacity:0,emissive:'#154a6a',emissiveIntensity:.35,depthWrite:false}));pool.position.set(0,.03,-FZ-.18);pool.castShadow=false;R.add(pool);
function along(P,s){let L=0;const seg=[];for(let i=1;i<P.length;i++){const d=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);seg.push(d);L+=d}let u=((s%L)+L)%L;for(let i=0;i<seg.length;i++){if(u<=seg[i]){const f=u/seg[i];return[lp(P[i][0],P[i+1][0],f),lp(P[i][1],P[i+1][1],f),L]}u-=seg[i]}return[P[P.length-1][0],P[P.length-1][1],L]}
const m4=new THREE.Matrix4(),Q=new THREE.Quaternion(),sc=new THREE.Vector3(),ps=new THREE.Vector3();const fr=x=>x-Math.floor(x);
function flow(mode,t){WD.forEach((d,i)=>{let x=d.x,z,y=.07,s=d.s,P=null;
 if(mode=='around'){if(Math.abs(x)<1.35){const sg=x<0?-1:1;P=[[x,Z0],[x,-1.85],[sg*1.42,-1.5],[sg*1.42,1.5],[sg*1.2,Z1]]}else P=[[x,Z0],[x,Z1]]}
 else if(mode=='crack'){if(i%3==0){x=-1.1+d.j*.04;P=[[x,Z0],[x,.13]]}else P=Math.abs(x)<1.1?null:[[x,Z0],[x,Z1]]}
 else if(mode=='sides'){if(i%2==0){const sg=i%4==0?-1:1;x=sg*(1.08+d.j*.18);P=[[x,-1.9],[x,1.9]];y=.03}else P=Math.abs(x)<1.55?null:[[x,Z0],[x,Z1]]}
 else if(mode=='pile'){if(Math.abs(x)<.95&&i%4==0&&t>TOP+2.0){const sg=x<0?-1:1;P=[[x,Z0],[x,-FZ-.2],[sg*1.12,-FZ-.2],[sg*1.12,Z1]]}else if(Math.abs(x)<.95){P=[[x,Z0],[x,-FZ-.08]]}else P=Math.abs(x)<1.5?null:[[x,Z0],[x,Z1]]}
 if(!P){ps.set(0,-50,0);sc.set(.0001,.0001,.0001)}else{const[a,b,L]=along(P,(t*2.2+d.ph*9));if(mode=='pile'&&Math.abs(x)<.95){const u=fr(t*2.2/L+d.ph);z=lp(Z0,-FZ-.1,Math.min(1,u*1.25))}else z=b;x=a;
  if(y>.05&&Math.abs(x)<1.5&&z>-FZ&&z<1.72)y=.075;ps.set(x,y,z);sc.set(s*.6,s*.3,s*6)}
 m4.compose(ps,Q,sc);wm.setMatrixAt(i,m4)});wm.instanceMatrix.needsUpdate=true}
// ---- rain (world)
const NR=420,rain=new THREE.InstancedMesh(new THREE.BoxGeometry(.012,.45,.012),new THREE.MeshBasicMaterial({color:'#cfe3f2',transparent:true,opacity:.35,depthWrite:false}),NR);rain.frustumCulled=false;S.add(rain);
const RD=[...Array(NR)].map(()=>({x:-6+rnd()*12,z:-5+rnd()*12,ph:rnd()}));const HR=11;
function rainAt(t,on){RD.forEach((d,i)=>{let y=7-fr(t*1.6+d.ph)*HR,vis=on;const lx=d.x,ly=y*cT+d.z*sT,lz=-y*sT+d.z*cT;if(Math.abs(lx)<X1&&Math.abs(lz)<Z1&&ly<.1)vis=false;if(y<window.FLOORY)vis=false;ps.set(d.x,y,d.z);sc.set(1,vis?1:.0001,1);m4.compose(ps,Q,sc);rain.setMatrixAt(i,m4)});rain.instanceMatrix.needsUpdate=true}
// ---- helpers for pieces appearing
const drop=(o,t,t0,h=.9,d=.28)=>{if(t<t0){o.visible=false;return}o.visible=true;o.position.y=h*(1-out((t-t0)/d))};
const lift=(o,t,t0,h=2.2,d=.45)=>{if(t<t0){o.visible=true;o.position.y=0;return}const u=(t-t0)/d;o.visible=u<1;o.position.y=h*ss(u)};
// course schedule: on at 0, off at strip1, on (caulk build), off at strip2, final on
const nL=low.length,nS=side.length;
function courseState(c,t){const k=c.k,G=c.G;
 if(t<START+.1){lift(G,t,START+.1+(K-1-k)*.045);return}
 if(t<SHING){G.visible=false;return}
 if(t<SO1+.05){drop(G,t,SHING+k*.065);return}
 if(t<SO1+.9){lift(G,t,SO1+.05+(K-1-k)*.035);return}
 let t0;if(c.kind=='low')t0=METAL+.05+low.indexOf(c)*.13;else if(c.kind=='side')t0=STEP-.15+side.indexOf(c)*.36+.19;else t0=UNDER-.05+up.indexOf(c)*.17;
 drop(G,t,t0,.35,.22)}
function flashState(t){const off=t>=START+.1&&t<METAL;const fin=t>=START+.1;
 // frame-0 assembly (full) until strip1
 if(t<START+.1){apron.visible=headF.visible=true;apron.position.y=headF.position.y=0;headF.position.z=0;steps.flat().forEach(o=>{o.visible=true;o.position.y=0});}
 else if(t<START+.55){const u=(t-START-.1)/.45;[apron,headF,...steps.flat()].forEach(o=>{o.visible=u<1;o.position.y=2.2*ss(u)})}
 else{apron.visible=false;headF.visible=false;steps.flat().forEach(o=>o.visible=false);
  if(t>=PIECE-.05){drop(apron,t,PIECE-.05,.6,.3)}
  side.forEach((c,j)=>{for(const o of steps[j])drop(o,t,STEP-.15+j*.36,.3,.18)});
  if(t>=HEAD+.2){headF.visible=true;const u=out((t-HEAD-.2)/.7);headF.position.set(0,.25*(1-u),-.9*(1-u))}}
 // membrane: on from MEMB, removed never (under the final build); hidden before
 const mt=[MEMB+.05,MEMB+.55,MEMB+.95,MEMB+1.4];mem.forEach((o,i)=>{if(t<mt[i]){o.visible=false;return}o.visible=true;const u=out((t-mt[i])/.38);o.scale.set(1,lp(.02,1,u),1);o.position.y=.25*(1-u)});
 if(t<START+.1)mem.forEach(o=>{o.visible=true;o.scale.set(1,1,1);o.position.y=0});
 else if(t<MEMB)mem.forEach(o=>o.visible=false)}
function beadState(t){const on=t>=BEAD&&t<SO1+.9;bead.forEach((G,i)=>{if(!on){G.visible=false;return}const t0=BEAD+i*.22;if(t<t0){G.visible=false;return}G.visible=true;const u=Math.max(.001,out((t-t0)/.25));const d=G.userData;G.userData.o.scale.set(1,u,1);const off=(1-u)*d.len/2*d.dir;if(d.alongX)G.userData.o.position.x=off;else G.userData.o.position.z=off;
 if(t>=SO1+.05){const v=(t-SO1-.05-i*.03)/.45;G.visible=v<1;G.position.y=.05+2.2*ss(v)}else G.position.y=.05});
 cracks.forEach((c,i)=>{c.visible=on&&t>=CRACK+i*.06&&t<SO1+.05});
 mat.caulk.color.set(t<CRACK?'#ecebe4':'#d9d2bd')}
// ===== state
function stateYA(t){courses.forEach(c=>courseState(c,9.9));flashState(9.9);beadState(t<3.5?9.9:11.4);
 const fl=(t>.22&&t<.42?1:0)+(t>2.9&&t<3.02?.7:0);key.intensity=2.2+7*fl;key.color.set('#e6ecff');S.environmentIntensity=.35+.6*fl;
 wm.visible=true;flow('crack',t+12);pool.visible=false;rainAt(t,true);
 stain.visible=t>=3.45;stain.material.opacity=.15+.85*ss((t-3.6)/1.6);
 for(let i=0;i<4;i++){let s=.0001;const c=fr((t-4.2)/1.15+i*.25);const p0=LW(-.2,-.72,FZ+.55);if(t>4.4){if(c<.4){ps.set(p0[0],p0[1]-.02*c/.4,p0[2]);s=.018+.022*c/.4}else{const u=(c-.4)*1.15;ps.set(p0[0],p0[1]-.05-14*u*u,p0[2]);s=.04}}else ps.set(0,-60,0);sc.set(s,s*1.5,s);m4.compose(ps,Q,sc);dripM.setMatrixAt(i,m4)}dripM.instanceMatrix.needsUpdate=true;
 shoot(CYA,t)}
function state(t){if(window.MODE=='yta'){stateYA(t);return}courses.forEach(c=>courseState(c,t));flashState(t);beadState(t);
 // light: sun then cold on "sun and cold"
 const sun=ss((t-SUN)/.3)*(1-ss((t-SUN-.55)/.3)),cold=ss((t-SUN-.6)/.3)*(1-ss((t-CRACK-.6)/.4));key.intensity=2.6+2.2*sun-.6*cold;key.color.setRGB(1,lp(.97,.85,sun)-.05*cold,lp(1,.75,sun)+.0*cold);S.environmentIntensity=.45+.25*cold;
 let mode=null;if(t<START+.1||t>=UNDER+1.2)mode='around';else if(t>=WATER-.3&&t<SO1)mode='crack';else if(t>=BUT2&&t<METAL+.6)mode='sides';else if(t>=TOP&&t<UNDER+1.2)mode='pile';
 wm.visible=!!mode;if(mode)flow(mode,t);
 pool.material.opacity=t<TOP+.6?0:t<HEAD+.2?.62*ss((t-TOP-.6)/1.2):t<UNDER+1.0?.62*(1-ss((t-HEAD-.2)/1.0)):0;pool.visible=pool.material.opacity>.01;{const h=t<TOP+.6?0:t<HEAD+.2?ss((t-TOP-.6)/1.6):1;pool.scale.set(1,lp(.4,2.2,h)*(1+.08*Math.sin(t*9)),lp(.6,1.4,h)*(1+.04*Math.sin(t*6.3+1)));pool.position.y=.03+.05*h}
 rainAt(t,true);
 // interior stain + drip only in the skip-a-layer shot
 stain.visible=t>=SKIP-.2&&t<START+.9;stain.material.opacity=ss((t-SKIP+.2)/.8);
 for(let i=0;i<4;i++){let s=.0001;const c=fr((t-SKIP)/1.15+i*.25);const p0=LW(-.2,-.72,FZ+.55);if(stain.visible&&t>SKIP+.3){if(c<.4){ps.set(p0[0],p0[1]-.02*c/.4,p0[2]);s=.018+.022*c/.4}else{const u=(c-.4)*1.15;ps.set(p0[0],p0[1]-.05-14*u*u,p0[2]);s=.04}}else ps.set(0,-60,0);sc.set(s,s*1.5,s);m4.compose(ps,Q,sc);dripM.setMatrixAt(i,m4)}dripM.instanceMatrix.needsUpdate=true;
 shoot(C,t)}
// ---- cameras [t0,t1,[pos,look],[pos,look],ease] in LOCAL roof coords
const V=(p,l)=>[LW(...p),LW(...l)];
const C0=V([1.9,4.6,7.6],[0,.15,.25]),C0b=V([1.65,4.1,6.7],[0,.15,.25]);
const C=[
 [0,2.95,C0,C0b,''],
 [2.95,5.95,V([1.1,-3.0,5.0],[-.15,-.72,1.6]),V([.9,-2.6,4.5],[-.15,-.72,1.6]),''],
 [5.95,10.0,V([3.4,5.6,9.0],[0,0,.1]),V([2.9,5.0,8.0],[0,0,.1]),'s'],
 [10.0,16.45,V([-3.0,3.2,4.8],[-.6,.1,.3]),V([-2.05,1.0,1.45],[-1.05,.06,.05]),'s'],
 [16.45,22.15,V([-2.7,3.7,5.4],[0,.1,.2]),V([-2.3,2.3,3.9],[-.7,.1,1.0]),'s'],
 [22.15,28.9,V([3.2,2.9,5.0],[.7,.1,.6]),V([2.7,2.3,3.9],[1.0,.15,0]),'s'],
 [28.9,34.8,V([2.3,2.5,-4.6],[0,.1,-1.3]),V([1.9,2.1,-3.8],[0,.1,-1.35]),''],
 [34.8,38.3,V([-1.3,-3.3,4.7],[0,-.6,.6]),V([-1.1,-3.0,4.3],[0,-.6,.5]),''],
 [38.3,DUR+.1,V([3.3,5.6,8.8],[0,.1,.2]),C0,'s']];
function shoot(C,t){const k=C.find(c=>t>=c[0]&&t<c[1])||C[C.length-1],u0=(t-k[0])/(k[1]-k[0]),u=k[4]=='s'?ss(u0):lp(u0,ss(u0),.5),mm=(a,b)=>a.map((v,i)=>lp(v,b[i],u));cam.position.set(...mm(k[2][0],k[3][0]));cam.lookAt(...mm(k[2][1],k[3][1]));cam.fov=36;cam.updateProjectionMatrix();cam.updateMatrixWorld()}
const CYA=[[0,3.45,V([-1.9,3.7,6.6],[0,.12,.3]),V([-1.55,3.15,5.7],[0,.12,.3]),''],[3.45,8.0,V([1.1,-3.0,5.0],[-.15,-.72,1.6]),V([.85,-2.55,4.4],[-.15,-.72,1.6]),'']];
// ---- overlay
const P=(x,y,z)=>LW(x,y,z);
function over(t,rt){if(window.MODE=='yta'){overYA(t);return}
 tag(t,.25,2.8,'SKYLIGHT',P(-.7,.44,.9),-60,190,'#ffd27a');
 if(t<2.85){const a=cl((2.85-t)/.15);g.globalAlpha=a;tx('A HOLE IN',W/2,330,124,'#fff','center',1,900);tx('YOUR ROOF.',W/2,470,124,'#fff','center',1,900);tx('WHY NO LEAK?',W/2,630,106,OR,'center',1,900);g.globalAlpha=1}
 tag(t,SKIP+.15,5.85,'WATER GETS IN',P(-.25,-.72,FZ+.6),60,-330,BLU);
 tag(t,BEAD+.6,9.95,'JUST CAULK',P(FX+.03,.06,.6),60,-380);
 tag(t,CRACK+.25,13.4,'CRACKED',P(-FX-.03,.06,.15),60,-380,RED);
 stat(t,CAULK-.2,16.35,'FLASHING =','METAL THAT SHEDS WATER',300,64,'#e6edf2');
 tag(t,MEMB+.2,EACH-.15,'STICKY MEMBRANE',P(-1.25,.02,.4),40,-420);
 tag(t,EACH+.1,22.05,'UPPER LAPS OVER LOWER',P(-1.3,.016,1.5),60,-420,'#ffd27a');
 tag(t,PIECE-.2,STEP-.1,'SILL FLASHING FIRST',P(.6,.06,1.5),40,-400,'#ffd27a');
 tag(t,STEP+.3,28.8,'STEP FLASHING',P(FX+.006,.25,.3),-60,-420,'#ffffff');
 tag(t,TOP+.5,HEAD-.05,'WATER PILES UP HERE',P(0,.06,-FZ-.2),40,-420,BLU);
 tag(t,HEAD+.5,UNDER-.1,'HEAD FLASHING',P(.5,.3,-FZ-.01),40,-420,'#ffd27a');
 tag(t,UNDER+.1,34.7,'UNDER THE SHINGLES',P(-.4,.06,-1.6),-40,-420,'#ffd27a');
 chip(t,DRY,ROOF-.1,'DRY CEILING',330,GRN,54);
 const Q1=36.44,Q2=38.44,Q3=40.44,Q4=42.44,Q5=44.7;
 stat(rt,Q1,Q2-.05,'ROOF WORK?','TIE OFF, OR CALL A PRO',300,78,'#ffd27a');
 stat(rt,Q2,Q3-.05,'LADDER: 3 POINTS OF CONTACT','NO TOP STEP. NO POWER LINES.',300,62);
 stat(rt,Q3,Q4-.05,'CUTTING OR NAILING?','SAFETY GLASSES',300,80);
 stat(rt,Q4,Q5,'CUTTING A ROOF OPENING?','STRUCTURAL: CALL A PRO',300,66,'#ffb0a8');
}
function overYA(t){if(t<3.35){const a=cl((3.35-t)/.15);g.globalAlpha=a;tx('PICTURE THIS:',W/2,330,112,'#fff','center',1,900);if(t>1.7){g.globalAlpha=a*out((t-1.7)/.2);tx('CAULK ONLY.',W/2,470,120,OR,'center',1,900)}g.globalAlpha=1}
 chip(t,3.5,5.6,'ONE WINTER LATER',330,BLU,52);
 tag(t,5.7,7.85,'WATER GOT IN',P(-.25,-.72,FZ+.6),60,-330,BLU)}
window.isBlur=t=>false;
run(DUR,t=>state(window.MODE=='yta'?t:warp(t)),t=>over(window.MODE=='yta'?t:warp(t),t));window.isBlur=t=>false;
