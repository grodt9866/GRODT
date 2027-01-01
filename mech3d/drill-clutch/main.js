import {r,S,cam,THREE,W,H,D,M,add,box,cyl,steel,cv,wear,draw} from './base.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
r.localClippingEnabled=true;
const DUR=58.4,PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lp=(a,b,u)=>a+(b-a)*u,out=x=>1-Math.pow(1-cl(x),3);
const MODE=window.MODE||'';
let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const V3=(...a)=>new THREE.Vector3(...(a.length==1?a[0]:a));
// ---------------- clipping planes
const PW=new THREE.Plane(new THREE.Vector3(0,0,-1),1e4);// wall section (keep z<=0 when active)
const PB=new THREE.Plane(new THREE.Vector3(0,0,-1),1e4);// drill back half
const PF=new THREE.Plane(new THREE.Vector3(0,0,1),1e4);// flying front half
// ---------------- materials
const paperT=cv(1024,1024,(g,w,h)=>{g.fillStyle='#dcd6c8';g.fillRect(0,0,w,h);for(let i=0;i<14000;i++){const v=185+rnd()*50|0;g.fillStyle=`rgba(${v},${v-4},${v-14},.4)`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2)}
 for(let i=0;i<30;i++){const x=rnd()*w,y=rnd()*h,R=40+rnd()*120,q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,'rgba(150,140,120,.12)');q.addColorStop(1,'rgba(150,140,120,0)');g.fillStyle=q;g.fillRect(x-R,y-R,2*R,2*R)}});paperT.colorSpace=THREE.SRGBColorSpace;paperT.repeat.set(.025,.025);
const grainT=cv(256,1024,(g,w,h)=>{g.fillStyle='#d2a86c';g.fillRect(0,0,w,h);for(let i=0;i<70;i++){const x=rnd()*w,a=3+rnd()*9,p=rnd()*6;g.strokeStyle=rnd()>.5?`rgba(135,85,38,${.15+rnd()*.3})`:`rgba(245,215,160,${.15+rnd()*.25})`;g.lineWidth=1+rnd()*3;g.beginPath();for(let y=0;y<=h;y+=16)g.lineTo(x+Math.sin(y/150+p)*a,y);g.stroke()}});grainT.colorSpace=THREE.SRGBColorSpace;grainT.repeat.set(.6,.05);
M.dry=new THREE.MeshStandardMaterial({map:paperT,roughness:.95,clippingPlanes:[PW],side:THREE.DoubleSide});
M.stud=new THREE.MeshStandardMaterial({map:grainT,roughness:.85,clippingPlanes:[PW]});
M.cutY=new THREE.MeshStandardMaterial({color:'#f07a1f',roughness:.6});M.cutW=new THREE.MeshStandardMaterial({color:'#f07a1f',roughness:.6,clippingPlanes:[PW]});
const orangeP={color:'#e2570f',roughness:.42,clearcoat:.45,clearcoatRoughness:.3,roughnessMap:wear,bumpMap:wear,bumpScale:.3};
const blackP={color:'#26282c',roughness:.7,metalness:.05,bumpMap:wear,bumpScale:.6};
const mk=(P,clip,side=THREE.FrontSide,phys=1)=>phys?new THREE.MeshPhysicalMaterial({...P,clippingPlanes:clip,side}):new THREE.MeshStandardMaterial({...P,clippingPlanes:clip,side});
const MB={or:mk(orangeP,[PB]),bk:mk(blackP,[PB],THREE.FrontSide,0),in:new THREE.MeshStandardMaterial({color:'#3a3e44',roughness:.7,side:THREE.BackSide,clippingPlanes:[PB]})};
const MF={or:mk(orangeP,[PF]),bk:mk(blackP,[PF],THREE.FrontSide,0),in:new THREE.MeshStandardMaterial({color:'#3a3e44',roughness:.7,side:THREE.BackSide,clippingPlanes:[PF]})};
const stl=(c,ro)=>steel(c,ro,{clippingPlanes:[PB],side:THREE.DoubleSide,bumpScale:.15});
M.ring=stl('#b9c0c7',.32);M.gear=stl('#cfd5da',.3);M.sun=steel('#e0b04a',.3,{clippingPlanes:[PB],side:THREE.DoubleSide,bumpScale:.1});M.ball=steel('#f2f5f8',.08,{bumpScale:0});M.spr=steel('#d9dee3',.22,{bumpScale:0});
M.plate=stl('#4a5057',.55);M.can=stl('#8c949b',.45);M.copperW=steel('#c8743c',.4,{clippingPlanes:[PB]});M.shaft=stl('#aab1b8',.35);
M.chuck=new THREE.MeshStandardMaterial({color:'#1d1f22',roughness:.55,metalness:.3,bumpMap:wear,bumpScale:.4});
M.bit=steel('#bfc5ca',.3,{bumpScale:.1});M.screw=steel('#3a3d42',.45,{bumpScale:.2});M.twist=steel('#d8b25a',.32,{bumpScale:.1});
M.glove=new THREE.MeshStandardMaterial({color:'#b98a52',roughness:.85,bumpMap:wear,bumpScale:1.2});M.sleeve=new THREE.MeshStandardMaterial({color:'#33404f',roughness:.92,bumpMap:wear,bumpScale:1.6});
M.cable=new THREE.MeshStandardMaterial({color:'#e8c227',roughness:.6});M.pipe=steel('#c97a45',.38);M.wire=new THREE.MeshStandardMaterial({color:'#333',roughness:.6});
// ---------------- wall: drywall (x -.5..0) on studs, hole for the wires/pipes shot
S.add(new THREE.HemisphereLight('#e6eef5','#3a3530',.45));
const fill=new THREE.PointLight('#ffe9d0',60,60,1.5);fill.position.set(14,8,18);S.add(fill);
const fill2=new THREE.PointLight('#cfe0ff',25,40,1.6);fill2.position.set(6,10,-6);S.add(fill2);
const HZ0=.9,HZ1=15.1,HY0=-20,HY1=-9,ZE=-1.25;// hole in the bay z 3..14.5
box(S,M.dry,-.5,0,-40,40,ZE,HZ0);box(S,M.dry,-.5,0,-40,40,HZ1,40);box(S,M.cutW,-.5,0,-40,40,ZE-.02,ZE);box(S,M.dry,-.5,0,-40,HY0,HZ0,HZ1);box(S,M.dry,-.5,0,HY1,40,HZ0,HZ1);
const PATCH=box(S,M.dry,-.5,0,HY0,HY1,HZ0,HZ1);
{const mud=new THREE.MeshStandardMaterial({color:'#efece4',roughness:.9,clippingPlanes:[PW]});box(S,mud,0,.01,-40,40,22.5,25.5);box(S,mud,0,.01,22.5,25.5,ZE,40);
 
 for(const[y,z]of[[-24,16],[0,16],[16,16],[16,0],[12,0],[-24,0],[0,32]]){const d=add(S,new THREE.CircleGeometry(.5,24),mud,.007,y,z);d.rotation.y=PI/2;d.castShadow=false}}
const HOLE=new THREE.Group();S.add(HOLE);
for(const[y0,y1,z0,z1]of[[HY0-.15,HY0,HZ0,HZ1],[HY1,HY1+.15,HZ0,HZ1],[HY0,HY1,HZ0-.15,HZ0],[HY0,HY1,HZ1,HZ1+.15]])box(HOLE,M.cutY,-.5,.012,y0,y1,z0,z1);
for(const z of[0,16,32])box(S,M.stud,-4,-.5,-40,40,z-.75,z+.75);
box(S,new THREE.MeshStandardMaterial({color:'#5b5f63',roughness:.9}),-4.6,-4,-40,40,ZE,40);box(S,M.cutW,-4.6,-4,-40,40,ZE-.02,ZE);// back sheathing (dark)
// wires + pipe in the open bay
{const c=add(HOLE,new THREE.CylinderGeometry(.2,.2,80,16),M.cable,-2.3,0,5.2);const p=add(HOLE,new THREE.CylinderGeometry(.42,.42,80,24),M.pipe,-2.2,0,10.4);
 for(const y of[-17,-11]){const s=add(HOLE,new THREE.TorusGeometry(.26,.05,8,16,PI),steel('#cfd3d6',.4),-2.3,y,5.2);s.rotation.y=PI/2;s.rotation.z=PI/2}}
HOLE.visible=false;
// ---------------- section cap plane (z=0) showing drywall + stud cut, with holes where the screws are
const SCV=document.createElement('canvas');SCV.width=440;SCV.height=1800;const sg=SCV.getContext('2d');const secT=new THREE.CanvasTexture(SCV);secT.colorSpace=THREE.SRGBColorSpace;
const SX0=-4,SX1=.4,SY0=-9,SY1=9,PPU=100;// canvas px per unit
const SEC=add(S,new THREE.PlaneGeometry(SX1-SX0,SY1-SY0),new THREE.MeshStandardMaterial({map:secT,roughness:.9,transparent:true,alphaTest:.5,side:THREE.DoubleSide}),(SX0+SX1)/2,0,0);SEC.castShadow=false;SEC.visible=false;
const SPK=[];for(let i=0;i<900;i++)SPK.push([rnd(),rnd(),rnd()]);
const GR=[];for(let i=0;i<40;i++)GR.push([rnd(),rnd()*6,2+rnd()*6,rnd()]);
function secDraw(scr){const g=sg,w=SCV.width,h=SCV.height,X=x=>(x-SX0)*PPU,Y=y=>(SY1-y)*PPU;g.clearRect(0,0,w,h);
 // stud
 g.fillStyle='#cf9f60';g.fillRect(X(-4),0,X(-.5)-X(-4),h);for(const[a,b,c,d]of GR){g.strokeStyle=d>.5?'rgba(135,85,38,.45)':'rgba(245,215,160,.45)';g.lineWidth=c;g.beginPath();for(let y=0;y<=h;y+=20)g.lineTo(X(-4)+a*(X(-.5)-X(-4))+Math.sin(y/120+b)*5,y);g.stroke()}
 // gypsum core
 g.fillStyle='#f1efe9';g.fillRect(X(-.5),0,X(0)-X(-.5),h);for(const[a,b,c]of SPK){g.fillStyle=`rgba(150,145,135,${.2+c*.3})`;g.fillRect(X(-.5)+a*(X(0)-X(-.5)),b*h,2,2)}
 g.fillStyle='#9a7a4e';g.fillRect(X(-.5)-1,0,4,h);// back paper
 for(const s of scr){const yc=Y(s.y),hx=X(s.dh),R=.16*PPU,r0=.072*PPU;
  // face paper line, broken at a torn screw
  g.fillStyle='#fbfaf6';if(s.torn){g.fillRect(X(0)-6,0,7,yc-R-14);g.fillRect(X(0)-6,yc+R+14,7,h-(yc+R+14));g.strokeStyle='#fbfaf6';g.lineWidth=3;for(const k of[-1,1]){for(let j=0;j<5;j++){g.beginPath();g.moveTo(X(0)-3,yc+k*(R+14-j*3));g.lineTo(X(0)-14-j*4,yc+k*(R+6-j*4));g.stroke()}}
   g.fillStyle='rgba(120,110,95,.5)';g.fillRect(hx,yc-R-10,X(0)-hx,2*R+20)}
  else{g.fillRect(X(0)-6,0,7,h)}
  // cut-out where the screw is (transparent): head + shank
  g.save();g.globalCompositeOperation='destination-out';g.beginPath();g.moveTo(hx+2,yc-R-2);g.lineTo(hx+2,yc+R+2);g.lineTo(hx-.12*PPU,yc+r0+2);g.lineTo(X(s.dh-1.12),yc+r0+2);g.lineTo(X(s.dh-1.27),yc);g.lineTo(X(s.dh-1.12),yc-r0-2);g.lineTo(hx-.12*PPU,yc-r0-2);g.closePath();g.fill();g.restore();
  // paper stays over a set screw: thin line in front of the head
  if(!s.torn&&s.dh<-.01){g.fillStyle='#fbfaf6';g.fillRect(X(0)-6,yc-R-4,7,2*R+8)}}
 secT.needsUpdate=true}
// ---------------- screws (head top at local x=0, axis -x into the wall)
function mkScrew(){const G=new THREE.Group();const h=new THREE.CylinderGeometry(.16,.072,.12,32);h.rotateZ(PI/2);add(G,h,M.screw,-.06,0,0);
 const top=new THREE.CylinderGeometry(.16,.16,.015,32);top.rotateZ(PI/2);add(G,top,M.screw,-.0075,0,0);
 const rc=new THREE.MeshStandardMaterial({color:'#0c0d0f',roughness:.8});box(G,rc,-.005,.004,-.1,.1,-.025,.025);box(G,rc,-.005,.004,-.025,.025,-.1,.1);
 const sh=new THREE.CylinderGeometry(.068,.068,1.0,20);sh.rotateZ(PI/2);add(G,sh,M.screw,-.62,0,0);const tp=new THREE.ConeGeometry(.068,.15,20);tp.rotateZ(PI/2);add(G,tp,M.screw,-1.195,0,0);
 const pts=[];for(let i=0;i<=400;i++){const u=i/400,x=-.15-u*1.02,a=u*1.02/.09*2*PI;pts.push(V3(x,.078*Math.cos(a),.078*Math.sin(a)))}add(G,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),400,.013,5),M.screw);
 S.add(G);return G}
const SA=mkScrew(),SB=mkScrew(),SC=mkScrew();const YA=0,YB=5,YC=-5,YJ=-11;
const setScrew=(G,y,dh)=>{G.position.set(dh,y,0);G.rotation.x=dh/.09*2*PI};
// torn paper decal at B (non-section view)
const tornT=cv(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<70;i++){const a=rnd()*6.28,R0=30+rnd()*10,R1=46+rnd()*40;g.strokeStyle=`rgba(${120+rnd()*40|0},${95+rnd()*30|0},70,.9)`;g.lineWidth=2+rnd()*4;g.beginPath();g.moveTo(128+R0*Math.cos(a),128+R0*Math.sin(a));g.lineTo(128+R1*Math.cos(a+rnd()*.2),128+R1*Math.sin(a+rnd()*.2));g.stroke()}g.fillStyle='rgba(90,75,55,.85)';g.beginPath();g.arc(128,128,34,0,7);g.fill()});
const TORN=add(S,new THREE.PlaneGeometry(.75,.75),new THREE.MeshStandardMaterial({map:tornT,transparent:true,depthWrite:false,roughness:1}),.004,YB,0);TORN.rotation.y=PI/2;TORN.castShadow=false;
// ---------------- the drill. TW = pose pivot at the bit tip; local +x runs back toward the motor
export const TW=new THREE.Group();S.add(TW);const T=new THREE.Group();TW.add(T);const CV=new THREE.Group();TW.add(CV);
const lathe=(pts,seg=64)=>{const g=new THREE.LatheGeometry(pts.map(([rr,x])=>new THREE.Vector2(rr,x)),seg);g.rotateZ(-PI/2);return g};
// chuck (spins) + bit
const CH=new THREE.Group();T.add(CH);
{const rib=cv(512,64,(g,w,h)=>{g.fillStyle='#777';g.fillRect(0,0,w,h);g.fillStyle='#333';for(let i=0;i<48;i++)g.fillRect(i*w/48,0,4,h)});rib.repeat.set(1,1);
 const cm=new THREE.MeshStandardMaterial({color:'#1d1f22',roughness:.55,metalness:.3,bumpMap:rib,bumpScale:2});
 add(CH,lathe([[0,2.0],[.32,2.0],[.46,2.15],[.6,2.6],[.6,2.62],[.72,3.1],[.75,3.9],[.55,4.0],[0,4.0]]),cm);
 const ring=new THREE.CylinderGeometry(.605,.605,.08,48);ring.rotateZ(PI/2);add(CH,ring,steel('#8f979e',.4),2.62,0,0);
 for(let k=0;k<3;k++){const j=box(CH,steel('#9aa1a8',.4),1.98,2.1,-.04,.04,.13,.26);j.position.applyAxisAngle(V3(1,0,0),k*2*PI/3);j.rotation.x=k*2*PI/3}}
const BIT=new THREE.Group();CH.add(BIT);
{const hx=new THREE.CylinderGeometry(.13,.13,1.65,6);hx.rotateZ(PI/2);add(BIT,hx,M.bit,1.2,0,0);const tp=new THREE.ConeGeometry(.13,.38,4);tp.rotateZ(PI/2);add(BIT,tp,M.bit,.19,0,0);const nk=new THREE.CylinderGeometry(.09,.13,.2,12);nk.rotateZ(PI/2);add(BIT,nk,M.bit,.46,0,0)}
const TBIT=new THREE.Group();CH.add(TBIT);TBIT.visible=false;
{const sh=new THREE.CylinderGeometry(.15,.15,1.4,16);sh.rotateZ(PI/2);add(TBIT,sh,M.twist,1.3,0,0);const pts=[];for(let i=0;i<=200;i++){const u=i/200,x=-1.2+u*1.8;pts.push(V3(x,.1*Math.cos(u*12),.1*Math.sin(u*12)))}
 add(TBIT,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),200,.06,6),M.twist);const c=new THREE.CylinderGeometry(.08,.08,1.8,12);c.rotateZ(PI/2);add(TBIT,c,M.twist,-.3,0,0)}
// collar with numbers (turns to set). slot k (1..15, 16 = drill icon)
const NS=16,slotAng=k=>(k-1)*2*PI/NS;
const colT=cv(1024,256,(g,w,h)=>{g.fillStyle='#2a2c30';g.fillRect(0,0,w,h);g.fillStyle='#1c1d20';for(let i=0;i<64;i++)g.fillRect(i*w/64,0,5,40);for(let i=0;i<64;i++)g.fillRect(i*w/64,h-40,5,40);
 for(let k=1;k<=NS;k++){const u=slotAng(k)/(2*PI),x=u*w;g.save();g.translate(x,h/2);g.rotate(PI/2);g.fillStyle='#ffffff';g.textAlign='center';g.textBaseline='middle';
  if(k<NS){g.font=`900 ${k<10?64:56}px Liberation Sans`;g.fillText(String(k),0,0)}else{g.fillStyle='#f5c518';g.beginPath();g.roundRect(-52,-9,30,18,4);g.fill();g.fillRect(-24,-15,56,30);g.beginPath();g.moveTo(32,-15);g.lineTo(50,0);g.lineTo(32,15);g.fill();g.strokeStyle='#1c1d20';g.lineWidth=5;for(let i=0;i<5;i++){g.beginPath();g.moveTo(-22+i*11,15);g.lineTo(-12+i*11,-15);g.stroke()}}
  g.restore()}});colT.colorSpace=THREE.SRGBColorSpace;colT.wrapS=THREE.RepeatWrapping;
const COL=new THREE.Group();T.add(COL);const COLF=new THREE.Group();CV.add(COLF);
{const g=new THREE.CylinderGeometry(1.0,1.0,.8,96,1,true);g.rotateZ(PI/2);add(COL,g,new THREE.MeshStandardMaterial({map:colT,roughness:.6,clippingPlanes:[PB]}),4.4,0,0);add(COL,g,MB.in,4.4,0,0);
 add(COLF,g,new THREE.MeshStandardMaterial({map:colT,roughness:.6,clippingPlanes:[PF]}),4.4,0,0);add(COLF,g,MF.in,4.4,0,0);
 for(const[par,m]of[[COL,MB.bk],[COLF,MF.bk]]){const f=new THREE.RingGeometry(.5,1.0,64);f.rotateY(-PI/2);add(par,f,new THREE.MeshStandardMaterial({color:'#2a2c30',roughness:.6,clippingPlanes:m.clippingPlanes,side:THREE.DoubleSide}),4.0,0,0)}}
// housing: nose + motor (back copy in T, front copy in CV)
const HOUSE=[[.5,4.8],[.92,4.8],[.95,4.95],[1.0,5.3],[1.04,6.3],[1.12,6.5],[1.18,7.2],[1.2,9.5],[1.1,10.1],[.75,10.45],[0,10.55]];
for(const[par,m]of[[T,MB],[CV,MF]]){const g=lathe(HOUSE,72);add(par,g,m.or);const gi=lathe(HOUSE.map(([a,b])=>[a*.93,b]),72);add(par,gi,m.in);
 const band=lathe([[1.13,6.55],[1.2,6.6],[1.22,7.0],[1.2,7.05]],72);add(par,band,m.bk);
 for(let i=0;i<5;i++){const v=box(par,m.bk,8.3+i*.28,8.42+i*.28,-.35,.35,1.16,1.22);v.visible=par===CV||true}}
// arrow mark on top of the nose (points at the collar number)
{const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(.3,-.18);s.lineTo(.3,.18);s.closePath();const g=new THREE.ShapeGeometry(s);const a=add(T,g,new THREE.MeshStandardMaterial({color:'#f5c518',roughness:.5,side:THREE.DoubleSide}),4.84,0,1.0)}
// handle, trigger, battery (outside the cutaway)
const HND=new THREE.Group();T.add(HND);
{const hg=new RoundedBoxGeometry(1.55,6.0,1.3,4,.5);const h=add(HND,hg,new THREE.MeshPhysicalMaterial({...blackP}),9.0,-3.7,0);h.rotation.z=-.2;
 const top=new RoundedBoxGeometry(2.2,1.2,1.4,4,.45);add(HND,top,new THREE.MeshPhysicalMaterial({...orangeP}),8.9,-1.05,0);
 const trg=new RoundedBoxGeometry(.45,.9,.5,3,.18);const tr=add(HND,trg,new THREE.MeshStandardMaterial({color:'#d9dde0',roughness:.5}),7.78,-2.15,0);tr.rotation.z=-.2;
 const fw=new THREE.CylinderGeometry(.16,.16,1.6,16);fw.rotateX(PI/2);add(HND,fw,new THREE.MeshStandardMaterial({color:'#3a3e44',roughness:.5}),8.2,-1.45,0);
 const bat=new RoundedBoxGeometry(5.2,2.0,3.0,4,.35);add(HND,bat,new THREE.MeshPhysicalMaterial({...blackP}),9.6,-7.55,0);
 const bt=new RoundedBoxGeometry(4.8,.35,2.8,3,.12);add(HND,bt,new THREE.MeshPhysicalMaterial({...orangeP}),9.6,-6.45,0);
 const foot=new RoundedBoxGeometry(2.6,.7,1.8,3,.3);add(HND,foot,new THREE.MeshPhysicalMaterial({...blackP}),9.7,-6.25,0);
 for(let i=0;i<4;i++)box(HND,new THREE.MeshStandardMaterial({color:i<3?'#3fdc6a':'#333',emissive:i<3?'#1f9a3a':'#000',emissiveIntensity:.6}),7.3+i*.35,7.55+i*.35,-6.55,-6.5,1.35,1.42);
 // glove: palm behind the handle, thumb on the near side, fingers round the front, index on the trigger
 const gl=M.glove;const cap=(p,a,b,rr)=>{const A=V3(a),B=V3(b),L=A.distanceTo(B);const g=new THREE.CapsuleGeometry(rr,L,6,14);const o=add(p,g,gl);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V3(0,1,0),B.clone().sub(A).normalize());return o};
 const palm=new RoundedBoxGeometry(1.2,2.6,1.9,4,.5);const pm=add(HND,palm,gl,10.0,-3.3,0);pm.rotation.z=-.2;
 cap(HND,[9.9,-2.1,.75],[8.9,-2.3,1.05],.27);cap(HND,[8.9,-2.3,1.05],[8.1,-2.75,.95],.25);// thumb
 for(let i=0;i<3;i++){const y=-3.1-i*.62,xf=7.95+(i*.62)*.2;cap(HND,[9.6+i*.12,y,.86],[8.45+i*.12,y-.05,.86],.27);cap(HND,[8.45+i*.12,y-.05,.86],[xf,y-.08,.2],.26);cap(HND,[xf,y-.08,.2],[xf+.15,y-.1,-.5],.25)}
 cap(HND,[9.5,-2.45,.8],[8.35,-2.3,.7],.26);cap(HND,[8.35,-2.3,.7],[7.55,-2.2,.15],.24);// index on trigger
 const cuff=new THREE.CylinderGeometry(1.02,.98,1.3,24);const cf=add(HND,cuff,gl,11.0,-4.15,.05);cf.rotation.z=-2.02;
 const sl=new THREE.CylinderGeometry(1.45,1.12,9,24);const so=add(HND,sl,M.sleeve,15.6,-6.35,.05);so.rotation.z=-2.02}
// ---------------- inside: output shaft, carrier, planets, sun, ring gear with bumps, balls, springs, washer, motor
function gearShape(Z,rp,internal){const m=2*rp/Z,ra=internal?rp-m:rp+m,rf=internal?rp+1.25*m:rp-1.25*m,s=new THREE.Shape(),pts=[];
 for(let k=0;k<Z;k++){const c=k*2*PI/Z,hw=PI/Z;const A=[[rf,c-hw],[rf,c-hw*.55],[ra,c-hw*.28],[ra,c+hw*.28],[rf,c+hw*.55]];for(const[rr,a]of A)pts.push(new THREE.Vector2(rr*Math.cos(a),rr*Math.sin(a)))}
 if(!internal){s.setFromPoints(pts);return s}const o=new THREE.Shape();o.absarc(0,0,.9,0,2*PI);const hp=new THREE.Path();hp.setFromPoints(pts.reverse());o.holes.push(hp);return o}
const gearGeo=(Z,rp,L,internal)=>{const g=new THREE.ExtrudeGeometry(gearShape(Z,rp,internal),{depth:L,bevelEnabled:false,curveSegments:8});g.rotateY(PI/2);return g};// extrude along +x
const Zs=9,Zp=18,Zr=45,RX0=5.38,RX1=5.92;
const RING=new THREE.Group();RING.position.x=RX0;T.add(RING);add(RING,gearGeo(Zr,.75,RX1-RX0,true),M.ring);
const NB=10,RB=.83,BR=.07;const BUMPS=[];for(let k=0;k<NB;k++){const b=add(RING,new THREE.SphereGeometry(.055,16,10,0,2*PI,0,PI/2),M.ring);b.rotation.z=PI/2;b.position.set(0,RB*Math.cos(k*2*PI/NB),RB*Math.sin(k*2*PI/NB));BUMPS.push(b)}
const SUN=new THREE.Group();SUN.position.x=RX0+.06;T.add(SUN);add(SUN,gearGeo(Zs,.15,.42,false),M.sun);
const CAR=new THREE.Group();T.add(CAR);{const d=new THREE.CylinderGeometry(.56,.56,.07,40);d.rotateZ(PI/2);add(CAR,d,M.plate,RX0-.05,0,0);const s=new THREE.CylinderGeometry(.2,.2,RX0-4.0,20);s.rotateZ(PI/2);add(CAR,s,M.shaft,(RX0+4.0)/2-.05,0,0)}
const PL=[];for(let i=0;i<3;i++){const P=new THREE.Group();T.add(P);add(P,gearGeo(Zp,.3,.42,false),M.gear);const pin=new THREE.CylinderGeometry(.05,.05,.5,10);pin.rotateZ(PI/2);add(P,pin,M.shaft,.2,0,0);P.position.x=RX0+.06;PL.push(P)}
const SH=new THREE.CylinderGeometry(.07,.07,1.2,12);SH.rotateZ(PI/2);add(SUN,SH,M.shaft,.9,0,0);
{const can=new THREE.CylinderGeometry(.82,.82,3.0,40,1,false);can.rotateZ(PI/2);add(T,can,M.can,7.9,0,0);const w=new THREE.CylinderGeometry(.84,.84,.5,40);w.rotateZ(PI/2);add(T,w,M.copperW,6.7,0,0)}
// ball plate (fixed) and balls + springs at 5 angles on the back half
const PLATE=lathe([[.7,5.16],[.96,5.16],[.96,5.3],[.7,5.3]],64);add(T,PLATE,M.plate);
const BA=[0,1,2,3,4].map(k=>PI+k*PI/4);// angles about x measured from +z toward +y; these sit at z<=0
const yz=(a,R)=>[R*Math.sin(a),R*Math.cos(a)];
const BALLS=BA.map(a=>{const b=add(T,new THREE.SphereGeometry(BR,24,16),M.ball);const[y,z]=yz(a,RB);b.position.set(0,y,z);return b});
const sprG=(()=>{const pts=[];const N=7;for(let i=0;i<=N*24;i++){const u=i/(N*24),a=u*N*2*PI;pts.push(V3(u,.055*Math.cos(a),.055*Math.sin(a)))}return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),N*24,.014,6)})();
const SPR=BA.map(a=>{const s=add(T,sprG,M.spr);const[y,z]=yz(a,RB);s.position.set(0,y,z);return s});
const WASH=add(T,lathe([[.72,0],[.95,0],[.95,.06],[.72,.06]],64),M.plate);
// ---------------- kinematics
const SET=[[0,8],[4.5,16],[13.6,8],[13.7,2,.5],[15.96,2],[16.0,14,.5],[18.6,2],[19.45,3,.2],[20.05,4,.2],[20.65,5,.2],[21.25,6,.2],[23.2,6],[23.3,16,.55],[31.7,8],[49.8,4],[49.9,14,.8],[54.3,8]];
function setting(t){let v=SET[0][1];for(let i=1;i<SET.length;i++){const[t0,k,d]=SET[i];if(t<t0)break;const prev=v;v=d?lp(prev,k,ss((t-t0)/d)):k}return v}
// chuck speed (rad/s, visual), ring slip speed
const spinI=[[0,1.1,14],[4.9,6.9,18],[14.6,15.2,10],[19.6,19.95,10],[20.2,20.55,10],[20.8,21.15,10],[21.4,21.62,10],[27.0,27.85,16],[35.2,41.9,4],[41.9,42.9,1.5],[55.2,56.2,12]];
const slipI=[[1.1,1.85,7],[15.2,15.9,7],[18.6,19.4,7],[19.95,20.15,7],[20.55,20.75,7],[21.15,21.35,7],[21.62,21.9,7],[42.9,46.45,.55],[46.45,49.7,.55],[56.2,57.2,7]];
const sp=(L,t)=>{for(const[a,b,v]of L)if(t>=a&&t<b)return v*cl((t-a)/.08)*cl((b-t)/.08);return 0};
const TB=[];{let c=0,rg=0;for(let i=0;i<=DUR*200+10;i++){const t=i/200;TB.push([c,rg]);c+=-sp(spinI,t)/200;rg+=sp(slipI,t)/200}}
const angs=t=>{const i=cl(t*200,0,TB.length-2),i0=Math.floor(i),f=i-i0;return[lp(TB[i0][0],TB[i0+1][0],f),lp(TB[i0][1],TB[i0+1][1],f)]};
const bump=a=>{const f=((a*NB/(2*PI))%1+1)%1;const d=Math.abs(f-.5)*2;return .055*Math.pow(ss(cl((d-.55)/.45)),1)};// 0 in the valley between bumps
// screw depths (dh = head above the face; -.03 = just under the paper)
const K=(t,pts)=>{if(t<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++)if(t<pts[i][0])return lp(pts[i-1][1],pts[i][1],ss((t-pts[i-1][0])/(pts[i][0]-pts[i-1][0])));return pts[pts.length-1][1]};
const dhA=t=>K(t,[[0,.55],[1.1,-.03],[54,-.03],[54.01,.55],[55.2,.55],[56.2,-.03]]);
const dhB=t=>K(t,[[4.9,.55],[6.9,-.26]]);
const dhC=t=>K(t,[[14.6,.55],[15.2,.34],[19.6,.34],[19.95,.24],[20.2,.24],[20.55,.13],[20.8,.13],[21.15,.02],[21.4,.02],[21.62,-.03]]);
// where the drill is: [target screw y, tip x offset, which bit]
function drillPose(t){const tip=(dh)=>dh;if(t<4.5)return[YA,dhA(t)];if(t<6.9)return[YB,dhB(t)];if(t<9.6)return[YB,dhB(t)+ss((t-7.1)/1.2)*7];if(t<13.6)return[YB,7];if(t<23.2)return[YC,dhC(t)+(t>=22.0&&t<23.2?0:0)];if(t<26.8)return[YC,-.03];if(t<31.7)return[YJ,-1.6+ss((t-26.8)/1.0)*.9-(t>27.8?.0:0)];if(t<54.3)return[YA,-.03];return[YA,dhA(t)]}
const TWIST=t=>t<27.8?0:t<28.25?out((t-27.8)/.45)*.75:t<29.3?.75-ss((t-28.6)/.7)*.75:0;
const COVER=t=>t<33.95?0:t<54.3?ss((t-33.95)/.9):1-ss((t-54.3)/.7);
function state(t){const[ca,ra]=angs(t);const set=setting(t);
 setScrew(SA,YA,dhA(t));setScrew(SB,YB,t<4.9?.55:dhB(t));setScrew(SC,YC,t<14.6?.55:dhC(t));
 SB.visible=t>=4.5;SC.visible=t>=13.6;TORN.visible=t>=6.5&&t<13.6;TORN.scale.setScalar(.6+.4*ss((t-6.5)/.4));
 const[py,px]=drillPose(t);TW.position.set(px,py,0);TW.rotation.x=-TWIST(t);
 const jam=t>=26.8&&t<31.7;TBIT.visible=jam;BIT.visible=!jam;
 CH.rotation.x=ca;COL.rotation.x=slotAng(set);COLF.rotation.x=COL.rotation.x;
 // planetary: carrier ca, ring ra; sun + planets follow
 const s=(ca*(Zs+Zr)-ra*Zr)/Zs;RING.rotation.x=ra;CAR.rotation.x=ca;SUN.rotation.x=s;
 for(let i=0;i<3;i++){const b=ca+i*2*PI/3,[y,z]=yz(b,.45);PL[i].position.y=y;PL[i].position.z=z;PL[i].rotation.x=(i*2*PI/3+PI-PI/Zp)+ca-(s-ca)*Zs/Zp;}
 // bumps visible only where the back half is
 const open=COVER(t)>.02;
 for(let k=0;k<NB;k++){const a=ra+k*2*PI/NB;BUMPS[k].visible=!open||Math.sin(a)<=.02}
 const wx=4.42+(set>=16?15:set)*.025;WASH.position.x=wx;
 for(let i=0;i<BA.length;i++){const h=bump(BA[i]-ra-(PI/NB));const bx=RX0-BR-h+.01;BALLS[i].position.x=bx;SPR[i].position.x=wx+.06;SPR[i].scale.x=bx-BR*.6-(wx+.06)}
 // cover
 const cu=COVER(t);PB.constant=open?0:1e4;CV.visible=open&&cu<.98;CV.position.set(0,cu*3.2,cu*2.2);PF.constant=open?-(cu*2.2):1e4;
 if(!open){CV.visible=false}
 HOLE.visible=t>=9.6&&t<13.6;PATCH.visible=!HOLE.visible;
 // wall section
 const sec=(t>=6.9&&t<9.6)||(t>=21.75&&t<23.2);PW.constant=sec?0:1e4;SEC.visible=sec;
 if(sec)secDraw([{y:YA,dh:dhA(t)},{y:YB,dh:t<4.9?.55:dhB(t),torn:dhB(t)<-.07&&t>=4.9},{y:YC,dh:t<14.6?.55:dhC(t)}].filter(s=>t>=13.6||s.y!==YC).filter(s=>t>=4.5||s.y!==YB));
 return{ca,ra,set,cu,wx}}
// ---------------- cameras [t0,t1,from,to]; j=1: positions relative to TW (the bit tip)
const f=(p,l,v=34,j=1)=>({p,l,f:v,j});
const C=[
 [0,1.9,f([25,6.5,10.5],[4.6,-2.6,0],40),f([24,6.2,10.0],[4.4,-2.6,0],40)],
 [1.9,3.0,f([6.5,2.2,8.6],[4.3,0,0],32),f([5.8,1.8,7.0],[4.4,0,0],30)],
 [3.0,4.5,f([5.2,1.3,5.2],[4.4,0,.5],30),f([5.0,1.2,4.6],[4.4,0,.5],30)],
 [4.5,6.9,f([2.2,1.0,6.0],[.5,-.2,0],32),f([1.6,.8,4.6],[.1,-.2,0],32)],
 [6.9,9.6,f([-.7,3.0,12.8],[-.7,3.0,0],36,0),f([-.65,3.0,12.0],[-.65,3.0,0],36,0)],
 [9.6,13.6,f([20,-5,34],[-1,-14,8],38,0),f([18.5,-5.5,31.5],[-1,-14,8],38,0)],
 [13.6,14.5,f([5.2,1.3,5.0],[4.4,0,.5],30),f([5.0,1.2,4.5],[4.4,0,.5],30)],
 [14.5,15.96,f([2.0,1.2,5.0],[.3,-.1,0],32),f([1.8,1.0,4.4],[.3,-.1,0],32)],
 [15.96,18.6,f([5.4,1.0,5.0],[4.4,0,.5],30),f([5.2,.9,4.5],[4.4,0,.5],30)],
 [18.6,21.75,f([2.4,1.6,12.5],[2.0,-.3,0],46),f([2.3,1.5,11.8],[2.0,-.3,0],46)],
 [21.75,23.2,f([-.5,-5.0,5.2],[-.5,-5.0,0],30,0),f([-.45,-5.0,4.6],[-.45,-5.0,0],30,0)],
 [23.2,26.8,f([5.4,1.4,5.0],[4.4,0,.5],30),f([5.1,1.2,4.4],[4.4,0,.5],30)],
 [26.8,29.1,f([15,6,13],[5,-2.2,0],36),f([14,5.5,12],[5,-2.2,0],36)],
 [29.1,31.7,f([4.5,1.0,15.5],[6,-3,0],36),f([4.2,.8,14],[6,-3,0],36)],
 [31.7,33.9,f([5.5,3.5,12],[6,-1.5,0],34),f([5.5,3.0,10.5],[6,-1.2,0],34)],
 [33.9,35.2,f([5.5,2.6,9.5],[5.8,0,0],34),f([5.5,2.2,8.2],[5.6,0,0],34)],
 [35.2,38.2,f([6.6,.9,3.4],[5.65,0,-.2],32),f([6.4,.8,3.0],[5.65,0,-.2],32)],
 [38.2,41.5,f([4.6,1.5,2.6],[5.1,.55,-.3],32),f([4.75,1.4,2.3],[5.1,.55,-.3],32)],
 [41.5,43.3,f([6.0,1.8,4.2],[5.0,.3,0],32),f([5.8,1.6,3.8],[5.0,.3,0],32)],
 [43.3,45.2,f([5.05,1.6,1.4],[5.25,.75,-.1],30),f([5.1,1.5,1.25],[5.25,.75,-.1],30)],
 [45.2,46.45,f([4.2,2.4,6.6],[3.6,.2,0],32),f([4.0,2.2,6.0],[3.6,.2,0],32)],
 [46.45,49.7,f([5.2,1.35,.95],[5.33,.8,-.15],28),f([5.22,1.3,.85],[5.33,.8,-.15],28)],
 [49.7,52.2,f([4.9,1.6,3.0],[4.9,.5,-.2],32),f([4.8,1.5,2.7],[4.9,.5,-.2],32)],
 [52.2,54.3,f([5.2,.5,3.4],[4.9,.6,-.2],32),f([5.0,.5,3.1],[4.9,.6,-.2],32)],
 [54.3,55.6,f([8.0,2.5,10],[5.6,-1.6,0],34),f([26,6.8,11],[4.8,-2.6,0],40)],
 [55.6,DUR+.1,f([26,6.8,11],[4.8,-2.6,0],40),f([25,6.5,10.5],[4.6,-2.6,0],40)]];
function pose(t){const k=C.find(c=>t>=c[0]&&t<c[1])||C[C.length-1];const u0=cl((t-k[0])/(k[1]-k[0])),u=lp(u0,ss(u0),.5),m=(a,b)=>a.map((v,i)=>lp(v,b[i],u));
 let p=V3(m(k[2].p,k[3].p)),l=V3(m(k[2].l,k[3].l));if(k[2].j){const o=V3(TW.position.x*0+TW.position.x,TW.position.y,0);p.add(o);l.add(o)}
 const dr=.01;p.x+=dr*Math.sin(t*1.3);p.y+=dr*Math.sin(t*1.7+1);cam.up.set(0,1,0);cam.position.copy(p);cam.lookAt(l);cam.fov=k[2].f;cam.updateProjectionMatrix();return k}
// ---------------- overlay
const cvs=document.createElement('canvas');cvs.width=W;cvs.height=H;const g=cvs.getContext('2d');document.body.appendChild(cvs);
const OR='#ff8a2a',YE='#f5c518',RED='#d8322a',GRN='#2fb35a',BL='#7fd3ff';
function tx(s,x,y,z,c,al='left',it=0,wt=800){g.font=`${it?'italic ':''}${wt} ${z}px 'Liberation Sans',sans-serif`;g.textAlign=al;g.textBaseline='alphabetic';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=14;g.shadowOffsetY=3;g.lineJoin='round';g.lineWidth=z*.09;g.strokeStyle='rgba(8,10,14,.55)';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y);g.shadowBlur=0;g.shadowOffsetY=0}
const scr=v=>{const q=v.clone().project(cam);return[(q.x+1)*W/2,(1-q.y)*H/2]};
const tw=a=>{T.updateMatrixWorld(true);return T.localToWorld(V3(a))};
function tag(t,a,b,s,v,dx,dy){if(t<a||t>b)return;let[x,y]=scr(v);const u=out((t-a)/.28);g.globalAlpha=cl((b-t)/.12);let ty=y+dy;if(ty<300)ty=300;if(ty>1250)ty=1250;dy=ty-y;g.strokeStyle='#fff';g.lineWidth=5;g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=8;g.beginPath();g.arc(x,y,12,0,7);g.stroke();g.beginPath();g.moveTo(x+dx*.06,y+dy*.06);g.lineTo(x+dx*u,y+dy*u);g.stroke();g.shadowBlur=0;if(u>.7){g.font=`italic 800 60px 'Liberation Sans',sans-serif`;const w=g.measureText(s).width;let X=x+dx;let al=dx<0?'right':'left';if(al=='right'&&X-w<50)X=50+w;if(al=='right'&&X>1030)X=1030;if(al=='left'&&X+w>960)X=960-w;if(al=='left'&&X<50)X=50;tx(s,X,y+dy+(dy<0?-20:64),60,'#fff',al,1)}g.globalAlpha=1}
function pill(t,a,b,s,y,col=OR,ic=0){if(t<a||t>b)return;g.globalAlpha=Math.min(out((t-a)/.25),cl((b-t)/.12));g.font=`italic 800 54px 'Liberation Sans',sans-serif`;const w=Math.min(1040,g.measureText(s).width+(ic?150:100));g.fillStyle='rgba(14,17,22,.88)';g.strokeStyle=col;g.lineWidth=5;g.beginPath();g.roundRect(W/2-w/2,y-4,w,92,46);g.fill();g.stroke();
 if(ic==1){g.fillStyle=GRN;g.beginPath();g.arc(W/2-w/2+52,y+41,25,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.moveTo(W/2-w/2+40,y+42);g.lineTo(W/2-w/2+50,y+53);g.lineTo(W/2-w/2+65,y+30);g.stroke()}
 if(ic==2){g.fillStyle=RED;g.beginPath();g.arc(W/2-w/2+52,y+41,25,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.moveTo(W/2-w/2+42,y+31);g.lineTo(W/2-w/2+62,y+51);g.moveTo(W/2-w/2+62,y+31);g.lineTo(W/2-w/2+42,y+51);g.stroke()}
 tx(s,W/2+(ic?30:0),y+60,54,'#fff','center',1);g.globalAlpha=1}
function chip(t,a,b,s,x,y,col=YE){if(t<a||t>b)return;g.globalAlpha=Math.min(out((t-a)/.25),cl((b-t)/.12));g.font=`italic 800 40px 'Liberation Sans',sans-serif`;const w=g.measureText(s).width+56;g.fillStyle='rgba(14,17,22,.85)';g.strokeStyle=col;g.lineWidth=4;g.beginPath();g.roundRect(x-w/2,y-46,w,66,33);g.fill();g.stroke();tx(s,x,y,40,'#fff','center',1);g.globalAlpha=1}
function big(t,a,b,s,x,y,z,c='#fff'){if(t<a||t>b)return;const u=out((t-a)/.18);g.save();g.globalAlpha=Math.min(1,cl((b-t)/.12));g.translate(x,y);g.scale(.8+.2*u,.8+.2*u);tx(s,0,0,z,c,'center',1,900);g.restore()}
function arr(x,y,vx,vy,len,w=1,al=1,col=YE){const n=Math.hypot(vx,vy)||1;vx/=n;vy/=n;const ex=x+vx*len,ey=y+vy*len;g.globalAlpha=al;g.lineCap='round';for(const[c,lw]of[['#1d1b16',18*w],[col,11*w]]){g.strokeStyle=c;g.lineWidth=lw;g.beginPath();g.moveTo(x,y);g.lineTo(ex-vx*12*w,ey-vy*12*w);g.stroke()}
 g.fillStyle=col;g.strokeStyle='#1d1b16';g.lineWidth=4;g.beginPath();g.moveTo(ex+vx*12*w,ey+vy*12*w);g.lineTo(ex-vx*18*w-vy*20*w,ey-vy*18*w+vx*20*w);g.lineTo(ex-vx*18*w+vy*20*w,ey-vy*18*w-vx*20*w);g.closePath();g.stroke();g.fill();g.globalAlpha=1}
function curl(t,a,b,x,y,R,cw,col=YE){if(t<a||t>b)return;const u=out((t-a)/.4);g.globalAlpha=cl((b-t)/.15);const s0=-PI*.8,s1=s0+(cw?1:-1)*PI*1.3*u;for(const[c,w]of[['#1d1b16',20],[col,12]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,R,s0,s1,!cw);g.stroke()}const ex=x+R*Math.cos(s1),ey=y+R*Math.sin(s1),dx=(cw?-1:1)*Math.sin(s1),dy=(cw?1:-1)*Math.cos(s1);
 g.fillStyle=col;g.strokeStyle='#1d1b16';g.lineWidth=4;g.beginPath();g.moveTo(ex+dx*26,ey+dy*26);g.lineTo(ex-dy*22,ey+dx*22);g.lineTo(ex+dy*22,ey-dx*22);g.closePath();g.stroke();g.fill();g.globalAlpha=1}
function slowTag(t,a,b){if(t<a||t>b)return;g.globalAlpha=Math.min(out((t-a)/.3),cl((b-t)/.15));g.fillStyle='rgba(14,17,22,.85)';g.beginPath();g.roundRect(60,1180,330,70,35);g.fill();g.strokeStyle=BL;g.lineWidth=4;g.stroke();tx('SUPER SLOW-MO',225,1228,36,BL,'center',1,900);g.globalAlpha=1}
let CAP=[];export function setCaps(c){CAP=c}
function capDraw(t,a,b){let c=null;for(const x of CAP)if(t>=x[0]-.02&&t<x[1])c=x;if(c&&t>=a&&t<b){g.font="800 72px 'Liberation Sans',sans-serif";const w=g.measureText(c[2]).width+70;g.fillStyle='rgba(10,12,16,.55)';g.beginPath();g.roundRect(W/2-w/2,1380,w,100,30);g.fill();tx(c[2],W/2,1452,72,'#fff','center',0,800)}}
function wm(){g.globalAlpha=.85;tx('HARD HAT FACTS',W/2,1800,40,'#fff','center',0,900);g.globalAlpha=1}
function vig(){const v=g.createRadialGradient(W/2,H*.48,H*.3,W/2,H*.5,H*.72);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.4)');g.fillStyle=v;g.fillRect(0,0,W,H)}
// click bursts when a ball passes a bump top
const clickT=[];{let prev=null;for(let t=0;t<DUR;t+=1/200){const[,ra]=angs(t);const ph=(ra-PI/NB)*NB/(2*PI)+.5;if(prev!==null&&Math.floor(prev)!==Math.floor(ph))clickT.push(t);prev=ph}}
const clickS=[];for(const c of clickT)if(!clickS.length||c-clickS[clickS.length-1]>=.36)clickS.push(c);window.CLICKS=clickT;
// meter: how much twist before it slips (collar setting)
function meter(t,a,b,set,x,y){if(t<a||t>b)return;const al=Math.min(out((t-a)/.25),cl((b-t)/.15));g.globalAlpha=al;g.fillStyle='rgba(14,17,22,.85)';g.beginPath();g.roundRect(x-60,y-380,120,430,30);g.fill();g.strokeStyle='#fff';g.lineWidth=3;g.stroke();
 const f=cl((Math.min(set,15)-1)/14);const H0=330;g.fillStyle='#333a42';g.fillRect(x-30,y-350,60,H0);const q=g.createLinearGradient(0,y-20,0,y-350);q.addColorStop(0,GRN);q.addColorStop(.6,YE);q.addColorStop(1,RED);g.fillStyle=q;g.fillRect(x-30,y-20-H0*(.08+.92*f),60,H0*(.08+.92*f));
 tx('TWIST',x,y+40,32,'#fff','center',1,900);g.globalAlpha=1}
function over(t,s){
 const hook=(a,b)=>{big(t,a,b,'IT QUITS',W/2,360,124);big(t,a+.3,b,'ON PURPOSE',W/2,490,118,OR)};
 hook(0,1.9);hook(56.6,DUR);
 big(t,0,1.12,'DRILL-DRIVER',W/2,1220,96,YE);
 tag(t,2.2,4.45,'CLUTCH',tw([4.02,-.55,.85]),-140,260);pill(t,2.0,4.45,'NUMBERED RING = CLUTCH',290,OR);
 pill(t,4.6,6.75,'NO CLUTCH: IT KEEPS GOING',290,RED,2);
 pill(t,6.9,9.55,'TOO DEEP = TORN PAPER',290,RED,2);
 tag(t,7.2,9.55,'TORN',V3(dhB(t)+.1,YB-.2,.2),-80,260);tag(t,7.6,9.55,'JUST UNDER ✓',V3(0,YA,.2),40,260);
 pill(t,9.7,13.5,'CHECK FOR WIRES + PIPES',290,YE);tag(t,10.0,13.5,'WIRES',V3(-2.1,-11,5.2),-80,-150);tag(t,10.3,13.5,'PIPE',V3(-1.8,-17,10.4),70,200);
 pill(t,13.7,15.9,'LOW NUMBER = GIVES UP EARLY',290,OR);
 tag(t,14.7,15.9,'STOPS SHORT',V3(.5,YC+.15,.2),-60,-260);
 pill(t,16.0,18.5,'HIGH NUMBER = MORE TWIST',290,OR);meter(t,13.7,18.5,s.set,900,1170);chip(t,17.0,18.5,'NUMBERS VARY BY BRAND',W/2,480,YE);
 pill(t,18.65,21.7,'START LOW, GO UP ONE AT A TIME',290,OR);
 if(t>=18.65&&t<21.7){const k=Math.round(s.set);g.globalAlpha=.95;tx(k>=16?'DRILL':String(k),880,640,150,YE,'center',1,900);g.globalAlpha=1}
 pill(t,21.8,23.15,'JUST UNDER THE PAPER',290,GRN,1);
 pill(t,23.3,24.9,'DRILL SYMBOL = NO CLUTCH',290,OR);pill(t,25.0,26.75,'FULL POWER, FOR HOLES',290,OR);
 pill(t,26.9,29.05,'BIT JAMS = DRILL TWISTS',290,RED,2);curl(t,27.8,29.0,W/2,820,170,0,RED);
 pill(t,29.15,31.6,'FIRM GRIP + SAFETY GLASSES',290,GRN,1);chip(t,29.6,31.6,'SIDE HANDLE? USE IT',W/2,470,GRN);
 big(t,31.8,33.85,'HOW DOES IT',W/2,340,110);big(t,32.1,33.85,'KNOW WHEN TO QUIT?',W/2,460,92,OR);
 pill(t,33.95,35.15,'COVER OFF',290,OR);
 tag(t,35.4,38.15,'LITTLE GEARS',tw([5.6,.1,.3]),80,-330);tag(t,36.6,38.15,'RING GEAR',tw([5.7,.78,-.2]),-60,-260);
 chip(t,35.3,38.15,'ONE COMMON DESIGN',W/2,1250,BL);
 tag(t,38.4,41.4,'STEEL BALLS',BALLS[4].getWorldPosition(V3(0,0,0)),-60,-300);tag(t,39.2,41.4,'SPRINGS',tw([4.95,-.84,.06]),-80,240);
 pill(t,39.5,41.4,'THEY HOLD THE RING STILL',290,OR);
 slowTag(t,41.6,49.65);
 pill(t,41.6,42.85,'SCREW GETS TIGHT',290,OR);
 pill(t,42.9,45.15,'RING SHOVES THE BALLS BACK',290,OR);
 if(t>=43.3&&t<45.2){const p=BALLS[4].getWorldPosition(V3(0,0,0));const[x,y]=scr(p);arr(x+150,y-150,-1,1,110,.8,1,YE);const[rx,ry]=scr(tw([5.6,.85,-.3]));curl(t,43.3,45.15,rx,ry,120,1,BL)}
 pill(t,45.25,46.4,'THE CHUCK STOPS',290,RED,2);tag(t,45.3,46.4,'STOPPED',tw([3.0,-.75,.2]),-40,300);
 pill(t,46.55,49.6,'CLICK = BALLS HOPPING BUMPS',290,YE);
 for(const c of clickS)if(t>=c&&t<c+.35&&t>=46.5&&t<49.65){const u=(t-c)/.35;g.globalAlpha=1-u;tx('CLICK',W/2+(Math.floor(c*7)%3-1)*220,640-u*60,96,YE,'center',1,900);g.globalAlpha=1}
 pill(t,49.8,51.1,'COLLAR UP',290,OR);pill(t,51.15,52.4,'SPRINGS SQUEEZE HARDER',290,OR);
 if(t>=51.15&&t<52.4){const[x,y]=scr(tw([4.6,.84,-.2]));arr(x-170,y,1,0,120,.8)}
 pill(t,52.45,54.25,'MORE TWIST BEFORE IT SLIPS',290,GRN,1);meter(t,49.8,54.25,s.set,900,1170);
 for(const c of clickS)if(((t>=1.1&&t<1.95)||(t>=56.2&&t<57.3))&&t>=c&&t<c+.3){const u=(t-c)/.3;g.globalAlpha=1-u;tx('CLICK',W/2+(Math.floor(c*9)%3-1)*200,720-u*50,84,YE,'center',1,900);g.globalAlpha=1}
 pill(t,1.15,1.9,'CLUTCH SLIPS, SCREW STAYS PUT',1150,GRN,1);
 capDraw(t,1.9,56.6);wm()}

function camSet(p,l,fv){cam.up.set(0,1,0);cam.position.set(...p);cam.lookAt(...l);cam.fov=fv;cam.updateProjectionMatrix()}
function camRel(p,l,fv){const o=TW.position;camSet([p[0]+o.x,p[1]+o.y,p[2]],[l[0]+o.x,l[1]+o.y,l[2]],fv)}
const DYA=8.5,DYB=9.0;
function frz(t,a,b){if(t<a||t>b)return;g.globalAlpha=Math.min(out((t-a)/.15),cl((b-t)/.12));g.fillStyle='rgba(120,190,255,.12)';g.fillRect(0,0,W,H);g.fillStyle='rgba(14,17,22,.85)';g.beginPath();g.roundRect(60,1180,250,70,35);g.fill();g.strokeStyle=BL;g.lineWidth=4;g.stroke();g.fillStyle=BL;g.fillRect(92,1197,10,36);g.fillRect(110,1197,10,36);tx('FREEZE',210,1228,36,BL,'center',1,900);g.globalAlpha=1}
function ytA(t){state(5.0);HOLE.visible=false;PATCH.visible=true;
 const dB=t<1.95?.02:t<4.7?lp(.02,-.26,ss((t-1.95)/2.75)):-.26;setScrew(SB,YB,dB);SB.visible=true;
 if(t<5.1){TW.position.set(dB,YB,0);CH.rotation.x=t<1.95?-.4:-.4-(t-1.95)*2.2;PW.constant=0;SEC.visible=true;TORN.visible=false;
  secDraw([{y:YA,dh:-.03},{y:YB,dh:dB,torn:dB<-.07}]);const u=ss(t/5.1);camSet([lp(-.35,-.3,u),YB+.1,lp(6.2,5.2,u)],[lp(-.35,-.3,u),YB+.1,0],30)}
 else{TW.position.set(-.26,YB,0);COL.rotation.x=slotAng(8);PW.constant=1e4;SEC.visible=false;TORN.visible=true;TORN.scale.setScalar(1);
  if(t<6.2){const u=ss((t-5.1)/1.1);camRel([lp(16,15,u),lp(4.4,4.2,u),lp(10.5,10,u)],[3.2,-2.2,0],40)}else{const u=ss((t-6.2)/2.3);camRel([lp(6.5,5.2,u),lp(2.0,1.3,u),lp(8.2,5.0,u)],[4.4,0,.5],30)}}
 draw();g.clearRect(0,0,W,H);g.drawImage(r.domElement,0,0);vig();
 frz(t,0,1.95);slowTag(t,1.95,4.9);
 big(t,0,1.95,'ONE MORE TURN...',W/2,380,92,'#fff');
 pill(t,2.0,3.35,'IT TEARS THE PAPER',290,RED,2);pill(t,3.4,5.05,'AND HOLDS WAY WORSE',290,RED,2);
 big(t,5.1,6.2,'WHAT STOPS IT?',W/2,400,110,OR);
 pill(t,6.25,DYA,'NUMBERED RING = CLUTCH',290,OR);tag(t,6.6,DYA,'CLUTCH',tw([4.4,-.4,1.0]),-60,330);
 capDraw(t,0,99);wm()}
function ytB(t){const tm=t<5.5?55.19:55.2+(t-5.5);state(tm);
 if(t<5.5){const u=ss(t/5.5);camRel([lp(12,16,u),lp(1.5,4.0,u),lp(15,11.5,u)],[lp(4.4,3.4,u),-1.6,0],lp(36,40,u))}else{const u=ss((t-5.5)/3.5);camRel([lp(16.6,17,u),lp(4.4,4.5,u),lp(10.6,11,u)],[3.2,-2.2,0],40)}
 draw();g.clearRect(0,0,W,H);g.drawImage(r.domElement,0,0);vig();
 big(t,0,1.05,'MY TAKE',W/2,380,124,YE);
 chip(t,1.04,3.8,'HINGES',W/2,420,OR);chip(t,1.8,3.8,'CABINETS',W/2,510,OR);chip(t,2.58,3.8,'SMALL SCREWS',W/2,600,OR);
 pill(t,3.86,5.45,'SKIP THE IMPACT DRIVER',290,RED,2);
 big(t,5.5,DYB,'KNOWS WHEN',W/2,380,118);big(t,5.8,DYB,'TO QUIT',W/2,510,124,OR);
 capDraw(t,0,99);wm()}
export function seek(t){if(MODE=='yta')return ytA(t);if(MODE=='ytb')return ytB(t);const s=state(t);pose(t);if(MODE.startsWith('cam:')){const a=MODE.slice(4).split(',').map(Number);cam.position.set(a[0],a[1],a[2]);cam.lookAt(a[3],a[4],a[5]);cam.fov=a[6]||36;cam.updateProjectionMatrix()}draw();g.clearRect(0,0,W,H);g.drawImage(r.domElement,0,0);vig();over(t,s)}
window.isBlur=t=>false;window.OPENER={DURATION:MODE=='yta'?DYA:MODE=='ytb'?DYB:DUR,seek,setCaps,jpg:()=>cvs.toDataURL('image/jpeg',.93),ready:true};
