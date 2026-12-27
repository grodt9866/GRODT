import * as T from 'three';
const D=54.75, W=1080,H=1920;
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
 const h=new Vox().box(0,0,0,11,10,9,o.skin);const H=o.hair;
 if(o.helmet){h.box(0,0,0,11,12,8,o.helmet).box(1,1,8,9,7,1,o.skin).box(0,8,8,11,3,1,o.helmet).box(5,8,0,1,4,9,o.stripe||'#fff').box(1,2,9,9,1,1,'#8d949b').box(1,0,9,9,1,1,'#8d949b').box(0,0,8,1,4,2,'#8d949b').box(10,0,8,1,4,2,'#8d949b')}
 h.box(2,5,8,2,2,1,'#fff').box(7,5,8,2,2,1,'#fff').box(3,5,8,1,2,1,'#15110f').box(7,5,8,1,2,1,'#15110f');
 if(!o.helmet){h.box(5,3,9,1,2,1,o.skin).box(2,8,8,2,1,1,H).box(7,8,8,2,1,1,H);
  if(o.style=='baby'){h.box(5,10,4,1,2,1,H).box(4,10,4,1,1,1,H)}
  else if(o.style=='cap'){h.box(0,8,0,11,3,9,o.capc||GRN).box(1,11,1,9,1,7,o.capc||GRN).box(1,8,9,9,1,4,o.capb||GRL).box(0,4,0,11,4,2,H)}
  else if(o.style=='bald'){h.box(0,3,0,11,6,2,H).box(0,3,2,1,5,4,H).box(10,3,2,1,5,4,H).box(2,10,1,7,1,4,H)}
  else{h.box(0,9,0,11,2,9,H).box(0,4,0,11,6,2,H).box(0,6,0,1,4,6,H).box(10,6,0,1,4,6,H).box(1,11,1,9,1,7,H);if(o.style=='mess')for(let x=0;x<11;x+=2)h.box(x,11,2+x%3,2,2,3,H)}
  if(o.beard){h.box(0,0,1,11,2,8,o.bc||H).box(0,2,1,1,3,7,o.bc||H).box(10,2,1,1,3,7,o.bc||H).box(2,2,8,7,1,1,o.bc||H)}}
 const head=grp(body);head.position.y=2;head.add(h.mesh(5.5,0,4.5));
 const M={};const mk=(n,cells,c)=>{const v=new Vox();cells.forEach(([x,y])=>v.set(x,y,0,c));const m=v.mesh(5.5,0,0);m.position.set(0,.0,.46);m.castShadow=false;head.add(m);M[n]=m};
 if(!o.helmet){mk('smile',[[3,2],[7,2],[4,1],[5,1],[6,1]],'#5b1d17');mk('sad',[[4,2],[5,2],[6,2],[3,1],[7,1]],'#5b1d17');mk('open',[[4,1],[5,1],[6,1],[4,2],[5,2],[6,2],[4,0],[5,0],[6,0]],'#4a1512');mk('tear',[[2,3],[8,3],[2,1],[8,1]],'#58b4f0')}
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
 person({skin:sk,hair:'#9a9a96',bc:'#8b8a86',jersey:GRN,band:WH,pants:'#4a5a52',long:1,beard:1,style:'bald'}),
 person({skin:'#efc09b',hair:hr,jersey:WH,pants:WH,shoe:'#efc09b',style:'baby'}),
 person({skin:'#e8b48e',hair:hr,jersey:GRL,band:WH,pants:'#4a678f',style:'mess',shoe:'#d6342c'}),
 person({skin:'#e8b48e',hair:hr,jersey:GRN,band:WH,pants:'#4a678f',style:'cap'}),
 person({skin:sk,hair:hr,jersey:GRN,band:WH,pants:'#6f7780',long:1,style:'mess'}),
 person({skin:sk,hair:hr,jersey:GRN,band:WH,pants:'#4a678f',long:1,style:'short'}),
 person({skin:sk,hair:hr,bc:'#6d5a48',jersey:GRN,band:WH,pants:'#4a678f',long:1,beard:1,style:'short'})];
const DADY=person({skin:sk,hair:'#3a2a1c',jersey:WH,band:GRN,pants:'#6f7780',long:1,style:'short'});
const DADO=person({skin:sk,hair:'#d3d6d8',bc:'#d3d6d8',jersey:WH,band:GRN,pants:'#6f7780',long:1,style:'short',beard:1});
// ---------- the flag: one object his whole life, worse every time
function flag(w){const v=new Vox(),c=['#178a5a','#2f7a5c','#6f8f80'][w],c2=['#ffffff','#e6e6df','#c9c7bd'][w];v.box(0,-3,0,1,20,1,w==2?'#8a7a62':'#a67c4a');if(w==2)v.box(-1,5,-1,3,2,3,'#c9ccd0');
 for(let x=1;x<14;x++){const h=Math.max(1,Math.round((14-x)*.36));for(let y=-h;y<=h;y++){if(w==1&&((x>10&&y>0)||(x==6&&y==2)))continue;if(w==2&&(x>10-(((y+6)*7)%3)||(x==5&&(y==2||y==3))||(x==6&&y==2)||(x==8&&y==-1)||(x==3&&y==-4)||(x==4&&y==-3)))continue;v.set(x,11+y,0,Math.abs(y)<=0&&x<10?c2:x<3?c2:c)}}
 if(w==2)v.box(3,8,-1,4,1,3,'#c9ccd0');const m=v.mesh(.5,0,.5);S.add(m);return m}
const FG=[flag(0),flag(1),flag(2)],FGb=flag(0);
function hold(P,m,tilt,sc,yaw=0){P.g.updateMatrixWorld(true);m.visible=P.g.visible;P.fh.getWorldPosition(m.position);m.rotation.set(0,yaw,tilt);m.scale.setScalar(sc)}
// ---------- football players (team colors only)
