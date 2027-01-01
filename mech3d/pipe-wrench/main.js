import {r,S,cam,THREE,W,H,D,M,add,ext,box,cyl,steel,cv,wear,draw} from './base.js';
const DUR=48.0,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lp=(a,b,u)=>a+(b-a)*u,out=x=>1-Math.pow(1-cl(x),3);
// voice line starts
const L=[0,4.548,7.842,10.882,15.169,18.392,20.574,24.543,29.099,31.487,34.182,39.125,42.526,44.816];
// ---------------- materials
M.chrome=steel('#d5dade',.22);M.chrome2=steel('#aab1b7',.34);M.jaw=steel('#9aa3ab',.42);M.brass=steel('#d4a24a',.34);M.tooth=steel('#c3c9ce',.3);
M.pipe=new THREE.MeshStandardMaterial({color:'#5d6166',roughness:.5,metalness:.75,roughnessMap:wear,bumpMap:wear,bumpScale:.5});
M.fit=new THREE.MeshStandardMaterial({color:'#2e3135',roughness:.6,metalness:.6,bumpMap:wear,bumpScale:1});
M.block=new THREE.MeshStandardMaterial({color:'#3b4249',roughness:.75,metalness:.35,bumpMap:wear,bumpScale:1.2});
M.paint=new THREE.MeshStandardMaterial({color:'#f5c518',roughness:.5});M.dark=steel('#2b3036',.7);
M.scar=new THREE.MeshStandardMaterial({color:'#a9aeb3',roughness:.35,metalness:1,transparent:true,opacity:0});
M.knurl=steel('#8d959c',.45);for(const k of['jaw','chrome','chrome2','tooth'])M[k].bumpScale=.08;M.pipe.color.set('#8b9196');M.fit.color.set('#575b60');M.valveRed=new THREE.MeshPhysicalMaterial({color:'#c62a1e',roughness:.4,clearcoat:.6,clearcoatRoughness:.3});M.cheat=steel('#4a5056',.55);
// ---------------- wall + pipe
const ZP=-1.1,R=.42;
const ZW=-2.6,ZR=-2.0;
{let sd=11;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const ply=cv(1024,1024,(g,w,h)=>{g.fillStyle='#7d5a3a';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=rn();g.fillStyle=v>.5?'rgba(40,24,10,.07)':'rgba(200,160,110,.06)';g.fillRect(rn()*w,rn()*h,2+rn()*6,1+rn()*2)}
  for(let i=0;i<16;i++)for(let j=0;j<16;j++){const x=32+i*64,y=32+j*64;g.fillStyle='#1d140c';g.beginPath();g.arc(x,y,7,0,7);g.fill();g.fillStyle='rgba(255,220,170,.18)';g.beginPath();g.arc(x,y+1.5,7,0,Math.PI);g.fill()}});ply.colorSpace=THREE.SRGBColorSpace;ply.repeat.set(4.4,4.4);
 M.ply=new THREE.MeshStandardMaterial({map:ply,roughness:.82,metalness:0,bumpMap:wear,bumpScale:.4});
 const wl=add(S,new THREE.PlaneGeometry(60,60),M.ply,0,0,ZW);wl.castShadow=false;
 for(const[x,y]of[[-3.3,-6.5],[3.7,-6.5],[-3.3,6.8],[3.7,6.8]])cyl(S,M.bolt,.09,.05,x,y,ZW+.02,16);
 // vertical supply riser behind, through a tee; strapped to the wall
 const rs=add(S,new THREE.CylinderGeometry(R,R,20,48),M.pipe,0,10.5,ZR);
 const tb=add(S,new THREE.CylinderGeometry(.56,.56,1.1,48),M.fit,0,.2,ZR);add(S,new THREE.SphereGeometry(.56,40,20,0,Math.PI*2,Math.PI/2,Math.PI/2),M.fit,0,-.35,ZR);add(S,new THREE.CylinderGeometry(.6,.6,.08,48),M.fit,0,.72,ZR);
 cyl(S,M.fit,.56,.8,0,0,ZR+.4,48);cyl(S,M.fit,.6,.08,0,0,ZR+.78,48);
 cyl(S,M.pipe,R,1.0,0,0,(ZR+.8+ZP+.05)/2,48);
 for(const y of[1.8,8.6]){const t=add(S,new THREE.TorusGeometry(R+.04,.05,8,32,Math.PI),M.bolt,0,y,ZR);t.rotation.set(Math.PI/2,0,Math.PI);t.rotation.order='YXZ';
  for(const sx of[-1,1]){box(S,M.bolt,sx*(R+.04)-.06+sx*.06,sx*(R+.04)+.06+sx*.3,y-.05,y+.05,ZW,ZW+.04);}
  box(S,M.bolt,-(R+.09),-(R),y-.05,y+.05,ZW,ZR);box(S,M.bolt,R,R+.09,y-.05,y+.05,ZW,ZR);
  for(const sx of[-1,1])cyl(S,M.dark,.06,.04,sx*(R+.3),y,ZW+.06,6)}
 // quarter-turn shutoff valve on the riser above the tee
 const VY=6.0;add(S,new THREE.CylinderGeometry(.62,.62,1.0,48),M.brass,0,VY,ZR);for(const y of[-.62,.62]){const hx=add(S,new THREE.CylinderGeometry(.66,.66,.26,6),M.brass,0,VY+y,ZR)}
 cyl(S,M.brass,.36,.4,0,VY,ZR+.75,32);cyl(S,M.brass,.12,.4,0,VY,ZR+1.0,16);
 window.valve=new THREE.Group();valve.position.set(0,VY,ZR+1.18);S.add(valve);
 {const sh=new THREE.Shape();sh.moveTo(-.16,-.2);sh.lineTo(.16,-.2);sh.lineTo(.13,1.7);sh.absarc(0,1.7,.13,0,Math.PI,false);sh.closePath();add(valve,ext(sh,.1,.02,8),M.valveRed,0,0,-.05);cyl(valve,M.bolt,.1,.06,0,0,.07,12)}}
// coupling (fixed in the wall)
{const c=cyl(S,M.fit,.57,.5,0,0,ZP+.25,48);for(const z of[ZP+.04,ZP+.46])cyl(S,M.fit,.6,.06,0,0,z,48);}
export const pipe=new THREE.Group();S.add(pipe);
export const pfront=new THREE.Group();pipe.add(pfront);export const pcut=new THREE.Group();pipe.add(pcut);
{const z0=ZP+.45,z1=.8,zc=.33;cyl(pipe,M.pipe,R,zc-z0,0,0,(z0+zc)/2,64);cyl(pfront,M.pipe,R,z1-zc,0,0,(zc+z1)/2,64);
 {const cr=add(pcut,new THREE.RingGeometry(R*.8,R,64),M.cut,0,0,zc+.001);cr.castShadow=false;const ci=add(pcut,new THREE.CircleGeometry(R*.8,48),M.dark,0,0,zc-.05);const iw=add(pcut,new THREE.CylinderGeometry(R*.8,R*.8,.05,48,1,true),M.inner,0,0,zc-.025);iw.rotation.x=Math.PI/2}
 const ring=add(pfront,new THREE.RingGeometry(R*.8,R,64),M.pipe,0,0,z1+.001);const hole=add(pfront,new THREE.CircleGeometry(R*.8,48),M.dark,0,0,z1-.25);for(let z=z1-.4;z<z1-.02;z+=.06){const th=add(pfront,new THREE.TorusGeometry(R,.012,6,40),M.pipe,0,0,z)}
 const st=box(pfront,M.paint,R*.8,R,-.035,.035,z1,z1+.006);st.castShadow=false;
 // tooth scars: thin shiny scratches where the teeth bit (fade in later)
 for(const a0 of[120,140,-50,-38]){for(let k=0;k<7;k++){const a=(a0+k*1.6)*D;const s=add(pipe,new THREE.BoxGeometry(.006,.006,.26),M.scar,(R+.003)*Math.cos(a),(R+.003)*Math.sin(a),0);s.rotation.z=a;s.castShadow=false}}}
M.pipeR=M.pipe.clone();pipe.traverse(o=>{if(o.material===M.pipe)o.material=M.pipeR});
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
export const WR=new THREE.Group();S.add(WR);{const pts=[[-.62,.195],[-.5,.4],[0,.44],[.35,.3],[.55,.13],[3.2,.12],[3.32,0],[3.2,-.12],[.55,-.13],[.35,-.3],[0,-.44],[-.5,-.4],[-.62,-.195],[.11,-.197],[.225,0],[.11,.197]];const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));s.closePath();const m=add(WR,ext(s,.14,.02,4),M.chrome,0,0,-.07);m.scale.set(2.2,2.2,3.0)}
WR.visible=false;
// cheater pipe (shown only as the DON'T): slides over the handle
export const cheat=new THREE.Group();WG.add(cheat);{const c=add(cheat,new THREE.CylinderGeometry(.34,.34,4.2,32,1,true),M.cheat,0,0,0);c.rotation.z=Math.PI/2;const e=add(cheat,new THREE.RingGeometry(.28,.34,32),M.cheat,-2.1,0,0);e.rotation.y=-Math.PI/2;const i=add(cheat,new THREE.CylinderGeometry(.29,.29,4.18,32,1,true),M.inner,0,0,0);i.rotation.z=Math.PI/2}cheat.position.set(6.4,-.82,0);cheat.visible=false;
// ---------------- motion
const seg=(t,K)=>{for(let i=K.length-1;i>=0;i--)if(t>=K[i][0])return K[i][1](t);return K[0][1](t)};
const mv=(t0,t1,a,b)=>[t0,t=>lp(a,b,ss((t-t0)/(t1-t0)))];
const A0=-80;
// wrench angle (world deg). pull = increasing (counter-clockwise, toward the jaw opening)
const AK=[[0,()=>-72],mv(0,3.2,-72,-50),[3.2,()=>-50],mv(3.5,4.4,-50,A0),[4.4,()=>A0],
 mv(16.6,17.9,A0,-56),[17.9,()=>-56],mv(23.7,24.3,-56,A0),[24.3,()=>A0],
 mv(24.6,28.9,A0,-62),mv(29.15,30.9,-62,-34),[30.9,()=>-34],mv(31.6,33.4,-34,A0),[33.4,()=>A0],
 mv(39.4,40.7,A0,-55),[40.7,()=>-55],mv(44.9,45.5,-55,A0),mv(45.7,47.95,A0,-72),[47.95,()=>-72]];
const Af=t=>seg(t,AK);
const wrOn=t=>t>=4.4&&t<7.84;
const WK=[[0,()=>-80],mv(4.7,5.4,-80,-64),mv(5.45,5.9,-64,-80),[5.9,()=>-80],mv(6.1,7.0,-80,-20),[7.0,t=>-20+1.2*Math.exp(-(t-7.0)*10)*Math.sin((t-7.0)*40)],mv(7.3,7.8,-20,-80)];
const Wf=t=>seg(t,WK);
const Of=t=>t<7.84?0:t<8.15?.3*ss((t-7.84)/.3):t<9.7?lp(.3,0,ss((t-8.15)/1.55)):0;
function Pf(t){
 if(t<3.5)return 1.4;if(t<3.8)return lp(1.4,-.5,ss((t-3.5)/.3));if(t<4.4)return lp(-.5,0,ss((t-3.8)/.6));
 if(t<16.6)return 0;if(t<18.4)return 1.4*ss((t-16.6)/.4);if(t<19.0)return lp(1.4,0,ss((t-18.4)/.6));
 if(t<22.3)return 0;if(t<23.6){const u=(t-22.3)/1.3;return 1.3*Math.sin(u*Math.PI*3)*Math.sin(u*Math.PI)}
 if(t<23.7)return 0;if(t<24.3)return -.5;if(t<24.6)return lp(-.5,0,ss((t-24.3)/.3));
 if(t<29.15)return 2.6*ss((t-25.0)/2.4);if(t<31.6)return lp(2.6,3.2,ss((t-29.15)/.8));
 if(t<31.95)return lp(3.2,-.6,ss((t-31.6)/.35));if(t<39.4)return lp(-.6,0,ss((t-31.95)/.6));
 if(t<44.9)return 1.4*ss((t-39.4)/.4);if(t<45.2)return lp(1.4,-.5,ss((t-44.9)/.3));if(t<45.7)return lp(-.5,0,ss((t-45.2)/.5));return 1.4*ss((t-45.7)/.4)}
const BT=[];{let B=0,pa=Af(0);const dt=1/600;for(let i=0;i<=DUR/dt+2;i++){const t=i*dt,a=Af(t),da=a-pa;if(!wrOn(t)&&da>0)B+=da;pa=a;if(i%10==0)BT.push(B)}}
const Bf=t=>{const k=t*60,i=Math.floor(k),u=k-i;return lp(BT[Math.min(i,BT.length-1)],BT[Math.min(i+1,BT.length-1)],u)};
function state(t){const A=Af(t),B=Bf(t),o=Of(t),ph=Pf(t);WG.rotation.z=A*D;pipe.rotation.z=B*D;
 HJ.position.set(PV[0]-o,PV[1],0);HJ.rotation.z=-ph*D;nut.rotation.x=-o/.065*Math.PI*2*.5;
 spring(-1.085+.12-(1.85*ph*D));
 const cv0=t<19.4?0:t<20.1?ss((t-19.4)/.7):t<39.1?1:t<39.8?1-ss((t-39.1)/.7):0;cover.position.set(-cv0*.4,-cv0*2.6,cv0*.35);cover.rotation.y=-cv0*.5;cover.visible=cv0<.98;
 const on=wrOn(t);WR.visible=on;WG.visible=!on;if(on){WR.rotation.z=Wf(t)*D;WR.position.set(0,0,0)}
 M.scar.opacity=t<34.3?0:t<44.8?ss((t-34.3)/.4):1-ss((t-44.8)/.6);
 const cutOn=t>=19.4&&t<39.1;pfront.visible=!cutOn;pcut.visible=cutOn;
 const chr=t>36.95&&t<39.07;M.pipeR.color.set(chr?'#e4e8ec':'#8b9196');M.pipeR.roughness=chr?.1:.5;M.pipeR.bumpScale=chr?.05:.5;M.scar.color.set(chr?'#2e3236':'#a9aeb3');
 valve.rotation.z=t<11.2?0:-Math.PI/2*ss((t-11.2)/.8);
 const cx=t<40.9?11:t<41.6?lp(11,6.4,ss((t-40.9)/.7)):t<44.2?6.4:t<44.75?lp(6.4,11,ss((t-44.2)/.55)):11;cheat.position.x=cx;cheat.visible=t>40.9&&t<44.75;
 return{A,B,o,ph}}
// ---------------- cameras. 'w' = wrench-local coords seen at the rest angle A0; 'l' = rides the wrench; 'W' = world coords, up = +y
const f=(p,l,v=32)=>({p,l,f:v});
const HOOK=[f([10,-1.4,19.5],[.7,-3.1,-.6],34),f([9.2,-1.5,18.0],[.7,-3.1,-.6],34)];
const C=[
 [0,3.0,...HOOK,'','W'],
 [3.0,4.5,f([1.5,1.8,5.0],[.5,-.3,0]),f([1.2,1.4,4.2],[.45,-.35,0]),'','l'],
 [4.5,6.1,f([-1.6,-2.4,7.2],[.7,.2,-.3]),f([-1.4,-2.1,6.6],[.7,.2,-.3]),'','w'],
 [6.1,7.8,f([-.6,3.4,8.8],[1.4,.2,-.3],34),f([-.5,3.0,8.0],[1.3,.2,-.3],34),'','w'],
 [7.8,9.3,f([.45,.25,5.0],[.4,-.25,0]),f([.45,.15,4.5],[.4,-.3,0]),'','l'],
 [9.3,10.85,f([.2,.3,4.2],[.15,-.25,0]),f([.1,.2,3.5],[.1,-.3,0]),'','l'],
 [10.85,12.9,f([3.0,8.2,5.2],[0,5.9,-.9],34),f([2.4,7.5,4.2],[0,5.9,-.9],34),'','W'],
 [12.9,15.12,f([-5.5,7.5,19],[0,3.4,-1.2],34),f([-4.6,6.6,17],[.2,3.3,-1.0],34),'','W'],
 [15.12,16.5,f([2.6,2.8,10.2],[2.4,.3,-.2],36),f([2.4,2.4,9.4],[2.3,.3,-.2],36),'','w'],
 [16.5,18.35,f([-10,-1.6,22],[1.6,-3.3,-.6],34),f([-9.2,-1.7,20.4],[1.6,-3.3,-.6],34),'','W'],
 [18.35,19.4,f([1.6,1.9,5.6],[.8,-.3,0]),f([1.25,1.4,4.7],[.8,-.35,0]),'','l'],
 [19.4,20.53,f([.5,1.4,4.4],[.9,-.6,0]),f([.65,1.1,3.7],[.95,-.65,0]),'','l'],
 [20.53,22.3,f([-.6,.5,2.9],[-.45,-.1,0]),f([-.55,.4,2.4],[-.45,-.15,0]),'','l'],
 [22.3,24.5,f([1.85,-.25,1.8],[1.9,-1.0,0]),f([1.9,-.4,1.45],[1.9,-1.0,0]),'','l'],
 [24.5,27.4,f([.1,.35,3.4],[-.05,-.1,0]),f([.05,.25,2.8],[-.05,-.1,0]),'','l'],
 [27.4,29.05,f([-.4,.3,1.6],[-.43,0,0]),f([-.42,.2,1.3],[-.43,0,0]),'','l'],
 [29.05,31.45,f([2.7,1.1,10.4],[2.6,-.2,0],34),f([2.5,.8,9.3],[2.5,-.2,0],34),'','l'],
 [31.45,34.13,f([-.4,4.4,8.6],[1.6,.3,0],34),f([.2,3.6,7.6],[1.6,.3,0],34),'','w'],
 [34.13,36.9,f([-1.0,1.75,2.3],[-.3,.3,.1]),f([-.9,1.5,1.95],[-.3,.3,.1]),'','w'],
 [36.9,39.07,f([-.3,2.6,6.6],[1.2,.2,0]),f([.2,2.2,6.0],[1.3,.2,0]),'','w'],
 [39.07,40.95,f([3.0,-2.4,10.0],[2.2,.3,-.3],36),f([2.8,-2.0,9.2],[2.2,.3,-.3],36),'','w'],
 [40.95,42.5,f([5.4,-1.2,10],[5.6,-.6,0],34),f([5.6,-1.0,9.2],[5.8,-.6,0],34),'','l'],
 [42.5,44.77,f([3.6,-3.4,13.5],[4.4,-.6,0],36),f([3.8,-3.0,12.6],[4.4,-.6,0],36),'','l'],
 [44.77,DUR+.1,f([4.0,1.5,10.5],[1.2,-1.8,-.6],34),HOOK[0],'s','W']];
const V3=a=>new THREE.Vector3(...a);
function toW(v,A){const a=A*D,c=Math.cos(a),s=Math.sin(a);return new THREE.Vector3(v.x*c-v.y*s,v.x*s+v.y*c,v.z)}
function pose(t,A){const k=C.find(c=>t>=c[0]&&t<c[1])||C[C.length-1];const u0=cl((t-k[0])/(k[1]-k[0])),u=k[4]=='s'?ss(u0):lp(u0,ss(u0),.5),m=(a,b)=>a.map((v,i)=>lp(v,b[i],u));
 if(k[5]=='W'){cam.position.copy(V3(m(k[2].p,k[3].p)));cam.up.set(0,1,0);cam.lookAt(V3(m(k[2].l,k[3].l)))}else{
 const a=k[5]=='l'?A:A0;const p=toW(V3(m(k[2].p,k[3].p)),a),l=toW(V3(m(k[2].l,k[3].l)),a);cam.up.copy(toW(new THREE.Vector3(-1,0,0),a));
 cam.position.copy(p);cam.lookAt(l)}cam.fov=lp(k[2].f,k[3].f,u);cam.updateProjectionMatrix();return k}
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
function redX(t,a,b,p,obj=WG){if(t<a||t>b)return;const[x,y]=scr(p,obj),u=out((t-a)/.2);g.globalAlpha=cl((b-t)/.12);g.lineCap='round';const r=70*u;for(const[c,w]of[['#1d1b16',34],['#d8322a',22]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x-r,y-r);g.lineTo(x+r,y+r);g.moveTo(x+r,y-r);g.lineTo(x-r,y+r);g.stroke()}g.globalAlpha=1}
function over(t,s,t0){
 // hook (frame 0): name + promise, already pulling
 big(t,0,L[1]-.12,'PIPE WRENCH',W/2,250,124,OR);
 tag(t,.25,2.95,'STUCK FITTING',[0,.55,-.85],-60,160,null);
 arrow(t,0,3.3,[5.0,.9,.3],[0,1,0],210,'PULL',0,-60);pop(t,3.0,'BITE!',W/2+200,700,120);
 big(t,46.85,DUR+1,'PIPE WRENCH',W/2,250,124,OR);big(t,45.9,46.8,'IT TURNS!',W/2,640,120,YE);curl(t,45.85,DUR+1,'',0,150,-60,[0,0,.85],null);arrow(t,45.75,DUR+1,[5.0,.9,.3],[0,1,0],210,'PULL',0,-60);
 // regular wrench slips
 pill(t,4.6,L[2]-.15,'REGULAR WRENCH',300,'#d8322a',2);tag(t,4.85,6.0,'ROUND PIPE',[.0,-R*.9,.3],150,330,pipe);big(t,6.7,L[2]-.15,'SLIPS!',W/2,560,130,YE);
 // set it
 tag(t,7.95,9.2,'ADJUSTING NUT',[1.25,-.55,.15],-60,-330);curl(t,8.0,9.2,'',1,120,-60,[1.25,-.8,.3],WG);
 pill(t,7.95,L[3]-.15,'JAWS OPEN THE WAY YOU PULL',300,OR);gap(t,9.45,L[3]-.15,[0,-R,.32],[0,-.635,.32],'LITTLE GAP');
 // shut off first
 pill(t,10.95,12.8,'SHUT OFF WATER OR GAS FIRST',300,OR);tag(t,11.0,12.8,'SHUTOFF VALVE',[0,6.0,-.9],-120,330,null);
 pill(t,12.95,L[4]-.15,'GAS LINE? CALL A LICENSED PRO',300,'#d8322a',2);tag(t,13.1,L[4]-.15,'VALVE OFF',[0,6.0,-.9],200,150,null);
 // jaws face the turn, pull
 pill(t,15.25,16.45,'JAWS FACE THE TURN',300,OR);arrow(t,16.55,18.3,[5.0,.9,.3],[0,1,0],230,'PULL',0,-60);
 // how?
 big(t,L[5]+.05,19.35,'HOW DOES A LOOSE',W/2,320,92);big(t,L[5]+.3,19.35,'JAW GRIP TIGHTER?',W/2,425,92,OR);pill(t,19.45,L[6]-.12,'CUTAWAY',300,OR);
 // parts
 tag(t,20.7,22.2,'TOP JAW',[-R-.25,.25,.17],-80,-330,HJ);big(t,22.4,23.5,'IT ROCKS',W/2,330,100,YE);
 tag(t,23.0,24.4,'SPRING',[1.9,-.97,.03],-80,-300);
 // pull: pipe pushes back, jaw tips, teeth dig
 if(t>24.6&&t<L[8]-.15){g.globalAlpha=Math.min(out((t-24.6)/.2),cl((L[8]-.15-t)/.12));tx('MOTION EXAGGERATED',W-40,160,50,'#e8ecf0','right',1,800);g.globalAlpha=1}
 arrow(t,25.5,26.75,[-R-.02,.05,.17],[-1,.0,0],230,'PIPE PUSHES BACK',0,90,HJ);
 curl(t,26.85,27.5,'JAW TIPS',1,150,-50,[PV[0],PV[1],.3],WG);
 tag(t,27.55,L[8]-.12,'TEETH DIG IN',[-R,.0,.17],-70,-300,HJ);
 // harder
 meters(t,29.1,L[9]-.1,t<29.2?.3:lp(.3,1,ss((t-29.2)/1.7)));big(t,29.2,L[9]-.12,'PULL HARDER',W/2,330,110,OR);big(t,30.1,L[9]-.12,'= BITES HARDER',W/2,450,96);
 // swing back
 pill(t,31.55,L[10]-.15,'SWING BACK: GRIP LETS GO',300,OR);arrow(t,31.6,33.4,[2.4,-1.5,.3],[0,-1,0],220,'',0,0);
 // scars + joke
 tag(t,34.5,36.8,'TEETH MARKS',[R*Math.cos(130*D),R*Math.sin(130*D),0],-60,-300,pipe);
 pill(t,35.6,36.85,'FINE ON STEEL',300,'#2fb35a',1);pill(t,37.0,L[11]-.15,'NOT ON CHROME',300,'#d8322a',2);
 // safety
 pill(t,39.2,L[12]-.12,"PULL, DON'T PUSH",300,'#2fb35a',1);arrow(t,39.3,40.85,[3.0,.9,.3],[0,1,0],230,'PULL',0,-60);
 pill(t,41.0,L[12]-.12,'NO PIPE OVER THE HANDLE',400,'#d8322a',2);redX(t,41.65,44.6,[4.9,-.82,.4]);
 pill(t,L[12]+.02,44.65,'IT CAN SNAP AND SLIP',300,'#d8322a',2);pill(t,39.3,40.9,'BRACE YOUR FEET · KNUCKLES CLEAR',1240,YE);
 let c=null;for(const x of CAP)if(t0>=x[0]-.02&&t0<x[1])c=x;if(c){g.font="800 72px 'Liberation Sans',sans-serif";const w=g.measureText(c[2]).width+70;g.fillStyle='rgba(10,12,16,.55)';g.beginPath();g.roundRect(W/2-w/2,1380,w,100,30);g.fill();tx(c[2],W/2,1452,72,'#fff','center',0,800)}}
const KN=[[0, 0], [4.0, 4.0], [4.74, 4.72], [4.94, 4.92], [5.86, 5.74], [6.02, 5.88], [6.34, 6.16], [6.7, 6.52], [6.96, 6.78], [8.076, 7.841], [8.077, 7.842], [8.42, 8.02], [8.66, 8.26], [8.92, 8.56], [10.6, 9.6], [10.74, 9.72], [10.9, 9.9], [11.894, 10.881], [11.895, 10.882], [12.04, 10.9], [12.12, 11.1], [12.28, 11.26], [12.44, 11.42], [12.72, 11.64], [12.88, 11.84], [13.16, 12.06], [14.24, 13.04], [14.5, 13.18], [15.44, 14.06], [15.48, 14.1], [15.64, 14.24], [16.68, 15.168], [16.681, 18.392], [17.04, 18.52], [17.18, 18.66], [17.36, 18.82], [17.6, 19.04], [17.92, 19.36], [18.2, 19.6], [19.1, 20.48], [19.194, 20.573], [19.195, 20.574], [19.32, 20.68], [19.56, 20.94], [19.82, 21.22], [20.22, 21.6], [20.88, 22.22], [21.08, 22.44], [21.48, 22.86], [21.98, 23.36], [22.14, 23.52], [23.06, 24.54], [23.101, 24.542], [23.102, 24.543], [23.72, 24.78], [23.9, 25.32], [24.0, 25.42], [24.22, 25.66], [24.5, 25.96], [25.52, 26.78], [25.66, 26.9], [25.9, 27.16], [26.56, 27.62], [26.74, 27.8], [27.04, 28.08], [27.86, 28.94], [28.022, 29.098], [28.023, 29.099], [28.16, 29.24], [28.88, 29.66], [28.9, 30.08], [29.02, 30.18], [29.28, 30.42], [30.306, 31.486], [30.307, 31.487], [30.52, 31.68], [30.58, 31.76], [31.28, 32.12], [31.36, 32.58], [31.46, 32.68], [31.68, 32.88], [31.9, 33.08], [32.98, 34.08], [33.059, 34.181], [33.06, 34.182], [33.24, 34.34], [33.54, 34.62], [33.86, 34.92], [34.54, 35.62], [34.84, 35.88], [35.0, 36.06], [36.08, 37.08], [36.6, 37.8], [36.92, 38.06], [38.0, 39.1], [38.001, 39.125], [38.56, 39.64], [38.92, 39.98], [39.74, 40.72], [39.88, 40.86], [40.06, 41.08], [40.34, 41.36], [40.58, 41.6], [40.72, 41.72], [41.54, 42.5], [41.572, 42.525], [41.573, 42.526], [41.68, 42.64], [41.84, 42.8], [42.26, 43.18], [42.74, 43.68], [43.86, 44.82], [44.38, 45.4], [44.56, 45.62], [44.66, 45.72], [44.96, 46.02], [46.999, 47.999]];function warp(t){if(t<=KN[0][0])return KN[0][1];for(let i=1;i<KN.length;i++)if(t<KN[i][0]){const[a,b]=KN[i-1],[c,d]=KN[i];return (c-a<.01)?d:b+(t-a)/(c-a)*(d-b)}const l=KN[KN.length-1];return l[1]+(t-l[0])}
export function seek(t0){const t=warp(t0);const s=state(t);pose(t,s.A);r.shadowMap.autoUpdate=true;draw();g.clearRect(0,0,W,H);g.drawImage(r.domElement,0,0);const v=g.createRadialGradient(W/2,H*.48,H*.3,W/2,H*.5,H*.72);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=v;g.fillRect(0,0,W,H);over(t,s,t0)}
window.isBlur=t=>false;window.OPENER={DURATION:47.0,seek,setCaps,jpg:()=>cvs.toDataURL('image/jpeg',.93),ready:true};
