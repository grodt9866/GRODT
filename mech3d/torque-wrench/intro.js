import {S,THREE,M,D,WG,PL,boltG,blk,plg,spr,adj,gripR,hand,pin,HdI,TR1,pose3,add,box,cyl,ext,steel,cv,wear,spark,burst} from './scene.js';
export const TIN=24.42;
export const K={ck1:1.5,loose:3.64,tight:5.76,snap:7.38,car:8.08,hang:10.7,foot:12.0,that:13.25,say:15.18,n95:16.05,twist:17.0,n90:17.94,five:18.7,dial:20.0,pull:20.68,ck2:21.8,how:23.2};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lp=(a,b,u)=>a+(b-a)*u,out=x=>1-Math.pow(1-cl(x),3);
// ---- the wheel (its first lug nut is the bolt the wrench is on, at the origin)
const CY=-.85,rub=new THREE.MeshStandardMaterial({color:'#17181a',roughness:.86,bumpMap:wear,bumpScale:.6}),al=steel('#c3c9ce',.42),paint=new THREE.MeshPhysicalMaterial({color:'#1f4f86',roughness:.35,clearcoat:1,clearcoatRoughness:.08}),blackm=new THREE.MeshStandardMaterial({color:'#08090a',roughness:.95});
export const CAR=new THREE.Group();S.add(CAR);export const WH=new THREE.Group();WH.position.set(0,CY,0);CAR.add(WH);
{const t=add(WH,new THREE.TorusGeometry(3.62,.86,26,90),rub,0,0,-1.75);t.scale.z=1.05;for(const R of[3.2,3.95]){const q=add(WH,new THREE.TorusGeometry(R,.03,8,90),rub,0,0,-.93+Math.abs(R-3.6)*.16)}
 const barrel=add(WH,new THREE.LatheGeometry([[2.86,1.0],[2.98,1.05],[3.0,.92],[2.72,.8],[2.62,-.6],[2.8,-.9]].map(p=>new THREE.Vector2(...p)),90),steel('#c3c9ce',.42,{side:THREE.DoubleSide}),0,0,-1.95);barrel.rotation.x=Math.PI/2;
 cyl(WH,blackm,2.75,.1,0,0,-2.75,60);cyl(WH,M.blade,2.05,.14,0,0,-2.25,70);
 for(let i=0;i<5;i++){const a=(90+36+72*i)*D,s=new THREE.Shape();s.moveTo(.9,-.42);s.quadraticCurveTo(1.7,-.2,2.8,-.42);s.lineTo(2.8,.42);s.quadraticCurveTo(1.7,.2,.9,.42);s.closePath();const o=add(WH,ext(s,.42,.07,20),al,0,0,-1.42);o.rotation.z=a}
 cyl(WH,al,1.36,.5,0,0,-1.2,70);cyl(WH,M.dark,.34,.1,0,0,-.92,40);cyl(WH,al,.26,.12,0,0,-.9,40)}
export const nuts=[];for(let i=0;i<5;i++){const a=(90+72*i)*D,x=.85*Math.cos(a),y=.85*Math.sin(a);cyl(WH,M.dark,.3,.03,x,y,-.94,30);cyl(WH,M.bolt,.12,.5,x,y,-.75,20);const n=new THREE.Group();n.position.set(x,y,0);WH.add(n);cyl(n,M.bolt,.25,.34,0,0,-.77,6);n.userData={x,y};nuts.push(n)}
{const s=new THREE.Shape();s.moveTo(-14,-2.6);s.lineTo(-4.35,-2.6);s.absarc(0,CY,4.7,Math.PI+.36,-.36,true);s.lineTo(14,-2.6);s.lineTo(14,6.6);s.quadraticCurveTo(0,7.6,-14,6.6);s.closePath();add(CAR,ext(s,.3,.08,80),paint,0,0,-1.75);
 const b=add(CAR,new THREE.PlaneGeometry(26,14),blackm,0,0,-3.2);b.position.y=.6;const f=add(CAR,new THREE.PlaneGeometry(60,30),new THREE.MeshStandardMaterial({color:'#4b4d50',roughness:.9,bumpMap:wear,bumpScale:1.2}),0,CY-4.42,4);f.rotation.x=-Math.PI/2}
// ---- the whole, uncut wrench: tube, number sleeve, little dial, grip
const v2x=v=>4.1-(v-90)*.022,U=new THREE.Group();WG.add(U);
const mt=(o)=>{o.transparent=true;return o},tubeM=mt(M.shell.clone()),L0=3.05,L1=4.95;
const nums=cv(2200,Math.round((L1-L0)*1000),(g,w,h)=>{g.fillStyle='#dfe3e6';g.fillRect(0,0,w,h);const c=w/2;g.fillStyle='#14171b';g.fillRect(c-4,0,8,h);for(let v=60;v<=130;v+=10){const y=(L1-v2x(v))*1000;g.fillRect(c,y-5,170,10);g.save();g.translate(c-26,y+16);g.rotate(-Math.PI/2);g.font="900 104px Inter,'Liberation Sans',sans-serif";g.textAlign='right';g.textBaseline='alphabetic';g.fillText(String(v),4,0);g.restore()}});
nums.colorSpace=THREE.SRGBColorSpace;nums.offset.set(.5,0);const tubeF=(r,x0,x1,m)=>{const o=add(U,new THREE.CylinderGeometry(r,r,x1-x0,72,1,true),m,(x0+x1)/2,0,0);o.rotation.z=-Math.PI/2;return o};
tubeF(.347,.93,L0,tubeM);const numM=mt(new THREE.MeshStandardMaterial({map:nums,metalness:.25,roughness:.45}));tubeF(.352,L0,L1,numM);const rg=tubeF(.366,L0-.05,L0+.03,mt(M.dark.clone()));
const G=new THREE.Group();U.add(G);const DR=.43,dial=cv(2700,300,(g,w,h)=>{g.fillStyle='#eef1f3';g.fillRect(0,0,w,h);for(let i=0;i<10;i++){const x=w/2+i*w/10,X=((x%w)+w)%w;for(const q of[X,X-w,X+w]){g.fillStyle='#14171b';g.fillRect(q-6,h-95,12,95);g.save();g.translate(q+40,h-165);g.rotate(-Math.PI/2);g.font="900 128px Inter,'Liberation Sans',sans-serif";g.textAlign='center';g.fillText(String(i),0,0);g.restore();g.fillRect(q+w/20-3,h-50,6,50)}}});
dial.colorSpace=THREE.SRGBColorSpace;dial.offset.set(.5,0);const gm=[];const gc=(r0,r1,x0,x1,m)=>{const o=add(G,new THREE.CylinderGeometry(r1,r0,x1-x0,72,1,true),m,(x0+x1)/2,0,0);o.rotation.z=-Math.PI/2;gm.push(m);return o};
const dialM=mt(new THREE.MeshStandardMaterial({map:dial,metalness:.2,roughness:.45})),gripM=mt(M.grip.clone()),dk=mt(M.dark.clone()),stl=mt(M.alu.clone());
gc(DR,DR,0,.3,dialM);{const q=add(G,new THREE.RingGeometry(.35,DR,60),stl,0,0,0);q.rotation.y=-Math.PI/2;gm.push(stl)}gc(DR,.465,.3,.36,stl);gc(.45,.45,.36,1.72,gripM);gc(.465,.465,1.72,1.82,dk);{const e=add(G,new THREE.CircleGeometry(.465,50),dk,1.82,0,0);e.rotation.y=Math.PI/2}
for(let i=0;i<28;i++){const a=i/28*Math.PI*2,o=box(G,gripM,.45,1.62,-.022,.022,-.018,.018);o.position.y=.455*Math.cos(a);o.position.z=.455*Math.sin(a);o.rotation.x=a}
const fades=[tubeM,numM,rg.material,dialM,gripM,dk,stl];
// ---- one-pound weight on a hook
export const LB=new THREE.Group();S.add(LB);{const h=add(LB,new THREE.TorusGeometry(.5,.05,10,40),M.bolt,0,0,.0);h.rotation.y=Math.PI/2;h.scale.y=1.05;const c=add(LB,new THREE.CylinderGeometry(.035,.035,1.05,10),M.bolt,0,-1.05,0);const k=add(LB,new THREE.CylinderGeometry(.5,.62,.95,48),M.wall,0,-2.0,0);add(LB,new THREE.CylinderGeometry(.2,.4,.2,40),M.dark,0,-1.45,0)}
// ---- snapped stud: stub on the wheel, broken end in the air
const stub=new THREE.Group();S.add(stub);{cyl(stub,M.bolt,.12,.16,0,0,-.87,20);const j=add(stub,new THREE.ConeGeometry(.115,.1,7),M.spring,0,0,-.75);j.rotation.x=Math.PI/2}
const brk=new THREE.Group();S.add(brk);cyl(brk,M.bolt,.25,.34,0,0,0,6);cyl(brk,M.bolt,.12,.5,0,0,.12,20);
// plain breaker bar for the 'too tight' shot, and round fingertips
const BAR=new THREE.Group();WG.add(BAR);{const b=add(BAR,new THREE.CylinderGeometry(.19,.21,6.4,40),M.iron,3.3,0,.05);b.rotation.z=-Math.PI/2;cyl(BAR,M.iron,.46,.6,0,0,.02,50);cyl(BAR,M.dark,.3,.06,0,0,.34,40);cyl(BAR,M.bolt,.33,.62,0,0,-.56,40)}
{const R=.54;for(let i=0;i<4;i++){const x=-.36+i*.24,L=[.92,1.0,.97,.85][i]*Math.PI;add(hand,new THREE.SphereGeometry(.097,18,14),M.glove,x,R*Math.sin(L),-R*Math.cos(L))}}
const rest=WG.children.filter(c=>c!==BAR&&c!==U&&c!==hand&&![blk,plg,spr,adj].includes(c)&&c!==gripR.parent);
export function setIntro(on){PL.visible=!on;CAR.visible=on;U.visible=on}
const near=(t,a,b)=>t>=a&&t<b;let LT;
export function introState(t){let A=62,d=0,set=.7,v=95,op=1,cover=0,wob=0,hv=true;
 const kick=(h,D0)=>t<h?0:D0*out((t-h)/.07)*(1-ss((t-h-.55)/.3));
 WG.visible=true;U.visible=true;CAR.rotation.set(0,0,0);WH.rotation.set(0,0,0);WH.position.set(0,CY,0);nuts.forEach(n=>{n.visible=true;n.position.z=0;n.rotation.z=0});LB.visible=stub.visible=brk.visible=false;spark.im.visible=false;WG.position.set(0,0,0);let off=[0,0,0];
 if(t<K.loose){A=t<K.ck1?lp(37,30,t/K.ck1):lp(30,29,ss((t-K.ck1)/1));d=kick(K.ck1,6.4)}
 else if(t<K.tight){WG.visible=false;const u=t-K.loose;WH.rotation.set(.035*Math.sin(u*13),.11*Math.sin(u*9.5),-u*2.2);WH.position.x=.07*Math.sin(u*9.5);WH.position.y=CY+.05*Math.sin(u*13);nuts.forEach((n,i)=>{n.position.z=Math.min(.32,.05+u*(.2+i*.04));n.rotation.z=u*(3+i);if(i==2&&u>.9){const q=u-.9;n.position.z=.32+q*3.2;n.position.x=n.userData.x+q*1.0;n.position.y=n.userData.y+q*.8-q*q*3}else{n.position.x=n.userData.x;n.position.y=n.userData.y}})}
 else if(t<K.car){nuts.forEach(n=>n.position.set(n.userData.x,n.userData.y,0));A=t<K.snap?lp(37,25,ss((t-K.tight)/(K.snap-K.tight))):25-46*out((t-K.snap)/.28);if(t<K.snap&&t>K.snap-.7){A+=.5*Math.sin(t*70)}
  if(t>=K.snap){const q=t-K.snap;off=[q*4.5,-q*q*12-q*1.0,q*3.2];nuts[0].visible=false;stub.visible=true;brk.visible=true;brk.position.set(-q*1.5,q*3.4-q*q*5.5,-.5+q*7);brk.rotation.set(q*9,q*6,0)}}
 else if(t<K.hang){nuts.forEach(n=>n.position.set(n.userData.x,n.userData.y,0));A=30+1.5*Math.sin((t-K.car)*1.2)}
 else if(t<K.say){A=0-2.2*ss((t-K.that)/.8);hv=false;LB.visible=true;const q=ss((t-K.hang-.1)/.5);LB.position.set(5.2*Math.cos(A*D),5.2*Math.sin(A*D)+lp(-1.6,0,q)-.02,0);LB.position.z=lp(2.2,0,q);LB.rotation.z=.07*Math.sin((t-K.hang)*4.5)*Math.exp(-(t-K.hang-.6)*.8)}
 else{A=62;v=70;if(t>K.twist)v=lp(70,90,ss((t-K.twist)/(K.n90+.1-K.twist)));if(t>K.five)v=lp(90,95,ss((t-K.five)/(K.dial+.05-K.five)));
  if(t>K.pull){A=t<K.ck2?lp(37,30,ss((t-K.pull)/(K.ck2-K.pull))):30;d=kick(K.ck2,6.4)}if(t>K.how-.25){A=lp(30,62,ss((t-K.how+.25)/1.1));set=lp(.7,.15,ss((t-K.how-.3)/.5));op=1-ss((t-K.how-.25)/.55)}}
 LT=pose3(A,d,set,0,d*5.2);WG.position.x+=off[0];WG.position.y+=off[1];WG.position.z+=off[2];boltG.visible=t<K.loose||t>K.hang?false:false;
 const cut=op<.999;for(const o of[blk,plg,spr,adj,gripR])o.visible=cut;U.visible=op>.01;fades.forEach(m=>{m.opacity=op;m.depthWrite=op>.5});
 G.position.x=v2x(v);G.rotation.x=-v/10*Math.PI*2;hand.visible=hv&&!cut;hand.position.x=v2x(v)+1.12;if(near(t,K.say,K.pull))hand.visible=false;const bar=near(t,K.tight,K.car);BAR.visible=bar;rest.forEach(c=>c.visible=!bar);if(bar){U.visible=hand.visible=false}
 nuts[0].visible=nuts[0].visible&&(t<K.snap||t>=K.car);
 if(near(t,K.snap,K.snap+.6))burst(spark,(t-K.snap)*.6,0,0,-.5,90*D,5,2.6,.5)}
const V=a=>new THREE.Vector3(...a);
// cameras: [t0,t1,p0,l0,p1,l1,ease,local,fov]
const C=[
 [0,1.42,[2.2,.2,19.5],[2.3,.8,0],[2.4,.6,17.8],[2.35,.8,0]],
 [1.42,K.loose,[3.2,-.8,15.6],[2.3,.8,0],[2.7,.1,17.2],[2.35,.8,0],'o'],
 [K.loose,K.tight,[-3.6,.4,14.5],[.1,-.7,-1],[-1.8,.6,12.6],[.1,-.7,-1]],
 [K.tight,K.snap,[3.0,-.9,10.6],[1.35,.5,0],[2.2,-.4,8.2],[1.1,.35,0]],
 [K.snap,K.car,[1.3,-.3,8.4],[.25,.05,-.4],[.9,.1,6.6],[.1,0,-.6],'o'],
 [K.car,K.hang,[-.6,1.2,20],[2.35,1.0,0],[.6,1.0,18],[2.35,1.0,0]],
 [K.hang,K.that,[2.7,.6,23],[2.5,-.45,0],[2.6,.4,21.4],[2.5,-.45,0]],
 [K.that,K.say,[2.6,.4,21.4],[2.5,-.45,0],[2.5,.3,20.4],[2.5,-.45,0]],
 [K.say,K.twist,[4.5,-.9,7.4],[4.15,0,0],[4.4,-.55,5.6],[4.15,0,0],'',1],
 [K.twist,K.five,[4.25,-.35,4.55],[4.2,.03,.3],[4.15,-.25,3.7],[4.12,.03,.3],'',1],
 [K.five,K.pull,[4.15,-.25,3.7],[4.12,.03,.3],[4.12,-.12,3.15],[4.09,.02,.35],'',1],
 [K.pull,K.how-.25,[2.8,-.4,18.4],[2.35,.8,0],[2.4,.1,17],[2.35,.8,0]]];
export function introCam(t,cam){cam.up.set(0,1,0);let p,l,f=33;
 if(t>=K.how-.25){const u=ss((t-K.how+.25)/(TIN-K.how+.2));WG.updateMatrixWorld(true);p=V([2.4,.1,17]).lerp(V([4.22,-1.57,7.35]).applyMatrix4(WG.matrixWorld),u);l=V([2.35,.8,0]).lerp(V([3.7,0,0]).applyMatrix4(WG.matrixWorld),u)}
 else{const k=C.find(c=>t>=c[0]&&t<c[1])||C[0],u0=(t-k[0])/(k[1]-k[0]),u=k[6]=='o'?out(u0*1.2):lp(u0,ss(u0),.5);p=V(k[2]).lerp(V(k[4]),u);l=V(k[3]).lerp(V(k[5]),u);
  if(k[7]){WG.updateMatrixWorld(true);p.applyMatrix4(WG.matrixWorld);l.applyMatrix4(WG.matrixWorld);const e=t<K.twist?ss((t-K.say-.1)/1.2):1,n=V([0,1,0]).applyQuaternion(WG.quaternion);cam.up.copy(V([0,1,0]).lerp(n,e).normalize())}}
 let s=0;for(const[h,a]of[[K.ck1+.05,.05],[K.snap,.13],[K.ck2+.05,.05]])if(t>=h&&t<h+.5)s+=a*Math.exp(-(t-h)*9);p.x+=Math.sin(t*113)*s;p.y+=Math.cos(t*97)*s;
 cam.position.copy(p);cam.lookAt(l);cam.fov=f;cam.updateProjectionMatrix()}
