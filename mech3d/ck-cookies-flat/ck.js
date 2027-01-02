// Chef Knife: why cookies bake flat (CK-2027-01-02-12). Cartoon toon look from ck-steak-gray (tbase/tover).
import {S,cam,THREE,W,H,D,M,box,add,std,cv,rnd,key,puffs} from './tbase.js';
import {cl,ss,lp,out,tx,tag,shoot,run,g} from './tover.js';
const V3=THREE.Vector3,F=x=>x-Math.floor(x);
S.environmentIntensity=.42;key.position.set(-5,9,8);key.color.set('#fff6e6');key.intensity=2.0;key.target.position.set(0,1,0);key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-6,right:6,top:7,bottom:-4});
const srgb=t=>{t.colorSpace=THREE.SRGBColorSpace;return t};
const GT=new THREE.DataTexture(new Uint8Array([118,138,178,222,255]),5,1,THREE.RedFormat);GT.minFilter=GT.magFilter=THREE.NearestFilter;GT.needsUpdate=true;
const vmat=(o={})=>new THREE.MeshToonMaterial({vertexColors:true,gradientMap:GT,...o});
// ---- soft kitchen wall behind everything (warm cream tiles, shelf with jars)
{const t=srgb(cv(2240,1440,(q,w,h)=>{q.fillStyle='#f3d7b4';q.fillRect(0,0,w,h);q.lineWidth=7;q.strokeStyle='#fbe8cf';for(let y=0;y<14;y++){q.beginPath();q.moveTo(0,y*112);q.lineTo(w,y*112);q.stroke();for(let x=0;x<14;x++){q.beginPath();q.moveTo(x*172+(y%2)*86,y*112);q.lineTo(x*172+(y%2)*86,y*112+112);q.stroke()}}
 const I='#4a3024',sh=(f,c)=>{q.beginPath();f();q.fillStyle=c;q.fill();q.strokeStyle=I;q.lineWidth=9;q.stroke()};const Y=520;sh(()=>q.rect(-20,Y,w+40,36),'#9c6b45');
 for(let i=0;i<13;i++){const x=40+i*172,k=i%3;if(k==0){sh(()=>q.roundRect(x,Y-160,100,160,20),['#8fc7b8','#f2a07b','#c9b3e6'][i%3]);sh(()=>q.roundRect(x+14,Y-190,72,34,10),'#fff3dc')}else if(k==1){sh(()=>q.roundRect(x+10,Y-110,84,110,14),'#fff3dc');sh(()=>q.rect(x+10,Y-70,84,26),'#e5635a')}else{sh(()=>q.ellipse(x+52,Y-60,48,60,0,0,7),'#f6c65b')}}}));
 const p=add(S,new THREE.PlaneGeometry(56,36),new THREE.MeshBasicMaterial({map:t}),0,4.5,-11);p.castShadow=p.receiveShadow=false;p.userData.noInk=1;S.background=new THREE.Color('#f3d7b4')}
S.children.forEach(l=>{if(l.isDirectionalLight&&l.position.z<-5){l.color.set('#ffd2a0');l.intensity=.8}});
// counter
const counter=box(S,std({color:'#6f8fa6'}),-12,12,-.6,0,-6,6);
const CL=new THREE.Plane(new V3(0,0,-1),0);
// ================= COOKIE =================
const NP=34,NT=72;
const DOUGH=new THREE.Color('#e6b574'),GOLD=new THREE.Color('#d9973f'),BRN=new THREE.Color('#a9612a'),COLD=new THREE.Color('#e9cfa4');
function prof(s){const R=lp(.34,.86,s),Hh=.15+.55*Math.pow(1-s,1.8),pb=lp(.5,.12,s),pe=lp(1,.55,s),P=[];
 for(let i=0;i<=NP;i++){const f=-Math.PI/2+Math.PI*i/NP,c=Math.cos(f),sn=Math.sin(f);let x=R*Math.pow(Math.abs(c),pe),y;if(sn<0)y=Hh*.5*(1-Math.pow(-sn,pb));else y=Hh*.5*(1+sn);if(i==0)x=0;if(i==NP)x=0;P.push([x,y])}
 const yMin=P[0][1];P.forEach(p=>p[1]-=yMin);return{P,R,Hh}}
const bump=(th,i,s)=>1+lp(1,.4,ss(s/.25))*(Math.sin(Math.PI*i/NP)*(.07+.02*s)*Math.sin(5*th+i*.4)+.04*Math.sin(11*th+1.7+i*.6)+.03*Math.sin(3*th+i*.9)+.025*(1-s)*Math.sin(17*th+i*1.3));
function cookie(par,nc=16,seed=1){const G=new THREE.Group();par.add(G);const geo=new THREE.LatheGeometry(prof(0).P.map(p=>new THREE.Vector2(...p)),NT);geo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count*3),3));
 const mat=vmat();const m=add(G,geo,mat);let sd=seed*977;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const chips=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,8),std({color:'#2e1a10'}),nc);chips.castShadow=true;chips.frustumCulled=false;G.add(chips);chips.userData.perI=1;
 const cd=[...Array(nc)].map(()=>({th:rr()*6.283,f:.06+.8*(2/Math.PI)*Math.asin(rr()),sz:.6+rr()*.6}));
 const o={G,m,mat,chips,cd,s:0,bake:0,set(s,bake=0,cold=0,tg=0){this.s=s;this.bake=bake;const{P,R,Hh}=prof(s),p=geo.attributes.position,c=geo.attributes.color,tmp=new THREE.Color();let k=0;
  for(let j=0;j<=NT;j++){const th=j/NT*6.2832;for(let i=0;i<=NP;i++,k++){const b=bump(th,i,s),x=P[i][0]*b,y=P[i][1]*(1+.03*Math.sin(7*th+i)*Math.pow(P[i][0]/R,2));p.setXYZ(k,x*Math.sin(th),y,x*Math.cos(th));
   const e=Math.pow(P[i][0]/R,3),bt=Math.min(1,y/Math.max(.05,Hh*.35));tmp.copy(DOUGH).lerp(COLD,cold*.35).lerp(GOLD,Math.min(1,bake*(.32+tg+.68*Math.pow(e,.7)))).lerp(BRN,bake*bake*((.75+tg)*e*e+.3*(1-bt)+.25*tg));c.setXYZ(k,tmp.r,tmp.g,tmp.b)}}
  p.needsUpdate=c.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();
  const Mx=new THREE.Matrix4(),Q=new THREE.Quaternion(),Pp=new V3(),Sc=new V3();
  cd.forEach((d,n)=>{const f=d.f*Math.PI/2,i=Math.min(NP,Math.round((f+Math.PI/2)/Math.PI*NP)),b=bump(d.th,i,s),x=P[i][0]*b,y=P[i][1];Pp.set(x*Math.sin(d.th)*.965,y*.97-.01+.016*s,x*Math.cos(d.th)*.965);Q.setFromEuler(new THREE.Euler(0,d.th,0));const z=.055*d.sz*(1-.25*s);Sc.set(z,z*lp(.75,.45,s),z);chips.setMatrixAt(n,Mx.compose(Pp,Q,Sc))});chips.instanceMatrix.needsUpdate=true;return this}};
 return o.set(0)}
// cut face of a cookie (cap at z=0 in the cookie's frame)
const secC=document.createElement('canvas');secC.width=1024;secC.height=512;const sG=secC.getContext('2d'),secT=srgb(new THREE.CanvasTexture(secC));
const XM=1.2,YM=1.0,cx=x=>(x+XM)/(2*XM)*1024,cy=y=>512-y/YM*512;
let ps=5;const pr=()=>(ps=(ps*16807)%2147483647)/2147483647;
const POCK=[...Array(9)].map((_,i)=>({u:-.62+1.24*(i%5)/4+(pr()-.5)*.12,v:i<5?.32+pr()*.12:.62+pr()*.1,r:.16+pr()*.05})).map((p,i)=>i>=5?{...p,u:-.45+.3*(i-5)+(pr()-.5)*.1}:p);
const CHS=[...Array(8)].map(()=>({u:(pr()*2-1)*.7,v:.2+pr()*.6,r:.06+pr()*.03,a:pr()*3}));
const secM=new THREE.MeshBasicMaterial({map:secT,side:THREE.DoubleSide});
function secGeo(s){const{P}=prof(s),sh=new THREE.Shape();const bR=i=>bump(Math.PI/2,i,s),bL=i=>bump(3*Math.PI/2,i,s);
 P.forEach((p,i)=>sh[i?'lineTo':'moveTo'](p[0]*bR(i),p[1]));for(let i=NP-1;i>0;i--)sh.lineTo(-P[i][0]*bL(i),P[i][1]);sh.closePath();const ge=new THREE.ShapeGeometry(sh,4),q=ge.attributes.position,u=ge.attributes.uv;for(let i=0;i<q.count;i++)u.setXY(i,(q.getX(i)+XM)/(2*XM),q.getY(i)/YM);return ge}
function paintSec(s,melt,bake,soft){const q=sG,{P,R,Hh}=prof(s);q.fillStyle=bake>0?'#d8a466':'#f2d7a4';q.fillRect(0,0,1024,512);
 q.save();q.beginPath();P.forEach((p,i)=>q[i?'lineTo':'moveTo'](cx(p[0]),cy(p[1])));for(let i=NP;i>=0;i--)q.lineTo(cx(-P[i][0]),cy(P[i][1]));q.closePath();
 q.strokeStyle=`rgba(${lp(214,176,bake)|0},${lp(170,102,bake)|0},${lp(110,44,bake)|0},1)`;q.lineWidth=16+20*bake;q.stroke();q.clip();
 // little air holes in baked dough
 if(bake>0){for(let i=0;i<70;i++){const x=(pr()*2-1)*R,y=pr()*Hh;q.fillStyle=`rgba(190,140,80,${.35*bake})`;q.beginPath();q.ellipse(cx(x),cy(y),5+pr()*9,3+pr()*5,0,0,7);q.fill()}}
 if(soft>0){const gr=q.createRadialGradient(cx(0),cy(Hh*.5),10,cx(0),cy(Hh*.5),R*300);gr.addColorStop(0,`rgba(206,146,78,${soft})`);gr.addColorStop(.7,`rgba(214,158,90,${soft*.6})`);gr.addColorStop(1,'rgba(214,158,90,0)');q.fillStyle=gr;q.fillRect(0,0,1024,512)}
 for(const p of POCK){const mm=Math.pow(melt,1.2),r=p.r*(1-.55*mm)*(1-bake);if(r<.004||mm>.97)continue;const x=p.u*R,y=lp(p.v*Hh,.05,mm*mm),rx=r*R/.4*300*.42*(1+1.6*mm),ry=r*300*.42*Math.max(.35,Hh/.78)*(1-.65*mm);q.save();q.translate(cx(x),cy(y));q.fillStyle='#ffd21f';q.beginPath();for(let k=0;k<=24;k++){const a=k/24*6.2832,w=1+.13*Math.sin(3*a+p.u*9)+.08*Math.sin(5*a+p.v*7);q[k?'lineTo':'moveTo'](Math.cos(a)*rx*w,Math.sin(a)*ry*w)}q.closePath();q.fill();q.strokeStyle='rgba(190,140,0,.7)';q.lineWidth=3;q.stroke();q.fillStyle='rgba(255,250,215,.85)';q.beginPath();q.ellipse(-rx*.3,-ry*.35,rx*.28,ry*.2,-.3,0,7);q.fill();q.restore()}
 if(melt>0&&bake<.5){q.fillStyle=`rgba(255,206,30,${.95*melt})`;q.fillRect(0,cy(.03+.07*melt),1024,120)}
 for(const c of CHS){const x=c.u*R,y=.03+c.v*(Hh-.06);q.fillStyle=soft>0?'#5a321c':'#4a2a1a';q.beginPath();q.ellipse(cx(x),cy(y),c.r*260*(1+s*.3),c.r*260*lp(.85,.55,s),c.a*.3,0,7);q.fill();if(soft>0){q.fillStyle='rgba(255,255,255,.35)';q.beginPath();q.ellipse(cx(x)-6,cy(y)-5,7,4,0,0,7);q.fill()}}
 q.restore();secT.needsUpdate=true}
// butter pool under a melting cookie
const poolM=std({color:'#ffd34d',transparent:true,opacity:.75});
// ================= OVEN =================
const OV=new THREE.Group();S.add(OV);const OW=2.3,OD=1.8,OH=3.9,WT=.28;
const enam=std({color:'#efe4cf'}),cav=std({color:'#444b5e'}),cutM=M.cut;
box(OV,cav,-OW,OW,0,.42,-OD,OD);box(OV,cav,-OW,OW,OH-.55,OH-.25,-OD,OD);box(OV,cav,-OW,-OW+WT,0,OH,-OD,OD);box(OV,cav,OW-WT,OW,0,OH,-OD,OD);box(OV,cav,-OW,OW,0,OH,-OD,-OD+WT);
// outer shell with red cut edges on the open front
box(OV,enam,-OW-.12,OW+.12,-.02,OH,-OD-.12,-OD);box(OV,enam,-OW-.12,-OW,-.02,OH,-OD,OD);box(OV,enam,OW,OW+.12,-.02,OH,-OD,OD);box(OV,enam,-OW-.12,OW+.12,OH-.25,OH+.02,-OD,OD);
for(const[x0,x1,y0,y1]of[[-OW-.12,-OW+WT,0,OH],[OW-WT,OW+.12,0,OH],[-OW,OW,0,.42],[-OW,OW,OH-.55,OH]])box(OV,cutM,x0,x1,y0,y1,OD-.01,OD+.02).castShadow=false;
// control panel on top
const pan=box(OV,enam,-OW-.12,OW+.12,OH,OH+.7,-OD-.12,-OD+.5);
const dial=new THREE.Group();OV.add(dial);dial.position.set(-1.35,OH+.36,-OD+.5);{const d=add(dial,new THREE.CylinderGeometry(.24,.26,.16,32),std({color:'#2d3440'}),0,0,.08);d.rotation.x=Math.PI/2;const n=box(dial,std({color:'#ff6a3d'}),-.03,.03,.04,.21,.15,.19)}
const dispC=document.createElement('canvas');dispC.width=256;dispC.height=96;const dG=dispC.getContext('2d'),dT=srgb(new THREE.CanvasTexture(dispC));
const disp=add(OV,new THREE.PlaneGeometry(1.1,.42),new THREE.MeshBasicMaterial({map:dT}),.35,OH+.36,-OD+.505);disp.castShadow=false;
function setDisp(s,col){dG.fillStyle='#1b2230';dG.fillRect(0,0,256,96);dG.font='400 64px Anton,sans-serif';dG.textAlign='center';dG.fillStyle=col;dG.fillText(s,128,72);dT.needsUpdate=true}
const lampM=new THREE.MeshBasicMaterial({color:'#555'}),lamp=add(OV,new THREE.SphereGeometry(.1,16,12),lampM,1.45,OH+.36,-OD+.5);
// heating elements: rods that glow
const elM=std({color:'#5a4b48',emissive:'#ff5a1f',emissiveIntensity:0});const els=[];
for(const z of[-1.1,-.2,.7]){const e=add(OV,new THREE.CylinderGeometry(.05,.05,2*OW-.8,12),elM,0,OH-.75,z);e.rotation.z=Math.PI/2;els.push(e)}
// rack
const rackM=std({color:'#b9c2cc'});const RY=1.45;for(let i=0;i<9;i++){const r=add(OV,new THREE.CylinderGeometry(.025,.025,2*OD-.4,8),rackM,-1.8+i*.45,RY,0);r.rotation.x=Math.PI/2}
for(const z of[-OD+.35,OD-.35]){const r=add(OV,new THREE.CylinderGeometry(.03,.03,2*OW-.5,8),rackM,0,RY,z);r.rotation.z=Math.PI/2}
const ovL=new THREE.PointLight('#ff8a3a',0,8);ovL.position.set(0,2.6,.8);S.add(ovL);
const heat=puffs(60,'#ffb070');
// ================= TRAY =================
const TR=new THREE.Group();S.add(TR);const trM=std({color:'#c7cfd8'});box(TR,trM,-1.55,1.55,0,.06,-1.05,1.05);for(const s of[-1,1]){box(TR,trM,-1.6,1.6,0,.14,s*1.05-.05,s*1.05+.05);box(TR,trM,s*1.55-.05,s*1.55+.05,0,.14,-1.05,1.05)}
const parch=add(TR,new THREE.PlaneGeometry(2.75,1.75),std({color:'#fdf9f0',side:THREE.DoubleSide}),0,.15,0);parch.rotation.x=-Math.PI/2;
const CK=[];const POS=[[-1.0,-.48],[0,-.48],[1.0,-.48],[-1.0,.5],[0,.5],[1.0,.5]];POS.forEach(([x,z],i)=>{const c=cookie(TR,34,i+2);c.G.position.set(x,.152,z);c.G.rotation.y=i*1.3;CK.push(c);
 const pl=add(c.G,new THREE.CircleGeometry(1,40),poolM,0,.004,0);pl.rotation.x=-Math.PI/2;pl.castShadow=false;c.pool=pl});
const HERO=CK[4];HERO.G.rotation.y=0;HERO.mat.clippingPlanes=[];const hSec=add(HERO.G,secGeo(0),secM,0,0,0);hSec.castShadow=false;
const chipClip=HERO.chips.material;HERO.pool.material=poolM.clone();
function heroCut(on,s,melt,bake,soft){const pl=on?[CL]:[];HERO.mat.clippingPlanes=pl;HERO.mat.side=on?THREE.DoubleSide:THREE.FrontSide;HERO.chips.material.clippingPlanes=pl;HERO.pool.material.clippingPlanes=pl;hSec.visible=on;if(on){const wp=new V3();HERO.G.getWorldPosition(wp);CL.constant=wp.z;hSec.geometry.dispose();hSec.geometry=secGeo(s);paintSec(s,melt,bake,soft)}}
const steam=puffs(40,'#ffffff');
// ================= FRIDGE =================
const FR=new THREE.Group();S.add(FR);const frW=2.4,frD=1.7;const frM=std({color:'#f4f6f8'}),frI=std({color:'#cfe6f4'});
box(FR,frI,-frW,frW,-.1,.25,-frD,frD);box(FR,frI,-frW,-frW+.25,-.1,4.2,-frD,frD);box(FR,frI,frW-.25,frW,-.1,4.2,-frD,frD);box(FR,frI,-frW,frW,-.1,4.2,-frD,-frD+.25);box(FR,frI,-frW,frW,3.95,4.2,-frD,frD);
for(const[x0,x1,y0,y1]of[[-frW,-frW+.25,-.1,4.2],[frW-.25,frW,-.1,4.2],[-frW,frW,-.1,.25],[-frW,frW,3.95,4.2]])box(FR,std({color:'#9fb6c8'}),x0,x1,y0,y1,frD-.01,frD+.02).castShadow=false;
const shelf=box(FR,std({color:'#e8f6ff',transparent:true,opacity:.75}),-frW+.25,frW-.25,1.3,1.36,-frD+.25,frD-.1);
box(FR,frM,-frW-.12,-frW,-.1,4.32,-frD-.12,frD);box(FR,frM,frW,frW+.12,-.1,4.32,-frD-.12,frD);box(FR,frM,-frW-.12,frW+.12,4.2,4.32,-frD-.12,frD);box(FR,frM,-frW-.12,frW+.12,-.1,4.32,-frD-.12,-frD);
const door=new THREE.Group();FR.add(door);door.position.set(frW,-.1,frD);door.rotation.y=1.9;{box(door,frM,-2*frW*.5,0,0,4.3,-.22,0);box(door,frI,-2*frW*.5+.15,-.15,.2,4.1,-.02,.06);for(const y of[1.2,2.4,3.4]){box(door,frM,-2*frW*.5+.2,-.2,y,y+.08,.06,.4);box(door,frM,-2*frW*.5+.2,-.2,y,y+.35,.36,.42)}box(door,std({color:'#9aa6b2'}),-2*frW*.5+.15,-2*frW*.5+.3,1.6,3.0,-.35,-.22)}
{const ju=std({color:'#f2a07b'}),mk=std({color:'#ffffff'});{const mt=srgb(cv(128,192,(q,w,h)=>{q.fillStyle='#ffffff';q.fillRect(0,0,w,h);q.fillStyle='#4f8fd0';q.fillRect(0,60,w,70);q.fillStyle='#fff';q.font='400 44px Anton,sans-serif';q.textAlign='center';q.fillText('MILK',64,112)}));const c=add(FR,new THREE.BoxGeometry(.55,1.0,.55),[mk,mk,mk,mk,std({map:mt}),mk],-1.55,.76,-.7);const r=add(FR,new THREE.CylinderGeometry(0,.42,.3,4),mk,-1.55,1.41,-.7);r.rotation.y=Math.PI/4}box(FR,ju,-1.3,-.85,.25,1.0,-1.2,-.7);const eg=add(FR,new THREE.CylinderGeometry(.35,.35,.5,24),std({color:'#8fc7b8'}),1.6,.5,-.8)}
const frL=new THREE.PointLight('#bfe4ff',0,7);frL.position.set(0,3.4,.6);S.add(frL);const frost=puffs(50,'#dff3ff');
// ================= BUTTER =================
const BU=new THREE.Group();S.add(BU);const plate=add(BU,new THREE.LatheGeometry([[0,0],[1.5,0],[2.3,.2],[2.35,.26],[2.25,.27],[1.5,.08],[0,.08]].map(p=>new THREE.Vector2(...p)),90),std({color:'#f4f1ea',side:THREE.DoubleSide}));
const bGeo=new THREE.BoxGeometry(2.4,.82,.9,60,16,24);const bP0=bGeo.attributes.position.array.slice();{const p=bGeo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=.1;const cxp=Math.sign(x)*Math.max(0,Math.abs(x)-1.2+r),cyp=Math.sign(y)*Math.max(0,Math.abs(y)-.41+r),czp=Math.sign(z)*Math.max(0,Math.abs(z)-.45+r);const d=Math.hypot(cxp,cyp,czp);if(d>0){const k=r/d;p.setXYZ(i,x-cxp+cxp*k,y-cyp+cyp*k,z-czp+czp*k)}}bP0.set(p.array)}
const butter=add(BU,bGeo,std({color:'#ffd457'}),0,.49,0);butter.rotation.y=-.35;
function dent(k){const p=bGeo.attributes.position;for(let i=0;i<p.count;i++){const x=bP0[i*3],y=bP0[i*3+1],z=bP0[i*3+2];let dy=0;if(y>.3){const r=Math.hypot(x-.35,z);dy=-.3*k*Math.max(0,1-Math.pow(r/.36,2))}p.setXYZ(i,x,y+dy,z)}p.needsUpdate=true;bGeo.computeVertexNormals()}
const spoon=new THREE.Group();S.add(spoon);{const b=add(spoon,new THREE.SphereGeometry(.36,28,16,0,6.2832,Math.PI/2,Math.PI/2),std({color:'#cfd8e0',side:THREE.DoubleSide}));b.scale.set(1.0,.55,.78);b.rotation.x=Math.PI;const h=add(spoon,new THREE.CylinderGeometry(.06,.08,3.2,14),std({color:'#cfd8e0'}),0,1.62,0)}
// ================= BOWL + FLOUR =================
const BW=new THREE.Group();S.add(BW);BW.scale.setScalar(.72);const bowl=add(BW,new THREE.LatheGeometry([[0,0],[.8,0],[1.5,.45],[1.75,1.15],[1.82,1.2],[1.7,1.2],[1.62,1.12],[1.38,.5],[.8,.12],[0,.12]].map(p=>new THREE.Vector2(...p)),80),std({color:'#8fc7b8',side:THREE.DoubleSide}));
const dG2=new THREE.IcosahedronGeometry(1,5);{const p=dG2.attributes.position;for(let i=0;i<p.count;i++){const v=new V3().fromBufferAttribute(p,i),n=1+.08*Math.sin(v.x*5)*Math.sin(v.z*4+1)+.05*Math.sin(v.y*7);p.setXYZ(i,v.x*n,v.y*n,v.z*n)}dG2.computeVertexNormals()}
const dough=add(BW,dG2,std({color:'#ecc88f'}),0,.85,0);dough.scale.set(1.35,.55,1.35);
const dChips=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8),std({color:'#4a2a1a'}),22);BW.add(dChips);{const Mx=new THREE.Matrix4();for(let i=0;i<22;i++){const a=i*2.4,r=Math.sqrt((i+.5)/22)*1.1;const y=.85+.55*Math.sqrt(Math.max(0,1-(r/1.35)**2));Mx.compose(new V3(Math.cos(a)*r,y+.02,Math.sin(a)*r),new THREE.Quaternion(),new V3(.07,.05,.07));dChips.setMatrixAt(i,Mx)}}
const bagT=srgb(cv(256,320,(q,w,h)=>{q.fillStyle='#f5efe2';q.fillRect(0,0,w,h);q.fillStyle='#d8c7a8';for(let i=0;i<6;i++)q.fillRect(0,40+i*50,w,4);q.fillStyle='#c0503f';q.fillRect(30,110,196,100);q.fillStyle='#fff';q.font='400 64px Anton,sans-serif';q.textAlign='center';q.fillText('FLOUR',128,185)}));
const bag=add(BW,new THREE.BoxGeometry(1.4,2.2,.9,4,8,4),[std({color:'#efe6d4'}),std({color:'#efe6d4'}),std({color:'#e6dcc6'}),std({color:'#efe6d4'}),std({map:bagT}),std({color:'#efe6d4'})],-3.0,1.1,-.4);bag.rotation.y=.2;

// ================= END: two cookies on a board =================
const EN=new THREE.Group();S.add(EN);const bd=add(EN,new THREE.BoxGeometry(5.6,.25,4.8),M.oak,0,.125,0);
const good=cookie(EN,18,21),bad=cookie(EN,18,33);good.G.position.set(-.85,.25,0);bad.G.position.set(.62,.25,0);
// ================= state =================
const ALL=[OV,TR,FR,BU,spoon,BW,EN];
function off(){CK.forEach(c=>{c.G.visible=true;c.G.scale.set(1,1,1)});trM.color.set('#7b8694');TR.scale.setScalar(1);ALL.forEach(o=>o.visible=false);[heat,steam,frost].forEach(a=>a.forEach(s=>s.visible=false));ovL.intensity=0;frL.intensity=0;elM.emissiveIntensity=0;elM.color.set('#5a4b48');CK.forEach(c=>c.pool.visible=false);heroCut(false);lampM.color.set('#555');TR.position.set(0,RY+.03,0);TR.rotation.set(0,0,0);setDisp('OFF','#6b7687');dial.rotation.z=0}
function oven(hot){OV.visible=true;elM.emissiveIntensity=1.6*hot;elM.color.set('#5a4b48').lerp(new THREE.Color('#ff7a3a'),hot);ovL.intensity=6*hot;
 heat.forEach((s,i)=>{const u=s.userData,k=F(performance.now?0:0)+F(TT*(.25+.2*u.w)+u.p);s.visible=false;s.position.set((u.w*2-1)*1.8,lp(.6,OH-.8,k),(u.q-.5)*2.4);s.scale.setScalar(.5+.6*u.sz);s.material.opacity=.13*hot*Math.sin(Math.PI*k)})}
let TT=0;
function bakeAll(s,bake,melt,pool){CK.forEach((c,i)=>{const sp=s+(i%3==1?0:.03*Math.sin(i*2));c.set(Math.min(1,sp),bake);c.pool.visible=pool>0;const R=prof(Math.min(1,sp)).R;c.pool.scale.setScalar(R*(1+.18*pool));c.pool.position.y=.002})}
function steamUp(t,x,y,z,am,n=30){steam.forEach((s,i)=>{const u=s.userData,k=F(t*(.35+.3*u.w)+u.p);s.visible=i<n&&am>0;s.position.set(x+(u.w-.5)*1.4+.15*Math.sin(t*2+i),y+k*2.2,z+(u.q-.5)*.9);s.scale.setScalar(.3+.7*k);s.material.opacity=.32*am*Math.sin(Math.PI*k)})}
// ---- shots (times = output seconds, tied to the voice)
const C2=(p,l)=>[p,l];const DUR=35.0;
const melt=(t,a,b)=>ss((t-a)/(b-a));
const SH=[
 // HOOK: warm dough slumping into puddles inside a hot oven
 [0,2.3,C2([2.9,5.6,9.6],[0,1.55,0]),C2([2.3,5.1,8.5],[0,1.6,.1]),'',t=>{oven(1);setDisp('350°F','#7dff9a');lampM.color.set('#5dff8a');TR.visible=true;const s=lp(.62,.98,ss(t/2.25));bakeAll(s,.5,1,s)}],
 // WHY: hero cookie cut open, butter pockets melt, dough slumps
 [2.3,4.4,C2([.15,2.35,4.35],[0,1.72,.5]),C2([.1,2.2,3.9],[0,1.7,.5]),'',t=>{oven(1);TR.visible=true;const m=melt(t,2.5,4.1),s=lp(.05,.85,ss((t-2.7)/1.6));bakeAll(.05,0,0,0);CK.forEach(c=>c.set(lp(.05,.6,ss((t-2.7)/1.6)),0));HERO.set(s,0);HERO.pool.visible=m>.3;HERO.pool.scale.setScalar(prof(s).R*1.04);heroCut(true,s,m,0,0)}],
 // DO THIS: the finished thick cookie
 [4.4,5.95,C2([1.0,2.2,4.6],[0,.5,0]),C2([.7,2.0,4.1],[0,.5,0]),'',t=>{EN.visible=true;good.set(.3,.9,0,.12);bad.G.visible=false;good.G.position.set(0,.25,0);good.G.scale.setScalar(1.25);good.pool&&0;steamUp(t,0,.9,0,.8,20)}],
 // FIRST: butter soft but cool, dents, not smears
 [5.95,10.3,C2([2.5,4.0,6.4],[0,.6,0]),C2([1.2,3.3,4.2],[.3,.6,0]),'',t=>{BU.visible=true;spoon.visible=true;const k=ss((t-8.4)/.45),up=ss((t-9.0)/.5);dent(Math.min(k,1));const wx=.35*Math.cos(-.35),wz=-.35*Math.sin(-.35);spoon.position.set(wx+(1-k)*1.2+up*1.4,.98+(1-k)*1.6-.2*k*(1-up)+up*1.8,wz);spoon.rotation.set(0,0,-.75-.3*up)}],
 // THEN: chill the scooped balls
 [10.3,13.3,C2([3.6,3.9,10.4],[.4,2.0,0]),C2([3.2,3.6,9.4],[.4,1.95,0]),'',t=>{FR.visible=true;TR.visible=true;TR.position.set(0,1.37,lp(1.6,0,ss((t-10.35)/.8)));frL.intensity=3;CK.forEach(c=>{c.set(0,0,ss((t-11)/1.5));c.G.visible=true});frost.forEach((s,i)=>{const u=s.userData,k=F(t*(.2+.15*u.w)+u.p);s.visible=true;s.position.set((u.w*2-1)*2,lp(.4,3.8,k),(u.q-.5)*2.6);s.scale.setScalar(.4+.5*u.sz);s.material.opacity=.22*Math.sin(Math.PI*k)})}],
 // NEXT: oven to 350, a few extra minutes after the beep; cool tray with parchment slides in
 [13.3,19.7,C2([.0,3.4,12.6],[0,2.55,0]),C2([.0,3.2,11.4],[0,2.45,0]),'',t=>{const h=ss((t-13.6)/2.4);oven(h);ovL.intensity=2.2*h;const d=Math.round(lp(0,350,ss((t-14.0)/1.0)));dial.rotation.z=-2.2*ss((t-14.0)/1.0);setDisp(t<14.0?'OFF':'350°F',t>17.15?'#7dff9a':'#ffb05a');if(t>17.15)lampM.color.set('#5dff8a');
  TR.visible=true;const k=ss(cl((t-18.0)/1.1)),ar=Math.sin(Math.PI*k);TR.scale.setScalar(lp(.78,1,k));TR.position.set(0,lp(.02,RY+.03,k)+.5*ar,lp(3.4,0,k));CK.forEach(c=>c.set(0,0,.6))}],
 // AFTER THAT: bake, edges go golden
 [19.7,23.6,C2([2.9,3.5,7.0],[0,1.5,0]),C2([2.4,3.2,6.3],[0,1.5,0]),'',t=>{oven(1);ovL.intensity=2.5;TR.visible=true;const u=ss((t-19.8)/3.2);CK.forEach(c=>{c.set(lp(0,.42,u),lp(0,1,u));c.G.scale.set(1,lp(1,.85,u),1)})}],
 // FINALLY: out while the middle still looks soft (cut open)
 [23.6,26.85,C2([.1,4.2,4.4],[0,.12,.15]),C2([.05,3.95,4.05],[0,.12,.15]),'',t=>{TR.visible=true;TR.position.set(0,0,0);CK.forEach((c,i)=>{c.set(.42,1);c.G.scale.set(1,.85,1);c.G.visible=c===HERO||i==0||i==2});HERO.set(.62,1);heroCut(true,.62,0,1,ss((t-24.2)/.6));steamUp(t,0,.5,.5,.7,16)}],
 // no raw dough
 [26.85,30.9,C2([-1.0,4.2,9.0],[-.95,.75,0]),C2([-.95,3.9,8.4],[-.95,.75,0]),'',t=>{BW.visible=true}],
 // END: chilled vs warm
 [30.9,DUR+.5,C2([.0,2.55,6.9],[.0,.4,.1]),C2([.0,2.4,6.45],[.0,.4,.1]),'',t=>{EN.visible=true;bad.G.visible=true;good.G.position.set(0,.25,-.6);good.G.scale.set(1.05,1.55,1.05);bad.G.scale.set(.88,.32,.88);bad.G.position.set(0,.25,.85);good.set(.27,.9,0,.12);bad.set(1,1,0,.55);0}]];
function play(t){TT=t;const k=SH.find(s=>t>=s[0]&&t<s[1])||SH[SH.length-1];off();k[5](t);shoot([[k[0],k[1],k[2],k[3],k[4]]],t);
 [heat,steam,frost].forEach(a=>a.forEach(s=>{if(s.visible)s.material.color.set(a===heat?'#ffc090':'#ffffff')}))}
// ---- overlays
function fadeA(t,a,b){return Math.min(out((t-a)/.16),cl((b-t)/.12))}
const big=(s,x,y,z,c,al='center')=>tx(s,x,y,z,c,al);
function title(t,a,b,ls){if(t<a||t>b)return;const q=a<=0?cl((b-t)/.12):fadeA(t,a,b);ls.forEach(l=>{if(t>=(l[5]??a)){const k=l[5]?out((t-l[5])/.16):1;g.globalAlpha=q*k;big(l[0],l[1],l[2]+(1-k)*24,l[3],l[4])}});g.globalAlpha=1}
function pill(t,a,b,s,x,y,z,bg,fg='#fff'){if(t<a||t>b)return;const k=fadeA(t,a,b);g.globalAlpha=k;g.font=`400 ${z}px Anton,sans-serif`;const w=g.measureText(s).width+z*1.0;g.fillStyle=bg;g.strokeStyle='#1d2733';g.lineWidth=z*.07;g.beginPath();g.roundRect(x-w/2,y-z*1.02,w,z*1.42,z*.3);g.fill();g.stroke();g.fillStyle=fg;g.textAlign='center';g.textBaseline='alphabetic';g.fillText(s,x,y);g.globalAlpha=1}
const stp=(t,n,a,b,L,y=270)=>{if(t<a||t>b)return;pill(t,a,b,n,W/2,y,86,'#7a3e1d');L.forEach((l,i)=>{const e=L[i+1]?L[i+1][0]:0;if(t<l[0]||(e&&t>=e))return;const k=i?out((t-l[0])/.16):1;pill(t,i?l[0]-.3:l[0],e?e+.3:b,l[1],W/2,y+164,(l[2]||124)*(.9+.1*k),'#fff3dc','#1d2733')})};
const clock=(t,a,b,m,n='',x=200,y=1390)=>{if(t<a||t>b)return;const k=fadeA(t,a,b),u=cl((t-a)/(b-a-.25));g.save();g.globalAlpha=k;g.fillStyle='#fff3dc';g.strokeStyle='#1d2733';g.lineWidth=10;g.beginPath();g.arc(x,y,118,0,7);g.fill();g.stroke();g.fillStyle='#e5382c';g.beginPath();g.moveTo(x,y);g.arc(x,y,96,-Math.PI/2,-Math.PI/2+u*6.2832);g.closePath();g.fill();g.restore();g.globalAlpha=k;tx(m,x+150,y+(n?12:30),100,'#fff');if(n)tx(n,x+152,y+112,84,'#ffc14d');g.globalAlpha=1};
const mark=(t,a,x,y,ok)=>{const k=out((t-a)/.2);if(t<a)return;g.save();g.translate(x,y);g.scale(k,k);g.fillStyle=ok?'#2f9e5b':'#e5382c';g.strokeStyle='#1d2733';g.lineWidth=8;g.beginPath();g.arc(0,0,62,0,7);g.fill();g.stroke();g.strokeStyle='#fff';g.lineWidth=18;g.lineCap='round';g.lineJoin='round';g.beginPath();if(ok){g.moveTo(-28,2);g.lineTo(-8,24);g.lineTo(30,-22)}else{g.moveTo(-22,-22);g.lineTo(22,22);g.moveTo(22,-22);g.lineTo(-22,22)}g.stroke();g.restore()};
window.CAPY=t=>t>30.9?250:1500;
function endLab(t,a,p,s,col,ok,dx=0){if(t<a)return;const v=new THREE.Vector3(...p).project(cam),x=(v.x+1)*W/2,y=(1-v.y)*H/2,k=out((t-a)/.2);g.globalAlpha=k;g.font='400 120px Anton,sans-serif';const w=g.measureText(s).width;mark(t,a+.3,x-w/2-10,y+dx-42,ok);tx(s,x+62,y+dx,120,col,'center');g.globalAlpha=1}
const OVER=t=>{
 title(t,0,2.26,[['WHY DO COOKIES',W/2,350,96,'#fff'],['GO FLAT?',W/2,515,160,'#ffc14d']]);
 title(t,2.35,4.36,[['THE BUTTER',W/2,270,118,'#fff'],['MELTS FIRST',W/2,440,150,'#ffd84a']]);tag(t,2.55,3.6,'BUTTER',[-.2,1.75,.5],-260,-160,'#ffd84a');
 title(t,4.45,5.9,[['DO THIS',W/2,390,180,'#ffc14d']]);
 tag(t,6.3,8.3,'BUTTER',[-.6,.95,.2],-140,260,'#ffd84a');stp(t,'FIRST',6.0,10.25,[[6.0,'SOFT BUT COOL'],[8.4,'DENTS, NOT SMEARS',110]]);
 stp(t,'THEN',10.35,13.25,[[10.35,'CHILL THE DOUGH BALLS',104]]);clock(t,11.2,13.2,'30+ MIN','',200,1720);
 tag(t,14.3,17.9,'CHILLED DOUGH',[-.5,.35,3.4],-120,-260,'#7fd8ff');tag(t,18.5,19.6,'PARCHMENT',[1.25,RY+.1,.8],-160,-300,'#ffe6a8');stp(t,'NEXT',13.35,19.65,[[13.35,'OVEN TO 350°F'],[15.85,'EXTRA MINUTES AFTER THE BEEP',84],[18.1,'COOL TRAY + PARCHMENT',100]]);
 stp(t,'AFTER THAT',19.75,23.55,[[19.75,'BAKE 10-12 MIN'],[22.2,'EDGES GO GOLDEN',112]]);
 stp(t,'FINALLY',23.65,26.8,[[23.65,'PULL THEM OUT'],[24.9,'MIDDLE STILL SOFT',110]]);
 title(t,26.9,30.85,[["DON'T EAT",W/2,270,118,'#fff'],['RAW DOUGH',W/2,440,150,'#ff5a45'],['RAW FLOUR CAN CARRY GERMS',W/2,560,72,'#fff',28.75]]);
 if(t>=30.95){endLab(t,30.95,[0,1.15,-.6],'CHILLED','#7fd8ff',true,-50);endLab(t,31.0,[0,.2,1.7],'WARM','#ffffff',false,130);if(t>33.6)pill(t,33.6,99,'FOLLOW FOR MORE',W/2,1800,96,'#e5382c')}};
// ---- YouTube cut: slow-motion opening, main from its DO THIS shot (shift 2.1 s)
const YT=!!window.YT,YO=6.2,MT=t=>t<10.1?t-1.8:t+.14;
function ytOpen(t){t=t*6.5/YO;TT=t;off();oven(1);setDisp('350°F','#7dff9a');lampM.color.set('#5dff8a');TR.visible=true;const m=ss((t-1.0)/4.4),sp=ss((t-1.5)/4.5),s=lp(.05,.85,sp);CK.forEach(c=>c.set(lp(.05,.6,sp),0));HERO.set(s,0);HERO.pool.visible=m>.3;HERO.pool.scale.setScalar(prof(s).R*1.15);heroCut(true,s,m,0,0);
 shoot([[0,YO,C2([.7,2.15,4.9],[0,1.66,.5]),C2([.12,2.2,3.95],[0,1.7,.5]),'s']],t)}
function ytOver(t){t=t*6.5/YO;pill(t,0,6.45,'SLOW-MO',230,1660,70,'#e5382c');title(t,0,2.1,[['WHY SO',W/2,270,130,'#fff'],['FLAT?',W/2,450,170,'#ffc14d']]);
 title(t,2.2,3.4,[['WATCH THE',W/2,270,118,'#fff'],['BUTTER',W/2,450,170,'#ffd84a']]);tag(t,2.3,3.4,'BUTTER',[-.2,1.75,.5],-260,-160,'#ffd84a');
 title(t,3.45,4.5,[['IT MELTS',W/2,270,118,'#fff'],['FIRST',W/2,450,170,'#ffd84a']]);title(t,4.55,6.45,[['THE DOUGH',W/2,270,118,'#fff'],['SLIDES FLAT',W/2,450,160,'#ffc14d']])}
run(YT?34.45:DUR,t=>{if(YT&&t<YO)ytOpen(t);else play(YT?MT(t):t)},t=>{if(YT&&t<YO)ytOver(t);else OVER(YT?MT(t):t)});
