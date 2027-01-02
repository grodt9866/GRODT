// Chef Knife Short: the green-ringed boiled egg. Cartoon cutaway: pot, ice bowl, board.
import {S,cam,THREE,W,H,M,box,add,std,cv,rnd,key,puffs} from './tbase.js';
import {cl,ss,lp,out,tx,tag,shoot,run,g} from './tover.js';
const V3=THREE.Vector3,F=x=>x-Math.floor(x),PI=Math.PI;
S.environmentIntensity=.42;key.position.set(6,11,9);key.color.set('#fff1dc');key.intensity=2.2;key.target.position.set(0,1,0);key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.002;key.shadow.normalBias=.06;
Object.assign(key.shadow.camera,{left:-14,right:14,top:10,bottom:-6});key.shadow.camera.updateProjectionMatrix();
const CL=new THREE.Plane(new V3(0,0,-1),0);
const srgb=t=>{t.colorSpace=THREE.SRGBColorSpace;return t};
// ---- soft morning kitchen wall behind everything: sage tiles, window, shelf
{const t=srgb(cv(2400,1400,(q,w,h)=>{q.fillStyle='#b9cdb8';q.fillRect(0,0,w,h);q.strokeStyle='#d4e2d1';q.lineWidth=8;for(let y=0;y<h;y+=90){q.beginPath();q.moveTo(0,y);q.lineTo(w,y);q.stroke()}for(let y=0;y<h;y+=90)for(let x=(y/90%2)*90;x<w;x+=180){q.beginPath();q.moveTo(x,y);q.lineTo(x,y+90);q.stroke()}
 const I='#3b3440',sh=(f,c)=>{q.beginPath();f();q.fillStyle=c;q.fill();q.strokeStyle=I;q.lineWidth=9;q.stroke()};
 sh(()=>q.roundRect(1350,150,640,560,20),'#f7f1e6');sh(()=>q.roundRect(1385,185,570,490,10),'#ffe7b3');q.fillStyle='rgba(255,255,255,.5)';q.fillRect(1385,185,570,490);sh(()=>q.rect(1662,185,16,490),'#f7f1e6');sh(()=>q.rect(1385,422,570,16),'#f7f1e6');
 sh(()=>q.rect(160,520,820,30),'#c98f5c');const J=[['#f2b84b',130],['#e9775a',170],['#f6f0e4',120],['#8fb3d9',150],['#f2b84b',110]];let x=200;for(const[c,hh]of J){sh(()=>q.roundRect(x,520-hh,110,hh,16),c);sh(()=>q.roundRect(x+14,520-hh-24,82,28,8),'#6f5b4d');x+=150}
 q.filter='blur(5px)';q.drawImage(q.canvas,0,0);q.filter='none'}));
 const p=add(S,new THREE.PlaneGeometry(64,37),new THREE.MeshBasicMaterial({map:t}),1,6,-12);p.castShadow=p.receiveShadow=false;p.userData.noInk=1}
// ---- counter
const ctrM=std({color:'#e8e2d8'});box(S,ctrM,-16,18,-1.2,0,-5,4.5);box(S,std({color:'#6f7f96'}),-16,18,-6,-1.2,3.6,4.5);
// ---- gas stove under the pot
const stove=new THREE.Group();S.add(stove);box(stove,std({color:'#2d3340'}),-3.1,3.1,0,.14,-3,3);
const grate=std({color:'#3a4152'});for(const a of[0,1,2,3]){const q=a*PI/2+PI/4,bb=box(stove,grate,.5,2.5,.14,.44,-.08,.08);const G=new THREE.Group();stove.remove(bb);G.add(bb);G.rotation.y=q;stove.add(G)}
add(stove,new THREE.CylinderGeometry(.8,.9,.16,40),grate,0,.22,0);
const ft=srgb(cv(96,192,(q,w,h)=>{const f=(k,c)=>{q.fillStyle=c;q.beginPath();q.moveTo(48,186-176*k);q.bezierCurveTo(48+16*k,186-120*k,48+40*k,186-80*k,48+34*k,186-30*k);q.bezierCurveTo(48+24*k,192,48-24*k,192,48-34*k,186-30*k);q.bezierCurveTo(48-40*k,186-80*k,48-16*k,186-120*k,48,186-176*k);q.fill()};f(1,'#3f8dff');f(.62,'#9fd0ff')}));
const flames=[];for(let i=0;i<20;i++){const a=i/20*2*PI,o=new THREE.Sprite(new THREE.SpriteMaterial({map:ft,transparent:true,depthWrite:false}));o.userData.noInk=1;o.position.set(Math.cos(a)*.86,.42,Math.sin(a)*.86);stove.add(o);flames.push(o)}
function flame(t,on){flames.forEach((f,i)=>{f.visible=on>0;f.scale.set(.24*on,.42*on*(1+.18*Math.sin(t*23+i*2.1)+.1*Math.sin(t*41+i)),1)})}
// ---- cut-open vessel: lathe body clipped at z=0 + red cut profile
function vessel(pts,mat,cutM,par,seg=96){mat.clippingPlanes=[CL];mat.clipShadows=true;mat.side=THREE.DoubleSide;const o=add(par,new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg),mat);const sh=new THREE.Shape();pts.forEach((p,i)=>sh[i?'lineTo':'moveTo'](p[0],p[1]));const a=new THREE.Group();for(const s of[1,-1]){const m=add(a,new THREE.ShapeGeometry(sh),cutM,0,0,.004);m.scale.x=s;m.castShadow=false}cutM.side=THREE.DoubleSide;par.add(a);return{o,sec:a}}
const cutM=std({color:'#d8392c'});
// ---- water with a front face, bubbles
function water(par,R,col){const m=std({color:col,transparent:true,opacity:.5,depthWrite:false,clippingPlanes:[CL],clipShadows:true});m.side=THREE.DoubleSide;const c=add(par,new THREE.CylinderGeometry(R,R,1,72,1),m);c.castShadow=false;
 const f=add(par,new THREE.PlaneGeometry(2*R,1),std({color:col,transparent:true,opacity:.42,depthWrite:false}),0,0,.002);f.castShadow=false;f.userData.noInk=1;
 const top=add(par,new THREE.PlaneGeometry(2*R,.05),std({color:'#e8f7ff'}),0,0,.003);top.castShadow=false;
 return{set(y0,y1){const h=Math.max(.001,y1-y0);c.scale.y=f.scale.y=h;c.position.y=f.position.y=(y0+y1)/2;top.position.y=y1-.02;c.visible=f.visible=top.visible=y1-y0>.01}}}
// ---- eggs
const EA=.62,EB=.44,NP=25;const PR=[...Array(NP)].map((_,i)=>{const s=i/(NP-1)*PI;return[Math.max(.0005,EB*Math.sin(s)*(1+.1*Math.cos(s))),-EA*Math.cos(s)]});
const yolkC=(k,gr)=>{const raw=new THREE.Color('#ff9d1e'),ck=new THREE.Color('#ffd23f');return raw.lerp(ck,k).lerp(new THREE.Color('#f3d98a'),gr*.35)};
function paintSec(q,s){const w=512,h=512,X=x=>w/2+x/EB*w/2*.98,Y=y=>h/2-y/EA*h/2*.98;q.clearRect(0,0,w,h);q.beginPath();PR.forEach((p,i)=>q[i?'lineTo':'moveTo'](X(p[0]),Y(p[1])));for(let i=NP-1;i>=0;i--)q.lineTo(X(-PR[i][0]),Y(PR[i][1]));q.closePath();
 q.fillStyle=new THREE.Color('#e9e6d6').lerp(new THREE.Color('#ffffff'),s.k).getStyle();q.fill();if(s.shell){q.lineWidth=16;q.strokeStyle='#efdcc2';q.stroke()}
 const cx=w/2,cy=Y(-.05),R=.245/EB*w/2;q.fillStyle=yolkC(s.k,s.gr).getStyle();q.beginPath();q.arc(cx,cy,R,0,7);q.fill();
 if(s.gr>0){const ring=new THREE.Color('#ffd23f').lerp(new THREE.Color('#7f8a52'),s.gr).getStyle();q.lineWidth=R*.28*Math.min(1,s.gr*1.4);q.strokeStyle=ring;q.beginPath();q.arc(cx,cy,R-q.lineWidth/2,0,7);q.stroke()}
 q.lineWidth=5;q.strokeStyle='rgba(60,40,30,.55)';q.beginPath();q.arc(cx,cy,R,0,7);q.stroke()}
const winA=cv(256,256,(q,w,h)=>{q.fillStyle='#fff';q.fillRect(0,0,w,h);q.fillStyle='#000';q.beginPath();q.ellipse(128,134,64,62,0,0,7);q.fill()}),winC=srgb(cv(256,256,(q,w,h)=>{q.fillStyle='#f6ecdd';q.fillRect(0,0,w,h);q.strokeStyle='#d8392c';q.lineWidth=11;q.beginPath();q.ellipse(128,134,68,66,0,0,7);q.stroke()}));winA.wrapS=winA.wrapT=winC.wrapS=winC.wrapT=THREE.ClampToEdgeWrapping;
const CRK=(()=>{let sd=3;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;const L=[];for(let k=0;k<3;k++){const n=[5,6,8][k];for(let i=0;i<n;i++){let x=r()*1024,y=90+r()*330,a=r()*6.28;const pts=[[x,y]];for(let m=0;m<10;m++){a+=(r()-.5)*1.3;x+=Math.cos(a)*22;y+=Math.sin(a)*14;pts.push([x,y])}const br=[];for(let b=0;b<2;b++){const q=pts[3+b*3|0];let bx=q[0],by=q[1],ba=a+(r()-.5)*2.4;const bp=[[bx,by]];for(let m=0;m<5;m++){ba+=(r()-.5)*1.2;bx+=Math.cos(ba)*18;by+=Math.sin(ba)*12;bp.push([bx,by])}br.push(bp)}L.push({k,pts,br})}}
 return[0,1,2,3].map(st=>srgb(cv(1024,512,(q,w,h)=>{q.fillStyle='#f6ecdd';q.fillRect(0,0,w,h);q.strokeStyle='#8a7560';q.lineCap=q.lineJoin='round';for(const c of L)if(c.k<st){for(const P of[c.pts,...c.br]){q.lineWidth=P===c.pts?4:2.5;for(const dx of[-w,0,w]){q.beginPath();P.forEach((p,i)=>q[i?'lineTo':'moveTo'](p[0]+dx,p[1]));q.stroke()}}}})))})();
const crackM=std({map:CRK[0]});const memM=std({color:'#e9dcc6'});memM.side=THREE.BackSide;
const shellM=std({color:'#f6ecdd'}),whiteM=std({color:'#fbf9f2'});
function secGeo(){const sh=new THREE.Shape();PR.forEach((p,i)=>sh[i?'lineTo':'moveTo'](p[0],p[1]));for(let i=NP-1;i>=0;i--)sh.lineTo(-PR[i][0],PR[i][1]);const ge=new THREE.ShapeGeometry(sh,4),p=ge.attributes.position,uv=ge.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/EB*.5*.98,.5+p.getY(i)/EA*.5*.98);return ge}
// half egg: back half body (z<=0) + textured cut face at z=0. Axis along y; callers rotate.
function halfEgg(par,shell){const G=new THREE.Group();par.add(G);const body=add(G,new THREE.LatheGeometry(PR.map(p=>new THREE.Vector2(...p)),48,PI/2,PI),shell?shellM:whiteM);body.material.side=THREE.DoubleSide;
 const c=document.createElement('canvas');c.width=c.height=512;const tex=srgb(new THREE.CanvasTexture(c));const face=add(G,secGeo(),std({map:tex,transparent:true}),0,0,.006);face.castShadow=false;
 let last='';G.userData.set=s=>{const k=JSON.stringify([+s.k.toFixed(3),+s.gr.toFixed(3),shell]);if(k!=last){paintSec(c.getContext('2d'),{...s,shell});tex.needsUpdate=true;last=k}};G.userData.set({k:1,gr:0});return G}
// whole egg with a shell that breaks into pieces
function wholeEgg(par){const G=new THREE.Group();par.add(G);const v=PR.map(p=>new THREE.Vector2(...p));const inner=add(G,new THREE.LatheGeometry(PR.map(p=>new THREE.Vector2(p[0]*.97,p[1]*.97)),48),std({color:'#f1ebdf'}));
 const shell=add(G,new THREE.LatheGeometry(v,48),shellM);const pcs=[];let j=0;const BB=[[0,5,11,17,24],[0,7,13,19,24],[0,4,10,16,24]];
 for(let b=0;b<4;b++)for(let s=0;s<6;s++){const B=BB[s%3],a=B[b],bb=B[b+1];const ge=new THREE.LatheGeometry(v.slice(a,bb+1),8,s*PI/3,PI/3),uv=ge.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(s+uv.getX(i))/6,(a+uv.getY(i)*(bb-a))/24);const m=add(G,ge,crackM);{const inn=add(m,ge.clone(),memM);inn.scale.setScalar(.975);inn.castShadow=false;inn.userData.ink=.5}m.geometry.computeBoundingSphere();const c=m.geometry.boundingSphere.center.clone();m.userData={c,d:c.clone().setY(c.y*.3).normalize(),ord:j,grp:(j*7)%3,id:((j*53)%200+20)/255,ink:.5};pcs.push(m);j++}
 G.userData={inner,shell,pcs};return G}
// =============== POT (x=0) ===============
const POT=new THREE.Group();S.add(POT);POT.position.set(0,.44,0);const potM=std({color:'#b9c3cf'});
vessel([[0,0],[1.85,0],[1.92,0],[2.02,.1],[2.02,2.0],[2.1,2.04],[2.1,2.1],[1.94,2.1],[1.94,.22],[1.88,.16],[1.8,.16],[0,.16]],potM,cutM,POT);
for(const s of[-1,1]){const h=add(POT,new THREE.TorusGeometry(.32,.08,10,24,PI),std({color:'#3a4152'}),s*2.05,1.75,0);h.rotation.set(PI/2,0,s>0?-PI/2:PI/2)}
const pw=water(POT,1.93,'#7cc7ff');
const WE=(par,x,y,z,ry)=>{const G=new THREE.Group();par.add(G);add(G,new THREE.LatheGeometry(PR.map(p=>new THREE.Vector2(...p)),48),shellM);G.children[0].rotation.z=PI/2;G.rotation.y=ry;G.position.set(x,y,z);G.userData.set=()=>{};G.userData.y=y;return G};
const potEggs=(()=>{const e=halfEgg(POT,true);e.rotation.z=PI/2+.05;e.position.set(.15,.175+EB,0);e.userData.y=.175+EB;return[e,WE(POT,-1.05,.17+EB,-.95,.35),WE(POT,1.0,.17+EB,-1.05,-.45)]})();
const lid=new THREE.Group();POT.add(lid);vessel([[0,.42],[.25,.41],[1.1,.3],[1.9,.08],[2.08,0],[2.08,-.06],[1.98,-.06],[1.9,.02],[1.1,.24],[.25,.35],[0,.36]],std({color:'#c9d2dc'}),cutM.clone(),lid);
{const km=std({color:'#3a4152'});add(lid,new THREE.CylinderGeometry(.24,.3,.3,24),km,0,.5,0);add(lid,new THREE.SphereGeometry(.24,20,10,0,2*PI,0,PI/2),km,0,.65,0)}
const NB=70,bub=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,10),std({color:'#eaf8ff'}),NB);bub.frustumCulled=false;bub.castShadow=false;POT.add(bub);
const BD=[...Array(NB)].map(()=>({x:(rnd()*2-1)*1.75,z:-.05-rnd()*1.6,p:rnd(),v:rnd(),s:rnd()}));const Mx=new THREE.Matrix4(),Q=new THREE.Quaternion(),P=new V3(),Sc=new V3();
function bubbles(t,bo,top){for(let i=0;i<NB;i++){const d=BD[i],k=F(t*(.9+.8*d.v)+d.p);if(bo<=0||d.s>bo){Sc.setScalar(1e-4);P.set(0,-50,0)}else{P.set(d.x+.05*Math.sin(t*7+i),lp(1.12,top-.06,k),d.z);Sc.setScalar((.04+.07*d.s)*(.6+.6*k))}bub.setMatrixAt(i,Mx.compose(P,Q,Sc))}bub.instanceMatrix.needsUpdate=true}
const stream=add(S,new THREE.CylinderGeometry(.09,.065,1,18),std({color:'#8fd0ff',transparent:true,opacity:.72}));stream.castShadow=false;{const h=add(stream,new THREE.CylinderGeometry(.025,.018,1,8),std({color:'#ffffff',transparent:true,opacity:.7}),.035,0,.05);h.castShadow=false;h.userData.noInk=1}
const rip=[0,1].map(()=>{const m=add(S,new THREE.TorusGeometry(1,.018,6,40),std({color:'#ffffff',transparent:true,opacity:.8}));m.rotation.x=PI/2;m.castShadow=false;m.userData.noInk=1;m.visible=false;return m});
const smk=puffs(60,'#ffffff');
function steam(t,am,x0,y0,w,rise=2){smk.forEach((s,i)=>{const u=s.userData,k=F(t*(.35+.3*u.w)+u.p);s.visible=am>0&&u.q<am;s.position.set(x0+(u.w*2-1)*w+.2*Math.sin(t*2+i),y0+k*rise,-.6+u.q*.8);s.scale.setScalar((.5+.8*k)*u.sz);s.material.opacity=.32*Math.sin(PI*Math.pow(k,.7))})}
// =============== ICE BOWL (x=-6.6) ===============
const ICE=new THREE.Group();S.add(ICE);ICE.position.set(-6.6,0,0);
vessel([[0,0],[1.4,0],[1.5,0],[2.25,1.5],[2.34,1.56],[2.24,1.58],[1.45,.1],[1.35,.1],[0,.1]],std({color:'#f3f0ea'}),cutM.clone(),ICE);
const iw=water(ICE,1.0,'#a9dcff');iw.set=(f=>(y0,y1)=>f(y0,y1))(iw.set);
// bowl water is a cone; use a lathe instead of the cylinder
const iwM=std({color:'#a9dcff',transparent:true,opacity:.45,depthWrite:false,clippingPlanes:[CL]});iwM.side=THREE.DoubleSide;
const iwl=add(ICE,new THREE.LatheGeometry([[0,.12],[1.46,.12],[2.05,1.25],[0,1.25]].map(p=>new THREE.Vector2(...p)),64),iwM);iwl.castShadow=false;
{const sh=new THREE.Shape([[-1.46,.12],[1.46,.12],[2.05,1.25],[-2.05,1.25]].map(p=>new THREE.Vector2(...p)));const f=add(ICE,new THREE.ShapeGeometry(sh),std({color:'#a9dcff',transparent:true,opacity:.4,depthWrite:false}),0,0,.002);f.userData.noInk=1;f.castShadow=false;
 box(ICE,std({color:'#eefaff'}),-2.05,2.05,1.23,1.27,-.01,.004).castShadow=false}
iw.set(0,0);
const iceM=std({color:'#dff4ff',transparent:true,opacity:.9});const cubes=[[-1.3,1.15,-.5,.2],[1.2,1.18,-.3,.7],[-.2,1.2,-1.2,1.1],[.5,1.12,-.15,.3],[-.8,1.16,-.2,2.2],[1.55,1.14,-1.0,.9],[-1.6,1.1,-1.1,1.6]].map(([x,y,z,r])=>{const c=add(ICE,new THREE.BoxGeometry(.5,.42,.5),iceM,x,y,z);c.rotation.set(.2,r,.1);return c});
const iceEggs=(()=>{const e=halfEgg(ICE,true);e.rotation.z=PI/2-.12;e.position.set(-.45,.16+EB,0);e.userData.y=.16+EB;return[e,WE(ICE,.85,.14+EB,-.75,-.5)]})();
// =============== BOARD (x=6.8) ===============
const BRD=new THREE.Group();S.add(BRD);BRD.position.set(6.8,0,0);box(BRD,M.oak,-2.9,2.9,0,.3,-2,2);
const lay=e=>{const G=new THREE.Group();BRD.add(G);G.add(e);e.rotation.z=PI/2;G.rotation.x=-PI/2;return G};
const mk=()=>{const G=new THREE.Group();const h=halfEgg(G,false);return{G:lay(G),h}};
const gA=mk(),gB=mk(),yA=mk(),yB=mk();
const place=(o,x,z,ry=0)=>{o.G.position.set(x,.3+EB*.98,z);o.G.rotation.set(-PI/2,0,ry);o.G.children[0].position.y=0;o.G.visible=true};
// halfEgg body points to -z; lying cut-up the body must go below: lay() turns z into y, so lift by EB
for(const o of[gA,gB,yA,yB]){o.G.children[0].position.set(0,0,0);o.h.position.z=0}
const PB=new THREE.Group();BRD.add(PB);PB.position.y=.3;{const bm=std({color:'#eef3f7'});bm.side=THREE.DoubleSide;add(PB,new THREE.LatheGeometry([[0,0],[.95,0],[1.55,.55],[1.6,.6],[1.54,.62],[.9,.08],[0,.08]].map(p=>new THREE.Vector2(...p)),64),bm)}
const pbw=add(PB,new THREE.CircleGeometry(1,48),std({color:'#a9dcff',transparent:true,opacity:.6}),0,.1,0);pbw.rotation.x=-PI/2;pbw.castShadow=false;
const wEgg=wholeEgg(BRD);wEgg.rotation.z=PI/2;
// =============== overlays ===============
function fadeA(t,a,b){return Math.min(out((t-a)/.16),cl((b-t)/.12))}
const big=(s,x,y,z,c)=>tx(s,x,y,z,c,'center');
function title(t,a,b,ls){if(t<a||t>b)return;const q=a<=0?cl((b-t)/.12):fadeA(t,a,b);ls.forEach(l=>{if(t>=(l[5]??a)){const k=l[5]?out((t-l[5])/.16):1;g.globalAlpha=q*k;big(l[0],l[1],l[2]+(1-k)*24,l[3],l[4])}});g.globalAlpha=1}
function pill(t,a,b,s,x,y,z,bg,fg='#fff'){if(t<a||t>b)return;const k=fadeA(t,a,b);g.globalAlpha=k;g.font=`400 ${z}px Anton,sans-serif`;const w=g.measureText(s).width+z*1.0;g.fillStyle=bg;g.strokeStyle='#1d2733';g.lineWidth=z*.07;g.beginPath();g.roundRect(x-w/2,y-z*1.02,w,z*1.42,z*.3);g.fill();g.stroke();g.fillStyle=fg;g.textAlign='center';g.textBaseline='alphabetic';g.fillText(s,x,y);g.globalAlpha=1}
const stp=(t,n,a,b,L,y=270)=>{if(t<a||t>b)return;pill(t,a,b,n,W/2,y,86,'#2f7fc1');L.forEach((l,i)=>{const e=L[i+1]?L[i+1][0]:0;if(t<l[0]||(e&&t>=e))return;const k=i?out((t-l[0])/.16):1;pill(t,i?l[0]-.3:l[0],e?e+.3:b,l[1],W/2,y+164,(l[2]||124)*(.9+.1*k),'#fff3dc','#1d2733')})};
const clock=(t,a,b,m,n='',x=200,y=1130)=>{if(t<a||t>b)return;const k=fadeA(t,a,b),u=cl((t-a)/(b-a-.25));g.save();g.globalAlpha=k;g.fillStyle='#fff3dc';g.strokeStyle='#1d2733';g.lineWidth=10;g.beginPath();g.arc(x,y,118,0,7);g.fill();g.stroke();g.fillStyle='#e5382c';g.beginPath();g.moveTo(x,y);g.arc(x,y,96,-PI/2,-PI/2+u*2*PI);g.closePath();g.fill();g.restore();g.globalAlpha=k;tx(m,x+150,y+(n?12:30),100,'#fff');if(n)tx(n,x+152,y+112,84,'#ffc14d');g.globalAlpha=1};
const mark=(t,a,x,y,ok)=>{const k=out((t-a)/.2);if(t<a)return;g.save();g.translate(x,y);g.scale(k,k);g.fillStyle=ok?'#2f9e5b':'#e5382c';g.strokeStyle='#1d2733';g.lineWidth=8;g.beginPath();g.arc(0,0,62,0,7);g.fill();g.stroke();g.strokeStyle='#fff';g.lineWidth=18;g.lineCap='round';g.lineJoin='round';g.beginPath();if(ok){g.moveTo(-28,2);g.lineTo(-8,24);g.lineTo(30,-22)}else{g.moveTo(-22,-22);g.lineTo(22,22);g.moveTo(22,-22);g.lineTo(-22,22)}g.stroke();g.restore()};
const scr=p=>{const v=new V3(...p).project(cam);return[(v.x+1)*W/2,(1-v.y)*H/2]};
// =============== states ===============
function reset(){POT.visible=ICE.visible=BRD.visible=true;stove.visible=true;flame(0,0);lid.visible=false;bub.visible=false;stream.visible=false;smk.forEach(s=>s.visible=false);
 potEggs.forEach(e=>e.visible=false);iceEggs.forEach(e=>e.visible=false);pw.set(.16,.16);for(const o of[gA,gB,yA,yB])o.G.visible=false;wEgg.visible=false;PB.visible=false}
const W0=.18,WT=.16+2*EB+.5; // water line: one inch (about .5) over the eggs
function potEggState(s){potEggs.forEach(e=>{e.visible=true;e.userData.set(s)})}
// board egg halves: green pair (hook) or green + yellow (end)
const G1={k:1,gr:1},Y1={k:1,gr:0};

// pitcher (fills the pot) and faucet (peeling), both from off screen
const JUG=new THREE.Group();S.add(JUG);{const jm=std({color:'#8fb3d9'});jm.side=THREE.DoubleSide;add(JUG,new THREE.LatheGeometry([[0,0],[.55,0],[.6,.1],[.6,1.1],[.66,1.18]].map(p=>new THREE.Vector2(...p)),40),jm);const h=add(JUG,new THREE.TorusGeometry(.32,.07,10,24,PI),jm,-.62,.6,0);h.rotation.z=PI/2}
const FAU=new THREE.Group();S.add(FAU);{const fm=M.ss;add(FAU,new THREE.CylinderGeometry(.15,.17,.36,24),fm,0,.18,0);const arm=add(FAU,new THREE.CylinderGeometry(.13,.13,3,20),fm,1.5,.42,0);arm.rotation.z=PI/2;add(FAU,new THREE.SphereGeometry(.15,20,12),fm,0,.42,0);add(FAU,new THREE.CylinderGeometry(.2,.2,.08,24),std({color:'#9aa6b2'}),0,.02,0)}
const splash=puffs(14,'#dff3ff');
function hook(t){gA.h.userData.set(G1);gB.h.userData.set(G1);const u=ss(cl((t+.35)/1.35));place(gA,lp(-.3,-.52,u),lp(.32,.5,u),lp(1.0,.25,u));place(gB,lp(.36,.58,u),lp(-.36,-.55,u),lp(-1.1,-.35,u));steam(t,.25,6.8,.5,1.2,1.5)}
function fin(t,slide){yA.h.userData.set(Y1);yB.h.userData.set(Y1);const sx=lp(-5.2,0,ss(slide));place(yA,.58,-.5,.3);if(slide<=0)place(yB,-.52,.5,-.3);else{gA.h.userData.set(G1);place(gA,-.52+sx,.5,-.3)}}
const DUR=30.6;
const C2=(p,l)=>[p,l];
function splashAt(t,x,y,z,on){rip.forEach((m,i)=>{const k=F(t*1.5+i*.5);m.visible=on;m.position.set(x,y+.01,z);m.scale.set(.12+.5*k,.12+.5*k,1);m.material.opacity=.8*(1-k)});splash.forEach((s,i)=>{const u=s.userData,k=F(t*1.8+u.p);s.visible=on;if(!on)return;const a=u.w*6.283;s.position.set(x+Math.cos(a)*.45*k,y+.35*Math.sin(PI*k),z+Math.sin(a)*.3*k);s.scale.setScalar(.1+.16*u.sz);s.material.opacity=.55*(1-k)})}
function S3(t){fin(t,0);if(t<6.6)flame(t,0);const u=ss((t-7.2)/.7);potEggs.forEach(e=>{e.visible=t>7.1;e.userData.set({k:0,gr:0});e.position.y=lp(6.5,e.userData.y,u)});
 const j=ss((t-8.05)/.45)*(1-ss((t-9.95)/.45));JUG.visible=j>0;JUG.position.set(-3.1+.57*j,lp(8,3.55,j),-.15);JUG.rotation.set(0,0,-1.75*ss((t-8.35)/.35)*(1-ss((t-9.85)/.3)));
 const f=ss((t-8.5)/1.35);pw.set(W0,lp(W0,WT,f));const pour=t>8.55&&t<9.9;stream.visible=pour;if(pour){JUG.updateMatrixWorld();const sp=JUG.localToWorld(new V3(.64,1.16,0));const y1=.44+lp(W0,WT,f);stream.scale.y=sp.y-y1;stream.position.set(sp.x,(sp.y+y1)/2,-.15);stream.scale.x=stream.scale.z=1+.12*Math.sin(t*31)}splashAt(t,JUG.visible?stream.position.x:0,.44+lp(W0,WT,f),-.15,pour)}
const SH=[
 [0,2.1,C2([6.6,3.7,5.8],[6.85,.22,0]),C2([6.75,3.2,5.1],[6.85,.27,0]),'',t=>{hook(t)}],
 [2.1,5.3,C2([-3.0,3.0,11.2],[0,1.15,0]),C2([-2.4,2.4,9.0],[0,.95,0]),'',t=>{flame(t,1);pw.set(W0,WT);const gr=ss((t-2.35)/1.7);potEggState({k:1,gr});bub.visible=true;bubbles(t,1,WT+.44);steam(t,.9,0,WT+1.6,1.4,2.4)}],
 [5.3,6.15,C2([6.8,3.8,6.6],[6.8,.25,0]),C2([6.6,3.7,6.8],[6.6,.3,0]),'',S3],
 [6.15,6.95,C2([6.6,3.7,6.8],[6.6,.3,0]),C2([2.8,3.6,12.0],[0,1.35,0]),'s',S3],
 [6.95,10.4,C2([2.8,3.6,12.0],[0,1.35,0]),C2([2.5,3.5,11.4],[0,1.35,0]),'',S3],
 [10.4,14.4,C2([3.4,3.8,11.6],[0,1.4,0]),C2([3.0,3.5,10.6],[0,1.45,0]),'',t=>{const on=t<12.2?ss((t-10.6)/.3):1-ss((t-12.2)/.3);flame(t,on);pw.set(W0,WT);const bo=t<12.2?ss((t-10.8)/.6):1-ss((t-12.2)/1.2)*.7;bub.visible=true;bubbles(t,bo,WT+.44);potEggState({k:.15*ss((t-11)/3),gr:0});
  lid.visible=t>12.85;lid.position.y=lp(6,2.12,ss((t-12.9)/.6));steam(t,t<13.4?bo:.25,0,WT+1.5,1.4,2.2)}],
 [14.4,17.2,C2([-2.6,3.6,12.4],[0,1.3,0]),C2([-2.2,3.4,11.5],[0,1.25,0]),'',t=>{pw.set(W0,WT);lid.visible=true;lid.position.y=2.12;bub.visible=true;bubbles(t,.18,WT+.44);potEggState({k:.15+.85*ss((t-14.7)/2.0),gr:0});steam(t,.15,1.6,2.6,.3,1.0)}],
 [17.2,20.1,C2([-4.0,3.9,10.6],[-6.6,.85,0]),C2([-4.4,3.4,9.6],[-6.6,.8,0]),'',t=>{const u=ss((t-17.6)/.6);iceEggs.forEach(e=>{e.visible=t>17.5;e.userData.set({k:1,gr:0});e.position.y=lp(7,e.userData.y,u)})}],
 [20.1,25.2,C2([7.5,3.0,6.6],[6.8,.45,0]),C2([7.1,2.6,5.8],[6.8,.5,0]),'',t=>{wEgg.visible=true;PB.visible=true;const wl=ss((t-22.6)/2.2);pbw.scale.setScalar(lp(.95,1.2,wl));pbw.position.y=lp(.1,.32,wl);pbw.visible=t>22.6;const E=wEgg.userData;const taps=[21.2,21.62,22.04];let dy=0;for(const a of taps){const q=(t-a)/.3;if(q>-1&&q<0)dy=Math.max(dy,.3*Math.sin(PI*(q+1)))}
  const roll=PI/2+.9*ss((t-21.3)/.25)+.9*ss((t-21.72)/.25);wEgg.position.set(0,.38+EB*.99+dy,0);wEgg.rotation.set(roll,0,PI/2);E.shell.visible=false;const nT=taps.filter(a=>t>=a).length;
  crackM.map=CRK[nT];E.pcs.forEach(m=>{m.visible=true;
   const t0=22.65+m.userData.ord*.058,q=t-t0;m.position.set(0,0,0);m.rotation.set(0,0,0);if(q>0){wEgg.updateMatrixWorld();const cw=m.userData.c.clone().applyMatrix4(wEgg.matrixWorld),W2=new V3(-.51,-.86,0),qi=wEgg.quaternion.clone().invert(),dist=Math.min(6*q*q,Math.max(0,(cw.y-.5)/.86)),out=new V3(cw.x-wEgg.position.x-6.8,0,cw.z).normalize().multiplyScalar(Math.min(.3*q,.35)+.02*dist);m.position.copy(W2.clone().multiplyScalar(dist).add(out).applyQuaternion(qi));m.rotation.z=Math.min(.6*q,.5)}});
  const fo=ss((t-22.2)/.35);FAU.visible=true;FAU.position.set(6.8+.15+2.5*(1-fo),2.35,0);stream.visible=t>22.5;stream.scale.y=2.35-(.38+2*EB);stream.position.set(6.95,(2.35+.38+2*EB)/2,0);
  stream.scale.x=stream.scale.z=1+.1*Math.sin(t*29);splashAt(t,6.95,.38+2*EB-.02,0,t>22.55)}],
 [25.2,DUR+.5,C2([6.8,4.1,6.8],[6.8,.15,0]),C2([6.8,4.5,6.3],[6.8,.1,0]),'',t=>{fin(t,ss((t-26.6)/.7))}]];
function play(t){const k=SH.find(s=>t>=s[0]&&t<s[1])||SH[SH.length-1];reset();JUG.visible=FAU.visible=false;splash.forEach(s=>s.visible=false);rip.forEach(m=>m.visible=false);k[5](t);shoot([[k[0],k[1],k[2],k[3],k[4]]],t);
 // frame the subject lower and a little bigger: titles live at the top, no bottom captions
 const L=new V3(0,0,-1).applyQuaternion(cam.quaternion),d=k[2][0].map((v,i)=>v-k[2][1][i]),dist=Math.hypot(...d);const look=cam.position.clone().addScaledVector(L,dist);
 cam.position.lerp(look,.1);const up=new V3(0,1,0).applyQuaternion(cam.quaternion);cam.position.addScaledVector(up,.07*dist);cam.updateMatrixWorld()}
if(!window.YT)run(DUR,play,t=>{
 title(t,0,2.05,[['THIS EGG LOOKS',W/2,300,130,'#fff'],['SPOILED',W/2,500,190,'#b9c98a'],["IT ISN'T",W/2,680,150,'#ffc14d',1.48]]);
 title(t,2.2,3.5,[['COOKED',W/2,300,150,'#fff'],['TOO LONG',W/2,480,170,'#ff5a45']]);
 pill(t,3.62,5.25,'HARMLESS',W/2,440,130,'#2f9e5b');
 title(t,5.32,6.35,[['DO THIS',W/2,380,190,'#ffc14d']]);
 stp(t,'FIRST',6.44,10.35,[[6.44,'EGGS IN A POT'],[8.38,'COLD WATER'],[9.28,'1 INCH OVER']]);
 if(t>9.28&&t<10.35){const[x,y0]=scr([1.62,.44+.16+2*EB,0]),[,y1]=scr([1.62,.44+WT,0]);g.globalAlpha=fadeA(t,9.28,10.35);g.strokeStyle='#ffc14d';g.lineWidth=14;g.lineCap='round';g.beginPath();g.moveTo(x-34,y0);g.lineTo(x+34,y0);g.moveTo(x,y0);g.lineTo(x,y1);g.moveTo(x-34,y1);g.lineTo(x+34,y1);g.stroke();g.globalAlpha=1}
 stp(t,'THEN',10.5,14.35,[[10.5,'BRING TO A BOIL',112],[11.92,'HEAT OFF'],[12.9,'LID ON']]);
 stp(t,'NEXT',14.55,17.15,[[14.55,'12 MIN, LARGE EGGS',112]]);clock(t,15.3,17.15,'','',W/2,720);
 stp(t,'AFTER THAT',17.36,20.05,[[17.36,'ICE WATER'],[18.82,'TILL COLD']]);
 stp(t,'FINALLY',20.28,25.15,[[20.28,'TAP ALL OVER'],[22.5,'PEEL FAT END FIRST',116]]);
 title(t,25.3,26.55,[['BRIGHT',W/2,300,150,'#fff'],['YELLOW',W/2,480,190,'#ffd23f']]);
 if(t>=26.6){title(t,26.6,28.9,[['LEAVE IT TOO LONG...',W/2,300,112,'#fff']]);title(t,29.0,99,[['EVER MADE A GREEN ONE?',W/2,300,104,'#fff']]);const[a,b]=scr([6.8-.52,.9,.5]),[c,d]=scr([6.8+.58,.9,-.5]);mark(t,27.2,a,b-110,false);mark(t,27.5,c,d-110,true);if(t>29.0)pill(t,29.0,99,'FOLLOW FOR MORE',W/2,1660,84,'#e5382c')}});
// ===== YouTube cut: MODE a = macro opening (3.0 s), b = take ending (6.8 s)
if(window.YT=='a')run(3.0,t=>{reset();JUG.visible=FAU.visible=false;splash.forEach(s=>s.visible=false);flame(t,1);pw.set(W0,WT);bub.visible=true;bubbles(t,1,WT+.44);potEggState({k:1,gr:.08+.92*ss((t-.5)/2.1)});steam(t,.5,0,WT+1.6,1.4,2.4);
 shoot([[0,3.0,[[.45,1.75,5.2],[.2,1.02,0]],[[.32,1.5,4.3],[.2,1.02,0]],'']],t);cam.fov=30;cam.updateProjectionMatrix()},t=>{
 title(t,0,3.5,[['HOW DOES A YELLOW YOLK',W/2,300,104,'#fff'],['TURN GREEN?',W/2,480,170,'#b9c98a',1.7]])});
if(window.YT=='b')run(6.6,t=>{play(26.25+t)},t=>{
 title(t,0,2.45,[['TOO LONG',W/2,300,130,'#fff'],['IN THE POT',W/2,480,150,'#b9c98a',.2]]);
 title(t,2.55,99,[['A LID + A TIMER',W/2,300,120,'#fff'],['BEAT EVERY TRICK',W/2,480,140,'#ffd23f',3.55]]);
 const[a,b]=scr([6.8-.52,.9,.5]),[c,d]=scr([6.8+.58,.9,-.5]);mark(t,.95,a,b-40,false);mark(t,1.25,c,d-40,true);if(t>5.2)pill(t,5.2,99,'FOLLOW FOR MORE',W/2,1660,84,'#e5382c')});
