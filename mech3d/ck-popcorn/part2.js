
// popcorn piece: a cluster of round puffs (reads as fluffy popcorn in toon shading)
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
function pgeo(){const parts=[];const n=4+Math.floor(rnd()*2);for(let i=0;i<n;i++){const r=i?.5+rnd()*.25:.72;const s=new THREE.SphereGeometry(r,14,10);const a=rnd()*6.28,b=(rnd()-.5)*2.2,d=i?.55+rnd()*.15:0;s.translate(Math.cos(a)*Math.cos(b)*d,Math.sin(b)*d*.8,Math.sin(a)*Math.cos(b)*d);parts.push(s)}const g=mergeGeometries(parts.map(x=>{x.deleteAttribute('uv');return x}));g.computeVertexNormals();return g}
const PG=[pgeo(),pgeo(),pgeo()];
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
const oilM=std({color:'#ffc94a',transparent:true,opacity:.5,depthWrite:false});const oilD=add(PT,new THREE.CircleGeometry(2.34,64),oilM,0,.2,0);oilD.rotation.x=-Math.PI/2;oilD.castShadow=false;
const kM=std({color:'#f2c14e'});
const kp=[];{let s=0;kp.push([0,-.5,0],[.75,-.9,1],[-.7,-.8,2]);while(s<40000){s++;const x=(rnd()*2-1)*2.1,z=-.28-rnd()*1.85;if(Math.hypot(x,z)>2.1)continue;if(kp.some(p=>Math.hypot(p[0]-x,p[1]-z)<.37))continue;kp.push([x,z,rnd()*6])}}
const HK=kp.map((p,j)=>[Math.abs(p[0])<1.2&&Math.abs(p[0])>.4?p[1]:-9,j]).sort((a,b)=>b[0]-a[0])[0][1];const EI=kp.map((p,i)=>[Math.hypot(p[0],p[1]+.9),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);const NK=kp.length,KN=new THREE.InstancedMesh(smK,kM,NK);KN.frustumCulled=false;KN.userData.perI=1;PT.add(KN);
const fkM=std({color:'#ffffff',side:THREE.DoubleSide});
const NF=230,FL=new THREE.InstancedMesh(PG[0],fkM,NF);FL.frustumCulled=false;FL.userData.perI=1;PT.add(FL);
const fp=[];{let s=0;while(fp.length<NF&&s<60000){s++;const x=(rnd()*2-1)*2.0,z=-.3-rnd()*1.75,y=.72+rnd()*1.5;if(Math.hypot(x,z)>2.0)continue;if(fp.some(p=>Math.hypot(p[0]-x,p[1]-y,p[2]-z)<.3))continue;fp.push([x,y,z,rnd()*6,rnd()*6,.34+rnd()*.1,rnd()])}fp.sort((a,b)=>a[1]-b[1]);console.warn('fp',fp.length,'kp',kp.length)}
const CR=[new THREE.Color('#fff3cf'),new THREE.Color('#ffe08a'),new THREE.Color('#fffbef')],BRN=new THREE.Color('#2a1d16'),HOT=new THREE.Color('#ff7a3a'),KC=new THREE.Color('#ffffff'),tc=new THREE.Color();
const E=new THREE.Euler();
// o: k (kernels shown, from index 0), kDrop [t0] rain-in time for kernels >=3, test (3 kernel drop time), pop (flakes count), early (flakes at the bottom), eb (early burn 0..1), hook, lid (0 on .. 1 gone), crack, shake, fire, tilt
function potState(t,o){PT.visible=true;PT.position.set(o.x||0,0,o.z||0);PT.rotation.set(0,0,0);PT.scale.setScalar(o.s||1);
 const cut=o.cut!==false;for(const m of[potM,lidM,oilM])m.clippingPlanes=cut?[CL]:[];pot.sec.visible=lidV.sec.visible=cut;
 const sh=o.shake?o.shake*Math.sin(t*26):0;PT.position.x+=sh*.12;PT.rotation.z=sh*.012;
 if(o.tilt){const a=o.tilt,px=2.56,py=RIM;PT.rotation.z=-a;PT.position.x+=px-(px*Math.cos(a)+py*Math.sin(a));PT.position.y+=py-(-px*Math.sin(a)+py*Math.cos(a))}
 const L=o.lid??1;LD.visible=L<.999;LD.position.set((o.crack||0)*.34,RIM+.02+5*L*L+(o.crack||0)*.1,0);LD.rotation.z=(o.crack||0)*.07;
 oilD.visible=o.oil!==false;
 const N=o.pop||0,Nk=o.k??NK,ear=o.early||0;let shown=0;
 for(let j=0;j<NK;j++){const p=kp[j];let y=.36,vis=j<Nk;if(o.test!=null&&j<3){const u=cl((t-o.test-j*.09)/.32);y=lp(3.6,.36,u*u);vis=t>o.test}
  if(o.kDrop!=null&&j>=3){const u=cl((t-o.kDrop-(j%16)*.028)/.34);y=lp(3.4,.36,u*u);vis=t>o.kDrop+(j%16)*.028&&j<Nk}
  if(ear&&EI.indexOf(j)<ear)vis=false;if(N>0&&j<Math.min(NK,Math.floor(N*NK/NF)+3)&&!o.hook)vis=false;
  E.set(p[2],p[2]*1.7,Math.PI/2);Q.setFromEuler(E);P.set(p[0],vis?y:-40,p[1]);Sc.setScalar(o.hook?.2:.17);KN.setMatrixAt(j,Mx.compose(P,Q,Sc));
  tc.copy(KC);{const dc=Math.hypot(kp[j][0],kp[j][1]+.9);}KN.setColorAt(j,tc)}
 KN.instanceMatrix.needsUpdate=true;KN.instanceColor.needsUpdate=true;Q.identity();
 for(let i=0;i<NF;i++){const f=fp[i%fp.length];let vis=false,x=f[0],y=f[1],z=f[2],s=f[5],k=1,b=0;
  if(o.hook){vis=f[1]>.9&&i<210&&i%5<3;b=f[6]<.4?1:0}
  else if(i<ear){const p=kp[EI[i]];vis=true;x=p[0];z=p[1];k=out(cl((t-(o.et||0)-i*.16)/.2));y=.42+.1*k;b=(o.eb||0)*(.7+.3*f[6])}
  else if(N>0){const q=N-i;vis=q>0;k=out(cl(q/5));const p=kp[i%NK];x=lp(p[0],f[0],k);y=lp(.4,f[1],k)+.5*Math.sin(Math.PI*k);z=lp(p[1],f[2],k);if(o.test!=null&&i<3){y=lp(.4,.62,k)+.4*Math.sin(Math.PI*k);x=kp[i][0];z=kp[i][1]}}
  if(o.gone&&i>=NF*(1-o.gone))vis=false;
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
function stream(t,on,a,b){STR.visible=on>0;for(let i=0;i<NS;i++){const k=F(t*1.3+i/NS+.13*Math.sin(i*7));P.set(lp(a[0],b[0],k)+.25*Math.sin(i*3.1),lp(a[1],b[1],k)+.9*Math.sin(Math.PI*k)-1.0*k*k+.2*Math.cos(i*2.3),lp(a[2],b[2],k)+.35*Math.sin(i*1.7));E.set(i+t*4,i*2+t*3,t*2);Q.setFromEuler(E);Sc.setScalar(on>0?.2:1e-4);STR.setMatrixAt(i,Mx.compose(P,Q,Sc))}STR.instanceMatrix.needsUpdate=true;Q.identity()}
// burner: level 0 = off
function burner(t,lv){stove.visible=true;stove.position.y=0;flames.forEach((f,i)=>{f.visible=lv>.02;f.scale.set(.26*(.5+.5*lv),.46*lv*(1+.2*Math.sin(t*23+i*2.1)+.12*Math.sin(t*41+i)),1)});gl.intensity=0}
// smoke / steam helpers
function smoke(t,n,x0,y0,z0,col,op,spread=1.6,rise=3.2){smk.forEach((s,i)=>{const u=s.userData,k=F(t*(.35+.25*u.w)+u.p);s.visible=i<n;if(i>=n)return;s.position.set(x0+(u.w*2-1)*spread*(1+.4*k)+.2*Math.sin(t+i),y0+k*rise,z0+(u.q-.5)*1.2);s.scale.setScalar((.45+1.3*k)*u.sz);s.material.opacity=op*Math.sin(Math.PI*Math.pow(k,.6));s.material.color.set(col)})}
function steamJet(t,n,x0,y0,op){smk.forEach((s,i)=>{const u=s.userData,k=F(t*(.6+.4*u.w)+u.p);s.visible=i<n;if(i>=n)return;s.position.set(x0+k*1.3*(u.w-.2)+.1*Math.sin(t*3+i),y0+k*2.6,-.4+(u.q-.5)*.8);s.scale.setScalar((.2+.9*k)*u.sz);s.material.opacity=op*Math.sin(Math.PI*Math.pow(k,.6));s.material.color.set('#ffffff')})}
const off=()=>{HOP.visible=false;stove.visible=false;CT.visible=false;PT.visible=PC.visible=BW.visible=STR.visible=false;smk.forEach(s=>s.visible=false);hotL.intensity=0;FI.forEach(f=>f.visible=false)};
function play(SH,t){const k=SH.find(s=>t>=s[0]&&t<s[1])||SH[SH.length-1];off();k[5](t);smk.forEach(s=>{if(s.visible)s.material.opacity=Math.min(.85,s.material.opacity*1.35)});shoot([[k[0],k[1],k[2],k[3],k[4]]],t)}
const mk3=(t,a,p3,ok)=>{const v=new THREE.Vector3(...p3).project(cam);mark(t,a,(v.x+1)*W/2,(1-v.y)*H/2,ok)};
// 2D: cup of water with a red X
function cupX(t,a,b,x,y){if(t<a||t>b)return;const k=fadeA(t,a,b);g.save();g.globalAlpha=k;g.translate(x,y);g.lineWidth=10;g.strokeStyle='#1d2733';g.fillStyle='#eaf6ff';g.beginPath();g.moveTo(-90,-120);g.lineTo(90,-120);g.lineTo(70,120);g.lineTo(-70,120);g.closePath();g.fill();g.stroke();g.fillStyle='#58c2ff';g.beginPath();g.moveTo(-80,-50);g.lineTo(80,-50);g.lineTo(70,110);g.lineTo(-70,110);g.closePath();g.fill();g.restore();g.globalAlpha=1;mark(t,a+.15,x,y,false)}
const HT=u=>u;
// big title with a pointer line down to the thing it names
function ptitle(t,a,b,s,col,p3,y=300,z=130){if(t<a||t>b)return;const k=fadeA(t,a,b);const v=new THREE.Vector3(...p3).project(cam),x=(v.x+1)*W/2,yy=(1-v.y)*H/2;g.globalAlpha=k;const u=out((t-a)/.3);g.strokeStyle='#1d2733';g.lineWidth=14;g.lineCap='round';g.beginPath();g.moveTo(W/2,y+30);g.lineTo(lp(W/2,x,u),lp(y+30,yy,u));g.stroke();g.strokeStyle=col;g.lineWidth=7;g.stroke();if(u>.9){g.fillStyle=col;g.strokeStyle='#1d2733';g.lineWidth=6;g.beginPath();g.arc(x,yy,18,0,7);g.fill();g.stroke()}big(s,W/2,y,z,col);g.globalAlpha=1}
// frame-0 motion in the hook: one flake hops out of the heap and falls back
const HOP=new THREE.InstancedMesh(PG[0],std({color:'#fff3cf'}),1);HOP.frustumCulled=false;PT.add(HOP);
function hopper(t){HOP.visible=true;const k=F(t/1.6),h=Math.sin(Math.PI*k);E.set(t*3,t*2,0);Q.setFromEuler(E);P.set(.6,2.3+1.3*h,-.8);Sc.setScalar(.36);HOP.setMatrixAt(0,Mx.compose(P,Q,Sc));HOP.instanceMatrix.needsUpdate=true;Q.identity()}
if(window.YT=='a'){const DUR=4.4;
 const SH=[[0,DUR+.5,C2([1.0,1.2,8.2],[0,1.6,0]),C2([.5,1.9,13.0],[0,2.0,0]),'s',t=>{popState(t,{cut:0,heat:lp(.35,1,ss(t/2.3)),pop:cl((t-2.35)/1.9)})}]];
 run(DUR,t=>{play(SH,t)},t=>{pill(t,-1,DUR+1,'SUPER SLOW-MO',W/2,250,76,'#e5382c');title(t,0,DUR+1,[['ONE KERNEL',W/2,420,130,'#fff'],['INSIDE OUT',W/2,570,150,'#ffc14d',2.85]])})}
else if(window.YT=='b'){const DUR=6.9;
 const SH=[[0,DUR+.5,C2([2.2,3.4,12.6],[0,1.2,0]),C2([1.3,3.8,11.6],[0,1.25,0]),'s',t=>{bowlState(t,{fill:1});smoke(t,10,0,2.6,0,'#ffffff',.12,1.2,1.5)}]];
 run(DUR,t=>{play(SH,t)},t=>{title(t,0,DUR+1,[['MY TAKE',W/2,280,120,'#ffc14d']]);title(t,1.0,2.7,[['SKIP THE BAG',W/2,440,140,'#fff']]);title(t,2.75,5.6,[['1 POT + LID + 3 TEST KERNELS',W/2,440,110,'#fff']]);title(t,5.65,DUR+1,[['THAT\'S THE TRICK',W/2,440,130,'#fff']]);if(t>6.1)pill(t,6.1,99,'FOLLOW FOR MORE',W/2,1380,84,'#e5382c')})}
else if(window.MODE=='short'){const DUR=35.0;
 const PL=[0,1.75,-.3];
 const SH=[
 [0,3.2,C2([0,5.6,15.0],[0,1.8,-.3]),C2([0,5.0,13.2],[0,1.65,-.3]),'',t=>{burner(t,.7);potState(t,{hook:1,lid:1});smoke(t,60,0,2.4,-1.0,'#7d746a',.42,1.5,3.6);hopper(t)}],
 [3.2,6.8,C2([0,1.6,9.6],[0,1.45,0]),C2([0,2.0,12.8],[0,1.7,0]),'',t=>{popState(t,{cut:t<6.0,heat:lp(0,1,ss((t-4.9)/1.1)),pop:cl((t-6.0)/.62)})}],
 [6.8,11.5,C2([0,5.7,15.2],[0,1.5,-.3]),C2([0,5.3,13.8],[0,1.4,-.3]),'',t=>{burner(t,.75);potState(t,{lid:1,spot:ss((t-6.9)/.6),early:8,et:8.0,eb:ss((t-8.5)/.55),hot:ss((t-6.9)/1.0)});if(t>8.8)smoke(t,22,0,.7,-1.0,'#6d655c',.4*ss((t-8.8)/.5),.8,2.2)}],
 [11.5,12.65,C2([0,5.0,14.6],[0,2.0,0]),C2([0,4.8,13.8],[0,2.0,0]),'',t=>{bowlState(t,{fill:1})}],
 [12.65,17.2,C2([-5.6,4.4,13.8],[0,1.3,-.6]),C2([-5.0,4.1,12.8],[0,1.3,-.6]),'',t=>{burner(t,lp(0,.55,ss((t-16.2)/.5)));potState(t,{k:3,test:14.6,lid:1-ss((t-15.45)/.45),oil:t>12.7})}],
 [17.2,22.55,C2([3.6,10.4,12.4],[0,.9,-.9]),C2([3.2,9.9,11.4],[0,.9,-.9]),'',t=>{burner(t,t<19.75?.55:.55*(1-ss((t-19.75)/.3)));const up=ss((t-18.2)/.35)*(1-ss((t-19.3)/.35));potState(t,{k:NK,test:-9,kDrop:18.65,lid:up,pop:t<17.75?0:lp(0,3.2,cl((t-17.75)/.5)),hotAll:ss((t-20.4)/1.6)})}],
 [22.55,24.95,C2([0,5.3,14.6],PL),C2([0,5.15,14.1],PL),'',t=>{burner(t,.55*ss((t-23.2)/.3));const c=ss((t-23.95)/.35);potState(t,{k:NK,pop:3+lp(0,70,ss((t-23.5)/1.5)),lid:0,crack:c,hotAll:1});if(c>.1)steamJet(t,24,-2.0,RIM+.2,.5*c)}],
 [24.95,26.6,C2([0,5.15,14.1],PL),C2([0,5.05,13.7],PL),'',t=>{burner(t,.55*(1-ss((t-26.2)/.3)));potState(t,{k:NK,pop:lp(73,NF,out(cl((t-24.95)/1.2))),lid:0,crack:1});steamJet(t,16,-2.0,RIM+.2,.32)}],
 [26.6,28.2,C2([.4,5.6,22.2],[.4,1.9,0]),C2([.4,5.4,21.6],[.4,1.9,0]),'',t=>{burner(t,0);const a=.55*ss((t-26.85)/.45);potState(t,{k:NK,pop:NF,lid:1,x:-1.2,s:.52,tilt:a,gone:.55*ss((t-27.15)/.9)});bowlState(t,{x:2.5,z:.6,s:.48,fill:.3+.45*ss((t-27.15)/.9)});stream(t,a>.4?1:0,[.15,2.0,-.4],[2.5,1.2,.6])}],
 [28.2,32.6,C2([0,5.7,15.6],PL),C2([0,5.3,14.2],PL),'',t=>{burner(t,t<31.25?.55:.55*(1-ss((t-31.25)/.3)));const l=ss((t-30.4)/.35);potState(t,{k:0,lid:t<29.6?1:1-l,fire:t<30.0?0:(1-ss((t-30.7)/.25))*ss((t-30.0)/.2)});if(t<29.95)smoke(t,26,0,.5,-1,'#cfc8bd',.3,1.6,2.4);else if(t>30.8)smoke(t,20,0,2.9,-.8,'#9a948c',.3*(1-ss((t-31.7)/.7)),1.2,2)}],
 [32.6,DUR+.5,C2([0,4.2,14.6],[0,.7,0]),C2([0,4.0,13.8],[0,.75,0]),'',t=>{burner(t,0);stove.visible=false;potState(t,{hook:1,lid:1,x:1.3,s:.46});bowlState(t,{x:-1.3,z:1.0,s:.47,fill:1});smoke(t,34,1.3,1.5,-.6,'#6d655c',.35,.9,2.6)}]];
 const KW=[[0, 0], [8.8, 8.84], [10.18, 10.28], [11.18, 11.14], [11.63, 11.55], [12.77, 12.69], [13.22, 13.29], [24.88, 25.01], [27.7, 27.47], [28.18, 27.95], [28.53, 28.2], [33.01, 32.83], [33.95, 33.87], [35.0, 34.95]],WT=t=>{for(let i=1;i<KW.length;i++)if(t<=KW[i][0]||i==KW.length-1){const[a,b]=KW[i-1],[c,d]=KW[i];return b+(d-b)*(t-a)/(c-a)}};
 run(DUR,t=>{flames.forEach(f=>f.visible=true);play(SH,WT(t))},t=>{t=WT(t);
  ptitle(t,-1,1.2,'BURNT','#ff5a45',[-.5,2.25,-.7],300,170);ptitle(t,1.25,3.15,'NEVER POPPED','#ffc14d',[kp[HK][0],.36,kp[HK][1]],300,140);
  tag(t,3.5,4.95,'WATER',[.45,1.9,.05],260,-220,'#fff');tag(t,5.05,5.95,'STEAM',[.2,1.55,.05],260,-220,'#fff');title(t,6.05,6.75,[['POP!',W/2,420,200,'#ffc14d']]);
  title(t,6.9,8.7,[['DIFFERENT SPEEDS',W/2,300,118,'#fff']]);ptitle(t,8.8,10.2,'FAST ONES BURN','#ff5a45',[kp[EI[0]][0],.5,kp[EI[0]][1]],300,130);ptitle(t,10.25,11.45,'SLOW ONES LAG','#ffc14d',[kp[EI[NK-1]][0],.36,kp[EI[NK-1]][1]],300,150);
  pill(t,11.55,12.6,'DO THIS',W/2,300,150,'#e5382c');
  stp(t,'FIRST',12.69,17.15,[[12.69,'OIL TO COVER THE BOTTOM',100],[14.67,'3 KERNELS'],[15.59,'LID ON, MEDIUM']]);
  stp(t,'THEN',17.25,22.5,[[17.25,'WHEN THEY POP'],[18.63,'ADD THE REST'],[19.73,'OFF THE HEAT'],[21.23,'ALL CATCH UP']]);clock(t,19.8,22.5,'30 SECONDS','',180,1540);
  stp(t,'NEXT',22.59,24.9,[[22.59,'BACK ON'],[23.99,'LID CRACKED']]);
  stp(t,'FINALLY',25.01,28.15,[[25.01,'ABOUT 2 SECONDS APART',100],[26.6,'POUR IT OUT']]);
  title(t,28.25,29.95,[['NEVER WALK AWAY',W/2,290,120,'#fff'],['FROM HOT OIL',W/2,440,130,'#ff5a45']]);
  title(t,30.03,30.4,[['FIRE?',W/2,360,170,'#ff5a45']]);pill(t,30.43,31.85,'LID ON, HEAT OFF',W/2,360,112,'#fff3dc','#1d2733');
  title(t,31.93,32.55,[['NO WATER',W/2,270,140,'#58c2ff']]);cupX(t,31.94,32.55,W/2,470);
  if(t>=32.65){title(t,32.65,33.8,[['BURNT POPCORN?',W/2,330,130,'#fff']]);title(t,33.85,99,[['NOT THIS TIME',W/2,330,140,'#ffc14d']]);mk3(t,33.0,[-1.3,2.3,1.0],true);mk3(t,33.3,[1.3,2.2,0],false);if(t>34.1)pill(t,34.1,99,'FOLLOW FOR MORE',W/2,1380,84,'#e5382c')}})
}
