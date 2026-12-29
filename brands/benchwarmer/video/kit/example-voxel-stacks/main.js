import * as T from 'three';
const D=47.1, W=1080,H=1920;
const E={lin:p=>p,io:p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,out:p=>1-Math.pow(1-p,3),in:p=>p*p*p,
 back:p=>1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2),bounce:p=>{const n=7.5625,d=2.75;if(p<1/d)return n*p*p;if(p<2/d)return n*(p-=1.5/d)*p+.75;if(p<2.5/d)return n*(p-=2.25/d)*p+.9375;return n*(p-=2.625/d)*p+.984}};
const K=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0]){const a=k[i-1],b=k[i],p=(t-a[0])/((b[0]-a[0])||1e-6);return a[1]+(b[1]-a[1])*E[b[2]||'io'](p)}return k[k.length-1][1]};
const win=(t,a,b,f=.18)=>Math.max(0,Math.min(1,(t-a)/f,(b-t)/f));
const rnd=s=>{let x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
// ---------- renderer
const R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(W,H);R.setPixelRatio(1);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
document.getElementById('gl').appendChild(R.domElement);
const S=new T.Scene(),C=new T.PerspectiveCamera(30,W/H,.1,200);
S.add(new T.HemisphereLight(0xffffff,0xc9d6b8,1.75));
const sun=new T.DirectionalLight(0xfff4e0,2.3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-15,right:15,top:16,bottom:-12,near:1,far:70});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;S.add(sun,sun.target);
const fc=document.createElement('canvas');fc.width=fc.height=32;{const g=fc.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,32,32);g.strokeStyle='rgba(0,0,0,.17)';g.lineWidth=2.4;g.strokeRect(0,0,32,32)}
const faceTex=new T.CanvasTexture(fc);faceTex.colorSpace=T.SRGBColorSpace;faceTex.anisotropy=8;
// ---------- voxels
const V=.1,DIR=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const QUAD=[[[1,0,1],[1,0,0],[1,1,0],[1,1,1]],[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],[[1,0,0],[0,0,0],[0,1,0],[1,1,0]]];
class Vox{constructor(){this.m=new Map()}set(x,y,z,c){this.m.set(x+','+y+','+z,c);return this}del(x,y,z){this.m.delete(x+','+y+','+z)}
 box(x,y,z,w,h,d,c){for(let i=0;i<w;i++)for(let j=0;j<h;j++)for(let k=0;k<d;k++)this.set(x+i,y+j,z+k,c);return this}
 mesh(ox=0,oy=0,oz=0,v=V){const p=[],n=[],c=[],u=[],ix=[];let q=0;const col=new T.Color();
  for(const [key,hex] of this.m){const [x,y,z]=key.split(',').map(Number);col.set(hex);const j=.94+.1*rnd(x*3.1+y*7.7+z*13.3);
   DIR.forEach((d,f)=>{if(this.m.has((x+d[0])+','+(y+d[1])+','+(z+d[2])))return;QUAD[f].forEach((a,i)=>{p.push((x+a[0]-ox)*v,(y+a[1]-oy)*v,(z+a[2]-oz)*v);n.push(...d);c.push(col.r*j,col.g*j,col.b*j);u.push(i==1||i==2?1:0,i>1?1:0)});ix.push(q,q+1,q+2,q,q+2,q+3);q+=4})}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);
  const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,map:faceTex}));m.castShadow=m.receiveShadow=true;return m}}
const DG={0:'757',1:0};const F={0:['111','101','101','101','111'],1:['010','110','010','010','111'],8:['111','101','111','101','111'],2:['111','001','111','100','111'],3:['111','001','111','001','111'],4:['101','101','111','001','001'],5:['111','100','111','001','111']};
function player(o){
 const g=new T.Group(),body=new T.Group();g.add(body);
 const num=(vx,z,flip,x0,y0)=>{const s=String(o.num);let off=0;[...s].forEach(ch=>{F[ch].forEach((r,ry)=>[...r].forEach((b,rx)=>{if(b=='1'){const lx=off+rx;vx.set(flip?x0+6-lx:x0+lx,y0+4-ry,z,o.numc)}}));off+=4})};
 const leg=()=>{const v=new Vox();v.box(0,0,0,4,2,6,o.shoe||'#f4f4f0').box(0,2,0,4,3,4,o.sock).box(0,5,0,4,5,4,o.pants);if(o.stripe)v.box(3,5,1,1,5,2,o.stripe);return v};
 const lv=leg(),lL=lv.mesh(2,10,2),lR=lv.mesh(2,10,2);lR.scale.x=-1;lR.material=lR.material.clone();lR.material.side=T.DoubleSide;lL.position.set(.22,1,0);lR.position.set(-.22,1,0);
 const tv=new Vox();tv.box(0,0,0,10,10,5,o.jersey).box(0,0,0,10,1,5,o.pants);tv.box(3,9,0,4,1,5,o.skin);num(tv,4,false,2,3);num(tv,0,true,2,3);const torso=tv.mesh(5,0,2.5);torso.position.y=1;
 const av=new Vox();av.box(0,0,0,3,3,4,o.skin).box(0,3,0,3,2,4,o.skin).box(0,5,0,3,1,4,o.trim).box(0,6,0,3,4,4,o.jersey).box(0,8,0,3,1,4,o.trim2||o.jersey);if(o.glove)av.box(0,0,0,3,2,4,o.glove);
 const aL=av.mesh(0,9,2),aR=av.mesh(3,9,2);aL.position.set(.52,1.9,0);aR.position.set(-.52,1.9,0);
 const hv=new Vox();hv.box(0,0,0,11,10,9,o.skin);
 hv.box(2,5,8,2,2,1,'#fff').box(7,5,8,2,2,1,'#fff');hv.box(3,5,8,1,2,1,'#15110f').box(7,5,8,1,2,1,'#15110f');hv.box(2,8,8,2,1,1,o.hair).box(7,8,8,2,1,1,o.hair);hv.box(5,3,9,1,2,1,o.skin);
 if(o.beard){hv.box(0,0,1,11,2,8,o.hair).box(0,2,1,1,3,7,o.hair).box(10,2,1,1,3,7,o.hair);hv.box(3,2,8,5,1,1,o.hair)}hv.box(4,1,8,3,1,1,'#fff');
 hv.box(0,9,0,11,2,9,o.hair).box(0,4,0,11,6,2,o.hair).box(0,6,0,1,4,6,o.hair).box(10,6,0,1,4,6,o.hair);
 if(o.style=='twist'){for(let x=0;x<11;x+=2)for(let z=0;z<9;z+=2){const h=1+Math.floor(rnd(x*5+z*3)*3);hv.box(x,11,z,1,h,1,o.hair)}}
 else if(o.style=='band'){hv.box(0,8,0,11,1,9,o.band)}else hv.box(1,11,1,9,1,7,o.hair).box(0,9,8,7,1,1,o.hair);
 const head=hv.mesh(5.5,0,4.5);head.position.y=2;
 body.add(lL,lR,torso,aL,aR,head);S.add(g);return {g,body,lL,lR,aL,aR,head,torso}}
function pose(P,s){P.g.visible=s.on!==0;if(!P.g.visible)return;P.g.position.set(s.x,s.y,s.z||0);P.g.rotation.y=s.ry||0;const k=s.sc||1,q=s.sq||0;P.g.scale.set(k*(1+q*.35),k*(1-q),k*(1+q*.35));
 const r=s.run||0,ph=(s.ph||0),sw=Math.sin(ph);P.lL.rotation.x=r*sw*1.0;P.lR.rotation.x=-r*sw*1.0;const up=s.up||0,upR=s.upR??up;
 P.aL.rotation.set(-r*sw*1.1-(s.fl||0),0,.08+up*2.75);P.aR.rotation.set((s.carry?-.9:r*sw*1.1)-(s.fr||0),0,-.08-upR*2.75);
 P.body.position.y=Math.abs(Math.cos(ph))*.18*r;P.body.rotation.x=(s.lean||0);P.head.rotation.set(s.hx||0,s.hy||0,s.hz||0)}
const JSN=player({num:11,numc:'#ffffff',skin:'#8a5534',hair:'#17110e',jersey:'#0b2a4f',trim:'#6fc52d',trim2:'#6fc52d',pants:'#a9b1b8',stripe:'#0b2a4f',sock:'#0b2a4f',style:'twist',beard:1,glove:'#6fc52d',shoe:'#f4f4f0'});
const CJ=player({num:81,numc:'#ffffff',skin:'#6b4029',hair:'#120d0b',jersey:'#0b78bd',trim:'#c3cbd1',trim2:'#c3cbd1',pants:'#c3cbd1',stripe:'#0b78bd',sock:'#0b78bd',style:'band',band:'#f4f4f0',beard:1,shoe:'#1b1b1b'});
const KP=player({num:10,numc:'#ffc72c',skin:'#e3b28e',hair:'#6b4a2f',jersey:'#1646a0',trim:'#ffc72c',trim2:'#ffc72c',pants:'#ffc72c',stripe:'#1646a0',sock:'#1646a0',style:'short',beard:1});
const grey={numc:'#e8e8e8',skin:'#8f949a',hair:'#6d7278',jersey:'#5c6167',trim:'#7a8087',pants:'#b9bdc1',sock:'#5c6167',style:'short'};
const DF=[player({...grey,num:24}),player({...grey,num:52}),player({...grey,num:33})];
// ball
const bv=new Vox();for(let x=-5;x<=5;x++)for(let y=-3;y<=3;y++)for(let z=-3;z<=3;z++){const r=(x*x)/27+(y*y+z*z)/9.5;if(r<=1)bv.set(x,y,z,Math.abs(x)==3?'#ffffff':(y==3||(y==2&&z==0))&&Math.abs(x)<3?'#ffffff':'#9a4a22')}
const ball=bv.mesh(.5,.5,.5,.085);S.add(ball);
// ---------- field
const PX=48,FX=44,TZ=10;const gc=document.createElement('canvas');gc.width=FX*PX;gc.height=TZ*PX;{const g=gc.getContext('2d');const G=['#79d95f','#70d057','#82e068','#6ac852','#75d45b'];for(let i=0;i<FX*2;i++)for(let j=0;j<TZ*2;j++){g.fillStyle=G[Math.floor(rnd(i*17.3+j*91.7)*5)];g.fillRect(i*PX/2,j*PX/2,PX/2,PX/2)}
 g.fillStyle='rgba(255,255,255,.95)';for(let j=0;j<2;j++)g.fillRect(0,j*5*PX+PX*2.4,FX*PX,PX*.13);for(let k=0;k<10;k++)for(const hx of [5.5,16.5,24,33,38])g.fillRect(hx*PX,k*PX+PX*.4,PX*.55,PX*.08)}
const gt=new T.CanvasTexture(gc);gt.colorSpace=T.SRGBColorSpace;gt.wrapT=T.RepeatWrapping;gt.anisotropy=16;const FL=27;gt.repeat.set(1,FL/TZ);
const top=new T.Mesh(new T.PlaneGeometry(FX,FL),new T.MeshLambertMaterial({map:gt}));top.rotation.x=-Math.PI/2;top.position.set(9,0,-FL/2+7.5);top.receiveShadow=true;S.add(top);
const slab=new T.Mesh(new T.BoxGeometry(FX,1.1,FL),new T.MeshLambertMaterial({color:'#3f9135'}));slab.position.set(9,-.56,-FL/2+7.5);S.add(slab);
for(const x of [-13,31]){const m=new T.Mesh(new T.BoxGeometry(.3,.02,FL),new T.MeshLambertMaterial({color:'#fff'}));m.position.set(x,.02,-FL/2+7.5);S.add(m)}
// ---------- stacks: one slab = 100 yards (or one game)
const U=.245,SW=2.35;const sg=new T.BoxGeometry(SW,U-.03,2);
function stack(c1,c2){const m=new T.InstancedMesh(sg,new T.MeshLambertMaterial(),22);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.setColorAt(0,new T.Color(c1));S.add(m);return {m,c1:new T.Color(c1),c2:new T.Color(c2||c1)}}
const ST={cj:stack('#0b78bd'),js:stack('#143a68','#9fd673'),kp:stack('#1646a0'),y1:stack('#5f93c4'),y2:stack('#3d6fa3'),y3:stack('#27538a'),y4:stack('#143a68')};
const mt=new T.Matrix4();
function setStack(s,x,h,solid=99,hot=-1,drop=0){s.top=h*U;s.x=x;for(let i=0;i<22;i++){const f=Math.max(0,Math.min(1,h-i));const j=(rnd(i*3.3+x)-.5)*.07;mt.makeScale(f>0?1:0,f||.0001,f>0?1:0);mt.setPosition(x+j+(i==hot?drop:0),i*U+f*U/2+0,j*.5);s.m.setMatrixAt(i,mt);const c=(i==hot?new T.Color('#ff7a1a'):(i+.02>=solid?s.c2:s.c1)).clone();c.multiplyScalar(i%2?1:.93);s.m.setColorAt(i,c)}s.m.instanceMatrix.needsUpdate=true;s.m.instanceColor.needsUpdate=true;s.m.visible=h>.01}
// ---------- overlay
const ui=document.getElementById('ui');const EL={};
const el=(id,cls,html,st='')=>{const d=document.createElement('div');d.className=cls;d.innerHTML=html;d.style.cssText+=st;ui.appendChild(d);EL[id]=d;return d};
const v3=new T.Vector3();const proj=(x,y,z)=>{v3.set(x,y,z).project(C);return [(v3.x+1)*W/2,(1-v3.y)*H/2]};
const show=(id,o,x,y,sc=1)=>{const d=EL[id];d.style.opacity=o;d.style.visibility=o>.01?'visible':'hidden';if(x!==undefined)d.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) scale(${sc})`};
const pop=(t,a,b)=>{const p=Math.max(0,Math.min(1,(t-a)/.28));return [Math.min(1,p*3)*Math.max(0,Math.min(1,(b-t)/.18)),.5+.5*E.back(p)]};
const TT=[['5 YARDS SHORT','NFL RECEIVING RECORD',-1,5.45],['THE RECORD','2012',5.6,11.5],['THE CLOSEST','2021',11.6,15.1],['THE CLIMB','2023 TO 2025',15.5,23.3],['THIS YEAR','14 GAMES IN',23.45,27.9],['THE MATH','3 GAMES LEFT',28,33.5],['THE CATCH','2012 VS 2026',33.65,39.75],['DOES IT COUNT?','YOU DECIDE',39.85,44.75],['FOLLOW FOR MORE','A NEW STORY EVERY DAY',44.85,99]];
TT.forEach((a,i)=>el('tt'+i,'tt',`<i>${a[1]}</i><b>${a[0]}<u>${a[0].endsWith('?')?'':'.'}</u></b>`));
for(const [i,h] of Object.entries({nCJ:'1,964',nJS:'1,613',nKP:'1,947',n1:'628',n2:'1,130',n3:'1,793',n4:'1,613',g16:'16<s>GAMES</s>',g17:'17<s>GAMES</s>'}))el(i,'num',h.includes('<s>')?h:h+'<s>YARDS</s>');
for(const [i,h] of Object.entries({lCJ:'JOHNSON<s>2012</s>',lJS:'SMITH-NJIGBA<s>THIS YEAR</s>',lKP:'KUPP<s>2021</s>',l1:'2023<s>ROOKIE</s>',l2:'2024<s>YEAR 2</s>',l3:'2025<s>YEAR 3</s>',l4:'2026<s>SO FAR</s>'}))el(i,'lab',h);
el('rec','lab','1,964 RECORD','color:#ff6b0f;font-size:44px');el('pace','chip','<b id=pc>1,613</b><s>ON PACE FOR</s>');el('cCJ','chip','<b>CALVIN JOHNSON</b><s>LIONS RECEIVER</s>');el('cKP','chip hot','<b>17 YARDS SHORT</b>');el('cJS','chip','<b>JAXON SMITH-NJIGBA</b><s>SEAHAWKS RECEIVER</s>');
el('need','card','<b>117</b><s>YARDS A GAME<br>TO TIE IT</s>');el('avg','card hot','<b>115</b><s>YARDS A GAME<br>HIS AVERAGE</s>');el('yes','card yes','<b>YES</b>');el('no','card no','<b>NO</b>');el('send','chip hot big','<b>SEND THIS TO A LIONS FAN</b>');
const YR=[...Array(13)].map((_,i)=>2013+i);YR.forEach((y,i)=>el('yr'+i,'tile',`<b>✕</b><s>${y}</s>`));[...Array(17)].forEach((_,i)=>el('gm'+i,'tile g'+(i<14?'':' open'),`<b>${i+1}</b>`));
const line=document.getElementById('ln');
const CAP=[[0,'JAXON SMITH-NJIGBA'],[1.36,'IS ON PACE TO MISS'],[2.52,'THE NFL RECEIVING RECORD'],[4.16,'BY FIVE YARDS',5.6],[5.75,'CALVIN JOHNSON'],[6.28,'SET IT IN 2012',7.95],[8.15,'1,964 YARDS',9.4],[9.64,'NOBODY HAS TOUCHED IT SINCE',11.45],[11.74,'COOPER KUPP'],[12.2,'GOT THE CLOSEST',13.45],[13.62,'HE MISSED BY 17',15.05],[15.25,'NOW LOOK AT'],[15.8,'SMITH-NJIGBA'],[16.66,'AS A ROOKIE'],[17.68,'628 YARDS',19.8],[20.1,'THEN 1,130',21.35],[21.55,'THEN 1,793',23.3],[23.58,'THIS YEAR'],[24.3,"HE'S AT 1,613",26.0],[26.1,'3 GAMES LEFT'],[26.72,'STARTING TONIGHT',27.95],[28.12,'HE NEEDS 117 A GAME'],[29.85,'JUST TO TIE IT',31.1],[31.32,"HE'S AVERAGING 115",33.4],[33.8,"BUT HERE'S THE CATCH",34.95],[35.2,'JOHNSON DID IT'],[35.84,'IN 16 GAMES',37.5],[37.7,'SMITH-NJIGBA GETS 17',39.7],[39.87,'SO IF HE BREAKS IT'],[40.76,'IN GAME 17',41.9],[42.04,'DOES IT COUNT?',43.2],[43.36,'',44.9]];
el('cap','cap','');
// ---------- camera: x, height, distance, target y, pan
const CAM={x:[[0,.35],[5,.1],[5.5,.1],[6.4,-2.2],[11.5,-2.2],[12.3,0],[14.95,0],[15.65,10.7],[19.7,11.0],[20.6,12.3],[21.4,12.3],[22.2,13.6],[24.5,13.8],[25.4,14.9],[27.9,14.9],[28.8,14],[33.3,14],[33.95,0],[40.2,0],[41,.35],[41.4,.35],[42,0],[46.6,0]],
 y:[[0,7.5],[5.4,8.4],[6.4,6.4],[11.5,6.8],[12.3,8],[14.95,8],[15.65,4.8],[19.7,5.2],[22.2,7.6],[27.9,8.4],[28.8,3.4],[33.3,3.0],[34.1,7.4],[39.6,8],[46.6,8.4]],
 d:[[0,35],[3.8,32.5],[5.4,32],[6.4,33.5],[11.5,33],[12.3,33],[14.95,31.5],[15.65,22],[19.6,21.5],[20.3,30],[21.4,31],[22.2,33],[23.4,32.5],[25.4,38.5],[27.9,37.5],[28.8,21],[33.3,18.5],[34.1,33],[39.6,31.5],[40.2,31.5],[41.0,29.3],[41.4,29.3],[42,33.5],[44.8,33.2],[46.6,31]],
 ty:[[0,2.7],[5.4,2.5],[6.4,2.6],[11.5,2.5],[12.3,2.6],[14.95,2.5],[15.65,1.5],[19.7,1.5],[22.2,2.4],[25.4,2.95],[27.9,2.9],[28.8,1.5],[33.3,1.35],[34.1,2.5],[40.2,2.6],[41,2.6],[41.4,2.6],[42,2.75],[44.8,2.75],[46.6,2.5]]};
const sX=[10.7,13.4,16.1,18.8];
function hop(t,a,b,x0,y0,x1,y1,h=1.6){const p=Math.max(0,Math.min(1,(t-a)/(b-a)));return {x:x0+(x1-x0)*p,y:y0+(y1-y0)*E.io(p)+4*h*p*(1-p),p}}
const land=(t,a)=>t>a&&t<a+.3?Math.sin((t-a)/.3*Math.PI)*.22:0;
const drop=(t,a,b,h=14)=>K(t,[[a,h],[b,0,'in']]);
function seek(T0){const t=T0<25.6?T0:T0<28.2?25.6+(T0-25.6)*(2.085/2.6):T0-.515;
 // stacks
 const cj=K(t,[[15.0,19.64],[15.6,0,'in'],[35.2,0],[35.9,16,'back'],[99,16]]);setStack(ST.cj,-2.2,cj);
 let js,solid=16.13,hot=-1,dr=0;if(t<16)js=K(t,[[1.7,16.13],[4.1,19.59,'io'],[5.3,19.59],[5.85,0,'in']]);else{js=K(t,[[37.4,0],[38.0,16,'back'],[38.3,16],[38.301,17],[99,17]]);solid=99;if(t>38.3){hot=16;dr=K(t,[[38.3,7],[38.6,0,'out']])}}
 setStack(ST.js,2.2,js,solid,hot,dr);
 setStack(ST.kp,2.2,K(t,[[11.6,0],[12.2,19.47,'out'],[15.0,19.47],[15.6,0,'in']]));
 const ys=(s,x,v,a)=>setStack(s,x,K(t,[[a,0],[a+.45,v,'out'],[27.7,v],[28.2,0,'in']]));ys(ST.y1,sX[0],6.28,17.45);ys(ST.y2,sX[1],11.30,19.95);ys(ST.y3,sX[2],17.93,21.4);ys(ST.y4,sX[3],16.13,24.75);
 // JSN
 let a={x:2.2,y:ST.js.top,up:0,ry:0};
 if(t<6.35){const j=t<4.3?Math.abs(Math.sin(t*5.2+.9))*.55:0;a.y+=j;a.up=t<4.3?.75+.25*Math.sin(t*10.4):K(t,[[4.3,.9],[4.6,0]]);a.hx=K(t,[[4.4,0],[4.8,.35]]);if(t>5.3){a.x=K(t,[[5.55,2.2],[6.3,10,'in']]);a.ry=K(t,[[5.4,0],[5.6,1.5]]);a.run=K(t,[[5.5,0],[5.7,1]]);a.ph=t*16;a.hx=0;a.up=0}}
 else if(t<15.05)a.on=0;
 else if(t<27.8){a.x=sX[0];const y1=6.28*U,y2=11.3*U,y3=17.93*U,y4=16.13*U;
  if(t<17.4){a.y=drop(t,15.05,15.45);a.sq=land(t,15.45);a.up=K(t,[[15.7,1],[16,0]]);a.ry=K(t,[[15.8,-.5],[16.3,0]])+Math.sin(t*2)*.1}
  else if(t<20.0){a.y=ST.y1.top+K(t,[[17.45,0],[17.7,.5],[17.95,0]]);a.up=K(t,[[17.5,0],[17.7,.8],[18.6,.8],[18.9,0]]);a.ry=Math.sin(t*2)*.12}
  else if(t<21.5){const h=hop(t,20.02,20.5,sX[0],y1,sX[1],y2,.9);a.x=h.x;a.y=h.p<1?h.y:y2;a.sq=land(t,20.5);a.up=h.p<1?1:K(t,[[20.5,1],[20.9,.1]]);a.ry=h.p<1?.7:.15}
  else if(t<24.85){const h=hop(t,21.5,22.0,sX[1],y2,sX[2],y3,1.0);a.x=h.x;a.y=h.p<1?h.y:y3+Math.max(0,Math.sin((t-22.2)*6))*.3*win(t,22.2,23.4,.2);a.sq=land(t,22.0);a.up=h.p<1?1:K(t,[[22,1],[23.3,1],[23.7,0]]);a.ry=h.p<1?.7:0}
  else{const h=hop(t,24.85,25.3,sX[2],y3,sX[3],y4,1.0);a.x=h.x;a.y=h.p<1?h.y:y4;a.sq=land(t,25.3);a.up=h.p<1?.8:0;a.ry=h.p<1?.7:-.2;a.hx=K(t,[[26.4,0],[26.8,-.4]])}}
 else if(t<33.95){const p=K(t,[[27.7,0],[28.45,1,'in']]);a={x:sX[3]+(14-sX[3])*p,y:16.13*U*(1-p),z:2*p,run:K(t,[[28.2,0],[28.6,1],[33.4,1],[33.6,0]]),ph:t*13,carry:t>28.6,lean:.14*p,up:t<28.4?.8:0,ry:.0};}
 else if(t<37.0)a.on=0;
 else{a.y=(t<38.3?ST.js.top:0);if(t<37.4)a.y=drop(t,37.0,37.4);else if(t<38.12)a.y=t<38.05?ST.js.top:16*U;else a.y=16*U+K(t,[[38.12,0],[38.36,1.75,'out'],[38.56,1.75],[38.8,U,'in'],[99,U]]);a.sq=land(t,37.4)+land(t,38.8);a.up=K(t,[[38.1,0],[38.3,1],[39.6,1],[39.9,0],[42.0,0],[42.3,.45],[43.2,.45],[43.4,0],[44.9,0],[45.1,1]]);a.ry=K(t,[[39.8,0],[40.2,-.7],[41.9,-.7],[42.2,0]]);if(t>=41.9&&t<43.33){a.ry=-.62;a.hy=0}a.y+=t>45.05?Math.abs(Math.sin((t-45.05)*7))*.28:0}
 if(a.on!==0){a.hy=(a.hy||0)+Math.sin(t*1.7)*.08}a.sc=1.0;pose(JSN,a);
 // Johnson
 let c={x:-2.2,y:ST.cj.top};
 if(t<15.6){c.fl=c.fr=0;c.up=K(t,[[6.4,0],[6.8,0],[8.1,0],[8.35,1],[9.3,1],[9.6,0]]);c.ry=t<5.4?.28:K(t,[[5.5,.28],[6.2,0],[12.2,0],[12.5,.6],[13.5,.6],[13.8,0]]);c.hy=win(t,9.65,11.4,.2)*Math.sin(t*9)*.45+win(t,13.8,15,.2)*Math.sin(t*9)*.4;c.y+=Math.abs(Math.sin(t*3))*.05}
 else if(t<33.2)c.on=0;else{c.y=t<35.2?drop(t,33.25,33.6):ST.cj.top;c.sq=land(t,33.6);c.up=K(t,[[35.8,0],[36,1],[36.9,1],[37.2,0],[44.9,0],[45.1,1]]);c.ry=K(t,[[34.3,-.35],[35.2,0],[38.4,0],[38.8,.7],[41.9,.7],[42.2,0]]);c.hx=K(t,[[38.4,0],[38.8,-.2],[42,-.2],[42.2,0]]);c.hy=win(t,42.2,44.8,.2)*Math.sin(t*9)*.5;if(t>=41.9&&t<43.33){c.ry=.62;c.hy=Math.sin(t*9)*.25}c.y+=t>45.05?Math.abs(Math.sin((t-45.05)*7+1))*.28:0}
 pose(CJ,c);
 let k={x:2.2,y:ST.kp.top};if(t<12.0||t>15.6)k.on=0;else{k.y=t<12.35?ST.kp.top+drop(t,12.0,12.35,10):ST.kp.top;k.sq=land(t,12.35);k.up=K(t,[[12.3,1],[13.5,1],[13.8,0]]);k.hx=K(t,[[13.7,0],[14.1,.4]]);k.ry=-.1;}pose(KP,k);
 // chase
 const run=win(t,28.25,33.7,.01);DF.forEach((P,i)=>{const z=[-1.2,-2.6,-4.6][i]+[1.1,.7,.9][i]*K(t,[[28.5,0],[33.4,1.6]]),x=14+[-1.75,1.7,-.2][i]+[-9,9,9][i]*K(t,[[28.25,1],[28.95,0,'out']])+Math.sin(t*1.4+i)*.25;pose(P,{on:run?1:0,x,y:0,z,run:1,ph:t*13+i*1.9,fl:1.3,fr:1.3,lean:.2,ry:i==0?.18:i==1?-.18:0})});
 gt.offset.y=run?-(-1)*0+K(t,[[28.4,0],[33.6,5.6,'lin']])*1:0;
 // ball: carried, or tossed up on the opening stack
 ball.visible=true;if(t<4.3){ball.position.set(2.2,Math.min(JSN.g.position.y+3.5+Math.abs(Math.sin(t*5.2+.4))*.7,ST.js.top<4.3?99:ST.js.top+3.35),t<2.5?.3:-1.15);ball.rotation.set(t*3,.4,t*5)}else if(t>28.6&&t<33.8){ball.position.set(14-.62,1.55+JSN.g.position.y+JSN.body.position.y,2.55);ball.rotation.set(.3,1.2,.2)}else ball.visible=false;
 // camera
 let cx=K(t,CAM.x),cy=K(t,CAM.y),cd=K(t,CAM.d),ty=K(t,CAM.ty);const cu=t>=41.9&&t<43.33;if(cu){cx=.2;cy=6.6;cd=26-(t-41.9)*1.0;ty=4.0}const sway=Math.sin(t*.55)*.9;C.position.set(cx+sway+ (t<5.4?K(t,[[0,2.6],[4.5,-.6]]):0),cy,cd);C.lookAt(cx,ty,0);C.setViewOffset(W,H,0,-95,W,H);C.updateMatrixWorld();
 sun.position.set(cx-9,20,15);sun.target.position.set(cx,2,0);sun.target.updateMatrixWorld();
 R.render(S,C);
 // overlay
 TT.forEach((a,i)=>{const o=win(t,a[2],a[3],.16);show('tt'+i,o);EL['tt'+i].style.transform=`translateX(-50%) translateY(${(1-Math.min(1,Math.max(0,(t-a[2])/.25)))*26}px)`});
 const onS=(id,s,o)=>{const p=proj(s.x,Math.max(.6,s.top-.72),1.05);const q=proj(s.x+1,Math.max(.6,s.top-.72),1.05);show(id,o*(s.top>1.1?1:0),p[0],p[1],(q[0]-p[0])/100)};
 const lab=(id,x,o)=>{const p=proj(x,0,1.9),q=proj(x+1,0,1.9);show(id,o,p[0],p[1]+30,Math.min(1.15,(q[0]-p[0])/104))};
 onS('nCJ',ST.cj,win(t,-1,5.4)*1+ (t>=5.4&&t<15.0?1:0)*win(t,8.15,15.0));lab('lCJ',-2.2,t<15.1?win(t,-1,15.0):win(t,35.5,44.8)*(t>=41.9&&t<43.33?0:1));
 onS('nJS',{x:2.2,top:Math.min(ST.js.top,16.13*U)},win(t,-1,5.35));lab('lJS',2.2,t<6?win(t,-1,5.4):win(t,37.8,44.8)*(t>=41.9&&t<43.33?0:1));
 onS('nKP',ST.kp,win(t,12.35,15));lab('lKP',2.2,win(t,12.1,15));
 [['1',ST.y1,17.7],['2',ST.y2,20.45],['3',ST.y3,21.95],['4',ST.y4,25.2]].forEach(([i,s,a])=>{onS('n'+i,s,win(t,a,27.75));lab('l'+i,s.x,win(t,a-.2,27.75))});
 onS('g16',ST.cj,win(t,35.95,44.9));onS('g17',ST.js,t<38.6?0:win(t,38.6,44.9));
 for(const i of ['lCJ','lJS'])EL[i].lastChild.style.opacity=t>39.9&&t<41.9?0:1;{const p=proj(9.6,19.64*U,1.05);show('rec',win(t,25.35,27.75),Math.max(p[0]+60,170),p[1]-34)}
 // record line
 let lo=win(t,-1,5.3)+win(t,12.3,14.9)+win(t,25.3,27.8);if(lo>0){const x0=t<20?-3.5:8.5,x1=t<20?3.9:20.4;const p=proj(x0,19.64*U,1.05),q=proj(x1,19.64*U,1.05);line.setAttribute('x1',p[0]);line.setAttribute('y1',p[1]);line.setAttribute('x2',q[0]);line.setAttribute('y2',q[1])}line.style.opacity=lo;
 const at=(id,x,y,a,b)=>{const p=proj(x,y,0),o=pop(t,a,b);show(id,o[0],p[0],p[1],o[1])};
 {const p=proj(2.2,16.13*U,1.05);const o=pop(t,1.7,5.35);EL.pace.classList.toggle('hot',t>4.35);show('pace',o[0],Math.min(p[0],840),p[1]+225,o[1]*(t>4.35?1+.18*Math.exp(-(t-4.35)*7):1));document.getElementById('pc').textContent=Math.round(ST.js.top/U*100).toLocaleString('en-US')}
  {const p=proj(-2.2,ST.cj.top+1.5,0),o=pop(t,6.35,9.4);show('cCJ',o[0],Math.min(p[0]+300,838),p[1],o[1]*.8)}{const p=proj(2.2,ST.kp.top,1.05),o=pop(t,13.75,14.95);show('cKP',o[0],Math.min(p[0],800),p[1]+225,o[1])}
 at('cJS',sX[0],3.95,15.8,17.35);
 YR.forEach((_,i)=>{const o=pop(t,9.62+i*.1,11.4);show('yr'+i,o[0],540+(i-6)*78,398,o[1])});
 [...Array(17)].forEach((_,i)=>{const r=i<9?0:1,n=r?8:9,c=r?i-9:i,o=pop(t,i<14?25.0+i*.055:26.12+(i-14)*.18,27.85);show('gm'+i,o[0],540+(c-(n-1)/2)*102,420+r*100,o[1])});
 {let o=pop(t,28.34,33.45);show('need',o[0],K(t,[[31.4,540],[31.75,300]]),470,o[1]);o=pop(t,31.75,33.45);show('avg',o[0],780,470,o[1])}
 {let o=pop(t,41.85,43.3);show('yes',o[0],330,408,o[1]);o=pop(t,42.05,43.3);show('no',o[0],750,408,o[1]);o=pop(t,43.4,44.8);show('send',o[0],540,408,o[1])}
 let cur=null;CAP.forEach((c,i)=>{const e=c[2]??(CAP[i+1]?CAP[i+1][0]:99);if(t>=c[0]-.03&&t<e-.03)cur=c});const cp=EL.cap;if(cur&&cur[1]){cp.textContent=cur[1];const p=Math.min(1,(t-cur[0]+.03)/.12);cp.style.visibility='visible';cp.style.transform=`translate(-50%,-50%) scale(${.88+.12*E.out(p)})`}else cp.style.visibility='hidden';
}
window.OPENER={DURATION:D,seek,ready:false};document.fonts.ready.then(()=>{seek(0);OPENER.ready=true});
