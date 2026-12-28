import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const D=54.06, W=1080,H=1920;
const E={lin:p=>p,io:p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,out:p=>1-Math.pow(1-p,3),in:p=>p*p*p,
 back:p=>1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2),bounce:p=>{const n=7.5625,d=2.75;if(p<1/d)return n*p*p;if(p<2/d)return n*(p-=1.5/d)*p+.75;if(p<2.5/d)return n*(p-=2.25/d)*p+.9375;return n*(p-=2.625/d)*p+.984}};
const K=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0]){const a=k[i-1],b=k[i],p=(t-a[0])/((b[0]-a[0])||1e-6);return a[1]+(b[1]-a[1])*E[b[2]||'io'](p)}return k[k.length-1][1]};
const win=(t,a,b,f=.18)=>Math.max(0,Math.min(1,(t-a)/f,(b-t)/f));
const rnd=s=>{let x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
// ---------- renderer
const R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(W,H);R.setPixelRatio(1);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
document.getElementById('gl').appendChild(R.domElement);
const S=new T.Scene(),C=new T.PerspectiveCamera(30,W/H,.1,200);
const hemi=new T.HemisphereLight(0xffffff,0xc9d6b8,1.75);S.add(hemi);
const sun=new T.DirectionalLight(0xfff4e0,2.3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-9,right:9,top:11,bottom:-9,near:1,far:60});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;S.add(sun,sun.target);
const fc=document.createElement('canvas');fc.width=fc.height=32;{const g=fc.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,32,32);g.strokeStyle='rgba(0,0,0,.17)';g.lineWidth=2.4;g.strokeRect(0,0,32,32)}
const faceTex=new T.CanvasTexture(fc);faceTex.colorSpace=T.SRGBColorSpace;faceTex.anisotropy=8;
// ---------- voxels
const V=.1,DIR=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const QUAD=[[[1,0,1],[1,0,0],[1,1,0],[1,1,1]],[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],[[1,0,0],[0,0,0],[0,1,0],[1,1,0]]];
class Vox{constructor(){this.m=new Map()}set(x,y,z,c){this.m.set(x+','+y+','+z,c);return this}del(x,y,z){this.m.delete(x+','+y+','+z)}
 box(x,y,z,w,h,d,c){for(let i=0;i<w;i++)for(let j=0;j<h;j++)for(let k=0;k<d;k++)this.set(x+i,y+j,z+k,c);return this}
 mesh(ox=0,oy=0,oz=0,v=V){const p=[],n=[],c=[],u=[],ix=[];let q=0;const col=new T.Color();
  for(const [key,hex] of this.m){const [x,y,z]=key.split(',').map(Number);col.set(hex);const j=1;
   DIR.forEach((d,f)=>{if(this.m.has((x+d[0])+','+(y+d[1])+','+(z+d[2])))return;QUAD[f].forEach((a,i)=>{p.push((x+a[0]-ox)*v,(y+a[1]-oy)*v,(z+a[2]-oz)*v);n.push(...d);c.push(col.r*j,col.g*j,col.b*j);u.push(i==1||i==2?1:0,i>1?1:0)});ix.push(q,q+1,q+2,q,q+2,q+3);q+=4})}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);
  const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));m.castShadow=m.receiveShadow=true;return m}}

const F={0:['111','101','101','101','111'],1:['010','110','010','010','111'],2:['111','001','111','100','111'],3:['111','001','111','001','111'],4:['101','101','111','001','001'],5:['111','100','111','001','111'],6:['111','100','111','101','111'],7:['111','001','001','010','010'],8:['111','101','111','101','111'],9:['111','101','111','001','111']};
const BRN='#3a2410',BOR='#ff3c00';
const NAVY='#12305e',SIL='#b4bec8',ORG='#ff6b0f',GRN='#125740',GRL='#1f7a55',WH='#f4f4f0';
const grp=(p=S)=>{const g=new T.Group();p.add(g);return g};
// ---------- people (round-cornered blocks, no fingers)
function person(o){
 const g=grp(),body=grp(g),add=(m,x,y,z=0)=>{m.position.set(x,y,z);return m};
 const lv=new Vox().box(0,0,0,4,2,6,o.shoe||'#f4f4f0').box(0,2,0,4,3,4,o.sock||o.pants).box(0,5,0,4,5,4,o.pants);const lL=add(lv.mesh(2,10,2),.22,1),lR=add(lv.mesh(2,10,2),-.22,1);
 const tv=new Vox().box(0,0,0,10,10,5,o.jersey).box(0,0,0,10,1,5,o.pants).box(3,9,0,4,1,5,o.skin);
 if(o.band)tv.box(0,4,0,10,2,5,o.band);if(o.ref)for(let x=0;x<10;x+=2)tv.box(x,1,0,1,8,5,'#16130f');
 if(o.num!=null){const s=String(o.num),x0=s.length>1?2:4;[...s].forEach((c,i)=>F[c].forEach((r,ry)=>[...r].forEach((b,rx)=>{if(b=='1')tv.set(x0+i*4+rx-(s.length>1?0:0),7-ry,4,o.numc)})))}
 const torso=add(tv.mesh(5,0,2.5),0,1);
 const av=new Vox().box(0,0,0,3,3,4,o.skin).box(0,3,0,3,2,4,o.long?o.jersey:o.skin).box(0,5,0,3,5,4,o.jersey);if(!o.long)av.box(0,5,0,3,1,4,o.trim||o.jersey);
 const aL=add(av.mesh(0,9,2),.52,1.9),aR=add(av.mesh(3,9,2),-.52,1.9);
 const head=grp(body);head.position.y=2;const M={};
 const RB=(w,h,d,c,r=.12)=>{const m=new T.Mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2-.001,h/2-.001,d/2-.001)),new T.MeshLambertMaterial({color:c}));m.castShadow=m.receiveShadow=true;return m};
 const at=(m,x,y,z,p=head)=>{m.position.set(x,y,z);p.add(m);return m};
 const H=o.hair;let ez=.45;
 if(o.helmet){ez=.5;at(RB(1.14,1.2,.98,o.helmet,.34),0,.6,-.04);at(RB(.84,.64,.12,o.skin,.05),0,.48,.43);if(!o.nostripe)at(RB(.14,.06,.92,o.stripe||'#fff',.025),0,1.205,-.04);const mk2=o.mask||'#8d949b';at(RB(.92,.05,.06,mk2,.02),0,.3,.53);at(RB(.92,.05,.06,mk2,.02),0,.16,.53);at(RB(.05,.3,.06,mk2,.02),0,.22,.53)}
 else{at(RB(1.1,1.0,.9,o.skin,.24),0,.5,0);
  if(o.style=='baby'){at(new T.Mesh(new T.SphereGeometry(.13,16,12),new T.MeshLambertMaterial({color:H})),0,1.02,0);at(new T.Mesh(new T.SphereGeometry(.09,16,12),new T.MeshLambertMaterial({color:H})),-.12,.99,.06)}
  else if(o.style=='cap'){at(RB(1.16,.38,.96,o.capc||BOR,.17),0,.94,0);at(RB(.9,.07,.44,o.capb||BRN,.03),0,.8,.56);at(RB(1.14,.42,.2,H,.08),0,.58,-.38)}
  else if(o.style=='bald'){for(const x of [-.55,.55])at(RB(.12,.4,.6,H,.05),x,.55,-.1);at(RB(1.12,.45,.16,H,.07),0,.55,-.42)}
  else{at(RB(1.16,.3,.96,H,.14),0,1.0,-.01);at(RB(1.16,.62,.22,H,.09),0,.68,-.39);if(o.style=='mess')for(const [x,z] of [[-.3,0],[.05,.12],[.34,-.1]])at(new T.Mesh(new T.SphereGeometry(.16,16,12),new T.MeshLambertMaterial({color:H})),x,1.12,z)}
  if(o.beard)at(RB(1.12,.24,.26,o.bc||H,.1),0,.12,.35);
  const dk=new T.MeshLambertMaterial({color:'#4a1512'}),my=o.beard?.34:.29;
  M.smile=at(new T.Mesh(new T.TorusGeometry(.13,.032,8,20,Math.PI),dk),0,my+.07,.46);M.smile.rotation.z=Math.PI;
  M.sad=at(new T.Mesh(new T.TorusGeometry(.12,.032,8,20,Math.PI),dk),0,my-.05,.46);
  M.open=at(new T.Mesh(new T.CylinderGeometry(.11,.11,.04,20),dk),0,my,.46);M.open.rotation.x=Math.PI/2;M.open.scale.set(1,1,1.25);
  const tg=new T.Group(),tm=new T.MeshLambertMaterial({color:'#58b4f0'});for(const x of [-.3,.3])for(const y of [.44,.3]){const s=new T.Mesh(new T.SphereGeometry(.045,10,8),tm);s.position.set(x,y,.47);tg.add(s)}head.add(tg);M.tear=tg}
 const wm=new T.MeshLambertMaterial({color:'#ffffff'}),pm=new T.MeshLambertMaterial({color:'#15110f'});
 for(const x of [-.22,.22]){const e=new T.Mesh(new T.SphereGeometry(.1,16,12),wm);e.scale.set(1,1.1,.45);at(e,x,.6,ez);const p=new T.Mesh(new T.SphereGeometry(.055,14,10),pm);p.scale.set(1,1,.5);at(p,x,.6,ez+.04)}
 for(const n in M)M[n].traverse(q=>q.castShadow=false);
 body.add(lL,lR,torso,aL,aR);
 const fh=grp(aL);fh.position.set(.15,-.78,.12);
 return {g,body,lL,lR,aL,aR,head,M,fh,o}}
const Q=new T.Quaternion(),Q2=new T.Quaternion(),EU=new T.Euler();
function pose(P,s){P.g.visible=!!s&&s.on!==0;if(!P.g.visible)return;P.g.position.set(s.x,s.y||0,s.z||0);P.g.rotation.set(s.rx||0,s.ry||0,s.rz||0);const k=s.sc||1,q=s.sq||0;P.g.scale.set(k*(1+q*.4),k*(1-q),k*(1+q*.4));
 const r=s.run||0,ph=s.ph||0,sw=Math.sin(ph),up=s.up||0,uR=s.upR??up;P.lL.rotation.x=r*sw-(s.kneel||0)*1.5;P.lR.rotation.x=-r*sw+(s.kneel||0)*.3-(s.sit||0)*1.5;if(s.sit)P.lL.rotation.x=-1.5*s.sit;
 P.aL.rotation.set(-r*sw*1.1-(s.fl||0),0,.08+up*2.75);P.aR.rotation.set(r*sw*1.1-(s.fr||0),0,-.08-uR*2.75);
 P.body.position.y=Math.abs(Math.cos(ph))*.18*r-(s.kneel||0)*.5-(s.sit||0)*.85;P.body.rotation.x=s.lean||0;P.head.rotation.set(s.hx||0,s.hy||0,s.hz||0);
 for(const n in P.M)P.M[n].visible=n=='tear'?!!s.tear:n==(s.m||'smile')}
const sk='#e0ab84',hr='#5a3a22';
const PP=[
 person({skin:sk,hair:'#7d746a',bc:'#6e655c',jersey:BRN,band:BOR,pants:'#4a5a6a',long:1,beard:1,style:'short'}),
 person({skin:'#efc09b',hair:hr,jersey:BOR,pants:WH,shoe:'#efc09b',style:'baby'}),
 person({skin:'#e8b48e',hair:hr,jersey:BOR,band:WH,pants:'#4a678f',style:'mess',shoe:'#d6342c'}),
 person({skin:'#e8b48e',hair:hr,jersey:BRN,band:BOR,pants:'#4a678f',style:'cap',capc:BOR,capb:BRN}),
 person({skin:sk,hair:hr,jersey:BOR,band:BRN,pants:'#6f7780',long:1,style:'mess'}),
 person({skin:sk,hair:hr,jersey:BRN,band:BOR,pants:'#4a678f',long:1,style:'short'}),
 person({skin:sk,hair:hr,bc:'#6d5a48',jersey:BRN,band:BOR,pants:'#4a678f',long:1,beard:1,style:'short'})];
const DADY=person({skin:sk,hair:'#3a2a1c',jersey:WH,band:BOR,pants:'#6f7780',long:1,style:'short'});
const MOM=person({skin:'#e8b48e',hair:'#7a3f1c',jersey:BOR,band:WH,pants:'#4a5a6a',long:1,style:'mess'});
// ---------- the pennant: one object his whole life, worse every time (smooth cloth, no pixels)
function flag(w){const g=new T.Group();const st=new T.Mesh(new T.CylinderGeometry(.045,.045,2.0,12),new T.MeshLambertMaterial({color:w>=2?'#8a7a62':'#a67c4a'}));st.position.y=.7;g.add(st);
 const sh=new T.Shape();sh.moveTo(.04,1.62);sh.lineTo(1.45,1.12);if(w>=1){sh.lineTo(1.02,1.04);sh.lineTo(1.16,.9)}sh.lineTo(.04,.62);sh.lineTo(.04,1.62);
 const ex={depth:.04,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2};
 const cloth=['#4a2e10','#4a321c','#5a4636','#665444'][w],band=['#ff3c00','#e8551e','#c9703e','#b57a52'][w];
 const m=new T.Mesh(new T.ExtrudeGeometry(sh,ex),new T.MeshLambertMaterial({color:cloth}));m.position.z=-.02;g.add(m);
 const bs=new T.Shape();bs.moveTo(.04,1.62);bs.lineTo(.34,1.515);bs.lineTo(.34,.725);bs.lineTo(.04,.62);bs.lineTo(.04,1.62);
 const b=new T.Mesh(new T.ExtrudeGeometry(bs,{...ex,depth:.06}),new T.MeshLambertMaterial({color:band}));b.position.z=-.03;g.add(b);
 const tp=new T.MeshLambertMaterial({color:'#dcd8cc'});const tape=(x,y,rz,l=.5)=>{const q=new T.Mesh(new T.BoxGeometry(l,.13,.09),tp);q.position.set(x,y,0);q.rotation.z=rz;g.add(q)};
 if(w>=2)tape(1.02,.98,.9,.42);if(w>=3){tape(.62,1.28,-.35);tape(.78,.84,.25,.44);const r=new T.Mesh(new T.CylinderGeometry(.07,.07,.22,12),tp);r.position.y=.35;g.add(r)}
 g.traverse(q=>{q.castShadow=true});S.add(g);return g}
const FG=[flag(0),flag(1),flag(2),flag(3)];
function hold(P,m,tilt,sc,yaw=0){P.g.updateMatrixWorld(true);m.visible=P.g.visible;P.fh.getWorldPosition(m.position);m.rotation.set(0,yaw,tilt);m.scale.setScalar(sc)}
