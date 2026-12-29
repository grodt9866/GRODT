import {r,S,cam,THREE,W,H,D,M,add,ext,box,cyl,steel,cv,wear,draw} from './base.js';
const DUR=54.6,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lp=(a,b,u)=>a+(b-a)*u,out=x=>1-Math.pow(1-cl(x),3);
// voice line starts (lines.json)
const L=[0,1.951,6.438,10.814,14.023,17.997,20.91,26.714,31.898,38.787,43.591,49.685,52.462];
// ---------------- materials
M.chrome=steel('#d5dade',.2);M.chrome2=steel('#aab1b7',.32);M.gear=steel('#9aa3ab',.38);M.brass=steel('#d4a24a',.34);
M.rub=new THREE.MeshPhysicalMaterial({color:'#d24b0c',roughness:.6,clearcoat:.2,roughnessMap:wear,bumpMap:wear,bumpScale:.5});
M.pipe=new THREE.MeshStandardMaterial({color:'#2c3a46',roughness:.55,metalness:.4,bumpMap:wear,bumpScale:.6});
M.block=new THREE.MeshStandardMaterial({color:'#3b4249',roughness:.75,metalness:.35,bumpMap:wear,bumpScale:1.2});
M.glove=new THREE.MeshStandardMaterial({color:'#b8874f',roughness:.85,bumpMap:wear,bumpScale:1.2});M.sleeve=new THREE.MeshStandardMaterial({color:'#2f4560',roughness:.9,bumpMap:wear,bumpScale:1.4});
M.paint=new THREE.MeshStandardMaterial({color:'#f5c518',roughness:.5});M.dark=steel('#2b3036',.7);
// ---------------- static world: cast block face, boss, washer, bolt, pipes
const ZP=-.95;
{const b=box(S,M.block,-6,9,-5,9,ZP-1.2,ZP-.25);const boss=cyl(S,M.block,.62,.25,0,0,ZP-.125,48);
 for(const[x,y]of[[-2.2,-1.6],[2.6,-2.3],[-2.4,4.6]]){cyl(S,M.dark,.3,.1,x,y,ZP-.2,6)}}
export const boltG=new THREE.Group();S.add(boltG);
{cyl(boltG,M.gear,.36,.04,0,0,ZP+.02,40);box(boltG,M.paint,-.045,.045,.24,.355,ZP+.04,ZP+.05);}
export const hex=new THREE.Group();boltG.add(hex);{const h=cyl(hex,M.chrome2,.22,.3,0,0,ZP+.19,6);}
// pipes: run out of the block toward the viewer, they fence the handle in
const PA=[112,38];for(const a of PA){const x=3.1*Math.cos(a*D),y=3.1*Math.sin(a*D);cyl(S,M.pipe,.34,2.2,x,y,ZP+.85,40);const f=cyl(S,M.dark,.44,.12,x,y,ZP+.06,6)}
// ---------------- the ratchet. RG rotates about the drive axis (z). Local: handle along +x, z toward the viewer (lever side)
export const RG=new THREE.Group();S.add(RG);
const RH=.62,GR=.40,GRt=.37;
function outer(){const s=new THREE.Shape();const a=Math.asin(.34/RH);s.absarc(0,0,RH,a,2*Math.PI-a,false);s.lineTo(1.15,-.22);s.lineTo(1.15,.22);s.closePath();return s}
function cavity(){const p=new THREE.Path();const a=Math.asin(.25/.43);p.absarc(0,0,.43,a,2*Math.PI-a,false);p.lineTo(.75,-.25);p.lineTo(.75,.25);p.closePath();return p}
{// back plate, wall with cavity, painted cut edge
 add(RG,ext(outer(),.05,.012),M.chrome,0,0,-.21);
 const w=outer();w.holes.push(cavity());add(RG,ext(w,.32,.015),M.chrome,0,0,-.16);
 const pg=new THREE.ShapeGeometry((()=>{const q=outer();q.holes.push(cavity());return q})(),48);const pm=add(RG,pg,M.cut,0,0,.1605);pm.castShadow=false;
 // handle bar + grip
 const bar=add(RG,new THREE.CylinderGeometry(.15,.17,1.8,32),M.chrome,2.0,0,0);bar.rotation.z=Math.PI/2;bar.scale.set(1,1,.72);
 const nk=add(RG,new THREE.CylinderGeometry(.17,.2,.3,32),M.chrome,1.08,0,0);nk.rotation.z=Math.PI/2;nk.scale.set(1,1,.8);
 const gp=add(RG,new THREE.CylinderGeometry(.245,.235,2.25,40),M.rub,4.0,0,0);gp.rotation.z=Math.PI/2;
 for(let i=0;i<7;i++){const q=add(RG,new THREE.TorusGeometry(.245,.018,8,40),M.dark,3.15+i*.27,0,0);q.rotation.y=Math.PI/2}
 const cap=add(RG,new THREE.SphereGeometry(.245,32,16,0,Math.PI*2,0,Math.PI/2),M.chrome,5.12,0,0);cap.rotation.z=-Math.PI/2;cap.scale.y=.5;
 const fe=add(RG,new THREE.CylinderGeometry(.2,.245,.1,40),M.chrome,2.9,0,0);fe.rotation.z=Math.PI/2;}
// cover plate (pops off) with two screws
export const cover=new THREE.Group();RG.add(cover);{add(cover,ext(outer(),.05,.012),M.chrome,0,0,.16);for(const x of[.66,.95]){const s=cyl(cover,M.chrome2,.045,.03,x,x>.9?0:.18,.225,20);}
 const e=cyl(cover,M.chrome2,.27,.012,0,0,.214,60);}
// gear (72 teeth, roots at multiples of 5 deg) + square drive + socket below
export const gear=new THREE.Group();RG.add(gear);
{const s=new THREE.Shape();for(let k=0;k<72;k++){const a0=k*5*D,a1=(k*5+2.5)*D;const p0=[GRt*Math.cos(a0),GRt*Math.sin(a0)],p1=[GR*Math.cos(a1),GR*Math.sin(a1)];if(k==0)s.moveTo(...p0);else s.lineTo(...p0);s.lineTo(...p1)}s.closePath();
 const hole=new THREE.Path();hole.absarc(0,0,.12,0,Math.PI*2,true);s.holes.push(hole);add(gear,ext(s,.26,.006,4),M.gear,0,0,-.13);
 cyl(gear,M.chrome2,.12,.24,0,0,.0,32);box(gear,M.chrome2,-.085,.085,-.085,.085,.12,.135);// hub + square drive top
 box(gear,M.paint,.15,.3,-.018,.018,.13,.132);// paint mark on gear face (shows it turning)
}
export const sock=new THREE.Group();RG.add(sock);// socket turns with the gear (parented to world rotation B below)
{cyl(sock,M.chrome,.3,.6,0,0,-.52,48);cyl(sock,M.chrome2,.31,.06,0,0,-.4,48);cyl(sock,M.chrome2,.31,.06,0,0,-.66,48);box(sock,M.paint,.27,.315,-.035,.035,-.62,-.44)}
// pawl rocker (brass), pivot P
const P=[.56,0],PHE=8*D,RC=25*D;
const rot=(v,a)=>[v[0]*Math.cos(a)-v[1]*Math.sin(a),v[0]*Math.sin(a)+v[1]*Math.cos(a)];
const Tp=(()=>{const R=[GRt*Math.cos(RC)-P[0],GRt*Math.sin(RC)-P[1]];return rot(R,-PHE)})();// tip of +y end, rel P, rocker at 0
const R0=Math.hypot(Tp[0]+P[0],Tp[1]+P[1]);
export const pawl=new THREE.Group();pawl.position.set(P[0],P[1],0);RG.add(pawl);
{const T=Tp,u=[Math.cos(RC),Math.sin(RC)],v=[-Math.sin(RC),Math.cos(RC)];const b1=[T[0]+.04*u[0]+.017*v[0],T[1]+.04*u[1]+.017*v[1]],b2=[T[0]+.04*u[0]-.017*v[0],T[1]+.04*u[1]-.017*v[1]];
 const m=p=>[p[0],-p[1]];const pts=[[.04,-.19],[.04,.19],[-.09,.19],b1,T,b2,[-.12,.06],[-.12,-.06],m(b2),m(T),m(b1),[-.09,-.19]];
 const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));s.closePath();const h=new THREE.Path();h.absarc(0,0,.035,0,Math.PI*2,true);s.holes.push(h);add(pawl,ext(s,.22,.008,8),M.brass,0,0,-.11)}
cyl(RG,M.chrome2,.034,.3,P[0],P[1],0,20);// pivot pin
// lever: slim flag on the pin above the rocker
export const lever=new THREE.Group();lever.position.set(P[0],P[1],.245);RG.add(lever);{box(lever,M.dark,-.02,.2,-.022,.022,-.015,.015);cyl(lever,M.dark,.045,.04,0,0,0,24);box(lever,M.dark,.17,.24,-.04,.04,-.02,.02)}
// spring plunger in a bore behind the rocker
export const plg=new THREE.Group();RG.add(plg);{const c=cyl(plg,M.chrome,.03,.07,.035,0,0,16);c.rotation.set(0,Math.PI/2,0);const d=add(plg,new THREE.SphereGeometry(.03,16,10),M.chrome,0,0,0);}
class Hx extends THREE.Curve{constructor(L){super();this.L=L}getPoint(t){const a=t*Math.PI*2*6;return new THREE.Vector3(t*this.L,.026*Math.cos(a),.026*Math.sin(a))}}
const spr=add(RG,new THREE.BufferGeometry(),M.spring);let lastL=0;const BORE=.745;
// ---------------- plain wrench (open end), sits on the bolt hex
export const WR=new THREE.Group();S.add(WR);{const pts=[[-.62,.195],[-.5,.4],[0,.44],[.35,.3],[.55,.13],[3.2,.12],[3.32,0],[3.2,-.12],[.55,-.13],[.35,-.3],[0,-.44],[-.5,-.4],[-.62,-.195],[.11,-.197],[.225,0],[.11,.197]];const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));s.closePath();add(WR,ext(s,.14,.02,4),M.chrome,0,0,-.07)}
WR.visible=false;
// ---------------- hand (gloved), on the grip
export const hand=new THREE.Group();RG.add(hand);{const GRr=.245+.01,fr=.06;
 for(let i=0;i<4;i++){const x=-.24+i*.16,len=[.95,1.02,1.0,.88][i]*Math.PI;const tor=add(hand,new THREE.TorusGeometry(GRr+fr,fr,10,28,len),M.glove,x,0,0);tor.rotation.set(0,Math.PI/2,0);
  const tp=add(hand,new THREE.SphereGeometry(fr*1.02,14,10),M.glove,x,(GRr+fr)*Math.sin(len),(GRr+fr)*Math.cos(len))}
 const palm=add(hand,new THREE.CapsuleGeometry(.13,.5,6,14),M.glove,0,.08,-.38);palm.rotation.set(0,0,Math.PI/2);palm.scale.set(1,1,1.3);
 const th=add(hand,new THREE.CapsuleGeometry(.06,.28,6,12),M.glove,.36,.27,.17);th.rotation.set(.5,0,Math.PI/2-.25);
 const cf=add(hand,new THREE.CylinderGeometry(.21,.23,.36,24),M.glove,.03,.22,-.6);cf.rotation.x=-.9;
 const sl=add(hand,new THREE.CylinderGeometry(.26,.3,6,24),M.sleeve,.03,2.1,-2.95);sl.rotation.x=-.9}
hand.position.set(3.95,0,0);hand.rotation.x=Math.PI*.62;
// ---------------- motion
const seg=(t,K)=>{for(let i=K.length-1;i>=0;i--)if(t>=K[i][0])return K[i][1](t);return K[0][1](t)};
const mv=(t0,t1,a,b)=>[t0,t=>lp(a,b,ss((t-t0)/(t1-t0)))];
// handle angle (world deg). tighten = clockwise = decreasing
const AK=[[0,t=>lp(90,52,out(t/.75))],mv(.85,1.85,52,100),mv(2.15,3.6,100,52),mv(4.25,5.95,52,100),[6,()=>100],
 mv(14.55,14.95,100,95),mv(15.15,15.6,95,100),mv(16.0,16.4,100,95),mv(16.6,17.05,95,100),[17.1,()=>100],
 mv(27.1,31.0,100,70),mv(32.1,37.9,70,100),
 mv(41.0,41.85,100,80),mv(41.95,43.3,80,100),
 mv(43.85,45.9,100,52),mv(46.25,47.8,52,100),mv(48.0,49.35,100,54),mv(49.75,52.5,54,100),
 [53.85,t=>lp(100,90-(t-54.6)*50,ss(cl((t-53.85)/.75)))]];
const Af=t=>seg(t,AK);
// mode: +1 tighten, -1 loosen
const MK=[[0,()=>1],[13.32,t=>lp(1,-1,ss((t-13.32)/.3))],[13.95,t=>lp(-1,1,ss((t-13.95)/.3))],[40.2,t=>lp(1,-1,ss((t-40.2)/.6))],[43.45,()=>1]];
const Mf=t=>seg(t,MK);
// plain wrench: angle, lift
const WK=[[0,()=>104],mv(6.55,7.55,104,44.3),[7.55,t=>44.3+.8*Math.exp(-(t-7.55)*12)*Math.sin((t-7.55)*50)],mv(8.5,9.0,44.3,104),[9.0,()=>104],mv(9.55,10.6,104,74)];
const Wf=t=>seg(t,WK),WZf=t=>t<8.15?0:t<8.5?.5*ss((t-8.15)/.35):t<9.0?.5:t<9.3?.5*(1-ss((t-9.0)/.3)):0;
const wrOn=t=>t>=6.3&&t<10.65;
// bolt angle B by integration (deterministic from 0)
const BT=[];let bClicks=[];{let B=0,pa=Af(0),pw=Wf(0),rel=0;const dt=1/600;let pk=null;
 for(let i=0;i<=DUR/dt+1;i++){const t=i*dt,a=Af(t),w=Wf(t),m=Mf(t),da=a-pa,dw=w-pw;
  if(wrOn(t)){if(WZf(t)<.02)B+=dw}else if(Math.abs(m)>.99){if((m>0&&da<0)||(m<0&&da>0))B+=da}
  pa=a;pw=w;if(i%10==0)BT.push(B);
  // click detection: engaged tip angle in gear frame
  const th=((a+(m>0?RC/D:-RC/D)-B)%5+5)%5;if(pk!==null&&!wrOn(t)&&Math.abs(m)>.99){if((pk<2.5&&th>=2.5&&da>0&&m>0)||(pk>2.5&&th<=2.5&&da<0&&m<0)||(pk>2.5&&th<=2.5&&da<0&&m>0)||(pk<2.5&&th>=2.5&&da>0&&m<0)){/* passing a tip */}}
  pk=th}}
const Bf=t=>{const k=t*60,i=Math.floor(k),u=k-i;return lp(BT[Math.min(i,BT.length-1)],BT[Math.min(i+1,BT.length-1)],u)};
const HEX0=(()=>{const w=104,b=Bf(6.3);return((w-b)%60+60)%60})();
// tip radius on the gear profile at gear-frame angle th (deg)
const prof=th=>{const u=((th%5)+5)%5/5;return GRt+(GR-GRt)*(1-Math.abs(2*u-1))};
function state(t){const A=Af(t),B=Bf(t),m=Mf(t);RG.rotation.z=A*D;boltG.rotation.z=B*D;
 // hex mesh: cylinder rotated; spin it about world z via a wrapper
 hexW.rotation.z=(HEX0+30)*D;
 gear.rotation.z=(B-A)*D;sock.rotation.z=(B-A)*D;
 // rocker angle
 let phi;if(Math.abs(m)>.99){const s=m>0?1:-1;const th=A+s*RC/D-B;const rr=Math.max(GRt,prof(th));phi=s*PHE*(1-(rr-GRt)/(R0-GRt))}else phi=m*PHE;
 pawl.rotation.z=phi;
 // plunger: rides the rocker back face at y=ys
 const ys=.1*m,bx=P[0]+.04*Math.cos(phi)-ys*Math.sin(phi)*0-(ys)*Math.tan(phi)*0;const fx=P[0]+(.04)/Math.cos(phi)-(ys)*Math.tan(phi)+.03;
 plg.position.set(fx,ys,0);const Ls=BORE-(fx+.07);if(Math.abs(Ls-lastL)>.001){lastL=Ls;spr.geometry.dispose();spr.geometry=new THREE.TubeGeometry(new Hx(Ls),160,.008,6)}spr.position.set(fx+.07,ys,0);
 lever.rotation.z=-m*22*D;
 // cover
 const cv0=t<19.35?0:t<20.05?ss((t-19.35)/.7):t<52.55?1:t<53.35?1-ss((t-52.55)/.8):0;cover.position.set(0,cv0*1.6,cv0*.9);cover.rotation.x=-cv0*.7;cover.visible=cv0<.98;
 // plain wrench shot
 const on=wrOn(t);WR.visible=on;RG.visible=!on;if(on){WR.rotation.z=Wf(t)*D;WR.position.set(0,0,ZP+.19+WZf(t))}
 return{A,B,m,phi}}
const hexW=new THREE.Group();boltG.remove(hex);hexW.add(hex);boltG.add(hexW);
// clicks: sample the rocker drop moments
const CLK=[];{let prev=null;for(let t=0;t<DUR;t+=1/300){const A=Af(t),B=Bf(t),m=Mf(t);if(Math.abs(m)<.99||wrOn(t)){prev=null;continue}const s=m>0?1:-1,th=((A+s*RC/D-B)%5+5)%5;if(prev!==null&&Math.abs(th-prev)<2&&((prev<2.5)!=(th<2.5)))CLK.push(+t.toFixed(3));prev=th}}
window.CLK=CLK;const PK=[];for(const h of CLK)if(!PK.length||h-PK[PK.length-1]>.42)PK.push(h);
// ---------------- cameras: [t0,t1,from,to,ease,mode] mode 'w' world, 'l' rides the ratchet head (local), up stays world-up at AREF
const f=(p,l,v=32)=>({p,l,f:v});
const C=[
 [0,L[1]-.05,f([2.0,-1.1,8.6],[0.9,1.25,-.2],36),f([1.85,-1.05,8.0],[0.9,1.25,-.2],36),'','w'],
 [L[1]-.05,4.05,f([1.9,-2.3,1.1],[0,.1,-.55]),f([1.7,-2.05,1.0],[0,.1,-.55]),'','w'],
 [4.05,L[2]-.1,f([-.6,.9,3.0],[.15,.75,0]),f([-.45,.8,2.55],[.15,.7,0]),'','w'],
 [L[2]-.1,8.5,f([3.2,-.2,9.2],[1.0,1.45,-.6],34),f([2.9,0,8.4],[1.0,1.45,-.6],34),'','w'],
 [8.5,L[3]-.1,f([1.9,-1.6,3.5],[.2,.4,-.6]),f([1.6,-1.3,3.0],[.2,.4,-.6]),'','w'],
 [L[3]-.1,L[4]-.05,f([1.25,-1.7,3.4],[.95,0,0]),f([1.0,-1.35,2.8],[.8,0,.05]),'','l'],
 [L[4]-.05,L[5]-.1,f([-.1,1.35,5.6],[-.15,1.3,0]),f([-.1,1.25,5.0],[-.15,1.2,0]),'','w'],
 [L[5]-.1,L[6]-.05,f([.9,-1.6,3.4],[.1,.2,0]),f([.6,-1.0,2.9],[.05,.25,0]),'','w'],
 [L[6]-.05,22.95,f([0,0,2.4],[0,0,0]),f([0,0,2.0],[0,0,0]),'','w'],
 [22.95,24.75,f([.62,.32,1.45],[.42,.1,0]),f([.58,.28,1.25],[.42,.1,0]),'','l'],
 [24.75,L[7]-.05,f([.95,.35,1.15],[.66,.08,0]),f([.9,.3,1.0],[.66,.08,0]),'','l'],
 [L[7]-.05,29.4,f([.4,.5,2.5],[.1,.15,0]),f([.35,.4,2.2],[.1,.15,0]),'','w'],
 [29.4,L[8]-.05,f([1.6,-1.9,2.4],[0,0,-.5]),f([1.4,-1.6,2.1],[0,0,-.5]),'','w'],
 [L[8]-.05,35.4,f([.5,.42,.95],[.34,.15,0]),f([.48,.38,.8],[.34,.15,0]),'','l'],
 [35.4,L[9]-.05,f([.55,.15,1.9],[.3,.02,0]),f([.6,.1,2.3],[.3,.02,0]),'','l'],
 [L[9]-.05,L[10]-.15,f([.95,-.7,1.6],[.42,0,0]),f([.85,-.55,1.4],[.42,0,0]),'','l'],
 [L[10]-.15,46.4,f([3.4,-1.2,9.8],[1.1,.5,0],34),f([3.1,-1.0,9.0],[1.1,.55,0],34),'','w'],
 [46.4,L[11]-.1,f([3.7,1.3,5.0],[1.5,2.9,0],40),f([3.4,1.5,4.5],[1.6,2.9,0],40),'','w'],
 [L[11]-.1,52.55,f([.5,.42,.95],[.34,.15,0]),f([.47,.36,.85],[.34,.15,0]),'','l'],
 [52.55,DUR+.1,f([.6,.6,3.2],[.2,.3,0]),f([2.0,-1.1,8.6],[0.9,1.25,-.2],36),'s','w']];
const V3=a=>new THREE.Vector3(...a);
function pose(t,A){const k=C.find(c=>t>=c[0]&&t<c[1])||C[C.length-1];const u0=cl((t-k[0])/(k[1]-k[0])),u=k[4]=='s'?ss(u0):lp(u0,ss(u0),.5),m=(a,b)=>a.map((v,i)=>lp(v,b[i],u));
 let p=V3(m(k[2].p,k[3].p)),l=V3(m(k[2].l,k[3].l));cam.up.set(0,1,0);
 if(k[5]=='l'){const a=(A-90)*D;const R=v=>new THREE.Vector3(v.x*Math.cos(a)-v.y*Math.sin(a),v.x*Math.sin(a)+v.y*Math.cos(a),v.z);
  // local coords: handle along +x. Present it as if the handle pointed up (rotate by +90) then follow the head
  const q=v=>R(new THREE.Vector3(-v.y,v.x,v.z));p=q(p);l=q(l);cam.up.copy(R(new THREE.Vector3(0,1,0)))}
 let sh=0;for(const h of CLK)if(t>=h&&t<h+.25&&k[5]=='l')sh+=.004*Math.exp(-(t-h)*20);p.x+=Math.sin(t*113)*sh;p.y+=Math.cos(t*97)*sh;
 cam.position.copy(p);cam.lookAt(l);cam.fov=lp(k[2].f,k[3].f,u);cam.updateProjectionMatrix();return k}
// ---------------- overlay
const cvs=document.createElement('canvas');cvs.width=W;cvs.height=H;const g=cvs.getContext('2d');document.body.appendChild(cvs);
const OR='#ff8a2a',YE='#f5c518';
function tx(s,x,y,z,c,al='left',it=0,wt=800){g.font=`${it?'italic ':''}${wt} ${z}px 'Liberation Sans',sans-serif`;g.textAlign=al;g.textBaseline='alphabetic';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=14;g.shadowOffsetY=3;g.lineJoin='round';g.lineWidth=z*.09;g.strokeStyle='rgba(8,10,14,.55)';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y);g.shadowBlur=0;g.shadowOffsetY=0}
const scr=(p,local=1)=>{RG.updateMatrixWorld(true);const v=V3(p);if(local)v.applyMatrix4(RG.matrixWorld);v.project(cam);return[(v.x+1)*W/2,(1-v.y)*H/2]};
function tag(t,a,b,s,p,dx,dy,local=1){if(t<a||t>b)return;const[x,y]=scr(p,local),u=out((t-a)/.28);g.globalAlpha=cl((b-t)/.12);g.strokeStyle='#fff';g.lineWidth=5;g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=8;g.beginPath();g.arc(x,y,12,0,7);g.stroke();g.beginPath();g.moveTo(x+dx*.06,y+dy*.06);g.lineTo(x+dx*u,y+dy*u);g.stroke();g.shadowBlur=0;if(u>.7){g.font=`italic 800 62px 'Liberation Sans',sans-serif`;const w=g.measureText(s).width;let X=x+dx;if(dx<0&&X-w<60)X=60+w;if(dx>=0&&X+w>1020)X=1020-w;tx(s,X,y+dy+(dy<0?-20:66),62,'#fff',dx<0?'right':'left',1)}g.globalAlpha=1}
function pill(t,a,b,s,y,col=OR,ic=0){if(t<a||t>b)return;g.globalAlpha=Math.min(out((t-a)/.25),cl((b-t)/.12));g.font=`italic 800 46px 'Liberation Sans',sans-serif`;const w=g.measureText(s).width+(ic?150:100);g.fillStyle='rgba(14,17,22,.86)';g.strokeStyle=col;g.lineWidth=5;g.beginPath();g.roundRect(W/2-w/2,y,w,82,41);g.fill();g.stroke();
 if(ic==1){g.fillStyle='#2fb35a';g.beginPath();g.arc(W/2-w/2+52,y+41,25,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.moveTo(W/2-w/2+40,y+42);g.lineTo(W/2-w/2+50,y+53);g.lineTo(W/2-w/2+65,y+30);g.stroke()}
 if(ic==2){g.fillStyle='#d8322a';g.beginPath();g.arc(W/2-w/2+52,y+41,25,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.moveTo(W/2-w/2+42,y+31);g.lineTo(W/2-w/2+62,y+51);g.moveTo(W/2-w/2+62,y+31);g.lineTo(W/2-w/2+42,y+51);g.stroke()}
 tx(s,W/2+(ic?30:0),y+57,46,'#fff','center',1);g.globalAlpha=1}
function big(t,a,b,s,x,y,z,c='#fff'){if(t<a||t>b)return;const u=out((t-a)/.18);g.save();g.globalAlpha=Math.min(1,cl((b-t)/.12));g.translate(x,y);g.scale(.8+.2*u,.8+.2*u);tx(s,0,0,z,c,'center',1,900);g.restore()}
function pop(t,h,s,x,y,z=120){if(t<h||t>h+.5)return;const u=(t-h);g.save();g.globalAlpha=cl((.5-u)/.18);g.translate(x,y);g.rotate(-.08);g.scale(.6+.5*out(u/.12),.6+.5*out(u/.12));tx(s,0,0,z,YE,'center',1,900);g.restore()}
// curved arrow around the drive axis (world), cw=1 clockwise on screen
function curl(t,a,b,lab,cw,R=170,ly=-60,c0=[0,0,.3],lc=0){if(t<a||t>b)return;const[x,y]=scr(c0,lc),u=out((t-a)/.35);g.globalAlpha=cl((b-t)/.15);const s=cw?1:-1,a0=-Math.PI/2-s*1.1,a1=a0+s*2.2*u;g.lineCap='round';for(const[c,w]of[['#1d1b16',30],[YE,20]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,R,Math.min(a0,a1),Math.max(a0,a1));g.stroke()}
 const ex=x+R*Math.cos(a1),ey=y+R*Math.sin(a1),tx_=-Math.sin(a1)*s,ty=Math.cos(a1)*s;g.fillStyle=YE;g.strokeStyle='#1d1b16';g.lineWidth=5;g.beginPath();g.moveTo(ex+tx_*44,ey+ty*44);g.lineTo(ex+Math.cos(a1)*34,ey+Math.sin(a1)*34);g.lineTo(ex-Math.cos(a1)*34,ey-Math.sin(a1)*34);g.closePath();g.stroke();g.fill();if(u>.6&&lab)tx(lab,x,y-R+ly,62,'#fff','center',1);g.globalAlpha=1}
function arrow(t,a,b,p,d,len=170,lab='',ldx=0,ldy=-40,local=1){if(t<a||t>b)return;const[x,y]=scr(p,local),[x2,y2]=scr(p.map((v,i)=>v+d[i]*.3),local);let vx=x2-x,vy=y2-y;const n=Math.hypot(vx,vy)||1;vx/=n;vy/=n;const u=out((t-a)/.3),Ln=len*(u+.06*Math.sin(t*9));g.globalAlpha=cl((b-t)/.15);
 const sx=x-vx*(Ln+20),sy=y-vy*(Ln+20),ex=x-vx*20,ey=y-vy*20;g.lineCap='round';for(const[c,w]of[['#1d1b16',30],[YE,20]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(sx,sy);g.lineTo(ex-vx*20,ey-vy*20);g.stroke()}
 g.fillStyle=YE;g.strokeStyle='#1d1b16';g.lineWidth=5;g.beginPath();g.moveTo(ex,ey);g.lineTo(ex-vx*50-vy*34,ey-vy*50+vx*34);g.lineTo(ex-vx*50+vy*34,ey-vy*50-vx*34);g.closePath();g.stroke();g.fill();if(lab&&u>.6)tx(lab,sx+ldx,sy+ldy,58,'#fff','center',1);g.globalAlpha=1}
function wedge(t,a,b,A){if(t<a||t>b)return;const[x,y]=scr([0,0,.3],0);const al=Math.min(out((t-a)/.3),cl((b-t)/.15));g.globalAlpha=al;const R=1000,a1=-(A)*D,a0=-(A-5)*D;g.fillStyle='rgba(245,197,24,.35)';g.strokeStyle=YE;g.lineWidth=6;g.beginPath();g.moveTo(x,y);g.arc(x,y,R,Math.min(a0,a1),Math.max(a0,a1));g.closePath();g.fill();g.stroke();tx('5°',x+Math.cos((a0+a1)/2)*520+60,y+Math.sin((a0+a1)/2)*520,90,YE,'left',1,900);g.globalAlpha=1}
let CAP=[];export function setCaps(c){CAP=c}
function over(t,S_){const lt=t;
 // hook
 big(t,0,L[1]-.1,'RATCHET',W/2,330,170,OR);big(t,.1,L[1]-.1,'KNOWS WHICH WAY?',W/2,450,92);
 for(const h of PK)if(t<6.3)pop(t,h,'CLICK',W/2+(CLK.indexOf(h)%2?170:-170),1180,96);
 pill(t,2.25,3.75,'BOLT TURNS',300,'#2fb35a',1);tag(t,2.2,3.95,'SOCKET',[.21,-.21,-.55],120,-260,0);tag(t,2.7,3.95,'BOLT',[.25,-.26,ZP+.06],-110,260,0);pill(t,4.35,6.25,'JUST CLICKS',300,OR);
 // plain wrench
 pill(t,6.5,10.55,'PLAIN WRENCH',300,'#d8322a',2);big(t,8.15,8.55,'PULL OFF',W/2,520,110,YE);big(t,8.55,9.0,'SWING BACK',W/2,520,100,YE);big(t,9.0,9.6,'PUT BACK ON',W/2,520,100,YE);big(t,9.95,10.6,'EVERY SWING',W/2,520,100,'#fff');
 // lever
 pill(t,11.0,13.9,'FLIP THIS',300,OR);
 if(t<13.32)curl(t,12.7,13.28,'TIGHTEN',1,200,-60,[.56,0,.26],1);if(t>13.4)curl(t,13.45,L[4]-.05,'LOOSEN',0,200,-60,[.56,0,.26],1);
 // 72 teeth / 5 deg
 big(t,14.1,L[5]-.15,'72 TEETH',W/2,340,130,OR);big(t,14.9,L[5]-.15,'= 5° SWING',W/2,470,100);
 wedge(t,14.55,17.2,100);
 for(const h of PK)if(t>14&&t<17.9)pop(t,h,'CLICK',W/2+160,1150,96);
 // pop the cover
 big(t,L[5]+.05,19.5,'HOW DOES',W/2,330,140);big(t,L[5]+.35,19.5,'IT KNOW?',W/2,480,140,OR);
 // inside
 tag(t,21.35,23.0,'GEAR',[-.28,-.28,.13],-140,250);tag(t,23.7,24.75,'PAWL',[.5,.1,.12],120,-300);tag(t,25.05,L[7]-.15,'SPRING',[.68,.1*S_.m,.03],120,-280);
 // pull
 curl(t,27.1,L[8]-.15,'PULL',1,250,-50,[0,0,.2]);tag(t,28.0,29.35,'JAMMED',[(Tp[0]+P[0])*1.0,Tp[1],.12],-120,-260);pill(t,29.5,L[8]-.15,'BOLT TURNS',300,'#2fb35a',1);
 // skip
 if(t>L[8])for(const h of PK)if(t<L[9]-.1)pop(t,h,'CLICK',W/2+200,1150,100);
 pill(t,32.4,35.3,'SWING BACK',300,OR);tag(t,33.0,35.3,'TEETH SHOVE IT UP',[Tp[0]+P[0]-.03,Tp[1]+.02,.12],60,-330);pill(t,36.5,L[9]-.1,'BOLT STAYS PUT',300,'#fff');pop(t,35.98,'CLICK!',W/2,760,170);
 // flip
 pill(t,L[9]+.2,L[10]-.2,'FLIP THE LEVER',300,OR);tag(t,40.3,41.3,'TIPS OVER',[.5,-.12,.12],-60,-300);if(t>41.95)curl(t,42.0,L[10]-.1,'LOOSENS',0,220,-50,[0,0,.2]);
 // safety
 pill(t,44.0,L[11]-.15,"PULL, DON'T PUSH",300,'#2fb35a',1);pill(t,45.6,L[11]-.15,'NO CHEATER PIPE',400,'#d8322a',2);
 // end
 for(const h of PK)if(t>L[11]-.1&&t<52.6)pop(t,h,'CLICK',W/2+200,1150,100);tag(t,50.2,52.4,'ONE CLICK = ONE TOOTH',[.3,.27,.13],80,-300);
 let c=null;for(const x of CAP)if(t>=x[0]-.02&&t<x[1])c=x;if(c){if(t<L[2]){g.font="800 72px 'Liberation Sans',sans-serif";const w=g.measureText(c[2]).width+70;g.fillStyle='rgba(10,12,16,.62)';g.beginPath();g.roundRect(W/2-w/2,1380,w,100,30);g.fill()}tx(c[2],W/2,1452,72,'#fff','center',0,800)}}
export function seek(t){const s=state(t);pose(t,s.A);r.shadowMap.autoUpdate=true;draw();g.clearRect(0,0,W,H);g.drawImage(r.domElement,0,0);const v=g.createRadialGradient(W/2,H*.48,H*.3,W/2,H*.5,H*.72);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=v;g.fillRect(0,0,W,H);over(t,s)}
window.isBlur=t=>false;window.OPENER={DURATION:DUR,seek,setCaps,jpg:()=>cvs.toDataURL('image/jpeg',.93),ready:true,CLK};
