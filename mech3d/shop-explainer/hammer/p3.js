// ---------- world
const pine=grain('#d9ae72','rgba(140,88,38,','rgba(248,220,168,',11),oak=grain('#8a5a30','rgba(58,32,12,','rgba(190,135,82,',23);const mt=(t,rx,ry,ox=0,oy=0)=>{const q=t.clone();q.repeat.set(rx,ry);q.offset.set(ox,oy);q.needsUpdate=true;return q};
M.pine=std({map:mt(pine,1/22,1/9),roughness:.7,bumpMap:wear,bumpScale:.35});M.pineV=std({map:mt(pine,1/26,1/10,.3,.1),roughness:.74,bumpMap:wear,bumpScale:.35,color:'#f6e7cf'});M.oak=std({map:mt(oak,1/30,1/14),roughness:.55,bumpMap:wear,bumpScale:.4});
M.endg=std({map:(()=>{const t=cv(700,1400,(g,w,h)=>{g.fillStyle='#d2a468';g.fillRect(0,0,w,h);sd=9;for(let R=30;R<1900;R+=14+rnd()*16){g.strokeStyle=`rgba(128,78,34,${.22+rnd()*.3})`;g.lineWidth=2+rnd()*5;g.beginPath();g.ellipse(w*.3,h*1.15,R*.8,R,0,0,7);g.stroke()}for(let i=0;i<5000;i++){g.fillStyle=`rgba(90,52,20,${rnd()*.2})`;g.fillRect(rnd()*w,rnd()*h,2,2)}});t.colorSpace=THREE.SRGBColorSpace;t.repeat.set(1/8,1/18);return t})(),roughness:.85});
M.dark=std({color:'#1c130b',roughness:1});M.nail=std({color:'#ccd1d6',metalness:.55,roughness:.32,envMapIntensity:1.5});
const mkNail=(len,hr=.34,sr=.115)=>{const G=new THREE.Group();add(G,new THREE.CylinderGeometry(hr,hr,.1,30),M.nail,0,.05,0);add(G,new THREE.CylinderGeometry(sr,sr,len-.45,18),M.nail,0,-(len-.45)/2,0);const c=add(G,new THREE.ConeGeometry(sr,.45,18),M.nail,0,-len+.225,0);c.rotation.x=PI;return G};// origin under the head, points -y
const HM=mkHam();S.add(HM);
// old fixed claw hammer, same axes
function mkOld(){const G=new THREE.Group(),wd=std({map:mt(oak,1/9,1/2.4),roughness:.45,color:'#ffe2ba'}),st=steel('#7d858c',.5);{const pr=[[0,-1.6],[.62,-1.6],[.66,0],[.62,4],[.58,9],[.74,15],[.86,20],[.78,22],[0,22.2]].map(a=>new THREE.Vector2(...a));const g=new THREE.LatheGeometry(pr,40);g.rotateZ(-PI/2);const o=add(G,g,wd);o.scale.set(1,1.25,.85)}
 box(G,st,-1.15,1.15,-1.25,1.25,-1.0,1.0);const pr=[[.95,1.3],[.8,2],[.9,2.7],[1.35,3.1],[1.5,3.2],[1.5,4.6],[1.4,4.8],[0,4.82]].map(a=>new THREE.Vector2(...a));const f=add(G,new THREE.LatheGeometry(pr,50),st);f.rotation.x=PI;
 for(const q of[1,-1]){const s=new THREE.Shape();s.moveTo(-1.15,1.1);s.quadraticCurveTo(-1.1,4.2,.9,8.2);s.lineTo(1.25,8.05);s.quadraticCurveTo(.75,4.4,1.15,1.1);s.closePath();const e=new THREE.ExtrudeGeometry(s,{depth:.72,bevelEnabled:true,bevelThickness:.08,bevelSize:.08,bevelOffset:-.08,bevelSegments:3,curveSegments:30});e.translate(0,0,.16);const o=add(G,e,st);if(q<0)o.scale.z=-1;st.side=THREE.DoubleSide}return G}
const OH=mkOld();S.add(OH);
// gap between two boards
const XJ=5,NY=-9.5,GP=new THREE.Group();S.add(GP);for(const q of[-1,1]){const x0=q<0?-13.5:XJ,x1=q<0?-XJ:13.5;bx(GP,M.pineV,x0,x1,-17,0,-26,2.6);const e=box(GP,M.endg,x0,x1,-17,0,2.6,2.63);const P=e.geometry.attributes.position,u=e.geometry.attributes.uv;for(let i=0;i<P.count;i++)u.setXY(i,P.getX(i)+(x0+x1)/2,P.getY(i)-8.5)}bx(GP,M.oak,-60,60,-19,-17,-40,30);
const GN=mkNail(3.0);GP.add(GN);const hole=add(GP,new THREE.CylinderGeometry(.14,.14,.02,20),M.dark,XJ-.005,NY,0);hole.rotation.z=PI/2;const GN2=mkNail(3);GP.add(GN2);GN2.visible=false;
// bench with a board: magnet scene, then the nailed-down board
const BN=new THREE.Group();S.add(BN);bx(BN,M.oak,-70,70,-8,-6,-40,34);bx(BN,M.pine,-34,34,-6,0,-9,5.5);const SN=mkNail(5);BN.add(SN);const dent=add(BN,new THREE.CylinderGeometry(.4,.4,.01,24),std({color:'#8a5c2c',roughness:1}),0,.004,0);
const PB=new THREE.Group();S.add(PB);bx(PB,M.oak,-70,70,-8,-6,-40,34);bx(PB,M.pine,-34,22,-6,0,-9,5.5);const TBd=new THREE.Group();PB.add(TBd);TBd.position.set(-30,0,0);M.lt=std({map:mt(pine,1/20,1/7,.4,.6),roughness:.7,color:'#fff0d6',bumpMap:wear,bumpScale:.35});bx(TBd,M.lt,-3,30,0,1.0,-4.2,4.2);{const e=box(TBd,M.endg,30,30.02,0,1.0,-4.2,4.2);const P=e.geometry.attributes.position,u=e.geometry.attributes.uv;for(let i=0;i<P.count;i++)u.setXY(i,P.getZ(i)*.9,P.getY(i)*1.5)}for(const z of[-2.6,2.6]){const n=mkNail(3.0);n.position.set(25,1.0,z);TBd.add(n);const h=add(PB,new THREE.CylinderGeometry(.14,.14,.02,20),M.dark,-5,.0,z)}
const FL=new THREE.Group();S.add(FL);bx(FL,M.oak,-60,60,-2,0,-60,60);
// ---------- pose helpers
const rot=(p,a)=>[p[0]*Math.cos(a)-p[1]*Math.sin(a),p[0]*Math.sin(a)+p[1]*Math.cos(a)];
const ham=(x,y,z,th,c)=>{HM.position.set(x,y,z);HM.rotation.set(0,0,th);HM.userData.C.rotation.z=c;};
const at=(P,s)=>{const q=s*(P.length-1),i=Math.min(P.length-2,Math.floor(q)),u=q-i;return[lp(P[i][0],P[i+1][0],u),lp(P[i][1],P[i+1][1],u)]};
const CS=110*D,SS=.84,HEEL=OU[0];
function gapPose(th){let mx=-1e9;for(const p of OU)mx=Math.max(mx,rot(p,th+CS)[0]);const n=rot(at(IN_,SS),th+CS),x=XJ-mx-.01,y=NY-n[1];return{x,y,out:XJ-(x+n[0]),heel:(()=>{const h=rot(HEEL,th+CS);return[x+h[0],y+h[1]]})()}}
function pryPose(th,tip){let mn=1e9;const O=OU.map(p=>rot(p,th)),N=IN_.map(p=>rot(p,th));for(const p of O)mn=Math.min(mn,p[1]);const x=tip-O[O.length-1][0],y=-mn+.01;let L=0;for(const p of N){const X=p[0]+x,Yy=p[1]+y;if(X<.02)L=Math.max(L,Yy*30/(30+X))}return{x,y,L}}
const E0=[21,0];const swing=(x,y,z,a,c=0)=>{const r0=rot([-E0[0],-E0[1]],-a);ham(x+E0[0]+r0[0],y+E0[1]+r0[1],z,-a,c)};
const sc=t=>t<3.42?'old':t<B?'turn':t<C0?'gap':t<D0?'mag':t<39.2?'pry':'hero';
const keyf=(t,K)=>{if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<K[i][0])return lp(K[i-1][1],K[i][1],ss((t-K[i-1][0])/(K[i][0]-K[i-1][0])));return K[K.length-1][1]};
const TH0=92.5*D,thG=t=>TH0+D*keyf(t-B,[[4.6,0],[5.6,13],[6.1,13],[7.45,22],[7.75,22],[10.3,31],[10.6,31],[11.1,38]]);
const claw=t=>D*keyf(t,[[4.6,0],[5.2,55],[5.72,55],[5.95,-42],[6.12,-42],[6.34,0],[6.5,0],[6.72,55],[6.9,55],[7.15,110],[7.5,110],[7.8,0],[8.05,0],[8.65,110]]);
function state(t){const k=sc(t);GP.visible=['old','turn','gap'].includes(k);BN.visible=k=='mag';PB.visible=k=='pry';FL.visible=k=='hero';OH.visible=k=='old';HM.visible=k!='old';HM.scale.setScalar(1);HM.rotation.order='XYZ';HM.rotation.x=0;HM.rotation.y=0;const st={k};
 const g0=gapPose(TH0);hole.visible=false;GN.visible=GP.visible;GN.rotation.set(0,0,PI/2);GN.position.set(XJ-g0.out-.03,NY,0);
 if(k=='old'){let y=1.5;if(t<1.95)y=1.5+lp(4.2,0,Math.pow(cl((t-1.3)/.65),2))*1;else if(t<2.25)y=1.5+1.1*Math.sin((t-1.95)/.3*PI);else if(t<2.75)y=1.5+lp(0,2.2,ramp(t,2.3,2.52))*(t<2.52?1:1-ramp(t,2.52,2.72));if(t<1.3)y=5.7+.3*Math.sin((t-1.3)*4.8);OH.position.set(1.7,y,0);OH.rotation.set(0,0,PI/2+(t>1.95?.05*Math.exp(-(t-1.95)*5)*Math.sin(t*40):.03*Math.sin(t*4)))}
 if(k=='turn'){const c=claw(t);ham(0,lp(15,7.2,out((t-3.42)/.5))+.12*Math.sin(t*2),0,PI/2,c);st.c=c}
 if(k=='gap'){const u=t-B,th=thG(t),p=gapPose(th),dn=u<1.15?lp(18,4.2,ramp(u,-.15,1.1)):u<2.95?lp(4.2,0,ramp(u,1.75,2.85)):0;const fr=ramp(u,11.15,11.7);ham(p.x-1.2*(u<1.75?1:1-ramp(u,1.75,2.1))*0-2.0*fr,p.y+dn+3*fr,0,th,CS);if(u>2.85){GN.position.x=XJ-Math.max(g0.out+.03,p.out+.05)}st.heel=V(p.heel[0],p.heel[1],CW);st.p=p;st.th=th;hole.visible=u>10.9;
  if(u>11.02){const w=u-11.02,x0=XJ-3.25;GN.position.set(x0-2.2*w,Math.max(-16.6,NY+2.2*w-15*w*w),.8*w);GN.rotation.set(0,0,PI/2+5*Math.min(w,.75))}}
 if(k=='mag'){const u=t-C0,zg=-(HR-.3);const inS=ss((u-4.15)/.75),ny=-2.9;SN.visible=u>3.9;dent.visible=u>7.2;const P0=[0-HX,8.9];let a=0,x=P0[0],y=P0[1]+2.4,z=zg;
  const hitY=5-.95+2.9;y=u<6.3?hitY+3.2:lp(hitY+3.2,hitY,ramp(u,6.3,6.6));
  if(u<8.0){a=u<6.3?0:u<7.0?.5*ramp(u,6.35,6.95):u<7.22?.5*(1-Math.pow((u-7.0)/.22,2)):0;swing(x,y,z,a);if(u<7.22){const n=rot([HX,ny+.0],-a);const q=HM.position;SN.position.set(lp(-7,q.x+n[0],inS),q.y+n[1]+lp(-1.5,0,inS),lp(7,0,inS));SN.rotation.set(0,0,lp(-1.3,-a,inS))}else{SN.position.set(0,5-.95,0);SN.rotation.set(0,0,0)}}
  else{SN.rotation.set(0,0,0);SN.position.set(0,0,0);const H=[10.55,10.98,11.42],lv=[4.05,2.75,1.35,.06];let n=0;while(n<3&&u>=H[n])n++;SN.position.y=lv[n];const mv=ramp(u,8.0,8.5),up=ramp(u,8.35,9.3);z=lp(zg,-3.4,mv);if(u>8.9)z=lp(-3.4,0,ramp(u,9.1,9.8));const faceY=i=>lv[i]+.1-HB;let yy=lp(hitY,faceY(0)+.0,ramp(u,8.5,9.3));let A=.34*up;if(u>10.1){const s0=n?H[n-1]:10.1,s1=n<3?H[n]:99,w=(u-s0);yy=n?faceY(n):faceY(0);if(n<3){const d=s1-s0,pk=d*.52;A=n?(w<pk?.42*ss(w/pk):.42*(1-Math.pow((w-pk)/(d-pk),2))):.34*(1-Math.pow(cl((u-10.3)/.25),2));if(w>=0&&n)yy=lp(faceY(n),faceY(n),1)}else A=.16*ramp(u,11.6,12.2)}swing(-HX,yy,z,A)}st.u=u}
 if(k=='pry'){const u=t-D0,sl=ramp(u,1.25,2.35),th=D*(113.4-4-29*ramp(u,2.6,3.85)),p=pryPose(th,lp(5.5,-3.1,sl));ham(p.x,p.y,0,th,0);const L=Math.max(.0,p.L+(u>1.2?.02:0));TBd.rotation.z=Math.atan(L/30);st.th=th;st.p=p;st.L=L}
 if(k=='hero'){const u=t-39.2;HM.rotation.order='YXZ';HM.position.set(-3.2,1.32,8.2);HM.rotation.set(-PI/2,1.0+.05*Math.sin(u*.9),0);HM.userData.C.rotation.z=D*keyf(t,[[42.9,0],[43.15,55],[43.35,55],[43.6,110],[43.85,110],[44.15,0]]);st.u=u}
 return st}
// ---------- cameras
const f=(p,l,f)=>({p,l,f});
const CAMS=[[0,1.7,f([-6,10,42],[.5,-3.6,0],38),f([-5,8,37],[.6,-3.2,0],38)],[1.7,3.42,f([-3,11,38],[0,1.2,0],38),f([-2,9,33],[0,.9,0],38)],
 [3.42,5.7,f([-5,11,34],[0,9.0,0],38),f([-4,9,27],[0,7.6,0],38)],[5.7,7.45,f([-4,8,28],[.3,7.0,0],38),f([-3.4,7.6,26],[.3,7.0,0],38)],[7.45,8.85,f([-4,9,33],[0,7.5,0],38),f([-3,8,30],[.5,6.6,0],38)],[8.85,B,f([0,7,37],[0,4.5,0],38),f([0,6,34],[0,4.3,0],38)],
 [B,B+1.7,f([-5,9,42],[0,-1,0],38),f([-4,5,35],[0,-3.2,0],38)],[B+1.7,B+3.3,f([-7,-1.5,24],[2.0,-6.7,0],38),f([-6,-3.5,17],[2.9,-7.8,0],38)],[B+3.3,B+5.85,f([-5,-1,19],[2.6,-4.9,0],36),f([-4,-1.5,15.5],[2.6,-4.5,0],36)],
 [B+5.85,B+7.5,f([-6,9,54],[-2.5,2.0,0],38),f([-5,8,50],[-3,2.0,0],38)],[B+7.5,B+10.62,f([-6,-4.5,18],[2.6,-8.1,0],36),f([-5,-5.5,14.5],[2.2,-8.4,0],36)],[B+10.62,C0,f([-5,1,38],[-.5,-6,0],38),f([-4.5,0,36],[-.5,-6.3,0],38)],
 [C0,C0+1.25,f([-9,17,36],[6,9.5,-1],38),f([-7,13.5,23],[1.6,7.4,-1],36)],[C0+1.25,C0+4.1,f([-4.5,8,13.5],[0,5.9,-1],36),f([-3,7.3,10.5],[0,5.7,-.6],36)],[C0+4.1,C0+6.2,f([-5,8,19],[-.2,5.2,-.3],36),f([-4,7,15],[0,4.8,0],36)],[C0+6.2,C0+8.0,f([-8,11,43],[5,6.8,0],38),f([-7,9,36],[3,5,0],38)],[C0+8.0,C0+9.6,f([-6,7,25],[.5,3.6,0],38),f([-5.5,6.5,22],[.4,3.2,0],38)],[C0+9.6,D0,f([-8,13,40],[4.5,5.5,0],38),f([-7,10,31],[2.5,3.6,0],38)],
 [D0,D0+1.3,f([7,13,42],[1.0,4.6,0],38),f([6.5,10,35],[.6,3.8,0],38)],[D0+1.3,D0+2.65,f([7,5.5,23],[-.3,1.7,0],36),f([5.5,4.3,17],[-.6,1.4,0],36)],[D0+2.65,39.2,f([9,13,58],[3.2,9.5,0],38),f([8,10,50],[3.0,8.6,0],38)],
 [39.2,42.0,f([0,49,20],[.3,0,-.3],38),f([0,45,18],[.3,0,-.3],38)],[42.0,44.35,f([-3,30,20],[-3.2,1,5.8],38),f([-3,27,18],[-3.2,1,5.6],38)],[44.35,DUR+1,f([0,45,18],[0,0,0],38),f([0,43,17],[0,0,0],38)]];
