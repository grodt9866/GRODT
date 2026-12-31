import {r,S,cam,THREE,W,H,D,M,add,ext,box,cyl,steel,cv,wear,draw} from './base.js';
const DUR=56.9,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lp=(a,b,u)=>a+(b-a)*u,out=x=>1-Math.pow(1-cl(x),3);
// voice line starts
const L=[0,3.396,8.744,12.849,16.242,19.913,24.282,29.857,32.419,36.081,41.875,46.44,54.353];
// ---------------- materials
M.chrome=steel('#d5dade',.22);M.chrome2=steel('#aab1b7',.34);M.jaw=steel('#9aa3ab',.42);M.brass=steel('#d4a24a',.34);M.tooth=steel('#c3c9ce',.3);
M.pipe=new THREE.MeshStandardMaterial({color:'#5d6166',roughness:.5,metalness:.75,roughnessMap:wear,bumpMap:wear,bumpScale:.5});
M.fit=new THREE.MeshStandardMaterial({color:'#2e3135',roughness:.6,metalness:.6,bumpMap:wear,bumpScale:1});
M.block=new THREE.MeshStandardMaterial({color:'#3b4249',roughness:.75,metalness:.35,bumpMap:wear,bumpScale:1.2});
M.paint=new THREE.MeshStandardMaterial({color:'#f5c518',roughness:.5});M.dark=steel('#2b3036',.7);
M.scar=new THREE.MeshStandardMaterial({color:'#a9aeb3',roughness:.35,metalness:1,transparent:true,opacity:0});
M.knurl=steel('#8d959c',.45);
// ---------------- wall + pipe
const ZP=-1.1,R=.42;
{box(S,M.block,-9,9,-10,8,ZP-1.2,ZP);for(const[x,y]of[[-2.6,-1.8],[2.4,2.6],[-2.2,3.9]])cyl(S,M.dark,.3,.1,x,y,ZP+.05,6);}
// coupling (fixed in the wall)
{const c=cyl(S,M.fit,.57,.5,0,0,ZP+.25,48);for(const z of[ZP+.04,ZP+.46])cyl(S,M.fit,.6,.06,0,0,z,48);}
export const pipe=new THREE.Group();S.add(pipe);
{const z0=ZP+.45,z1=.3;cyl(pipe,M.pipe,R,z1-z0,0,0,(z0+z1)/2,64);
 const ring=add(pipe,new THREE.RingGeometry(R*.8,R,64),M.pipe,0,0,z1+.001);const hole=add(pipe,new THREE.CircleGeometry(R*.8,48),M.dark,0,0,z1-.25);
 const st=box(pipe,M.paint,R*.8,R,-.035,.035,z1,z1+.006);st.castShadow=false;
 // tooth scars: thin shiny scratches where the teeth bit (fade in later)
 for(const a0 of[120,140,-50,-38]){for(let k=0;k<7;k++){const a=(a0+k*1.6)*D;const s=add(pipe,new THREE.BoxGeometry(.006,.006,.26),M.scar,(R+.003)*Math.cos(a),(R+.003)*Math.sin(a),0);s.rotation.z=a;s.castShadow=false}}}
// ---------------- the pipe wrench. WG rotates about the pipe axis. Local: handle along +x, jaw opening faces +y
export const WG=new THREE.Group();S.add(WG);
const PV=[.05,-.8];// hook jaw rocks about this point (where the shank leaves the frame)
export const HJ=new THREE.Group();WG.add(HJ);const HJin=new THREE.Group();HJ.add(HJin);HJin.position.set(-PV[0],-PV[1],0);
function teeth(x0,dir,y0,y1,n){const pts=[];const h=(y1-y0)/n;for(let i=0;i<n;i++){const ya=y1-i*h;pts.push([x0-dir*.065,ya]);pts.push([x0,ya-h*.25])}pts.push([x0-dir*.065,y0]);return pts}
{// hook jaw (L block) with teeth facing +x
 const xb=-R-.42,xf=-R;const pts=[[xb,.4],[xf-.05,.42],...teeth(xf,1,-.5,.36,9),[xf-.02,-.6],[xf+.06,-.62],[xf+.06,-1.0],[xb+.08,-1.0],[xb,-.9]];
 const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));s.closePath();add(HJin,ext(s,.3,.012,2),M.jaw,0,0,-.15);
 // threaded shank (round), runs through the frame
 const sh=add(HJin,new THREE.CylinderGeometry(.165,.165,2.1-(xf+.04),28),M.chrome2,(2.1+xf+.04)/2,-.8,0);sh.rotation.z=Math.PI/2;
 for(let x=.55;x<2.05;x+=.065){const t=add(HJin,new THREE.TorusGeometry(.165,.014,6,28),M.chrome2,x,-.8,0);t.rotation.y=Math.PI/2}}
// frame (housing) around the shank: back plate, strips, heel jaw; front cover lifts off for the cutaway
export const frame=new THREE.Group();WG.add(frame);
{box(frame,M.shell,.05,2.3,-1.22,-.43,-.34,-.2);
 box(frame,M.shell,.05,2.3,-1.22,-1.1,-.2,.2);
 box(frame,M.shell,.05,.98,-.55,-.43,-.2,.2);box(frame,M.shell,1.52,2.3,-.55,-.43,-.2,.2);
 box(frame,M.shell,2.18,2.3,-1.1,-.55,-.2,.2);
 // orange cut faces (only seen with the cover off)
 for(const[x0,x1,y0,y1]of[[.05,2.3,-1.22,-1.1],[.05,.98,-.55,-.43],[1.52,2.3,-.55,-.43],[2.18,2.3,-1.1,-.55]]){const p=add(frame,new THREE.PlaneGeometry(x1-x0,y1-y0),M.cut,(x0+x1)/2,(y0+y1)/2,.202);p.castShadow=false}
 // heel jaw, teeth facing -x
 const xf=R,xb=R+.44;const pts=[[xb,-.43],[xb,.3],[xb-.06,.38],[xf+.05,.38],...teeth(xf,-1,-.36,.32,9).map(p=>p).reverse(),[xf+.02,-.43]];
 const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));s.closePath();add(frame,ext(s,.34,.012,2),M.jaw,0,0,-.17);
 // handle: tapered flat bar, orange, with a hang hole
 const hs=new THREE.Shape();hs.moveTo(2.2,-1.2);hs.lineTo(7.1,-1.04);hs.absarc(7.1,-.82,.22,-Math.PI/2,Math.PI/2,false);hs.lineTo(2.2,-.45);hs.closePath();const hh=new THREE.Path();hh.absarc(6.95,-.82,.08,0,Math.PI*2,true);hs.holes.push(hh);
 add(frame,ext(hs,.26,.05,24),M.shell,0,0,-.13);
 box(frame,M.dark,4.0,6.6,-1.1,-1.06,-.135,.135);box(frame,M.dark,4.0,6.6,-.59,-.55,-.135,.135);}
export const cover=new THREE.Group();WG.add(cover);
{const s=new THREE.Shape();s.moveTo(.05,-1.22);s.lineTo(2.3,-1.22);s.lineTo(2.3,-.43);s.lineTo(.05,-.43);s.closePath();const h=new THREE.Path();h.moveTo(.98,-1.1);h.lineTo(.98,-.55);h.lineTo(1.52,-.55);h.lineTo(1.52,-1.1);h.closePath();s.holes.push(h);add(cover,ext(s,.12,.02,4),M.shell,0,0,.2);
 for(const x of[.4,2.0])cyl(cover,M.chrome2,.05,.03,x,-.83,.335,20);}
// knurled adjusting nut (turns about x, stays in the frame window)
export const nut=new THREE.Group();nut.position.set(1.25,-.8,0);WG.add(nut);
{const c=add(nut,new THREE.CylinderGeometry(.27,.27,.5,40),M.knurl,0,0,0);c.rotation.z=Math.PI/2;
 for(let i=0;i<24;i++){const a=i/24*Math.PI*2;const k=add(nut,new THREE.BoxGeometry(.48,.025,.025),M.dark,0,.272*Math.cos(a),.272*Math.sin(a));k.rotation.x=a}
 const m=box(nut,M.paint,-.24,.24,.262,.29,-.02,.02);}
// leaf spring under the shank (brass), pressed when the jaw tips
const spr=add(WG,new THREE.BufferGeometry(),M.brass);spr.scale.set(1,1,1);let lastY=null;
function spring(apex){if(lastY!==null&&Math.abs(apex-lastY)<.002)return;lastY=apex;spr.geometry.dispose();const c=new THREE.QuadraticBezierCurve3(new THREE.Vector3(1.6,-1.085,0),new THREE.Vector3(1.9,apex*2+1.085,0),new THREE.Vector3(2.16,-1.085,0));
 // apex of a quadratic = (p0+2p1+p2)/4 -> p1.y = 2*apex - (-1.085)
 c.v1.y=2*apex+1.085;const g=new THREE.TubeGeometry(c,40,.03,8);g.scale(1,1,4);spr.geometry=g}
// a second strip makes it read as a flat spring
// ---------------- plain open-end wrench, sized to the pipe
export const WR=new THREE.Group();S.add(WR);{const pts=[[-.62,.195],[-.5,.4],[0,.44],[.35,.3],[.55,.13],[3.2,.12],[3.32,0],[3.2,-.12],[.55,-.13],[.35,-.3],[0,-.44],[-.5,-.4],[-.62,-.195],[.11,-.197],[.225,0],[.11,.197]];const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));s.closePath();const m=add(WR,ext(s,.14,.02,4),M.chrome,0,0,-.07);m.scale.set(2.2,2.2,1.6)}
WR.visible=false;
// ---------------- gloved hand on the grip
export const hand=new THREE.Group();WG.add(hand);{const GRr=.245+.01,fr=.06;
 for(let i=0;i<4;i++){const x=-.24+i*.16,len=[.95,1.02,1.0,.88][i]*Math.PI;const tor=add(hand,new THREE.TorusGeometry(GRr+fr,fr,10,28,len),M.glove,x,0,0);tor.rotation.set(0,Math.PI/2,0);
  const tp=add(hand,new THREE.SphereGeometry(fr*1.02,14,10),M.glove,x,(GRr+fr)*Math.sin(len),(GRr+fr)*Math.cos(len))}
 const palm=add(hand,new THREE.CapsuleGeometry(.13,.5,6,14),M.glove,0,.08,-.38);palm.rotation.set(0,0,Math.PI/2);palm.scale.set(1,1,1.3);
 const th=add(hand,new THREE.CapsuleGeometry(.06,.28,6,12),M.glove,.36,.27,.17);th.rotation.set(.5,0,Math.PI/2-.25);
 const cf=add(hand,new THREE.CylinderGeometry(.21,.23,.36,24),M.glove,.03,.22,-.6);cf.rotation.x=-.9;
 const sl=add(hand,new THREE.CylinderGeometry(.26,.3,6,24),M.sleeve,.03,2.1,-2.95);sl.rotation.x=-.9}
hand.position.set(5.0,-.82,0);hand.rotation.x=Math.PI*.5;
// ---------------- motion
const seg=(t,K)=>{for(let i=K.length-1;i>=0;i--)if(t>=K[i][0])return K[i][1](t);return K[0][1](t)};
const mv=(t0,t1,a,b)=>[t0,t=>lp(a,b,ss((t-t0)/(t1-t0)))];
const A0=-80;
// wrench angle (world deg). pull = increasing (counter-clockwise, toward the jaw opening)
const AK=[[0,()=>A0],mv(.2,2.6,A0,-52),mv(2.75,3.35,-52,A0),[3.35,()=>A0],
 mv(14.85,16.1,A0,-56),[16.1,()=>-56],mv(23.35,23.95,-56,A0),[23.95,()=>A0],
 mv(24.4,29.5,A0,-62),mv(29.8,31.6,-62,-34),[31.6,()=>-34],mv(32.5,34.6,-34,A0),[34.6,()=>A0],
 mv(46.5,48.1,A0,-55),[48.1,()=>-55],mv(54.4,55.5,-55,A0),[55.5,()=>A0]];
const Af=t=>seg(t,AK);
const wrOn=t=>t>=3.35&&t<8.5;
// open-end wrench angle (it spins around the round pipe; the pipe never turns)
const WK=[[0,()=>-80],mv(3.6,4.5,-80,-62),mv(4.6,5.1,-62,-80),[5.1,()=>-80],mv(6.4,7.5,-80,-20),[7.5,t=>-20+1.2*Math.exp(-(t-7.5)*10)*Math.sin((t-7.5)*40)],mv(7.9,8.45,-20,-80)];
const Wf=t=>seg(t,WK);
// jaw opening o (hook jaw slides out along -x); nut turns with it
const Of=t=>t<8.5?0:t<9.05?.3:t<11.4?lp(.3,0,ss((t-9.05)/2.35)):0;
// hook jaw tip angle (deg, + = tips into the pipe). exaggerated
function Pf(t){
 if(t<.2)return 0;if(t<2.6)return 1.4*ss((t-.2)/.5);if(t<3.35)return lp(1.4,-.5,ss((t-2.6)/.3));if(t<14.85)return t<4?-.5*(1-ss((t-3.35)/.5)):0;
 if(t<16.1)return 1.4*ss((t-14.85)/.4);if(t<21.9)return lp(1.4,0,ss((t-16.1)/.6));
 if(t<23.2){const u=(t-21.9)/1.3;return 1.3*Math.sin(u*Math.PI*3)*Math.sin(u*Math.PI)}
 if(t<24.4)return t<23.95&&t>23.35?-.5:0;
 if(t<29.8)return 2.6*ss((t-24.9)/2.4);if(t<32.5)return lp(2.6,3.2,ss((t-29.8)/.8));
 if(t<34.6)return lp(3.2,-.6,ss((t-32.5)/.35));if(t<46.5)return lp(-.6,0,ss((t-34.6)/.6));
 if(t<46.5)return 0;if(t<48.1)return 1.4*ss((t-46.5)/.4);if(t<54.4)return 1.4;if(t<55.5)return lp(1.4,-.5,ss((t-54.4)/.3));return lp(-.5,0,ss((t-55.5)/.5))}
// pipe angle B: turns with the wrench only while the jaws grip (pulling)
const BT=[];{let B=0,pa=Af(0);const dt=1/600;for(let i=0;i<=DUR/dt+2;i++){const t=i*dt,a=Af(t),da=a-pa;if(!wrOn(t)&&da>0)B+=da;pa=a;if(i%10==0)BT.push(B)}}
const Bf=t=>{const k=t*60,i=Math.floor(k),u=k-i;return lp(BT[Math.min(i,BT.length-1)],BT[Math.min(i+1,BT.length-1)],u)};
function state(t){const A=Af(t),B=Bf(t),o=Of(t),ph=Pf(t);WG.rotation.z=A*D;pipe.rotation.z=B*D;
 HJ.position.set(PV[0]-o,PV[1],0);HJ.rotation.z=-ph*D;nut.rotation.x=-o/.065*Math.PI*2*.5;
 // spring apex follows the shank underside at x=1.9
 spring(-1.085+.12-(1.85*ph*D));
 const cv0=t<18.3?0:t<19.0?ss((t-18.3)/.7):t<54.5?1:t<55.3?1-ss((t-54.5)/.8):0;cover.position.set(-cv0*.4,-cv0*2.6,cv0*.35);cover.rotation.y=-cv0*.5;cover.visible=cv0<.98;
 const on=wrOn(t);WR.visible=on;WG.visible=!on;if(on){WR.rotation.z=Wf(t)*D;WR.position.set(0,0,0)}
 M.scar.opacity=t<36.0?0:t<54.5?ss((t-36.0)/.4):1-ss((t-54.5)/.6);
 return{A,B,o,ph}}
// ---------------- cameras: positions in wrench-local coords (handle +x = screen down, opening +y = screen right)
// 'w' = world, seen at the rest angle A0; 'l' = rides the wrench
const f=(p,l,v=32)=>({p,l,f:v});
const C=[
 [0,L[1]-.05,f([1.8,.9,8.8],[1.7,.25,0],40),f([1.6,.8,8.0],[1.55,.25,0],40),'','w'],
 [L[1]-.05,5.6,f([.3,-1.2,7.6],[.7,.2,-.3]),f([.4,-1.0,6.9],[.7,.2,-.3]),'','w'],
 [5.6,8.5,f([1.4,1.5,9.2],[1.4,.2,-.3],34),f([1.2,1.3,8.4],[1.3,.2,-.3],34),'','w'],
 [8.5,10.3,f([.45,.25,5.0],[.4,-.25,0]),f([.45,.15,4.5],[.4,-.3,0]),'','l'],
 [10.3,L[3]-.05,f([.2,.3,4.2],[.15,-.25,0]),f([.1,.2,3.5],[.1,-.3,0]),'','l'],
 [L[3]-.05,L[4]-.05,f([2.6,2.8,10.2],[2.4,.3,-.2],36),f([2.4,2.4,9.4],[2.3,.3,-.2],36),'','w'],
 [L[4]-.05,18.25,f([1.6,1.9,5.6],[.8,-.3,0]),f([1.25,1.4,4.7],[.8,-.35,0]),'','l'],
 [18.25,L[5]-.05,f([.5,1.4,4.4],[.9,-.6,0]),f([.65,1.1,3.7],[.95,-.65,0]),'','l'],
 [L[5]-.05,22.5,f([-.6,.5,2.9],[-.45,-.1,0]),f([-.55,.4,2.4],[-.45,-.15,0]),'','l'],
 [22.5,L[6]-.05,f([1.85,-.25,1.8],[1.9,-1.0,0]),f([1.9,-.4,1.45],[1.9,-1.0,0]),'','l'],
 [L[6]-.05,27.0,f([.1,.35,3.4],[-.05,-.1,0]),f([.05,.25,2.8],[-.05,-.1,0]),'','l'],
 [27.0,L[7]-.05,f([-.4,.3,1.6],[-.43,0,0]),f([-.42,.2,1.3],[-.43,0,0]),'','l'],
 [L[7]-.05,L[8]-.05,f([2.7,1.1,10.4],[2.6,-.2,0],34),f([2.5,.8,9.3],[2.5,-.2,0],34),'','l'],
 [L[8]-.05,L[9]-.05,f([-.4,4.4,8.6],[1.6,.3,0],34),f([.2,3.6,7.6],[1.6,.3,0],34),'','w'],
 [L[9]-.05,38.6,f([-1.0,1.75,2.3],[-.3,.3,.1]),f([-.9,1.5,1.95],[-.3,.3,.1]),'','w'],
 [38.6,L[10]-.05,f([-.3,2.6,6.6],[1.2,.2,0]),f([.2,2.2,6.0],[1.3,.2,0]),'','w'],
 [L[10]-.05,44.1,f([3.0,-2.4,10.0],[2.2,.3,-.3],36),f([2.8,-2.0,9.2],[2.2,.3,-.3],36),'','w'],
 [44.1,L[11]-.05,f([-.2,1.6,4.6],[-.6,.2,-.4]),f([-.3,1.3,4.0],[-.7,.2,-.5]),'','w'],
 [L[11]-.05,50.4,f([5.2,2.8,6.6],[5.0,.6,0]),f([5.0,2.4,5.8],[5.0,.6,0]),'','w'],
 [50.4,L[12]-.05,f([1.6,-2.8,10.0],[2.4,.3,-.3],36),f([1.9,-2.4,9.4],[2.4,.3,-.3],36),'','w'],
 [L[12]-.05,DUR+.1,f([2.2,1.1,7.2],[2.0,.3,0],38),f([1.8,.9,8.8],[1.7,.25,0],40),'s','w']];
const V3=a=>new THREE.Vector3(...a);
function toW(v,A){const a=A*D,c=Math.cos(a),s=Math.sin(a);return new THREE.Vector3(v.x*c-v.y*s,v.x*s+v.y*c,v.z)}
function pose(t,A){const k=C.find(c=>t>=c[0]&&t<c[1])||C[C.length-1];const u0=cl((t-k[0])/(k[1]-k[0])),u=k[4]=='s'?ss(u0):lp(u0,ss(u0),.5),m=(a,b)=>a.map((v,i)=>lp(v,b[i],u));
 const a=k[5]=='l'?A:A0;const p=toW(V3(m(k[2].p,k[3].p)),a),l=toW(V3(m(k[2].l,k[3].l)),a);cam.up.copy(toW(new THREE.Vector3(-1,0,0),a));
 cam.position.copy(p);cam.lookAt(l);cam.fov=lp(k[2].f,k[3].f,u);cam.updateProjectionMatrix();return k}
// ---------------- overlay
const cvs=document.createElement('canvas');cvs.width=W;cvs.height=H;const g=cvs.getContext('2d');document.body.appendChild(cvs);
const OR='#ff8a2a',YE='#f5c518';
function tx(s,x,y,z,c,al='left',it=0,wt=800){g.font=`${it?'italic ':''}${wt} ${z}px 'Liberation Sans',sans-serif`;g.textAlign=al;g.textBaseline='alphabetic';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=14;g.shadowOffsetY=3;g.lineJoin='round';g.lineWidth=z*.09;g.strokeStyle='rgba(8,10,14,.55)';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y);g.shadowBlur=0;g.shadowOffsetY=0}
// p in coords of obj (WG, HJ, pipe) or world when obj null
const scr=(p,obj=WG)=>{S.updateMatrixWorld(true);const v=V3(p);if(obj){if(obj===HJ)v.add(V3([-PV[0],-PV[1],0]));v.applyMatrix4(obj.matrixWorld)}v.project(cam);return[(v.x+1)*W/2,(1-v.y)*H/2]};
function tag(t,a,b,s,p,dx,dy,obj=WG){if(t<a||t>b)return;const[x,y]=scr(p,obj),u=out((t-a)/.28);g.globalAlpha=cl((b-t)/.12);g.strokeStyle='#fff';g.lineWidth=5;g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=8;g.beginPath();g.arc(x,y,12,0,7);g.stroke();g.beginPath();g.moveTo(x+dx*.06,y+dy*.06);g.lineTo(x+dx*u,y+dy*u);g.stroke();g.shadowBlur=0;if(u>.7){g.font=`italic 800 62px 'Liberation Sans',sans-serif`;const w=g.measureText(s).width;let X=x+dx;if(dx<0&&X-w<60)X=60+w;if(dx>=0&&X+w>1020)X=1020-w;const Y=y+dy+(dy<0?-20:66),x0=dx<0?X-w:X;g.fillStyle='rgba(14,17,22,.82)';g.beginPath();g.roundRect(x0-22,Y-58,w+44,78,20);g.fill();tx(s,X,Y,62,'#fff',dx<0?'right':'left',1)}g.globalAlpha=1}
function pill(t,a,b,s,y,col=OR,ic=0){if(t<a||t>b)return;g.globalAlpha=Math.min(out((t-a)/.2),cl((b-t)/.12));let fz=54;g.font=`italic 800 ${fz}px 'Liberation Sans',sans-serif`;while(g.measureText(s).width+(ic?150:100)>1040&&fz>40){fz-=2;g.font=`italic 800 ${fz}px 'Liberation Sans',sans-serif`}const w=g.measureText(s).width+(ic?150:100);g.fillStyle='rgba(10,12,16,.95)';g.strokeStyle=col;g.lineWidth=5;g.beginPath();g.roundRect(W/2-w/2,y,w,82,41);g.fill();g.stroke();
 if(ic==1){g.fillStyle='#2fb35a';g.beginPath();g.arc(W/2-w/2+52,y+41,25,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.moveTo(W/2-w/2+40,y+42);g.lineTo(W/2-w/2+50,y+53);g.lineTo(W/2-w/2+65,y+30);g.stroke()}
 if(ic==2){g.fillStyle='#d8322a';g.beginPath();g.arc(W/2-w/2+52,y+41,25,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.moveTo(W/2-w/2+42,y+31);g.lineTo(W/2-w/2+62,y+51);g.moveTo(W/2-w/2+62,y+31);g.lineTo(W/2-w/2+42,y+51);g.stroke()}
 tx(s,W/2+(ic?30:0),y+41+fz*.36,fz,'#fff','center',1);g.globalAlpha=1}
function big(t,a,b,s,x,y,z,c='#fff'){if(t<a||t>b)return;const u=out((t-a)/.18);g.save();g.globalAlpha=Math.min(1,cl((b-t)/.12));g.translate(x,y);g.scale(.8+.2*u,.8+.2*u);tx(s,0,0,z,c,'center',1,900);g.restore()}
function pop(t,h,s,x,y,z=120){if(t<h||t>h+.6)return;const u=(t-h);g.save();g.globalAlpha=cl((.6-u)/.18);g.translate(x,y);g.rotate(-.08);g.scale(.6+.5*out(u/.12),.6+.5*out(u/.12));tx(s,0,0,z,YE,'center',1,900);g.restore()}
function curl(t,a,b,lab,cw,R_=170,ly=-60,c0=[0,0,.3],obj=null){if(t<a||t>b)return;const[x,y]=scr(c0,obj),u=out((t-a)/.35);g.globalAlpha=cl((b-t)/.15);const s=cw?1:-1,a0=-Math.PI/2-s*1.1,a1=a0+s*2.2*u;g.lineCap='round';for(const[c,w]of[['#1d1b16',30],[YE,20]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,R_,Math.min(a0,a1),Math.max(a0,a1));g.stroke()}
 const ex=x+R_*Math.cos(a1),ey=y+R_*Math.sin(a1),tx_=-Math.sin(a1)*s,ty=Math.cos(a1)*s;g.fillStyle=YE;g.strokeStyle='#1d1b16';g.lineWidth=5;g.beginPath();g.moveTo(ex+tx_*44,ey+ty*44);g.lineTo(ex+Math.cos(a1)*34,ey+Math.sin(a1)*34);g.lineTo(ex-Math.cos(a1)*34,ey-Math.sin(a1)*34);g.closePath();g.stroke();g.fill();if(u>.6&&lab)tx(lab,x,y-R_+ly,62,'#fff','center',1);g.globalAlpha=1}
// screen-space arrow ending at point p (obj coords), coming from direction d (obj coords)
function arrow(t,a,b,p,d,len=170,lab='',ldx=0,ldy=-40,obj=WG){if(t<a||t>b)return;const[x,y]=scr(p,obj),[x2,y2]=scr(p.map((v,i)=>v+d[i]*.3),obj);let vx=x2-x,vy=y2-y;const n=Math.hypot(vx,vy)||1;vx/=n;vy/=n;const u=out((t-a)/.3),Ln=len*(u+.06*Math.sin(t*9));g.globalAlpha=cl((b-t)/.15);
 const sx=x-vx*(Ln+20),sy=y-vy*(Ln+20),ex=x-vx*20,ey=y-vy*20;g.lineCap='round';for(const[c,w]of[['#1d1b16',30],[YE,20]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(sx,sy);g.lineTo(ex-vx*20,ey-vy*20);g.stroke()}
 g.fillStyle=YE;g.strokeStyle='#1d1b16';g.lineWidth=5;g.beginPath();g.moveTo(ex,ey);g.lineTo(ex-vx*50-vy*34,ey-vy*50+vx*34);g.lineTo(ex-vx*50+vy*34,ey-vy*50-vx*34);g.closePath();g.stroke();g.fill();if(lab&&u>.6)tx(lab,sx+ldx,sy+ldy,58,'#fff','center',1);g.globalAlpha=1}
// gap bracket between two obj points
function gap(t,a,b,p1,p2,lab,obj=WG){if(t<a||t>b)return;const[x1,y1]=scr(p1,obj),[x2,y2]=scr(p2,obj);g.globalAlpha=Math.min(out((t-a)/.25),cl((b-t)/.15));g.strokeStyle=YE;g.lineWidth=9;g.lineCap='round';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=10;
 const vx=x2-x1,vy=y2-y1,n=Math.hypot(vx,vy)||1,nx=-vy/n*26,ny=vx/n*26;g.beginPath();g.moveTo(x1+nx,y1+ny);g.lineTo(x1-nx,y1-ny);g.moveTo(x2+nx,y2+ny);g.lineTo(x2-nx,y2-ny);g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.shadowBlur=0;tx(lab,(x1+x2)/2+60,(y1+y2)/2+22,64,YE,'left',1,900);g.globalAlpha=1}
function meters(t,a,b,v){if(t<a||t>b)return;g.globalAlpha=Math.min(out((t-a)/.3),cl((b-t)/.2));for(const[x,lab,c]of[[90,'PULL',OR],[990,'GRIP','#2fb35a']]){g.fillStyle='rgba(14,17,22,.8)';g.beginPath();g.roundRect(x-34,640,68,520,30);g.fill();g.strokeStyle='#fff';g.lineWidth=4;g.stroke();const h=500*cl(v);g.fillStyle=c;g.beginPath();g.roundRect(x-24,1150-h,48,h,22);g.fill();tx(lab,x,1225,46,'#fff','center',1,900)}g.globalAlpha=1}
let CAP=[];export function setCaps(c){CAP=c}
const HT=[-R,0,.17];// hook jaw teeth (wrench coords at rest)
function over(t,s){
 // hook (frame 0): the name and the promise
 big(t,0,L[1]-.12,'PIPE WRENCH',W/2,1170,150,OR);big(t,.05,L[1]-.12,'PULL HARDER = BITES HARDER',W/2,1270,66);
 pop(t,1.85,'BITE!',W/2+230,620,120);big(t,55.75,DUR+1,'PIPE WRENCH',W/2,1170,150,OR);tag(t,.9,3.25,'STUCK FITTING',[.45,.32,-.85],-140,-260,null);
 // regular wrench slips
 pill(t,3.6,8.35,'REGULAR WRENCH',300,'#d8322a',2);tag(t,4.2,5.5,'ROUND PIPE',[.0,-R*.9,.3],150,330,pipe);big(t,6.6,8.3,'SLIPS!',W/2,560,130,YE);
 // set it
 tag(t,8.95,10.25,'ADJUSTING NUT',[1.25,-.55,.15],-60,-330);curl(t,9.2,10.25,'',1,120,-60,[1.25,-.8,.3],WG);
 gap(t,11.15,L[3]-.15,[0,-R,.32],[0,-.635,.32],'LITTLE GAP');
 // jaws face the turn, pull
 pill(t,12.95,L[4]-.15,'JAWS FACE THE TURN',300,OR);arrow(t,14.75,L[4]-.15,[3.2,.9,.3],[0,1,0],300,'PULL',-40,-50);
 // how?
 big(t,L[4]+.05,18.25,'HOW DOES A LOOSE',W/2,320,96);big(t,L[4]+.3,18.25,'JAW GRIP TIGHTER?',W/2,430,96,OR);pill(t,18.6,L[5]-.15,'CUTAWAY',300,OR);
 // parts
 tag(t,20.2,22.45,'HOOK JAW',[-R-.25,.25,.17],-80,-330,HJ);big(t,22.0,22.45,'ROCKS',W/2,1180,110,YE);
 tag(t,22.6,L[6]-.15,'SPRING',[1.9,-.97,.03],-80,-300);
 // pull: pipe pushes back, jaw tips, teeth dig
 pill(t,24.35,L[7]-.15,'MOVEMENT EXAGGERATED',230,'#7f8a96');
 arrow(t,24.9,26.6,[-R-.02,.05,.17],[-1,.0,0],190,'PIPE PUSHES BACK',0,-50,HJ);
 curl(t,26.8,27.9,'JAW TIPS',1,150,-50,[PV[0],PV[1],.3],WG);
 tag(t,27.9,L[7]-.12,'TEETH DIG IN',[-R,.0,.17],-70,-300,HJ);
 // harder
 meters(t,29.75,L[8]-.1,t<29.85?.3:lp(.3,1,ss((t-29.85)/1.8)));big(t,30.2,L[8]-.12,'PULL HARDER',W/2,330,110,OR);big(t,30.8,L[8]-.12,'= BITES HARDER',W/2,450,96);
 // swing back
 pill(t,32.5,L[9]-.15,'SWING BACK: GRIP EASES',300,OR);arrow(t,32.55,34.6,[2.4,-1.5,.3],[0,-1,0],220,'',0,0);
 // scars + joke
 tag(t,36.3,38.5,'TEETH MARKS',[R*Math.cos(130*D),R*Math.sin(130*D),0],-60,-300,pipe);
 pill(t,37.7,38.9,'FINE ON STEEL',300,'#2fb35a',1);pill(t,38.95,L[10]-.15,'NOT ON CHROME',300,'#d8322a',2);
 // safety
 pill(t,42.0,L[11]-.15,'SHUT OFF WATER OR GAS FIRST',300,OR);pill(t,44.15,L[11]-.15,'GAS LINE? CALL A PRO',400,'#d8322a');
 pill(t,46.45,51.35,"PULL, DON'T PUSH",300,'#2fb35a',1);pill(t,48.0,51.35,'NO PIPE OVER THE HANDLE',400,'#d8322a',2);pill(t,49.75,51.35,'IT CAN SNAP AND SLIP',500,'#d8322a');
 pill(t,51.45,L[12]-.15,'NEED MORE? BIGGER WRENCH',300,'#2fb35a',1);pill(t,47.0,L[12]-.15,'BRACE YOUR FEET · KNUCKLES CLEAR',1240,YE);
 arrow(t,46.55,48.1,[4.3,.75,.3],[0,1,0],240,'PULL',-40,-50);
 let c=null;for(const x of CAP)if(t>=x[0]-.02&&t<x[1])c=x;if(c){g.font="800 72px 'Liberation Sans',sans-serif";const w=g.measureText(c[2]).width+70;g.fillStyle='rgba(10,12,16,.55)';g.beginPath();g.roundRect(W/2-w/2,1380,w,100,30);g.fill();tx(c[2],W/2,1452,72,'#fff','center',0,800)}}
export function seek(t){const s=state(t);pose(t,s.A);r.shadowMap.autoUpdate=true;draw();g.clearRect(0,0,W,H);g.drawImage(r.domElement,0,0);const v=g.createRadialGradient(W/2,H*.48,H*.3,W/2,H*.5,H*.72);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=v;g.fillRect(0,0,W,H);over(t,s)}
window.isBlur=t=>false;window.OPENER={DURATION:DUR,seek,setCaps,jpg:()=>cvs.toDataURL('image/jpeg',.93),ready:true};
