import {holes,r,S,cam,THREE,W,H,D,M,CLIP,block,dryer,screen,lintPad,foil,foilGeo,Q,longRun,shortRun,conn,clampA,screws,tapes,hood,flap,puffs,fuzz,heat,cpath,sampler,draw,rnd,outlet,box} from './scene.js';
const DUR=41.86,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lp=(a,b,u)=>a+(b-a)*u,out=x=>1-Math.pow(1-cl(x),3),inn=x=>cl(x)**2;
// word anchors (words.json)
const TRAP=1.7,BURN=2.66,START=4.54,RUN=6.26,BUT=7.26,CATCH=8.58,HOT=10.36,UNPL=11.54,GAS=13.08,KINK=14.4,PRO=16.48,SO=17.04,METAL=18.36,FOILS=19.62,BUT2=21.74,SNAG=23.12,USE=24.4,TAPE=25.16,CLAMP=25.62,DUCT=26.7,LONG=28.96,BENDS=29.78,SHORT=31.44,FLAP=33.4,NEVER=34.2,NOW=35.5,OUTS=36.32,CLEAN=99,KNOW=37.48,SEND=39.36,END=41.0;
const FOILPTS=dx=>[[-.75+dx,.6],[0+dx*.6,.6],[.4+dx*.15,.32],[.7,.55],[1.0,1.15],[1.4,1.2],[1.8,1.2]];
let fdx=null;function setFoil(dx){if(fdx!==null&&Math.abs(dx-fdx)<1e-4)return;fdx=dx;foil.geometry.dispose();foil.geometry=foilGeo(FOILPTS(dx),.17,[1.0,.22,.45])}
setFoil(0);
// samplers
const SL0=1;const SL=sampler(cpath([[[-.6,.6],[.05,.6]],...Q.long])),SS=sampler(cpath([[[-.6,.6],[2.06,.6]]]));
const fl=puffs(70,'#ece6dc'),glowS=puffs(3,'#ff8a3a',true);
// clumps
const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),ps=new THREE.Vector3(),tv=new THREE.Vector3();
const CF=[...Array(130)].map(()=>({u:rnd(),r:rnd(),z:rnd(),s:.025+rnd()*.035,k:rnd()}));CF.forEach((c,i)=>{if(i<70)c.u=.33+rnd()*.17});
const CSc=[...Array(36)].map(()=>({top:rnd()<.5,dx:rnd()*.16,dz:rnd(),s:.012+rnd()*.022,k:rnd()}));
const CE=[...Array(70)].map(()=>({e:rnd()<.6?0:1,a:rnd(),z:rnd(),s:.025+rnd()*.03,k:rnd()}));
const dX=t=>t<11.9?0:t<12.7?-.9*ss((t-11.9)/.8):t<17.0?-.9:t<17.8?-.9*(1-ss((t-17.0)/.8)):0;
const growF=t=>t<4.35?1:t<7.4?0:t<11.2?ss((t-7.4)/3.8):1, growS=t=>t<22.5?0:t<24.4?ss((t-22.5)/1.4):0, growE=t=>t<29.4?0:t<31.4?ss((t-29.4)/1.8):0;
const hotF=t=>t<4.4?(t<BURN?.75:1):t<9.6?0:t<11.4?ss((t-9.6)/1.6):t<12.4?1-ss((t-11.4)/1):0;
function state(t){
 const dx=dX(t);dryer.position.x=dx;
 // which run
 const fo=t<SO+.1?1:t<SO+.6?1-ss((t-SO-.1)/.5):0, lo=t<SO+.1?0:t<SHORT?ss((t-SO-.1)/.5):t<SHORT+.3?1:0, so=t<SHORT+.32?0:1;
 const vis=(g,a)=>{g.visible=a>.01;g.traverse(o=>{if(o.isMesh){o.material=o.material.userData.base?o.material:o.material;}})};
 foil.visible=fo>.01;foil.position.y=0;setFoil(dx);foil.material.transparent=fo<1;foil.material.opacity=fo;
 const lout=t<SHORT?0:ss((t-SHORT)/.3),sin_=ss((t-SHORT-.32)/.35);longRun.visible=lo>.01&&t<SHORT+.3;longRun.position.y=t<SHORT?.25*(1-lo):1.4*lout;shortRun.visible=t>=SHORT+.32;shortRun.position.y=-.9*(1-sin_);
 conn.visible=clampA.visible=t>=SO+.2;
 screws.visible=t>=BUT2&&t<USE+.6&&t<SHORT;screws.children.forEach(g=>{const s=g.userData.s,ins=t<BUT2+.5?ss((t-BUT2)/.5):1-ss((t-USE)/.5);g.position.y=(s<0?.77:.43)-s*.25*(1-ins);g.rotation.y=(1-ins)*14;const fa=t<USE+.15?1:1-ss((t-USE-.15)/.3);g.traverse(o=>{if(o.isMesh){if(!o.userData.cm){o.material=o.material.clone();o.material.transparent=true;o.userData.cm=1}o.material.opacity=fa}})});
 tapes[0].visible=longRun.visible&&t>=USE+.45;{const th=Math.max(.05,ss((t-USE-.45)/1.0))*Math.PI*2;if(Math.abs(th-(tapes[0].userData.th||0))>1e-3){tapes[0].userData.th=th;tapes[0].geometry.dispose();tapes[0].geometry=new THREE.CylinderGeometry(.2,.2,.3,40,1,true,-Math.PI/2,th)}}
 tapes[1].visible=longRun.visible&&t>=USE+.5;tapes[2].visible=shortRun.visible;tapes[2].position.y=.6+shortRun.position.y;tapes[1].position.y=3.6+longRun.position.y;tapes[0].position.y=.6+longRun.position.y;
 holes.f.visible=t<SO+.35;holes.l.visible=t>=SO+.35&&t<SHORT+.25;holes.s.visible=t>=SHORT+.25;
 // hood follows the active exit
 hood.position.y=t<SO+.35?1.2:t<SHORT+.25?6.9:.6;
 const op=t<SO+.35?.08+.05*Math.sin(t*9):t<SHORT+.25?.14+.05*Math.sin(t*11)*(1-growE(t)):.62+.08*Math.sin(t*13);flap.rotation.z=t>=SHORT+.25?(.05+ss((t-33.3)/.5)*(.45+.16*Math.sin(t*9)+.07*Math.sin(t*23))):(t<START?.05:op);
 // plug + cord
 const up=t<12.1?0:t<12.5?ss((t-12.1)/.4):t<17.5?1:t<17.9?1-ss((t-17.5)/.4):0;plug.position.set(.94-.45*up,1.8-.75*up*up,-.85);cordGeo(dx);
 // lint screen: lifts at CLEAN, pad wiped
 screen.visible=false;lintPad.material.opacity=t<38.5?1:1-ss((t-38.5)/.6);lintPad.visible=lintPad.material.opacity>.01;
 // clumps
 let n=0;const put=(p,s)=>{sc.set(s,s*.8,s);m4.compose(p,q,sc);fuzz.setMatrixAt(n++,m4)};
 const gF=growF(t)*fo;const cur=foil.geometry.userData.curve,LL=foil.geometry.userData.L;
 CF.forEach(c=>{if(gF<.02){return}const p=cur.getPointAt(c.u),tg=cur.getTangentAt(c.u);let nx=-tg.y,ny=tg.x;if(ny>0){nx=-nx;ny=-ny}const s=c.u*LL,d=(s-1.0)/.22,cf=1-.45*Math.exp(-d*d);const g=cl(gF*1.4-c.k*.4);if(g<.02)return;
  ps.set(p.x+nx*(.17*cf*.6),p.y+ny*(.17*cf*.6)+.01,-.03-c.z*.09*cf);put(ps,.6*c.s*g*(c.u>.33&&c.u<.5?1.3:1))});
 const gS=growS(t);if(gS>.02&&screws.visible)CSc.forEach(c=>{const g=cl(gS*1.5-c.k*.5);if(g<.02)return;const y=c.top?.66-c.dx*.15:.54+c.dx*.15;ps.set(.56+c.dx,y,-.02-c.dz*.05);put(ps,c.s*g)});
 const gE=growE(t)*lo;if(gE>.02)CE.forEach(c=>{const g=cl(gE*1.4-c.k*.4);if(g<.02)return;if(c.e==0){const a=(282+c.a*70)*D;ps.set(1.03+.38*Math.cos(a)*1.0,.9+.38*Math.sin(a)+longRun.position.y,-.03-c.z*.08)}else{const a=(100+c.a*70)*D;ps.set(1.63+.38*Math.cos(a),6.6+.38*Math.sin(a)+longRun.position.y,-.03-c.z*.08)}put(ps,c.s*g)});
 for(;n<260;)put(ps.set(0,-50,0),.001);fuzz.instanceMatrix.needsUpdate=true;
 // heat glow at the sag (no flames)
 const h=hotF(t)*fo;heat.intensity=h*(2.2+.5*Math.sin(t*7)+.3*Math.sin(t*13.7));heat.position.set(.4+dx*.15,.38,.18);
 glowS.forEach((s,i)=>{s.position.set(.38+dx*.15+(i-1)*.12,.34+.02*Math.sin(t*3+i),-.02);const z=.35+.08*Math.sin(t*4+i*2);s.scale.set(z,z*.7,1);s.material.opacity=h*.38});
 // flowing lint
 flow(t,fo,lo,so)}
function flow(t,fo,lo,so){
 fl.forEach((s,i)=>{const u=s.userData;let a=0;
  if(fo>.02){const cur=foil.geometry.userData.curve,L=foil.geometry.userData.L;const spd=t<START?.35:.5;let d=((t*spd+u.p*L)%L);const clog=t<START||t>BUT+.8;if(clog&&d>.85)d=.85+(d-.85)*.15;const p=cur.getPointAt(cl(d/L));ps.copy(p);ps.z=-.03-u.w*.09;a=fo*(t>=START&&t<BUT?.0:.85)}
  else if(lo>.02){const L=SL.len,spd=1.3*(1-.6*growE(t));let d=((t*spd+u.p*L)%L);SL.at(d,ps);ps.y+=longRun.position.y;ps.z=-.03-u.w*.09;a=lo*.85*cl((L-d)/.3)}
  else{const L=SS.len+1.4,spd=2.6;let d=((t*spd+u.p*L)%L);if(d<SS.len){SS.at(d,ps)}else{const e=d-SS.len;ps.set(2.06+e*.7,.5-e*e*.5,0)}ps.x+=Math.sin(t*5+u.q*9)*.015;ps.y+=Math.cos(t*4+u.w*9)*.02;ps.z=d<SS.len?-.03-u.w*.09:(u.w-.5)*.4;a=so*.9*cl(d/.3)*cl((L-d)/.5)*(d<SS.len-.1?1:ss((t-33.4)/.4))}
  const sz=.07+.06*u.sz;s.scale.set(sz,sz,1);s.position.copy(ps);s.material.opacity=a})}
// plug + cord
const plug=new THREE.Group();S.add(plug);box(plug,M.dk,-.12,0,-.07,.07,-.07,.07);
let cord=null;const cordM=new THREE.MeshStandardMaterial({color:'#1d1f22',roughness:.6});let cdx=null,cup=null;
function cordGeo(dx){const k=dx.toFixed(3)+plug.position.x.toFixed(3)+plug.position.y.toFixed(3);if(k===cdx)return;cdx=k;if(cord){S.remove(cord);cord.geometry.dispose()}
 const a=new THREE.Vector3(-1.1+dx,3.0,.24),b=new THREE.Vector3(plug.position.x-.12,plug.position.y,-.85);const mid=a.clone().lerp(b,.5);mid.y=Math.min(a.y,b.y)-.5;
 const c=new THREE.CatmullRomCurve3([a,new THREE.Vector3(a.x+.15,a.y-.3,-.3),mid,b]);cord=new THREE.Mesh(new THREE.TubeGeometry(c,40,.025,8),cordM);cord.castShadow=true;S.add(cord)}
// gas flex line (dryer back -> valve), rebuilt when the dryer moves
let gasL=null,gdx=null;const gasM=new THREE.MeshStandardMaterial({color:'#e3b51f',roughness:.4,metalness:.4});
function gasGeo(dx){if(gdx===dx)return;gdx=dx;if(gasL){S.remove(gasL);gasL.geometry.dispose()}const a=new THREE.Vector3(-1.3+dx,.35,.24),b=new THREE.Vector3(.56,.3,-.85);const m=a.clone().lerp(b,.5);m.y=.2;m.z=-.95;gasL=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a,m,b]),40,.035,10),gasM);gasL.castShadow=true;S.add(gasL)}
// cameras [t0,t1,{p,l,f},{p,l,f},ease]
const f=(p,l,v=36)=>({p,l,f:v});
const F0=f([-1.6,3.4,10.8],[-.7,1.1,.3]),F0b=f([-1.2,3.0,9.6],[-.5,1.0,.3]);
const C=[
 [0,1.75,F0,F0b,''],
 [1.75,START-.2,f([.55,.95,2.7],[.4,.42,0]),f([.5,.75,2.0],[.4,.4,0]),''],
 [START-.2,RUN-.1,f([.2,2.6,9.6],[.1,1.4,0]),f([.35,2.4,8.6],[.2,1.3,0]),'s'],
 [RUN-.1,BUT,f([1.9,1.7,3.4],[1.3,1.2,0]),f([1.7,1.5,2.9],[1.3,1.2,0]),''],
 [BUT,CATCH+.2,f([-.25,.95,1.7],[-.05,.58,0]),f([-.05,.85,1.35],[0,.56,0]),''],
 [CATCH+.2,UNPL-.15,f([.95,1.2,3.0],[.4,.45,0]),f([.65,.95,2.3],[.4,.42,0]),''],
 [UNPL-.15,GAS-.1,f([-1.2,2.3,8.2],[-.8,1.3,-.4]),f([-1.0,2.2,7.6],[-.7,1.25,-.4]),''],
 [GAS-.1,15.3,f([-.6,1.6,4.0],[-.4,.75,-.85]),f([-.4,1.4,3.5],[-.3,.7,-.85]),''],
 [15.3,SO+.3,f([-.6,2.2,5.6],[-.3,1.3,-.3]),f([-.8,2.6,6.6],[-.3,1.4,-.2]),''],
 [SO+.3,FOILS-.1,f([2.7,2.2,5.4],[1.2,1.9,0]),f([2.7,5.4,5.8],[1.2,4.9,0]),'s'],
 [FOILS-.1,BUT2-.05,f([-.6,1.3,2.6],[-.25,.6,0]),f([-.4,1.1,2.2],[-.2,.6,0]),''],
 [BUT2-.05,USE-.1,f([1.05,.95,1.75],[.55,.6,-.05]),f([.9,.85,1.4],[.55,.6,-.05]),''],
 [USE-.1,DUCT-.1,f([.45,1.05,1.9],[.5,.6,0]),f([.3,1.15,2.5],[.3,.62,0]),''],
 [DUCT-.1,LONG-.2,f([.7,1.4,3.2],[.3,.75,0]),f([.5,1.6,3.9],[.3,.8,0]),''],
 [LONG-.2,SHORT-.1,f([.6,3.9,13.6],[.6,3.7,0]),f([.7,3.9,12.4],[.7,3.6,0]),''],
 [SHORT-.1,FLAP-.2,f([.5,1.4,4.6],[.8,.6,0]),f([.75,1.2,4.0],[.85,.6,0]),''],
 [FLAP-.2,NOW-.1,f([3.5,1.25,2.7],[2.0,.55,0]),f([3.15,1.05,2.3],[2.0,.55,0]),''],
 [NOW-.1,KNOW,f([.6,1.9,6.4],[1.1,.85,0]),f([.8,1.7,5.6],[1.2,.8,0]),''],
 [KNOW,SEND-.1,f([0,2.4,8.2],[0,1.4,0]),f([-.2,2.4,9.6],[0,1.4,0]),'s'],
 [SEND-.1,40.4,f([3.6,3.2,5.2],[1.4,1.0,0]),f([3.2,2.9,4.6],[1.3,.9,0]),''],
 [40.4,DUR+.1,f([1.0,1.9,5.0],[0,.8,0]),F0,'s']];
const CY=[[0,2.2,f([-.35,2.3,2.1],[.25,.45,0]),f([-.15,2.0,1.7],[.3,.42,0]),''],[2.2,START-.2,f([3.5,1.9,3.3],[1.9,1.2,0]),f([3.1,1.65,2.8],[1.9,1.2,0]),'']];
function pose(t){const k=(window.YT&&t<START-.2?CY:C).find(c=>t>=c[0]&&t<c[1])||C[C.length-1],u0=(t-k[0])/(k[1]-k[0]),e=k[4],u=e=='s'?ss(u0):lp(u0,ss(u0),.5),mm=(a,b)=>a.map((v,i)=>lp(v,b[i],u));const p=mm(k[2].p,k[3].p),l=mm(k[2].l,k[3].l);
 let sh=0;for(const[h,a]of[[12.0,.02],[24.9,.012]])if(t>=h&&t<h+.6)sh+=a*Math.exp(-(t-h)*6);p[0]+=Math.sin(t*113)*sh;p[1]+=Math.cos(t*97)*sh;cam.position.set(...p);cam.lookAt(...l);cam.fov=lp(k[2].f,k[3].f,u);cam.updateProjectionMatrix()}
// ---- overlay
const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');document.body.appendChild(cv);
const OR='#ff8a2a',RED='#ff5a4a';function tx(s,x,y,z,c,al='left',it=0,wt=800){g.font=`${it?'italic ':''}${wt} ${z}px Inter,'Liberation Sans',sans-serif`;g.textAlign=al;g.textBaseline='alphabetic';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=14;g.shadowOffsetY=3;g.lineJoin='round';g.lineWidth=z*.09;g.strokeStyle='rgba(8,10,14,.55)';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y);g.shadowBlur=0;g.shadowOffsetY=0}
function plate(x,y,w,h){g.fillStyle='rgba(12,15,20,.8)';g.beginPath();g.roundRect(x,y,w,h,26);g.fill()}
function stat(t,a,b,k,v,y=300,vz=96,col='#fff'){if(t<a||t>b)return;const u=out((t-a)/.22),o=cl((b-t)/.12);g.globalAlpha=Math.min(u,o);g.font=`italic 800 ${vz}px Inter,'Liberation Sans',sans-serif`;const w=Math.min(W-60,Math.max(g.measureText(v).width,g.measureText(k).width*vz/52)+90);plate(W/2-w/2,y-70,w,vz+130);tx(k,W/2,y,52,OR,'center',1);tx(v,W/2,y+vz+20,vz,col,'center',1);g.globalAlpha=1}
function chip(t,a,b,s,y,col=OR,z=46){if(t<a||t>b)return;g.globalAlpha=Math.min(out((t-a)/.25),cl((b-t)/.12));g.font=`italic 800 ${z}px Inter,'Liberation Sans',sans-serif`;const w=g.measureText(s).width+90;g.fillStyle='rgba(14,17,22,.88)';g.strokeStyle=col;g.lineWidth=5;g.beginPath();g.roundRect(W/2-w/2,y-60,w,84,42);g.fill();g.stroke();g.fillStyle=col;g.beginPath();g.arc(W/2-w/2+40,y-18,12,0,7);g.fill();tx(s,W/2+18,y,z,'#fff','center',1);g.globalAlpha=1}
function tag(t,a,b,s,p,dx,dy,col='#fff'){if(t<a||t>b)return;const v=new THREE.Vector3(...p).project(cam),x=(v.x+1)*W/2,y=(1-v.y)*H/2,u=out((t-a)/.28);g.globalAlpha=cl((b-t)/.12);g.strokeStyle='#fff';g.lineWidth=5;g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=8;g.beginPath();g.arc(x,y,12,0,7);g.stroke();g.beginPath();g.moveTo(x+dx*.06,y+dy*.06);g.lineTo(x+dx*u,y+dy*u);g.stroke();g.shadowBlur=0;if(u>.7){g.font=`italic 800 72px Inter,'Liberation Sans',sans-serif`;const tw=g.measureText(s).width;let X=x+dx;const al=dx<0?'right':'left';if(al=='left'&&X+tw>W-130)X=W-130-tw;if(al=='right'&&X-tw<40)X=40+tw;tx(s,X,y+dy+(dy<0?-20:76),72,col,al,1)}g.globalAlpha=1}
let CAP=[];export function setCaps(c){CAP=c}
function over(t){
 if(t>40.45){g.globalAlpha=out((t-40.45)/.3);tx('NOW IT VENTS',W/2,470,120,'#7fe08a','center',1,900);g.globalAlpha=1}
 if(t<START-.2){g.globalAlpha=cl((START-.2-t)/.2);if(window.YT){tx('CHEAP...',W/2,330,110,'#fff','center',1,900);tx('AND THE WORST THING',W/2,455,84,'#fff','center',1,900);tx('TO HIDE IN A WALL',W/2,590,96,OR,'center',1,900)}else{tx("YOUR DRYER'S",W/2,330,96,'#fff','center',1,900);tx('HIDDEN PIPE',W/2,465,124,'#fff','center',1,900);tx('= LINT TRAP',W/2,610,130,OR,'center',1,900)}g.globalAlpha=1}
 if(!window.YT){tag(t,.15,BURN-.5,'DRYER VENT',[.25,.4,0],-40,-330,'#ffffff');chip(t,BURN-.4,START-.25,'LINT BURNS',1180,RED)}else{tag(t,.3,2.1,'FOIL HOSE',[.1,.45,0],60,260);tag(t,2.5,START-.25,'BARELY FLAPS',[2.09,.9,0],-60,-330,'#e9e2d6')}
 tag(t,START+.1,RUN-.2,'FOIL HOSE',[-.25,.6,0],-40,-380);
 tag(t,RUN,BUT-.05,'IN THE WALL',[1.28,1.2,0],-60,-360);
 tag(t,BUT+.3,CATCH+.1,'RIBS CATCH LINT',[-.1,.5,0],40,-420,'#e9e2d6');
 stat(t,CATCH+.3,UNPL-.2,'HOT AIR +','PACKED LINT',300,104,'#ffb27a');
 chip(t,UNPL,GAS-.15,'UNPLUG IT FIRST',330);
 stat(t,GAS,15.3,'GAS DRYER?',"DON'T KINK THE LINE",300,80);
 tag(t,GAS+.3,15.2,'GAS LINE',[.1,.24,-.85],-40,-360,'#ffd34a');
 stat(t,15.35,SO+.5,'SMELL GAS? GET OUT.','CALL THE GAS CO.',300,84);
 chip(t,15.35,SO+.5,'GAS WORK = A PRO',1180);
 tag(t,METAL-.2,FOILS-.15,'SMOOTH METAL DUCT',[1.33,4.2,0],-60,-300);
 tag(t,FOILS,BUT2-.15,'SHORT FOIL HOOKUP',[-.3,.6,0],40,-460);
 chip(t,20.4,BUT2-.15,'KEEP IT IN SIGHT',330);
 tag(t,BUT2+.5,USE-.15,'SCREW TIPS',[.55,.64,-.02],-40,-420);
 tag(t,USE+.6,CLAMP-.1,'FOIL TAPE',[.55,.79,0],40,-330);
 tag(t,CLAMP,DUCT-.15,'OR A CLAMP',[.05,.8,0],-40,-380);
 chip(t,DUCT,LONG-.3,'CLOTH DUCT TAPE? NO.',330,RED);
 stat(t,LONG,SHORT-.2,'EVERY BEND','SLOWS THE AIR',300,104);
 tag(t,SHORT+.2,FLAP-.3,'SHORT + STRAIGHT',[.9,.6,0],-60,-380);
 tag(t,FLAP,NEVER+.5,'FLAP OUTSIDE',[2.09,.35,0],-60,-360);
 chip(t,NEVER-.1,NOW+.9,'NEVER INTO THE ATTIC',330,RED);
 tag(t,OUTS-.4,KNOW-.1,'LINT OUT',[2.3,.35,0],-40,-380,'#e9e2d6');
 stat(t,KNOW,40.35,'SAVE THIS:','METAL. TAPE. SHORT. OUT.',300,66);
 let c=null;for(const x of CAP)if(t>=x[0]-.02&&t<x[1])c=x;if(c)tx(c[2],W/2,1452,86,'#fff','center',0,800)}
export function seek(t){t=((t%DUR)+DUR)%DUR;state(t);gasGeo(dryer.position.x);pose(t);draw();g.globalAlpha=1;g.imageSmoothingQuality="high";g.drawImage(r.domElement,0,0,W,H);const v=g.createRadialGradient(W/2,H*.48,H*.3,W/2,H*.5,H*.72);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=v;g.fillRect(0,0,W,H);over(t)}
window.isBlur=t=>false;window.OPENER={DURATION:DUR,seek,setCaps,jpg:()=>cv.toDataURL('image/jpeg',.93),ready:true};
