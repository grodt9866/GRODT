import './fl.js';
import {r,S,cam,THREE,W,H,D,M,box,cbox,add,std,cv,rnd,key,puffs} from './base.js';
import {cl,ss,lp,out,tx,stat,chip,tag,shoot,run,g} from './over.js';
// ===== CEILING STAIN build-along (units ~ feet). Living room below (ceiling underside at y=0), bathroom above.
const DUR=45.3,ZF=1.0,RED='#ff5a4a',GRN='#7fe08a',OR='#ff8a2a';
// word anchors (words.json)
const START=3.16,BUT=5.42,WB=8.82,BLEED=11.32,MORE=12.64,NOPE=13.68,SO=15.9,SHEL=17.44,LOCK=19.96,BUT2=21.04,RING=22.4,WET=23.9,NEVER=24.58,LEAK=26.34,FIX=27.56,WN=29.38,KILL=30.76,TEST=31.76,DRY=33.02,SAG=34.9,STAY=35.68,PRO=37.1,PRIME=37.76,PAINT=38.94,NOW=40.0,SEND=42.56;
key.position.set(5,14,14);key.target.position.set(-1,0,0);Object.assign(key.shadow.camera,{left:-9,right:9,top:10,bottom:-10});key.shadow.camera.updateProjectionMatrix();
const lamp=new THREE.PointLight('#ffe6c4',14,12);lamp.position.set(-1.0,-3.2,3.2);S.add(lamp);
const B=new THREE.Group();S.add(B);
const CX=-1.2,CZ=0.1,PW=1.6,PD=1.6,PX0=CX-PW/2,PX1=CX+PW/2,PZ0=CZ-PD/2,PZ1=CZ+PD/2;
const white=std({color:'#e6e1d6',roughness:.92}),wallL=std({color:'#7f8d87',roughness:.9}),wallB=std({color:'#8c8498',roughness:.9}),tubM=std({color:'#f6f6f2',roughness:.18});
// ceiling drywall with a hole where the patch goes
cbox(B,white,-4.5,PX0,0,.06,-3,ZF);cbox(B,white,PX1,4.5,0,.06,-3,ZF);box(B,white,PX0,PX1,0,.06,-3,PZ0);cbox(B,white,PX0,PX1,0,.06,PZ1,ZF);
for(const z of[-2.3,-.75])box(B,M.pine,-4.5,4.5,.06,.9,z-.065,z+.065);
cbox(B,M.pine,-4.5,4.5,.9,1.0,-3,ZF);cbox(B,M.tile,-4.5,4.5,1.0,1.04,-3,ZF);
// living room below
box(B,wallL,-4.5,4.5,-8,0,-3.1,-3);box(B,white,-4.5,4.5,-8,-7.6,-3,-2.95);
{box(B,M.oak,-3.2,-1.2,-4.2,-2.8,-3,-2.92);box(B,std({color:'#d9cfb8',roughness:.9}),-3.05,-1.35,-4.05,-2.95,-2.92,-2.9);box(B,std({color:'#5f7d8c',roughness:.9}),-2.8,-1.6,-3.8,-3.4,-2.9,-2.88)}
// ceiling light (flush dome)
const LX=.55,LZ=.15;const glow=std({color:'#fff6e0',roughness:.3,emissive:'#ffd9a0',emissiveIntensity:1.6});
add(B,new THREE.CylinderGeometry(.34,.34,.04,40),M.ss,LX,-.02,LZ);{const d=add(B,new THREE.SphereGeometry(.3,40,16,0,Math.PI*2,0,Math.PI/2),glow,LX,-.04,LZ);d.rotation.x=Math.PI;d.castShadow=false}
const bulb=new THREE.PointLight('#ffe2b0',9,9);bulb.position.set(LX,-.5,LZ);S.add(bulb);
// bathroom above
box(B,wallB,-4.5,4.5,1.04,6.2,-3.1,-3);
const tileW=M.tile.clone();tileW.map=M.tile.map.clone();tileW.map.repeat.set(1.6,2.6);tileW.map.needsUpdate=true;box(B,tileW,-1.9,1.5,1.04,5.8,-3,-2.95);
const TX0=-1.75,TX1=1.35;
cbox(B,tubM,TX0,TX0+.2,1.15,2.46,-2.9,ZF-.05);cbox(B,tubM,TX1-.2,TX1,1.15,2.46,-2.9,ZF-.05);cbox(B,tubM,TX0+.2,TX1-.2,1.15,1.3,-2.9,ZF-.05);box(B,tubM,TX0+.2,TX1-.2,1.3,2.46,-2.9,-2.7);
for(const x of[TX0+.3,TX1-.45])box(B,M.iron,x,x+.12,1.04,1.15,-.6,-.3);
{const wm=std({color:'#8fc4de',roughness:.05,transparent:true,opacity:.55});box(B,wm,TX0+.2,TX1-.2,1.3,1.75,-2.7,ZF-.06).castShadow=false}
// drain: tailpiece down from the tub, slip joint, trap, arm to the left
const pvc=std({color:'#f1f0ea',roughness:.35}),nutM=std({color:'#d9d6cc',roughness:.45}),ZP=.05;
const cy=(x,y0,y1,rad,m,z=ZP)=>add(B,new THREE.CylinderGeometry(rad,rad,y1-y0,32),m,x,(y0+y1)/2,z);
cy(CX,.62,1.15,.1,M.ss);add(B,new THREE.CylinderGeometry(.14,.14,.03,32),M.ss,CX,1.305,ZP);
const nutOld=cy(CX,.64,.78,.135,std({color:'#b9b29d',roughness:.6})),nutNew=cy(CX,.64,.78,.135,nutM);nutNew.visible=false;
{const T=add(B,new THREE.TorusGeometry(.2,.1,20,40,Math.PI),pvc,CX-.2,.52,ZP);T.rotation.z=Math.PI;cy(CX,.52,.66,.1,pvc);cy(CX-.4,.52,.7,.1,pvc);
 const arm=add(B,new THREE.CylinderGeometry(.1,.1,3.0,28),pvc,CX-.4-1.5,.7+.035,ZP);arm.rotation.z=Math.PI/2+.025;add(B,new THREE.SphereGeometry(.1,20,12),pvc,CX-.4,.7,ZP)}
{const st=std({color:'#b8bcc0',metalness:.8,roughness:.35});for(const hx of[CX-.75,CX-2.2,CX-3.4]){const yA=.7+.035+(CX-.4-1.5-hx)*-.025+.0;box(B,st,hx-.04,hx+.04,yA+.1,.9,ZP-.115,ZP-.1);box(B,st,hx-.04,hx+.04,yA+.1,.9,ZP+.1,ZP+.115);const u=add(B,new THREE.TorusGeometry(.11,.012,8,24,Math.PI),st,hx,yA,ZP);u.rotation.set(0,Math.PI/2,Math.PI)}}
// wet spot on the drywall top
const wetTop=new THREE.Mesh(new THREE.PlaneGeometry(1.1,1.1),std({map:null,color:'#ffffff',roughness:.25,transparent:true,opacity:0,polygonOffset:true,polygonOffsetFactor:-2}));wetTop.rotation.x=-Math.PI/2;wetTop.scale.set(1,1,1);wetTop.position.set(CX,.0605,CZ);B.add(wetTop);
// ---- stain textures
const ringT=(a0,dark)=>{const t=cv(1024,1024,(g,w,h)=>{g.filter='blur(10px)';for(const[R,a]of[[440,.45],[350,.42],[250,.5]]){g.beginPath();for(let i=0;i<=90;i++){const q=i/90*Math.PI*2,rr=R*(1+.07*Math.sin(q*3+R)+.045*Math.sin(q*7+R*2)+.02*Math.sin(q*13));g.lineTo(w/2+rr*Math.cos(q),h/2+rr*Math.sin(q)*.9)}g.closePath();const q=g.createRadialGradient(w/2,h/2,R*.3,w/2,h/2,R);q.addColorStop(0,`rgba(${dark?'110,80,40':'150,104,48'},${a*a0*.45})`);q.addColorStop(1,`rgba(${dark?'92,58,20':'122,74,24'},${a*a0*.8})`);g.fillStyle=q;g.fill();g.strokeStyle=`rgba(${dark?'70,42,12':'96,56,18'},${a*a0*.8})`;g.lineWidth=22;g.stroke()}});t.colorSpace=THREE.SRGBColorSpace;return t};
const stT=ringT(1,0),stW=ringT(1.1,1);wetTop.material.map=stW;wetTop.material.needsUpdate=true;
// subdivided face (normal down) in patch-local coords, can sag
const SEG=24;function face(mat,dy,w=PW,d=PD){const geo=new THREE.PlaneGeometry(w,d,SEG,SEG);geo.rotateX(Math.PI/2);geo.userData.o=Float32Array.from(geo.attributes.position.array);const o=new THREE.Mesh(geo,mat);o.position.y=dy;o.receiveShadow=true;return o}
const sagF=(x,z)=>Math.max(0,1-(2*x/PW)**2)*Math.max(0,1-(2*z/PD)**2);
function sagGeo(geo,s){const p=geo.attributes.position.array,o=geo.userData.o;if(geo.userData.s===s)return;geo.userData.s=s;for(let i=0;i<p.length;i+=3){p[i+1]=o[i+1]-s*sagF(o[i],o[i+2])}geo.attributes.position.needsUpdate=true;geo.computeVertexNormals()}
const dec=(map,k,extra={})=>std({map,transparent:true,opacity:0,roughness:.7,polygonOffset:true,polygonOffsetFactor:-k,polygonOffsetUnits:-k,depthWrite:false,...extra});
const coatM=(col,k)=>std({color:col,roughness:.2,polygonOffset:true,polygonOffsetFactor:-k,polygonOffsetUnits:-k});
// OLD patch (the one that gets stained)
const P=new THREE.Group();P.position.set(CX,0,CZ);B.add(P);
const pdry=new THREE.Mesh(new THREE.BoxGeometry(PW,.06,PD,SEG,1,SEG),white);pdry.geometry.translate(0,.03,0);pdry.geometry.userData.o=Float32Array.from(pdry.geometry.attributes.position.array);pdry.castShadow=pdry.receiveShadow=true;P.add(pdry);
{const cf=box(P,M.cut,-PW/2+.002,PW/2-.002,.002,.058,PD/2-.002,PD/2+.006);cf.castShadow=false;cf.userData.cutf=1}
const stainA=face(dec(stT,2,{opacity:1}),-.001);stainA.scale.set(.62,1,.62);P.add(stainA);
function strips(col,k){const s=[0,1].map(i=>{const geo=new THREE.PlaneGeometry(PW/2,PD);geo.rotateX(Math.PI/2);const o=new THREE.Mesh(geo,coatM(col,k));o.position.set(i?PW/4:-PW/4,-.001*k,0);o.receiveShadow=true;P.add(o);o.visible=false;return o});return s}
const coat1=strips('#f1eee7',4),primer=strips('#eaf0f6',8),coat2=strips('#f2efe9',10);
const bleed=face(dec(stT,6),-.006);bleed.scale.set(.6,1,.6);P.add(bleed);
const oldFace=face(std({color:'#efece5',roughness:.85}),-.003);oldFace.visible=false;P.add(oldFace);
const stainB=face(dec(stW,12,{roughness:.12}),-.013);stainB.scale.set(.66,1,.66);P.add(stainB);
// NEW patch (bare drywall, then primer + paint)
const NP=new THREE.Group();NP.position.set(CX,0,CZ);B.add(NP);NP.visible=false;
box(NP,std({color:'#e2dccd',roughness:.95}),-PW/2,PW/2,0,.06,-PD/2,PD/2);box(NP,M.cut,-PW/2+.002,PW/2-.002,.002,.058,PD/2-.002,PD/2+.006).castShadow=false;
function strips2(col,k){return[0,1].map(i=>{const geo=new THREE.PlaneGeometry(PW/2,PD);geo.rotateX(Math.PI/2);const o=new THREE.Mesh(geo,coatM(col,k));o.position.set(i?PW/4:-PW/4,-.001*k,0);NP.add(o);o.visible=false;return o})}
const primer3=strips2('#eaf0f6',3),coat3=strips2('#f1eee7',5);
// roller on a pole (pole runs out of frame toward the camera)
function mkRoller(nap){const R=new THREE.Group();S.add(R);const hold=new THREE.Group();hold.rotation.z=Math.PI/2;R.add(hold);const n=add(hold,new THREE.CylinderGeometry(.12,.12,.78,32),std({color:nap,roughness:1,bumpMap:M.dry.bumpMap,bumpScale:.6}),0,0,0);R.userData.nap=n;
 for(const x of[-.4,.4]){const c=add(R,new THREE.CylinderGeometry(.125,.125,.02,32),M.ss,x,0,0);c.rotation.z=Math.PI/2}
 const fr=std({color:'#c9ced2',metalness:.9,roughness:.3});add(R,new THREE.CylinderGeometry(.016,.016,.3,10),fr,.44,-.15,0);{const a=add(R,new THREE.CylinderGeometry(.016,.016,.44,10),fr,.22,-.3,0);a.rotation.z=Math.PI/2}
 const A=.62,dir=new THREE.Vector3(0,-Math.cos(A),Math.sin(A));const gr=add(R,new THREE.CylinderGeometry(.05,.05,.55,16),std({color:'#1d1f22',roughness:.7}),0,-.3-dir.y*-.275,dir.z*.275);gr.position.set(0,-.3+dir.y*.275,dir.z*.275);gr.rotation.x=-A;
 const h=add(R,new THREE.CylinderGeometry(.045,.045,12,16),std({color:'#e3b51f',roughness:.5}),0,0,0);h.position.set(0,-.3+dir.y*6.55,dir.z*6.55);h.rotation.x=-A;R.visible=false;return R}
const shT=cv(256,128,(g,w,h)=>{const q=g.createRadialGradient(w/2,h/2,4,w/2,h/2,h/2);q.addColorStop(0,'rgba(0,0,0,.55)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.save();g.scale(2,1);g.fillRect(0,0,w/2,h);g.restore()});
function mkShadow(){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.0,.32),new THREE.MeshBasicMaterial({map:shT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-20,polygonOffsetUnits:-20}));m.rotation.x=Math.PI/2;S.add(m);return m}
const rollW=mkRoller('#f4f1ea'),rollP=mkRoller('#dde8f2');const shW=mkShadow(),shP=mkShadow();
// roller pass: lane A left->right, lane B right->left. returns lane progress
function pass(R,t,t0,t1){const u=(t-t0)/(t1-t0);if(u<-.15||u>1.15){return null}R.visible=true;const a=cl(u/.5),b=cl((u-.5)/.5);let x,z;
 if(u<.5){z=lp(PZ0-.5,PZ1+.05,ss(cl(u/.5)));x=CX-PW/4}else{z=lp(PZ1+.05,PZ0-.5,ss(cl((u-.5)/.5)));x=CX+PW/4}
 const yy=-.13-(u<0?.25*ss(-u/.15):u>1?.25*ss((u-1)/.15):0);R.position.set(x,yy,z);R.userData.nap.rotation.y=-z/.12;
 return{a:ss(a),b:ss(b)}}
function grow(st,a,b){if(a!==null){st[0].visible=a>.005;st[0].scale.x=Math.max(a,.001);st[0].position.x=-PW/2+PW*a/2}if(b!==null){st[1].visible=b>.005;st[1].scale.x=Math.max(b,.001);st[1].position.x=PW/2-PW*b/2}}
function full(st,on){st.forEach((s,i)=>{s.visible=on;s.scale.z=1;s.position.z=0})}
function coatAt(st,R,t,t0,t1){const p=pass(R,t,t0,t1);if(t<t0){full(st,false);return}if(t>t1){full(st,true);return}if(p){st[0].visible=p.a>.005;st[0].scale.z=Math.max(p.a,.001);st[0].position.z=-PD/2+PD*p.a/2;st[1].visible=p.b>.005;st[1].scale.z=Math.max(p.b,.001);st[1].position.z=PD/2-PD*p.b/2}}
// ---- drops
const N=40,dm=new THREE.InstancedMesh(new THREE.SphereGeometry(1,14,10),std({color:'#9ccbe3',roughness:.05,metalness:.1,emissive:'#123e58',emissiveIntensity:.35,transparent:true,opacity:.85}),N);dm.frustumCulled=false;S.add(dm);
const m4=new THREE.Matrix4(),Q=new THREE.Quaternion(),sc=new THREE.Vector3(),ps=new THREE.Vector3();const fr=x=>x-Math.floor(x);
// ===== MAGNIFIED SECTION (far off to the side): wood + nail, drywall, latex, primer, paint
const MG=new THREE.Group();MG.position.set(40,0,0);S.add(MG);
const mlight=new THREE.DirectionalLight('#fff0dc',2.2);mlight.position.set(44,6,10);mlight.target.position.set(40,0,0);S.add(mlight);S.add(mlight.target);
box(MG,M.pine,-3.4,3.4,1.3,2.8,-1.5,0);box(MG,std({color:'#d8cdb0',roughness:.9}),-3.4,3.4,1.2,1.3,-1.5,0);box(MG,std({color:'#e7e3da',roughness:.95,bumpMap:M.dry.bumpMap,bumpScale:.5}),-3.4,3.4,.1,1.2,-1.5,0);box(MG,std({color:'#dad3c2',roughness:.9}),-3.4,3.4,0,.1,-1.5,0);
{const n=add(MG,new THREE.CylinderGeometry(.09,.09,2.1,20),std({color:'#8a6a55',metalness:.6,roughness:.5}),1.9,1.35,-.02);const h=add(MG,new THREE.CylinderGeometry(.24,.24,.06,24),M.iron,1.9,.33,-.02)}
{const bd=add(MG,new THREE.PlaneGeometry(30,20),std({color:'#2a3038',roughness:1}),0,0,-1.6);bd.receiveShadow=false}
const layer=(col,y0,y1,k)=>{const o=box(MG,std({color:col,roughness:.3,transparent:true,opacity:1}),-3.4,3.4,y0,y1,-1.5,0);o.visible=false;return o};
const mLatex=layer('#f1ece2',-.4,0),mPrim=layer('#a9c2de',-.75,-.4),mPaint=layer('#f4f2ee',-1.1,-.75);
function growL(o,u){o.visible=u>.005;o.scale.x=Math.max(u,.001);o.position.x=-3.4+6.8*u/2}
const NP_=220,pm=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8),std({color:'#5e3410',roughness:.6}),NP_);pm.frustumCulled=false;S.add(pm);
const PT=[...Array(NP_)].map((_,i)=>{const x=-3.1+rnd()*6.2;return{x,y0:1.45+rnd()*1.2,y1:.18+rnd()*.95,y2:-.36+rnd()*.32,k:rnd(),go:rnd()<.62,j:rnd()*6}});
const wm=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,10),std({color:'#6fb6e0',roughness:.05,transparent:true,opacity:.8,emissive:'#0d3c5a',emissiveIntensity:.4}),24);wm.frustumCulled=false;S.add(wm);
const WT=[...Array(24)].map(()=>({x:-3+rnd()*6,k:rnd()}));
function mag(t){
 // phase A: water carries dye out of the wood into the drywall; B: latex goes on, dye moves in; C: primer + paint, dye stops at the primer
 growL(mLatex,t<WB+.1?0:ss((t-WB-.1)/1.0));growL(mPrim,t<SHEL-.1?0:ss((t-SHEL+.1)/.9));growL(mPaint,t<18.9?0:ss((t-18.9)/.8));
 mLatex.material.color.set(t<11.6?'#dfe9f0':'#f3f1ec');
 PT.forEach((p,i)=>{let y=p.y0,x=p.x;
  const a=ss((t-5.9-p.k*1.6)/1.3);y=lp(p.y0,p.y1,a);
  if(p.go){const b=ss((t-9.9-p.k*1.2)/1.1);y=lp(y,p.y2,b);
   if(t>SHEL+.3){const c=(t-SHEL-.3-p.k*.8);if(c>0){const h=Math.abs(Math.sin(c*2.2+p.j));y=lp(p.y2,-.37,Math.min(1,c*1.5))+.1*h*Math.exp(-c*.6)}}}
  x+=.02*Math.sin(t*2+p.j);ps.set(x,y,.03);const s=.028+.014*p.k;sc.set(s,s,s*.35);ps.x+=40;m4.compose(ps,Q,sc);pm.setMatrixAt(i,m4)});pm.instanceMatrix.needsUpdate=true;pm.visible=t>4.9&&t<21;
 WT.forEach((w,i)=>{const u=(t-5.5-w.k*2.6)/1.3;let y=-9,s=0;if(u>0&&u<1){y=lp(2.6,.25,u);s=.09}ps.set(40+w.x,y,.04);sc.set(s,s*1.3,s*.35);m4.compose(ps,Q,sc);wm.setMatrixAt(i,m4)});wm.instanceMatrix.needsUpdate=true;wm.visible=t>5&&t<9.5}
// ===== state
const WEEK=BUT2,wetB=t=>t<21.6?0:t<DRY?ss((t-21.6)/1.6):1-ss((t-DRY-.2)/1.4);
const CY=[[0,1.6,[[CX+.9,.95,3.0],[CX,.55,0]],[[CX+.75,.85,2.6],[CX,.5,0]],''],[1.6,START,[[CX+1.2,-1.2,3.6],[CX,-.1,CZ]],[[CX+.6,-1.6,2.3],[CX,0,CZ]],'s']];
function state(t){
 // old patch layers
 stainA.visible=t<34.2;
 if(t<START){full(coat1,true);rollW.visible=t<.9;if(t<.9){const e=cl((t-.35)/.55);rollW.position.set(CX+PW/4,-.13-.25*ss(e),lp(PZ0+.35,PZ0-.7,ss(t/.9)));rollW.userData.nap.rotation.y=-rollW.position.z/.12}}
 else{rollW.visible=false;coatAt(coat1,rollW,t,3.55,5.25)}
 // hook bleed + more coats
 let bo=0;if(t<START)bo=.5+.45*ss((t-.35)/2.3);else if(t<11.0)bo=0;else if(t<MORE)bo=.85*ss((t-11.0)/1.3);else if(t<SO){const k=t<13.6?(t-12.75)/.8:(t-14.0)/.8;bo=t<12.75?.85:t<13.6?lp(.85,.25,ss(k)):t<14.0?lp(.25,.6,ss((t-13.6)/.4)):t<14.85?lp(.6,.25,ss(k)):lp(.25,.7,ss((t-14.85)/.9))}else bo=.7;
 bleed.material.opacity=bo;bleed.visible=bo>.01&&t<19.9+.6;
 if(t>=12.6&&t<15.2)pass(rollW,t,t<13.8?12.75:14.0,t<13.8?13.6:14.85);
 if(t>=15.2&&t<19.9){coatAt(primer,rollP,t,16.0,17.3)}else if(t<15.2)full(primer,false);else full(primer,true);
 if(t<15.2||t>=17.5)rollP.visible=false;
 if(t>=19.9&&t<21.2){coatAt(coat2,rollW,t,19.95,20.95)}else full(coat2,t>=21.2&&t<34.2?false:false);
 if(t>=19.9&&t<21.2)bleed.visible=bleed.visible&&t<20.5;
 // after a week: one painted face + the wet ring
 const wk=t>=21.2&&t<36.9;oldFace.visible=wk;if(wk){full(coat1,false);full(primer,false);full(coat2,false);stainA.visible=false;bleed.visible=false}
 if(t>=21.2&&t>5.3)if(t>=21.2){coat1.forEach(s=>{if(t>=21.2)s.visible=false})}
 const wb=wetB(t),ring=t<21.6?0:ss((t-21.6)/1.4)*(t<DRY?1:lp(1,.75,ss((t-DRY-.2)/1.4)));stainB.visible=ring>.01&&t<36.9;stainB.material.opacity=ring;stainB.material.roughness=lp(.8,.08,wb);
 wetTop.material.opacity=.7*(window.YT&&t<START?.8:t<21.2?ss((t-5.5)/3):t<FIX?1:t<DRY?.9:1-ss((t-DRY-.2)/1.4));
 // sag + swap
 const sg=t<SAG?0:t<36.5?.3*ss((t-SAG)/.8):t<36.9?.3:0;for(const m of[pdry,oldFace,stainB])sagGeo(m.geometry,sg);
 const swap=t>=36.9;P.visible=!swap;NP.visible=swap;if(swap&&t<36.9+.01){}
 NP.traverse(o=>{if(o.isMesh){if(!o.userData.cm){o.material=o.material.clone();o.material.transparent=true;o.userData.cm=1}o.material.opacity=ss((t-36.9)/.35)}});
 if(swap){if(t<PRIME+.05){full(primer3,false);full(coat3,false)}else{coatAt(primer3,rollP,t,PRIME+.05,38.8);coatAt(coat3,rollW,t,PAINT-.05,39.95)}}else{full(primer3,false);full(coat3,false)}
 if(t>=PRIME&&t<38.95)rollW.visible=false;
 // joint swap + drips
 const js=t<FIX+.3?0:t<FIX+.9?1:2;nutOld.visible=js<2&&!(js==1&&t>FIX+.6);nutOld.position.y=.71-(js==1?.5*ss((t-FIX-.3)/.3):0);nutNew.visible=t>=FIX+.6;nutNew.position.y=.71-(t<FIX+1.1?.5*(1-ss((t-FIX-.6)/.5)):0);
 // light
 const on=t<KILL+.1?1:0;glow.emissiveIntensity=on?1.6:0;glow.color.set(on?'#fff6e0':'#d9d6ce');bulb.intensity=on?9:0;
 // drops: 0-5 joint drips, 6-9 ceiling drip
 for(let i=0;i<N;i++){let s=.0001;ps.set(0,-60,0);
  if(i<5&&t<FIX+.5&&(t>4||window.YT)){const T=1.3,c=fr(t/T+i/5);const h=.3;if(c<h){ps.set(CX+.02*(i-2)*.3,.63-.02*c/h,ZP+.09);s=.018+.016*c/h}else{const u=(c-h)*T;ps.set(CX,.61-9*u*u,ZP+.09);if(ps.y<.07)s=.0001;else s=.03}}
  else if(i>=6&&i<8&&t>=WET-.6&&t<DRY){const T=1.9,c=fr((t-WET+.6)/T+(i-6)*.5);if(c<.55){ps.set(CX+.05,-.015-.04*c/.55,CZ);s=.02+.03*c/.55}else{const u=(c-.55)*T;ps.set(CX+.05,-.06-14*u*u,CZ);s=.045;if(ps.y<-7.9)s=.0001}}
  sc.set(s,s*(i<5&&s>.025?1.7:i>=6&&s>.04?1.6:1),s);m4.compose(ps,Q,sc);dm.setMatrixAt(i,m4)}dm.instanceMatrix.needsUpdate=true;
 for(const[R,sh]of[[rollW,shW],[rollP,shP]]){sh.visible=R.visible;if(R.visible){const gap=-.13-R.position.y;sh.position.set(R.position.x,-.018,R.position.z);sh.material.opacity=Math.max(0,1-gap*4)}}
 mag(t);shoot(window.YT&&t<START?CY:C,t)}
// ---- cameras [t0,t1,[pos,look],[pos,look],ease]
const U0=[[CX+1.3,-3.6,4.9],[CX-.1,0,CZ-.2]],U0b=[[CX+1.15,-3.3,4.4],[CX-.1,0,CZ-.2]];
const M1=[[40+.2,.9,7.2],[40+.2,.9,0]];
const C=[
 [0,1.6,U0,U0b,''],
 [1.6,START,[[CX+.5,-1.9,2.2],[CX,0,CZ]],[[CX+.35,-1.5,1.75],[CX,0,CZ]],''],
 [START,BUT,[[CX+2.4,-3.2,7.6],[CX+.2,.6,0]],[[CX+2.0,-2.6,6.6],[CX+.1,.4,0]],'s'],
 [BUT,7.1,[[40-1.2,1.9,5.2],[40-.5,1.6,0]],[[40-.9,1.6,4.4],[40-.4,1.3,0]],''],
 [7.1,WB,[[40+1.6,1.0,5.0],[40+.9,.9,0]],[[40+1.2,.8,4.4],[40+.8,.8,0]],''],
 [WB,BLEED-.3,[[40+1.4,.6,7.8],[40+.3,.3,0]],[[40-1.0,.1,5.8],[40-.3,.0,0]],'s'],
 [BLEED-.3,MORE-.05,[[CX+.6,-2.0,2.4],[CX,0,CZ]],[[CX+.4,-1.6,1.9],[CX,0,CZ]],''],
 [MORE-.05,13.9,[[CX-1.9,-2.6,3.4],[CX,0,CZ]],[[CX-1.6,-2.3,3.0],[CX,0,CZ]],''],
 [13.9,SO-.05,[[CX+1.9,-2.4,3.2],[CX,0,CZ]],[[CX+1.6,-2.0,2.7],[CX,0,CZ]],''],
 [SO-.05,SHEL-.1,[[CX+.2,-2.8,4.2],[CX,0,CZ]],[[CX-.3,-2.4,3.6],[CX,0,CZ]],''],
 [SHEL-.1,18.8,[[40-.6,.3,7.8],[40,.0,0]],[[40-.3,.1,6.8],[40,-.1,0]],''],
 [18.8,19.9,[[40+1.2,-.2,5.6],[40+.6,-.3,0]],[[40+1.0,-.3,4.9],[40+.6,-.35,0]],''],
 [19.9,BUT2,[[CX-1.5,-2.8,4.4],[CX,0,CZ]],[[CX-1.2,-2.5,3.9],[CX,0,CZ]],''],
 [BUT2,WET-.2,[[CX+.9,-3.0,4.0],[CX,0,CZ]],[[CX+.55,-2.2,2.9],[CX,0,CZ]],'s'],
 [WET-.2,NEVER,[[CX+.35,-1.35,1.55],[CX,-.15,CZ]],[[CX+.3,-1.2,1.35],[CX,-.2,CZ]],''],
 [NEVER,LEAK-.2,[[CX+1.6,-2.4,6.2],[CX+.2,-.3,0]],[[CX+1.3,1.9,6.0],[CX,.7,0]],'s'],
 [LEAK-.2,FIX,[[CX+.9,.9,3.0],[CX,.55,0]],[[CX+.7,.8,2.4],[CX,.55,0]],''],
 [FIX,WN-.1,[[CX-.8,1.1,2.2],[CX,.62,0]],[[CX-.6,1.0,1.8],[CX,.62,0]],''],
 [WN-.1,TEST-.2,[[LX+.6,-3.2,4.6],[LX-.6,0,LZ-.3]],[[LX+.5,-2.8,4.0],[LX-.6,0,LZ-.3]],''],
 [TEST-.2,DRY-.1,[[LX+1.4,-2.2,2.6],[LX-.2,0,LZ]],[[LX+1.1,-1.9,2.2],[LX-.2,0,LZ]],''],
 [DRY-.1,SAG-.1,[[CX-1.0,1.6,3.6],[CX,.2,0]],[[CX-.6,-1.6,3.4],[CX,0,CZ]],'s'],
 [SAG-.1,PRO+.2,[[CX+2.9,-.85,3.4],[CX,-.2,CZ]],[[CX+2.5,-.75,3.0],[CX,-.2,CZ]],''],
 [PRO+.2,PAINT-.1,[[CX-1.3,-2.5,3.4],[CX,0,CZ]],[[CX-.4,-1.7,2.3],[CX,0,CZ]],'s'],
 [PAINT-.1,NOW,[[CX+.8,-2.1,2.8],[CX,0,CZ]],[[CX+.6,-1.9,2.5],[CX,0,CZ]],''],
 [NOW,SEND,[[CX+2.4,-3.2,7.6],[CX+.2,.6,0]],[[CX+2.0,-3.0,6.4],[CX+.1,.3,0]],'s'],
 [SEND,DUR+.1,[[CX+1.7,-3.5,5.6],[CX,0,CZ-.1]],U0,'s']];
// ---- overlay
function over(t){
 if(window.YT&&t<START-.1){const a=cl((START-.1-t)/.15);g.globalAlpha=a;tx('PAINTING OVER',W/2,340,110,'#fff','center',1,900);tx('A STAIN?',W/2,470,110,'#fff','center',1,900);if(t>1.5){g.globalAlpha=a*out((t-1.5)/.2);tx("THAT'S THE",W/2,610,104,OR,'center',1,900);tx('LAST STEP.',W/2,730,104,OR,'center',1,900)}g.globalAlpha=1}
 else if(t<START-.1){const a=cl((START-.1-t)/.15);g.globalAlpha=a;tx('FRESH PAINT.',W/2,340,120,'#fff','center',1,900);{tx('THE STAIN',W/2,480,118,OR,'center',1,900);tx('SWIMS BACK.',W/2,610,118,OR,'center',1,900)}g.globalAlpha=1}
 tag(t,window.YT?1.75:0,START-.2,'CEILING LEAK STAIN',[CX+.1,-.01,CZ+.15],60,420,'#e0b27a');tag(t,START+.5,BUT-.15,'REGULAR PAINT',[CX-PW/4,-.01,CZ-.3],60,-420);
 if(t>=BUT&&t<BLEED-.3)chip(t,BUT,BLEED-.35,'ZOOMED IN',1180,'#9fd0ff',40);
 tag(t,BUT+.3,7.0,'LEAK WATER IN THE WOOD',[40.6,2.0,0],40,260,'#9fd0ff');
 tag(t,7.2,WB-.1,'BROWN DYE',[40.5,.6,.05],60,-380,'#e0b27a');
 tag(t,WB+.9,BLEED-.4,'WATER-BASED PAINT',[40-.8,-.2,0],60,-330);
 tag(t,BLEED,MORE-.15,'BLEEDS THROUGH',[CX+.2,-.02,CZ+.1],-40,-380,'#e0b27a');
 chip(t,NOPE-.2,SO-.15,'MORE COATS? STILL SHOWS.',330,RED);
 tag(t,SO+.2,SHEL-.15,'STAIN-BLOCKING PRIMER',[CX-PW/4,-.01,CZ-.3],40,-420,'#cfe6ff');
 stat(t,SHEL,18.75,'SHELLAC OR OIL-BASED','PRIMER SEALS IT',300,86);stat(t,18.8,BUT2-.15,'PRIMER','SEALS THE DYE IN',300,86,'#cfe6ff');
 chip(t,18.8,BUT2-.15,'STRONG FUMES + FLAMMABLE',650,OR,50);chip(t,18.8,BUT2-.15,'OPEN WINDOWS. NO FLAMES.',760,OR,50);
 tag(t,SHEL+.9,18.75,'DYE STOPS HERE',[40+.2,-.4,.05],60,-380,'#cfe6ff');
 if(t>=BUT2)chip(t,BUT2,WET-.3,'1 WEEK LATER',330,'#9fd0ff');
 tag(t,WET+.1,NEVER-.1,'WET',[CX+.05,-.05,CZ],80,-380,'#9fd0ff');
 tag(t,LEAK-.1,FIX-.1,'THE LEAK',[CX,.7,ZP+.14],60,-380,'#9fd0ff');
 chip(t,FIX,WN-.15,'FIX THE LEAK FIRST',330);
 tag(t,FIX+1.0,WN-.15,'NEW SLIP NUT + WASHER',[CX,.71,ZP+.14],-40,-330);
 stat(t,WN,DRY-.15,'WATER NEAR A LIGHT?','BREAKER OFF. TEST IT.',300,80);
 chip(t,KILL+.3,DRY-.15,'DRIPPING LIGHT? STAY CLEAR.',1170,RED,50);chip(t,KILL+.3,DRY-.15,'CALL AN ELECTRICIAN.',1280,RED,50);
 chip(t,DRY,SAG-.15,'LET IT DRY ALL THE WAY',330,'#9fd0ff');
 stat(t,SAG,PRO+.25,'SAGGING? STAY OUT FROM UNDER IT.','CALL A PRO',300,92,'#ffb0a8');
 chip(t,SAG+.1,37.0,'PRE-1978 OR TEXTURED CEILING?',640,OR,48);chip(t,SAG+.1,37.0,'TEST FOR LEAD + ASBESTOS FIRST',750,OR,48);
 tag(t,SAG+.5,STAY+.9,'SAG',[CX,-.3,CZ],170,-120,'#ffb0a8');tag(t,37.05,PRIME-.1,'NEW DRYWALL',[CX-.3,-.02,CZ-.4],60,-380);
 tag(t,PRIME+.15,PAINT-.15,'PRIMER',[CX-PW/4,-.01,CZ-.3],60,-380,'#cfe6ff');
 tag(t,PAINT,NOW-.15,'PAINT',[CX+PW/4,-.01,CZ+.2],-60,-380);
 if(t>=NOW){const a=out((t-NOW)/.3);g.globalAlpha=a;tx('LEAK FIXED =',W/2,1060,84,'#fff','center',1,900);tx('STAYS WHITE',W/2,1170,110,GRN,'center',1,900);g.globalAlpha=1}
 stat(t,NOW+.2,DUR,'SAVE THIS:','LEAK. DRY. PRIME. PAINT.',300,78)}
run(DUR,state,over);
