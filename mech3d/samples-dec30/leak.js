import './lf.js';
import {r,S,cam,THREE,W,H,D,M,box,cbox,add,std,cv,rnd,key,puffs} from './base.js';
import {cl,ss,lp,out,tx,stat,chip,tag,shoot,run,g} from './over.js';
const DUR=19.0,B=new THREE.Group();S.add(B);const ZF=.6;
key.position.set(6,13,14);key.target.position.set(-1,0,0);Object.assign(key.shadow.camera,{left:-11,right:11,top:12,bottom:-11});key.shadow.camera.updateProjectionMatrix();
const lamp=new THREE.PointLight('#ffdcae',26,14);lamp.position.set(-1.6,-3.6,2.6);S.add(lamp);
const white=std({color:'#e9e4d8',roughness:.92}),wallL=std({color:'#7d8c86',roughness:.9}),wallB=std({color:'#8a7f9a',roughness:.9}),tubM=std({color:'#f6f6f2',roughness:.18}),cloth=std({color:'#c9d3dc',roughness:1}),blank=std({color:'#38567a',roughness:1});
// ceiling drywall, joists along x, subfloor
cbox(B,white,-6,5.2,0,.06,-2.6,ZF);
for(const z of[-2.3,-.75])box(B,M.pine,-6,5.2,.06,.9,z-.065,z+.065);
cbox(B,M.pine,-6,2.12,.9,1.0,-2.6,ZF);cbox(B,M.pine,2.27,5.2,.9,1.0,-2.6,ZF);
cbox(B,M.oak,-6,1.7,1.0,1.05,-2.6,ZF);cbox(B,M.tile,2.27,5.2,1.0,1.04,-2.6,ZF);
// living room below
box(B,wallL,-6,5.2,-8,0,-2.7,-2.6);box(B,white,-6,5.2,-.32,0,-2.6,-2.5);box(B,M.oak,-6,5.2,-8.1,-8,-2.7,ZF+1);box(B,white,-6,5.2,-8,-7.5,-2.6,-2.54);
{const f=new THREE.Group();B.add(f);box(f,M.oak,-3.0,-.9,-4.4,-2.6,-2.6,-2.5);box(f,std({color:'#d9cfb8',roughness:.9}),-2.85,-1.05,-4.25,-2.75,-2.5,-2.48);box(f,std({color:'#5f7d8c',roughness:.9}),-2.6,-1.3,-4.0,-3.4,-2.48,-2.46)}
{const b=std({color:'#d2762f',roughness:.5});const u=add(B,new THREE.CylinderGeometry(.55,.42,.95,32,1,true),b,-4,-7.5,-.4);u.material.side=THREE.DoubleSide;add(B,new THREE.CylinderGeometry(.5,.5,.02,32),std({color:'#5f96b8',roughness:.05}),-4,-7.3,-.4)}
// bedroom above
box(B,wallB,-6,1.72,1.05,6.2,-2.7,-2.6);box(B,white,-6,1.72,1.05,1.45,-2.6,-2.55);
box(B,M.oak,-5.6,-5.4,1.05,3.6,-2.4,.1);box(B,M.oak,-5.4,-1.6,1.45,1.75,-2.35,.05);for(const x of[-5.3,-1.8])box(B,M.oak,x,x+.16,1.05,1.45,-.1,.05);
box(B,cloth,-5.38,-1.65,1.75,2.3,-2.3,0);box(B,blank,-4.1,-1.6,1.95,2.38,-2.34,.05);{const p=add(B,new THREE.SphereGeometry(.5,24,16),white,-4.85,2.45,-1.1);p.scale.set(.8,.36,1.7)}
// partition + tub
cbox(B,white,1.68,1.74,1.05,6.4,-2.6,ZF);cbox(B,M.pine,1.74,2.04,1.0,1.12,-2.6,ZF);for(const z of[-2.3,-.9])box(B,M.pine,1.74,2.04,1.12,6.4,z-.06,z+.06);cbox(B,white,2.04,2.1,1.05,6.4,-2.6,ZF);
const tileW=M.tile.clone();tileW.map=M.tile.map.clone();tileW.map.repeat.set(1.5,2.6);tileW.map.needsUpdate=true;
cbox(B,tileW,2.1,2.14,2.5,6.4,-2.6,ZF);box(B,tileW,2.1,5.2,1.04,6.4,-2.7,-2.6);
cbox(B,tubM,2.2,2.4,1.15,2.46,-2.55,ZF);cbox(B,tubM,4.8,5.0,1.15,2.46,-2.55,ZF);cbox(B,tubM,2.4,4.8,1.15,1.3,-2.55,ZF);box(B,tubM,2.4,4.8,1.3,2.46,-2.55,-2.35);
for(const[a,b,z0,z1]of[[2.19,2.5,-2.58,ZF],[4.72,5.02,-2.58,ZF],[2.5,4.72,-2.58,-2.3]])box(B,tubM,a,b,2.42,2.5,z0,z1);
for(const x of[2.5,4.6])box(B,M.iron,x,x+.12,1.04,1.15,-.2,.2);
// caulk bead with a missing stretch
const ca=std({color:'#fbfbf8',roughness:.35}),bead=(z0,z1)=>{const o=add(B,new THREE.CylinderGeometry(.05,.05,z1-z0,14),ca,2.165,2.51,(z0+z1)/2);o.rotation.x=Math.PI/2;for(const z of[z0,z1])add(B,new THREE.SphereGeometry(.05,12,8),ca,2.165,2.51,z)};bead(-2.55,-1.0);
{box(B,std({color:'#0d0b09',roughness:1}),2.142,2.188,2.40,2.47,-.98,ZF-.01).castShadow=false}
// shower head
{const a=add(B,new THREE.CylinderGeometry(.05,.05,.9,12),M.ss,3.4,5.95,-2.2);a.rotation.x=Math.PI/2-.35;const h=add(B,new THREE.CylinderGeometry(.09,.3,.2,28),M.ss,3.4,5.68,-1.72);h.rotation.x=-.5}
// pipe: slopes down to the left
const py=x=>.29+(x+4)*.045,R=.12,Z=.05;const pvc=std({color:'#f1f0ea',roughness:.35});
function cyl(x0,x1,rad,m,dy=0){const L=Math.hypot(x1-x0,py(x1)-py(x0));const o=add(B,new THREE.CylinderGeometry(rad,rad,L,32),m,(x0+x1)/2,(py(x0)+py(x1))/2+dy,Z);o.rotation.z=Math.atan2(py(x1)-py(x0),x1-x0)-Math.PI/2;return o}
cyl(-6,3.55,R,pvc);for(const x of[-4,.4])cyl(x-.13,x+.13,.15,pvc);
{const mk=(cx,cy,RR,a0,len)=>{const o=add(B,new THREE.TorusGeometry(RR,R,20,32,len*D),pvc,cx,cy,Z);o.rotation.z=a0*D};mk(3.73,.42,.2,-0,0.01);const o=add(B,new THREE.CylinderGeometry(R,R,.75,28),pvc,4.0,.8,Z);mk(3.8,.45,.2,180,180);add(B,new THREE.SphereGeometry(.145,20,14),pvc,3.6,py(3.6),Z);add(B,new THREE.CylinderGeometry(.145,.145,.24,28),pvc,3.6,.5,Z);cyl(3.38,3.6,.145,pvc);add(B,new THREE.CylinderGeometry(.16,.16,.03,24),M.ss,4.0,1.315,Z)}
// wet track under the pipe + glow path
const wet=std({color:'#3f93c4',roughness:.04,emissive:'#0d4a70',emissiveIntensity:.5});const LX=2.17;
cyl(-4.0,LX,.035,wet,-R+.005);
const hot=new THREE.MeshBasicMaterial({color:'#37c6ff'});
const PATH=[[LX,2.5],[LX,py(LX)+R],[LX,py(LX)-R],[-4,py(-4)-.16],[-4,-.02]];const GL=[];let PL=[0];for(let i=1;i<PATH.length;i++){const[a,b]=[PATH[i-1],PATH[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);PL.push(PL[i-1]+L);const o=add(B,new THREE.CylinderGeometry(.06,.06,1,12),hot,0,0,Z+.13);o.castShadow=false;o.rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0])-Math.PI/2;GL.push(o)}const TL=PL[PL.length-1];
const head=add(B,new THREE.SphereGeometry(.12,16,12),hot,0,0,Z+.13);head.castShadow=false;
const at=(s,o)=>{s=cl(s,0,TL);let i=1;while(i<PL.length-1&&PL[i]<s)i++;const u=(s-PL[i-1])/(PL[i]-PL[i-1]);o.x=lp(PATH[i-1][0],PATH[i][0],u);o.y=lp(PATH[i-1][1],PATH[i][1],u);o.z=Z;return o};
// stain
const stT=cv(1024,1024,(g,w,h)=>{g.filter='blur(11px)';for(const[R,a]of[[430,.5],[330,.45],[235,.5]]){g.beginPath();for(let i=0;i<=90;i++){const q=i/90*Math.PI*2,rr=R*(1+.07*Math.sin(q*3+R)+.045*Math.sin(q*7+R*2)+.02*Math.sin(q*13));g.lineTo(w/2+rr*Math.cos(q),h/2+rr*Math.sin(q)*.82)}g.closePath();const q=g.createRadialGradient(w/2,h/2,R*.3,w/2,h/2,R);q.addColorStop(0,`rgba(150,104,48,${a*.45})`);q.addColorStop(1,`rgba(122,74,24,${a*.75})`);g.fillStyle=q;g.fill();g.strokeStyle=`rgba(96,56,18,${a*.75})`;g.lineWidth=20;g.stroke()}});stT.colorSpace=THREE.SRGBColorSpace;
{const o=add(B,new THREE.PlaneGeometry(2.7,2.3),new THREE.MeshStandardMaterial({map:stT,transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2}),-4,-.006,-.55);o.rotation.x=Math.PI/2;o.castShadow=false;box(B,std({color:'#6e4a22',roughness:.7}),-4.75,-3.25,.004,.056,ZF+.004,ZF+.012).castShadow=false}
// drops
const N=330,dm=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshPhysicalMaterial({color:'#a9d3e8',roughness:.03,transparent:true,opacity:.72,clearcoat:1,emissive:'#0f3a55',emissiveIntensity:.3}),N);dm.frustumCulled=false;S.add(dm);const sd=[...Array(N)].map(()=>({p:rnd(),q:rnd(),w:rnd()}));
const m4=new THREE.Matrix4(),Q=new THREE.Quaternion(),sc=new THREE.Vector3(),ps=new THREE.Vector3();
const steam=puffs(16,'#ffffff');
const fr=x=>x-Math.floor(x);
function state(t){const sh=t>9.6||t<0;
 sd.forEach((d,i)=>{let s=.0001;ps.set(0,-60,0);
  if(i<5){const T=1.15,c=fr(t/T+i/5+.18);const hang=.35;s=.034;if(c<hang){ps.set(-4+(i-2)*.02,-.03-.03*c/hang,-.35);s=.02+.018*c/hang}else{const u=(c-hang)*T;ps.set(-4+(i-2)*.02,-.06-16*u*u,-.35);if(ps.y<-7.25)s=.0001}}
  else if(i<65){const u=fr(t*.09+d.p);at(PL[2]+u*(PL[3]-PL[2]),ps);ps.y-=.02;ps.z=Z+(d.q-.5)*.03;s=.016+.016*d.w}
  else if(i<72){const u=fr(t*1.5+d.p);ps.set(-4+(d.q-.5)*.08,lp(py(-4)-.17,.07,u*u),Z);s=.022}
  else if(i<100){const u=fr(t*.8+d.p);ps.set(LX,lp(2.48,py(LX)+R,u),Z+(d.q-.3)*.7);if(ps.y<1.1)ps.z=Z+(d.q-.5)*.12;s=.02+.01*d.w}
  else if(sh&&i<280){const u=fr(t*1.9+d.p);const sx=(d.q-.5)*2,sz=d.w;ps.set(3.4+sx*(.22+1.0*u),lp(5.6,1.36,u),-1.7+sz*1.7*u);s=.014}
  else if(sh){const u=fr(t*.55+d.p);ps.set(2.16,lp(5.4,2.55,u),-1+d.q*1.55);s=.015}
  sc.set(s,s*(i<5||(i>=100&&i<280)?2.4:i<65?.8:1.5),s);m4.compose(ps,Q,sc);dm.setMatrixAt(i,m4)});dm.instanceMatrix.needsUpdate=true;
 steam.forEach(s=>{const u=s.userData,k=fr(t*.18+u.p);s.position.set(2.8+u.q*1.8,2.6+k*3,-1.2+u.w);const z=.7+k*1.3;s.scale.set(z,z,1);s.material.opacity=sh?.10*Math.sin(Math.PI*k):0});
 const L=TL*ss((t-15.7)/1.5);GL.forEach((o,i)=>{const a=PL[i],b=Math.min(L,PL[i+1]);o.visible=t>15.7&&b>a+.01;if(!o.visible)return;const p=at(a+1e-4,new THREE.Vector3()),q=at(b-1e-4,new THREE.Vector3());o.scale.y=b-a;o.position.set((p.x+q.x)/2,(p.y+q.y)/2,Z+.17)});head.visible=t>15.7&&t<17.3;at(L,head.position);head.position.z=Z+.17;
 shoot(C,t)}
const C=[
 [0,2.5,[[-2.7,-5.2,5.2],[-3.9,-.1,-.5]],[[-2.9,-4.8,4.3],[-3.95,.1,-.5]],''],
 [2.5,5.1,[[-3.1,-3.0,8.5],[-3.9,-.4,-.4]],[[-3.0,1.9,12.2],[-3.6,1.0,-.4]],'s'],
 [5.1,7.7,[[-3.0,.75,3.6],[-3.9,.35,0]],[[-3.3,.6,2.8],[-3.95,.28,0]],''],
 [7.7,10.5,[[-3.2,.95,4.3],[-3.0,.42,0]],[[2.5,1.35,4.9],[1.8,.75,0]],'s'],
 [10.5,13.1,[[4.1,3.9,11.6],[3.2,3.5,-.6]],[[3.8,3.7,10.6],[3.0,3.45,-.6]],''],
 [13.1,15.6,[[4.0,4.2,3.6],[2.35,2.5,0]],[[3.5,3.8,2.5],[2.2,2.45,.05]],''],
 [15.6,19.1,[[.6,-.2,15],[-.4,.7,0]],[[-1.0,-4.4,23.5],[-1.15,-.9,0]],'s']];
function over(t){
 if(t<2.45){const a=t<2.3?1:cl((2.45-t)/.15);g.globalAlpha=a;tx('THIS CEILING LEAKS.',W/2,330,92,'#fff','center',1,900);if(t>.9){g.globalAlpha=a*out((t-.9)/.2);tx("THE LEAK ISN'T",W/2,450,98,'#ff8a2a','center',1,900);tx('ABOVE IT.',W/2,565,98,'#ff8a2a','center',1,900)}g.globalAlpha=1}
 chip(t,5.2,7.6,'CLUE 1: THE PIPE IS WET',330);tag(t,5.9,7.5,'NO CRACK',[-3.5,py(-3.5)+.08,.15],60,-330);
 chip(t,7.8,10.4,'CLUE 2: FOLLOW IT UPHILL',330);
 chip(t,10.6,13.0,'CLUE 3: ONLY WHEN IT RUNS',250);
 tag(t,13.7,15.5,'NO CAULK',[2.17,2.5,.3],180,-420);
 stat(t,17.0,19.2,'THE LEAK WAS','6 FEET AWAY',1130,120);}
run(DUR,state,over);
