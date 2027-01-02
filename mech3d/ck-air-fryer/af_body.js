S.children.forEach(l=>{if(l.isDirectionalLight&&l.position.z<-5){l.color.set('#ffd2a0');l.intensity=.9}});
const fillL=S.children.find(l=>l.isDirectionalLight&&l.position.z==12);const grp=p=>{const o=new THREE.Group();(p||S).add(o);return o};
const ink=(o,v)=>{o.userData.ink=v;return o};
box(S,std({color:'#c98f5c'}),-30,30,-.6,0,-8,12);
// ---------- lathe shell + red cut face
const cutR=M.cut;cutR.side=THREE.DoubleSide;
function shell(par,pts,mat,o={}){mat.side=THREE.DoubleSide;const G=grp(par),b=add(G,new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),o.seg||96,o.p0||0,o.pl||PI*2),mat);const sh=new THREE.Shape();pts.forEach((p,i)=>sh[i?'lineTo':'moveTo'](...p));const sec=grp(G);for(const s of o.sides||[1,-1]){const m=ink(add(sec,new THREE.ShapeGeometry(sh),o.cm||cutR,0,0,.006),.97);m.scale.x=s;m.castShadow=false}G.userData={b,sec,mat};return G}
const bodyM=std({color:'#3d6ea8'}),frontM=std({color:'#4a7fbd'}),panM=std({color:'#6c7588'}),inM=std({color:'#8d96a8'}),darkM=std({color:'#2c3344'});
const dots=(rep,bg='#59627a',n=8)=>{const t=srgb(cv(512,512,(q,w,h)=>{q.fillStyle=bg;q.fillRect(0,0,w,h);q.fillStyle='#1f2533';const s=w/n;for(let y=0;y<n;y++)for(let x=0;x<n;x++){q.beginPath();q.arc((x+.5)*s,(y+.5)*s,s*.27,0,7);q.fill()}}));t.repeat.set(...rep);return t};
// ---------- the air fryer
const AF=grp();
const base=shell(AF,[[0,.02],[2.5,.02],[2.6,.14],[2.6,.3],[0,.3]],std({color:'#2c3344'}));
const P0=PI/2+.95,lowB=shell(AF,[[2.6,.3],[2.6,2.84],[2.45,2.84],[2.45,.3]],bodyM,{p0:P0,pl:PI*2-1.9,sides:[-1]});
const head=shell(AF,[[0,5.85],[1.35,5.8],[2.1,5.5],[2.5,4.85],[2.6,4],[2.6,2.84],[2.42,2.84],[2.42,4],[2.32,4.75],[2.0,5.32],[1.3,5.62],[0,5.66]],bodyM);
const ceil=shell(AF,[[0,4.72],[2.34,4.72],[2.34,4.84],[0,4.84]],std({color:'#9aa3b5'}));
{const t=add(AF,new THREE.CylinderGeometry(.62,.72,.1,48),darkM,0,5.88,0);ink(t,.2);AF.userData.top=t;}
// control panel on the front of the head (whole view)
const dial=grp(AF);{dial.position.set(0,4.0,2.5);const pt=srgb(cv(512,256,(q,w,h)=>{q.fillStyle='#232a3a';q.fillRect(0,0,w,h);q.fillStyle='#ffb13d';q.font='400 104px Anton,sans-serif';q.textAlign='center';q.fillText('AIR FRY',w/2,128);q.fillStyle='#8d96a8';for(let i=0;i<4;i++){q.beginPath();q.roundRect(70+i*100,172,72,40,12);q.fill()}}));const b=ink(add(dial,new RoundedBoxGeometry(1.9,.98,.22,4,.09),darkM),.66);const f=add(dial,new THREE.PlaneGeometry(1.66,.78),std({map:pt}),0,0,.115);ink(f,.66);f.castShadow=false}
const motor=ink(add(AF,new THREE.CylinderGeometry(.62,.62,.62,48),std({color:'#d7a04a'}),0,5.16,-.2),.31);ink(add(AF,new THREE.CylinderGeometry(.08,.08,.7,20),M.ss,0,4.55,0),.35);AF.userData.shaft=AF.children.at(-1);
const fan=grp(AF);fan.position.y=4.36;{ink(add(fan,new THREE.CylinderGeometry(.26,.26,.26,32),M.ss),.4);const bs=new THREE.Shape();bs.moveTo(.2,-.1);bs.lineTo(1.3,-.3);bs.quadraticCurveTo(1.42,0,1.3,.3);bs.lineTo(.2,.1);for(let i=0;i<5;i++){const G=grp(fan);G.rotation.y=i/5*PI*2;const b=add(G,new THREE.ExtrudeGeometry(bs,{depth:.05,bevelEnabled:false}),std({color:'#dfe6ee'}));b.rotation.x=-PI/2+.42;ink(b,.45+i*.03)}}
const coilM=std({color:'#ff7a2e',emissive:'#ff4a10',emissiveIntensity:.55});coilM.side=THREE.DoubleSide;const coil=grp(AF);for(const[i,q]of[.75,1.25,1.75].entries()){const c=ink(add(coil,new THREE.TorusGeometry(q,.085,14,90),coilM,0,3.8,0),.55);c.rotation.x=PI/2;for(const s of[1,-1]){const d=ink(add(coil,new THREE.CircleGeometry(.085,20),cutR,s*q,3.8,.008),.97);d.userData.cap=1}}
// drawer: front panel + handle + pan + basket
const DW=grp(AF);const frt=shell(DW,[[2.62,.34],[2.62,2.74],[2.47,2.74],[2.47,.34]],frontM,{p0:PI/2-.92,pl:1.84,sides:[1]});
const hnd=grp(DW);{const a=add(hnd,new RoundedBoxGeometry(1.5,.42,.6,4,.16),darkM,3.5,1.75,0);ink(a,.6);ink(add(hnd,new RoundedBoxGeometry(.3,.8,.72,4,.1),darkM,2.72,1.7,0),.6)}
const pan=shell(DW,[[0,.4],[2.2,.4],[2.36,.56],[2.36,2.6],[2.28,2.6],[2.28,.6],[2.16,.49],[0,.49]],panM);
const wallT=dots([14,1.4]),floorT=dots([1.9,1.9]);floorT.offset.set(.05,.05);
const bkM=std({map:wallT}),bflM=std({map:floorT});bflM.side=THREE.DoubleSide;
const BR=1.84,BY=1.06;const bk=shell(DW,[[BR,BY-.06],[BR,2.66],[BR+.1,2.7],[BR+.1,2.62],[BR+.07,2.58],[BR+.07,BY-.06]],bkM);
const bfl=add(DW,new THREE.CircleGeometry(BR,72),bflM,0,BY,0);bfl.rotation.x=-PI/2;
const fbar=grp(DW);for(let i=0;i<9;i++){const x=lp(-BR+.17,BR-.17,i/8);const m=ink(add(fbar,new THREE.PlaneGeometry(.24,.08),cutR,x,BY-.03,.012),.97);m.castShadow=false}
const cutMs=[bodyM,frontM,panM,inM,bkM,bflM,base.userData.mat,ceil.userData.mat,coilM];
function fryer(o){AF.visible=true;const c=!!o.cut;cutMs.forEach(m=>{m.clippingPlanes=c?[CL]:[];m.clipShadows=false});[base,lowB,head,ceil,frt,pan,bk].forEach(G=>G.userData.sec.visible=c);fbar.visible=c;coil.children.forEach(d=>{if(d.userData.cap)d.visible=c});dial.visible=!c;AF.userData.top.visible=!c;DW.position.set(o.slide||0,0,0);AF.position.set(o.x||0,0,0);
 const up=!o.basket;for(const q of[base,lowB,head,ceil,motor,fan,coil,AF.userData.shaft])q.visible=up;if(!up){dial.visible=false;AF.userData.top.visible=false}
 if(!c){motor.visible=fan.visible=coil.visible=ceil.visible=AF.userData.shaft.visible=false}
 fillL.intensity=c?1.9:.7;fan.rotation.y=(o.spin??0);coilM.emissiveIntensity=.35+.3*(o.hot??1);coilM.color.set('#6b7184').lerp(new THREE.Color('#ff7a2e'),o.hot??1);hnd.position.set(0,0,0)}
// ---------- fries
const FL=1.12,FT=.235,fgeo=new RoundedBoxGeometry(FL,FT,FT,2,.045);const NF=330;
const fries=new THREE.InstancedMesh(fgeo,std({color:'#ffffff'}),NF);fries.frustumCulled=false;fries.castShadow=fries.receiveShadow=true;fries.userData.perI=1;S.add(fries);
const Mx=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=new V3(),Sc=new V3(1,1,1),Cc=new THREE.Color();
const RAW=new THREE.Color('#f6e3a1'),SOG=new THREE.Color('#e6d190'),GLD=new THREE.Color('#f2a92e'),DGL=new THREE.Color('#dc8420');
const rr=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(4242);
function layout(layers,R,cutIn,gap=.3){const L=[];layers.forEach(([y,rot,Rk])=>{const q=R*(Rk??1);for(let z=-q+.14;z<=q-.1;z+=gap){const half=Math.sqrt(Math.max(0,q*q-z*z));const n=Math.floor((2*half+.08)/(FL+.1));for(let i=0;i<n;i++){const x=(i-(n-1)/2)*(FL+.1)+(rr()-.5)*.08;const yaw=(rr()-.5)*.16;let px=x,pz=z,w=yaw;if(rot){px=z;pz=x;w=PI/2+yaw}L.push({x:px,y:y+(rr()-.5)*.03,z:pz,w,p:(rr()-.5)*.06,c:rr(),d:rr(),s:.9+rr()*.14})}}});return L}
const ext=f=>f.z+Math.abs(Math.sin(f.w))*FL*f.s/2+.12;
const y0=BY+FT/2+.01;
const ONE=layout([[y0,0]],1.74);
for(const sx of[-1,1])for(const sz of[-1,1])ONE.push({x:sx*1.43,y:y0,z:sz*.47,w:PI/2,p:0,c:rr(),d:rr(),s:.78});
const PILE=layout([0,1,2,3,4,5,6,7].map(k=>[y0+k*.245,k%2,k<6?1:k==6?.9:.62]),1.74);
const ONEC=ONE.filter(f=>ext(f)<.1),PILEC=PILE.filter(f=>ext(f)<.1);
// a front row sitting right at the cut so the pile reads solid
for(let k=0;k<30;k++){const y=y0+(k%15)*.118+.03*rr(),L=.45*Math.abs(Math.cos(.5)),x=-1.27+2.54*((k*.618+.15)%1);const w=(rr()-.5)*1.3,p=(rr()-.5)*.62*(y<y0+.25?0:1);const f={x,y:Math.max(y,y0+.02),z:0,w,p,c:rr(),d:rr(),s:.9+.1*rr()};f.z=.06-Math.abs(Math.sin(w))*FL*f.s/2-.1-(k%2)*.05;PILEC.push(f)}
for(let i=0;i<3;i++)ONEC.push({x:(i-1)*(FL+.05),y:y0,z:-.13,w:0,p:0,c:rr(),d:rr(),s:.98});
function setFries(list,fn,par=[0,0,0]){fries.visible=true;let n=0;list.forEach((f,i)=>{const o=fn?fn(f,i):{};if(o.hide||n>=NF)return;P.set(f.x+(o.x||0)+par[0],f.y+(o.y||0)+par[1],f.z+(o.z||0)+par[2]);E.set((o.rx||0),f.w+(o.w||0),f.p+(o.rz||0),'YXZ');Q.setFromEuler(E);Sc.setScalar(1);Sc.x=f.s;fries.setMatrixAt(n,Mx.compose(P,Q,Sc));const k=o.k??0;if(k<=1)Cc.copy(RAW).lerp(SOG,o.sog||0).lerp(f.c>.7?DGL:GLD,k);Cc.multiplyScalar(.94+.1*f.d);fries.setColorAt(n,Cc);n++});fries.count=n;fries.instanceMatrix.needsUpdate=true;fries.instanceColor.needsUpdate=true}
fries.setColorAt(0,Cc.set('#fff'));
const fall=(t,t0,span,h=4.2)=>f=>{const u=(t-t0-f.d0*span)/.34;return u<0?{hide:1}:{y:u<1?h*(1-u*u):.05*Math.exp(-(u-1)*3)*Math.abs(Math.sin((u-1)*6)),rz:u<1?(1-u)*(f.c-.5)*1.6:0}};
[ONE,PILE].forEach(L=>{const ys=L.map(f=>f.y),a=Math.min(...ys),b=Math.max(...ys);L.forEach(f=>f.d0=b-a>.3?cl((f.y-a)/(b-a)*.9+f.d*.1):f.d)});
// ---------- hot air arrows
const arS=new THREE.Shape();[[.3,0],[0,.27],[0,.11],[-.34,.11],[-.34,-.11],[0,-.11],[0,-.27]].forEach((p,i)=>arS[i?'lineTo':'moveTo'](...p));
const NA=26,ars=[...Array(NA)].map(()=>{const o=ink(add(S,new THREE.ShapeGeometry(arS),new THREE.MeshBasicMaterial({color:'#ff7b1c',side:THREE.DoubleSide})),.9);o.castShadow=o.receiveShadow=false;o.renderOrder=5;return o});
const cur=a=>new THREE.CatmullRomCurve3(a.map(p=>new V3(p[0],p[1],.5)),false,'catmullrom',.35);
const open_=cur([[.5,4.05],[1.5,3.98],[2.08,3.5],[2.1,2.4],[2.1,1.1],[1.85,.78],[1.2,.78],[.75,1.15],[.62,2.0],[.55,3.0],[.45,3.55]]);
const blk=cur([[.5,4.05],[1.4,3.98],[2.08,3.6],[2.1,2.7],[2.1,1.5],[2.08,1.0],[1.8,.78],[1.1,.78],[.5,.78]]),blkT=cur([[.75,3.62],[.75,3.45],[.75,3.25],[.75,3.1]]);
function arrows(t,t0,mode){ars.forEach((o,i)=>{const s=i%2?-1:1,j=i>>1,n=NA/2;let c,u;const sp=.3;if(mode=='open'){c=open_;u=F(t*sp+j/n)}else{if(j<9){c=blk;u=F(t*sp*.8+j/9)}else{c=blkT;u=F(t*.8+(j-9)/4)}}
 const on=out((t-t0-u*.9)/.25);const p=c.getPointAt(u),d=c.getTangentAt(u);o.visible=on>.02;o.position.set(p.x*s,p.y,p.z+.001*i);o.rotation.z=Math.atan2(d.y,d.x*s);const e=Math.min(1,u/.06,(1-u)/.1);o.scale.setScalar(Math.max(.01,(c==blkT?.62:.8)*on*e));o.material.color.set(mode=='open'?'#ff7b1c':c==blkT?'#e5382c':'#ff7b1c')})}
// ---------- steam, water, salt, crumbs
const stm=puffs(110,'#ffffff');
function steam(t,n,x0,x1,y,h,z,op=.6,sz=1){stm.forEach((s,i)=>{const u=s.userData,k=F(t*(.28+.3*u.w)+u.p);s.visible=i<n;if(!s.visible)return;s.position.set(lp(x0,x1,u.q)+.12*Math.sin(t*2+i),y+k*h,z+(u.w-.5)*.3);s.scale.setScalar((.28+.75*k)*u.sz*sz);s.material.opacity=op*Math.sin(PI*Math.pow(k,.7));s.material.color.set('#ffffff')})}
const ND=170,dr=new THREE.InstancedMesh(new THREE.SphereGeometry(1,14,10),std({color:'#c9efff'}),ND);dr.frustumCulled=false;dr.userData.perI=1;S.add(dr);
const ng=[...Array(ND)].map(()=>[rr(),rr(),rr(),rr()]);
function drops(L,fn,par=[0,0,0]){dr.visible=true;dr.material.color.set('#c4ecff');Q.identity();for(let i=0;i<ND;i++){const f=L[i%L.length],r=ng[i],a=(r[0]-.5)*FL*.85,o=fn?fn(r,f):{};const s=(.024+.03*r[1]*r[1])*(o.s??1);P.set(f.x+Math.cos(f.w)*a+par[0]+(o.x||0),f.y+FT/2+.005+par[1]+(o.y||0),f.z-Math.sin(f.w)*a+(r[2]-.5)*.13+par[2]);Sc.set(s*1.15,s*.8,s*1.15);dr.setMatrixAt(i,Mx.compose(P,Q,Sc))}dr.instanceMatrix.needsUpdate=true}
const salt=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),std({color:'#ffffff'}),ND);salt.frustumCulled=false;salt.userData.perI=1;S.add(salt);
// ---------- board, towel, bowl, spoon
const board=grp();{const b=add(board,new RoundedBoxGeometry(6.6,.34,4.6,4,.14),std({color:'#e3b273'}),0,.17,0);for(let i=0;i<4;i++)box(board,std({color:'#d19c5c'}),-3.1,3.1,.338,.345,-1.7+i*1.1,-1.66+i*1.1)}
const BF=[];for(let r=0;r<6;r++)for(let i=0;i<4;i++)BF.push({x:(i-1.5)*1.3+(rr()-.5)*.1,y:.34+FT/2+.01,z:(r-2.5)*.6+(rr()-.5)*.08,w:(rr()-.5)*.28,p:0,c:rr(),d:rr(),s:.94+rr()*.1});
const tw=(()=>{const t=srgb(cv(512,512,(q,w,h)=>{q.fillStyle='#fbf6ea';q.fillRect(0,0,w,h);q.fillStyle='#e8604c';for(const x of[40,70,430,460]){q.fillRect(x,0,14,h);q.fillRect(0,x,w,14)}}));const m=add(S,new THREE.PlaneGeometry(6,4.2,110,80),std({map:t,side:THREE.DoubleSide}));m.userData.b=m.geometry.attributes.position.array.slice();return m})();
function towel(h,pr){tw.visible=true;const p=tw.geometry.attributes.position,b=tw.userData.b;for(let i=0;i<p.count;i++){const x=b[i*3],z=-b[i*3+1];let bump=0;for(const f of BF){const dx=x-f.x,dz=z-f.z;if(Math.abs(dz)<.3&&Math.abs(dx)<.75){bump=Math.max(bump,(1-ss((Math.abs(dz)-.13)/.17))*(1-ss((Math.abs(dx)-.58)/.17)))}}const fl=.46+FT*(1-.45*pr*(1-bump))+.02+(1-pr)*.05*Math.sin(x*2+z);const ed=Math.max(Math.abs(x)/2.95,Math.abs(z)/2.1);const dd=h>.02?-.35*h*Math.pow(ed,4):0;p.setXYZ(i,x,fl+h+dd+.03*(1-pr)*Math.sin(x*3.1)*Math.cos(z*2.3),z)}p.needsUpdate=true;tw.geometry.computeVertexNormals()}
const bowl=shell(null,[[0,.02],[1.1,.02],[1.9,.5],[2.35,1.25],[2.45,1.3],[2.42,1.38],[2.25,1.34],[1.82,.62],[1.05,.14],[0,.14]],std({color:'#ec7f6a'}));bowl.userData.sec.visible=false;
const BW=[];for(let i=0;i<64;i++){const k=i/64,R=lp(1.0,.4,k)*Math.sqrt(rr()),a=rr()*6.283;BW.push({x:Math.cos(a)*R,y:lp(.5,1.62,k)+.08*rr(),z:Math.sin(a)*R,w:rr()*3.14,p:(rr()-.5)*.5,c:rr(),d:rr(),s:.95})}
const oilM=std({color:'#f2b53c'});const spoon=grp();{const b=add(spoon,new THREE.SphereGeometry(.5,32,16,0,PI*2,PI/2,PI/2),std({color:'#cfd8e0',side:THREE.DoubleSide}));b.scale.set(1.15,.6,.85);const f=add(spoon,new THREE.CircleGeometry(.47,32),oilM,0,-.03,0);f.rotation.x=-PI/2;f.scale.set(1.13,.83,1);spoon.userData.f=f;const h=add(spoon,new THREE.CapsuleGeometry(.08,3,6,14),M.ss,2.0,.26,0);h.rotation.z=-PI/2+.17}
const strm=add(S,new THREE.CylinderGeometry(.07,.05,1,16),oilM);
// puddle of oil under too much oil (small inset on a plate)
const pud=grp();{shell(pud,[[0,.02],[1.5,.02],[2.3,.22],[2.34,.3],[2.24,.32],[1.45,.12],[0,.12]],std({color:'#f4f1ea'})).userData.sec.visible=false;const s=new THREE.Shape();for(let i=0;i<=60;i++){const a=i/60*6.283,q=1.35+.14*Math.sin(a*3)+.09*Math.sin(a*5+1);s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}const m=add(pud,new THREE.ShapeGeometry(s),oilM,0,.15,0);m.rotation.x=-PI/2;m.castShadow=false}
// a plate of finished fries
const gold=grp();{const n=46,im=new THREE.InstancedMesh(fgeo,std({color:'#ffffff'}),n);im.castShadow=im.receiveShadow=true;im.frustumCulled=false;im.userData.perI=1;const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();for(let i=0;i<n;i++){const k=i/n,R=lp(1.15,.3,k)*Math.sqrt(rr()),a=rr()*6.283;e.set(0,rr()*3.14,(rr()-.5)*.4,'YXZ');q.setFromEuler(e);m.compose(new V3(Math.cos(a)*R,.14+k*.85,Math.sin(a)*R),q,new V3(.95,1,1));im.setMatrixAt(i,m);im.setColorAt(i,(rr()>.7?DGL:GLD).clone())}gold.add(im)}
// ---------- one big fry: droops, or snaps
const BL=1.75,bigG=new THREE.BoxGeometry(BL,.25,.25,40,3,3);const bigB=bigG.attributes.position.array.slice();const big1=add(S,bigG,std({color:'#e9d693'}));
function droop(a,x,y,z,ry=0){big1.visible=true;const p=bigG.attributes.position;for(let i=0;i<p.count;i++){const u=bigB[i*3]/BL+.5,yy=bigB[i*3+1],s=u*BL,th=a*u;const c=a<1e-3?[s,0]:[BL/a*Math.sin(th),-BL/a*(1-Math.cos(th))];p.setXYZ(i,c[0]+yy*Math.sin(th),c[1]+yy*Math.cos(th),bigB[i*3+2])}p.needsUpdate=true;bigG.computeVertexNormals();big1.position.set(x,y,z);big1.rotation.y=ry}
const fork=grp();{const h=add(fork,new THREE.CapsuleGeometry(.09,3.6,6,14),M.ss,-2.6,0,0);h.rotation.z=PI/2;add(fork,new RoundedBoxGeometry(.34,.14,.9,3,.05),M.ss,-.62,0,0);for(let i=0;i<4;i++)add(fork,new RoundedBoxGeometry(1.0,.1,.1,3,.04),M.ss,-.05,0,-.36+i*.24)}
const crT=srgb(cv(512,128,(q,w,h)=>{q.fillStyle='#f2a92e';q.fillRect(0,0,w,h);const c=['#d98522','#ffc253','#c9741a'];for(let i=0;i<46;i++){q.globalAlpha=.55;q.fillStyle=c[i%2?0:1];q.beginPath();q.ellipse(rnd()*w,rnd()*h,5+rnd()*12,2+rnd()*4,(rnd()-.5)*.5,0,7);q.fill()}q.globalAlpha=1;q.fillStyle='#d07c1c';q.fillRect(0,0,w,7);q.fillRect(0,h-7,w,7)}));
const flufT=srgb(cv(128,128,(q,w,h)=>{q.fillStyle='#fff3c8';q.fillRect(0,0,w,h);q.fillStyle='#ffe396';for(let i=0;i<30;i++){q.beginPath();q.arc(rnd()*w,rnd()*h,3+rnd()*7,0,7);q.fill()}q.strokeStyle='#e79a2a';q.lineWidth=16;q.strokeRect(0,0,w,h)}));
const crM=std({map:crT}),flM=std({map:flufT});const half=s=>{const G=grp();const m=add(G,new THREE.BoxGeometry(2.4,.72,.72),[s>0?crM:flM,s>0?flM:crM,crM,crM,crM,crM],s*1.2,0,0);return G};const hL=half(-1),hR=half(1);
const NC=60,crb=new THREE.InstancedMesh(new RoundedBoxGeometry(1,1,1,1,.2),std({color:'#f0a630'}),NC);crb.frustumCulled=false;crb.userData.perI=1;S.add(crb);
// =============== overlays ===============
function fadeA(t,a,b){return Math.min(a<=0?1:out((t-a)/.18),cl((b-t)/.14))}
function title(t,a,b,ls){if(t<a||t>b)return;const q=fadeA(t,a,b);ls.forEach(l=>{if(t>=(l[5]??a)){const k=l[5]?out((t-l[5])/.18):1;g.globalAlpha=q*k;tx(l[0],l[1],l[2]+(1-k)*24,l[3],l[4],'center')}});g.globalAlpha=1}
function pill(t,a,b,s,x,y,z,bg,fg='#fff'){if(t<a||t>b)return 0;const k=fadeA(t,a,b);g.globalAlpha=k;g.font=`400 ${z}px Anton,sans-serif`;const w=g.measureText(s).width+z;g.fillStyle=bg;g.strokeStyle='#1d2733';g.lineWidth=z*.07;g.beginPath();g.roundRect(x-w/2,y-z*1.02,w,z*1.42,z*.3);g.fill();g.stroke();g.fillStyle=fg;g.textAlign='center';g.textBaseline='alphabetic';g.fillText(s,x,y);g.globalAlpha=1;return w}
// step word + what to do, one row, top of the screen
function stp(t,a,b,word,ls){if(t<a||t>b)return;const k=fadeA(t,a,b),z=92,cur=ls.filter(l=>t>=l[0]).at(-1);g.font=`400 ${z}px Anton,sans-serif`;const w1=g.measureText(word).width+z,w2=g.measureText(cur[1]).width+z,x0=W/2-(w1+w2+20)/2;pill(t,a,b,word,x0+w1/2,150,z,'#e5382c');pill(t,Math.max(a,cur[0]),b,cur[1],x0+w1+20+w2/2,150,z,'#fff3dc','#1d2733')}
function corner(t,a,b,n,s){if(t<a||t>b)return;const k=fadeA(t,a,b);g.globalAlpha=k;g.fillStyle='#e5382c';g.strokeStyle='#1d2733';g.lineWidth=8;g.beginPath();g.arc(112,112,62,0,7);g.fill();g.stroke();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='alphabetic';g.font='400 84px Anton,sans-serif';g.fillText(n,112,144);g.globalAlpha=1;if(s){g.font='400 58px Anton,sans-serif';const w=g.measureText(s).width+58;pill(t,a,b,s,190+w/2,134,58,'#1d2733')}}
function mark(t,a,b,x,y,ok,r=78){if(t<a||t>b)return;const k=out((t-a)/.2)*cl((b-t)/.14);g.globalAlpha=k;g.fillStyle=ok?'#2f9e5b':'#e5382c';g.strokeStyle='#1d2733';g.lineWidth=9;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();g.strokeStyle='#fff';g.lineWidth=r*.24;g.lineCap='round';g.beginPath();if(ok){g.moveTo(x-r*.42,y+r*.02);g.lineTo(x-r*.1,y+r*.36);g.lineTo(x+r*.45,y-r*.34)}else{g.moveTo(x-r*.36,y-r*.36);g.lineTo(x+r*.36,y+r*.36);g.moveTo(x+r*.36,y-r*.36);g.lineTo(x-r*.36,y+r*.36)}g.stroke();g.globalAlpha=1}
// =============== shots ===============
const all=[gold,AF,fries,dr,salt,board,tw,bowl,spoon,strm,pud,big1,fork,hL,hR,crb,...ars];
const off=()=>{fillL.intensity=.7;bowl.rotation.z=0;pud.position.set(0,0,0);pud.children[1].visible=true;all.forEach(o=>o.visible=false);stm.forEach(s=>s.visible=false)};
function play(SH,t){const k=SH.find(s=>t>=s[0]&&t<s[1])||SH[SH.length-1];off();k[5](t,t-k[0]);shoot([[k[0],k[1],k[2],k[3],k[4]]],t);cam.fov=39;cam.updateProjectionMatrix();cam.projectionMatrix.elements[9]=-.06}
const C2=(p,l)=>[p,l];
const saltOn=(L,t,t0,par=[0,0,0])=>{salt.visible=true;for(let i=0;i<ND;i++){const f=L[(i*7)%L.length],r=ng[i],a=(r[0]-.5)*FL*.85,u=(t-t0-r[3]*.9)/.42;P.set(f.x+Math.cos(f.w)*a+par[0],f.y+FT/2+.02+par[1]+(u<1?4*(1-Math.max(0,u)**2):0),f.z-Math.sin(f.w)*a+(r[2]-.5)*.15+par[2]);Sc.setScalar(u<0?1e-4:.06+.03*r[1]);E.set(r[0]*6,r[1]*6,0);Q.setFromEuler(E);salt.setMatrixAt(i,Mx.compose(P,Q,Sc))}salt.instanceMatrix.needsUpdate=true};
function pourIn(t,t0,bx,from,k=0){bowl.visible=true;const a=ss((t-t0)/.5),th=ss((t-t0-.35)/.35),lv=ss((t-t0-1.25)/.4);const cx=lp(from[0],bx+2.75,a)+3*lv,cy=lp(from[1],4.35,a)+2.5*lv,T=1.0*th;bowl.position.set(cx,cy,0);bowl.rotation.z=T;const p0=t0+.5;
 const L=ONE.map(f=>({...f,a:1})).concat(BW.map((f,i)=>({...f,i})));setFries(L,f=>{if(f.a){const u=(t-p0-f.d*.55)/.3;return u<0?{hide:1}:{x:bx,y:u<1?2.3*(1-u*u):0,rz:u<1?(1-u)*(f.c-.5)*1.4:0,k}}if(t>p0+(1-f.i/64)*.62)return{hide:1};const c=Math.cos(T),n=Math.sin(T);return{x:cx+f.x*.85*c-(f.y+.22)*n-f.x,y:cy+f.x*.85*n+(f.y+.22)*c-f.y,k}})}
const SH=[
// hook: a limp fry hangs off a fork over a packed basket
[0,3.13,C2([2.3,5.9,7.4],[.2,3.45,0]),C2([1.6,5.3,6.2],[.2,3.5,0]),'',t=>{fryer({basket:1});setFries(PILE,()=>({sog:.6}));steam(t,40,-1.4,1.4,3,2.4,-.9,.45);const a=lp(.15,1.75,ss((t-.1)/.9))+.1*Math.sin(t*6)*Math.exp(-t*.7);const y=4.62+.05*Math.sin(t*2);droop(a,-.75,y,.6);fork.visible=true;fork.position.set(-.5,y-.18,.6)}],
// it can't breathe
[3.13,4.98,C2([.6,4.1,12.4],[0,2.85,0]),C2([.4,3.9,11.6],[0,2.85,0]),'',t=>{fryer({cut:1,spin:t*16});setFries(PILEC,()=>({sog:.5}));arrows(t,2.2,'blk')}],
// what the video covers
[4.98,10.78,C2([6.6,5.6,14.2],[.9,3.1,0]),C2([5.0,5.3,13.6],[.9,3.1,0]),'s',t=>{const s=2.9*ss((t-7.0)/.9)*(1-ss((t-9.5)/.8));fryer({slide:s});if(s>.02)setFries(ONE,()=>({k:1}),[s,0,0])}],
// mistake one: fill it up
[10.78,13.73,C2([2.4,8.2,7.2],[0,2.0,0]),C2([1.9,7.6,6.6],[0,2.1,0]),'',t=>{fryer({basket:1});setFries(PILE,fall(t,10.75,1.65))}],
// tiny oven, big fan
[13.73,16.83,C2([.8,4.0,12.8],[0,2.8,0]),C2([.4,4.0,10.6],[0,3.1,0]),'s',t=>{const r=ss((t-15.6)/.8);fryer({cut:1,spin:10*r*Math.max(0,t-15.6),hot:ss((t-14.9)/.7)})}],
// air goes all the way around
[16.83,20.28,C2([.4,3.9,12.4],[0,2.85,0]),C2([.2,3.7,11.4],[0,2.8,0]),'',t=>{fryer({cut:1,spin:t*16});setFries(ONEC,()=>({k:.25*ss((t-18.5)/1.8)}));arrows(t,17.3,'open')}],
// piled up: blocked
[20.28,23.43,C2([-.4,3.9,12.4],[0,2.85,0]),C2([-.2,3.7,11.4],[0,2.8,0]),'',t=>{const sl=3.4*(1-ss((t-20.35)/.85));fryer({cut:1,spin:t*16,slide:sl});setFries(PILEC,null,[sl,0,0]);if(t>21.45)arrows(t,21.5,'blk')}],
// the middle steams
[23.43,27.88,C2([.7,2.6,5.4],[0,2.1,0]),C2([.4,2.3,4.5],[0,2.0,0]),'',t=>{fryer({cut:1,spin:t*16});const q=ss((t-23.6)/2.2);setFries(PILEC,f=>{const e=Math.max(Math.abs(f.x)/1.7,Math.abs(f.y-y0-.75)/1.0);return e>.78?{k:.8*q}:{sog:q}});steam(t,Math.floor(46*ss((t-24)/1.2)),-.95,.95,1.35,1.0,.25,.6,.62)}],
// fix: first, one layer
[27.88,29.2,C2([5.6,6.0,11.2],[1.2,3.0,0]),C2([5.0,5.9,10.6],[1.4,2.9,0]),'',t=>{fryer({slide:3*ss((t-27.95)/.75)})}],
[29.2,30.95,C2([2.0,8.4,5.8],[.2,1.8,0]),C2([1.7,8.1,5.6],[.2,1.8,0]),'',t=>{fryer({basket:1});setFries(ONE,fall(t,29.7,.95,1.5))}],
[30.95,32.9,C2([.2,9.6,1.9],[.2,1.2,-.1]),C2([.1,9.0,1.8],[.2,1.2,-.1]),'',t=>{fryer({basket:1});setFries(ONE,fall(t,29.7,.95,1.5))}],
[32.9,34.58,C2([2.6,5.3,8.8],[.3,2.3,0]),C2([2.2,5.0,8.2],[.3,2.3,0]),'',t=>{fryer({basket:1});setFries(PILE,f=>{if(f.y<y0+.3)return{};const u=(t-32.85-f.d0*.4)/.22;return u<0?{hide:1}:{y:u<1?1.3*(1-u*u):0}})}],
// then: shake
[34.58,40.1,C2([2.2,6.6,4.9],[.1,1.65,0]),C2([1.7,6.1,4.4],[.1,1.6,0]),'',t=>{const on=ss((t-36.3)/.25)*(1-ss((t-38.3)/.35)),x=.42*on*Math.sin((t-36.3)*15);fryer({basket:1,slide:x});const q=.3+.35*ss((t-38.4)/1.4);setFries(ONE,f=>{const h=on*Math.abs(Math.sin((t-36.3)*15+f.c*2.5))*(.2+.45*f.d),tr=ss((t-36.35-f.c*.9)/.8);return{x:x-.12*on*Math.cos((t-36.3)*15),y:h,rx:PI*tr*(f.d>.5?1:-1),rz:on*.25*Math.sin(t*13+f.c*9),k:t<38.3?.3:q}});steam(t,14,-1.2,1.2,1.5,2.2,-.9,.3)}],
// finally: a second batch
[40.1,42.48,C2([.6,10.2,8.6],[.2,1.4,0]),C2([.4,9.8,8.3],[.2,1.4,0]),'',t=>{fryer({basket:1,x:-3.1});const L=ONE.map(f=>({...f,x:f.x-3.1})).concat(BW.map(f=>({...f,x:f.x+3.5,b:1})));bowl.visible=true;bowl.position.set(3.5,0,0);setFries(L,f=>f.b?{}:{k:.95})}],
[42.48,45.58,C2([.6,9.2,9.6],[.1,2.0,0]),C2([.4,8.7,9.0],[.1,1.9,0]),'',t=>{fryer({basket:1,x:-3.1});pourIn(t,42.5,-3.1,[3.4,3.2]);pud.visible=true;pud.children[1].visible=false;pud.position.set(3.7,0,.4);gold.visible=true;gold.position.set(3.7,.12,.4)}],
// mistake two: wet
[45.58,48.38,C2([2.0,5.6,6.2],[0,.9,0]),C2([1.4,5.0,5.5],[0,.8,0]),'',t=>{board.visible=true;setFries(BF);drops(BF,r=>({y:.02*Math.sin(t*5+r[0]*20)}))}],
[48.38,51.93,C2([.6,3.2,8.8],[0,2.55,0]),C2([.3,2.9,7.8],[0,2.45,0]),'',t=>{fryer({cut:1,spin:t*16});setFries(ONEC);const q=ss((t-48.6)/3.2);drops(ONEC,r=>({s:cl((1.15-q-r[3]*.3)/.5)}));steam(t,80,-1.6,1.6,1.35,1.9,-.1,.5,1.25)}],
// first: pat dry, both sides
[51.93,55.78,C2([2.4,6.4,6.8],[0,1.1,0]),C2([1.9,6.0,6.3],[0,1.0,0]),'',t=>{board.visible=true;const h1=3.6*(1-ss((t-52.1)/.55))+3.6*ss((t-53.75)/.4)*(1-ss((t-54.5)/.35))+4.5*ss((t-55.35)/.4);const pu=x=>Math.exp(-Math.pow((t-x)/.13,2)),lift=.3*(pu(52.98)+pu(55.02));const pr=cl(1-h1*3)*(1-lift*2);towel(h1+lift*cl(1-h1*3),pr);const fl=ss((t-53.95)/.5);setFries(BF,f=>({rx:PI*fl,y:.5*Math.sin(PI*fl)}));if(t<52.55)drops(BF)}],
// then: a little oil, toss
[55.78,60.18,C2([1.6,4.6,7.2],[0,1.3,0]),C2([1.2,4.1,6.4],[0,1.2,0]),'',t=>{if(t<58.72){bowl.visible=true;bowl.position.set(0,0,0);const u=out((t-55.9)/.45),tip=ss((t-56.5)/.4),lv=ss((t-57.35)/.35);spoon.visible=true;spoon.position.set(lp(4,.45,u)+3.5*lv,3.0+.6*lv,.3);spoon.rotation.z=.75*tip*(1-lv);const fl=cl((t-56.75)/.65);spoon.userData.f.visible=fl<.95;const s=tip>.5&&fl<1;strm.visible=s;if(s){strm.position.set(.02,1.98,.3);strm.scale.set(1,1.22,1)}const on=ss((t-57.45)/.2)*(1-ss((t-58.6)/.2));const sh=ss((t-56.9)/.8),by=on*.42*Math.max(0,Math.sin((t-57.45)*14.4+.6));setFries(BW,f=>({y:by+on*.14+on*Math.abs(Math.sin((t-57.45)*7.2+f.c))*(.35+f.d*.9)*(f.y>.7?1:.15),rz:on*Math.sin(t*9+f.c*6)*.7,w:on*(t-57.45)*(f.d-.5)*2.4,k:.16*sh}));bowl.position.y=on*.42*Math.max(0,Math.sin((t-57.45)*14.4+.6));bowl.rotation.z=on*.07*Math.sin((t-57.45)*7.2);}else{pud.visible=true;const L=BW.slice(0,0);setFries(BF.slice(8,14).map((f,i)=>({...f,x:(i%3-1)*.95,z:(i>2?.55:-.45),y:.3})),()=>({sog:.6}))}}],
// finally: salt, basket
[60.18,61.95,C2([1.4,4.4,5.6],[0,1.0,0]),C2([1.1,4.1,5.1],[0,1.0,0]),'',t=>{bowl.visible=true;bowl.position.set(0,0,0);const T=BW.filter(f=>f.y>.85);setFries(BW,()=>({k:.16}));saltOn(T,t,60.55)}],
[61.95,63.8,C2([5.6,8.8,11.4],[1.7,3.0,0]),C2([5.2,8.2,10.8],[1.3,3.0,0]),'',t=>{const sl=3.1*(1-ss((t-63.2)/.45));fryer({slide:sl});if(t<63.15)pourIn(t,61.65,3.1,[7,4.6],.16);else setFries(ONE,()=>({k:.16}),[sl,0,0])}],
// crunch
[63.8,65.92,C2([.4,3.9,12.2],[0,2.85,0]),C2([.2,3.6,11.0],[0,2.8,0]),'',t=>{fryer({cut:1,spin:t*16});setFries(ONEC,()=>({k:.2+.8*ss((t-63.8)/1.5)}));arrows(t,62.5,'open')}],
[65.92,99,C2([.5,3.7,5.0],[0,1.75,0]),C2([.3,3.3,4.1],[0,1.75,0]),'',t=>{bowl.visible=true;bowl.position.set(0,-.1,-.5);setFries(BW,()=>({k:1}),[0,-.1,-.5]);const s=66.33,b=ss((t-65.95)/.36),u=cl((t-s)/.42),o=out(u);const an=t<s?.07*b:lp(.07,.3,o);for(const[h,d]of[[hL,-1],[hR,1]]){h.visible=true;h.scale.setScalar(.4);h.position.set(d*(t<s?0:.2*o),2.0+.03*b-.02*o,.45);h.rotation.set(0,d*.5*o,-d*an)}crb.visible=t>s;if(t>s)for(let i=0;i<NC;i++){const r=ng[i],q=Math.min(t-s,.7),v=1.2+2.6*r[1],a=r[0]*6.283;P.set(Math.cos(a)*v*.35*q,Math.max(1.72-.9*Math.min(1,v*.35*q/1.2)**2,2.05+2.4*r[2]*q-6*q*q),.5+Math.abs(Math.sin(a))*v*.4*Math.min(q,.55));E.set(q*9*r[1],q*7,0);Q.setFromEuler(E);Sc.setScalar(.022+.04*r[3]);crb.setMatrixAt(i,Mx.compose(P,Q,Sc))}crb.instanceMatrix.needsUpdate=true}]];
run(window.DUR,t=>{AF.position.set(0,0,0);play(SH,t)},t=>{
 title(t,0,3.1,[['SOGGY FRIES?',W/2,205,170,'#fff']]);
 title(t,3.3,4.9,[["IT CAN'T BREATHE",W/2,170,130,'#ffc14d']]);
 title(t,5.7,10.7,[['7 AIR FRYER MISTAKES',W/2,190,150,'#fff'],['THAT RUIN YOUR FOOD',W/2,312,90,'#ffc14d',6.9]]);
 for(let i=0;i<7;i++){const a=6.15+i*.17;if(t<a||t>10.72)continue;const k=out((t-a)/.25)*cl((10.72-t)/.12),x=W/2+(i-3)*246,y=800+(1-k)*60,on=i==0?ss((t-9.3)/.25):0;g.globalAlpha=k;g.fillStyle=i<2?'#fff3dc':'#2c3344';g.strokeStyle=on>.5?'#ffc14d':'#1d2733';g.lineWidth=on>.5?14:8;g.beginPath();g.roundRect(x-112,y-118,224,200,26);g.fill();g.stroke();g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=i<2?'#e5382c':'#8d96a8';g.font='400 92px Anton,sans-serif';g.fillText(i+1,x,y-14);g.fillStyle=i<2?'#1d2733':'#8d96a8';g.font='400 38px Anton,sans-serif';g.fillText(i==0?'TOO FULL':i==1?'TOO WET':'?',x,y+52);g.globalAlpha=1}
 corner(t,10.85,27.8,'1',t<13.6?'FILLED TO THE TOP':null);
 tag(t,15.2,16.75,'HEAT',[1.75,3.8,.1],330,60,'#ffb13d');tag(t,15.95,16.75,'FAN',[-1.0,4.36,.2],-420,-40,'#fff');
 title(t,17.5,20.2,[['HOT AIR, ALL THE WAY AROUND',W/2,150,96,'#ffb13d']]);
 title(t,22.0,23.35,[['BLOCKED',W/2,160,140,'#ff5a45']]);
 tag(t,25.1,26.5,'STEAM',[.5,2.1,.3],470,-240,'#fff');title(t,26.6,27.8,[['SOFT, NOT CRISPY',W/2,160,120,'#d9ecff']]);
 title(t,28.0,29.15,[["HERE'S THE FIX",W/2,170,140,'#ffc14d']]);
 stp(t,29.25,34.5,'FIRST',[[29.25,'SPREAD THEM OUT'],[30.8,'ONE LAYER'],[31.85,'TOUCHING IS FINE'],[32.95,"PILED UP ISN'T"]]);mark(t,31.9,32.85,1600,480,true);mark(t,33.0,34.5,1600,480,false);
 stp(t,34.6,40.0,'THEN',[[34.6,'HALFWAY THROUGH'],[35.8,'SHAKE THE BASKET']]);
 stp(t,40.2,45.5,'FINALLY',[[40.2,'GOT FRIES LEFT?'],[42.5,'COOK A SECOND BATCH'],[43.8,"DON'T SQUEEZE THEM IN"]]);
 pill(t,42.55,45.5,'BATCH 1',1640,880,64,'#2f9e5b');pill(t,42.95,45.5,'BATCH 2',330,880,64,'#1d2733');
 corner(t,45.65,51.85,'2',t<48.3?'FOOD GOES IN WET':null);
 title(t,48.8,51.85,[['STEAMING, NOT BROWNING',W/2,160,104,'#d9ecff']]);
 stp(t,52.0,55.7,'FIRST',[[52.0,'PAT IT DRY'],[54.35,'EVERY SIDE']]);
 stp(t,55.8,60.1,'THEN',[[55.8,'A LITTLE OIL'],[57.8,'ONE SPOONFUL'],[58.75,'NOT A PUDDLE']]);mark(t,58.85,60.1,1560,470,false);
 stp(t,60.25,63.7,'FINALLY',[[60.25,'ADD SALT'],[62.0,'INTO THE BASKET']]);
 title(t,63.9,65.85,[['DRY OUTSIDE',W/2-400,160,110,'#fff'],['HOT AIR AROUND',W/2+400,160,110,'#ffb13d',64.75]]);
 title(t,66.3,99,[["THAT'S YOUR CRUNCH",W/2,180,150,'#ffc14d']]);
});
