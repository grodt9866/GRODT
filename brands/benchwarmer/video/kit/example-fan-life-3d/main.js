import * as T from 'three';
const D=50.4, W=1080,H=1920;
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
const NAVY='#12305e',SIL='#b4bec8',ORG='#ff6b0f';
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
  else if(o.style=='cap'){h.box(0,8,0,11,3,9,NAVY).box(1,11,1,9,1,7,NAVY).box(1,8,9,9,1,4,'#2a62b8').box(0,4,0,11,4,2,H)}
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
 person({skin:sk,hair:'#7b5a3c',bc:'#8b7a69',jersey:NAVY,band:SIL,pants:'#4a678f',long:1,beard:1,style:'bald'}),
 person({skin:'#efc09b',hair:hr,jersey:'#f4f4f0',pants:'#f4f4f0',shoe:'#efc09b',style:'baby'}),
 person({skin:'#e8b48e',hair:hr,jersey:'#2a62b8',band:'#f4f4f0',pants:'#4a678f',style:'mess',shoe:'#d6342c'}),
 person({skin:'#e8b48e',hair:hr,jersey:NAVY,band:SIL,pants:'#4a678f',style:'cap'}),
 person({skin:sk,hair:hr,jersey:NAVY,band:SIL,pants:'#6f7780',long:1,style:'mess'}),
 person({skin:sk,hair:hr,jersey:NAVY,band:SIL,pants:'#4a678f',long:1,style:'short'}),
 person({skin:sk,hair:hr,jersey:NAVY,band:SIL,pants:'#4a678f',long:1,beard:1,style:'short'})];
// tile -> [model, scale, flag wear]
const AGE=[[0,.98,2],[1,.62,0],[2,.62,0],[3,.72,0],[3,.77,0],[3,.88,1],[4,.98,1],[5,1.0,1],[6,1.02,2],[6,1.02,2],[0,1.02,2],[0,.98,2]];
const DADP=person({skin:sk,hair:'#d3d6d8',bc:'#d3d6d8',jersey:'#f4f4f0',band:NAVY,pants:'#6f7780',long:1,style:'short',beard:1});
// ---------- the flag: one object his whole life, worse every time
function flag(w){const v=new Vox(),c=['#2f6fd0','#4a76b4','#7d93ad'][w],c2=['#ffffff','#e6e6df','#c9c7bd'][w];v.box(0,-3,0,1,20,1,w==2?'#8a7a62':'#a67c4a');if(w==2)v.box(-1,5,-1,3,2,3,'#c9ccd0');
 for(let x=1;x<14;x++){const h=Math.max(1,Math.round((14-x)*.36));for(let y=-h;y<=h;y++){if(w==1&&((x>10&&y>0)||(x==6&&y==2)))continue;if(w==2&&(x>10-(((y+6)*7)%3)||(x==5&&(y==2||y==3))||(x==6&&y==2)||(x==8&&y==-1)||(x==3&&y==-4)||(x==4&&y==-3)))continue;v.set(x,11+y,0,Math.abs(y)<=0&&x<10?c2:x<3?c2:c)}}
 if(w==2)v.box(3,8,-1,4,1,3,'#c9ccd0');const m=v.mesh(.5,0,.5);S.add(m);return m}
const FG=[flag(0),flag(1),flag(2)],FGb=flag(0);
function hold(P,m,tilt,sc,yaw=0){P.g.updateMatrixWorld(true);m.visible=P.g.visible;P.fh.getWorldPosition(m.position);m.rotation.set(0,yaw,tilt);m.scale.setScalar(sc)}
// ---------- football players (team colors only)
const DAL={skin:'#b77e55',jersey:'#f4f4f0',numc:NAVY,trim:NAVY,pants:'#a9b4be',sock:NAVY,helmet:'#b9c3cc',stripe:NAVY},GB={skin:'#8a5534',jersey:'#1f4d33',numc:'#fff',trim:'#ffb81c',pants:'#ffb81c',sock:'#1f4d33',helmet:'#ffb81c',stripe:'#fff'},SEA={skin:'#8a5534',jersey:'#1d3f6b',numc:'#fff',trim:'#69be28',pants:'#1d3f6b',helmet:'#1d3f6b',stripe:'#69be28'},SF={skin:'#8a5534',jersey:'#a51d24',numc:'#fff',trim:'#fff',pants:'#c9a96a',helmet:'#c9a96a',stripe:'#a51d24'};
const TM={romo:person({...DAL,skin:sk,num:9}),kick:person({...DAL,skin:sk}),sea:person({...SEA}),dez:person({...DAL,skin:'#6b4029',num:88}),gbd:person({...GB}),ref:person({skin:sk,hair:'#16130f',jersey:'#f4f4f0',pants:'#16130f',long:1,ref:1,style:'cap'}),qb:person({...DAL,skin:'#a86f49',num:4}),o1:person({...DAL}),o2:person({...DAL}),s1:person({...SF}),s2:person({...SF}),seven:person({...GB,num:7})};
// ---------- props
const bv=new Vox();for(let x=-5;x<=5;x++)for(let y=-3;y<=3;y++)for(let z=-3;z<=3;z++){if(x*x/27+(y*y+z*z)/9.5<=1)bv.set(x,y,z,Math.abs(x)==3?'#ffffff':(y==3||(y==2&&z==0))&&Math.abs(x)<3?'#ffffff':'#9a4a22')}
const ballM=bv.mesh(.5,.5,.5,.075);S.add(ballM);const pile=new T.InstancedMesh(ballM.geometry,ballM.material,48);pile.castShadow=true;pile.frustumCulled=false;S.add(pile);
const XS=12,TX=i=>i*XS;
const GR=[['#79d95f','#70d057','#82e068','#6ac852'],['#d8a56b','#cf9a5f','#deae76','#c89257'],['#f1f6fb','#e6eef6','#ffffff','#dde8f2']];
const KIND=[0,1,1,0,0,1,0,0,0,0,2,0];
KIND.forEach((k,i)=>{const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');for(let a=0;a<16;a++)for(let b=0;b<16;b++){g.fillStyle=GR[k][Math.floor(rnd(a*17.3+b*91.7+i)*4)];if(k==1)g.fillStyle=GR[k][(b+(a>7?2:0))%4];g.fillRect(a*64,b*64,64,64)}
 if([3,6,7,8,9].includes(i)){g.fillStyle='rgba(255,255,255,.92)';for(const y of [200,520,840])g.fillRect(0,y,1024,16)}
 if([1,2,5].includes(i)){g.fillStyle='#2a62b8';g.fillRect(170,330,684,480);g.fillStyle='#f4f4f0';g.fillRect(200,360,624,20);g.fillRect(200,760,624,20)}
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=16;
 const t=new T.Mesh(new T.PlaneGeometry(9.2,8.4),new T.MeshLambertMaterial({map:tx}));t.rotation.x=-Math.PI/2;t.position.set(TX(i),0,-.6);t.receiveShadow=true;S.add(t);
 const edge=['#4fae40','#b07a48','#d3e0ec'][k];[[9.2,.45,8.4,edge],[9.2,.75,8.4,'#ff6b0f'],[8.5,.9,7.7,'#12305e'],[7.1,.9,6.3,'#1b427d'],[5.2,.8,4.5,'#12305e']].reduce((y,[w,h,d,c])=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:c}));m.position.set(TX(i),y-h/2,-.6);m.receiveShadow=true;S.add(m);
  if(c=='#12305e'&&w>8)for(let q=-4;q<=4;q++){const st=new T.Mesh(new T.CylinderGeometry(.27,.27,.16,18),new T.MeshLambertMaterial({color:'#2a62b8'}));st.rotation.x=Math.PI/2;st.position.set(TX(i)+q*.92,y-h/2,-.6+d/2+.06);S.add(st)}
  return y-h},-.005)});
// clouds
const CL=[];for(let i=0;i<34;i++){const v=new Vox();for(let k=0;k<5;k++)v.box(Math.floor(rnd(i*7+k)*7),Math.floor(rnd(i*3+k*5)*2),Math.floor(rnd(i+k*11)*3),4+Math.floor(rnd(k+i)*4),2,3,'#ffffff');const m=v.mesh(5,0,2,.42);m.material=new T.MeshBasicMaterial({color:'#ffffff'});m.castShadow=m.receiveShadow=false;m.position.set(-8+i*4.6,(rnd(i*2.2)-.42)*15,-14-rnd(i)*9);S.add(m);CL.push(m)}
// boards
function board(w,h,st={}){const c=document.createElement('canvas');c.width=Math.round(w*180);c.height=Math.round(h*180);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;const f=new T.MeshBasicMaterial({map:tx}),s=new T.MeshLambertMaterial({color:st.side||'#0d1626'});const m=new T.Mesh(new T.BoxGeometry(w,h,.5),[s,s,s,s,f,s]);m.castShadow=m.receiveShadow=true;const g=grp();g.add(m);m.position.y=h/2;if(st.legs)for(const x of [-w*.32,w*.32]){const l=new T.Mesh(new T.BoxGeometry(.3,st.legs,.3),s);l.position.set(x,-st.legs/2,0);l.castShadow=true;g.add(l)}
 let key='',last=null;return {g,m,redo(){key='';if(last)this.set(...last)},set(lines,bg='#101c33'){last=[lines,bg];const k=JSON.stringify([lines,bg]);if(k==key)return;key=k;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);x.strokeStyle='rgba(255,255,255,.22)';x.lineWidth=14;x.strokeRect(7,7,c.width-14,c.height-14);x.textAlign='center';x.textBaseline='middle';lines.forEach(([s,sz,y,col])=>{x.fillStyle=col||'#fff';x.font=`${sz}px Anton`;x.fillText(s,c.width/2,y*c.height)});tx.needsUpdate=true}}}
const B={};
const place=(b,i,x,y,z,ry=0)=>{b.g.position.set(TX(i)+x,y,z);b.g.rotation.y=ry;b.y0=y;return b};
[0,1,2].forEach(k=>{B['L'+k]=place(board(4.6,1.25,{side:'#7c1f1a'}),2,.9,k*1.27,-2.2);B['L'+k].set([[`${2000+k}    5-11`,150,.55,'#fff']],'#d6342c')});
const score=(n,i,x,y,z,a,b,w=4.4)=>{B[n]=place(board(w,2.5,{legs:y}),i,x,y,z);B[n].set([[a,170,.3,'#9fb3cf'],[b,170,.71,'#ff8a3a']])};
score('s3',3,-1.2,2.7,-3.4,'SEA 21','DAL 20',3.4);score('s4',4,1.0,3.3,-3.2,'NYG 21','DAL 17',4.2);score('s6',6,-1.5,3.4,-3.6,'GB 26','DAL 21');score('s7',7,1.7,3.9,-3.6,'GB 34','DAL 31',3.4);score('s8',8,.2,4.0,-3.2,'','',5.4);score('s9',9,.3,4.9,-3.4,'GB 48','DAL 32',5.2);
B.w5=place(board(4.7,2.5,{legs:3.9}),5,1.25,3.9,-3.2);B.w5.set([['34-14',230,.4,'#ffd23f'],['PLAYOFF WIN',100,.8,'#fff']],'#1b5e2f');
B.l5=place(board(5.6,4.9,{side:'#7c1f1a'}),5,.5,0,-1.3);B.l5.set([['34-3',360,.28,'#fff']],'#d6342c');
B.p4=place(board(2.5,2.0,{side:'#c98f12'}),4,-1.0,0,.0);B.p4.m.scale.z=4;B.p4.set([['#1',240,.42,'#5a3d00'],['SEED',90,.82,'#5a3d00']],'#ffc72c');
[0,1,2].forEach(k=>{B['o'+k]=place(board(2.1,2.05,{side:'#7c1f1a'}),10,-2.3+k*2.3,0,1.7);B['o'+k].set([[String(2024+k),130,.3,'#fff'],['OUT',150,.7,'#ffe1a8']],'#d6342c')});
// giant numbers
const G5={3:['11110','00011','00011','01110','00011','00011','11110'],0:['01110','10001','10001','10001','10001','10001','01110']};
const big=(d,c,c2,cell)=>{const g=grp();const geo=new T.BoxGeometry(cell-.03,cell-.03,cell*2);G5[d].forEach((r,y)=>[...r].forEach((b,x)=>{if(b=='1'){const m=new T.Mesh(geo,new T.MeshLambertMaterial({color:(x+y)%2?c:c2}));m.position.set((x-2)*cell,(6-y+.5)*cell,0);m.castShadow=m.receiveShadow=true;g.add(m)}}));return g};
const CE=.64,three=big(3,'#ffc72c','#ffd45a',CE),zero=big(0,'#8b929a','#a0a7ae',CE);
// crib
const crib=x=>{const v=new Vox();for(let i=0;i<=20;i+=3)v.box(i,0,12,1,9,1,'#fff').box(i,0,0,1,9,1,'#fff');v.box(0,9,0,21,1,1,'#fff').box(0,9,12,21,1,1,'#fff').box(0,2,0,21,2,13,'#9cc4ee');for(let k=0;k<=12;k+=3)v.box(0,0,k,1,9,1,'#fff').box(20,0,k,1,9,1,'#fff');v.box(0,9,0,1,1,13,'#fff').box(20,9,0,1,1,13,'#fff');const m=v.mesh(10.5,0,6.5,.125);m.position.set(x,0,0);S.add(m);return m};
const crib1=crib(TX(1)),crib2=crib(TX(11)+1.9);crib2.scale.setScalar(.78);
// trophies (generic cups) on a shelf
const cup=()=>{const G='#ffb81c',L='#ffd65c',v=new Vox().box(2,0,1,7,2,5,'#12305e').box(5,2,3,1,2,1,G).box(4,4,2,3,1,3,G).box(3,5,1,5,5,5,G).box(2,10,0,7,1,7,L);for(const x of [0,9])v.box(x,9,3,2,1,1,L).box(x,6,3,2,1,1,L).box(x?10:0,6,3,1,4,1,L);v.box(4,6,6,1,3,1,'#fff3c4');return v.mesh(5.5,0,3.5,.13)};
const cups=[0,1,2].map(k=>{const m=cup();m.position.set(TX(1)-1.9+k*1.9,4.05,-3.1);S.add(m);return m});{const m=new T.Mesh(new T.BoxGeometry(6.4,.3,1.6),new T.MeshLambertMaterial({color:'#8a5a36'}));m.position.set(TX(1),3.9,-3.1);m.castShadow=true;S.add(m);for(const x of [-2.8,2.8]){const l=new T.Mesh(new T.BoxGeometry(.3,3.8,.3),m.material);l.position.set(TX(1)+x,1.9,-3.1);S.add(l)}}
const cup3=[0,1,2].map(k=>{const m=cup();m.scale.setScalar(.72);S.add(m);return m});
// uprights
const posts=(x,z)=>{const g=grp(),mt=new T.MeshLambertMaterial({color:'#ffd21f'});[[0,1.1,.22,2.2],[-1.6,4.1,.18,3.8],[1.6,4.1,.18,3.8]].forEach(([px,py,w,h])=>{const m=new T.Mesh(new T.BoxGeometry(w,h,w),mt);m.position.set(px,py,0);m.castShadow=true;g.add(m)});const b=new T.Mesh(new T.BoxGeometry(3.38,.2,.2),mt);b.position.y=2.25;b.castShadow=true;g.add(b);g.position.set(x,0,z);return g};
posts(TX(3)+2.2,-3.3);posts(TX(7)-1.7,-3.3);
// 13 wins
const wins=[...Array(13)].map((_,i)=>{const m=new T.Mesh(new T.BoxGeometry(2.1,.25,1.7),new T.MeshLambertMaterial({color:i%2?'#ffc72c':'#ffd865'}));m.castShadow=m.receiveShadow=true;S.add(m);return m});
// tree
{const v=new Vox().box(6,0,6,3,4,3,'#7a4e2e');[[0,15,4],[1,13,7],[2,11,10],[4,7,13],[6,3,16]].forEach(([o,w,y])=>v.box(o,y,o,w,3,w,'#2c7a3f'));for(let i=0;i<34;i++){const y=[4,7,10,13][i%4],o=[0,1,2,4][i%4],w=[15,13,11,7][i%4];v.set(o+Math.floor(rnd(i*3)*w),y+Math.floor(rnd(i)*3),o+w-1,['#ff5a4a','#ffd23f','#58b4f0','#fff'][i%4])}const m=v.mesh(7.5,0,7.5,.24);m.position.set(TX(10)+2.2,0,-2.7);S.add(m)}
const star=new Vox().box(1,0,0,1,3,1,'#ffd23f').box(0,1,0,3,1,1,'#ffd23f').mesh(1.5,0,.5,.24);S.add(star);
// couch
for(const i of [5]){const v=new Vox().box(0,0,0,20,5,9,'#3f6fb5').box(0,5,0,20,6,3,'#355f9d').box(-2,0,0,2,8,9,'#355f9d').box(20,0,0,2,8,9,'#355f9d');const m=v.mesh(10,0,4,.15);m.position.set(TX(i)-2.6,0,-1.9);m.rotation.y=.35;S.add(m)}
// particles: confetti / rain / snow
const NP=170,part=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial(),NP);part.frustumCulled=false;S.add(part);const mx=new T.Matrix4(),ps=new T.Vector3(),sc=new T.Vector3(),cc=new T.Color();
function parts(mode,x0,t,o){part.visible=o>0;if(!part.visible)return;for(let i=0;i<NP;i++){const a=rnd(i*1.7),b=rnd(i*2.9+4),c=rnd(i*5.1+9);const H=12,sp=mode=='rain'?17:mode=='snow'?1.7:3.4+c*1.6;const y=H-((a*H*3+t*sp*(mode=='rain'?1:.8+b*.5))%H);const sw=mode=='rain'?0:Math.sin(t*2+i)*.35;ps.set(x0+(b-.5)*10+sw,y,(c-.6)*8);EU.set(mode=='conf'?t*4+i:0,mode=='conf'?t*3+i*2:0,0);Q.setFromEuler(EU);mode=='rain'?sc.set(.035,.55,.035):mode=='snow'?sc.set(.11,.11,.11):sc.set(.2,.03,.13);sc.multiplyScalar(i/NP<o?1:0);mx.compose(ps,Q,sc);part.setMatrixAt(i,mx);cc.set(mode=='rain'?'#7fa6cf':mode=='snow'?'#ffffff':['#2a62b8','#ffffff','#ff6b0f','#ffc72c'][i%4]);part.setColorAt(i,cc)}part.instanceMatrix.needsUpdate=part.instanceColor.needsUpdate=true}
// ---------- overlay
const ui=document.getElementById('ui'),EL={};
const el=(id,cls,html)=>{const d=document.createElement('div');d.className=cls;d.innerHTML=html;ui.appendChild(d);EL[id]=d;return d};
const pop=(t,a,b)=>{const p=Math.max(0,Math.min(1,(t-a)/.28));return [Math.min(1,p*3)*Math.max(0,Math.min(1,(b-t)/.14)),.5+.5*E.back(p)]};
const TS=[0,4.92,6.95,10.9,13.95,18.95,23.95,27.6,31.83,35.6,39.42,44.2,48.55];
const TT=[['COWBOYS TITLES SINCE 1993','DAD 3. SON 0'],['1996','AGE ZERO'],['2000 TO 2002','AGE 4'],['JANUARY 2007','AGE 10'],['JANUARY 2008','AGE 11'],['JANUARY 2010','AGE 13'],['JANUARY 2015','AGE 18'],['JANUARY 2017','AGE 20'],['JANUARY 2022','AGE 25'],['JANUARY 2024','AGE 27'],['DECEMBER 2026','AGE 30'],['30 YEARS LATER','STILL ZERO']];
TT.forEach((a,i)=>el('tt'+i,'tt',`<i>${a[0]}</i><b id=tb${i}>${a[1]}<u>.</u></b>`));
el('send','chip hot big','<b>SEND THIS TO A COWBOYS FAN</b>');el('nc','stamp','NO CATCH');el('el','stamp','ELIMINATED');el('cap','cap','');
const pc=(id,o)=>{const d=EL[id];d.style.opacity=o;d.style.visibility=o>.01?'visible':'hidden'};
const CAP=window.CAPS;
const land=(t,a,d=.3)=>t>a&&t<a+d?Math.sin((t-a)/d*Math.PI)*.24:0;
const fall=(t,a,h=11,d=.17)=>t<a-d?99:K(t,[[a-d,h],[a,0,'in'],[a+.09,.28,'out'],[a+.18,0,'in']]);
const jump=(t,f=7,h=.5)=>Math.abs(Math.sin(t*f))*h;
// ---------- shots: [t, dx, camY above target, dist, targetY, yaw, cut]
const SH=[
 [[0,0,2.6,33.5,4.0,.26],[3.5,0,2.4,29,3.8,-.12],[3.52,2.3,1.4,16,2.5,.2,1],[4.9,2.3,1.2,13.5,2.6,.04]],
 [[0,0,3.4,20,1.9,.3],[.9,0,3.2,24,2.7,.12],[2.1,0,3,25.5,2.8,-.05]],
 [[0,.2,3.6,25,2.0,-.25],[1.7,.2,3.2,25.5,2.2,-.1],[3.9,.2,2.8,23.5,2.2,.16]],
 [[0,0,3.2,25,2.6,.28],[.75,.5,2.4,19,1.9,.1],[1.45,.9,2.0,16.5,1.5,-.02],[2.1,.75,2.8,26.5,2.7,-.1],[2.98,.8,2.6,26,2.6,-.12]],
 [[0,0,3,23,2.6,-.3],[2.4,-.5,1.8,20,3.2,-.08],[2.6,0,2.4,25,2.9,.1],[4.9,.1,2.0,24,2.8,.18]],
 [[0,0,2.6,24,3.0,.3],[.55,0,1.8,20,2.9,.16],[2.5,0,1.6,22,3.1,-.12],[2.9,0,2.8,27,3.0,-.05],[4.95,0,2.2,23,2.6,.14]],
 [[0,0,2.8,24,2.7,-.3],[1.0,.6,2.0,19.5,2.5,-.12],[1.9,1.1,1.6,17,1.9,.06],[2.62,.1,2.4,26,2.9,.05,1],[3.6,.1,2.3,24.5,2.8,.12]],
 [[0,0,2.8,22,2.4,.28],[1.95,.4,1.6,22,4.0,.1],[2.3,0,2.6,28,3.4,-.04],[3.0,-.2,2.6,27,3.6,-.08],[4.2,.2,2.4,27,3.4,.08]],
 [[0,0,2.8,26,3.0,-.28],[1.1,0,2.4,25.5,3.2,-.12],[1.7,.2,1.6,20,4.4,0],[2.0,0,2.6,27.5,3.2,.06],[3.75,0,2.2,25.5,3.1,.14]],
 [[0,-.5,2.8,23,2.6,.3],[1.4,-.9,1.8,18,2.2,.14],[1.95,0,3,29,3.9,0],[3.7,0,2.8,27.5,3.8,-.06]],
 [[0,0,2.8,25,2.8,-.26],[2.6,0,2.4,23,2.7,-.1],[2.9,0,3,28,2.9,.02],[4.7,0,2.6,26,2.7,.1]],
 [[0,2.3,1.6,16,3.0,.2],[1.0,2.3,1.6,14.5,3.1,.06],[1.5,0,2.6,31,3.7,.03],[4.6,0,2.4,30,3.6,-.1]]];
const mixS=(a,b,p)=>a.map((v,i)=>v+(b[i]-v)*p);
function shot(i,u){const k=SH[i];if(u<=k[0][0])return k[0].slice(1,6);for(let n=1;n<k.length;n++)if(u<k[n][0]){if(k[n][6])return k[n-1].slice(1,6);return mixS(k[n-1].slice(1,6),k[n].slice(1,6),E.io((u-k[n-1][0])/(k[n][0]-k[n-1][0])))}return k[k.length-1].slice(1,6)}
const SKY=[[126,200,246],[222,242,255]],GLO=[[122,136,156],[198,204,212]],GLOOM=[[0,0],[8.6,0],[9,.7],[10.8,.7],[11,0],[11.95,0],[12.3,.85],[13.8,.85],[14.1,0],[16.5,0],[16.8,.9],[18.8,.9],[19.1,0],[21.7,0],[22,1],[23.8,1],[24.1,0],[26.4,0],[26.7,.9],[27.5,.9],[27.8,0],[30.7,0],[31.1,.95],[31.7,.95],[32,.1],[33.4,.1],[33.6,.95],[35.4,.95],[35.8,.1],[37.7,.1],[38.1,.9],[39.3,.9],[39.7,.35],[44,.45],[44.4,.35],[45.4,.35],[45.6,.6],[46.5,.6],[47,0]];
function seek(t){
 let i=0;while(i<11&&t>=TS[i+1]-.12)i++;const u=t-TS[i],X=TX(i);
 // fan
 const [mi,scl,wear]=AGE[i];let f={x:X,sc:scl,up:0,m:'smile',y:0},tilt=.35,fs=1.15;
 const HP=[[2.25,.64,0],[0,.45,0],[-2.3,0,1.6],[-2.6,0,2.2],[-1.0,2.0,0],[-1.9,0,1.6],[-3.0,0,1.0],[1.4,0,1.0],[-2.75,0,2.0],[0,0,1.2],[-2.5,0,-.6],[2.25,.64,0]];
 f.x+=HP[i][0];f.y=HP[i][1];f.z=HP[i][2];
 if(i==0){f.m='sad';f.up=.12;f.upR=0;f.hx=.12;f.hy=Math.sin(t*1.6)*.25;tilt=-.5;f.ry=-.1;f.tear=t>4;fs=.95}
 if(i==1){f.up=.5+.4*Math.sin(t*11);f.y+=jump(t,6,.35);f.m='open';fs=.95;tilt=.1+Math.sin(t*11)*.3}
 if(i==2){const n=t>=8.1?2:t>=7.6?1:0;f.sc=[.52,.58,.64][n];const h=[8.64,9.3,9.9];h.forEach(a=>{f.y+=K(t,[[a+.02,0],[a+.16,.5,'out'],[a+.32,0,'in']]);f.sq=(f.sq||0)+land(t,a+.3,.2)});f.m=t<8.6?'smile':t<9.3?'open':'sad';f.up=t<8.6?.9+.1*Math.sin(t*12):K(t,[[8.6,.9],[10,.15]]);f.ry=.45;f.hy=t>8.6?.3:0;f.hx=t>10?.25:-.1;f.y+=t<8.5?jump(t,8,.25):0}
 if(i==3){f.up=t<12.1?.95:K(t,[[12.1,.95],[12.6,.1]]);f.y+=t<12?jump(t,8,.35):0;f.m=t<12?'smile':t<13?'open':'sad';f.ry=.5;f.hx=K(t,[[12.9,-.1],[13.2,.35]]);f.tear=t>13.1}
 if(i==4){const dr=K(t,[[16.6,0],[16.95,1,'in']]);f.y=2*(1-dr);f.z=1.5*dr;f.sq=land(t,14.05,.2)+land(t,16.95);f.up=t<16.5?.95+.05*Math.sin(t*14):K(t,[[16.6,1],[17.2,0]]);f.y+=t<16.4&&t>14.2?jump(t,7,.32):0;f.m=t<16.6?'smile':t<17.6?'open':'sad';f.sit=K(t,[[16.8,0],[17,1]]);f.hx=K(t,[[17.7,0],[18.1,.4]]);f.tear=t>17.9;tilt=.35+K(t,[[16.8,0],[17.1,1.1]])}
 if(i==5){const h=t<21.75;f.y+=h&&t>19.5?jump(t-19.5,7.5,.6):0;f.up=h?1:K(t,[[21.8,1],[22.2,0]]);f.m=h?'open':t<22.4?'open':'sad';f.hx=h?-.15:K(t,[[21.8,0],[22.0,-.4],[22.5,-.4],[23,.35]]);f.ry=h?Math.sin(t*5)*.3:0;f.y+=K(t,[[22.68,0],[22.85,.7,'out'],[23.02,0,'in']]);f.sit=K(t,[[22.8,0],[23,1]]);f.sq=land(t,23.02);f.tear=t>23.2;tilt=.35+K(t,[[22.8,0],[23,1.0]])}
 if(i==6){const h=t<26.55;f.up=t<24.8?.2:h?1:K(t,[[26.6,1],[27,.1]]);f.y+=t>25.1&&h?jump(t,8,.45):0;f.m=h?(t>25?'open':'smile'):'sad';f.ry=.45;f.hx=h?0:.3;if(t>26.6){f.hy=Math.sin(t*10)*.35}}
 if(i==7){const n=K(t,[[28.45,0],[29.5,13,'lin']]),c=K(t,[[30.62,0],[31.22,1,'in']]),A=c*1.5;f.y=Math.max(n*.25*Math.cos(A),c>.99?0:.2);f.x-=Math.sin(A)*n*.25*1.05;f.z=1.0+c*.3;f.rz=c<1?A*.8:0;f.up=t<28.4?.4:t<30.2?1:K(t,[[30.2,1],[30.9,.4],[31.3,0]]);f.m=t<30.1?'smile':t<31.3?'open':'sad';f.hy=K(t,[[29.95,0],[30.3,-.8],[30.9,-.8],[31.2,0]]);f.hx=K(t,[[30,0],[30.3,-.35],[30.9,-.35],[31.4,.3]]);f.sq=land(t,31.3);f.sit=K(t,[[31.1,0],[31.3,1]]);tilt=.35+c}
 if(i==8){f.up=t<33.4?.9+.1*Math.sin(t*13):K(t,[[33.5,1],[34.4,1],[34.9,0]]);f.y+=t<33.3?jump(t,8,.3):0;f.m=t<33.4?'open':t<34.6?'open':'sad';f.ry=.35;f.hx=K(t,[[33.3,-.1],[34.6,-.1],[35,.35]]);f.hz=t>33.5?Math.sin(t*14)*.1:0;f.tear=t>34.7}
 if(i==9){f.up=t<37.8?.45:K(t,[[37.7,.45],[37.9,.8],[38.3,.8],[38.6,.25]]);f.m=t<37.8?'smile':'open';f.hx=K(t,[[37.6,0],[37.75,-.45],[38.4,-.45],[38.7,.3]]);f.tear=t>38.7;f.hy=t<37.6?-.35:0;f.ry=t<37.6?-.25:0;f.y+=t>38?.12*Math.abs(Math.sin(t*22)):0;tilt=.3+(t>38?Math.sin(t*20)*.2:0)}
 if(i==10){f.m='sad';f.up=.12;f.hx=.15+.1*Math.sin(t*2);f.ry=.25;f.y+=[42.3,42.6,42.9].reduce((s,a)=>s+K(t,[[a,0],[a+.1,.3,'out'],[a+.22,0,'in']]),0);tilt=-.4;f.tear=t>41;f.on=1}
 if(i==11){f.up=t<45.3?K(t,[[44.2,.3],[44.6,.62]]):.12;f.y=t<45.65?K(t,[[45.6,0],[45.66,.64]]):.64;f.x=X+2.25;f.z=0;f.m=t<46.8?'sad':'smile';f.sq=land(t,45.66,.25);f.hx=t<46.6?.1:.2;f.hy=t>46.6?-.3:Math.sin(t*2)*.12;tilt=t<45.3?.3:-.5;fs=t<45.3?1.1:.95}
 // hop in
 if(i>=2){const a=TS[i]-.12,p=Math.min(1,(t-a)/.36);if(p<1){const x0=f.x-3.6;f.x=x0+(f.x-x0)*p;f.y+=(1-p)*(1-p)*1.2+3.0*p*(1-p);f.up=1;f.m='open';f.ry=.6}else f.sq=(f.sq||0)+land(t,a+.36,.22)}
 if(i<11){const b=TS[i+1]-.12,p=(t-(b-.2))/.2;if(p>0&&i>=1){f.y+=p*p*1.8;f.x+=p*p*2.6;f.sit=0;f.up=1}}
 PP.forEach((P,k)=>k==mi?0:pose(P,null));const FAN=PP[mi];pose(FAN,f);if(i==0||i==11&&t>45.6)FAN.g.position.z=.05;
 FG.forEach((m,k)=>{m.visible=false});hold(FAN,FG[wear],tilt+Math.sin(t*6)*.08,fs,i==0||(i==11&&t>45.5)?.2:0);if(i==0||(i==11&&t>45.5))FG[wear].position.z=1.0;
 // dad
 const dOn=i==0||(i==11&&t>45.5);const dx=X-2.25;three.visible=dOn;three.position.set(dx,i==11?fall(t,45.75):0,0);pose(DADP,dOn?{x:dx,y:7*CE+(i==11?fall(t,45.75):0)+(i==0?Math.abs(Math.sin(t*5.6+.8))*.85:jump(t,5.6,.5)),z:i==0?-.45:0,up:.85+.15*Math.sin(t*11),upR:.85+.15*Math.sin(t*11+1),m:'open',sc:1.02,ry:Math.sin(t*2)*.2,hy:t>3.4&&i==0?.3:0}:null);
 zero.visible=dOn||(i==11&&t>45.2);zero.position.set(X+2.25,i==11?fall(t,45.66):0,0);
 crib1.visible=i<=2;[1.14,1.62,2.1].forEach((a,k)=>{const y=i==0?fall(t,a,2.6,.16):99;cup3[k].visible=y<50;cup3[k].position.set(X-3.38+k*1.13,7*CE+y,.5);cup3[k].rotation.y=Math.sin(t*3+k)*.2;cup3[k].scale.y=.72*(1-land(t,a,.2))});
 // baby at the end
 const bb=PP[1];if(i==11&&t>46.75){const p=K(t,[[46.75,0],[47.0,1,'back']]);crib2.visible=true;crib2.position.set(X+.35,0,2.7);pose(bb,{x:X+.35,y:.3+p*.1+jump(t,6,.25),z:2.7,sc:.5*p+.001,up:.6+.4*Math.sin(t*11),m:'open'});hold(bb,FGb,.15+Math.sin(t*11)*.3,.75)}else{crib2.visible=false;FGb.visible=false}
 // tile 2
 [8.64,9.3,9.9].forEach((a,k)=>{const y=fall(t,a+.02);B['L'+k].g.visible=t<11.2&&y<50&&i>=1;B['L'+k].g.position.y=k*1.27+y});
 // boards that arrive
 const arr=(n,a,i0)=>{const y=n=='l5'?fall(t,a):t<a-.1?99:K(t,[[a-.1,-7.5],[a+.22,0,'back']]);B[n].g.visible=i>=i0-1&&i<=i0+1&&y<50;B[n].g.position.y=B[n].y0+y};
 arr('s3',13.2,3);arr('s4',17.05,4);arr('l5',22.68,5);B.s6.g.visible=false;arr('s7',31.2,7);arr('s9',38.42,9);
 B.w5.g.visible=i>=4&&i<=6;{const c=K(t,[[22.6,0],[22.8,1]]);B.w5.g.visible=B.w5.g.visible&&c<.5;B.l5.g.position.z=-1.6}
 {const c=K(t,[[16.6,0],[16.95,1,'in']]);B.p4.g.scale.set(1+c*.2,1-c*.93,1);B.p4.g.visible=i>=3&&i<=5}
 // tile 3: the hold
 const tm=(n,s)=>pose(TM[n],s);const x3=TX(3);
 if(i==3||i==2){const s=t<11.72?0:1;tm('romo',{x:x3+.9+K(t,[[12.45,0],[13.1,1.6,'io']]),z:.6+K(t,[[12.45,0],[13.1,1.0]]),kneel:K(t,[[12.35,1],[12.5,0]]),run:t>12.45&&t<13.15?1:0,ph:t*17,fl:t<12.4?1.2:.6,fr:t<12.4?1.2:.6,ry:K(t,[[12.35,-.7],[12.5,.9]]),rx:K(t,[[13.1,0],[13.3,1.35,'in']]),y:K(t,[[13.1,0],[13.3,.35]])});
  tm('kick',{x:x3-2.0+K(t,[[11.3,0],[11.95,1.25]]),z:-.9+K(t,[[11.3,0],[11.95,.7]]),run:t>11.3&&t<11.95?1:0,ph:t*15,ry:t<12.1?1.2:.5,upR:t>12.1?.7:0,up:t>12.1?.7:0});
  tm('sea',{x:x3+5.4-K(t,[[12.5,0],[13.15,1.55]]),z:.4+K(t,[[12.5,0],[13.15,1.0]]),on:t>12.3?1:0,run:1,ph:t*18,ry:-1.2,fl:1.3,fr:1.3,lean:.25})}else for(const n of ['romo','kick','sea'])tm(n,null);
 ballM.visible=false;const bl=(x,y,z,r=0)=>{ballM.visible=true;ballM.position.set(x,y,z);ballM.rotation.set(r,.4,r*1.3)};
 if(i==3){if(t<11.94){const p=K(t,[[11.5,0],[11.9,1,'lin']]);bl(x3+3.6-2.6*p,1.0+Math.sin(p*3.14)*.5,-.2+1.4*p,t*14)}else{const v=t-11.94,b=Math.min(1,v/1.1);bl(x3+1.0+b*2.0,.3+Math.abs(Math.cos(v*7))*.95*(1-b),1.4+b*.75,v*13*(1-b*.6))}}
 // tile 6: the catch
 const x6=TX(6);if(i==6||i==5){const p=K(t,[[24.7,0],[25.75,1,'lin']]),y=t<24.8?0:Math.max(0,Math.sin(Math.min(1,p)*3.14)*2.0),dn=K(t,[[25.3,0],[25.8,1]]);tm('dez',{x:x6+.1+p*1.3,z:.2+dn*.9,y:y,up:t<25.5?1:.92,upR:t<25.5?1:.35,sit:dn,run:t<24.8?1:0,ph:t*15,ry:1.0-dn*1.0,rx:0,sc:1.12,sq:land(t,25.82),hy:t>26.6?Math.sin(t*9)*.4:0});tm('gbd',{x:x6+1.0+p*1.7,z:-1.5,y:y*.45,run:1-dn,ph:t*15+1,up:.7*(1-dn),ry:1.1});
  if(i==6){if(t<25.1){const q=K(t,[[24.1,0],[25.1,1,'lin']]);bl(x6-5+q*5.5,2.5+Math.sin(q*3.14)*3.2+q*1.9,.4,t*9)}else{TM.dez.g.updateMatrixWorld(true);const w=TM.dez.aL.localToWorld(new T.Vector3(.15,-1.15,.15));bl(w.x,w.y,w.z+.1,.3)}}
  const r=fall(t,26.6,9,.17);tm('ref',{x:x6-.9,z:1.6,y:r>50?0:r,on:r>50?0:1,up:.5+.28*Math.sin(t*15),upR:.5+.28*Math.sin(t*15+3.1),sc:1.05,m:'open'})}else for(const n of ['dez','gbd','ref'])tm(n,null);
 // tile 7
 const x7=TX(7);wins.forEach((m,k)=>{const n=K(t,[[28.45,0],[29.5,13,'lin']]),A=K(t,[[30.62,0],[31.22,1,'in']])*1.48;m.visible=i==7&&n>k+.2;const h=.125+k*.25,sl=Math.max(0,t-31.22);m.position.set(x7+1.4-Math.sin(A)*h*1.12-Math.min(sl*.6,.12)*k*.12,Math.max(.5*Math.sin(A)*.55+Math.cos(A)*h,.13),1.0);m.rotation.set(0,sl>0?(rnd(k*4)-.5)*.35*Math.min(1,sl*6):0,A)});if(0)wins.forEach((m,k)=>{const n=0,c=0;const dir=(rnd(k*4.4)-.5)*2;const y=.125+k*.25;const fy=Math.max(.13+(k%3)*.25,y-9*c*c);m.position.set(x7+1.4+dir*Math.min(c*4,2.0),fy,1.0+(rnd(k*9.1)-.3)*Math.min(c*3,1.7));m.rotation.set(0,dir*Math.min(c*3,1),c>0&&fy>.9?dir*c*4:0)});
 if(i==7&&t>29.6){const p=K(t,[[29.74,0],[30.95,1,'lin']]);if(p<1)bl(x7-1.2-p*.5,1.0+p*3.2+Math.sin(p*3.14)*1.9,5.2-p*9.6,t*16)}
 // tile 8
 const x8=TX(8);if(i==8||i==7){const stop=33.4,v=Math.min(t,stop),d=K(v,[[32.0,-3.4],[33.2,1.3,'io']]);tm('qb',{sit:K(t,[[33.65,0],[33.85,1]]),hx:K(t,[[33.65,0],[34,.3]]),hy:t>33.7?Math.sin(t*9)*.5:0,x:x8+.4,z:d*.6+.2,run:t<33.25?1:0,ph:v*17,ry:0,up:t>33.6?.9:0,sc:1.05,lean:t<33.2?.15:0});[['o1',-1.5],['o2',2.3]].forEach(([n,dx],k)=>tm(n,{x:x8+dx,z:d*.6-1.0,run:t<33.4?1:0,ph:v*16+k*2,up:t>33.7?.75+.2*Math.sin(t*10+k*2):0,hy:t>33.6?Math.sin(t*8+k)*.5:0,ry:0}));[['s1',-.6],['s2',1.5]].forEach(([n,dx],k)=>tm(n,{x:x8+dx,z:d*.6-2.0,run:t<33.4?1:0,ph:v*18+k,fl:t<33.4?1.2:0,fr:t<33.4?1.2:0,up:t>33.6?.8+.2*Math.sin(t*12+k):0,y:t>33.6?jump(t+k,7,.4):0}))}else for(const n of ['qb','o1','o2','s1','s2'])tm(n,null);
 {const s=Math.max(0,Math.ceil(K(t,[[31.9,14],[33.4,0,'lin']])));B.s8.g.visible=i>=7&&i<=9;if(t<34.5)B.s8.set([['0:'+String(s).padStart(2,'0'),s?340:360,.53,s?'#ffd23f':'#fff']],s?'#101c33':'#d6342c');else B.s8.set([['SF 23',170,.3,'#9fb3cf'],['DAL 17',170,.71,'#ff8a3a']])}
 // tile 9: 48 footballs
 const x9=TX(9);tm('seven',i==9||i==8?{x:x9-2.5,z:.9,sc:.62,ry:.7,up:t>37?.8+.2*Math.sin(t*12):0,y:t>37?jump(t,8,.35):0}:null);
 pile.visible=i==9&&t>37.2;if(pile.visible)for(let k=0;k<48;k++){const a=37.62+k*.019,ang=rnd(k*3.7)*6.28,rr=.75+rnd(k*8.1)*1.75*(1-k/90),h=.24+Math.floor(k/15)*.42*(rr<1.9?1:.4);const y=h+(t<a?Math.min(14,9*(a-t)*(a-t)*1.6+ (a-t)*13):K(t,[[a,0],[a+.09,.35,'out'],[a+.2,0,'in']]));ps.set(x9+Math.cos(ang)*rr*1.25,y,1.2+Math.sin(ang)*rr*.8);EU.set(t<a?t*9+k:k,k*2.1,rnd(k)*.8);Q.setFromEuler(EU);sc.setScalar(1.05);mx.compose(ps,Q,sc);pile.setMatrixAt(k,mx)}pile.instanceMatrix.needsUpdate=true;
 // tile 10
 [42.28,42.6,42.95].forEach((a,k)=>{const y=fall(t,a);B['o'+k].g.visible=(i==10||i==11)&&y<50;B['o'+k].g.position.y=y});
 {const y=K(t,[[40.95,4.56],[41.3,.25,'in'],[41.42,.8,'out'],[41.56,.1,'in']]),p=K(t,[[40.95,0],[41.3,1,'lin']]);star.position.set(TX(10)+2.2+p*-1.1,y,-2.7+p*2.4);star.rotation.set(t>41.5?-1.4:0,0,p*3)}
 // particles
 const rain=K(t,GLOOM);if(i==10)parts('snow',X,t,1);else if(i==5&&t>19.5&&t<21.75)parts('conf',X,t,1);else if(i==0)parts('conf',X-2,t,.35);else if(i==11&&t>46.8)parts('conf',X,t,.7);else parts('rain',X,t,rain>.5?(rain-.5)*2:0);
 // sky + light
 const g=rain,mixc=(a,b)=>a.map((v,k)=>Math.round(v+(b[k]-v)*g));document.body.style.background=`linear-gradient(rgb(${mixc(SKY[0],GLO[0])}),rgb(${mixc(SKY[1],GLO[1])}))`;hemi.intensity=1.75-.35*g;sun.intensity=2.3-1.35*g;CL.forEach((m,k)=>{m.material.color.setScalar(1-.22*g);m.position.x=-8+k*4.6+Math.sin(k)*2+t*.15});
 // camera
 let s=shot(i,u);s[0]+=X;if(i>0){const p=(t-(TS[i]-.12))/.42;if(p<1){const q=shot(i-1,TS[i]-.12-TS[i-1]);q[0]+=TX(i-1);const e=E.out(Math.max(0,p));s=mixS(q,s,e);s[2]+=Math.sin(e*3.14)*3}}
 const hit=[8.66,9.32,9.92,16.95,22.7,26.62,31.3,33.42,38.2,42.28,42.6,42.95,45.68].reduce((a,h)=>a+(t>h&&t<h+.35?Math.exp(-(t-h)*11)*Math.sin((t-h)*60)*.16:0),0);
 const yw=s[4]+Math.sin(t*.6)*.03;C.position.set(s[0]+Math.sin(yw)*s[2],s[3]+s[1]+hit,Math.cos(yw)*s[2]);C.lookAt(s[0],s[3]+hit,0);C.setViewOffset(W,H,0,-40,W,H);C.updateMatrixWorld();
 sun.position.set(s[0]-7,17,13);sun.target.position.set(s[0],1,0);sun.target.updateMatrixWorld();R.render(S,C);
 // overlay
 const endO=K(t,[[48.5,0],[48.62,1,'lin']]);document.getElementById('end').style.opacity=endO;
 TT.forEach((a,k)=>{const o=k==i&&t<48.5&&!(k==11&&(t<45.55||t>46.55))?1:0;pc('tt'+k,o);const p=Math.min(1,(t-Math.max(TS[k]-.12,k==11?45.55:-9))/.22);EL['tt'+k].style.transform=`translateX(-50%) scale(${k?.7+.3*E.back(Math.max(0,p)):1})`});
 document.getElementById('tb2').firstChild.textContent='AGE '+(t>=8.1?6:t>=7.6?5:4);
 {let o=pop(t,26.62,27.42);pc('nc',o[0]);EL.nc.style.transform=`translate(-50%,-50%) rotate(-7deg) scale(${1.5-.5*Math.min(1,(t-26.62)/.14)})`;o=pop(t,40.25,42.1);pc('el',o[0]);EL.el.style.transform=`translate(-50%,-50%) rotate(-7deg) scale(${1.5-.5*Math.min(1,Math.max(0,(t-40.25)/.14))})`;o=pop(t,46.6,48.5);pc('send',o[0]);EL.send.style.transform=`translate(-50%,-50%) scale(${o[1]})`}
 let cur=null;CAP.forEach((c,k)=>{if(t>=c[0]-.03&&t<c[1]-.03)cur=c});const cp=EL.cap;if(cur&&t<46.5){cp.innerHTML=cur[2];const p=Math.min(1,(t-cur[0]+.03)/.12);cp.style.visibility='visible';cp.style.transform=`translate(-50%,-50%) scale(${.88+.12*E.out(p)})`}else cp.style.visibility='hidden';
}
window.OPENER={DURATION:D,seek,ready:false};document.fonts.load('80px Anton').then(()=>document.fonts.ready).then(()=>{Object.values(B).forEach(b=>b.redo());seek(0);OPENER.ready=true});
