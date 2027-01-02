
// popcorn piece: a cluster of round puffs (reads as fluffy popcorn in toon shading)
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
function pgeo(){const parts=[];const n=6+Math.floor(rnd()*2);for(let i=0;i<n;i++){const r=i?.36+rnd()*.2:.6;const s=new THREE.SphereGeometry(r,22,16);s.scale(1,.86,1);const a=i/n*6.28+rnd()*.6,b=(rnd()-.5)*1.6,d=i?.5+rnd()*.14:0;s.translate(Math.cos(a)*Math.cos(b)*d,Math.sin(b)*d*.8,Math.sin(a)*Math.cos(b)*d);parts.push(s)}const g=mergeGeometries(parts.map(x=>{x.deleteAttribute('uv');return x}));g.computeVertexNormals();return g}
const PG=[pgeo(),pgeo(),pgeo()];
{const G2=new THREE.Group();stove.children.slice(1).forEach(c=>{if(!c.isSprite)G2.add(c.clone())});G2.position.x=6;stove.add(G2)}
// =============== POPCORN POT (CK-2027-01-02-18) ===============
const PT=new THREE.Group();S.add(PT);
const potM=std({color:'#7d8aa3'}),lidM=std({color:'#8e9bb4'});
const RIM=2.74;
const pot=vessel([[0,0],[2.4,0],[2.47,.08],[2.47,2.66],[2.56,2.7],[2.56,RIM],[2.37,RIM],[2.37,.16],[0,.16]],potM,M.cut,PT);
const hdM=std({color:'#23262e'});
for(const s of[-1,1]){const h=add(PT,new THREE.CapsuleGeometry(.16,.7,8,16),hdM,s*2.95,2.25,-.35);h.rotation.z=Math.PI/2;box(PT,hdM,Math.min(s*2.45,s*2.7),Math.max(s*2.45,s*2.7),2.15,2.35,-.45,-.25)}
const LD=new THREE.Group();PT.add(LD);
const lidV=vessel([[0,.46],[1.2,.4],[2.2,.18],[2.6,.03],[2.6,-.07],[2.52,-.07],[2.52,-.01],[2.15,.1],[1.2,.31],[0,.37]],lidM,M.cut,LD);
add(LD,new THREE.CylinderGeometry(.12,.14,.3,20),hdM,0,.58,-.02);add(LD,new THREE.SphereGeometry(.26,24,16),hdM,0,.82,-.02);
const oilM=std({color:'#f1b43a',transparent:true,opacity:.88,depthWrite:false});const oilD=add(PT,new THREE.CircleGeometry(2.34,64),oilM,0,.2,0);oilD.rotation.x=-Math.PI/2;oilD.castShadow=false;{const hm=new THREE.MeshBasicMaterial({color:'#ffe6a0',transparent:true,opacity:.55,depthWrite:false,clippingPlanes:[CL]});const h=add(oilD,new THREE.RingGeometry(1.2,1.55,64,1,2.2,1.6),hm,0,0,.01);h.castShadow=false;h.userData.noInk=1;const h2=add(oilD,new THREE.RingGeometry(.5,.62,48,1,2.0,1.2),hm,0,0,.01);h2.castShadow=false;h2.userData.noInk=1}
smK.scale(1,1,.6);const kM=std({map:hullCol});
const kp=[];{let s=0;kp.push([0,-.5,0],[.75,-.9,1],[-.7,-.8,2]);while(s<40000){s++;const x=(rnd()*2-1)*2.1,z=-.28-rnd()*1.85;if(Math.hypot(x,z)>2.1)continue;if(kp.some(p=>Math.hypot(p[0]-x,p[1]-z)<.37))continue;kp.push([x,z,rnd()*6])}}
const HK=kp.map((p,j)=>[Math.abs(p[0])<1.2&&Math.abs(p[0])>.4?p[1]:-9,j]).sort((a,b)=>b[0]-a[0])[0][1];const EI0=kp.map((p,i)=>[Math.hypot(p[0],p[1]+.9),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);const EI=[];for(const i of EI0)if(EI.length<8&&EI.every(j=>Math.hypot(kp[i][0]-kp[j][0],kp[i][1]-kp[j][1])>.8))EI.push(i);for(const i of EI0)if(!EI.includes(i))EI.push(i);const NK=kp.length,KN=new THREE.InstancedMesh(smK,kM,NK);KN.frustumCulled=false;KN.userData.perI=1;PT.add(KN);
const HKS=kp.map((p,j)=>[p,j]).filter(([p])=>p[1]>-.75&&Math.abs(p[0])<1.9).sort((a,b)=>a[1][0]-b[1][0]).map(x=>x[1]).slice(0,6);
const fkM=std({color:'#ffffff',side:THREE.DoubleSide});
const NF=230,FL=new THREE.InstancedMesh(PG[0],fkM,NF);FL.frustumCulled=false;FL.userData.perI=1;PT.add(FL);
const fp=[];{let s=0;while(fp.length<NF&&s<60000){s++;const x=(rnd()*2-1)*2.0,z=-.3-rnd()*1.75,y=.72+rnd()*1.25;if(Math.hypot(x,z)>2.0)continue;if(fp.some(p=>Math.hypot(p[0]-x,p[1]-y,p[2]-z)<.3))continue;fp.push([x,y,z,rnd()*6,rnd()*6,.34+rnd()*.1,rnd()])}fp.sort((a,b)=>a[1]-b[1]);console.warn('fp',fp.length,'kp',kp.length)}
const HV=i=>i<fp.length&&fp[i][1]>1.05&&i<210&&i%5<3;const BS=new Set(fp.map((f,i)=>[Math.hypot(f[0]+.6,f[1]-1.7,f[2]+.3),i]).filter(x=>HV(x[1])).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).reduce((A,i)=>{if(A.length<3&&A.every(j=>Math.hypot(fp[i][0]-fp[j][0],fp[i][1]-fp[j][1],fp[i][2]-fp[j][2])>1.3))A.push(i);return A},[]));const BP=[...BS][0];
const CR=[new THREE.Color('#fff6e2'),new THREE.Color('#fff0cf'),new THREE.Color('#fffaf0')],BRN=new THREE.Color('#3b2114'),HOT=new THREE.Color('#ff7a3a'),KC=new THREE.Color('#ffffff'),tc=new THREE.Color();
const E=new THREE.Euler();
// o: k (kernels shown, from index 0), kDrop [t0] rain-in time for kernels >=3, test (3 kernel drop time), pop (flakes count), early (flakes at the bottom), eb (early burn 0..1), hook, lid (0 on .. 1 gone), crack, shake, fire, tilt
function potState(t,o){PT.visible=true;PT.position.set(o.x||0,o.y||0,o.z||0);PT.rotation.set(0,0,0);PT.scale.setScalar(o.s||1);
 const cut=o.cut!==false;for(const m of[potM,lidM,oilM])m.clippingPlanes=cut?[CL]:[];pot.sec.visible=lidV.sec.visible=cut;
 const sh=o.shake?o.shake*Math.sin(t*26):0;PT.position.x+=sh*.12;PT.rotation.z=sh*.012;
 if(o.tilt){const a=o.tilt,px=2.56,py=RIM;PT.rotation.z=-a;PT.position.x+=px-(px*Math.cos(a)+py*Math.sin(a));PT.position.y+=py-(-px*Math.sin(a)+py*Math.cos(a))}
 const L=o.lid??1;LD.visible=L<.999;LD.position.set((o.crack||0)*.8,RIM+.02+5*L*L+(o.crack||0)*.16,0);LD.rotation.z=(o.crack||0)*.1;
 oilD.visible=o.oil!==false;
 const N=o.pop||0,Nk=o.k??NK,ear=o.early||0;let shown=0;
 for(let j=0;j<NK;j++){const p=kp[j];let y=.36,vis=j<Nk;if(o.test!=null&&j<3){const u=cl((t-o.test-j*.09)/.32);y=lp(2.3,.4,u*u);vis=t>o.test}
  if(o.kDrop!=null&&j>=3){const u=cl((t-o.kDrop-(j%16)*.028)/.34);y=lp(3.4,.36,u*u);vis=t>o.kDrop+(j%16)*.028&&j<Nk}
  if(o.hook)vis=HKS.includes(j);if(ear&&EI.indexOf(j)<ear)vis=false;if(N>0&&j<Math.min(NK,Math.floor(N*NK/NF)+3)&&!o.hook)vis=false;
  E.set(p[2],p[2]*1.7,Math.PI/2);Q.setFromEuler(E);P.set(p[0],vis?y:-40,p[1]);Sc.setScalar(o.hook?.2:(o.test!=null&&j<3&&o.k==3)?.21:.15);KN.setMatrixAt(j,Mx.compose(P,Q,Sc));
  tc.copy(KC);{const dc=Math.hypot(kp[j][0],kp[j][1]+.9);}KN.setColorAt(j,tc)}
 KN.instanceMatrix.needsUpdate=true;KN.instanceColor.needsUpdate=true;Q.identity();
 for(let i=0;i<NF;i++){const f=fp[i%fp.length];let vis=false,x=f[0],y=f[1],z=f[2],s=f[5],k=1,b=0;
  if(o.hook){vis=HV(i);b=BS.has(i)?1:0;if(o.allb)b=f[6]<.55?1:.45;if(b&&!o.allb)s*=1.6}
  else if(i<ear){const p=kp[EI[i]];vis=true;x=p[0];z=p[1];k=out(cl((t-(o.et||0)-i*.16)/.2));y=.42+.1*k;s*=.8;b=(o.eb||0)}
  else if(N>0){const q=N-i;vis=q>0;k=out(cl(q/5));const p=kp[i%NK];x=lp(p[0],f[0],k);y=lp(.4,f[1],k)+.5*Math.sin(Math.PI*k);z=lp(p[1],f[2],k);if(o.test!=null&&i<3){y=lp(.4,.62,k)+.4*Math.sin(Math.PI*k);x=kp[i][0];z=kp[i][1]}}
  if(o.gone&&i>=NF*(1-o.gone))vis=false;if(i>=fp.length)vis=false;
  E.set(f[3],f[4],0);Q.setFromEuler(E);P.set(x,vis?y:-40,z);Sc.setScalar(s*(.35+.65*k));FL.setMatrixAt(i,Mx.compose(P,Q,Sc));tc.copy(CR[i%3]).lerp(BRN,b);FL.setColorAt(i,tc)}
 FL.instanceMatrix.needsUpdate=true;FL.instanceColor.needsUpdate=true;Q.identity();
 fire(t,o.fire||0);spot.visible=!!o.spot;spot.material.opacity=.55*(o.spot||0)}
const spot=add(PT,new THREE.CircleGeometry(1.5,48),new THREE.MeshBasicMaterial({map:srgb(cv(256,256,(q,w,h)=>{const l=q.createRadialGradient(128,128,10,128,128,128);l.addColorStop(0,'rgba(255,110,40,1)');l.addColorStop(1,'rgba(255,110,40,0)');q.fillStyle=l;q.fillRect(0,0,w,h)})),transparent:true,depthWrite:false,clippingPlanes:[CL]}),0,.19,-.9);spot.rotation.x=-Math.PI/2;spot.castShadow=false;spot.userData.noInk=1;
// fire in the pot (safety shot)
const fT=srgb(cv(96,192,(q,w,h)=>{const f=(k,c)=>{q.fillStyle=c;q.beginPath();q.moveTo(48,186-176*k);q.bezierCurveTo(48+16*k,186-120*k,48+40*k,186-80*k,48+34*k,186-36*k);q.bezierCurveTo(48+28*k,188,48-28*k,188,48-34*k,186-36*k);q.bezierCurveTo(48-40*k,186-80*k,48-16*k,186-120*k,48,186-176*k);q.fill()};f(1,'#e5382c');f(.82,'#ff8a2a');f(.5,'#ffd84a')}));
const FI=[...Array(12)].map((_,i)=>{const o=new THREE.Sprite(new THREE.SpriteMaterial({map:fT,transparent:true,depthWrite:false}));o.center.set(.5,.05);o.userData.noInk=1;PT.add(o);return o});
function fire(t,a){FI.forEach((f,i)=>{f.visible=a>.01;const x=(i/11*2-1)*1.8;f.position.set(x,.22,-.3-(i%3)*.5);f.scale.set(.9*a,(1.5+.5*Math.sin(t*19+i*2.3)+.3*Math.sin(t*33+i))*a*(1-.35*Math.abs(x)/1.8),1)})}
// bowl + wooden counter when the stove is away
const CT=box(S,M.oak,-9,9,-.6,0,-5,6);
const BW=new THREE.Group();S.add(BW);const bwM=std({color:'#c8372d'}),bwI=std({color:'#f6efe2'});
add(BW,new THREE.LatheGeometry([[0,0],[1.3,0],[2.3,.9],[2.62,1.7],[2.7,1.76]].map(p=>new THREE.Vector2(...p)),80),bwM);
add(BW,new THREE.LatheGeometry([[2.56,1.76],[2.2,.98],[1.22,.14],[0,.14]].map(p=>new THREE.Vector2(...p)),80),bwI).material.side=THREE.DoubleSide;
add(BW,new THREE.TorusGeometry(2.63,.07,10,80),bwM,0,1.76,0).rotation.x=Math.PI/2;
const NB2=190,BF=new THREE.InstancedMesh(PG[1],std({color:'#ffffff'}),NB2);BF.frustumCulled=false;BF.userData.perI=1;BW.add(BF);
const bp=[];{let s=0;while(bp.length<NB2&&s<90000){s++;const y=.35+rnd()*2.4,R=y<1.7?lp(1.15,2.45,(y-.2)/1.5):2.45*Math.sqrt(Math.max(0,1-Math.pow((y-1.7)/1.15,2)));const a=rnd()*6.283,q=Math.sqrt(rnd())*R;if(R<.1)continue;const x=Math.cos(a)*q,z=Math.sin(a)*q;if(bp.some(p=>Math.hypot(p[0]-x,p[1]-y,p[2]-z)<.34))continue;bp.push([x,y,z,rnd()*6,rnd()*6,.32+rnd()*.1])}bp.sort((a,b)=>a[1]-b[1]);console.warn('bp',bp.length)}
function bowlState(t,o){BW.visible=true;if(!stove.visible)CT.visible=true;BW.position.set(o.x||0,0,o.z||0);BW.scale.setScalar(o.s||1);const n=(o.fill??1)*NB2;for(let i=0;i<NB2;i++){const p=bp[i%bp.length],k=out(cl(n-i));E.set(p[3],p[4],0);Q.setFromEuler(E);P.set(p[0],i<n?p[1]+.6*(1-k):-40,p[2]);Sc.setScalar(p[5]*(.4+.6*k));BF.setMatrixAt(i,Mx.compose(P,Q,Sc));BF.setColorAt(i,CR[i%3])}BF.instanceMatrix.needsUpdate=true;BF.instanceColor.needsUpdate=true;Q.identity()}
// pour stream
const NS=11,STR=new THREE.InstancedMesh(PG[2],std({color:'#fff3cf'}),NS);STR.frustumCulled=false;STR.userData.perI=1;S.add(STR);
function stream(t,on,a,b){STR.visible=on>0;for(let i=0;i<NS;i++){const k=F(t*1.3+i/NS+.13*Math.sin(i*7));P.set(lp(a[0],b[0],k)+.45*Math.sin(i*3.1)*k,lp(a[1],b[1],k)+.5*Math.sin(Math.PI*k)+.3*Math.cos(i*2.3),lp(a[2],b[2],k)+.5*Math.sin(i*1.7));E.set(i+t*4,i*2+t*3,t*2);Q.setFromEuler(E);Sc.setScalar(on>0?.2:1e-4);STR.setMatrixAt(i,Mx.compose(P,Q,Sc))}STR.instanceMatrix.needsUpdate=true;Q.identity()}
// burner: level 0 = off
function burner(t,lv){stove.visible=true;stove.position.y=0;flames.forEach((f,i)=>{f.visible=lv>.02;f.scale.set(.26*(.5+.5*lv),.46*lv*(1+.2*Math.sin(t*23+i*2.1)+.12*Math.sin(t*41+i)),1)});gl.intensity=0}
// smoke / steam helpers
function smoke(t,n,x0,y0,z0,col,op,spread=1.6,rise=3.2){smk.forEach((s,i)=>{const u=s.userData,k=F(t*(.35+.25*u.w)+u.p);s.visible=i<n;if(i>=n)return;s.position.set(x0+(u.w*2-1)*spread*(1+.4*k)+.2*Math.sin(t+i),y0+k*rise,z0+(u.q-.5)*1.2);s.scale.setScalar((.45+1.3*k)*u.sz);s.material.opacity=op*Math.sin(Math.PI*Math.pow(k,.6));s.material.color.set(col)})}
function steamJet(t,n,x0,y0,op){smk.forEach((s,i)=>{const u=s.userData,k=F(t*(.6+.4*u.w)+u.p);s.visible=i<n;if(i>=n)return;s.position.set(x0+k*1.3*(u.w-.2)+.1*Math.sin(t*3+i),y0+k*2.6,-.4+(u.q-.5)*.8);s.scale.setScalar((.2+.9*k)*u.sz);s.material.opacity=op*Math.sin(Math.PI*Math.pow(k,.6));s.material.color.set('#ffffff')})}
const off=()=>{HOP.visible=false;stove.visible=false;CT.visible=false;PT.visible=PC.visible=BW.visible=STR.visible=false;smk.forEach(s=>s.visible=false);hotL.intensity=0;FI.forEach(f=>f.visible=false)};
function play(SH,t){const k=SH.find(s=>t>=s[0]&&t<s[1])||SH[SH.length-1];off();k[5](t);smk.forEach(s=>{if(s.visible)s.material.opacity=Math.min(.85,s.material.opacity*1.35)});shoot([[k[0],k[1],k[2],k[3],k[4]]],t)}
const mk3=(t,a,p3,ok)=>{const v=new THREE.Vector3(...p3).project(cam);mark(t,a,(v.x+1)*W/2,(1-v.y)*H/2,ok)};
// 2D: cup of water with a red X
function cupX(t,a,b,x,y){if(t<a||t>b)return;const k=fadeA(t,a,b),m=out((t-a)/.35),tl=-.75*ss((t-a-.15)/.4);g.save();g.globalAlpha=k;g.translate(lp(W+300,x,m),y);g.scale(1.7,1.7);g.rotate(tl);g.lineWidth=7;g.strokeStyle='#1d2733';g.fillStyle='#eaf6ff';g.beginPath();g.moveTo(-90,-120);g.lineTo(90,-120);g.lineTo(70,120);g.lineTo(-70,120);g.closePath();g.fill();g.stroke();g.fillStyle='#58c2ff';g.beginPath();g.moveTo(-84,-70);g.lineTo(84,-70);g.lineTo(70,110);g.lineTo(-70,110);g.closePath();g.fill();g.restore();const sp=ss((t-a-.35)/.2);if(sp>0){g.save();g.globalAlpha=k;g.strokeStyle='#58c2ff';g.lineWidth=22;g.lineCap='round';const X0=x-150,Y0=y-150;g.beginPath();g.moveTo(X0,Y0);g.quadraticCurveTo(X0-90,Y0+40,X0-110,Y0+lp(40,260,sp));g.stroke();g.restore()}g.globalAlpha=1;if(t>a+.3){g.save();g.translate(x-60,y-20);g.scale(1.8,1.8);g.translate(-(x-60),-(y-20));mark(t,a+.3,x-60,y-20,false);g.restore()}}
const HT=u=>u;
// big title with a pointer line down to the thing it names
function ptitle(t,a,b,s,col,p3,y=300,z=130){if(t<a||t>b)return;const k=fadeA(t,a,b);const v=new THREE.Vector3(...p3).project(cam),x=(v.x+1)*W/2,yy=(1-v.y)*H/2;g.globalAlpha=k;const u=out((t-a)/.3);g.strokeStyle='#1d2733';g.lineWidth=14;g.lineCap='round';g.beginPath();g.moveTo(W/2,y+30);g.lineTo(lp(W/2,x,u),lp(y+30,yy,u));g.stroke();g.strokeStyle=col;g.lineWidth=7;g.stroke();if(u>.9){g.fillStyle=col;g.strokeStyle='#1d2733';g.lineWidth=6;g.beginPath();g.arc(x,yy,14,0,7);g.fill();g.stroke();g.lineWidth=16;g.beginPath();g.arc(x,yy,50,0,7);g.stroke();g.strokeStyle=col;g.lineWidth=9;g.stroke()}big(s,W/2,y,z,col);g.globalAlpha=1}
// frame-0 motion in the hook: one flake hops out of the heap and falls back
const HOP=new THREE.InstancedMesh(PG[0],std({color:'#fff3cf'}),1);HOP.frustumCulled=false;PT.add(HOP);
function hopper(t){HOP.visible=true;const k=F(t/1.6),h=Math.sin(Math.PI*k);E.set(t*3,t*2,0);Q.setFromEuler(E);P.set(.6,2.3+1.3*h,-.8);Sc.setScalar(.36);HOP.setMatrixAt(0,Mx.compose(P,Q,Sc));HOP.instanceMatrix.needsUpdate=true;Q.identity()}
if(window.YT=='a'){const DUR=4.4;
 const SH=[[0,DUR+.5,C2([1.0,1.2,8.2],[0,1.6,0]),C2([.5,1.9,13.0],[0,2.0,0]),'s',t=>{popState(t,{cut:0,heat:lp(.35,1,ss(t/2.3)),pop:cl((t-2.35)/1.9)})}]];
 run(DUR,t=>{play(SH,t)},t=>{pill(t,-1,DUR+1,'SUPER SLOW-MO',W/2,250,76,'#e5382c');title(t,0,DUR+1,[['ONE KERNEL',W/2,420,130,'#fff'],['INSIDE OUT',W/2,570,150,'#ffc14d',2.85]])})}
else if(window.YT=='b'){const DUR=6.9;
 const SH=[[0,DUR+.5,C2([2.2,3.4,12.6],[0,1.2,0]),C2([1.3,3.8,11.6],[0,1.25,0]),'s',t=>{bowlState(t,{fill:1});smoke(t,10,0,2.6,0,'#ffffff',.12,1.2,1.5)}]];
 run(DUR,t=>{play(SH,t)},t=>{title(t,0,DUR+1,[['MY TAKE',W/2,280,120,'#ffc14d']]);title(t,.9,2.6,[['SKIP THE BAG',W/2,440,140,'#fff']]);title(t,2.7,5.3,[['1 POT + LID + 3 TEST KERNELS',W/2,440,110,'#fff']]);title(t,5.35,DUR+1,[['THAT\'S THE TRICK',W/2,440,130,'#fff']]);if(t>6.1)pill(t,6.1,99,'FOLLOW FOR MORE',W/2,1380,84,'#e5382c')})}
else if(window.MODE=='short'){const DUR=34.38;
 const PL=[0,1.75,-.3],F=(x,d=0)=>C2([x,5.3,17.4-d],[x,1.4,-.5]);
 const popN=t=>t<23.9?3+lp(0,70,ss((t-22.6)/1.3)):lp(73,NF,out(cl((t-23.9)/1.3)));
 const SH=[
 [0,2.7,C2([0,5.0,15.4],[0,1.45,-.5]),C2([0,4.8,14.6],[0,1.4,-.5]),'',t=>{burner(t,.7);potState(t,{hook:1,lid:1});smoke(t,40,-.4,2.5,-1.0,'#8a8178',.38,1.3,3.4);hopper(t)}],
 [2.7,6.55,C2([0,1.6,9.6],[0,1.45,0]),C2([0,2.0,12.8],[0,1.7,0]),'',t=>{popState(t,{cut:t<5.7,heat:lp(0,1,ss((t-4.6)/1.1)),pop:cl((t-5.7)/.62)})}],
 [6.55,10.75,C2([3.4,4.4,13.0],[0,1.0,-.8]),C2([2.7,4.1,11.8],[0,1.0,-.8]),'',t=>{burner(t,.75);potState(t,{lid:1,spot:ss((t-6.65)/.6),early:8,et:7.8,eb:ss((t-8.3)/.55)});if(t>8.5)smoke(t,16,0,1.2,-1.6,'#6d655c',.28*ss((t-8.5)/.5),.8,2.2)}],
 [10.75,11.85,C2([0,5.0,14.6],[0,2.0,0]),C2([0,4.8,13.8],[0,2.0,0]),'',t=>{bowlState(t,{fill:1})}],
 [11.85,16.05,C2([-3.4,9.4,13.4],[0,.9,-.9]),C2([-3.0,9.0,12.6],[0,.9,-.9]),'',t=>{burner(t,lp(0,.55,ss((t-15.2)/.5)));potState(t,{k:3,test:13.6,lid:1-ss((t-14.6)/.45),oil:t>11.9})}],
 [16.05,18.35,C2([3.6,10.4,12.4],[0,.9,-.9]),C2([3.2,9.9,11.4],[0,.9,-.9]),'',t=>{burner(t,.55);const up=ss((t-16.95)/.35)*(1-ss((t-17.95)/.35));potState(t,{k:NK,test:-9,kDrop:17.4,lid:up,pop:t<16.5?0:lp(0,3.2,cl((t-16.5)/.5))})}],
 [18.35,19.35,F(0),F(6),'s',t=>{burner(t,.55*(1-ss((t-18.35)/.3)));potState(t,{k:NK,test:-9,lid:0,pop:3.2,x:6*ss((t-18.35)/1.0)})}],
 [19.35,21.55,F(6),F(6,.5),'',t=>{burner(t,0);potState(t,{k:NK,test:-9,lid:0,pop:3.2,x:6})}],
 [21.55,22.5,F(6,.5),F(0,.5),'s',t=>{burner(t,0);potState(t,{k:NK,lid:0,pop:3.2,x:6*(1-ss((t-21.55)/.95))})}],
 [22.5,23.15,F(0,.5),F(0,.8),'',t=>{burner(t,.55*ss((t-22.5)/.3));potState(t,{k:NK,lid:0,pop:popN(t)})}],
 [23.15,24.9,C2([-1.0,4.9,15.0],[-.5,2.0,-.6]),C2([-.9,4.8,14.4],[-.5,2.0,-.6]),'',t=>{burner(t,.55);const c=ss((t-23.25)/.35);potState(t,{k:NK,pop:popN(t),lid:0,crack:c});if(c>.1)steamJet(t,24,-2.0,RIM+.2,.5*c)}],
 [24.9,26.05,C2([0,5.3,14.2],PL),C2([0,5.2,13.8],PL),'',t=>{burner(t,.55*(1-ss((t-25.75)/.25)));potState(t,{k:NK,pop:popN(t),lid:0,crack:1});steamJet(t,16,-2.0,RIM+.2,.32)}],
 [26.05,27.25,C2([.5,3.6,17.4],[.5,3.1,0]),C2([.5,3.5,16.8],[.5,3.0,0]),'',t=>{const a=.95*ss((t-26.1)/.45);potState(t,{k:NK,pop:NF,lid:1,x:-1.0,y:2.45,tilt:a,gone:.6*ss((t-26.4)/.75)});bowlState(t,{x:.9,z:.3,fill:.3+.5*ss((t-26.45)/.75)});stream(t,a>.5?1:0,[1.5,4.85,-.6],[.9,2.0,.3])}],
 [27.25,31.95,C2([3.0,5.8,14.2],[0,1.6,-.5]),C2([2.5,5.4,13.0],[0,1.6,-.5]),'',t=>{burner(t,t<30.45?.55:.55*(1-ss((t-30.45)/.3)));const l=ss((t-29.7)/.35);potState(t,{k:0,lid:t<28.9?1:1-l,fire:t<28.7?0:(1-ss((t-30.0)/.25))*ss((t-28.7)/.2)});if(t<28.65)smoke(t,26,0,.5,-1,'#cfc8bd',.3,1.6,2.4);else if(t>30.1)smoke(t,20,0,2.9,-.8,'#9a948c',.3*(1-ss((t-31.0)/.7)),1.2,2)}],
 [31.95,DUR+.5,C2([0,4.5,16.2],[0,.8,0]),C2([0,4.3,15.4],[0,.85,0]),'',t=>{burner(t,0);stove.visible=false;potState(t,{hook:1,allb:1,lid:1,x:1.55,s:.46});bowlState(t,{x:-1.35,z:1.0,s:.55,fill:1});smoke(t,24,1.55,1.2,-.6,'#7d746a',.28,.7,2.2)}]];
 run(DUR,t=>{flames.forEach(f=>f.visible=true);play(SH,t)},t=>{
  ptitle(t,-1,1.2,'BURNT','#ff5a45',[fp[BP][0],fp[BP][1],fp[BP][2]],300,170);ptitle(t,1.22,2.65,'NEVER POPPED','#ffc14d',[kp[HKS[2]][0],.36,kp[HKS[2]][1]],300,140);
  title(t,2.8,3.9,[['INSIDE A KERNEL',W/2,300,120,'#fff']]);tag(t,4.0,4.75,'WATER',[.45,1.9,.05],260,-220,'#fff');tag(t,4.8,5.66,'STEAM',[.2,1.55,.05],260,-220,'#fff');title(t,5.7,6.5,[['POP!',W/2,420,200,'#ffc14d']]);
  title(t,6.6,8.3,[['DIFFERENT SPEEDS',W/2,300,118,'#fff']]);ptitle(t,8.35,9.45,'FAST ONES BURN','#ff5a45',[kp[EI[0]][0],.5,kp[EI[0]][1]],300,130);ptitle(t,9.5,10.7,'SLOW ONES LAG','#ffc14d',[kp[EI[NK-1]][0],.36,kp[EI[NK-1]][1]],300,150);
  pill(t,10.85,11.8,'DO THIS',W/2,300,150,'#e5382c');
  stp(t,'FIRST',11.9,16.0,[[11.9,'OIL ON THE BOTTOM'],[13.6,'3 KERNELS'],[14.7,'LID ON, MEDIUM']]);
  stp(t,'THEN',16.1,21.5,[[16.1,'WHEN THEY POP'],[17.42,'ADD THE REST'],[18.38,'OFF THE HEAT'],[19.9,'SLOW ONES CATCH UP']]);clock(t,18.9,21.5,'30 SECONDS','',180,1410);
  stp(t,'NEXT',21.6,23.95,[[21.6,'BACK ON'],[23.2,'LID CRACKED']]);
  stp(t,'FINALLY',23.98,27.2,[[23.98,'2 SECONDS APART'],[26.15,'POUR IT OUT']]);
  title(t,27.3,28.7,[['NEVER LEAVE',W/2,290,120,'#fff'],['HOT OIL ALONE',W/2,440,130,'#ff5a45']]);
  title(t,28.74,29.65,[['FIRE?',W/2,360,170,'#ff5a45']]);pill(t,29.7,31.2,'LID ON, HEAT OFF',W/2,360,112,'#fff3dc','#1d2733');
  pill(t,31.25,31.92,'NO WATER',W/2,300,120,'#fff3dc','#1d2733');cupX(t,31.25,31.92,W*.7,620);
  if(t>=32.0){title(t,32.0,33.0,[['BURNT POPCORN?',W/2,330,130,'#fff']]);title(t,33.05,99,[['NOT THIS TIME',W/2,330,140,'#ffc14d']]);mk3(t,32.3,[-1.35,2.8,1.0],true);mk3(t,32.6,[1.55,2.2,0],false);if(t>32.9)pill(t,32.9,99,'FOLLOW FOR MORE',W/2,1250,110,'#e5382c')}})
}
