// Chef Knife Short: gluey rice vs fluffy rice. Cartoon cutaway: electric cooktop + cut-open pot, rinse sieve over a glass bowl, serving bowls on a board, macro starch scene.
import {S,cam,THREE,W,H,M,box,add,std,cv,rnd,key,puffs} from './tbase.js';
import {cl,ss,lp,out,tx,shoot,run,g} from './tover.js';
const V3=THREE.Vector3,F=x=>x-Math.floor(x),PI=Math.PI;
S.environmentIntensity=.42;key.position.set(-5,11,9);key.color.set('#ffe6c8');key.intensity=2.3;key.target.position.set(0,1,0);key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.002;key.shadow.normalBias=.06;
Object.assign(key.shadow.camera,{left:-14,right:14,top:10,bottom:-6});key.shadow.camera.updateProjectionMatrix();
const CL=new THREE.Plane(new V3(0,0,-1),0);
const srgb=t=>{t.colorSpace=THREE.SRGBColorSpace;return t};
// ---- warm cream plaster wall, night window, pendant glow, herb shelf
{const t=srgb(cv(2400,1400,(q,w,h)=>{q.fillStyle='#efd9bb';q.fillRect(0,0,w,h);let sd=11;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<260;i++){const x=r()*w,y=r()*h,R=30+r()*120,gr=q.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,r()>.5?'rgba(255,240,215,.35)':'rgba(214,180,140,.22)');gr.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=gr;q.fillRect(x-R,y-R,2*R,2*R)}
 const I='#3a2a22',sh=(f,c)=>{q.beginPath();f();q.fillStyle=c;q.fill();q.strokeStyle=I;q.lineWidth=9;q.stroke()};
 sh(()=>q.roundRect(260,170,620,520,18),'#6b4a36');{const gr=q.createLinearGradient(0,200,0,660);gr.addColorStop(0,'#1d2b4f');gr.addColorStop(1,'#34497a');q.fillStyle=gr;q.fillRect(292,202,556,456);q.fillStyle='#fff6d8';q.beginPath();q.arc(720,300,34,0,7);q.fill();for(let i=0;i<14;i++){q.fillStyle='rgba(255,255,255,.7)';q.fillRect(300+r()*540,210+r()*300,4,4)}}sh(()=>q.rect(562,202,16,456),'#6b4a36');sh(()=>q.rect(292,420,556,16),'#6b4a36');
 const gl=q.createRadialGradient(1650,330,10,1650,330,520);gl.addColorStop(0,'rgba(255,214,140,.8)');gl.addColorStop(1,'rgba(255,214,140,0)');q.fillStyle=gl;q.fillRect(1100,0,1100,900);q.fillStyle=I;q.fillRect(1644,0,12,200);sh(()=>{q.moveTo(1540,300);q.lineTo(1760,300);q.lineTo(1700,200);q.lineTo(1600,200);q.closePath()},'#2f5c4a');
 sh(()=>q.rect(1250,640,950,30),'#7a5236');const J=[['#3f7a4a',120,1],['#c9683f',150,0],['#f6f0e4',110,0],['#3f7a4a',140,1],['#d9a441',130,0]];let x=1290;for(const[c,hh,pl]of J){if(pl){sh(()=>q.roundRect(x,640-70,120,70,10),'#c9683f');for(let k=0;k<7;k++){sh(()=>{q.ellipse(x+20+k*14,640-70-20-((k*37)%50),16,30,(k-3)*.3,0,7)},c)}}else{sh(()=>q.roundRect(x,640-hh,120,hh,16),c);sh(()=>q.roundRect(x+16,640-hh-24,88,28,8),'#6f5b4d')}x+=170}
 q.filter='blur(5px)';q.drawImage(q.canvas,0,0);q.filter='none'}));
 const p=add(S,new THREE.PlaneGeometry(64,37),new THREE.MeshBasicMaterial({map:t}),1,6,-12);p.castShadow=p.receiveShadow=false;p.userData.noInk=1}
// ---- counter: butcher block
const ctr=box(S,std({color:'#4a4f57'}),-16,18,-1.2,0,-5,4.5);box(S,std({color:'#7a5236'}),-16,18,-6,-1.2,3.6,4.5);
// ---- electric glass cooktop with a glowing ring
const TOP=new THREE.Group();S.add(TOP);box(TOP,std({color:'#1c2027'}),-3.2,3.2,0,.12,-3,3);
const glowM=new THREE.MeshBasicMaterial({color:'#2a2d34'});const ring=add(TOP,new THREE.RingGeometry(1.0,1.75,64),glowM,0,.125,0);ring.rotation.x=-PI/2;ring.castShadow=false;ring.receiveShadow=false;
const ring2=add(TOP,new THREE.RingGeometry(.35,.75,48),glowM,0,.125,0);ring2.rotation.x=-PI/2;ring2.castShadow=false;
const knob=add(TOP,new THREE.CylinderGeometry(.22,.22,.12,24),std({color:'#cfd8e0'}),2.6,.18,2.4);
const glowA=new THREE.Color('#2a2d34'),glowHi=new THREE.Color('#ff5a2a'),glowLo=new THREE.Color('#b8452a');
function heat(h){glowM.color.copy(glowA).lerp(h>.5?glowHi:glowLo,h>.5?1:h*2).lerp(glowHi,h>.5?0:0);if(h<=.5)glowM.color.copy(glowA).lerp(glowLo,h*2);else glowM.color.copy(glowLo).lerp(glowHi,(h-.5)*2);knob.rotation.y=-h*2.4}
// ---- cut-open vessel: lathe body clipped at z=0 + red cut profile
function vessel(pts,mat,cutM,par,seg=96){mat.clippingPlanes=[CL];mat.clipShadows=true;mat.side=THREE.DoubleSide;const o=add(par,new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg),mat);const sh=new THREE.Shape();pts.forEach((p,i)=>sh[i?'lineTo':'moveTo'](p[0],p[1]));const a=new THREE.Group();for(const s of[1,-1]){const m=add(a,new THREE.ShapeGeometry(sh),cutM,0,0,.004);m.scale.x=s;m.castShadow=false}cutM.side=THREE.DoubleSide;par.add(a);return{o,sec:a}}
const cutM=std({color:'#d8392c'});
function water(par,R,col,op=.5){const m=std({color:col,transparent:true,opacity:op,depthWrite:false,clippingPlanes:[CL],clipShadows:true});m.side=THREE.DoubleSide;const c=add(par,new THREE.CylinderGeometry(R,R,1,72,1),m);c.castShadow=false;
 const fm=std({color:col,transparent:true,opacity:op*.84,depthWrite:false});const f=add(par,new THREE.PlaneGeometry(2*R,1),fm,0,0,.002);f.castShadow=false;f.userData.noInk=1;
 const top=add(par,new THREE.PlaneGeometry(2*R,.05),std({color:'#e8f7ff'}),0,0,.003);top.castShadow=false;
 return{m,fm,set(y0,y1){const h=Math.max(.001,y1-y0);c.scale.y=f.scale.y=h;c.position.y=f.position.y=(y0+y1)/2;top.position.y=y1-.02;c.visible=f.visible=top.visible=y1-y0>.01}}}
// ---- rice grains: instanced ellipsoids
const rawC=new THREE.Color('#eee2c2'),ckC=new THREE.Color('#fff5de');
function taper(ge){const p=ge.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i),k=.62+.38*Math.sqrt(Math.max(0,1-z*z*.9));p.setX(i,p.getX(i)*k/Math.max(.35,Math.sqrt(Math.max(1e-4,1-z*z)))*Math.sqrt(Math.max(0,1-z*z)));p.setY(i,p.getY(i)*k/Math.max(.35,Math.sqrt(Math.max(1e-4,1-z*z)))*Math.sqrt(Math.max(0,1-z*z)))}ge.computeVertexNormals();return ge}
const grainGeo=new THREE.SphereGeometry(1,14,10);
function grains(par,n,col,perI=true,clip=false){const m=std({color:col});if(clip){m.clippingPlanes=[CL]}const o=new THREE.InstancedMesh(grainGeo,m,n);o.frustumCulled=false;o.castShadow=o.receiveShadow=true;if(perI)o.userData.perI=1;par.add(o);return o}
const Mx=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=new V3(),Sc=new V3();
const GR=.062,GL=.19; // grain radius and half-length
function setG(o,i,x,y,z,rx,ry,rz,s=1,sl=1){E.set(rx,ry,rz);Q.setFromEuler(E);P.set(x,y,z);Sc.set(GR*s,GR*s,GL*s*sl);o.setMatrixAt(i,Mx.compose(P,Q,Sc))}
// =============== POT on the cooktop (x=0) ===============
const POT=new THREE.Group();S.add(POT);POT.position.set(0,.12,0);const potM=std({color:'#2e5c8a'});
vessel([[0,0],[1.85,0],[1.92,0],[2.02,.1],[2.02,1.75],[2.1,1.79],[2.1,1.85],[1.94,1.85],[1.94,.22],[1.88,.16],[1.8,.16],[0,.16]],potM,cutM,POT);
for(const s of[-1,1]){const h=add(POT,new THREE.TorusGeometry(.32,.08,10,24,PI),std({color:'#3a4152'}),s*2.05,1.5,0);h.rotation.set(PI/2,0,s>0?-PI/2:PI/2)}
const pw=water(POT,1.93,'#7cc7ff');
// rice filler (back half) + front face behind the front grains
const riceM=std({color:'#eee2c2'});const fillG=new THREE.Group();POT.add(fillG);
const fillC=add(fillG,new THREE.CylinderGeometry(1.88,1.88,1,64,1,false,PI/2,PI),riceM,0,.5,0);fillC.castShadow=false;
const fillF=add(fillG,new THREE.PlaneGeometry(3.72,1),riceM,0,.5,-.13);fillF.castShadow=false;fillF.userData.ink=fillC.userData.ink=.31;
const fillT=add(fillG,new THREE.CircleGeometry(1.88,64,0,PI),riceM,0,1,0);fillT.rotation.x=-PI/2;fillT.userData.ink=.31;fillT.castShadow=false;
const NP=480,potG=grains(POT,NP,'#fffcf3',false,true);potG.userData.ink=.31;const PD=[];
for(let i=0;i<NP;i++){let x,z,h,top=i>=270;for(;;){x=(rnd()*2-1)*1.8;z=top?-.05-rnd()*1.7:-.05-rnd()*.1;if(x*x+z*z<1.8*1.8)break}h=top?1:.03+rnd()*.94;PD.push({x,z,h,top,ry:rnd()*PI,rx:(rnd()-.5)*.5,rz:(rnd()-.5)*.6,d:rnd(),fx:(rnd()-.5)*1.4,fz:(rnd()-.5)*1.4,fy:rnd()})}
// state: fill 0..1 (rice poured in), k cook 0..1, fl fluff 0..1 per grain via func
function potRice(on,fill,k,flf=null,fork=null){fillG.visible=potG.visible=on&&fill>.001;if(!on)return;const topY=.16+lp(.5,.78,k);const sw=lp(.86,1.08,k);riceM.color.copy(rawC).lerp(ckC,k);potG.material.color.copy(rawC).lerp(ckC,k);
 const hh=Math.max(.001,(topY-.2)*ss((fill-.3)*1.5));fillC.scale.y=fillF.scale.y=hh;fillC.position.y=fillF.position.y=.16+hh/2;fillT.position.y=.16+hh;fillG.visible=hh>.02;
 for(let i=0;i<NP;i++){const d=PD[i];const land=ss((fill*1.6-d.d*.6));let y=.16+.05+d.h*(topY-.24);y+=(1-land)*7;let rx=d.rx,rz=d.rz,ry=d.ry,lift=0;
  if(flf&&d.top){const f=flf(d.x);lift=f*(.06+.12*d.fy);rx+=f*d.fx;rz+=f*d.fz}
  if(fork&&d.top){const dx=d.x-fork.x;const w=Math.exp(-dx*dx/.08)*fork.a;lift+=w*.22;rx+=w*1.2}
  setG(potG,i,d.x,y+lift,d.z,rx,ry,rz,sw*1.35,1)}potG.instanceMatrix.needsUpdate=true}
const NH=16,holes=new THREE.InstancedMesh(new THREE.CylinderGeometry(1,1,.02,20),std({color:'#cdb98f'}),NH);holes.frustumCulled=false;holes.castShadow=false;POT.add(holes);const HD=[...Array(NH)].map(()=>{let x,z;do{x=(rnd()*2-1)*1.6;z=-.25-rnd()*1.45}while(x*x+z*z>1.6*1.6);return{x,z,s:.06+.05*rnd(),d:rnd()}});
function steamHoles(k){holes.visible=k>0;for(let i=0;i<NH;i++){const d=HD[i],q=ss((k-d.d*.5)/.5);P.set(d.x,.16+.78+.045,d.z);Sc.set(d.s*q+1e-4,1,d.s*q*.8+1e-4);Q.identity();holes.setMatrixAt(i,Mx.compose(P,Q,Sc))}holes.instanceMatrix.needsUpdate=true}
const lid=new THREE.Group();POT.add(lid);{const lm=std({color:'#d6eef8',transparent:true,opacity:.38,depthWrite:false});vessel([[0,.42],[.25,.41],[1.1,.3],[1.9,.08],[2.08,0],[2.08,-.06],[1.98,-.06],[1.9,.02],[1.1,.24],[.25,.35],[0,.36]],lm,std({color:'#cfd8e0'}),lid);const rm2=std({color:'#cfd8e0'});rm2.clippingPlanes=[CL];const rr=add(lid,new THREE.TorusGeometry(2.04,.06,8,64),rm2,0,-.02,0);rr.rotation.x=PI/2}
{const km=std({color:'#3a4152'});add(lid,new THREE.CylinderGeometry(.24,.3,.3,24),km,0,.5,0);add(lid,new THREE.SphereGeometry(.24,20,10,0,2*PI,0,PI/2),km,0,.65,0)}
const NB=70,bub=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,10),std({color:'#eaf8ff'}),NB);bub.frustumCulled=false;bub.castShadow=false;POT.add(bub);
const BD=[...Array(NB)].map(()=>({x:(rnd()*2-1)*1.7,z:-.05-rnd()*1.5,p:rnd(),v:rnd(),s:rnd()}));
function bubbles(t,bo,y0,top){for(let i=0;i<NB;i++){const d=BD[i],k=F(t*(.9+.8*d.v)+d.p);if(bo<=0||d.s>bo||top-y0<.05){Sc.setScalar(1e-4);P.set(0,-50,0)}else{P.set(d.x+.05*Math.sin(t*7+i),lp(y0,top-.05,k),d.z);Sc.setScalar((.035+.05*d.s)*(.6+.6*k))}Q.identity();bub.setMatrixAt(i,Mx.compose(P,Q,Sc))}bub.instanceMatrix.needsUpdate=true}
const stream=add(S,new THREE.CylinderGeometry(.09,.065,1,18),std({color:'#8fd0ff',transparent:true,opacity:.72}));stream.castShadow=false;
const drip=add(S,new THREE.CylinderGeometry(.05,.035,1,12),std({color:'#f2efe6',transparent:true,opacity:.8}));drip.castShadow=false;
const rip=[0,1].map(()=>{const m=add(S,new THREE.TorusGeometry(1,.018,6,40),std({color:'#ffffff',transparent:true,opacity:.8}));m.rotation.x=PI/2;m.castShadow=false;m.userData.noInk=1;m.visible=false;return m});
const smk=puffs(60,'#ffffff');
function steam(t,am,x0,y0,w,rise=2,z0=-.6){smk.forEach((s,i)=>{const u=s.userData,k=F(t*(.35+.3*u.w)+u.p);s.visible=am>0&&u.q<am;s.position.set(x0+(u.w*2-1)*w+.2*Math.sin(t*2+i),y0+k*rise,z0+u.q*.8);s.scale.setScalar((.5+.8*k)*u.sz);s.material.opacity=.26*Math.sin(PI*Math.pow(k,.7))})}
// pitcher, salt shaker, falling rice + salt, fork
const JUG=new THREE.Group();S.add(JUG);{const jm=std({color:'#e9775a'});jm.side=THREE.DoubleSide;add(JUG,new THREE.LatheGeometry([[0,0],[.55,0],[.6,.1],[.6,1.1],[.66,1.18]].map(p=>new THREE.Vector2(...p)),40),jm);const h=add(JUG,new THREE.TorusGeometry(.32,.07,10,24,PI),jm,-.62,.6,0);h.rotation.z=PI/2}
const SALT=new THREE.Group();S.add(SALT);{add(SALT,new THREE.CylinderGeometry(.28,.3,.9,24),std({color:'#f4f1ea'}),0,0,0);add(SALT,new THREE.CylinderGeometry(.29,.29,.22,24),M.ss,0,.55,0)}
const NS=60,saltI=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),std({color:'#ffffff'}),NS);saltI.frustumCulled=false;saltI.castShadow=false;S.add(saltI);const SD=[...Array(NS)].map(()=>({p:rnd(),x:(rnd()-.5)*.3,z:(rnd()-.5)*.3}));
function salt(t,a,b){const on=t>a-.5&&t<b+.6;SALT.visible=on;if(!on){saltI.visible=false;return}const e=ss((t-(a-.5))/.4)*(1-ss((t-b-.1)/.4));SALT.position.set(.55,lp(7,3.3,e),-.7);SALT.rotation.set(0,0,lp(0,2.5,ss((t-a+.2)/.3))*(1-ss((t-b)/.3))+.12*Math.sin(t*26)*cl((t-a)/.1)*cl((b-t)/.1));
 saltI.visible=true;SALT.updateMatrixWorld();const mo=SALT.localToWorld(new V3(0,.66,0));for(let i=0;i<NS;i++){const d=SD[i],k=F(t*1.6+d.p);const live=t>a&&t<b+.5&&(t-a)>k*.6;if(!live){Sc.setScalar(1e-4);P.set(0,-50,0)}else{P.set(mo.x+d.x,lp(mo.y,.9,k),mo.z+d.z);Sc.setScalar(.035)}Q.identity();saltI.setMatrixAt(i,Mx.compose(P,Q,Sc))}saltI.instanceMatrix.needsUpdate=true}
function mkFork(par,sc=1){const G=new THREE.Group();par.add(G);const fm=std({color:'#d7dee6'});const hd=add(G,new THREE.CylinderGeometry(.17,.12,2.2,20),fm,0,1.85,0);hd.scale.z=.35;const cap=add(G,new THREE.SphereGeometry(.17,20,10),fm,0,2.95,0);cap.scale.z=.35;
 const nk=add(G,new THREE.CylinderGeometry(.11,.07,.5,16),fm,0,.55,0);nk.scale.z=.45;const hb=add(G,new THREE.BoxGeometry(.56,.2,.07),fm,0,.24,0);const sh2=add(G,new THREE.CylinderGeometry(.28,.28,.07,24,1,false,0,PI),fm,0,.33,0);sh2.rotation.set(PI/2,0,0);sh2.scale.y=1;
 for(let i=0;i<4;i++){const x=-.21+i*.14;add(G,new THREE.BoxGeometry(.075,.62,.07),fm,x,-.17,0);const tp=add(G,new THREE.ConeGeometry(.038,.1,10),fm,x,-.53,0);tp.rotation.x=PI}G.scale.setScalar(sc);return G}
const FORK=mkFork(S,1.05);
// =============== SIEVE over a glass bowl (x=-7) ===============
const SV=new THREE.Group();S.add(SV);SV.position.set(-7,0,0);
const gbM=std({color:'#cfe9f5',transparent:true,opacity:.35,depthWrite:false});gbM.side=THREE.DoubleSide;const gb=add(SV,new THREE.LatheGeometry([[0,0],[1.1,0],[1.7,1.3],[1.76,1.36],[1.7,1.36],[1.06,.08],[0,.08]].map(p=>new THREE.Vector2(...p)),64),gbM);gb.castShadow=false;
const bwM=std({color:'#f2efe6',transparent:true,opacity:.9,depthWrite:false});bwM.side=THREE.DoubleSide;const bw=add(SV,new THREE.LatheGeometry([[0,.09],[1.07,.09],[1.55,1.0],[0,1.0]].map(p=>new THREE.Vector2(...p)),64),bwM);bw.castShadow=false;bw.userData.noInk=1;
const meshT=cv(256,256,(q,w,h)=>{q.clearRect(0,0,w,h);q.strokeStyle='#9aa6b2';q.lineWidth=5;for(let i=0;i<=w;i+=16){q.beginPath();q.moveTo(i,0);q.lineTo(i,h);q.stroke();q.beginPath();q.moveTo(0,i);q.lineTo(w,i);q.stroke()}});meshT.repeat.set(5,3);
const svM=std({map:meshT,transparent:true});svM.alphaTest=.4;svM.side=THREE.DoubleSide;const SVB=new THREE.Group();SV.add(SVB);SVB.position.y=2.0;
{const pts=[];for(let i=0;i<=16;i++){const a=i/16*PI/2;pts.push(new THREE.Vector2(Math.max(.001,1.3*Math.sin(a)),-1.05*Math.cos(a)))}const s=add(SVB,new THREE.LatheGeometry(pts,48),svM);s.castShadow=false;s.userData.noInk=1;
 const rm=add(SVB,new THREE.TorusGeometry(1.3,.06,10,64),M.ss);rm.rotation.x=PI/2;const hd=add(SVB,new THREE.CylinderGeometry(.08,.08,4,12),M.ss,-3.2,.15,0);hd.rotation.z=PI/2-.08;
 for(const s2 of[1]){const e=add(SVB,new THREE.BoxGeometry(.5,.08,.2),M.ss,1.45,-.02,0)}}
const NSV=420,svG=grains(SVB,NSV,'#e3dcc4',true);
{let i=0;while(i<NSV){const x=(rnd()*2-1)*1.15,y=-1.0+rnd()*.62,z=(rnd()*2-1)*1.15;const rr=Math.hypot(x,z),ry=1.3*Math.sqrt(Math.max(0,1-(y/1.05)**2))-.08;if(rr>ry)continue;setG(svG,i,x,y,z,(rnd()-.5)*.6,rnd()*PI,(rnd()-.5)*.6,.95);i++}svG.instanceMatrix.needsUpdate=true}
const FAU=new THREE.Group();S.add(FAU);{const fm=M.ss;add(FAU,new THREE.CylinderGeometry(.15,.17,.36,24),fm,0,.18,0);const arm=add(FAU,new THREE.CylinderGeometry(.13,.13,3,20),fm,-1.5,.42,0);arm.rotation.z=PI/2;add(FAU,new THREE.SphereGeometry(.15,20,12),fm,0,.42,0);add(FAU,new THREE.CylinderGeometry(.2,.2,.08,24),std({color:'#9aa6b2'}),0,.02,0)}
const splash=puffs(14,'#dff3ff');
function splashAt(t,x,y,z,on){rip.forEach((m,i)=>{const k=F(t*1.5+i*.5);m.visible=on;m.position.set(x,y+.01,z);m.scale.set(.12+.5*k,.12+.5*k,1);m.material.opacity=.8*(1-k)});splash.forEach((s,i)=>{const u=s.userData,k=F(t*1.8+u.p);s.visible=on;if(!on)return;const a=u.w*6.283;s.position.set(x+Math.cos(a)*.45*k,y+.35*Math.sin(PI*k),z+Math.sin(a)*.3*k);s.scale.setScalar(.1+.16*u.sz);s.material.opacity=.55*(1-k)})}
const milky=new THREE.Color('#f2efe6'),clear=new THREE.Color('#aee0fb');
function rinse(t,a,clr){// clr 0 milky .. 1 nearly clear
 bwM.color.copy(milky).lerp(clear,clr);bwM.opacity=lp(.9,.42,clr);drip.material.color.copy(milky).lerp(clear,clr);drip.material.opacity=lp(.85,.5,clr);
 const fo=ss((t-a)/.35);FAU.visible=true;FAU.position.set(-7-.15-2.5*(1-fo),4.6,-.2);const on=t>a+.3;stream.visible=on;const y1=2.0-.35;stream.scale.y=4.6-y1;stream.position.set(-7-.15,(4.6+y1)/2,-.2);stream.scale.x=stream.scale.z=1+.1*Math.sin(t*29);
 drip.visible=on;drip.scale.y=(2.0-1.05)-1.0;drip.position.set(-7,(0.95+1.0)/2,0);splashAt(t,-7,1.0,0,on);
 svG.material.color.copy(rawC).lerp(new THREE.Color('#f1ecdc'),clr*.5)}
// =============== BOWLS on a board (x=7) ===============
const BRD=new THREE.Group();S.add(BRD);BRD.position.set(7,0,0);box(BRD,std({color:'#b98152'}),-3.2,3.2,0,.26,-2,2);
const bowlM=std({color:'#263140'});const bowlIn=std({color:'#3a4656'});
function bowl(x){const G=new THREE.Group();BRD.add(G);G.position.set(x,.26,0);const o=add(G,new THREE.LatheGeometry([[0,0],[.62,0],[.68,.06],[1.18,.78],[1.24,.84]].map(p=>new THREE.Vector2(...p)),64),bowlM);const i=add(G,new THREE.LatheGeometry([[0,.12],[.62,.12],[1.14,.8],[1.2,.84]].map(p=>new THREE.Vector2(...p)),64),bowlIn);i.material.side=THREE.BackSide;o.userData.ink=i.userData.ink=.7+x*.01;return G}
const GB=bowl(-1.45),FB=bowl(1.45);
// glue mound: one ink id for paste + grains so it reads as one clump
const pasteM=std({color:'#f3ead2'});const gd=add(GB,new THREE.SphereGeometry(1.08,48,24,0,2*PI,0,PI/2),pasteM,0,.55,0);gd.scale.y=.55;gd.userData.ink=.42;{const p=gd.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.05*Math.sin(x*7.1+z*3.3)*Math.cos(z*6.3-x*2.1)+.03*Math.sin(x*13+z*11);p.setXYZ(i,x*k,y*k,z*k)}gd.geometry.computeVertexNormals()}
const NGB=240,gG=grains(GB,NGB,'#fbf1d8',false);gG.userData.ink=.42;
{for(let i=0;i<NGB;i++){const u=rnd(),th=rnd()*2*PI,ph=Math.acos(1-u*.98);const n=new V3(Math.sin(ph)*Math.cos(th),Math.cos(ph),Math.sin(ph)*Math.sin(th));const p=n.clone().multiply(new V3(1.08,.55*1.08,1.08)).multiplyScalar(.955);setG(gG,i,p.x,.55+p.y,p.z,(rnd()-.5)*.4,rnd()*PI,(rnd()-.5)*.4,1.08,.9)}gG.instanceMatrix.needsUpdate=true}
const glob=[...Array(12)].map((_,i)=>{const a=i/12*2*PI*1.7+.3,r=.2+.6*(i%4)/3;const o=add(GB,new THREE.SphereGeometry(.16,16,10),std({color:'#fbf9f2'}),Math.cos(a)*r,.55+.55*1.08*Math.sqrt(Math.max(0,1-(r/1.08)**2))+.0,Math.sin(a)*r);o.scale.set(.8+.4*(i%2),.22,.6);o.material.color.set('#ffffff');o.userData.ink=.42;return o});
// fluffy mound: separate grains, each outlined
const fcore=add(FB,new THREE.SphereGeometry(.98,40,20,0,2*PI,0,PI/2),std({color:'#fff6e4'}),0,.55,0);fcore.userData.ink=.66;fcore.scale.y=.52;
const NFB=430,fG=grains(FB,NFB,'#fffaf0',false);fG.userData.ink=.66;
{for(let i=0;i<NFB;i++){const u=rnd(),th=rnd()*2*PI,ph=Math.acos(1-u*.97);const n=new V3(Math.sin(ph)*Math.cos(th),Math.cos(ph),Math.sin(ph)*Math.sin(th));const p=n.clone().multiply(new V3(1.0,.56,1.0)).multiplyScalar(1+.06*rnd());setG(fG,i,p.x,.55+p.y,p.z,(rnd()-.5)*2.2,rnd()*PI,(rnd()-.5)*2.2,1.0)}fG.instanceMatrix.needsUpdate=true}
const GF=mkFork(GB,.9);
function glueFork(t0,t){const k=ss((t-t0)/.35);GF.position.set(.12,lp(4.5,1.36,k),.15);GF.rotation.set(-.1,.25,.07)}
// =============== MACRO: starch on grains (x=40) ===============
const MAC=new THREE.Group();S.add(MAC);MAC.position.set(40,0,0);
{const bt=srgb(cv(512,512,(q,w,h)=>{const gr=q.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#cfe6ee');gr.addColorStop(.55,'#e9e4d4');gr.addColorStop(1,'#e3c79b');q.fillStyle=gr;q.fillRect(0,0,w,h)}));const bp=add(MAC,new THREE.PlaneGeometry(30,30),new THREE.MeshBasicMaterial({map:bt}),0,1,-4);bp.userData.noInk=1;bp.castShadow=bp.receiveShadow=false}
const bigM=std({color:'#f3e6c6'});const BIG=[[-1.05,.15,0,1.72],[.95,.3,-.1,1.38],[0,.95,-.35,1.62],[-1.75,1.0,-.6,1.15],[1.6,1.15,-.45,1.95],[-.25,-.55,-.25,1.5],[1.05,-.5,-.55,1.8]];
const bigGeo=taper(new THREE.SphereGeometry(1,48,24));
const bigG=BIG.map(([x,y,z,yaw])=>{const o=add(MAC,bigGeo,bigM,x,y,z);o.scale.set(.33,.33,1.38);o.rotation.set(.12,yaw,0);o.updateMatrix();return o});
const filmM=std({color:'#fffaf0',transparent:true,opacity:0,depthWrite:false});const films=bigG.map(b=>{const o=add(MAC,bigGeo,filmM,b.position.x,b.position.y,b.position.z+.02);o.scale.set(.33*1.16,.33*1.16,1.38*1.04);o.rotation.copy(b.rotation);o.userData.noInk=1;o.castShadow=false;return o});
const NK=170,speck=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),std({color:'#ffffff'}),NK);speck.frustumCulled=false;MAC.add(speck);const KD=[];
{let i=0;while(i<NK){const b=bigG[i%BIG.length];const a=rnd()*2*PI,z=(rnd()*2-1)*.85,c0=Math.sqrt(1-z*z),k=(.62+.38*Math.sqrt(1-z*z*.9))*1.04;const lp0=new V3(Math.cos(a)*k,Math.sin(a)*k,z);const w=lp0.applyMatrix4(b.matrix);if(w.z<b.position.z+.05){continue}KD.push({p:w,s:.025+.03*rnd(),d:rnd()});i++}}
const brM=std({color:'#fbf7ee',transparent:true,opacity:.82});const BR=[];
for(let i=0;i<bigG.length;i++)for(let j=i+1;j<bigG.length;j++){const A=bigG[i].position,B=bigG[j].position,d=A.distanceTo(B);if(d<1.45){const o=add(MAC,new THREE.SphereGeometry(1,24,14),brM,(A.x+B.x)/2,(A.y+B.y)/2,Math.max(A.z,B.z)+.25);o.quaternion.setFromUnitVectors(new V3(0,1,0),B.clone().sub(A).normalize());o.userData={ink:.55,L:d*.62};BR.push(o)}}
function macro(t,melt){for(let i=0;i<NK;i++){const d=KD[i];const s=d.s*(1-ss((melt-d.d*.4)/.6));P.copy(d.p);Sc.setScalar(Math.max(1e-4,s));Q.identity();speck.setMatrixAt(i,Mx.compose(P,Q,Sc))}speck.instanceMatrix.needsUpdate=true;
 filmM.opacity=.42*ss(melt/.6);films.forEach(f=>f.visible=melt>.02);BR.forEach((o,i)=>{const k=ss((melt-.2-i*.04)/.65);o.visible=k>.01;o.scale.set(.24*k+.001,o.userData.L*k+.001,.18*k+.001)});bigM.color.set('#f3e6c6').lerp(new THREE.Color('#fbf1da'),melt)}
// =============== overlays ===============
function fadeA(t,a,b){return Math.min(out((t-a)/.16),cl((b-t)/.12))}
const big=(s,x,y,z,c)=>tx(s,x,y,z,c,'center');
function title(t,a,b,ls){if(t<a||t>b)return;const q=a<=0?cl((b-t)/.12):fadeA(t,a,b);ls.forEach(l=>{if(t>=(l[5]??a)){const k=l[5]?out((t-l[5])/.16):1;g.globalAlpha=q*k;big(l[0],l[1],l[2]+(1-k)*24,l[3],l[4])}});g.globalAlpha=1}
function pill(t,a,b,s,x,y,z,bg,fg='#fff'){if(t<a||t>b)return;const k=fadeA(t,a,b);g.globalAlpha=k;g.font=`400 ${z}px Anton,sans-serif`;const w=g.measureText(s).width+z*1.0;g.fillStyle=bg;g.strokeStyle='#1d2733';g.lineWidth=z*.07;g.beginPath();g.roundRect(x-w/2,y-z*1.02,w,z*1.42,z*.3);g.fill();g.stroke();g.fillStyle=fg;g.textAlign='center';g.textBaseline='alphabetic';g.fillText(s,x,y);g.globalAlpha=1}
const stp=(t,n,a,b,L,y=270)=>{if(t<a||t>b)return;pill(t,a,b,n,W/2,y,86,'#c0392b');L.forEach((l,i)=>{const e=L[i+1]?L[i+1][0]:0;if(t<l[0]||(e&&t>=e))return;const k=i?out((t-l[0])/.16):1;pill(t,i?l[0]-.3:l[0],e?e+.3:b,l[1],W/2,y+164,(l[2]||124)*(.9+.1*k),'#fff3dc','#1d2733')})};
const clock=(t,a,b,m,x=W/2,y=1660)=>{if(t<a||t>b)return;const k=fadeA(t,a,b),u=cl((t-a)/(b-a-.25));g.save();g.globalAlpha=k;g.fillStyle='#fff3dc';g.strokeStyle='#1d2733';g.lineWidth=10;g.beginPath();g.arc(x-150,y,100,0,7);g.fill();g.stroke();g.fillStyle='#e5382c';g.beginPath();g.moveTo(x-150,y);g.arc(x-150,y,80,-PI/2,-PI/2+u*2*PI);g.closePath();g.fill();g.restore();g.globalAlpha=k;tx(m,x-20,y+38,110,'#fff');g.globalAlpha=1};
const mark=(t,a,x,y,ok)=>{const k=out((t-a)/.2);if(t<a)return;g.save();g.translate(x,y);g.scale(k,k);g.fillStyle=ok?'#2f9e5b':'#e5382c';g.strokeStyle='#1d2733';g.lineWidth=8;g.beginPath();g.arc(0,0,62,0,7);g.fill();g.stroke();g.strokeStyle='#fff';g.lineWidth=18;g.lineCap='round';g.lineJoin='round';g.beginPath();if(ok){g.moveTo(-28,2);g.lineTo(-8,24);g.lineTo(30,-22)}else{g.moveTo(-22,-22);g.lineTo(22,22);g.moveTo(22,-22);g.lineTo(-22,22)}g.stroke();g.restore()};
const scr=p=>{const v=new V3(...p).project(cam);return[(v.x+1)*W/2,(1-v.y)*H/2]};
function ptr(t,a,b,s,p,dx,dy,col='#fff'){if(t<a||t>b)return;const[x,y]=scr(p),u=out((t-a)/.28);g.globalAlpha=fadeA(t,a,b);g.strokeStyle='#1d2733';g.lineWidth=8;g.lineCap='round';g.fillStyle='#1d2733';g.beginPath();g.arc(x,y,13,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x,y,7,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.moveTo(x+dx*.08,y+dy*.08);g.lineTo(x+dx*u,y+dy*u);g.stroke();if(u>.6){pill(t,a+.15,b,s,W/2,y+dy-10,92,'#fff3dc','#1d2733')}g.globalAlpha=1}
// =============== states ===============
function reset(){flagsOff();steamHoles(0);heat(0);lid.visible=false;bub.visible=false;stream.visible=drip.visible=false;smk.forEach(s=>s.visible=false);potRice(false);pw.set(.16,.16);GF.position.set(.12,1.36,.15);GF.rotation.set(-.1,.25,.07)}
function flagsOff(){JUG.visible=FAU.visible=SALT.visible=FORK.visible=false;saltI.visible=false;splash.forEach(s=>s.visible=false);rip.forEach(m=>m.visible=false)}
const RAWTOP=.16+.5,WTR=RAWTOP+.55; // raw rice top, water level after filling
const C2=(p,l)=>[p,l];const DUR=34.6;const AT=t=>t>=9.99&&t<27.3?t+.26:t;
function THEN(t){// rice pours in, water, salt, boil
 const fill=1;potRice(true,fill,0);
 const j=ss((t-10.22)/.4)*(1-ss((t-12.3)/.45));JUG.visible=j>0;JUG.position.set(-3.1+.57*j,lp(8,3.35,j),-.15);JUG.rotation.set(0,0,-1.75*ss((t-10.45)/.35)*(1-ss((t-12.25)/.3)));
 const f=ss((t-10.6)/1.6);const wt=lp(.16,WTR,f);pw.set(.16,wt);const pour=t>10.62&&t<12.3;stream.visible=pour;if(pour){JUG.updateMatrixWorld();const sp=JUG.localToWorld(new V3(.64,1.16,0));const y1=.12+wt;stream.scale.y=sp.y-y1;stream.position.set(sp.x,(sp.y+y1)/2,-.15);stream.scale.x=stream.scale.z=1+.12*Math.sin(t*31)}splashAt(t,stream.position.x,.12+wt,-.15,pour);
 salt(t,13.95,14.6);const h=ss((t-14.9)/.5);heat(h);bub.visible=true;bubbles(t,ss((t-15.3)/.6),RAWTOP+.05,WTR);steam(t,ss((t-15.4)/.8)*.8,0,.12+WTR+.2,1.4,2.2)}
function NEXT(t){const k=ss((t-18.0)/7.5);const wt=lp(WTR,RAWTOP+.1,ss((t-17.8)/7))*1;potRice(true,1,k);pw.set(.16,Math.max(.2,wt-k*.1));
 lid.visible=true;lid.position.y=lp(5.5,1.87,ss((t-17.0)/.45));const h=t<17.9?1:lp(1,.32,ss((t-17.9)/.5));heat(h);bub.visible=true;bubbles(t,t<17.9?1:.25,.9,wt+.12);steam(t,.22,.3,2.5,.25,1.1)}
function AFTER(t){const k=ss((t-18.0)/7.5);const wt=lp(WTR,RAWTOP+.1,ss((t-17.8)/7));potRice(true,1,k);pw.set(.16,Math.max(.2,wt-.1*k-.2*ss((t-23)/3)));lid.visible=true;lid.position.y=1.87;heat(lp(.32,0,ss((t-23.6)/.6)));bub.visible=true;bubbles(t,.25*(1-ss((t-23.8)/1)),.9,wt+.12);steam(t,lp(.22,.08,ss((t-24)/2)),.3,2.5,.25,1.1)}
function FIN(t){const f0=28.35,f1=30.0;const fx=lp(-1.5,1.5,ss((t-f0)/(f1-f0)));const flf=x=>ss((t-(f0+(f1-f0)*((x+1.5)/3)))/.3)*cl((t-f0)*5);
 const fa=ss((t-28.0)/.35)*(1-ss((t-30.05)/.35));potRice(true,1,1,flf,{x:fx,a:fa});pw.set(.16,.16);const lu=ss((t-27.45)/.7);lid.visible=lu<1;lid.position.set(lp(0,-7,lu),lp(1.87,2.3,lu),0);lid.rotation.z=lu*.15;
 FORK.visible=fa>0;FORK.position.set(fx,.12+lp(6,.8,fa),-.6);FORK.rotation.set(0,-.35,-.3+.22*Math.sin((t-f0)*5));steam(t,lp(.9,.35,ss((t-27.9)/1.2)),0,1.3,1.2,2.0)}
const FF=mkFork(FB,.9);FF.visible=false;
function topple(t,t0){FF.visible=t0!=null&&t>t0;if(!FF.visible)return;const d=ss((t-t0)/.3);const q=cl((t-t0-.4)/.5);const e=q*q;FF.position.set(.05+.2*e,lp(4.5,1.36,d)-.2*e,.12);FF.rotation.set(-.1,.2,-.78*e)}
function END(t,t0=null){glueFork(-9,t);topple(t,t0);steam(t,.45,8.45,1.6,.7,1.6,-.2)}
const SH=[
 [0,2.0,C2([5.3,4.6,6.9],[5.55,1.5,.1]),C2([5.4,4.0,5.9],[5.55,1.4,.1]),'',t=>{glueFork(0,t)}],
 [2.0,4.85,C2([40,1.0,8.2],[40,.45,0]),C2([40,.9,7.2],[40,.45,0]),'',t=>{macro(t,ss((t-3.55)/1.0));bub.visible=false}],
 [4.85,6.55,C2([8.45,4.2,6.2],[8.45,1.1,0]),C2([8.45,3.8,5.4],[8.45,1.05,0]),'',t=>{END(t)}],
 [6.55,10.25,C2([-6.6,4.4,9.0],[-7,1.6,0]),C2([-6.8,4.1,8.0],[-7,1.55,0]),'',t=>{rinse(t,6.3,ss((t-7.6)/2.2)*.88)}],
 [10.25,16.5,C2([2.8,4.4,12.6],[0,1.3,0]),C2([2.3,4.0,11.4],[0,1.25,0]),'',THEN],
 [16.5,22.6,C2([-3.0,4.3,12.4],[0,1.3,0]),C2([-2.5,3.9,11.0],[0,1.2,0]),'',NEXT],
 [22.6,27.56,C2([.3,8.0,9.8],[0,.9,-.6]),C2([.2,7.5,9.0],[0,.9,-.6]),'',AFTER],
 [27.3,30.6,C2([1.2,5.4,11.4],[0,1.2,0]),C2([.8,5.0,10.4],[0,1.1,0]),'',FIN],
 [30.6,DUR+.5,C2([7,7.2,18.6],[7,1.6,0]),C2([7,6.9,17.8],[7,1.55,0]),'',t=>{END(t,30.75)}]];
function play(t0){const t=AT(t0);const k=SH.find(s=>t>=s[0]&&t<s[1])||SH[SH.length-1];reset();k[5](t);shoot([[k[0],k[1],k[2],k[3],k[4]]],t);
 const L=new V3(0,0,-1).applyQuaternion(cam.quaternion),d=k[2][0].map((v,i)=>v-k[2][1][i]),dist=Math.hypot(...d);const look=cam.position.clone().addScaledVector(L,dist);
 cam.position.lerp(look,.1);const up=new V3(0,1,0).applyQuaternion(cam.quaternion);cam.position.addScaledVector(up,.07*dist);cam.updateMatrixWorld()}
window.PLAY=play;
if(!window.YT)run(DUR,play,t=>{
 title(t,0,1.95,[['RICE TURNING',W/2,300,140,'#fff'],['TO GLUE?',W/2,500,200,'#ffc14d']]);
 if(t>=2.0&&t<2.5){const u=out((t-2.0)/.45);g.save();g.globalAlpha=1-u;g.strokeStyle='#fff';g.lineWidth=18;g.beginPath();g.arc(W/2,H*.55,lp(120,1300,u),0,7);g.stroke();g.strokeStyle='#1d2733';g.lineWidth=6;g.beginPath();g.arc(W/2,H*.55,lp(120,1300,u)+12,0,7);g.stroke();g.restore()}
 ptr(t,1.95,3.7,'LOOSE STARCH',[40+KD[7].p.x,KD[7].p.y,KD[7].p.z],0,-420);
 ptr(t,3.3,4.8,'TURNS TO PASTE',[40+BR[0].position.x,BR[0].position.y,BR[0].position.z],0,-420,'#ffc14d');
 title(t,5.0,6.3,[['DO THIS',W/2,380,190,'#ffc14d']]);
 stp(t,'FIRST',6.54,9.95,[[6.54,'RINSE IN COLD WATER',110],[8.92,'TILL NEARLY CLEAR',116]]);
 if(t>7.35&&t<9.95)pill(t,7.35,9.95,"BAG SAYS DON'T RINSE? SKIP THIS STEP",W/2,610,62,'rgba(20,24,30,.86)','#fff');
 {const u=t>=9.99&&t<27.3?t+.26:-1;
 stp(u,'THEN',10.27,16.45,[[10.27,'ADD THE WATER THE BAG SAYS',84],[12.32,'A LITTLE LESS IF RINSED',106],[13.84,'PINCH OF SALT'],[14.94,'BRING TO A BOIL',116]]);
 stp(u,'NEXT',16.62,22.55,[[16.62,'LID ON, HEAT LOW',116],[20.58,'NO STIRRING, NO PEEKING',96]]);clock(u,19.04,20.5,'15-20 MIN');
 stp(u,'AFTER THAT',22.9,27.5,[[22.9,'HEAT OFF, LID ON',116],[25.92,'REST 10 MIN']]);clock(u,25.92,27.5,'',W/2+150);}
 stp(t,'FINALLY',27.48,30.55,[[27.48,'FLUFF WITH A FORK',116]]);
 if(t>=30.7){title(t,30.7,99,[['RICE,',W/2,300,150,'#fff'],['NOT GLUE.',W/2,480,180,'#ffc14d',32.5]]);const[a,b]=scr([7+1.45,2.6,0]),[c,d]=scr([7-1.45,2.6,0]);mark(t,31.95,a-40,b-40,true);mark(t,32.6,c-150,d-40,false);if(t>33.0)pill(t,33.0,99,'FOLLOW FOR MORE',W/2,690,84,'#e5382c')}});
// ===== YouTube cut: a = side-by-side opening (2.8 s), b = take ending (4.7 s)
if(window.YT=='a')run(2.8,t=>{reset();flagsOff();END(t);glueFork(.9,t);shoot([[0,2.8,[[6.2,5.0,9.4],[6.4,1.55,0]],[[6.3,4.5,8.2],[6.4,1.5,0]],'s']],t)},t=>{
 title(t,0,2.8,[['WHY DOES A FORK',W/2,300,120,'#fff'],['STAND UP IN THIS RICE?',W/2,470,120,'#ffc14d',1.0]])});
if(window.YT=='b')run(4.7,t=>{reset();flagsOff();END(t,.1);shoot([[0,4.7,[[7,6.8,17.0],[7,1.6,0]],[[7,6.5,16.2],[7,1.55,0]],'s']],t)},t=>{
 title(t,0,1.6,[['SKIP THE',W/2,300,140,'#fff'],['RICE COOKER',W/2,480,170,'#ffc14d',.35]]);
 title(t,1.65,99,[['A LID AND',W/2,300,140,'#fff'],['NO PEEKING',W/2,480,170,'#ffc14d',2.45]]);
 const[a,b]=scr([7+1.45,2.0,0]),[c,d]=scr([7-1.45,2.0,0]);mark(t,1.8,a-40,b-40,true);mark(t,2.2,c-150,d-40,false);if(t>3.3)pill(t,3.3,99,'FOLLOW FOR MORE',W/2,690,84,'#e5382c')});
