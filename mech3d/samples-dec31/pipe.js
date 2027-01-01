import './pf.js';
import {S,cam,THREE,W,H,D,M,box,add,std,cv,rnd,key,puffs,CLIP} from './base.js';
import {cl,ss,lp,out,tx,stat,chip,tag,shoot,run,g} from './over.js';
const DUR=20,B=new THREE.Group();S.add(B);const F=x=>x-Math.floor(x);
S.environmentIntensity=.42;key.position.set(-5,8,12);key.target.position.set(0,-1,0);key.intensity=2.5;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-7});key.shadow.camera.updateProjectionMatrix();
const PZ=-.5,RO=.25,RI=.2,YB=-.42,YC=-1.15,IY=-3.15,FL=-4.6; CLIP.constant=PZ;
const T_RW=2.75,T_ICE=3.5,T_PUSH=6.3,T_TAP=7.9,T_CL=9.3,T_BST=10.75,T_TH=11.65,T_FIX=13.5,T_FP=15.0,T_TD=16.2,T_END=17.5;
const wall=std({color:'#8a6f5a',roughness:.93}),white=std({color:'#f1efe9',roughness:.28}),gyp=std({color:'#e6e2d8',roughness:1}),chrome=M.ss;
// room wall with the window cut in it
box(B,wall,-9,-1.75,FL,7,-.06,0);box(B,wall,1.75,9,FL,7,-.06,0);box(B,wall,-1.75,1.75,.5,7,-.06,0);
for(const s of[-1,1])box(B,M.cut,s*1.75-.03,s*1.75+.03,FL,.53,-.062,.006);box(B,M.cut,-1.72,1.72,.47,.53,-.062,.006);
const pt=M.pine.map.clone();pt.rotation=Math.PI/2;pt.repeat.set(1.2,.5);pt.needsUpdate=true;const P2=std({map:pt,roughness:.8});
for(const x of[-1.75,1.4])box(B,P2,x,x+.35,FL,7,-1.1,-.06);box(B,M.pine,-1.4,1.4,FL,FL+.3,-1.1,-.06);
// outside sheathing with a gap that lets the cold in
const osb=std({map:cv(512,512,(q,w,h)=>{q.fillStyle='#a98556';q.fillRect(0,0,w,h);for(let i=0;i<1500;i++){const a=rnd()*3.14,x=rnd()*w,y=rnd()*h,v=rnd();q.save();q.translate(x,y);q.rotate(a);q.fillStyle=v>.5?`rgba(206,170,115,${.2+rnd()*.4})`:`rgba(112,80,45,${.15+rnd()*.35})`;q.fillRect(-16,-4,20+rnd()*26,5+rnd()*8);q.restore()}}),roughness:.95});osb.map.colorSpace=THREE.SRGBColorSpace;
box(B,osb,-1.4,1.4,FL,IY-.07,-1.2,-1.1);box(B,osb,-1.4,1.4,IY+.07,7,-1.2,-1.1);const sky=add(B,new THREE.PlaneGeometry(4,1),new THREE.MeshBasicMaterial({color:'#a9d6ff'}),0,IY,-1.25);sky.castShadow=false;
const cg=new THREE.PointLight('#7cc4ff',0,4);cg.position.set(.3,IY,-.2);S.add(cg);
// floor + baseboard
{const t=M.tile.map;const f=std({color:'#8d8f8c',roughness:.45,map:M.conc.map});box(B,f,-9,9,FL-.1,FL+.01,0,14);box(B,white,-9,-1.78,FL,FL+.5,0,.08);box(B,white,1.78,9,FL,FL+.5,0,.08)}
// sink
{const z1=1.5;box(B,white,-1.15,1.15,.95,1.05,0,z1);box(B,white,-1.15,1.15,.95,1.75,z1-.09,z1);box(B,white,-1.15,-1.06,.95,1.75,0,z1);box(B,white,1.06,1.15,.95,1.75,0,z1);box(B,white,-1.15,1.15,.95,1.95,0,.09);for(const[a,b,c,d]of[[-1.19,1.19,z1-.11,z1+.04],[-1.19,-1.04,0,z1],[1.04,1.19,0,z1]])box(B,white,a,b,1.73,1.79,c,d);
 if(0){const dr=add(B,new THREE.CylinderGeometry(.1,.1,.3,24),chrome,0,.83,.75);const e=add(B,new THREE.SphereGeometry(.115,20,14),chrome,0,.7,.75);const q=add(B,new THREE.CylinderGeometry(.09,.09,.75,24),chrome,0,.7,.375);q.rotation.x=Math.PI/2;const fl=add(B,new THREE.CylinderGeometry(.18,.18,.04,28),chrome,0,.7,.02);fl.rotation.x=Math.PI/2}}
// tap
const hdl=new THREE.Group();{const y=2.62;const f=add(B,new THREE.CylinderGeometry(.24,.26,.06,32),chrome,0,y,.03);f.rotation.x=Math.PI/2;const b=add(B,new THREE.CylinderGeometry(.12,.13,.62,28),chrome,0,y,.33);b.rotation.x=Math.PI/2;
 const cu=new THREE.QuadraticBezierCurve3(new THREE.Vector3(0,y,.6),new THREE.Vector3(0,y+.03,.98),new THREE.Vector3(0,y-.32,1.0));add(B,new THREE.TubeGeometry(cu,24,.105,20),chrome);add(B,new THREE.CylinderGeometry(.125,.125,.09,24),chrome,0,y-.33,1.0);
 add(B,new THREE.CylinderGeometry(.055,.075,.3,20),chrome,0,y+.22,.4);hdl.position.set(0,y+.4,.4);B.add(hdl);for(const r of[0,Math.PI/2]){const c=add(hdl,new THREE.CapsuleGeometry(.05,.5,8,16),chrome);c.rotation.set(0,r,Math.PI/2);c.rotation.order='YXZ'}add(hdl,new THREE.SphereGeometry(.085,20,14),std({color:'#2f6fb5',roughness:.35}),0,.03,0)}
// ---------- copper pipe: cut open below YC, whole above ----------
const cop=std({color:'#f0a070',metalness:.85,envMapIntensity:1.9,roughness:.36,roughnessMap:M.ss.roughnessMap}),copC=cop.clone();cop.side=THREE.DoubleSide;copC.clippingPlanes=[CLIP];copC.clipShadows=true;const copI=std({color:'#8a4a28',metalness:.6,roughness:.6,side:THREE.BackSide,clippingPlanes:[CLIP]});
{const h=YC-FL,o=add(B,new THREE.CylinderGeometry(RO,RO,h,48,1,true),copC,0,FL+h/2,PZ);add(B,new THREE.CylinderGeometry(RI,RI,h,48,1,true),copI,0,FL+h/2,PZ).castShadow=false;for(const s of[-1,1])box(B,M.cut,s*(RI+RO)/2-.028,s*(RI+RO)/2+.028,FL,YC,PZ-.02,PZ+.006);
 const sh=new THREE.Shape();sh.absarc(0,0,RO+.004,0,Math.PI,false);sh.absarc(0,0,RI-.004,Math.PI,0,true);const r=add(B,new THREE.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:false,curveSegments:24}),M.cut,0,YC,PZ);r.rotation.x=Math.PI/2}
const N=70,up=add(B,new THREE.CylinderGeometry(1,1,1,56,N,true),cop,0,0,PZ),up0=up.geometry.attributes.position.array.slice();const Y1=.9;
function bulge(y,b){return RO+b*.17*Math.exp(-Math.pow((y-YB)/.3,2))}
function setPipe(b,o){const p=up.geometry.attributes.position;for(let i=0;i<p.count;i++){const y=lp(YC,Y1,up0[i*3+1]+.5);let x=up0[i*3],z=up0[i*3+2];const R=bulge(y,b);let a=Math.atan2(x,z);if(o>0){const w=o*.55*Math.max(0,1-Math.pow((y-YB)/.4,2));const s=Math.sign(a)||1,m=Math.abs(a);if(m<1.6)a=s*lp(w,1.6,m/1.6);const lift=1+.16*o*Math.exp(-m*3)*(w>0?1:0);x=Math.sin(a)*lift;z=Math.cos(a)*lift}p.setXYZ(i,x*R,y,z*R)}p.needsUpdate=true;up.geometry.computeVertexNormals()}
const slit=(()=>{const s=new THREE.Shape(),n=30;for(let i=0;i<=n;i++){const y=-.4+.8*i/n;s[i?'lineTo':'moveTo'](.55*(1-Math.pow(y/.4,2))*.24,y)}for(let i=n;i>=0;i--){const y=-.4+.8*i/n;s.lineTo(-.55*(1-Math.pow(y/.4,2))*.24,y)}return add(B,new THREE.ShapeGeometry(s),std({color:'#20100a',roughness:.6}),0,YB,PZ+.3)})();slit.castShadow=false;
// clips holding the pipe
for(const y of[FL+.75,YC+.14]){box(B,M.pine,-1.4,1.4,y-.1,y+.1,-1.1,PZ-RO-.01);if(y>YC)continue}
// water + ice faces
const wT=cv(256,1024,(q,w,h)=>{const l=q.createLinearGradient(0,0,w,0);l.addColorStop(0,'#1668b0');l.addColorStop(.35,'#3fa4ea');l.addColorStop(.6,'#2f93de');l.addColorStop(1,'#125a9c');q.fillStyle=l;q.fillRect(0,0,w,h);for(let i=0;i<70;i++){q.strokeStyle=`rgba(210,238,255,${.08+rnd()*.25})`;q.lineWidth=1+rnd()*3;const x=rnd()*w,y=rnd()*h;q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+(rnd()-.5)*30,y+50,x,y+60+rnd()*90);q.stroke()}});wT.colorSpace=THREE.SRGBColorSpace;wT.repeat.set(1,.8);
const wM=std({map:wT,roughness:.12,emissive:'#0c3f70',emissiveIntensity:.5});const wat=add(B,new THREE.PlaneGeometry(RI*2,YC-FL),wM,0,(YC+FL)/2,PZ-.03);wat.castShadow=false;
const iT=cv(256,512,(q,w,h)=>{q.fillStyle='#dff1fb';q.fillRect(0,0,w,h);for(let i=0;i<60;i++){q.strokeStyle=rnd()>.5?'rgba(255,255,255,.9)':'rgba(120,180,215,.5)';q.lineWidth=1+rnd()*4;let x=rnd()*w,y=rnd()*h;q.beginPath();q.moveTo(x,y);for(let k=0;k<3;k++){x+=(rnd()-.5)*90;y+=(rnd()-.5)*90;q.lineTo(x,y)}q.stroke()}});iT.colorSpace=THREE.SRGBColorSpace;
const ice=add(B,new THREE.CylinderGeometry(RI-.004,RI-.004,1,32,1),std({map:iT,roughness:.25,emissive:'#5f93b5',emissiveIntensity:.25}),0,IY,PZ-.005);ice.scale.z=.35;
// frost on the copper
const fr=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),std({color:'#f2fbff',roughness:.6}),420);B.add(fr);const fd=[...Array(420)].map(()=>({a:(rnd()>.5?1:-1)*(1.62+rnd()*1.1),y:(rnd()+rnd()-1),s:.012+rnd()*.022,q:rnd()}));
const Mx=new THREE.Matrix4(),Q=new THREE.Quaternion(),V=new THREE.Vector3(),Sc=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
// push arrows riding in the water
const arM=new THREE.MeshBasicMaterial({color:'#ffffff'});const arr=[...Array(4)].map(()=>{const s=new THREE.Shape();s.moveTo(0,.13);s.lineTo(.12,-.02);s.lineTo(.05,-.02);s.lineTo(.05,-.15);s.lineTo(-.05,-.15);s.lineTo(-.05,-.02);s.lineTo(-.12,-.02);const o=add(B,new THREE.ShapeGeometry(s),arM,0,0,PZ+.012);o.castShadow=false;return o});
// spray
const wetM=new THREE.MeshPhysicalMaterial({color:'#9fd4f7',roughness:.05,metalness:0,clearcoat:1,emissive:'#2b6c9e',emissiveIntensity:.35});
const ND=1700,dr=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),wetM,ND);dr.frustumCulled=false;B.add(dr);const dd=[...Array(ND)].map(()=>({p:rnd(),x:(rnd()+rnd()-1),y:(rnd()+rnd()-1),v:rnd(),s:rnd(),h:rnd()}));
const mist=puffs(40,'#dff0fb'),cold=puffs(150,'#8fd0ff');
const pud=(()=>{const s=new THREE.Shape(),n=70;for(let i=0;i<=n;i++){const a=i/n*6.283,R=1+.15*Math.sin(a*3+1)+.09*Math.sin(a*5)+.05*Math.sin(a*8+2);s[i?'lineTo':'moveTo'](Math.cos(a)*R,Math.sin(a)*R)}const m=add(B,new THREE.ExtrudeGeometry(s,{depth:.01,bevelEnabled:true,bevelSize:.03,bevelThickness:.015,bevelSegments:3}),std({color:'#4f86a8',roughness:.04,metalness:.25}),0,FL+.012,1.9);m.rotation.x=-Math.PI/2;return m})();
const drops=[...Array(4)].map(()=>add(B,new THREE.SphereGeometry(.05,16,12),wetM));
// ---------- timeline ----------
const st={};function phase(t){let I,Pz,bl=0,op=0,jet=0,tj=0,m=0,drip=t>=T_FIX-.02;
 if(t<T_RW){I=.8;m=1;Pz=.25;bl=1;op=1;jet=lp(1,.55,t/T_RW);tj=t+1.2}
 else if(t<T_ICE){const u=ss((t-T_RW)/(T_ICE-T_RW-.1));I=.8*(1-u);m=1-u;bl=1-u;op=cl(1-u*1.3);jet=.55*(1-u*1.5);tj=T_RW+1.2-(t-T_RW)*2.2;Pz=0}
 else if(t<T_BST){I=.42*ss((t-T_ICE-.5)/2.1)+.58*cl((t-T_PUSH)/(T_BST-T_PUSH));Pz=Math.pow(cl((t-T_PUSH)/(T_BST-T_PUSH)),1.1);bl=Math.pow(cl((t-T_CL)/(T_BST-T_CL)),2)*.8}
 else if(t<T_FIX){const k=t-T_BST;m=ss((t-T_TH)/.8);I=1-.3*m;op=out(k/.16);bl=.8+.2*op;jet=Math.max(op*(1-ss((k-.15)/.6)),ss((t-T_TH-.35)/.5));tj=k;Pz=Math.max(.05,1-k/.35)}
 else{I=.42+.58*cl((t-T_FP)/(T_TD-T_FP));Pz=.1+.03*Math.sin(t*5)}
 return{m,I,Pz,bl,op,jet,tj,drip}}
function state(t){const p=phase(t);Object.assign(st,p);setPipe(p.bl,p.op);slit.visible=p.op>.02;slit.scale.x=Math.max(.01,p.op)*1.55;slit.position.z=PZ-.02;
 const L=.16+1.05*p.I;ice.visible=p.I>.01;ice.scale.x=1-.5*p.m;ice.scale.y=L*(p.I<.12?p.I/.12:1);ice.material.map.repeat.y=L;
 fd.forEach((d,i)=>{const on=p.I>.05&&Math.abs(d.y)<1?cl(p.I*1.6-d.q*.9):0,s=d.s*on;V.set(Math.sin(d.a)*RO,IY+d.y*(.35+.5*p.I),PZ+Math.cos(d.a)*RO);Sc.setScalar(Math.max(1e-4,s));Q.setFromAxisAngle(UP,d.q*6);fr.setMatrixAt(i,Mx.compose(V,Q,Sc))});fr.instanceMatrix.needsUpdate=true;
 const push=t>=T_PUSH&&t<T_BST||t>=T_FP&&t<T_TD;const sp=t<T_BST?lp(1.0,.15,cl((t-T_PUSH)/(T_BST-T_PUSH))):.8;wat.material.map.offset.y=-.12*t*(t>=T_FIX?1.4:.25);
 const top=IY+L/2,ht=YC-top;arr.forEach((o,i)=>{const k=F((t<T_BST?(t-T_PUSH)*.62:(t-T_FP)*.62)+i/4);o.visible=push;o.position.y=top+.18+k*(ht-.3);const s=Math.sin(Math.PI*k);o.scale.setScalar(Math.max(.01,Math.min(1,s*2.2)*1.05))});
 // cold draught
 cold.forEach(s=>{const u=s.userData,k=F(t*.55+u.p),vis=t>T_RW+.3;s.visible=vis;s.position.set((u.q-.5)*2.5*(1-.55*k),IY+(u.w-.5)*.12+.5*(u.w-.5)*k,-1.1+k*.95);s.scale.set(.2+.55*k,.05+.12*k,1);s.material.opacity=.5*Math.sin(Math.PI*k)*cl((t-T_RW-.3)/.6)});cg.intensity=5*cl((t-T_RW)/.8)+(t<T_RW?4:0);
 // spray from the split
 const zs=PZ+RO+.2;dd.forEach((d,i)=>{const life=.62+.3*d.v,age=p.tj-d.p*life;let k=age<0?-1:(age%life);const live=p.jet>.02&&k>=0&&d.h<p.jet;let T=Math.max(0,k);if(!live){Sc.setScalar(1e-4);V.set(0,-50,0);Q.identity()}else{const vx=d.x*1.9,vy=1.2+d.y*2.2,vz=1.3+2.4*d.v*d.v+d.s*.8;V.set(d.x*.05+vx*T,YB+d.y*.28+vy*T-.5*13*T*T,zs+vz*T);if(V.y<FL+.05)V.y=FL+.05;const vel=new THREE.Vector3(vx,vy-13*T,vz);const l=vel.length();Q.setFromUnitVectors(UP,vel.normalize());const s=.007+.013*d.s;Sc.set(s,s*(1.3+l*.3),s)}dr.setMatrixAt(i,Mx.compose(V,Q,Sc))});dr.instanceMatrix.needsUpdate=true;
 mist.forEach(s=>{const u=s.userData,k=F(p.tj*1.5+u.p);s.visible=p.jet>.02;s.position.set((u.q-.5)*1.5*k,YB+.1+(u.w-.5)*.8*k-1.6*k*k,zs+.1+1.5*k);s.scale.setScalar(.15+.75*k);s.material.opacity=.34*p.jet*Math.sin(Math.PI*k)});
 const pr=t<T_RW?lp(.95,1.15,t/T_RW):t<T_ICE?1.15*(1-ss((t-T_RW)/.6)):t>=T_BST&&t<T_FIX?.9*out((t-T_BST-.25)/1.6):0;pud.visible=pr>.01;pud.scale.set(1.5*pr,1.15*pr,1);
 hdl.rotation.y=p.drip?1.0:0;
 drops.forEach((o,i)=>{const y0=2.22,per=.42,q=(t-T_FIX)/per-i,c=Math.floor(q/4),k=(q/4-c)*4*per;o.visible=p.drip&&q>=0;const gr=.3;if(k<gr){const s=ss(k/gr);o.scale.set(s,s*1.15,s);o.position.set(0,y0-.03*s,1)}else{const T=k-gr,y=y0-.03-.5*16*T*T;o.scale.set(.85,1.35,.85);o.position.set(0,y,1);if(y<1.1)o.visible=false}});
 shoot(C,t)}
const C=[
 [0,T_RW,[[1.7,-.2,10.4],[.05,-1.12,0]],[[1.2,-.4,9.7],[.05,-1.2,0]],''],
 [T_RW,T_ICE+.0,[[.6,-1.2,8.8],[0,-1.7,0]],[[.4,-2.2,7.2],[0,-2.4,-.3]],''],
 [T_ICE,T_PUSH,[[1.5,-2.2,5.4],[.0,-2.95,-.5]],[[.9,-2.5,3.9],[.0,-3.0,-.5]],''],
 [T_PUSH,T_TAP,[[-.9,-1.9,5.8],[0,-2.05,-.5]],[[-.6,-1.5,5.2],[0,-1.75,-.5]],''],
 [T_TAP,T_CL,[[2.0,3.1,5.6],[-.3,2.2,.5]],[[1.5,2.9,4.6],[-.3,2.25,.5]],''],
 [T_CL,T_BST,[[1.1,-.1,4.3],[0,-.72,-.4]],[[.7,-.2,3.4],[0,-.6,-.4]],''],
 [T_BST,T_TH,[[1.5,.1,5.0],[0,-.7,0]],[[1.7,.0,6.2],[0,-.95,0]],'s'],
 [T_TH,T_FIX,[[1.5,-.6,7.6],[0,-1.75,0]],[[1.9,.2,9.6],[0,-1.3,0]],''],
 [T_FIX,T_FP,[[1.9,2.9,5.2],[-.3,2.05,.6]],[[1.5,2.7,4.5],[-.3,2.05,.6]],''],
 [T_FP,T_TD,[[-1.0,-2.0,6.0],[0,-2.1,-.5]],[[-.6,-1.6,5.4],[0,-1.9,-.5]],''],
 [T_TD,T_END,[[1.3,2.9,4.9],[-.3,1.95,.6]],[[1.0,2.7,4.1],[-.3,1.95,.6]],''],
 [T_END,DUR+.1,[[.5,.8,14.6],[0,.55,0]],[[1.5,1.6,17],[0,.75,0]],'s']];
function gauge(t){const a=Math.min(out((t-T_PUSH-.05)/.25),1)*(t>T_FIX&&t<T_FIX+.1?1:1);if(t<T_PUSH||t>T_END)return;const x=262,y=400,R=120;g.globalAlpha=Math.min(a,cl((T_END-t)/.12));g.fillStyle='rgba(12,15,20,.82)';g.beginPath();g.roundRect(x-180,y-165,360,245,30);g.fill();
 const cols=['#9ff0a0','#ffd23e','#ff5a46'];for(let i=0;i<3;i++){g.strokeStyle=cols[i];g.lineWidth=25;g.beginPath();g.arc(x,y,R,Math.PI*(1+i/3+.012),Math.PI*(1+(i+1)/3-.012));g.stroke()}
 const q=st.Pz+(st.Pz>.7&&t<T_BST?.02*Math.sin(t*60):0),n=Math.PI*(1.04+.92*cl(q));g.strokeStyle='#fff';g.lineWidth=12;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(n)*(R-26),y+Math.sin(n)*(R-26));g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(x,y,17,0,7);g.fill();tx('PRESSURE',x,y+60,40,'#fff','center',1);g.globalAlpha=1}
function over(t){
 if(t<T_RW){const a=t<2.55?1:cl((T_RW-t)/.15);g.globalAlpha=a;tx('IT FROZE DOWN HERE.',W/2,255,80,'#9fdcff','center',1,900);if(t>.95){g.globalAlpha=a*out((t-.95)/.2);tx('WHY DID IT BURST',W/2,365,84,'#fff','center',1,900);tx('UP HERE?',W/2,465,92,'#ff8a2a','center',1,900)}g.globalAlpha=1;tag(t,.02,T_RW,'THAWING ICE',[.06,IY,PZ],250,-90,'#9fdcff')}
 chip(t,T_RW+.05,T_ICE,'BEFORE IT BURST',330);
 tag(t,T_ICE+.35,T_ICE+1.5,'COLD GAP',[-.75,IY,-1.1],30,-330,'#9fdcff');tag(t,T_ICE+1.65,T_PUSH-.1,'ICE PLUG',[.1,IY+.1,PZ],190,-330,'#9fdcff');
 gauge(t);chip(t,T_TAP+.1,T_CL-.05,'TAP SHUT',1290,'#ff6a5a');chip(t,T_FIX+.1,T_FP-.05,'REWIND: TAP DRIPPING',1290,'#9ff0a0');chip(t,T_TD+.1,T_END-.05,'PRESSURE LET OUT',1290,'#9ff0a0');tag(t,T_PUSH+.15,T_TAP-.1,'PIPE TO TAP',[.18,-.85,PZ],150,-170);
 stat(t,T_END+.35,DUR+.2,'BITTER COLD NIGHT?','LET IT DRIP',265,112,'#9ff0a0');}
run(DUR,state,over);
