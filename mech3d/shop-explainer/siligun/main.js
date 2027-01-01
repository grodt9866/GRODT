import {r,S,cam,THREE,W,H,D,M,add,ext,box,cyl,steel,cv,wear,draw} from './base.js';
// SHOP EXPLAINER sample: SILIGUN rodless caulk gun. 1 unit = 1 inch. Gun local: tube along x, nozzle at -x, body x -2..2, tube radius 1.
const DUR=31.9,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lp=(a,b,u)=>a+(b-a)*u,out=x=>1-Math.pow(1-cl(x),3),ramp=(t,a,b)=>ss((t-a)/(b-a)),PI=Math.PI;
const std=o=>new THREE.MeshStandardMaterial(o),phy=o=>new THREE.MeshPhysicalMaterial(o);
M.blk=phy({color:'#17181b',roughness:.36,clearcoat:.35,clearcoatRoughness:.3,bumpMap:wear,bumpScale:.12});
M.yel=phy({color:'#f6ab10',roughness:.42,clearcoat:.3,bumpMap:wear,bumpScale:.1});
M.tubeM=phy({color:'#f1f1ee',roughness:.34,clearcoat:.3,clearcoatRoughness:.3,side:THREE.DoubleSide});
M.noz=phy({color:'#f4f4f1',roughness:.3,clearcoat:.3});
M.caulk=phy({color:'#d2ab78',roughness:.38,clearcoat:.5,clearcoatRoughness:.3});
M.cutF=std({color:'#f0640c',roughness:.6});M.push=phy({color:'#2f86d8',roughness:.35,clearcoat:.5});M.plung=std({color:'#3b3f46',roughness:.5});
M.slot=std({color:'#8d8d88',roughness:.9});M.hotB=std({color:'#ffffff',metalness:.6,roughness:.2,emissive:'#ffe27a',emissiveIntensity:.35});M.edge=steel('#e9eef2',.18);M.red=phy({color:'#b3261d',roughness:.4,clearcoat:.5});M.rod=steel('#c5ccd2',.25);
// ring sector extruded along x; angle 0 = back (-z), 90 = up
const ring=(ri,ro,len,a0,a1,b=0)=>{const s=new THREE.Shape();if(a1-a0>6.28){s.absarc(0,0,ro,0,2*PI);const h=new THREE.Path();h.absarc(0,0,ri,0,2*PI,true);s.holes.push(h)}else{s.absarc(0,0,ro,a0,a1,false);s.absarc(0,0,ri,a1,a0,true);s.closePath()}const g=ext(s,len,b,56);g.rotateY(PI/2);return g};
const rg=(p,m,ri,ro,x0,x1,a0=0,a1=2*PI+.01,b=0)=>add(p,ring(ri,ro,x1-x0,a0,a1,b),m,x0,0,0);
const cx=(p,m,R0,R1,x0,x1,n=56)=>{const o=add(p,new THREE.CylinderGeometry(R1,R0,x1-x0,n),m,(x0+x1)/2,0,0);o.rotation.z=-PI/2;return o};// R0 at x0
const BK=[-PI/2,PI/2],FR=[PI/2,1.5*PI];
// ================= the gun
const G=new THREE.Group();S.add(G);const HB=new THREE.Group(),HF=new THREE.Group(),CUTS=new THREE.Group();G.add(HB,HF);HB.add(CUTS);
for(const[p,a]of[[HB,BK],[HF,FR]]){rg(p,M.blk,1.2,1.34,-.45,1.9,...a);rg(p,M.blk,1.2,1.40,-.52,-.40,...a,.02);rg(p,M.blk,1.2,1.50,1.82,2.0,...a,.03);rg(p,M.yel,1.03,1.2,1.5,2.03,...a);rg(p,M.blk,1.2,1.36,-2.0,-1.75,...a,.02);
 rg(p,M.blk,1.2,1.32,-1.8,-1.45,...a);
 if(p===HB)rg(p,M.blk,1.2,1.32,-1.5,-.45,...a)}
{const w0=PI+.02,w1=PI+.72;rg(HF,M.blk,1.2,1.32,-1.5,-.45,PI/2,w0);rg(HF,M.blk,1.2,1.32,-1.5,-.45,w1,1.5*PI);rg(HF,M.blk,1.2,1.32,-1.5,-1.38,w0,w1);rg(HF,M.blk,1.2,1.32,-.62,-.45,w0,w1);rg(HF,M.dark,1.222,1.236,-1.45,-.5,w0-.02,w1+.02);rg(HF,M.yel,1.236,1.262,-1.38,-.72,PI+.17,PI+.27);for(const q of[PI/2+.3,PI/2+1.0])rg(HF,M.blk,1.31,1.36,-1.75,-.5,q,q+.07,.01)}
for(const s of[-1,1]){const y0=s*1.2,y1=s*1.34;const a=Math.min(y0,y1),b=Math.max(y0,y1);box(CUTS,M.cutF,-2,1.85,a,b,-.01,.012);const c=s>0?[1.03,1.2]:[-1.2,-1.03];box(CUTS,M.cutF,1.52,2.02,c[0],c[1],-.01,.012)}
// top hook: lies flat on the body, opening to the far side
{const h=new THREE.Shape();h.moveTo(-1.5,-.28);h.lineTo(-1.02,-.28);h.quadraticCurveTo(-.86,.28,-.5,.5);h.quadraticCurveTo(0,.78,.5,.42);h.quadraticCurveTo(.86,.1,.9,-.42);h.lineTo(.62,-.5);h.quadraticCurveTo(.56,-.02,.3,.14);h.quadraticCurveTo(-.05,.32,-.34,.1);h.quadraticCurveTo(-.62,-.12,-.7,-.72);h.lineTo(-1.5,-.72);h.closePath();const q=ext(h,.3,.06,24);q.rotateX(PI/2);q.scale(.88,1,.88);add(HB,q,M.blk,-.32,1.72,.02);box(HB,M.blk,-1.72,-1.0,1.25,1.55,-.62,-.24);box(HB,M.blk,-.5,.2,1.25,1.52,.1,.5)}
// clutch lever on the near side + yellow tab + plain badge plate
{const pth=new THREE.CatmullRomCurve3([[-.86,.70],[-1.08,.5],[-1.34,.16],[-1.58,-.3],[-1.74,-.72],[-1.95,-1.05]].map(a=>new THREE.Vector3(a[0],a[1]*1.45,0))),n=40,w=.2,ri=1.36,ro=1.52,pos=[];const P=(x,a,r)=>[x,r*Math.sin(a),r*Math.cos(a)],q=(a,b,c,d)=>pos.push(...a,...b,...c,...a,...c,...d),E=[];for(let i=0;i<=n;i++){const u=i/n,p=pth.getPoint(u),t=pth.getTangent(u),W=w*(1-.25*u),L=[p.x-t.y*W,(p.y+t.x*W)/1.45],K=[p.x+t.y*W,(p.y-t.x*W)/1.45];E.push([P(...L,ro),P(...K,ro),P(...K,ri),P(...L,ri)])}for(let i=0;i<n;i++)for(let k=0;k<4;k++)q(E[i][k],E[i][(k+1)%4],E[i+1][(k+1)%4],E[i+1][k]);q(...E[0]);q(...E[n]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();const m=M.blk.clone();m.side=THREE.DoubleSide;m.color.set('#232428');add(HF,g,m);
 const a=.70;for(const[R,h,c]of[[.27,.17,m],[.12,.26,M.dark]]){const b=add(HF,new THREE.CylinderGeometry(R,R,h,R<.2?6:28),c,-.86,1.45*Math.sin(a),1.45*Math.cos(a));b.rotation.x=PI/2-a}box(HF,M.yel,-2.06,-1.68,-.16,0,1.22,1.5);
 const bt=new THREE.TextureLoader().load('badge.png',()=>{window.BD=1});bt.colorSpace=THREE.SRGBColorSpace;bt.anisotropy=8;const bg=new THREE.PlaneGeometry(1.62,.84,1,24),p=bg.attributes.position;for(let i=0;i<p.count;i++){const th=p.getY(i)/1.352-.12;p.setXYZ(i,.72+p.getX(i),1.352*Math.sin(th),1.352*Math.cos(th))}bg.computeVertexNormals();const o=add(HF,bg,std({map:bt,roughness:.42}));o.castShadow=false}
const HD=new THREE.Group();G.add(HD);// fixed handle
const sp=(pts,cl_)=>{const s=new THREE.Shape();s.moveTo(...pts[0]);for(let i=1;i<pts.length;i++){const q=pts[i];if(q.length==2)s.lineTo(...q);else s.quadraticCurveTo(...q)}s.closePath();return s};
{const s=sp([[.1,-1.15],[1.95,-1.15],[1.98,-1.65],[1.75,-2.0,1.95,-2.9],[2.25,-4.3,2.5,-5.1],[3.05,-5.3,3.0,-5.75],[2.3,-6.3,1.55,-5.95],[1.45,-5.7,1.72,-5.2],[1.55,-4.2,1.1,-3.1],[.7,-2.2,.25,-1.8]]);add(HD,ext(s,.74,.14,24),M.blk,0,0,-.37);box(HD,M.blk,1.45,2.0,-1.62,-1.2,-.5,.5);box(HD,M.yel,1.9,2.10,-1.46,-1.04,-.4,.4);cyl(HD,M.blk,.17,1.0,2.12,-1.66,0,24);for(let i=0;i<3;i++){const b=box(HD,M.dark,-.28,.28,-.03,.03,.36,.385);b.position.x=1.0+i*.24;b.position.y=-1.62+i*.05;b.rotation.z=-.85}{const q=add(HD,new THREE.TorusGeometry(.2,.02,8,32),M.dark,.72,-1.95,.372)}0}
// trigger: pivots high on the body, so a long pull gives the collar a short, strong move
const TR=new THREE.Group();TR.position.set(-.9,.55,0);G.add(TR);{const s=sp([[.95,-2.2],[.5,-2.12],[.3,-2.35],[-.05,-2.55,-.1,-2.85],[.02,-3.05,-.28,-3.3],[-.3,-3.55,-.62,-3.85],[-.75,-4.15,-1.1,-4.35],[-1.55,-4.6,-1.5,-4.95],[-1.2,-5.1,-.9,-4.85],[.1,-4.1,.75,-2.95]]);add(TR,ext(s,.5,.1,24),M.blk,0,0,-.25)}
// collar (grips the tube, slides)
const CO=new THREE.Group();G.add(CO);const coB=rg(CO,M.yel,1.02,1.17,-1.45,-.3,...BK,.02),coF=rg(CO,M.yel,1.02,1.17,-1.45,-.3,...FR,.02);const coC=new THREE.Group();CO.add(coC);for(const s of[1,-1])box(coC,M.cutF,-1.43,-.32,s>0?1.02:-1.17,s>0?1.17:-1.02,-.01,.013);
const teeth=new THREE.Group();CO.add(teeth);for(let i=0;i<6;i++){const q=rg(teeth,M.yel,.985,1.03,-1.35+i*.18,-1.29+i*.18,...BK)}
// fixed pusher on a thin arm with a blade
const XP=.5,PU=new THREE.Group();G.add(PU);cx(PU,M.push,.8,.84,XP,XP+.16);cx(PU,M.push,.5,.3,XP+.16,XP+.5);
{const s=sp([[XP+.18,-.3],[XP+1.15,-1.45],[XP+.42,-1.45],[XP+.2,-1.05],[XP+.16,-.8]]);add(PU,ext(s,.09,.0),M.push,0,0,-.045)}
const KN=add(PU,(()=>{const s=sp([[XP+.02,-1.32],[XP+.55,-.72],[XP+.62,-1.32]]);return ext(s,.07,.02)})(),M.hotB,0,0,-.035);KN.geometry.scale(1,1,1.6);
// tube
const TU=new THREE.Group();G.add(TU);const LT=8.5,RW=.07;const tA={h:rg(TU,M.tubeM,1-RW,1,0,1,...BK),f:rg(TU,M.tubeM,1-RW,1,0,1)},tB={h:rg(TU,M.tubeM,1-RW,1,0,1,...BK),f:rg(TU,M.tubeM,1-RW,1,0,1,-PI/2+.10,1.5*PI-.10)};
const tc=[1,-1].map(s=>box(TU,M.cutF,0,1,s>0?1-RW:-1,s>0?1:-1+RW,-.005,.012));tc.forEach(o=>{o.geometry.translate(.5,0,0);o.position.x=0});
const XBL=XP+.34;const SL=new THREE.Group();TU.add(SL);for(const q of[-1,1]){const o=box(SL,M.cutF,0,1,-1.02,-.92,q*.10-.012,q*.10+.012);o.geometry.translate(.5,0,0);o.position.x=0}
const TK=new THREE.Group();TU.add(TK);for(let i=1;i<9;i++)for(const q of[1,-1])box(TK,M.plung,i-.045,i+.045,q>0?.9:-1.03,q>0?1.03:-.9,-.01,.02);
const cap=cx(TU,M.tubeM,.3,.98,-.1,0);const capH=rg(TU,M.tubeM,0,1,-.06,0,...BK);
const nzl=new THREE.Group();TU.add(nzl);cx(nzl,M.noz,.3,.34,-1.0,0,32);cx(nzl,M.noz,.11,.28,-3.0,-1.0,32);for(let i=0;i<4;i++){const f=box(nzl,M.noz,-1.0,-.05,-.03,.03,-.42,.42);f.rotation.x=i*PI/4}const nzC=cx(nzl,M.caulk,.09,.1,-3.01,-2.9,24);
const CA=rg(G,M.caulk,0,.925,0,1,...BK);const CAf=box(G,M.caulk,0,1,-.925,.925,-.02,.006);CAf.geometry.translate(.5,0,0);
const PLh=rg(G,M.plung,0,.925,0,.28,...BK),PLr=rg(G,M.plung,.78,.925,.2,.5,...BK);const plc=box(G,M.cutF,0,.28,-.92,.92,-.02,.008);plc.geometry.translate(0,0,0);
let CUTLEN=99;// tube cut-off
// rope of caulk falling from the tip on the bench
const rope=add(G,new THREE.BufferGeometry(),M.caulk);const pile=add(G,new THREE.SphereGeometry(1,40,24),M.caulk);let lastRope='';
function setRope(tip,L,yb,gone=0){const k=[tip.x.toFixed(3),L.toFixed(3),gone.toFixed(2)].join();if(k===lastRope){rope.visible=L>.02;return}lastRope=k;rope.visible=L>.02;pile.visible=false;if(L<=.02)return;const pts=[],drop=tip.y-yb;let x=tip.x,y=tip.y,a=PI,sL=0;const ds=.05;while(sL<L&&y>yb+.1){pts.push(new THREE.Vector3(x,y,tip.z));const k=.62*Math.min(1,(L-sL)/1.5+.15);a+=ds*(a<1.5*PI-.04?k:0);x+=Math.cos(a)*ds;y+=Math.sin(a)*ds;sL+=ds}
 const rest=L-sL;if(y<=yb+.1){const n=Math.min(rest,26);for(let q=0;q<n;q+=.06){const th=q*2.1,R=.12+.33*Math.abs(Math.sin(q*.21+.5)),hh=yb+.1+Math.min(.62,q*.03);pts.push(new THREE.Vector3(x+R*Math.cos(th)-.0,hh,tip.z+R*Math.sin(th)))}}
 if(pts.length<2)pts.push(pts[0].clone().add(new THREE.Vector3(-.03,0,0)));rope.geometry.dispose();rope.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),Math.min(700,pts.length*2),.1,12,false);if(gone>0){const p=rope.geometry.attributes.position,N=Math.min(44,Math.min(700,pts.length*2));for(let i=0;i<N;i++){let x=0,y=0,z=0;for(let k=0;k<12;k++){x+=p.getX(i*13+k)/12;y+=p.getY(i*13+k)/12;z+=p.getZ(i*13+k)/12}const f=1-gone*Math.pow(1-i/N,1.3)*.97;for(let k=0;k<13;k++)p.setXYZ(i*13+k,x+(p.getX(i*13+k)-x)*f,y+(p.getY(i*13+k)-y)*f,z+(p.getZ(i*13+k)-z)*f)}p.needsUpdate=true}}
// ================= bench scene
const BE=new THREE.Group();S.add(BE);{const wt=cv(1024,512,(g,w,h)=>{let sd=9;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;g.fillStyle='#a9763f';g.fillRect(0,0,w,h);for(let i=0;i<160;i++){const y=rnd()*h,p=rnd()*6,a=3+rnd()*9,v=rnd();g.strokeStyle=v>.5?`rgba(80,45,18,${.1+rnd()*.3})`:`rgba(225,180,120,${.08+rnd()*.22})`;g.lineWidth=.8+rnd()*3;g.beginPath();for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x/170+p)*a);g.stroke()}});wt.colorSpace=THREE.SRGBColorSpace;wt.repeat.set(1/16,1/8);
 const wd=std({map:wt,roughness:.6,bumpMap:wear,bumpScale:.4});box(BE,wd,-26,22,-9.2,-7.4,-9,6);const sb=std({color:'#cfd3d6',roughness:.8});
 const V=steel('#3d5a75',.55);box(BE,V,.9,3.8,-7.4,-6.5,-2.2,2.2);box(BE,V,1.1,3.3,-6.5,-4.95,-1.5,-.5);box(BE,V,1.1,3.3,-6.5,-4.95,.5,1.5);box(BE,M.bolt,1.1,3.3,-5.7,-4.93,-.5,-.38);box(BE,M.bolt,1.1,3.3,-5.7,-4.93,.38,.5);const sc=cyl(BE,M.bolt,.22,3.2,2.2,-6,2.6,24);const hb=cyl(BE,M.bolt,.1,2.6,2.2,-6,3.9,16);hb.rotation.set(0,0,.5);}
const SCRAP=new THREE.Group();BE.add(SCRAP);box(SCRAP,std({color:'#d8d4ca',roughness:.75,bumpMap:wear,bumpScale:.5}),-2.4,2.0,-7.4,-7.1,-1.7,1.7);
// knife for the excess tube
const KF=new THREE.Group();G.add(KF);{const bl=sp([[0,.17],[-2.6,.17],[-3.0,-.2],[0,-.2]]),bd=sp([[-.1,.24],[.5,.34],[3.6,.36],[4.3,.2,4.25,-.2],[4.1,-.42,3.6,-.4],[2.4,-.28],[1.2,-.4],[.3,-.36],[-.1,-.24]]);const q=ext(bl,.05,.012);q.translate(0,0,-.025);q.rotateY(-PI/2);add(KF,q,M.edge);const e=ext(bd,.36,.09,20);e.translate(0,0,-.18);e.rotateY(-PI/2);add(KF,e,M.yel);const gr=sp([[1.0,.2],[3.5,.22],[3.7,-.22],[2.4,-.14],[1.2,-.24]]);const k=ext(gr,.42,.03,12);k.translate(0,0,-.21);k.rotateY(-PI/2);add(KF,k,M.grip);box(KF,M.grip,-.12,.12,.3,.48,.7,1.2);KF.rotation.order='ZYX'}
const CL=[];for(let i=0;i<24;i++){const o=rg(G,M.slot,.985,1.006,2.41,2.43,0,0+.001);o.geometry=ring(.99,1.006,.018,PI/2+i*PI/24,PI/2+(i+1)*PI/24+.01);CL.push([o,Math.cos(i*PI/24)])}
// ================= tight spot: tub edge + tile wall (left), vanity side (right), 16 in apart
const TS=new THREE.Group();S.add(TS);const ZB=-9;{
 const tile=cv(1024,1024,(g,w,h)=>{g.fillStyle='#b9b4aa';g.fillRect(0,0,w,h);let sd=3;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let j=0;j<8;j++)for(let i=-1;i<4;i++){const v=rnd()*14;g.fillStyle=`rgb(${104+v},${150+v},${158+v})`;g.fillRect(i*256+(j%2)*128+4,j*128+4,248,120)}});tile.colorSpace=THREE.SRGBColorSpace;const tl=(rx,ry)=>{const t=tile.clone();t.repeat.set(rx,ry);t.needsUpdate=true;return phy({map:t,roughness:.22,clearcoat:.6,clearcoatRoughness:.15,envMapIntensity:.7})};
 const T1=tl(1/16,1/12),pl=(w,h,m)=>{const g=new THREE.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w/16,u.getY(i)*h/16);m.map.repeat.set(1,1);return new THREE.Mesh(g,m)};
 const lw=pl(34,22,T1);lw.rotation.y=PI/2;lw.position.set(-8,10,8);lw.receiveShadow=true;TS.add(lw);
 const bw=new THREE.Mesh(new THREE.PlaneGeometry(40,40),std({color:'#c9c2b4',roughness:.9,bumpMap:wear,bumpScale:.4}));bw.position.set(0,6,ZB);bw.receiveShadow=true;TS.add(bw);
 const tub=phy({color:'#4a525b',roughness:.3,clearcoat:.6,clearcoatRoughness:.2,envMapIntensity:.6,bumpMap:wear,bumpScale:.1});box(TS,tub,-8,-4.6,-10,-1,ZB,26);const e=add(TS,new THREE.CylinderGeometry(.35,.35,35,24),tub,-4.62,-1.35,8.5);e.rotation.x=PI/2;
 const wt=cv(512,1024,(g,w,h)=>{let sd=5;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;g.fillStyle='#8a5730';g.fillRect(0,0,w,h);for(let i=0;i<150;i++){const x=rnd()*w,p=rnd()*6,a=3+rnd()*8;g.strokeStyle=rnd()>.5?`rgba(50,26,10,${.1+rnd()*.3})`:`rgba(200,140,85,${.08+rnd()*.2})`;g.lineWidth=.8+rnd()*3;g.beginPath();for(let y=0;y<=h;y+=16)g.lineTo(x+Math.sin(y/170+p)*a,y);g.stroke()}});wt.colorSpace=THREE.SRGBColorSpace;wt.repeat.set(1/8,1/16);
 const vm=std({map:wt,roughness:.5,bumpMap:wear,bumpScale:.3});const TV=new THREE.Group();TS.add(TV);window.TV=TV;box(TV,vm,8,16,-12,3,ZB,15);box(TV,phy({color:'#ece9e2',roughness:.2,clearcoat:.6}),7.6,16.5,3,4.1,ZB,15.6);
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(60,60),phy({map:(()=>{const t=cv(512,512,(g,w,h)=>{g.fillStyle='#5f5c57';g.fillRect(0,0,w,h);for(let i=0;i<2;i++)for(let j=0;j<2;j++){const v=150+((i+j)%2)*10;g.fillStyle=`rgb(${v},${v-6},${v-14})`;g.fillRect(i*256+4,j*256+4,248,248)}});t.colorSpace=THREE.SRGBColorSpace;t.repeat.set(5,5);return t})(),roughness:.45,clearcoat:.3}));fl.rotation.x=-PI/2;fl.position.y=-10;fl.receiveShadow=true;TS.add(fl)}
const crack=(()=>{const g=new THREE.PlaneGeometry(.3,34.6,1,140),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)*(.62+.22*Math.sin(y*1.1)*Math.sin(y*.53+1)+.1*Math.sin(y*4.3)))}const o=new THREE.Mesh(g,std({color:'#120e0b',roughness:1}));o.rotation.set(-PI/2,0,0);o.position.set(-7.86,-.985,8.3);TS.add(o);const q=o.clone();q.rotation.set(0,PI/2,PI/2);q.rotation.order='YXZ';q.rotation.set(0,PI/2,0);q.visible=false;return o})();
const BEAD=(()=>{const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(.3,0);s.quadraticCurveTo(.2,.2,0,.3);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:16});const o=add(TS,g,M.caulk,-8,-1,0);return o})();const beadEnd=add(TS,new THREE.SphereGeometry(.16,20,14),M.caulk);
// old-style gun: tip at local origin, axis +x, 23 in loaded
const OG=new THREE.Group();S.add(OG);{const q=new THREE.Group();OG.add(q);cx(q,M.noz,.1,.26,0,2.0,28);cx(q,M.noz,.3,.34,2.0,3.0,28);cx(q,M.tubeM,1,1,3.0,11.4);rg(q,M.red,1.03,1.12,3.1,12.0,-PI/2-1.2,-PI/2+1.2);rg(q,M.red,.5,1.15,2.9,3.05,-PI/2-1.3,-PI/2+1.3);rg(q,M.red,.2,1.15,11.7,11.95);box(q,M.red,11.9,13.3,-1.2,.45,-.4,.4);
 const s=sp([[12.3,-1.1],[13.4,-.9],[13.9,-2.6,14.6,-5.0],[14.3,-5.4,13.8,-5.2],[13.2,-3.2,12.4,-1.9]]);add(q,ext(s,.5,.08),M.red,0,0,-.25);const s2=sp([[11.95,-1.0],[12.4,-1.1],[12.6,-2.5,12.9,-4.3],[12.6,-4.7,12.3,-4.4],[11.9,-2.6,11.7,-1.4]]);add(q,ext(s2,.4,.06),M.dark,0,0,-.2);
 cx(q,M.rod,.15,.15,11.2,22.3,20);const c=new THREE.CatmullRomCurve3([[22.3,0,0],[22.75,.03,0],[22.9,.4,0],[22.7,.8,0],[22.2,.9,0]].map(a=>new THREE.Vector3(...a)));add(q,new THREE.TubeGeometry(c,30,.15,14),M.rod);const sg=add(q,new THREE.TubeGeometry(new (class extends THREE.Curve{getPoint(u,o=new THREE.Vector3()){const a=u*PI*12;return o.set(11.0+.9*u+.9,.34*Math.cos(a),.34*Math.sin(a))}})(),160,.04,8),M.bolt)}
// ================= timeline
const B=15.35,BARN=[[0,4.35],[B+9.05,99]];const barn=t=>BARN.some(b=>t>=b[0]&&t<b[1]);
const STR=.3;// pumps: squeeze a..b, release c..d
const PUMP=[[9.2,9.75,9.85,10.02],[11.0,12.05,12.3,12.4],[12.5,13.0,13.08,13.25],[13.3,13.8,13.88,14.05],[14.1,14.6,14.7,14.9],[16.75,17.6,17.68,17.84],[17.95,18.75,18.8,18.95],[19.0,19.8,20.08,20.3]];
const BASE=t=>t<7.0?lp(-5.2,0,ramp(t,5.45,6.7)):t<15.1?.2:t<19.45?.9:t<B+6.9?1.1:2.0;// tube position reset between shots (time skips)
function gun(t){let tr=0,s=BASE(t),n=0;for(const p of PUMP){const q=ramp(t,p[0],p[1]);tr=Math.max(tr,q*(1-ramp(t,p[2],p[3])));n+=q}s+=STR*n;return{tr,s,n}}
const TILT=.30;
function state(t){const bn=barn(t);TS.visible=bn;BE.visible=!bn;OG.visible=false;G.visible=true;KF.visible=false;rope.visible=pile.visible=false;S.backgroundIntensity=t>=15.1&&t<19.45?1.5:.75;
 TV.position.x=t>20?-3.9:0;const q=gun(t);let whole=bn||t<4.5,ghost=false,cut=!whole,s=q.s,tr=q.tr,gr=0;CUTLEN=99;
 const end=t>=B+9.05;if(!bn&&t>=B+8.66)CUTLEN=.4;
 if(bn){TR.rotation.z=.3*.9;let z=0;
  if(t<2.6){OG.visible=true;G.visible=false;const TH=46.5*D;let a=TH;const h=.42;if(t<h)a=TH+.34*Math.pow((h-t)/h,1.5);else if(t<h+.5)a=TH+.05*Math.sin((t-h)/.5*PI);else a=TH+.006*Math.sin(t*46)*ss((t-h-.5)/.2)*(1-ramp(t,2.0,2.3));
   OG.position.set(-7.75,-.72,-5);OG.rotation.set(0,0,0);OG.rotation.order='YZX';OG.rotation.y=-a;OG.rotation.z=.07;setBead(-5,-5)}
  else{s=end?4.2:3.1;if(end)CUTLEN=.4;const u=end?(t-(B+9.05))/4.9:(t-2.6)/1.75;const sl=end?0:(1-out((t-2.6)/.38));z=end?lp(7.5,-2,cl(u)):lp(1,-2.5,cl((u-.2)/.8));const tip=[-7.72,-.8,z],xn=-(8.5-.7-XP)+s-3;/* tip local x */G.rotation.order='YZX';G.rotation.set(0,end?-.05:-.12,TILT);const v=new THREE.Vector3(xn,0,0).applyEuler(G.rotation);G.position.set(tip[0]-v.x+sl*1.2,tip[1]-v.y+sl*1.2,tip[2]-v.z+sl*10);setBead(z,end?10:1)}
 }else{G.position.set(0,0,0);G.rotation.set(0,0,0);TR.rotation.z=.30*tr;if(t>=B+6.9){whole=true;cut=false}if(t>=15.1&&t<19.45){ghost=true;cut=false}}
 if(whole){}
 const op=bn||t>=B+6.9?0:ramp(t,4.55,5.3);HF.visible=(whole||op<1)&&!ghost;HF.position.set(1.5*op,-1*op*op,6.5*op);HF.rotation.y=.5*op;if(t>=4.35&&t<7)cut=true;CUTS.visible=cut&&!whole;HB.visible=HD.visible=TR.visible=!ghost;BE.visible=!bn&&!ghost;
 // tube
 const show=!(t>=4.35&&t<5.4);const xP=XP,back=xP+.7+s,front=back-LT;const pl=s<0?xP+s:xP;const be=Math.min(back,2+CUTLEN);
 TU.visible=CA.visible=PLh.visible=PLr.visible=show;TU.position.set(0,0,0);const xB=XBL;const a1=Math.min(be,xB);
 const H2=cut&&!whole;tA.h.visible=tB.h.visible=H2;tA.f.visible=tB.f.visible=!H2;for(const o of[tA.h,tA.f]){o.position.x=front;o.scale.x=Math.max(.001,a1-front)}for(const o of[tB.h,tB.f]){o.visible=o.visible&&be>xB+.01;o.position.x=xB;o.scale.x=Math.max(.001,be-xB)}
 tc.forEach(o=>{o.visible=H2;o.position.x=front;o.scale.x=be-front});TK.visible=H2;TK.position.x=front;cap.visible=!H2;capH.visible=H2;cap.position.x=front-.05;capH.position.x=front-.06;nzl.position.x=front;
 CA.visible=CAf.visible=PLr.visible=plc.visible=PLh.visible=show&&H2;CA.position.x=front;CA.scale.x=CAf.scale.x=Math.max(.01,pl-.28-front);CAf.position.x=front;PLh.position.x=pl-.28;plc.position.x=pl-.28;PLr.position.x=pl-.28;
 CO.position.x=STR*tr;const gp=t>9&&t<15?(t<10.05?tr>0?1:0:Math.max(ramp(t,10.2,10.5)*(1-ramp(t,12.3,12.4)),tr>0?1:0)):tr>0?1:0;const sc=lp(1.035,1.0,gp);CO.scale.set(1,sc,sc);coF.visible=!H2&&!ghost;coC.visible=H2;CO.visible=!ghost;teeth.visible=H2;
 if(M.tubeM.transparent!==ghost){M.tubeM.transparent=ghost;M.tubeM.needsUpdate=true}M.tubeM.opacity=ghost?.36:1;M.tubeM.depthWrite=!ghost;SL.visible=ghost;SL.position.x=XBL;SL.scale.x=be-XBL;PU.visible=true;
 // flow
 const tip=new THREE.Vector3(front-3,0,0);if(!bn&&t>=9&&t<B+6.9&&!ghost){const n0=t<12.42?0:t<15.1?0:PUMP.length-1-.9;let L;if(t<12.42)L=.0+7*STR*q.n;else if(t<15.1)L=7*STR*q.n;else L=16+4*ramp(t,19.45,19.8);SCRAP.position.x=tip.x-1.2;setRope(tip,L,-7.1,t<19&&0||(t<23?ramp(t,19.86,20.1):0));rope.position.y=t>20.12?-150*Math.pow(t-20.12,2):0;if(t>20.42)rope.visible=false;SCRAP.visible=true}else SCRAP.position.x=front-4.2;
 // knife
 if(t>=B+7.5&&t<B+9.05){const a=B+8.05,b=B+8.75;KF.visible=t>a-.35&&t<b+.5;const u=ramp(t,a,b);KF.position.set(2.42,lp(1.45,-1.35,u)+ramp(t,b+.1,b+.5)*-3+(1-ramp(t,a-.35,a))*3,2.05);KF.rotation.x=.10;for(const[o,y]of CL)o.visible=t<b-.02&&KF.position.y-.15<y}else for(const q of CL)q[0].visible=false;
 return{...q,s,front,back,tip,whole,ghost}}
// cut-off piece (falls)
const PC=new THREE.Group();G.add(PC);rg(PC,M.tubeM,1-RW,1,0,2.6,-PI/2+.07,1.5*PI-.07);
function piece(t,st){const b=B+8.66;PC.visible=!barn(t)&&t>=b&&t<B+9.05;if(!PC.visible)return;const u=t-b;PC.position.set(2.42+u*.9,-Math.min(6.3,26*u*u),0);PC.rotation.set(0,0,-Math.min(.16,u*1.1)*(u<.49?1:0));if(u>.49)PC.position.set(2.42+.44+Math.min(1,(u-.49)*2)*.8,-6.3,0);PC.scale.x=Math.max(.01,(st.back-2.42)/2.6)}
function setBead(z,z0){BEAD.visible=beadEnd.visible=z0>z+.01;BEAD.position.z=z;BEAD.scale.z=Math.max(.01,z0-z);beadEnd.position.set(-7.88,-.88,z)}
// ================= cameras
const f=(p,l,v=34)=>({p,l,f:v});
const CAMS=[
 [0,2.6,f([2.0,31,24],[1.5,-1.6,3.7],42.5),f([1.9,29,22.5],[1.5,-1.6,3.9],42.5)],
 [2.6,4.35,f([2.0,29,22],[1.3,-1.6,1.6],42),f([1.4,24,18.5],[.5,-1.4,-.4],42)],
 [4.35,7.0,f([-5.2,3.6,16.5],[-.9,-1.4,0],38),f([-5.4,3.0,15],[-1.3,-1.0,0],38)],
 [7.0,9.0,f([-4.4,2.8,11],[.15,-.3,0],34),f([-3.6,2.0,7.8],[.35,-.15,0],34)],
 [9.0,10.02,f([-4.8,1.0,17],[-1.5,-1.9,0],38),f([-4.4,.9,16],[-1.5,-1.9,0],38)],
 [10.02,12.42,f([-4.6,2.9,10.6],[-.3,.1,0],34),f([-3.6,2.2,9.2],[.0,.0,0],34)],
 [12.42,13.9,f([-14.5,3.8,11.5],[-3.4,-.5,0],38),f([-15.5,3.4,10.5],[-4.4,-.7,0],38)],
 [13.9,15.1,f([-15.5,1.4,9.2],[-9.3,-1.2,0],38),f([-15.2,.9,8.4],[-9.5,-1.5,0],38)],
 [15.1,16.65,f([-5.6,-3.4,7.6],[.5,.1,0],36),f([-4.6,-3.4,6.6],[.5,0,0],36)],
 [16.65,19.45,f([-3.4,-3.9,4.6],[.6,-.5,0],36),f([-.4,-4.6,4.6],[1.0,-.5,0],36)],
 [19.45,20.75,f([-14.0,1.6,15.0],[-3.7,-2.0,0],40),f([-13.4,1.4,14.2],[-4.0,-2.1,0],40)],
 [20.75,22.25,f([-12.0,1.0,6.4],[-6.6,-.5,0],36),f([-11.0,.8,5.0],[-6.5,-.3,0],36)],
 [22.25,B+9.05,f([8.6,4.8,15.6],[1.9,-1.4,0],38),f([7.6,4.2,13.8],[1.8,-1.2,0],38)],
 [B+9.05,B+10.75,f([-1.4,25,20],[-1.9,-1.8,4.2],41),f([-1.5,22,18.5],[-2.1,-1.7,3.2],41)],
 [B+10.75,DUR+1,f([2.2,13,21],[-1.4,.3,4.0],42),f([.9,9.5,16],[-1.6,.9,-.3],42)]];
const V3=a=>new THREE.Vector3(...a);const key=S.children.find(o=>o.isDirectionalLight&&o.castShadow);S.add(key.target);const KO=key.position.clone();
const fill=new THREE.DirectionalLight('#fff4e6',0);S.add(fill,fill.target);
function pose(t,st){const k=CAMS.find(q=>t>=q[0]&&t<q[1])||CAMS[CAMS.length-1],u0=cl((t-k[0])/(k[1]-k[0])),u=lp(u0,ss(u0),.5),m=(a,b)=>a.map((v,i)=>lp(v,b[i],u));let p=V3(m(k[2].p,k[3].p)),l=V3(m(k[2].l,k[3].l));let sh=0;for(const h of[.42])if(t>=h&&t<h+.3)sh+=.09*Math.exp(-(t-h)*13);p.x+=Math.sin(t*113)*sh+.03*Math.sin(t*.9);p.y+=Math.cos(t*97)*sh+.03*Math.sin(t*1.3+1);
 
 if(window.CAMO){p=V3(window.CAMO[0]);l=V3(window.CAMO[1])}
 cam.position.copy(p);cam.up.set(0,1,0);cam.lookAt(l);cam.fov=lp(k[2].f,k[3].f,u);cam.updateProjectionMatrix();key.target.position.copy(l);key.position.copy(l).add(barn(t)?V3([3,20,16]):st.ghost?V3([-7,-6,12]):KO);fill.intensity=st.ghost?1.2:.5;fill.position.copy(p);fill.target.position.copy(l)}
// ================= overlay
r.setSize(720,1280);r.setPixelRatio(1);
const cvs=document.createElement('canvas');cvs.width=W;cvs.height=H;const g=cvs.getContext('2d');document.body.appendChild(cvs);
const YE='#ffc61a',RE='#b3161b',GR='#1f8f48';const FN="'Montserrat','Liberation Sans',sans-serif";
const scr=p=>{const v=p.clone?p.clone():V3(p);v.applyMatrix4(G.matrixWorld).project(cam);return[(v.x+1)*W/2,(1-v.y)*H/2]};
const txt=(s,x,y,z,c='#fff',al='center',wt=800,st=.12)=>{g.font=`${wt} ${z}px ${FN}`;g.textAlign=al;g.textBaseline='alphabetic';if(st){g.lineJoin='round';g.lineWidth=z*st;g.strokeStyle='rgba(8,8,10,.9)';g.strokeText(s,x,y)}g.fillStyle=c;g.fillText(s,x,y)};
// red shop tag, slightly torn and tilted
function rtag(t,a,b,s,x,y,z=70,col=RE,rot=-.02){if(t<a||t>b)return;const u=out((t-a)/.14);g.save();g.translate(x,y);g.rotate(rot);g.scale(.75+.25*u,.75+.25*u);g.globalAlpha=Math.min(u*1.6,1,cl((b-t)/.07));const L=s.split('|');g.font=`900 ${z}px ${FN}`;const w=Math.max(...L.map(q=>g.measureText(q).width))+z*.8,h=L.length*z*1.08+z*.5;g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=18;g.shadowOffsetY=8;g.fillStyle=col;g.beginPath();const n=14;for(let i=0;i<=n;i++)g.lineTo(-w/2+w*i/n,-h/2+((i*37)%5-2)*1.4);for(let i=0;i<=n;i++)g.lineTo(w/2-w*i/n,h/2+((i*53)%5-2)*1.4);g.closePath();g.fill();g.shadowBlur=0;g.shadowOffsetY=0;L.forEach((q,i)=>txt(q,0,-h/2+z*.25+z*1.08*(i+.83),z,col===YE?'#15130d':'#fff','center',900,0));g.restore();g.globalAlpha=1}
function lab(t,a,b,s,p,dx,dy,z=58){if(t<a||t>b)return;const[x,y]=scr(p),u=out((t-a)/.18);dy=Math.max(dy,455-y);g.globalAlpha=cl((b-t)/.07);g.strokeStyle='#fff';g.lineWidth=6;g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=8;g.beginPath();g.moveTo(x,y);g.lineTo(x+dx*u,y+dy*u);g.stroke();g.beginPath();g.arc(x,y,11,0,7);g.fillStyle='#fff';g.fill();g.shadowBlur=0;g.globalAlpha=1;if(u>.45){g.font=`900 ${z}px ${FN}`;const w=g.measureText(s).width/2+z*.4;rtag(t,a+.05,b,s,cl(x+dx,w+40,W-w-40),y+dy+(dy<0?-z*.5:z*.5),z,RE,0)}}
// flat red arrow following a 3D direction
function arr(t,a,b,p,q,w=34,c='#e3262c'){if(t<a||t>b)return;const[x,y]=scr(p),[x2,y2]=scr(q),n=Math.hypot(x2-x,y2-y)||1,vx=(x2-x)/n,vy=(y2-y)/n,u=out((t-a)/.25),L=n*u+8*Math.sin(t*9),ex=x+vx*L,ey=y+vy*L,hx=w*1.55;g.globalAlpha=cl((b-t)/.07);g.beginPath();const P=[[0,w/2],[L-hx,w/2],[L-hx,w*1.15],[L,0],[L-hx,-w*1.15],[L-hx,-w/2],[0,-w/2]];P.forEach(([d,o],i)=>{const X=x+vx*Math.max(0,d)-vy*o,Y=y+vy*Math.max(0,d)+vx*o;i?g.lineTo(X,Y):g.moveTo(X,Y)});g.closePath();g.lineJoin='round';g.lineWidth=10;g.strokeStyle='#14100f';g.stroke();g.fillStyle=c;g.fill();g.globalAlpha=1}
const photo=new Image();photo.src='seller.jpg';
let CAP=[];
function over(t,st){const Y=540;
 rtag(t,-1,1.45,"STOP FIGHTING|THE PUSH ROD",W/2,Y,86);rtag(t,1.5,2.55,"WON'T FIT",W/2,Y,96);
 for(const[h,x,y]of[[.42,740,1330]])if(t>=h&&t<h+.75){const u=t-h;g.save();g.translate(x,y);g.rotate(-.12);const z=.7+.5*out(u/.1);g.scale(z,z);g.globalAlpha=cl((.75-u)/.12);txt('CLUNK!',0,0,110,YE,'center',900,.2);g.restore();g.globalAlpha=1}
 rtag(t,2.95,4.3,'NO PUSH ROD',W/2,Y-20,86,GR);
 arr(t,5.5,6.75,[-4.6,-1.9,.3],[-2.2,-1.9,.3]);rtag(t,5.75,6.95,'LOADS FROM THE FRONT',W/2,Y-40,62);
 lab(t,7.75,8.95,"TUBE'S PLUNGER",[XP-.14,-.45,0],-300,70,42);lab(t,7.15,8.95,'PUSHER: NEVER MOVES',[XP+.1,.2,.5],60,-430);
 arr(t,9.05,9.98,[-4.7,-3.0,.3],[-2.5,-3.0,.3]);rtag(t,9.2,9.98,'SQUEEZE',W/2,Y-20,86);
 lab(t,10.15,11.15,'COLLAR GRABS THE TUBE',[-.9+CO.position.x,1.1,0],0,-300,56);
 arr(t,11.15,12.38,[-2.5,-1.75,.3],[-.9,-1.75,.3],40);rtag(t,11.3,12.38,'TUBE SLIDES BACK',W/2,Y-20,72);
 arr(t,12.5,13.88,[-.3,0,.1],[-4.6,0,.1],46);rtag(t,12.55,13.85,'NOWHERE ELSE TO GO',W/2,Y-40,66);rtag(t,14.25,15.05,'OUT THE TIP',W/2,Y-20,80);
 rtag(t,15.4,16.6,'HOW DOES IT|GET THROUGH?',W/2,Y-10,74);
 lab(t,17.0,19.4,'BLADE SLITS THE TUBE',[XP+.17,-1.15,.06],-60,-560,62);arr(t,17.2,19.4,[.9,-1.9,0],[2.3,-1.9,0]);
 arr(t,19.75,20.85,[-2.6,-3.3,.3],[-4.7,-3.3,.3]);rtag(t,19.85,20.85,'LET GO',W/2,Y-20,86);rtag(t,20.98,22.2,'FLOW STOPS',W/2,Y-20,86,GR);
 rtag(t,22.5,23.45,'TUBE STICKS OUT?',W/2,Y-20,74);rtag(t,23.5,24.38,'CUT IT OFF',W/2,Y-20,86);rtag(t,B+9.15,B+10.7,'FITS TIGHTER SPOTS',W/2,Y-40,72,GR);
 rtag(t,B+10.75,B+11.9,'SILIGUN',W/2,Y-20,104,YE);rtag(t,B+11.95,B+13.45,'FITS PLASTIC|10 OZ TUBES',W/2,Y+10,78);
 if(t>=4.6&&t<22.2){g.globalAlpha=.9*cl((t-4.6)/.2);txt('Simplified cutaway',W/2,t>=15.1&&t<19.45?1535:1405,34,'#fff','center',700,.16);g.globalAlpha=1}
 // real product card
 const a=B+13.5;if(t>=a){const u=1,z=1.0+.13*ss((t-a)/3.2);g.save();g.globalAlpha=u;g.fillStyle='rgba(8,9,12,.55)';g.fillRect(0,0,W,H);g.translate(W/2,930+60*(1-u));g.scale(z,z);g.rotate(.018*Math.sin((t-a)*2.4));g.beginPath();g.roundRect(-430,-400,860,800,44);g.fillStyle='#fff';g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=40;g.fill();g.shadowBlur=0;g.clip();g.drawImage(photo,30,130,940,810,-415,-340,830,715);g.restore();rtag(t,a+.05,99,'UNDER $46',W/2,452,112,YE);rtag(t,a+1.3,99,'TAP THE LINK BELOW',W/2,1420+10*Math.sin(t*7),76)}
 // badges
 txt('#ad  ·  AI-generated video',W/2,318,38,'#fff','center',700,.16);
 let c=null;for(const x of CAP)if(t>=x[0]-.02&&t<x[1])c=x;if(c&&t>2.6&&t<B+13.5){txt(c[2],W/2,t>=15.1&&t<19.45?1470:1310,78,'#fff','center',900,.2)}}
export function seek(t){const st=state(t);piece(t,st);if(KF.visible&&CUTLEN<1)0;G.updateMatrixWorld(true);r.toneMappingExposure=barn(t)?.85:.95;S.environmentIntensity=barn(t)?.42:.6;pose(t,st);r.shadowMap.autoUpdate=true;draw();g.clearRect(0,0,W,H);g.imageSmoothingQuality='high';g.drawImage(r.domElement,0,0,W,H);const v=g.createRadialGradient(W/2,H*.48,H*.32,W/2,H*.5,H*.74);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.4)');g.fillStyle=v;g.fillRect(0,0,W,H);over(t,st)}
window.isBlur=t=>!!(Math.round(t*30)%2);window.OPENER={seek,setCaps:c=>CAP=c,jpg:()=>cvs.toDataURL('image/jpeg',.94),ready:false};
const ff=new FontFace('Montserrat','url(mont.ttf)',{weight:'100 900'});ff.load().then(x=>{document.fonts.add(x);return Promise.all([700,800,900].map(w=>document.fonts.load(w+' 40px Montserrat')))}).catch(e=>console.warn('font',e.message)).then(()=>photo.decode()).then(()=>{OPENER.ready=true;draw()});
