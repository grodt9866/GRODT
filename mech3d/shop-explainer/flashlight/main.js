import {r,S,cam,THREE,W,H,D,M,add,box,cyl,steel,cv,wear,draw} from "./base.js";
import {RectAreaLightUniformsLib} from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
// SHOP EXPLAINER: WARSUN T7 EDC flashlight. 1 unit = 1 inch. Traced from the seller's photos (wt/seller_*.jpg): 4.37 x 0.98 x 0.31 in,
// oval COB panel on the front near the head, lens across the head end, short black clip with a slot on a 3-screw silver plate at the head end on the back,
// magnet in the tail end. No lettering drawn.
RectAreaLightUniformsLib.init();
const DUR=25.5,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lp=(a,b,u)=>a+(b-a)*u,out=x=>1-Math.pow(1-cl(x),3),ramp=(t,a,b)=>ss((t-a)/(b-a)),PI=Math.PI,V=(x,y,z)=>new THREE.Vector3(x,y,z),V3=a=>new THREE.Vector3(...a);
const std=o=>new THREE.MeshStandardMaterial(o);
let NL=0;
const key=S.children.find(o=>o.isDirectionalLight&&o.castShadow);key.intensity=0;S.children.filter(o=>o.isDirectionalLight&&!o.castShadow).forEach(o=>o.intensity=.35);
const amb=new THREE.HemisphereLight('#8aa0c0','#20180f',.32);S.add(amb);const FILL=new THREE.PointLight('#cfd8ff',0,60,1.2);S.add(FILL);const RIM=new THREE.SpotLight('#9fb8ff',0,80,.5,.6,1);RIM.position.set(-14,30,-20);S.add(RIM,RIM.target);S.background=window.bgt;S.backgroundIntensity=.16;
M.anod=std({color:'#1b1d20',roughness:.42,metalness:.55,bumpMap:wear,bumpScale:.05});
M.cob=new THREE.MeshStandardMaterial({color:'#e8d878',roughness:.35,emissive:'#fff6d8',emissiveIntensity:0});
M.lens=new THREE.MeshStandardMaterial({color:'#e6dc9a',roughness:.2,emissive:'#fff6d8',emissiveIntensity:0});
M.plate=steel('#c8ccd0',.3);M.clipm=std({color:'#141517',roughness:.38,metalness:.6});M.mag=steel('#b9bec3',.25);
M.frame=std({color:'#1d1f22',roughness:.7,metalness:.5,bumpMap:wear,bumpScale:.8});M.rust=std({color:'#3a2d24',roughness:.9,metalness:.2,bumpMap:wear,bumpScale:1.2});
M.conc=std({color:'#5a5a58',roughness:.95,bumpMap:wear,bumpScale:1.5});M.alu=steel('#aab1b8',.35);M.wr=steel('#c5cad0',.28);const DEN=cv(512,512,(g,w,h)=>{g.fillStyle='#2e4a72';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const x=Math.random()*w,y=Math.random()*h;g.strokeStyle=`rgba(${200+Math.random()*55|0},${210+Math.random()*45|0},255,${.05+Math.random()*.12})`;g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+6,y+6);g.stroke()}g.strokeStyle='#d9a441';g.lineWidth=5;g.setLineDash([14,10]);for(const y of[40,70]){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}});DEN.colorSpace=THREE.SRGBColorSpace;DEN.repeat.set(1,1);M.jean=std({map:DEN,roughness:.95,bumpMap:wear,bumpScale:2});
const rr=(w,h,rad)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+rad,y);s.lineTo(x+w-rad,y);s.quadraticCurveTo(x+w,y,x+w,y+rad);s.lineTo(x+w,y+h-rad);s.quadraticCurveTo(x+w,y+h,x+w-rad,y+h);s.lineTo(x+rad,y+h);s.quadraticCurveTo(x,y+h,x,y+h-rad);s.lineTo(x,y+rad);s.quadraticCurveTo(x,y,x+rad,y);return s};
const exS=(s,d,b=.03)=>{const g=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:24});g.translate(0,0,-d/2+b);return toCreasedNormals(g,.4)};
// ---------- the product. local y = length (head at +y), z = front (COB side), x = width
function t7(){const G=new THREE.Group();const L=4.37,Wd=.98,T=.31;
 add(G,exS(rr(Wd,L,.16),T,.05),M.anod);
 const cob=add(G,exS(rr(.66,1.35,.3),.03,.01),M.cob,0,L/2-.95,T/2+.005);
 const lens=add(G,new THREE.BoxGeometry(Wd*.78,.03,T*.6),M.lens,0,L/2+.005,0);
 box(G,M.plate,-.3,.3,L/2-.62,L/2-.12,-T/2-.03,-T/2);
 for(const[x,y]of[[-.15,L/2-.24],[.15,L/2-.24],[0,L/2-.48]]){const s=add(G,new THREE.CylinderGeometry(.045,.045,.03,12),M.anod,x,y,-T/2-.04);s.rotation.x=PI/2}
 const cs=rr(.5,1.55,.18);{const h=rr(.18,.55,.09);cs.holes.push(new THREE.Path(h.getPoints(12).map(p=>p.clone().add(new THREE.Vector2(0,-.2)))))}
 add(G,exS(cs,.05,.015),M.clipm,0,L/2-1.12,-T/2-.09);
 const mg=add(G,new THREE.CylinderGeometry(.12,.12,.02,24),M.mag,0,-L/2-.005,0);mg.scale.set(2.6,1,1);
 box(G,M.anod,Wd/2,Wd/2+.03,.1,.35,-.06,.06);
 const end=new THREE.SpotLight('#fff3dc',0,60,.42,.55,1.2);end.position.set(0,L/2+.05,0);end.target.position.set(0,L/2+10,0);G.add(end,end.target);end.castShadow=true;end.shadow.mapSize.set(1024,1024);end.shadow.bias=-.001;
 const side=new THREE.RectAreaLight('#fff1d6',0,.6,1.3);side.position.set(0,L/2-.95,T/2+.05);side.lookAt(0,L/2-.95,5);G.add(side);
 const sideP=new THREE.SpotLight('#fff1d6',0,40,1.2,.8,1.4);sideP.position.set(0,L/2-.95,T/2+.1);sideP.target.position.set(0,L/2-.95,10);G.add(sideP,sideP.target);
 G.userData={cob,lens,end,side,sideP,L};return G}
const coneM=new THREE.MeshBasicMaterial({color:'#fff2d0',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
function cone(len,rad){const g=new THREE.ConeGeometry(rad,len,32,1,true);g.rotateX(PI);g.translate(0,len/2,0);const m=new THREE.Mesh(g,coneM.clone());m.renderOrder=5;return m}
// ---------- world
const WLD=new THREE.Group();S.add(WLD);
box(WLD,M.conc,-60,60,-1,0,-40,40);
box(WLD,M.frame,-40,40,18,26,-.3,0);box(WLD,M.frame,-40,40,17.7,18.0,-3.2,0);box(WLD,M.frame,-40,40,26,26.3,-3.2,0);
for(let i=-5;i<=5;i++){const h=add(WLD,new THREE.CylinderGeometry(.35,.35,.35,16),M.frame,i*7,22,.15);h.rotation.x=PI/2}
const BR=new THREE.Group();WLD.add(BR);box(BR,M.rust,2,6.5,11,17.7,-1.8,-1.5);box(BR,M.rust,2,6.5,17.4,17.7,-3,-.2);
const BOLT=new THREE.Group();BOLT.position.set(4.25,13.2,-1.5);BR.add(BOLT);{const hx=add(BOLT,new THREE.CylinderGeometry(.45,.45,.38,6),M.alu,0,0,.19);hx.rotation.x=PI/2;const sh=add(BOLT,new THREE.CylinderGeometry(.22,.22,.7,16),M.alu,0,0,-.2);sh.rotation.x=PI/2}
const WR=new THREE.Group();BOLT.add(WR);{const s=new THREE.Shape();s.absarc(0,0,.72,0,PI*2,false);const h=new THREE.Path();for(let i=0;i<12;i++){const a=i/12*PI*2+PI/12,R=i%2?.42:.5;i?h.lineTo(R*Math.cos(a),R*Math.sin(a)):h.moveTo(R*Math.cos(a),R*Math.sin(a))}h.closePath();s.holes.push(h);add(WR,exS(s,.28,.04),M.wr,0,0,.5);
 const hs=new THREE.Shape();hs.moveTo(-.28,-.55);hs.lineTo(.28,-.55);hs.lineTo(.22,-7.2);hs.lineTo(-.22,-7.2);hs.closePath();add(WR,exS(hs,.18,.03),M.wr,0,0,.5);
 const os=new THREE.Shape();os.absarc(0,-7.8,.62,PI*.62,PI*2.38,false);add(WR,exS(os,.24,.03),M.wr,0,0,.5)}
const JS=new THREE.Group();WLD.add(JS);JS.position.set(-16,0,-6);const red=std({color:'#b3261e',roughness:.5,metalness:.3});for(const a of[0,PI*2/3,PI*4/3]){const l=add(JS,new THREE.CylinderGeometry(.35,.35,11,8),red,Math.cos(a)*2,5,Math.sin(a)*2);l.rotation.set(Math.sin(a)*.38,0,-Math.cos(a)*.38)}add(JS,new THREE.CylinderGeometry(.8,.8,8,16),red,0,13,0);box(JS,M.frame,-1.4,1.4,17.2,17.7,-1,1);
const OLD=new THREE.Group();S.add(OLD);{add(OLD,new THREE.CylinderGeometry(.55,.55,5.5,28),M.alu,0,0,0);add(OLD,new THREE.CylinderGeometry(.75,.55,1.2,28),M.alu,0,3.3,0);add(OLD,new THREE.CylinderGeometry(.7,.7,.05,28),M.lens,0,3.92,0);for(let i=0;i<10;i++)add(OLD,new THREE.TorusGeometry(.56,.03,6,28),M.alu,0,-1.5+i*.2,0).rotation.x=PI/2}
const OS=new THREE.SpotLight('#ffe7c0',0,80,.32,.5,1.1);OS.position.set(0,4,0);OS.target.position.set(0,14,0);OLD.add(OS,OS.target);OS.castShadow=true;
const OC=cone(16,3.2);OC.position.set(0,3.95,0);OLD.add(OC);
const P=t7();S.add(P);const EC=cone(12,3.6);P.add(EC);EC.position.set(0,P.userData.L/2+.05,0);
const PK=new THREE.Group();S.add(PK);box(PK,M.jean,-5,5,-6,0,-.05,0);box(PK,M.jean,-5,5,-6,.6,-.62,-.5);PK.position.set(0,50,0);
// ---------- overlay
r.setSize(720,1280);r.setPixelRatio(1);
const cvs=document.createElement('canvas');cvs.width=W;cvs.height=H;const g=cvs.getContext('2d');document.body.appendChild(cvs);
const YE='#ffc61a',RE='#b3161b',GR='#1f8f48';const FN="'Montserrat','Liberation Sans',sans-serif";
const scr=p=>{const v=p.clone?p.clone():V3(p);v.project(cam);return[(v.x+1)*W/2,(1-v.y)*H/2]};
const txt=(s,x,y,z,c='#fff',al='center',wt=800,st=.12)=>{g.font=`${wt} ${z}px ${FN}`;g.textAlign=al;g.textBaseline='alphabetic';if(st){g.lineJoin='round';g.lineWidth=z*st;g.strokeStyle='rgba(8,8,10,.9)';g.strokeText(s,x,y)}g.fillStyle=c;g.fillText(s,x,y)};
function rtag(t,a,b,s,x,y,z=70,col=RE,rot=-.02){if(t<a||t>b)return;const u=out((t-a)/.14);g.save();g.translate(x,y);g.rotate(rot);g.scale(.75+.25*u,.75+.25*u);g.globalAlpha=Math.min(u*1.6,1,cl((b-t)/.07));const L=s.split('|');g.font=`900 ${z}px ${FN}`;const w=Math.max(...L.map(q=>g.measureText(q).width))+z*.8,h=L.length*z*1.08+z*.5;g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=18;g.shadowOffsetY=8;g.fillStyle=col;g.beginPath();const n=14;for(let i=0;i<=n;i++)g.lineTo(-w/2+w*i/n,-h/2+((i*37)%5-2)*1.4);for(let i=0;i<=n;i++)g.lineTo(w/2-w*i/n,h/2+((i*53)%5-2)*1.4);g.closePath();g.fill();g.shadowBlur=0;g.shadowOffsetY=0;L.forEach((q,i)=>txt(q,0,-h/2+z*.25+z*1.08*(i+.83),z,col===YE?'#15130d':'#fff','center',900,0));g.restore();g.globalAlpha=1}
function ringMark(t,a,b,p,R,c=YE){if(t<a||t>b)return;const[x,y]=scr(p),u=out((t-a)/.25);g.globalAlpha=cl((b-t)/.07);g.lineWidth=14;g.strokeStyle='#14100f';g.beginPath();g.arc(x,y,R*(1.6-.6*u)+5*Math.sin(t*9),0,7);g.stroke();g.lineWidth=8;g.strokeStyle=c;g.stroke();g.globalAlpha=1}
const photo=new Image();photo.src='wt/seller_photo.jpg';let CAP=[];
// ---------- timeline
const T0=7.2;
const sc=t=>t<2.9?'drop':t<4.8?'roll':t<T0?'blind':t<10.9?'stick':t<12.9?'hands':t<18.0?'light':t<21.0?'clip':'card';
const HANG=V(-1.2,17.7,-1.6);
function setLights(o,endI,sideI){const u=o.userData;u.end.intensity=endI;u.side.intensity=sideI*14;u.sideP.intensity=sideI*160;M.cob.emissiveIntensity=sideI>0?2.4:0;M.lens.emissiveIntensity=endI>0?2.6:0;EC.material.opacity=endI>0?.06:0}
function hangPose(){const d=V(.38,-1,0).normalize(),z0=V(.25,0,1),z=z0.sub(d.clone().multiplyScalar(z0.dot(d))).normalize(),x=d.clone().cross(z).normalize();P.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,d,z));P.position.copy(HANG).addScaledVector(d,P.userData.L/2)}
function state(t){const k=sc(t),st={k};PK.position.y=50;P.visible=true;OLD.visible=false;OS.intensity=0;OC.material.opacity=0;amb.intensity=.32;WR.rotation.z=0;setLights(P,0,0);
 if(k=='drop'||k=='roll'||k=='blind'){P.visible=false;OLD.visible=true;
  if(k=='drop'){const u=ramp(t,0,2.8);OLD.position.set(lp(3,6.5,u),lp(12.5,1.2,u*u),lp(1.5,3,u));OLD.rotation.set(lp(1.7,3.4,u),0,lp(.3,4.2,u)+.4*Math.sin(t*6));OS.intensity=900;OC.material.opacity=.05}
  if(k=='roll'){const u=(t-2.9)/1.9;OLD.position.set(6+u*9,.55,3+u*4);OLD.rotation.set(0,-.5,PI/2+u*6.5);OS.intensity=900;OC.material.opacity=.04}
  if(k=='blind'){OLD.position.set(20,.55,10);OLD.rotation.set(0,-.5,PI/2+12);OS.intensity=600*(1-ramp(t,4.8,5.6));WR.rotation.z=.15*Math.sin(t*3);amb.intensity=.22}}
 if(k=='stick'){const a=ramp(t,T0,T0+.75);hangPose();const to=P.position.clone(),q=P.quaternion.clone();const sw=t<T0+.75?lp(1.6,0,a):.22*Math.exp(-(t-T0-.75)*3.5)*Math.sin((t-T0-.75)*11);P.position.copy(V(1,6,6).lerp(to,a));P.quaternion.copy(q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(sw*.2,(1-a)*2.4,sw*.5)));if(t>=T0+.75){P.updateMatrixWorld();const tail=P.localToWorld(V(0,-P.userData.L/2,0));P.position.add(HANG.clone().sub(tail))}setLights(P,t>8.9?520:0,0);amb.intensity=lp(.32,.9,ramp(t,8.9,9.6));st.mag=HANG}
 if(k=='hands'||k=='light'){hangPose();setLights(P,520,t>14.6?1:0);amb.intensity=t>14.6?1.2:.9;WR.rotation.z=k=='hands'?-ramp(t,11.1,12.7)*1.1:-1.1}
 if(k=='clip'){PK.position.set(30,8,20);PK.rotation.set(0,-.4,0);const off=V(0,-1.55+lp(3.4,0,ramp(t,18.0,18.9)),-.21).applyAxisAngle(V(0,1,0),-.4);P.position.copy(PK.position).add(off);P.rotation.set(0,-.4+PI,0);setLights(P,0,0);amb.intensity=.9}
 if(k=='card'){hangPose();setLights(P,520,1);amb.intensity=1.1}
 return st}
// ---------- cameras
const f=(p,l,fv,up=[0,1,0])=>({p,l,f:fv,up});
const CAMS=[[-1,2.9,f([9,11,22],[3.5,10,0],40),f([10,8,20],[5,6,1.5],40)],[2.9,4.8,f([4,6,22],[12,1,5],40),f([9,5,20],[16,1,7],40)],[4.8,T0,f([6.5,11,7],[4.25,13.2,-1.5],34),f([5.5,12,6],[4.25,13.2,-1.5],30)],
 [T0,8.9,f([3.5,13.5,10],[-.6,15.2,-1.4],40),f([2.2,14.6,8.2],[-1.1,15.6,-1.5],38)],[8.9,10.9,f([2.6,15.0,5.6],[-1.2,15.7,-1.6],42),f([1.4,16.2,5.2],[-1.2,15.8,-1.6],40)],
 [10.9,12.9,f([8,10,9],[3.5,13,-1.5],34),f([7,11,8],[3.8,13.2,-1.5],32)],[12.9,14.6,f([10,6,14],[1,6,-1],40),f([8,7,13],[0,7,-1],40)],[14.6,18.0,f([5,13,10],[1.5,14,-1.5],38),f([3,14,11],[1.5,14.2,-1.5],36)],
 [18.0,21.0,f([37.5,7.5,31],[30.2,7.2,20.6],30),f([32.5,11,34],[30.2,7.8,20.6],28)],[21.0,DUR+2,f([3,16,9],[-1.1,13,-1.5],40),f([1,16.5,8.5],[-1.1,13.5,-1.5],38)]];
function pose(t){const k=CAMS.find(q=>t>=q[0]&&t<q[1]),u0=cl((t-k[0])/(k[1]-k[0])),u=lp(u0,ss(u0),.5),m=(a,b)=>a.map((v,i)=>lp(v,b[i],u));let p=V(...m(k[2].p,k[3].p)),l=V(...m(k[2].l,k[3].l));const kk=sc(t);if(kk=='drop'){l=V(lp(3.5,4.5,u0),lp(10.5,8,u0),0);p=l.clone().add(V(lp(8,5,u0),lp(1,2.5,u0),lp(19,16,u0)))}if(kk=='roll'){l=OLD.position.clone().add(V(0,1.2,0));p=l.clone().add(V(-4+2*u0,4,9))}const fit=(pts,dir,fov,pad=1.35)=>{const B=new THREE.Box3();pts.forEach(q=>B.expandByPoint(q));const c=B.getCenter(V(0,0,0)),sz=B.getSize(V(0,0,0)),h=Math.max(sz.y,Math.hypot(sz.x,sz.z)*1.78)*pad/2;l=c;p=c.clone().addScaledVector(dir.normalize(),Math.max(4,h/Math.tan(fov*PI/360)))};
 const PB=()=>{P.updateMatrixWorld();const L=P.userData.L;return[V(-.5,-L/2,0),V(.5,-L/2,0),V(-.5,L/2,0),V(.5,L/2,0)].map(q=>P.localToWorld(q))};
 const front=()=>P.localToWorld(V(0,0,1)).sub(P.localToWorld(V(0,0,0)));
 if(kk=='stick'){fit([...PB(),HANG.clone().add(V(0,.6,0))],V(lp(.8,-.1,u0),lp(-.1,.3,u0),1),k[2].f=40)}
 if(kk=='light'&&t<14.6){const hd=P.localToWorld(V(0,P.userData.L/2,0)),dn=P.localToWorld(V(0,P.userData.L/2+9,0));fit([...PB(),dn],V(lp(.9,.3,u0),lp(.05,.3,u0),1),k[2].f=40,1.15)}
 if(kk=='light'&&t>=14.6){fit([...PB(),V(4.25,12,-1.5),V(6,11,-1.5)],front().add(V(lp(1.2,.2,u0),lp(-.1,.3,u0),0)),k[2].f=40,1.25)}
 if(kk=='card'){fit([...PB(),V(4.25,12,-1.5)],front().add(V(.8-u0*.9,.3,0)),k[2].f=40,1.6);l.y+=-6.5}
 p.x+=.03*Math.sin(t*.9);p.y+=.03*Math.sin(t*1.3+1);cam.position.copy(p);cam.up.set(...k[2].up);cam.lookAt(l);cam.fov=(kk=='stick'||kk=='light'||kk=='card')?k[2].f:lp(k[2].f,k[3].f,u);cam.updateProjectionMatrix()}
// ---------- overlay per time
let PCT=null; // no percent off seen on Dec 31; set only from a fresh read of the tagged option
function over(t,st){const Y=540;
 if(st.k=='drop')rtag(t,-1,2.85,'FLASHLIGHT IN YOUR MOUTH?',W/2,Y,56);
 if(st.k=='roll')rtag(t,2.95,4.75,'SET IT DOWN, IT ROLLS',W/2,Y,70);
 if(st.k=='blind')rtag(t,4.85,7.15,'WRENCHING BLIND',W/2,Y,82);
 if(st.k=='stick'){rtag(t,T0+.5,10.85,'MAGNETIC BASE',W/2,Y,84,GR);if(t>T0+.8&&t<9.4)ringMark(t,T0+.8,9.4,HANG,70);if(PCT)rtag(t,8.4,10.85,PCT,W/2,Y+150,90,GR,-.04)}
 if(st.k=='hands')rtag(t,10.95,12.85,'BOTH HANDS FREE',W/2,Y,80,YE);
 if(st.k=='light'){rtag(t,13.0,14.55,'END LIGHT',W/2,Y,88,YE);rtag(t,14.65,15.75,'WIDE SIDE LIGHT',W/2,Y,80,YE);rtag(t,15.8,17.95,'675 LUMENS',W/2,Y,92,GR)}
 if(st.k=='clip'){rtag(t,18.05,19.2,'POCKET CLIP',W/2,Y,84,YE);rtag(t,19.25,20.95,'USB-C RECHARGEABLE',W/2,Y,70,YE)}
 const a=21.0;if(t>=a){const z=1+.12*ss((t-a)/4);g.save();g.fillStyle='rgba(8,9,12,.3)';g.fillRect(0,0,W,H);g.translate(W/2,900);g.scale(z*.5,z*.5);g.rotate(.012*Math.sin((t-a)*2.2));g.beginPath();g.roundRect(-420,-560,840,1120,44);g.fillStyle='#fff';g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=40;g.fill();g.shadowBlur=0;g.clip();const w=840,h=w*photo.height/photo.width;g.drawImage(photo,-w/2,-h/2,w,h);g.restore();rtag(t,a+.03,99,'T7 POCKET FLASHLIGHT',W/2,440,66,YE);if(PCT)rtag(t,a+.2,99,PCT,W/2,1400,90,GR,-.04);rtag(t,21.1,99,'TAP THE LINK BELOW',W/2-20,1560+8*Math.sin(t*7),72)}
 txt('#ad  ·  AI-generated video',W/2,318,38,'#fff','center',700,.16);
 let c=null;for(const x of CAP)if(t>=x[0]-.02&&t<x[1])c=x;if(c&&t<a)txt(c[2],W/2,1500,78,'#fff','center',900,.2)}
export function seek(t){const st=state(t);if(st.k=='hands'||st.k=='light'||st.k=='card'){P.updateMatrixWorld();window.PROBE={head:P.localToWorld(V(0,P.userData.L/2,0)).toArray().map(x=>+x.toFixed(2)),beam:P.localToWorld(V(0,P.userData.L/2+10,0)).toArray().map(x=>+x.toFixed(2)),front:P.localToWorld(V(0,0,3)).toArray().map(x=>+x.toFixed(2)),c:P.position.toArray().map(x=>+x.toFixed(2))}}pose(t);FILL.position.copy(cam.position).add(V(1.5,1,0));FILL.intensity=st.k=='drop'||st.k=='roll'||st.k=='blind'?14:26;RIM.target.position.copy(P.position);RIM.intensity=P.visible?260:0;r.toneMappingExposure=1.0;S.environmentIntensity=.18;pose(t);draw();g.clearRect(0,0,W,H);g.imageSmoothingQuality='high';g.drawImage(r.domElement,0,0,W,H);const v=g.createRadialGradient(W/2,H*.48,H*.32,W/2,H*.5,H*.74);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.4)');g.fillStyle=v;g.fillRect(0,0,W,H);over(t,st)}
window.isBlur=t=>!!(Math.round(t*30)%2);window.OPENER={seek,setCaps:c=>CAP=c,jpg:()=>cvs.toDataURL('image/jpeg',.94),ready:false};
const ff=new FontFace('Montserrat','url(mont.ttf)',{weight:'100 900'});ff.load().then(x=>{document.fonts.add(x);return Promise.all([700,800,900].map(w=>document.fonts.load(w+' 40px Montserrat')))}).then(()=>photo.decode()).then(()=>new Promise(k=>{const q=()=>NL?setTimeout(q,50):k();q()})).then(()=>{draw();OPENER.ready=true});
