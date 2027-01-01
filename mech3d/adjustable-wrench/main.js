import {r,S,cam,THREE,W,H,D,M,add,ext,box,cyl,steel,cv,wear,draw} from './base.js';
const DUR=53.0,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lp=(a,b,u)=>a+(b-a)*u,out=x=>1-Math.pow(1-cl(x),3);
// voice line starts (lines.json)
const L=[0,4.053,8.987,13.551,19.16,22.324,27.651,30.973,35.504,40.438,43.762,50.054];
// ---------------- materials
M.chrome=steel('#737a80',.46,{envMapIntensity:.45});M.chrome2=steel('#a9b0b6',.34);M.jaw=steel('#7b8288',.44,{envMapIntensity:.5});M.tooth=steel('#c3c9ce',.3);M.brass=steel('#d9a646',.3);
M.nutm=steel('#8d949a',.45);M.bolt2=steel('#9ca3a9',.5);M.iron=new THREE.MeshStandardMaterial({color:'#24272b',roughness:.55,metalness:.6,bumpMap:wear,bumpScale:1.2});
for(const k of['jaw','chrome','chrome2','tooth','brass','nutm'])M[k].bumpScale=.06;M.cheat=steel('#4a5056',.55);
M.cutG=M.cut.clone();M.cutG.side=THREE.DoubleSide;
// ---------------- post (4x4) with the bolt
{let sd=17;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const gr=cv(512,1024,(g,w,h)=>{g.fillStyle='#b98c58';g.fillRect(0,0,w,h);for(let i=0;i<150;i++){const x=rn()*w,a=3+rn()*12,p=rn()*6,v=rn();g.strokeStyle=v>.5?`rgba(110,66,28,${.12+rn()*.3})`:`rgba(235,200,150,${.1+rn()*.22})`;g.lineWidth=.8+rn()*3.5;g.beginPath();for(let y=0;y<=h;y+=16)g.lineTo(x+Math.sin(y/190+p)*a,y);g.stroke()}
  for(let i=0;i<3;i++){const x=rn()*w,y=rn()*h;g.fillStyle='rgba(90,52,20,.5)';g.beginPath();g.ellipse(x,y,9,22,0,0,7);g.fill()}});gr.colorSpace=THREE.SRGBColorSpace;gr.repeat.set(1,1.2);
 M.wood=new THREE.MeshStandardMaterial({map:gr,roughness:.85,metalness:0,bumpMap:wear,bumpScale:.5});
 box(S,M.wood,-2.3,2.3,-16,16,-4.6,0);
 // a 2x6 rail bolted behind/under, reads as a deck or fence
 box(S,M.wood,-9,12,-6.8,-4.3,-6.4,-4.6);
 const ws=add(S,new THREE.RingGeometry(.33,.9,48),M.bolt2,0,0,.002);ws.castShadow=false;const wr=cyl(S,M.bolt2,.9,.06,0,0,.03,48);
 const bl=cyl(S,M.bolt2,.3,1.1,0,0,.62,32);for(let z=.86;z<1.16;z+=.05){cyl(S,M.bolt2,.31,.018,0,0,z,32)}}
// ---------------- the adjustable wrench. WG origin = nut centre (world z .45). Head coords: jaws slide along x, opening faces +y
export const WG=new THREE.Group();S.add(WG);const BASE=10;
const poly=(pts,holes=[])=>{const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));s.closePath();for(const h of holes){const q=new THREE.Path();h.forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.closePath();s.holes.push(q)}return s};
const OUT=[[-2.02,-.62],[.5,-.62],[.5,.6],[.6,.78],[1.02,.84],[1.34,.62],[1.56,.15],[1.64,-.6],[1.58,-1.3],[1.25,-1.86],[.6,-2.08],[-.5,-2.1],[-1.45,-1.95],[-1.95,-1.55],[-2.08,-1.0]];
const WIN=[[-.62,-1.13],[-.62,-1.76],[.42,-1.76],[.42,-1.13]];
const CH=[[-1.92,-.7],[1.3,-.7],[1.3,-1.13],[.42,-1.13],[.42,-1.76],[-.62,-1.76],[-.62,-1.13],[-1.92,-1.13]];
export const body=new THREE.Group();WG.add(body);export const cover=new THREE.Group();WG.add(cover);
{add(body,ext(poly(OUT,[WIN]),.1,.02,8),M.chrome,0,0,-.25);add(body,ext(poly(OUT,[CH]),.15,.015,8),M.chrome,0,0,-.15);
 add(cover,ext(poly(OUT,[CH]),.15,.015,8),M.chrome,0,0,0);add(cover,ext(poly(OUT,[WIN]),.1,.02,8),M.chrome,0,0,.15);
 window.cutF=add(body,new THREE.ShapeGeometry(poly(OUT,[CH])),M.cut,0,0,.004);cutF.castShadow=false;
 // handle: tapered bar, orange grip, hang hole
 window.HG=new THREE.Group();HG.position.set(.25,-1.7,0);HG.rotation.z=-75*D;body.add(HG);
 const hs=poly([[.35,-.49],[8.2,-.32],[8.45,-.18],[8.5,0],[8.45,.18],[8.2,.32],[.35,.49]],[[[8.22,0],[8.18,.1],[8.08,.14],[7.98,.1],[7.94,0],[7.98,-.1],[8.08,-.14],[8.18,-.1]]]);add(HG,ext(hs,.36,.04,8),M.chrome2,0,0,-.18);
 add(HG,ext(poly([[2.4,-.47],[7.45,-.38],[7.45,.38],[2.4,.47]]),.5,.1,6),M.shell,0,0,-.25);
 const em=box(HG,M.dark,3.3,6.6,-.07,.07,.248,.256);em.castShadow=false}
// moving jaw: block + neck + stem + rack teeth
export const MJ=new THREE.Group();WG.add(MJ);const P=.16;
{add(MJ,ext(poly([[-.5,-.62],[-.5,.56],[-.62,.74],[-.98,.78],[-1.28,.52],[-1.4,0],[-1.42,-.62]]),.44,.02,8),M.jaw,0,0,-.22);
 box(MJ,M.jaw,-1.25,-.62,-.74,-.6,-.12,.12);box(MJ,M.jaw,-1.38,.98,-.94,-.72,-.12,.12);
 for(let k=-5;k<=8;k++){const x=-.42+P*k;add(MJ,ext(poly([[x-.055,-.93],[x+.055,-.93],[x+.02,-1.165],[x-.02,-1.165]]),.22,.01,2),M.tooth,0,0,-.11)}}
// worm: core + helical thread (brass) on a steel pin
export const WM=new THREE.Group();const WX=-.1,WY=-1.42;WM.position.set(WX,WY,0);WG.add(WM);
{const c=add(WM,new THREE.CylinderGeometry(.2,.2,.86,40),M.brass);c.rotation.z=Math.PI/2;
 class Hx extends THREE.Curve{getPoint(u,o=new THREE.Vector3()){const ph=u*Math.PI*2*5;return o.set(-.4+P*ph/(Math.PI*2),.255*Math.cos(ph),.255*Math.sin(ph))}}
 add(WM,new THREE.TubeGeometry(new Hx(),500,.046,10),M.brass);
 for(const x of[-.43,.43]){const e=add(WM,new THREE.CylinderGeometry(.26,.26,.04,40),M.brass,x,0,0);e.rotation.z=Math.PI/2}
 const mk=box(WM,M.paint,-.2,.2,.205,.225,-.03,.03);mk.castShadow=false;}
{const pin=add(WG,new THREE.CylinderGeometry(.07,.07,1.34,20),M.bolt,WX,WY,0);pin.rotation.z=Math.PI/2}
// nut (flats on x = +-.5) and a rounded copy
const NR=.5/Math.cos(30*D);export const NG=new THREE.Group();WG.add(NG);
{const hx=[];for(let k=0;k<6;k++){const a=(30+60*k)*D;hx.push([NR*Math.cos(a),NR*Math.sin(a)])}const hole=[];for(let k=0;k<24;k++){const a=-k/24*Math.PI*2;hole.push([.3*Math.cos(a),.3*Math.sin(a)])}
 window.nutA=add(NG,ext(poly(hx,[hole]),.72,.03,4),M.nutm,0,0,-.36);
 const rp=[];for(let k=0;k<6;k++){const a=(30+60*k)*D,rc=.16;const cx=(NR-rc/Math.cos(30*D))*Math.cos(a),cy=(NR-rc/Math.cos(30*D))*Math.sin(a);for(let j=0;j<=6;j++){const b=a-30*D+j/6*60*D;rp.push([cx+rc*Math.cos(b),cy+rc*Math.sin(b)])}}
 window.nutB=add(NG,ext(poly(rp,[hole]),.72,.03,4),M.nutm,0,0,-.36);nutB.visible=false}
// hanging weight on an S-hook (world), follows the hang hole
export const KB=new THREE.Group();S.add(KB);
{const h1=add(KB,new THREE.TorusGeometry(.2,.045,10,30,Math.PI*1.5),M.bolt,0,-.02,0);h1.rotation.z=Math.PI*.75;h1.rotation.y=Math.PI/2;
 const h2=add(KB,new THREE.TorusGeometry(.2,.045,10,30,Math.PI*1.5),M.bolt,0,-.42,0);h2.rotation.z=-Math.PI*.25;h2.rotation.y=Math.PI/2;
 const hd=add(KB,new THREE.TorusGeometry(.42,.1,14,40,Math.PI),M.iron,0,-.98,0);hd.rotation.z=0;hd.position.y=-1.08;hd.rotation.x=0;
 for(const sx of[-1,1])add(KB,new THREE.CylinderGeometry(.1,.1,.4,14),M.iron,sx*.42,-1.28,0);
 add(KB,new THREE.SphereGeometry(.95,40,28),M.iron,0,-2.25,0);add(KB,new THREE.CylinderGeometry(.6,.66,.12,36),M.iron,0,-3.16,0);
 }
// cheater pipe (the DON'T), slides along the handle
export const CP=new THREE.Group();HG.add(CP);{const c=add(CP,new THREE.CylinderGeometry(.62,.62,5,32,1,true),M.cheat,0,0,0);c.rotation.z=Math.PI/2;const i=add(CP,new THREE.CylinderGeometry(.56,.56,4.98,32,1,true),M.inner,0,0,0);i.rotation.z=Math.PI/2;const e=add(CP,new THREE.RingGeometry(.56,.62,32),M.cheat,-2.5,0,0);e.rotation.y=-Math.PI/2}CP.visible=false;
// ---------------- motion
const seg=(t,K)=>{for(let i=K.length-1;i>=0;i--)if(t>=K[i][0])return K[i][1](t);return K[0][1](t)};
const mv=(t0,t1,a,b)=>[t0,t=>lp(a,b,ss((t-t0)/(t1-t0)))],hold=(t0,v)=>[t0,()=>v];
// jaw opening beyond snug (o); thumb moves it, worm angle follows: 2*pi*o/P
const OK=[hold(0,0),mv(.35,1.75,0,.36),hold(1.9,0),mv(4.3,5.0,0,.9),mv(5.0,5.85,.9,0),hold(6.0,.15),hold(8.95,.34),mv(9.5,11.3,.34,0),hold(11.3,0),
 mv(28.0,29.9,0,P),hold(29.9,P),mv(40.9,42.6,P,0),hold(42.6,0),mv(44.75,45.9,0,.26),hold(45.9,.26),hold(46.5,0),mv(51.7,52.95,0,.06)];
const Of=t=>seg(t,OK);
// wrench angle (deg, + = toward the fixed jaw, counter-clockwise)
const AK=[hold(0,0),mv(1.0,1.85,0,-6),hold(1.9,0),mv(6.5,7.6,0,-60),hold(7.6,-60),hold(8.95,0),mv(14.1,16.6,0,24),hold(16.6,24),hold(43.7,0),mv(44.75,45.9,0,-7),hold(45.9,-7),hold(46.5,0)];
const Af=t=>seg(t,AK);
const slip=t=>t>=6.0&&t<8.95;// nut stays put in the world while the loose wrench turns
const e=th=>NR*Math.cos(((((th%60)+60)%60)-30)*D);
const SH=[hold(0,0),mv(31.4,31.9,0,.1),hold(31.9,.1),mv(39.1,39.5,.1,0),hold(39.5,0)];
const Sf=t=>seg(t,SH);
function hole(){HG.updateMatrixWorld(true);return new THREE.Vector3(8.08,0,0).applyMatrix4(HG.matrixWorld)}
function state(t){let o=Of(t),A=Af(t),s=0;const sl=slip(t);
 if(sl){const ex=e(-A);s=Math.max(0,ex-.5);o=Math.max(o,2*s+.0)}
 const sh=Sf(t);const a=(BASE+A)*D;
 WG.rotation.z=a;WG.position.set(Math.cos(a)*s,Math.sin(a)*s,.45);
 NG.position.set(-s,0,0);NG.rotation.z=sl?-A*D:0;
 const rnd=t>=7.35&&t<8.95;nutA.visible=!rnd;nutB.visible=rnd;
 MJ.position.x=-o-sh;WM.position.x=WX-sh;WM.rotation.x=Math.PI*2*o/P;
 const cv0=t<19.6?0:t<21.6?ss((t-19.6)/2.0):t<42.9?1:t<43.6?1-ss((t-42.9)/.7):0;cover.position.set(-cv0*1.0,cv0*3.2,cv0*.9);cover.rotation.y=-cv0*.35;cover.visible=cv0<.99;cutF.visible=cv0>.01;
 const kOn=(t<8.95&&!(t>=4.05))||(t>=43.7&&t<46.5)||t>=49.8;KB.visible=kOn;
 if(kOn){WG.updateMatrixWorld(true);const h=hole();const j=t>=1.9&&t<3.9?Math.exp(-(t-1.9)*2.2)*Math.sin((t-1.9)*9)*.08:0;KB.position.copy(h);KB.rotation.z=j}
 const cx=t<46.8?14:t<47.7?lp(14,6.4,ss((t-46.8)/.9)):6.4;CP.position.x=cx;CP.visible=t>46.8&&t<49.8;
 return{A,o,s,sh}}
// ---------------- cameras. 'W' world coords, 'H' head coords (ride the wrench, head +y up)
const f=(p,l,v=32)=>({p,l,f:v});const V3=a=>new THREE.Vector3(...a);
const WIDE=[f([2.0,-3.9,31.5],[1.5,-5.3,0],34),f([1.9,-4.1,29.5],[1.5,-5.3,0],34)];
const C=[
 [0,1.9,f([2.1,-3.6,30.5],[1.5,-5.0,0],34),f([2.0,-3.6,28.5],[1.5,-4.9,0],34),'','W'],
 [1.9,3.95,f([1.6,-1.6,26],[1.6,-3.2,0],34),f([1.6,-1.8,24.5],[1.6,-3.3,0],34),'','W'],
 [3.95,6.05,f([-3.0,2.6,10],[-.5,-.6,0]),f([-2.6,2.2,9],[-.5,-.6,0]),'','H'],
 [6.05,7.6,f([.4,1.0,17],[.6,-.4,0],30),f([.4,.9,15],[.6,-.4,0],30),'','W'],
 [7.6,8.95,f([-1.0,.9,5.2],[0,0,0]),f([-.8,.7,4.4],[0,0,0]),'','W'],
 [8.95,9.95,f([1.9,-4.6,24],[1.2,-4.2,0],34),f([.6,-.5,9.0],[0,-.7,0]),'s','H'],
 [9.95,11.0,f([.6,-.5,9.0],[0,-.7,0]),f([.5,-.6,8.0],[0,-.7,0]),'','H'],
 [11.0,13.5,f([.4,1.2,7.6],[-.1,-.3,0]),f([.3,1.0,6.6],[-.1,-.3,0]),'','H'],
 [13.5,16.2,f([10,0,23],[2.2,-4.2,0],34),f([9.2,-.4,21.5],[2.2,-4.0,0],34),'','W'],
 [16.2,19.1,f([-2.5,4.0,8.5],[.2,.4,0],32),f([-2.0,3.5,7.6],[.2,.4,0],32),'','W'],
 [19.1,22.3,f([2.4,1.6,8.0],[-.1,-.9,0]),f([1.8,1.2,6.6],[-.1,-.9,0]),'','H'],
 [22.3,24.6,f([-1.4,-.2,3.6],[-.5,-.95,0]),f([-1.1,-.3,3.0],[-.4,-1.0,0]),'','H'],
 [24.6,27.6,f([1.3,-1.0,2.8],[-.1,-1.3,0]),f([1.0,-1.1,2.3],[-.1,-1.3,0]),'','H'],
 [27.6,30.9,f([-.3,1.0,4.0],[-.3,-.9,0]),f([-.25,.8,3.5],[-.35,-.95,0]),'','H'],
 [30.9,33.2,f([-2.6,1.2,5.0],[-.6,-.6,0]),f([-2.2,1.0,4.4],[-.5,-.7,0]),'','H'],
 [33.2,35.5,f([-1.9,-1.2,2.6],[-.55,-1.35,0]),f([-1.6,-1.3,2.2],[-.6,-1.4,0]),'','H'],
 [35.5,37.9,f([.6,-.72,2.0],[-.1,-1.42,0]),f([.45,-.77,1.7],[-.1,-1.42,0]),'','H'],
 [37.9,40.4,f([1.6,1.2,6.4],[-.2,-.6,0]),f([1.2,.9,5.6],[-.2,-.6,0]),'','H'],
 [40.4,43.7,f([-1.0,-2.6,4.4],[-.1,-1.3,0]),f([-.8,-2.2,3.8],[-.1,-1.3,0]),'','H'],
 [43.7,44.55,f([2.3,-3.4,26],[1.6,-5.0,0],34),f([2.2,-3.4,24.5],[1.6,-4.9,0],34),'','W'],
 [44.55,46.5,f([.1,-1.0,9.6],[-.45,-.6,0]),f([0,-1.0,8.8],[-.45,-.6,0]),'','H'],
 [46.5,49.8,f([7.5,-2.0,18],[2.4,-5.4,0],34),f([7.0,-2.4,16.5],[2.4,-5.4,0],34),'','W'],
 [49.8,DUR+.1,f([1.9,-4.0,29.5],[1.5,-5.3,0],34),WIDE[0],'s','W']];
function pose(t){const k=C.find(c=>t>=c[0]&&t<c[1])||C[C.length-1];const u0=cl((t-k[0])/(k[1]-k[0])),u=k[4]=='s'?ss(u0):lp(u0,ss(u0),.5),m=(a,b)=>a.map((v,i)=>lp(v,b[i],u));
 if(k[5]=='W'){cam.position.copy(V3(m(k[2].p,k[3].p)));cam.up.set(0,1,0);cam.lookAt(V3(m(k[2].l,k[3].l)))}else{WG.updateMatrixWorld(true);
  const p=V3(m(k[2].p,k[3].p)).applyMatrix4(WG.matrixWorld),l=V3(m(k[2].l,k[3].l)).applyMatrix4(WG.matrixWorld);cam.up.copy(new THREE.Vector3(0,1,0).transformDirection(WG.matrixWorld));cam.position.copy(p);cam.lookAt(l)}
 cam.fov=lp(k[2].f,k[3].f,u);cam.updateProjectionMatrix();return k}
// ---------------- overlay
const cvs=document.createElement('canvas');cvs.width=W;cvs.height=H;const g=cvs.getContext('2d');document.body.appendChild(cvs);
const OR='#ff8a2a',YE='#f5c518',GR='#2fb35a',RD='#d8322a';
function tx(s,x,y,z,c,al='left',it=0,wt=800){g.font=`${it?'italic ':''}${wt} ${z}px 'Liberation Sans',sans-serif`;g.textAlign=al;g.textBaseline='alphabetic';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=14;g.shadowOffsetY=3;g.lineJoin='round';g.lineWidth=z*.09;g.strokeStyle='rgba(8,10,14,.55)';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y);g.shadowBlur=0;g.shadowOffsetY=0}
const scr=(p,obj=WG)=>{S.updateMatrixWorld(true);const v=V3(p);if(obj)v.applyMatrix4(obj.matrixWorld);v.project(cam);return[(v.x+1)*W/2,(1-v.y)*H/2]};
const YB=[280,1290];
function tag(t,a,b,s,p,dx,dy,obj=WG){if(t<a||t>b)return;const[x,y]=scr(p,obj),u=out((t-a)/.28);g.globalAlpha=cl((b-t)/.12);g.strokeStyle='#fff';g.lineWidth=5;g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=8;g.beginPath();g.arc(x,y,12,0,7);g.stroke();
 let ty=y+dy;ty=Math.max(YB[0]+80,Math.min(YB[1]-30,ty));const ddy=ty-y;g.beginPath();g.moveTo(x+dx*.06,y+ddy*.06);g.lineTo(x+dx*u,y+ddy*u);g.stroke();g.shadowBlur=0;
 if(u>.7){g.font=`italic 800 62px 'Liberation Sans',sans-serif`;const w=g.measureText(s).width;let X=x+dx;if(dx<0&&X-w<60)X=60+w;if(dx>=0&&X+w>1020)X=1020-w;const Y=ty+(ddy<0?-20:66),x0=dx<0?X-w:X;g.fillStyle='rgba(14,17,22,.85)';g.beginPath();g.roundRect(x0-22,Y-58,w+44,78,20);g.fill();tx(s,X,Y,62,'#fff',dx<0?'right':'left',1)}g.globalAlpha=1}
function pill(t,a,b,s,y,col=OR,ic=0){if(t<a||t>b)return;g.globalAlpha=Math.min(out((t-a)/.2),cl((b-t)/.12));let fz=62;g.font=`italic 800 ${fz}px 'Liberation Sans',sans-serif`;while(g.measureText(s).width+(ic?150:100)>1040&&fz>44){fz-=2;g.font=`italic 800 ${fz}px 'Liberation Sans',sans-serif`}const w=g.measureText(s).width+(ic?150:100);g.fillStyle='rgba(10,12,16,.95)';g.strokeStyle=col;g.lineWidth=5;g.beginPath();g.roundRect(W/2-w/2,y,w,90,45);g.fill();g.stroke();
 if(ic==1){g.fillStyle=GR;g.beginPath();g.arc(W/2-w/2+52,y+45,25,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.moveTo(W/2-w/2+40,y+46);g.lineTo(W/2-w/2+50,y+57);g.lineTo(W/2-w/2+65,y+34);g.stroke()}
 if(ic==2){g.fillStyle=RD;g.beginPath();g.arc(W/2-w/2+52,y+45,25,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.moveTo(W/2-w/2+42,y+35);g.lineTo(W/2-w/2+62,y+55);g.moveTo(W/2-w/2+62,y+35);g.lineTo(W/2-w/2+42,y+55);g.stroke()}
 tx(s,W/2+(ic?30:0),y+45+fz*.36,fz,'#fff','center',1);g.globalAlpha=1}
function big(t,a,b,s,x,y,z,c='#fff'){if(t<a||t>b)return;const u=out((t-a)/.18);g.save();g.globalAlpha=Math.min(1,cl((b-t)/.12));g.translate(x,y);g.scale(.8+.2*u,.8+.2*u);tx(s,0,0,z,c,'center',1,900);g.restore()}
function pop(t,h,s,x,y,z=120,c=YE){if(t<h||t>h+.7)return;const u=(t-h);g.save();g.globalAlpha=cl((.7-u)/.18);g.translate(x,y);g.rotate(-.08);g.scale(.6+.5*out(u/.12),.6+.5*out(u/.12));tx(s,0,0,z,c,'center',1,900);g.restore()}
// curved arrow around an axis point; lab above
function curl(t,a,b,lab,cw,R_=170,ly=-60,c0=[0,0,.3],obj=WG){if(t<a||t>b)return;const[x,y]=scr(c0,obj),u=out((t-a)/.35);g.globalAlpha=cl((b-t)/.15);const s=cw?1:-1,a0=-Math.PI/2-s*1.1,a1=a0+s*2.2*u;g.lineCap='round';for(const[c,w]of[['#1d1b16',30],[YE,20]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,R_,Math.min(a0,a1),Math.max(a0,a1));g.stroke()}
 const ex=x+R_*Math.cos(a1),ey=y+R_*Math.sin(a1),tx_=-Math.sin(a1)*s,ty=Math.cos(a1)*s;g.fillStyle=YE;g.strokeStyle='#1d1b16';g.lineWidth=5;g.beginPath();g.moveTo(ex+tx_*44,ey+ty*44);g.lineTo(ex+Math.cos(a1)*34,ey+Math.sin(a1)*34);g.lineTo(ex-Math.cos(a1)*34,ey-Math.sin(a1)*34);g.closePath();g.stroke();g.fill();if(u>.6&&lab)tx(lab,x,Math.max(YB[0]+70,y-R_+ly),62,'#fff','center',1);g.globalAlpha=1}
// thumb roll: vertical arrow across the worm's front edge (screen space, at worm)
function roll(t,a,b,lab,dir=1,obj=WG){if(t<a||t>b)return;const[x,y]=scr([WX,WY,.5],obj),[x2,y2]=scr([WX,WY+.3,.5],obj);let vx=x2-x,vy=y2-y;const n=Math.hypot(vx,vy)||1;vx/=n;vy/=n;vx*=dir;vy*=dir;const u=out((t-a)/.3),Ln=130+14*Math.sin(t*10);g.globalAlpha=cl((b-t)/.15);
 const sx=x-vx*Ln*u,sy=y-vy*Ln*u,ex=x+vx*Ln*u,ey=y+vy*Ln*u;g.lineCap='round';for(const[c,w]of[['#1d1b16',30],[YE,20]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(sx,sy);g.lineTo(ex,ey);g.stroke()}
 g.fillStyle=YE;g.strokeStyle='#1d1b16';g.lineWidth=5;g.beginPath();g.moveTo(ex+vx*44,ey+vy*44);g.lineTo(ex-vy*34,ey+vx*34);g.lineTo(ex+vy*34,ey-vx*34);g.closePath();g.stroke();g.fill();
 if(u>.6&&lab){const px=-vy,py=vx;const lx=x+px*170*(px>0?1:-1),ly=y+py*170*(px>0?1:-1);tx(lab,Math.max(220,Math.min(860,x+(x<540?230:-230))),Math.max(YB[0]+70,Math.min(YB[1],y-Ln-90)),62,'#fff','center',1)}g.globalAlpha=1}
function arrow(t,a,b,p,d,len=170,lab='',ldx=0,ldy=-40,obj=WG,col=YE){if(t<a||t>b)return;const[x,y]=scr(p,obj),[x2,y2]=scr(p.map((v,i)=>v+d[i]*.3),obj);let vx=x2-x,vy=y2-y;const n=Math.hypot(vx,vy)||1;vx/=n;vy/=n;const u=out((t-a)/.3),Ln=len*(u+.06*Math.sin(t*9));g.globalAlpha=cl((b-t)/.15);
 const sx=x-vx*(Ln+20),sy=y-vy*(Ln+20),ex=x-vx*20,ey=y-vy*20;g.lineCap='round';for(const[c,w]of[['#1d1b16',30],[col,20]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(sx,sy);g.lineTo(ex-vx*20,ey-vy*20);g.stroke()}
 g.fillStyle=col;g.strokeStyle='#1d1b16';g.lineWidth=5;g.beginPath();g.moveTo(ex,ey);g.lineTo(ex-vx*50-vy*34,ey-vy*50+vx*34);g.lineTo(ex-vx*50+vy*34,ey-vy*50-vx*34);g.closePath();g.stroke();g.fill();if(lab&&u>.6)tx(lab,Math.max(200,Math.min(880,sx+ldx)),Math.max(YB[0]+70,Math.min(YB[1],sy+ldy)),58,'#fff','center',1);g.globalAlpha=1}
function gap(t,a,b,p1,p2,lab,obj=WG,col=YE){if(t<a||t>b)return;const[x1,y1]=scr(p1,obj),[x2,y2]=scr(p2,obj);g.globalAlpha=Math.min(out((t-a)/.25),cl((b-t)/.15));g.strokeStyle=col;g.lineWidth=9;g.lineCap='round';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=10;
 const vx=x2-x1,vy=y2-y1,n=Math.hypot(vx,vy)||1,nx=-vy/n*26,ny=vx/n*26;g.beginPath();g.moveTo(x1+nx,y1+ny);g.lineTo(x1-nx,y1-ny);g.moveTo(x2+nx,y2+ny);g.lineTo(x2-nx,y2-ny);g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.shadowBlur=0;const lx=(x1+x2)/2;tx(lab,lx<540?Math.min(lx+60,700):lx-60,(y1+y2)/2+22,64,col,lx<540?'left':'right',1,900);g.globalAlpha=1}
function redX(t,a,b,p,obj=WG){if(t<a||t>b)return;const[x,y]=scr(p,obj),u=out((t-a)/.2);g.globalAlpha=cl((b-t)/.12);g.lineCap='round';const r=70*u;for(const[c,w]of[['#1d1b16',34],[RD,22]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x-r,y-r);g.lineTo(x+r,y+r);g.moveTo(x+r,y-r);g.lineTo(x-r,y+r);g.stroke()}g.globalAlpha=1}
let CAP=[];export function setCaps(c){CAP=c}
function over(t,s,t0){
 // hook: name + claim from frame 0
 big(t,0,3.9,'ADJUSTABLE WRENCH',W/2,250,84,OR);big(t,0,1.88,'THUMB OPENS IT',W/2,370,92);big(t,1.9,3.9,"WEIGHT CAN'T OPEN IT",W/2,370,80,YE);
 roll(t,.2,1.85,'',1);
 arrow(t,2.0,3.85,[0,-4.9,0],[0,-1,0],170,'WEIGHT PULLS',-60,60,KB);tag(t,2.2,3.85,"JAW DOESN'T MOVE",[-.9,.5,.22],-40,330,MJ);tag(t,.3,1.85,'NUT ON A BOLT',[0,0,.37],-60,380,NG);tag(t,.45,1.85,'WHEEL',[WX+.35,WY-.2,.3],230,60);
 // why care
 pill(t,4.2,5.9,'ONE WRENCH, MANY SIZES',300,OR);arrow(t,4.35,5.0,[-1.0,.2,.25],[-1,0,0],160,'',0,0,MJ);arrow(t,5.0,5.8,[-1.0,.2,.25],[1,0,0],160,'',0,0,MJ);
 pill(t,6.05,8.9,'SET LOOSE = SLIPS',300,RD,2);curl(t,6.3,7.55,'TURN',1,260,-60,[0,0,.5],null);pop(t,7.3,'SLIP!',W/2,560,130);
 tag(t,7.75,8.9,'ROUNDED CORNERS',[.35,.35,.36],-80,330,NG);
 // set it
 roll(t,9.3,11.3,'',-1);tag(t,9.45,10.95,'WHEEL',[WX+.35,WY-.2,.3],60,300);gap(t,9.0,10.9,[.5,.1,.3],[-.5-Math.max(.001,Of(t)),.1,.3],'GAP');
 pill(t,11.1,13.4,'SNUG ON THE FLATS, NO GAP',300,GR,1);
 // pull toward the fixed jaw
 tag(t,13.6,16.1,'FIXED JAW',[1.1,.4,.25],80,260);arrow(t,14.0,16.1,[7.0,-.45,.2],[0,1,0],200,'PULL',0,90,HG);tag(t,16.3,19.0,'FIXED JAW',[1.1,.4,.25],60,-300);
 pill(t,13.7,16.1,'PULL TOWARD THE FIXED JAW',300,OR);
 pill(t,16.6,19.0,'SLOW · STEADY · KNUCKLES CLEAR',300,YE,1);
 // how?
 big(t,19.2,22.2,'HOW DOES A WHEEL',W/2,330,96);big(t,19.45,22.2,'HOLD THAT JAW?',W/2,440,96,OR);pill(t,20.1,22.2,'COVER OFF',1240,OR);
 // rack + worm
 tag(t,22.5,24.6,'RACK',[-.9,-1.05,.12],-60,-330,MJ);tag(t,24.75,27.55,'WORM (A SCREW)',[.2,.25,.2],-40,330,WM);
 // one turn one tooth
 curl(t,27.8,30.3,'1 TURN',1,150,-50,[0,0,.3],WM);gap(t,29.95,30.85,[-.42,-1.2,.14],[-.42-P,-1.2,.14],'1 TOOTH',WG);
 pill(t,28.0,30.85,'1 TURN = 1 TOOTH',300,OR);
 // push: jaw shoves the worm sideways into its pin
 arrow(t,31.1,34.9,[-.5,.1,.25],[-1,0,0],200,'PUSH',0,-70,MJ);arrow(t,31.9,35.4,[-.5,0,.32],[-1,0,0],130,'SIDEWAYS',0,-60,WM);
 tag(t,33.3,35.4,'PIN',[-.6,-1.42,.07],60,-300,WG);
 if(t>31.1&&t<39.4){g.globalAlpha=Math.min(out((t-31.1)/.2),cl((39.4-t)/.12));g.fillStyle='rgba(10,12,16,.8)';g.beginPath();g.font="italic 800 52px 'Liberation Sans',sans-serif";const mw=g.measureText('MOTION EXAGGERATED').width;g.roundRect(W/2-mw/2-26,172,mw+52,76,34);g.fill();tx('MOTION EXAGGERATED',W/2,228,52,'#fff','center',1,800);g.globalAlpha=1}
 // flat thread, friction wins
 tag(t,35.6,37.9,'FLAT THREAD',[0,.29,.1],50,-320,WM);curl(t,36.4,37.9,'',1,150,-50,[0,0,.3],WM);redX(t,36.8,37.9,[0,0,.3],WM);
 pill(t,36.7,37.9,"PUSH WON'T SPIN IT",300,OR);pill(t,38.0,40.3,'HOLDS ITS SIZE',300,GR,1);
 // joke: only the thumb
 roll(t,40.7,42.7,'ONLY YOUR THUMB',-1);
 // worn + cheater
 pill(t,43.8,46.4,'JAW SLIDES OPEN? RETIRE IT',1180,RD,2);gap(t,44.85,46.4,[-.5,.1,.3],[-.5-Math.max(.001,Of(t)),.1,.3],'GAP',WG,RD);arrow(t,44.7,46.4,[-1.35,.2,.25],[-1,0,0],150,'OPENING',-40,120,MJ,RD);
 pill(t,46.6,49.7,'NO PIPE OVER THE HANDLE',300,RD,2);redX(t,47.7,49.7,[6.4,0,.7],HG);pill(t,48.3,49.7,'IT CAN SNAP THE JAW',412,RD,2);
 // loop
 big(t,50.0,DUR+1,'ADJUSTABLE WRENCH',W/2,250,84,OR);roll(t,51.4,DUR+1,'',1);
 let c=null;for(const x of CAP)if(t0>=x[0]-.02&&t0<x[1])c=x;if(c){g.font="800 72px 'Liberation Sans',sans-serif";const w=g.measureText(c[2]).width+70;g.fillStyle='rgba(10,12,16,.55)';g.beginPath();g.roundRect(W/2-w/2,1380,w,100,30);g.fill();tx(c[2],W/2,1452,72,'#fff','center',0,800)}}
const KN=[[0.0,0],[4.056,4.053],[8.541,8.987],[13.079,13.551],[18.918,19.16],[22.214,22.324],[27.27,27.651],[30.635,30.973],[35.228,35.504],[40.599,40.438],[43.886,43.762],[50.188,50.054],[54.0,53.0]];
function warp(o){for(let i=1;i<KN.length;i++)if(o<KN[i][0]){const[a,b]=KN[i-1],[c,d]=KN[i];return b+(o-a)/(c-a)*(d-b)}return 53.0}
const C1=new THREE.Color('#737a80'),C2=new THREE.Color('#50565b'),J1=new THREE.Color('#7b8288'),J2=new THREE.Color('#565c61');
export function seek(t0){const t=warp(t0);const s=state(t);pose(t);{const k=cl((cam.position.distanceTo(WG.position)-8)/10);M.chrome.color.copy(C1).lerp(C2,k);M.jaw.color.copy(J1).lerp(J2,k);M.chrome.envMapIntensity=lp(.45,.22,k);M.jaw.envMapIntensity=lp(.5,.25,k)}r.shadowMap.autoUpdate=true;draw();g.clearRect(0,0,W,H);g.drawImage(r.domElement,0,0);const v=g.createRadialGradient(W/2,H*.48,H*.3,W/2,H*.5,H*.72);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=v;g.fillRect(0,0,W,H);over(t,s,t0)}
window.isBlur=t=>false;window.OPENER={DURATION:54.0,seek,setCaps,jpg:()=>cvs.toDataURL('image/jpeg',.93),ready:true};
