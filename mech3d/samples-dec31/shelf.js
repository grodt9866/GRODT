import './sf.js';
import {S,cam,THREE,W,H,D,M,box,add,std,cv,rnd,key,puffs} from './base.js';
import {cl,ss,lp,out,tx,stat,chip,tag,shoot,run,g} from './over.js';
const DUR=18.8,FR=new THREE.Group(),SL=new THREE.Group(),SR=new THREE.Group();S.add(FR,SL,SR);SL.position.x=40;SR.position.x=80;
S.environmentIntensity=.4;const F=x=>x-Math.floor(x);
Object.assign(key.shadow.camera,{left:-8,right:8,top:8,bottom:-8});key.shadow.camera.updateProjectionMatrix();key.shadow.mapSize.set(2048,2048);
// times
const T_TOG=5.2,T_LOAD=9.0,DR=[9.25,10.0,10.75],T_SEC=11.6,T_PULL=12.1,T_FALL=14.0,T_END=16.3,SLOW=.42;
// ---------- front room ----------
const wall=std({color:'#5d7480',roughness:.93}),white=std({color:'#ece8df',roughness:.5}),gyp=std({color:'#e6e2d8',roughness:1,bumpMap:M.conc.map,bumpScale:1.2}),steel=M.ss,blk=std({color:'#26282b',metalness:.5,roughness:.5}),yel=std({color:'#f2c12e',roughness:.45}),dark=std({color:'#14110e',roughness:1});
box(FR,wall,-9,9,-3.6,7,-.5,0);box(FR,white,-9,9,-3.6,-3.02,0,.09);box(FR,white,-9,9,-3.02,-2.97,0,.05);
{const t=M.oak.map.clone();t.repeat.set(3,1);t.needsUpdate=true;for(let i=0;i<16;i++){const m=std({map:t,roughness:.5,color:['#ffffff','#e6dccf','#f4ead8'][i%3]});const b=box(FR,m,-9,9,-3.7,-3.585,i*.62,i*.62+.61);b.castShadow=false}}
const CR=.31,CH=.72,cols=['#c8452f','#e9e4d6','#2f7f8c'];
function can(col){const o=new THREE.Group();add(o,new THREE.CylinderGeometry(CR,CR,CH,40),std({color:'#c9ced2',metalness:.9,roughness:.32}));add(o,new THREE.CylinderGeometry(CR+.004,CR+.004,CH*.72,40,1,true),std({color:col,roughness:.5}));
 add(o,new THREE.CylinderGeometry(CR+.006,CR+.006,CH*.2,40,1,true),std({color:'#f5f2ea',roughness:.5}));
 for(const y of[-CH/2,CH/2]){const q=add(o,new THREE.TorusGeometry(CR,.017,10,40),steel,0,y,0);q.rotation.x=Math.PI/2}
 const lid=add(o,new THREE.CylinderGeometry(CR-.05,CR-.05,.03,36),std({color:'#dfe2e4',metalness:.35,roughness:.4}),0,CH/2+.005,0);o.userData.lid=lid;const h=add(o,new THREE.TorusGeometry(CR+.03,.011,8,40,Math.PI),steel,0,.17,0);h.rotation.set(1.25,0,0);h.rotation.x=Math.PI+.35;return o}
function shelf(x,cheap){const o=new THREE.Group();o.position.set(x,-1,0);FR.add(o);box(o,M.pine,-1.04,1.04,.95,1.06,.0,.95);
 for(const bx of[-.72,.72]){box(o,blk,bx-.05,bx+.05,0,.95,0,.035);box(o,blk,bx-.05,bx+.05,.915,.95,0,.82);const b=box(o,blk,bx-.03,bx+.03,-.5,.5,-.015,.015);b.position.set(bx,.55,.36);b.scale.y=.98;b.rotation.x=.78;
  for(const y of[.12,.78]){const s=add(o,new THREE.CylinderGeometry(.042,.042,.03,16),steel,bx,y,.05);s.rotation.x=Math.PI/2;if(cheap){const a=add(o,new THREE.CylinderGeometry(.045,.03,.2,14),yel,bx,y,-.11);a.rotation.x=-Math.PI/2}}}
 const cans=cols.map((c,i)=>{const k=can(c);FR.add(k);Object.assign(k.userData,{i,x:(i-1)*.68});return k});return{o,cans,x,cheap}}
const A=shelf(-1.2,1),Bx=shelf(1.2,0);
// torn holes left in the wall
const holes=new THREE.Group();FR.add(holes);for(const bx of[-.72,.72])for(const y of[.12,.78]){const sh=(R,j)=>{const s=new THREE.Shape();for(let i=0;i<14;i++){const a=i/14*6.283,q=R*(1+j*(rnd()-.5));s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}return new THREE.ShapeGeometry(s)};add(holes,sh(.13,.7),gyp,-1.2+bx,-1+y,.002).castShadow=false;add(holes,sh(.065,.5),dark,-1.2+bx,-1+y,.004).castShadow=false}
// crumbs + puddle
const crumbs=[...Array(70)].map(()=>{const o=add(FR,new THREE.DodecahedronGeometry(.012+rnd()*.03,0),gyp);o.userData={a:rnd(),b:rnd(),c:rnd(),d:rnd()};return o});
const pud=(()=>{const s=new THREE.Shape(),n=60;for(let i=0;i<=n;i++){const a=i/n*6.283,R=1+.16*Math.sin(a*3+1)+.1*Math.sin(a*5)+.05*Math.sin(a*9+2);s[i?'lineTo':'moveTo'](Math.cos(a)*R,Math.sin(a)*R)}const geo=new THREE.ExtrudeGeometry(s,{depth:.02,bevelEnabled:true,bevelSize:.03,bevelThickness:.015,bevelSegments:3});const m=add(FR,geo,std({color:'#2f7f8c',roughness:.12}));m.rotation.x=-Math.PI/2;return m})();
const lidF=add(FR,new THREE.CylinderGeometry(CR-.02,CR-.02,.03,36),std({color:'#dfe2e4',metalness:.35,roughness:.4}));
// ---------- cut-open wall sections (2 units = 1 inch), cut at x=0, camera on +x ----------
const line=std({color:'#f07a1f',roughness:.5});
const pt=M.pine.map.clone();pt.rotation=Math.PI/2;pt.repeat.set(1.6,.8);pt.needsUpdate=true;const PINE2=std({map:pt,roughness:.8,color:'#dcd0c0'});
function section(G,hr){const y0=-3.6,y1=7;const S1=(a,b,c,d,x0,x1)=>{box(G,gyp,x0,x1,c,d,-.96,-.04)};
 S1(0,0,y0,y1,-5,-hr);S1(0,0,hr,y1,-hr,0);S1(0,0,y0,-hr,-hr,0);
 const paint=std({color:'#5d7480',roughness:.93}),pap=std({color:'#a58c6a',roughness:.95});
 for(const[m,a,b]of[[paint,-.04,0],[pap,-1,-.96]]){box(G,m,-5,-hr,y0,y1,a,b);box(G,m,-hr,0,hr,y1,a,b);box(G,m,-hr,0,y0,-hr,a,b)}
 for(const[a,b]of[[-.055,.002],[-1.002,-.945]]){box(G,line,-.002,.012,hr,y1,a,b);box(G,line,-.002,.012,y0,-hr,a,b)}
 box(G,PINE2,-5,-3.4,y0,y1,-8,-1);box(G,std({color:'#8d6a45',roughness:1}),-5,.0,y0,y1,-9,-8);box(G,std({color:'#caa9b0',roughness:1}),-3.39,-3.3,y0,y1,-7.9,-1.1).visible=false}
section(SL,.62);section(SR,.5);
function threads(p,R,z0,z1,m){const c=add(p,new THREE.CylinderGeometry(R*.8,R*.8,z1-z0,20),m,0,0,(z0+z1)/2);c.rotation.x=Math.PI/2;const n=Math.round((z1-z0)/.11),pts=[];for(let i=0;i<=n*16;i++){const a=i/16*6.283;pts.push(new THREE.Vector3(Math.cos(a)*R*.86,Math.sin(a)*R*.86,lp(z0,z1,i/(n*16))))}add(p,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),n*16,.032,6),m)}
function head(p,R){const h=add(p,new THREE.SphereGeometry(R,28,14,0,6.284,0,Math.PI/2),steel,0,0,.13);h.rotation.x=Math.PI/2;h.scale.y=.6;box(p,dark,-R*.7,R*.7,-.04,.04,.13+R*.42,.13+R*.61);box(p,dark,-.04,.04,-R*.7,R*.7,.13+R*.42,.13+R*.61)}
function brkt(p){const a=.2;box(p,blk,-.9,.0,a,5.2,0,.13);box(p,blk,-.9,0,-2.2,-a,0,.13);box(p,blk,-.9,-a,-a,a,0,.13);box(p,blk,-.9,0,5.07,5.2,.13,5);box(p,M.pine,-3.2,0,5.2,5.9,.02,6)}
// cheap: plastic plug
const LG=new THREE.Group();SL.add(LG);brkt(LG);const scr=new THREE.Group();LG.add(scr);head(scr,.34);threads(scr,.17,-2.35,.13,steel);{const c=add(scr,new THREE.ConeGeometry(.13,.3,16),steel,0,0,-2.5);c.rotation.x=-Math.PI/2}
const plug=new THREE.Group();LG.add(plug);const halfs=[];{const w=new THREE.Mesh();for(const s of[-1,1]){const h=new THREE.Group();h.position.set(0,0,-.95);plug.add(h);const q=add(h,new THREE.CylinderGeometry(.3,.24,1.15,20,1,false,s>0?-Math.PI/2:Math.PI/2,Math.PI),yel,0,0,-.58);q.rotation.x=Math.PI/2;yel.side=THREE.DoubleSide;h.userData.s=s;halfs.push(h)}
 const b=add(plug,new THREE.CylinderGeometry(.31,.3,.95,24,1,true),yel,0,0,-.48);b.rotation.x=Math.PI/2;for(let i=0;i<5;i++)add(plug,new THREE.TorusGeometry(.315,.03,8,28),yel,0,0,-.14-i*.18);const f=add(plug,new THREE.CylinderGeometry(.44,.44,.05,28),yel,0,0,-.012);f.rotation.x=Math.PI/2}
// gypsum plug that breaks out around it
const chunks=[];for(let i=0;i<84;i++){const a=i/84*6.283*5.02,k=F(i*.618),R=.34+.26*F(i*.381),o=add(SL,new THREE.IcosahedronGeometry(.07+.13*rnd()*rnd()+.03,0),gyp,0,0,0);o.scale.set(.7+rnd()*.7,.6+rnd()*.6,.7+rnd()*.7);o.userData={x:-Math.abs(Math.cos(a))*R*.9,y:Math.sin(a)*R,z:-.14-.72*k,r:rnd(),q:rnd(),w:rnd(),d:rnd()};chunks.push(o)}
{const fillr=new THREE.Group();SL.add(fillr);SL.userData.f=fillr;for(const s of[1,-1]){box(fillr,gyp,-.62,-.005,Math.min(s*.3,s*.62),Math.max(s*.3,s*.62),-.96,-.02);box(fillr,line,-.002,.011,Math.min(s*.3,s*.62),Math.max(s*.3,s*.62),-.055,.002);box(fillr,line,-.002,.011,Math.min(s*.3,s*.62),Math.max(s*.3,s*.62),-1.002,-.945)}}
const dust=puffs(26,'#e9e4d8');
// right: toggle bolt
const RG=new THREE.Group();SR.add(RG);brkt(RG);const bolt=new THREE.Group();RG.add(bolt);head(bolt,.4);threads(bolt,.17,-4.3,.13,steel);
const nut=new THREE.Group();RG.add(nut);{const q=add(nut,new THREE.CylinderGeometry(.24,.24,.62,24),M.ss);q.rotation.z=Math.PI/2}
const zinc=std({color:'#e3c98a',metalness:.55,roughness:.42,emissive:'#6b5220',emissiveIntensity:.5});const wings=[1,-1].map(s=>{const w=new THREE.Group();nut.add(w);const L=1.75;box(w,zinc,-.3,.3,Math.min(0,s*L),Math.max(0,s*L),.16,.22);for(const x of[-.3,.25])box(w,zinc,x,x+.05,Math.min(-s*.12,s*(L-.1)),Math.max(-s*.12,s*(L-.1)),-.12,.2);return w});
// push arrows that show the load spread behind the wall
const arM=new THREE.MeshBasicMaterial({color:'#ff8a2a',transparent:true});const arr=[...Array(6)].map((_,i)=>{const o=new THREE.Group();SR.add(o);const a=add(o,new THREE.ConeGeometry(.15,.32,16),arM,0,0,0);a.rotation.x=Math.PI/2;const b=add(o,new THREE.CylinderGeometry(.05,.05,.5,10),arM,0,0,-.4);b.rotation.x=Math.PI/2;o.userData.y=[-1.5,-1.05,-.6,.6,1.05,1.5][i];return o});
// ---------- motion ----------
const Gv=38.6*SLOW*SLOW,hookT=t=>t<2.45;
function place(sh,t){const{o,cans,cheap}=sh;let a=0,py=-1,rel=-1;
 if(cheap){if(hookT(t))a=(2.5+5*out((t-.35)/.14)+1.1*Math.exp(-Math.max(0,t-.45)*7)*Math.sin(Math.max(0,t-.45)*38)+3*out((t-1.55)/.12)+1.5*t/2.45)*D;else if(t>=T_FALL){const k=t-T_FALL,a1=.62;a=k<a1?lp(7,48,Math.pow(k/a1,2.1))*D:lp(48,90,out((k-a1)/.5))*D;if(k>a1){rel=k-a1;const q=rel/SLOW*.42;py=Math.max(-2.66,-1-.5*38.6*q*q*.35)}}}
 o.rotation.x=a;o.position.y=py;
 cans.forEach((c,i)=>{const X=sh.x+c.userData.x;c.visible=hookT(t)||t>=DR[i]-.28;let y=1.06+CH/2;if(!hookT(t)&&t<DR[i]+.02){const u=cl((DR[i]-t)/.28);y+=1.3*(1-Math.pow(1-u,2))*1}
  const slide=a>25*D?(a-25*D)*.5:0;const v=new THREE.Vector3(0,y,.47+slide);v.applyAxisAngle(new THREE.Vector3(1,0,0),a);c.position.set(X,v.y+py,v.z);c.rotation.set(a,i*1.3+.4,0);c.rotation.order='YXZ';c.rotation.set(0,0,0);c.rotation.order='XYZ';c.rotation.x=a;
  // leave the shelf and fall
  const t0=[.42,.6,.5][i],k=t-T_FALL-t0;if(cheap&&t>=T_FALL&&k>0){const a0=lp(7,48,Math.pow(cl(t0/.62),2.1))*D,v0=new THREE.Vector3(0,1.06+CH/2,.47+Math.max(0,a0-25*D)*.5).applyAxisAngle(new THREE.Vector3(1,0,0),a0);const fy=-3.585+CR,y0=v0.y-1,vz=[1.15,.55,1.5][i],vy=-1.0;const tl=(vy+Math.sqrt(vy*vy+2*Gv*(y0-fy)))/Gv,f=Math.min(k,tl);let yy=y0+vy*f-.5*Gv*f*f,zz=v0.z+vz*f,rr=lp(a0,Math.PI/2,cl(k/tl));
   if(k>tl){const q=k-tl;yy=fy+Math.max(0,.30*Math.sin(Math.min(1,q/.34)*Math.PI));zz+=vz*.55*out(q/.9)}c.position.set(X+[-.12,.04,.16][i]*cl(k),yy,zz);c.rotation.set(rr,0,[.35,-.2,.5][i]*cl(k/tl),'ZXY');c.rotation.order='YXZ';c.rotation.set(rr,[.75,-.3,-.95][i]*cl(k/tl),0);c.userData.tl=T_FALL+t0+tl;c.userData.end=c.position}
 })}
function state(t){const sec=t>=2.45&&t<T_TOG?1:t>=T_TOG&&t<T_LOAD?2:t>=T_SEC&&t<T_FALL?1:0;FR.visible=!sec;SL.visible=sec==1;SR.visible=sec==2;const ox=sec==1?40:sec==2?80:0;
 if(sec){key.position.set(ox+13,10,9);key.target.position.set(ox,0,-1);key.intensity=2.6}else{key.position.set(-6,9.5,13);key.target.position.set(0,-.8,0);key.intensity=2.7}
 dust.forEach(s=>s.visible=false);
 if(!sec){place(A,t);place(Bx,t);const tf=t-T_FALL;holes.visible=hookT(t)||tf>.05;
  crumbs.forEach(o=>{const u=o.userData;let k=hookT(t)?F(t*.55+u.a):(tf-u.a*.5)/1.5;o.visible=hookT(t)||tf>u.a*.5;if(!o.visible)return;const hx=-1.2+(u.b>.5?.72:-.72)+(u.c-.5)*.12,hy=-1+.78;const T=Math.max(0,k)*(hookT(t)?1.1:1.5),y=hy-.5*9*T*T;o.position.set(hx+(u.c-.5)*.5*T,Math.max(-3.57,y),.05+u.d*.5*Math.min(T,.8));o.rotation.set(u.a*9+T*5,u.b*9,0)});
  const c=A.cans[2],lt=c.userData.tl||99,q=t>=T_FALL?cl((t-lt-.05)/1.9):0;pud.visible=lidF.visible=q>0;c.userData.lid.material.color.set(q>0?'#123d45':'#dfe2e4');if(q>0){const R=.95*out(q);pud.position.set(c.position.x-.1,-3.584,c.position.z+.35);pud.scale.set(R*1.05,R*.8,1);const k=t-lt;lidF.position.set(c.position.x-.25-.5*out(k/.7),-3.56+.0+.5*Math.max(0,Math.sin(Math.min(1,k/.6)*Math.PI)),c.position.z+.3+.75*out(k/.7));lidF.rotation.set(5*(1-out(k/.7)),0,.0)}
 }
 if(sec==1){const late=t>=T_SEC;const u=late?1:ss((t-2.6)/1.35);scr.position.z=lp(3.4,0,u);scr.rotation.z=-u*26;halfs.forEach(h=>h.rotation.x=h.userData.s*.17*cl((u-.55)/.45)*1);
  const p=late?cl((t-T_PULL)/(T_FALL-T_PULL)):0,e=p*p*(1.6-.6*p),jit=late?.012*Math.sin(t*41)*cl((t-T_SEC)/.3)*(1-p):0;
  LG.rotation.x=(.0+.23*e)+jit*.3;LG.position.set(0,-.25*e,1.15*e+jit);SL.userData.f.visible=p<=0.02;
  chunks.forEach(o=>{const d=o.userData;o.visible=p>.02;const go=cl((p-.12-d.d*.55)/.45),T=Math.max(0,(p-.12-d.d*.55))*(T_FALL-T_PULL);const stick=1.15*Math.pow(Math.min(p,.12+d.d*.55),2)*1.5;const on=T<=0;o.position.set(d.x+(d.w>.6?.3*T*d.q:0),d.y-(on?.05*e:0)-2.6*T*T,d.z+(on?stick*.9:stick*.9+1.5*T*(d.r)));if(o.position.z<-.0&&T>0)o.position.z=lp(d.z,.25,cl(T*3));o.rotation.set(d.r*9+T*4,d.q*9+T*3,0)});
  dust.forEach((s,i)=>{const d=s.userData,k=F(t*.7+d.p);s.visible=p>.15;s.position.set(40+.3+d.q*.5,-.2-1.6*k+(d.w-.5)*.6,.3+1.1*k*d.q);s.scale.setScalar(.3+1.0*k);s.material.opacity=.1*Math.sin(Math.PI*k)*cl((p-.15)/.2)})}
 if(sec==2){const q=t-T_TOG,ins=ss((q-.1)/1.25),op=cl((q-1.45)/.5),spr=op<=0?0:1-Math.exp(-op*6)*Math.cos(op*13),tg=ss((q-2.15)/1.15);RG.position.z=lp(5.4,0,ins);nut.position.z=lp(-3.7,-1.24,tg);bolt.rotation.z=-tg*34;wings.forEach((w,i)=>w.rotation.x=(i?-1:1)*lp(77,0,Math.min(1.06,spr))*D);
  arr.forEach((o,i)=>{const k=cl((q-3.15-.03*i)/.25);o.visible=k>0;o.scale.setScalar(Math.max(.01,out(k)));o.position.set(.42,o.userData.y,-1.62+.07*Math.sin(t*9))})}
 shoot(C,t)}
const s1=40,s2=80;
const C=[
 [0,2.45,[[-2.6,1.4,14.9],[0,-.6,.3]],[[-3.3,1.2,13.9],[-.12,-.55,.3]],''],
 [2.45,T_TOG,[[s1+14,2.6,6.2],[s1,.25,-.1]],[[s1+11.4,2.0,4.4],[s1,.15,-.55]],''],
 [T_TOG,T_TOG+1.4,[[s2+18,3.0,8.0],[s2,.3,-.2]],[[s2+15,2.4,3.0],[s2,.2,-1.3]],''],
 [T_TOG+1.4,T_LOAD,[[s2+15,2.4,3.0],[s2,.2,-1.3]],[[s2+12,1.8,-3.4],[s2,.1,-1.3]],'s'],
 [T_LOAD,T_SEC,[[2.2,1.5,15],[0,-.6,.3]],[[1.0,1.2,14.2],[0,-.5,.3]],''],
 [T_SEC,T_FALL,[[s1+11.5,1.4,5.0],[s1,.1,-.1]],[[s1+8.6,.9,4.6],[s1,-.1,.15]],''],
 [T_FALL,T_END,[[-1.9,1.6,15],[0,-1.15,.5]],[[-1.0,1.5,14.6],[0,-1.2,.5]],''],
 [T_END,DUR+.1,[[.2,1.4,14.3],[0,-1.1,.5]],[[.9,1.3,13.2],[.1,-1.05,.45]],'s']];
function over(t){
 if(t<2.45){const a=t<2.3?1:cl((2.45-t)/.15);g.globalAlpha=a;tx('SAME SHELF.',W/2,300,112,'#fff','center',1,900);tx('SAME PAINT.',W/2,420,112,'#fff','center',1,900);if(t>.8){g.globalAlpha=a*out((t-.8)/.2);tx("ONE'S COMING DOWN.",W/2,530,78,'#ff8a2a','center',1,900)}g.globalAlpha=1}
 chip(t,2.55,T_TOG-.08,'CHEAP WAY: PLASTIC ANCHOR',330,'#ffd23e');
 chip(t,T_TOG+.05,T_LOAD-.08,'RIGHT WAY: TOGGLE BOLT',330,'#9ff0a0');
 tag(t,T_TOG+1.65,T_TOG+3.0,'WINGS OPEN',[s2+.1,1.5,nut.position.z],-120,-150);
 if(t>=T_LOAD&&t<T_SEC||t>=T_FALL&&t<T_END){const a=Math.min(out((t-(t<T_SEC?T_LOAD+.55:T_FALL))/.2),cl(((t<T_SEC?T_SEC:T_END)-t)/.12));g.globalAlpha=a;tx('CHEAP',W*.265,470,84,'#ffd23e','center',1,900);tx('RIGHT',W*.745,470,84,'#9ff0a0','center',1,900);g.globalAlpha=1}
 chip(t,T_SEC+.05,T_FALL-.08,'BEHIND THE CHEAP ONE',330,'#ffd23e');
 stat(t,T_END+.25,DUR+.2,'MY PICK','THE TOGGLE',320,120,'#9ff0a0');}
window.CAPY=t=>t>T_FALL?1120:1452;
run(DUR,state,over);
