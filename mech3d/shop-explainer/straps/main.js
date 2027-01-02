import {r,S,cam,THREE,W,H,D,M,add,box,cyl,steel,cv,wear,draw} from "./base.js";
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
// SHOP EXPLAINER: SEESE retractable ratchet strap 1" x 11 ft. 1 unit = 1 inch. Traced from the seller's photos (st/p3.jpg, st/card.jpg).
const DUR=25.0,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lp=(a,b,u)=>a+(b-a)*u,out=x=>1-Math.pow(1-cl(x),3),ramp=(t,a,b)=>ss((t-a)/(b-a)),PI=Math.PI,V=(x,y,z)=>new THREE.Vector3(x,y,z),V3=a=>new THREE.Vector3(...a);
const std=o=>new THREE.MeshStandardMaterial(o);let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
let NL=0;const tex=u=>{NL++;const t=new THREE.TextureLoader().load(u,()=>{NL--});t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=16;return t};
const key=S.children.find(o=>o.isDirectionalLight&&o.castShadow);S.add(key.target);const KO=key.position.clone();
// ---------- materials
const weave=(c0,c1)=>{const t=cv(256,256,(g,w,h)=>{g.fillStyle=c0;g.fillRect(0,0,w,h);for(let y=0;y<h;y+=4){g.fillStyle=c1;g.fillRect(0,y,w,2)}for(let x=0;x<w;x+=8){g.fillStyle='rgba(0,0,0,.10)';g.fillRect(x,0,2,h)}for(let i=0;i<600;i++){g.fillStyle=`rgba(255,255,255,${rnd()*.08})`;g.fillRect(rnd()*w,rnd()*h,3,1)}});t.colorSpace=THREE.SRGBColorSpace;return t};
const WG=weave('#b8e02c','#a6cc22'),WO=weave('#d9731e','#c2631a');
M.web=std({map:WG,bumpMap:WG,bumpScale:.8,roughness:.82,side:THREE.DoubleSide});M.webO=std({map:WO,bumpMap:WO,bumpScale:.8,roughness:.85,side:THREE.DoubleSide});
M.blk=std({color:'#121314',roughness:.62,metalness:0,envMapIntensity:.55,bumpMap:wear,bumpScale:.15});
M.coat=std({color:'#141516',roughness:.35,metalness:.3});M.chrome=steel('#d9dde0',.22);M.zinc=steel('#a9b0b6',.38);
M.tab=std({color:'#b5dd2a',roughness:.55});M.card=std({color:'#b98a52',roughness:.9,bumpMap:wear,bumpScale:.5});M.tape=std({color:'#c9a46a',roughness:.35,metalness:0});
M.liner=std({color:'#202224',roughness:.92,bumpMap:wear,bumpScale:2});M.paintR=new THREE.MeshPhysicalMaterial({color:'#6b1216',roughness:.35,clearcoat:.8,clearcoatRoughness:.15,metalness:.4});
// ---------- ribbon (webbing) with a fixed vertex budget, rebuilt per frame
function Ribbon(mat,N=160,w=1,th=.06){const g=new THREE.BufferGeometry(),P=new Float32Array(N*4*3),U=new Float32Array(N*4*2),I=[];for(let i=0;i<N-1;i++){const a=i*4;for(const[q,w2]of[[0,1],[2,3],[0,2],[1,3]]){const A=a+q,B=a+w2,C=a+4+q,Dd=a+4+w2;I.push(A,C,B,B,C,Dd)}}g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(I);const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;S.add(m);
 m.set=(pts,wref,uoff=0)=>{const n=pts.length,L=[0];for(let i=1;i<n;i++)L.push(L[i-1]+pts[i].distanceTo(pts[i-1]));const tot=L[n-1];for(let i=0;i<N;i++){const s=tot*i/(N-1);let k=1;while(k<n-1&&L[k]<s)k++;const u=(s-L[k-1])/Math.max(1e-6,L[k]-L[k-1]),p=pts[k-1].clone().lerp(pts[k],cl(u)),T=pts[k].clone().sub(pts[k-1]).normalize(),wr=(typeof wref=='function'?wref(i/(N-1),p):wref).clone();const Wd=wr.sub(T.clone().multiplyScalar(T.dot(wr))).normalize(),Nn=T.clone().cross(Wd).normalize();
  for(const[q,a,b]of[[0,-1,-1],[1,1,-1],[2,-1,1],[3,1,1]]){const v=p.clone().addScaledVector(Wd,a*w/2).addScaledVector(Nn,b*th/2);P.set([v.x,v.y,v.z],(i*4+q)*3);U.set([(a+1)/2,(s+uoff)/1.0],(i*4+q)*2)}}g.attributes.position.needsUpdate=true;g.attributes.uv.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()};return m}
// polyline with rounded corners
function path(ctrl,rad=.6,seg=6){const out=[ctrl[0]];for(let i=1;i<ctrl.length-1;i++){const a=ctrl[i-1],b=ctrl[i],c=ctrl[i+1],d1=b.clone().sub(a),d2=c.clone().sub(b),r1=Math.min(rad,d1.length()/2),r2=Math.min(rad,d2.length()/2),p=b.clone().addScaledVector(d1.normalize(),-r1),q=b.clone().addScaledVector(d2.normalize(),r2);for(let k=0;k<=seg;k++){const u=k/seg,x=p.clone().lerp(b,u),y=b.clone().lerp(q,u);out.push(x.lerp(y,u))}}out.push(ctrl[ctrl.length-1]);return out}
// ---------- S-hook, black coated, with keeper
function shook(){const G=new THREE.Group();const P=[];
 // lower open hook: shank on the right, arc under, tip up on the left (seller p3)
 for(let k=0;k<=8;k++)P.push(V(.7,1.45-k/8*.75,0));for(let k=1;k<=44;k++){const a=-k/44*PI*1.18;P.push(V(.7*Math.cos(a),.7+.7*Math.sin(a),0))}
 const c1=new THREE.CatmullRomCurve3(P);add(G,new THREE.TubeGeometry(c1,90,.11,12),M.coat);
 // top eye the webbing runs through, curving the other way
 const E=[];for(let k=0;k<=40;k++){const a=-PI*.5+k/40*PI*1.85;E.push(V(.7-.42+.42*Math.cos(a+PI),1.45+.42+.42*Math.sin(a+PI)*-1,0))}
 add(G,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(E),60,.1,12),M.coat);
 // spring keeper from the shank toward the tip, small gap at the tip
 const tip=P[P.length-1],kp=V(.7,1.25,0),d=tip.clone().sub(kp),L=d.length()-.16;const k=add(G,new THREE.BoxGeometry(L,.07,.16),M.coat,0,0,0);k.position.copy(kp.clone().addScaledVector(d.normalize(),L/2));k.rotation.z=Math.atan2(d.y,d.x);
 G.scale.setScalar(1.3);return G}
function hookOn(h,a){h.position.copy(a).add(V(0,.55,0));h.rotation.set(0,PI/2,0)}
// D-ring anchor on the bed floor
function dring(){const G=new THREE.Group();const t=add(G,new THREE.TorusGeometry(.8,.13,12,40,PI),M.zinc,0,0,0);box(G,M.zinc,-1.2,1.2,-.1,.12,-.5,.5);return G}
// ---------- the product: retractable housing. local x = along strap (toward the hook end), y = away from the load, z = strap width
const TEETH=20;function gear(){const s=new THREE.Shape();for(let i=0;i<TEETH;i++){const a=i/TEETH*PI*2,d=PI*2/TEETH;const p=(R,x)=>[R*Math.cos(a+x*d),R*Math.sin(a+x*d)];i?s.lineTo(...p(.86,0)):s.moveTo(...p(.86,0));s.lineTo(...p(1.0,.35));s.lineTo(...p(1.0,.55));s.lineTo(...p(.86,.9))}s.closePath();const e=new THREE.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false});e.translate(0,0,-.03);return e}
function housing(){const G=new THREE.Group(),SP=new THREE.Group();G.add(SP);
 for(const z of[-.82,.82]){const c=add(G,new THREE.CylinderGeometry(1.0,1.0,.52,48),M.blk,0,0,z);c.rotation.x=PI/2;const rim=add(G,new THREE.TorusGeometry(.93,.05,8,48),M.blk,0,0,z+Math.sign(z)*.26)}
 for(const z of[-.55,.55])add(SP,gear(),M.chrome,0,0,z);
 const roll=add(SP,new THREE.CylinderGeometry(.78,.78,1.0,48,1,true),M.web,0,0,0);roll.rotation.x=PI/2;const core=add(SP,new THREE.CylinderGeometry(.77,.77,1.0,24),std({color:'#8fb51f',roughness:.9}),0,0,0);core.rotation.x=PI/2;
 // base under the spool, sticks out toward the hook end, with a screw
 box(G,M.blk,-.9,1.9,-1.05,-.45,-1.08,1.08);box(G,M.blk,1.1,1.9,-.45,.0,-.95,.95);{const s=add(G,new THREE.CylinderGeometry(.11,.11,.05,20),M.zinc,1.6,-.75,1.1);s.rotation.x=PI/2}
 // lever: U-frame with a window and the green release tab; pivots near the top of the spool
 const LV=new THREE.Group();LV.position.set(-.35,.85,0);G.add(LV);const sh=new THREE.Shape();sh.moveTo(0,-.95);sh.lineTo(-2.2,-.85);sh.quadraticCurveTo(-2.55,-.85,-2.55,-.5);sh.lineTo(-2.55,.5);sh.quadraticCurveTo(-2.55,.85,-2.2,.85);sh.lineTo(0,.95);sh.closePath();const hole=new THREE.Path();hole.moveTo(-.55,-.42);hole.lineTo(-1.95,-.42);hole.lineTo(-1.95,.42);hole.lineTo(-.55,.42);hole.closePath();sh.holes.push(hole);
 const le=new THREE.ExtrudeGeometry(sh,{depth:.34,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:3});le.rotateX(PI/2);le.translate(0,.34,0);add(LV,toCreasedNormals(le,.5),M.blk);const TB=new THREE.Group();LV.add(TB);TB.position.set(-1.25,.24,0);{const ts=new THREE.Shape();ts.moveTo(.3,0);ts.lineTo(-.3,0);ts.lineTo(-.3,.14);ts.quadraticCurveTo(0,.26,.3,.2);ts.closePath();const tg=new THREE.ExtrudeGeometry(ts,{depth:.3,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:2});tg.translate(0,0,-.15);add(TB,tg,M.tab)}
 {const b=add(LV,new THREE.BoxGeometry(.16,.12,1.7),M.chrome,-.35,.05,0)}
 G.userData={SP,LV,TB,roll};return G}
// ---------- generic steel ratchet for the problem shots (not the product)
function oldRatchet(){const G=new THREE.Group(),HD=new THREE.Group();for(const z of[-.75,.75])box(G,M.zinc,-1.6,1.4,-.35,.55,z-.05,z+.05);const sp=add(G,new THREE.CylinderGeometry(.32,.32,1.5,20),M.zinc,0,.1,0);sp.rotation.x=PI/2;for(const z of[-.62,.62]){const gg=add(G,gear(),M.zinc,0,.1,z);gg.scale.setScalar(.75)}
 HD.position.set(0,.1,0);G.add(HD);for(const z of[-.6,.6])box(HD,M.zinc,-3.2,0,-.12,.12,z-.05,z+.05);const gr=add(HD,new THREE.CylinderGeometry(.24,.24,1.3,16),std({color:'#1a1a1a',roughness:.7}),-3.0,0,0);gr.rotation.x=PI/2;G.userData={HD};return G}
// ---------- world: pickup bed, a box, anchors
const WLD=new THREE.Group();S.add(WLD);
box(WLD,M.liner,-40,40,-1,0,-24,24);for(let i=-9;i<=9;i++)box(WLD,M.liner,-40,40,0,.35,i*2.4-.4,i*2.4+.4);
box(WLD,M.paintR,-40,40,0,19,-27,-24);box(WLD,M.paintR,-40,40,19,21,-28,-23);box(WLD,M.paintR,-43,-40,0,26,-27,24);
const BX=new THREE.Group();WLD.add(BX);box(BX,M.card,-10,10,.35,16,-8,8);box(BX,M.tape,-10.02,10.02,15.6,16.02,-1.2,1.2).castShadow=false;
const AN=[V(-14.5,.35,4),V(14.5,.35,4)];for(const a of AN){const d=dring();d.position.copy(a);WLD.add(d)}
// product + straps
const HS=housing();S.add(HS);const HA=shook(),HB=shook();S.add(HA,HB);const LONG=Ribbon(M.web,220),SHORT=Ribbon(M.web,40);
const OR=oldRatchet();S.add(OR);const OL=Ribbon(M.webO,200),OT=Ribbon(M.webO,260),OS=Ribbon(M.webO,40);const OH1=shook(),OH2=shook();S.add(OH1,OH2);const KN=new THREE.Mesh(new THREE.TorusKnotGeometry(.42,.2,90,12,2,3),M.webO);KN.castShadow=true;KN.scale.set(1.7,1.7,.6);const KL=new THREE.PointLight('#ffe9c8',0,14,1.5);S.add(KL);S.add(KN);
// hero stand for the product arrival
const HERO=new THREE.Group();S.add(HERO);box(HERO,std({color:'#3a2c20',roughness:.6,bumpMap:wear,bumpScale:.6}),-30,30,-6,-5,-30,30);HERO.children[0].visible=false;
// ---------- strap geometry over the box
const Z=4;const cA=V(-10.2,16.2,Z),cB=V(10.2,16.2,Z);
function hookAt(h,p,dir){h.position.copy(p);h.rotation.set(0,0,Math.atan2(dir.y,dir.x)-PI/2)}
// place the housing on the right diagonal (cB -> anchor B) at fraction f, slack s (0..1) bows the top span, pay = extra inches out
function rigProduct(t,f,slack,lev,spin,show=true){const B=AN[1].clone().add(V(0,2.9,0)),d=B.clone().sub(cB),dn=d.clone().normalize(),P=cB.clone().addScaledVector(d,f);const nrm=V(-dn.y,dn.x,0);/* away from box */const hp=P.clone().addScaledVector(nrm,1.05);
 HS.visible=show;HS.position.copy(hp);HS.updateMatrixWorld();const LVn=HS.userData.LV.localToWorld(V(0,1,0)).sub(HS.userData.LV.localToWorld(V(0,0,0))).normalize(),LVt=HS.userData.LV.localToWorld(V(-2.5,.3,0));window.PROBE={lvn:LVn.toArray().map(x=>+x.toFixed(2)),lvt:LVt.toArray().map(x=>+x.toFixed(2)),hp:hp.toArray().map(x=>+x.toFixed(2)),nrm:nrm.toArray().map(x=>+x.toFixed(2))};HS.rotation.set(0,0,Math.atan2(dn.y,dn.x));HS.userData.LV.rotation.z=lev;HS.userData.SP.rotation.z=-spin;
 const loc=v=>HS.localToWorld(v.clone());HS.updateMatrixWorld();const entry=loc(V(-.8,.05,0)),exit=loc(V(1.9,-.75,0));
 const A=AN[0].clone().add(V(0,2.9,0));const top=[];const n=18;for(let i=0;i<=n;i++){const u=i/n,x=lp(cA.x,cB.x,u);top.push(V(x,16.2+slack*(7*Math.sin(PI*u)+1.6*Math.sin(3*PI*u+t*2.3)*Math.sin(PI*u)),Z+slack*2.5*Math.sin(2*PI*u)))}
 const sA=A.clone().lerp(cA,.0),pts=path([A,...[cA.clone().add(V(0,slack*2,0))],...top.slice(1,-1),cB.clone().add(V(0,slack*1.5,0)),entry],.8,5);LONG.set(pts,V(0,0,1),-spin*.9);
 SHORT.set([exit,B],V(0,0,1));hookAt(HA,A,A.clone().sub(cA).multiplyScalar(-1));hookOn(HA,AN[0]);hookOn(HB,AN[1]);LONG.visible=SHORT.visible=HA.visible=HB.visible=show}
// the old strap: ratchet on the right diagonal, long loose tail blowing in the wind
function rigOld(t,tight,crank,wind){const B=AN[1].clone().add(V(0,2.9,0)),d=B.clone().sub(cB),dn=d.clone().normalize(),P=cB.clone().addScaledVector(d,.45),nrm=V(-dn.y,dn.x,0),hp=P.clone().addScaledVector(nrm,.5);
 OR.visible=true;OR.position.copy(hp);OR.rotation.set(0,0,Math.atan2(dn.y,dn.x)+PI);OR.userData.HD.rotation.z=crank;OR.updateMatrixWorld();const sp=OR.localToWorld(V(0,.1,0)),ex=OR.localToWorld(V(-1.6,.1,0));
 const A=AN[0].clone().add(V(0,2.9,0)),sl=1-tight;const top=[];for(let i=0;i<=14;i++){const u=i/14;top.push(V(lp(cA.x,cB.x,u),16.2+sl*3*Math.sin(PI*u),Z))}OL.set(path([A,cA,...top.slice(1,-1),cB,sp],.8,5),V(0,0,1),t*0);
 OS.set([OR.localToWorld(V(1.4,.1,0)),B],V(0,0,1));hookOn(OH1,AN[0]);hookOn(OH2,AN[1]);
 // tail: leaves the spool, hangs and whips toward +x (wind) , waves travel down it
 const tl=[];const L=12,n=60;let p=sp.clone();tl.push(p.clone());for(let i=1;i<=n;i++){const s=i/n,a=-PI/2+wind*(.45+1.1*s)+wind*.7*Math.sin(s*6-t*12)*s+.12*Math.sin(s*5-t*5);const zz=wind*1.5*Math.sin(s*6-t*10)*s;p=p.clone().add(V(Math.cos(a)*L/n,Math.sin(a)*L/n,0));p.z=4+zz*2.6;if(p.y<.6)p.y=.6;tl.push(p.clone())}if(false){const d=tl[n].clone().sub(tl[n-3]).normalize(),q=V(-d.y,d.x,0),KS=.62;const tf=a=>{const x=Math.sin(a)+2*Math.sin(2*a),y=Math.cos(a)-2*Math.cos(2*a),z=-Math.sin(3*a);return[x,y,z]};const a0=-PI*.5,[x0,y0]=tf(a0);const c=p.clone();for(let k=1;k<=90;k++){const a=a0+k/90*PI*2*.92,[x,y,z]=tf(a);tl.push(c.clone().addScaledVector(q,(x-x0)*KS).addScaledVector(d,-(y-y0)*KS*.9+1.2*KS*k/90).add(V(0,0,z*KS*.9)))}const e=tl[tl.length-1],e2=tl[tl.length-3],dd=e.clone().sub(e2).normalize();for(let k=1;k<=10;k++)tl.push(e.clone().addScaledVector(dd.lerp(d,.5).normalize(),.3*k))}KN.position.copy(tl[n]);KN.visible=false;KL.position.copy(tl[n]).add(V(3,4,6));KL.intensity=0;KN.rotation.set(0,0,t*.0);window.PROBE={kn:p.toArray().map(x=>+x.toFixed(1)),sp:sp.toArray().map(x=>+x.toFixed(1))};
 OT.set(tl,(u,p)=>V(0,Math.sin(u*9-t*10)*wind*.9,1));[OL,OS,OT,OH1,OH2].forEach(o=>o.visible=true);return tl}
function hideOld(){KN.visible=false;[OR,OL,OS,OT,OH1,OH2].forEach(o=>o.visible=false)}
// ---------- overlay
r.setSize(720,1280);r.setPixelRatio(1);
const cvs=document.createElement('canvas');cvs.width=W;cvs.height=H;const g=cvs.getContext('2d');document.body.appendChild(cvs);
const YE='#ffc61a',RE='#b3161b',GR='#1f8f48';const FN="'Montserrat','Liberation Sans',sans-serif";
const scr=p=>{const v=p.clone?p.clone():V3(p);v.project(cam);return[(v.x+1)*W/2,(1-v.y)*H/2]};
const txt=(s,x,y,z,c='#fff',al='center',wt=800,st=.12)=>{g.font=`${wt} ${z}px ${FN}`;g.textAlign=al;g.textBaseline='alphabetic';if(st){g.lineJoin='round';g.lineWidth=z*st;g.strokeStyle='rgba(8,8,10,.9)';g.strokeText(s,x,y)}g.fillStyle=c;g.fillText(s,x,y)};
function rtag(t,a,b,s,x,y,z=70,col=RE,rot=-.02){if(t<a||t>b)return;const u=out((t-a)/.14);g.save();g.translate(x,y);g.rotate(rot);g.scale(.75+.25*u,.75+.25*u);g.globalAlpha=Math.min(u*1.6,1,cl((b-t)/.07));const L=s.split('|');g.font=`900 ${z}px ${FN}`;const w=Math.max(...L.map(q=>g.measureText(q).width))+z*.8,h=L.length*z*1.08+z*.5;g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=18;g.shadowOffsetY=8;g.fillStyle=col;g.beginPath();const n=14;for(let i=0;i<=n;i++)g.lineTo(-w/2+w*i/n,-h/2+((i*37)%5-2)*1.4);for(let i=0;i<=n;i++)g.lineTo(w/2-w*i/n,h/2+((i*53)%5-2)*1.4);g.closePath();g.fill();g.shadowBlur=0;g.shadowOffsetY=0;L.forEach((q,i)=>txt(q,0,-h/2+z*.25+z*1.08*(i+.83),z,col===YE?'#15130d':'#fff','center',900,0));g.restore();g.globalAlpha=1}
function arr(t,a,b,p,q,w=30,c='#e3262c'){if(t<a||t>b)return;const[x,y]=scr(p),[x2,y2]=scr(q),n=Math.hypot(x2-x,y2-y)||1,vx=(x2-x)/n,vy=(y2-y)/n,u=out((t-a)/.25),L=n*u+8*Math.sin(t*9),hx=w*1.55;g.globalAlpha=cl((b-t)/.07);g.beginPath();const P=[[0,w/2],[L-hx,w/2],[L-hx,w*1.15],[L,0],[L-hx,-w*1.15],[L-hx,-w/2],[0,-w/2]];P.forEach(([d,o],i)=>{const X=x+vx*Math.max(0,d)-vy*o,Y=y+vy*Math.max(0,d)+vx*o;i?g.lineTo(X,Y):g.moveTo(X,Y)});g.closePath();g.lineJoin='round';g.lineWidth=10;g.strokeStyle='#14100f';g.stroke();g.fillStyle=c;g.fill();g.globalAlpha=1}
function ringMark(t,a,b,p,R,c=YE){if(t<a||t>b)return;const[x,y]=scr(p),u=out((t-a)/.25);g.globalAlpha=cl((b-t)/.07);g.lineWidth=14;g.strokeStyle='#14100f';g.beginPath();g.arc(x,y,R*(1.6-.6*u)+5*Math.sin(t*9),0,7);g.stroke();g.lineWidth=8;g.strokeStyle=c;g.stroke();g.globalAlpha=1}
function spinArrow(t,a,b,c,R,col){if(t<a||t>b)return;const[cx,cy]=scr(c),u=out((t-a)/.4),P=[];for(let i=0;i<=24;i++){const q=-.6+(i/24)*4.2*u+t*3;P.push([cx+R*Math.cos(q),cy+R*Math.sin(q)])}g.globalAlpha=cl((b-t)/.1);for(const[w,k]of[[30,'#14100f'],[16,col]]){g.strokeStyle=k;g.lineWidth=w;g.lineCap='round';g.beginPath();P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()}const e=P[24],d=P[22],n=Math.atan2(e[1]-d[1],e[0]-d[0]);g.save();g.translate(...e);g.rotate(n);g.beginPath();g.moveTo(46,0);g.lineTo(-8,-36);g.lineTo(-8,36);g.closePath();g.fillStyle=col;g.lineWidth=8;g.strokeStyle='#14100f';g.stroke();g.fill();g.restore();g.globalAlpha=1}
const photo=new Image();photo.src='st/card.jpg';let CAP=[];
// ---------- timeline
const keyf=(t,K)=>{if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<K[i][0])return lp(K[i-1][1],K[i][1],ss((t-K[i-1][0])/(K[i][0]-K[i-1][0])));return K[K.length-1][1]};
const sc=t=>t<7.4?'old':t<10.8?'hero':t<13.0?'pull':t<19.4?'tight':t<21.6?'wide':'card';
const PAY=[[10.8,0],[11.9,1],[13.0,1],[13.3,1],[16.2,0]]; // slack amount
function state(t){const k=sc(t),st={k};WLD.visible=k!='hero';HERO.visible=k=='hero';
 if(k=='old'){HS.visible=false;LONG.visible=SHORT.visible=HA.visible=HB.visible=false;const crank=t<3.0?0:t<5.0?-(.55+.5*Math.sin((t-3.0)*PI*2.0)):-.12;const tight=t<3.0?.75:lp(.75,1,ramp(t,3.0,4.8));const wind=t<2.9?1.5:lp(.7,1,.5+.5*Math.sin(t*1.7));st.tail=rigOld(t,tight,crank,wind)}else hideOld();
 if(k=='hero'){const spin=t*0.9;HS.visible=true;LONG.visible=true;SHORT.visible=true;HA.visible=HB.visible=true;const a=out((t-7.4)/.8);HS.rotation.set(lp(.9,0,a),.12*Math.sin(t*.8),lp(-.6,0,a));HS.position.set(0,lp(3,0,a)-3.9,0);HS.userData.LV.rotation.z=0;HS.userData.SP.rotation.z=-Math.max(0,t-7.7)*4;HS.updateMatrixWorld();
  // webbing: long end runs off to the left, short end to the right with the hook; wind-in from 9.0 s
  const e=HS.localToWorld(V(-.8,.05,0)),x=HS.localToWorld(V(1.9,-.75,0));const dir=HS.localToWorld(V(-1,0,0)).sub(HS.localToWorld(V(0,0,0))).normalize();const pts=[];const pull=Math.max(0,t-7.7)*3.2;const Lw=lp(14,2.4,ramp(t,9.0,10.7));for(let i=0;i<=30;i++){const s=i/30*Lw;const p=e.clone().addScaledVector(dir,s);p.y+=-.03*s*s*.2+.4*Math.sin(s*.6-t*2)*(s/14)*(Lw/14);pts.push(p)}LONG.set(pts.reverse(),HS.localToWorld(V(0,0,1)).sub(HS.localToWorld(V(0,0,0))),pull);const x2=HS.localToWorld(V(5.5,-.9,0));SHORT.set([x,x2],HS.localToWorld(V(0,0,1)).sub(HS.localToWorld(V(0,0,0))));HB.position.copy(x2);HB.rotation.set(0,HS.rotation.y,-PI/2);HA.visible=true;HA.position.copy(pts[0]);HA.rotation.set(0,HS.rotation.y,PI/2);st.hp=HS.localToWorld(V(0,0,0))}
 if(k=='pull'){ // webbing pays out while hook A travels to the left anchor
  const u=ramp(t,10.9,12.4);rigProduct(t,.45,1,0,-(u*26));const A=AN[0].clone().add(V(0,.55,0));st.u=u;const from=V(6,15,6),p=from.lerp(A,u);HA.position.copy(p);HA.rotation.set(0,PI/2,(1-u)*1.2);
  // during the pull the long span goes from short to full: rebuild it from the hook to the housing
  HS.updateMatrixWorld();const entry=HS.localToWorld(V(-.8,.05,0));const mid=V(lp(8,0,u),lp(18,19.5,u),lp(4,1,u));const pts=path([p.clone().add(V(0,2.4,-.36)),mid,entry],2,8);LONG.set(pts,V(0,0,1),u*26)}
 if(k=='tight'){const slack=keyf(t,[[13.0,2.2],[14.25,2.0],[15.3,.15],[16.0,0]]);const pumps=t<13.2?0:t<16.0?(.5-.5*Math.cos((t-13.2)*PI*2*1.25)):0;let lev=-pumps*.75;HS.userData.TB.scale.setScalar(1+.35*Math.max(0,Math.sin(Math.max(0,t-16.6)*PI/.5))*(t<17.1?1:0));HS.userData.TB.position.y=.24-.08*(ramp(t,16.65,16.8)-ramp(t,16.95,17.1));if(t>17.45)lev=-lp(0,1.35,ramp(t,17.5,18.05));if(t>18.1)lev=-1.35-.03*Math.exp(-(t-18.1)*9)*Math.sin((t-18.1)*40);const spin=26+(1-slack)*34;rigProduct(t,.45,slack,lev,spin);st.slack=slack;st.lev=lev}
 if(k=='wide'||k=='card'){rigProduct(t,.45,0,-1.35,60)}
 return st}
// ---------- cameras (pos, look, fov)
const f=(p,l,fv,up=[0,1,0])=>({p,l,f:fv,up});
const CAMS=[[-1,2.9,f([26,17.5,19],[15.5,9.9,4],40),f([24.5,16.7,17.5],[15.8,9.7,4],40)],[2.9,5.05,f([21,13.5,11],[12.4,9.6,4],30),f([20,12.5,10],[12.5,9.3,4],30)],[5.05,7.4,f([34,11,30],[17,4,4],38),f([37,9,26],[19,3.5,4],38)],
 [7.4,8.7,f([4.2,5.2,7.5],[.2,-3.9,0],30,[-1,0,0]),f([3.2,5.6,6.6],[.3,-3.9,0],30,[-1,0,0])],[8.7,10.8,f([-1.6,15.5,4.2],[-2.4,-3.9,0],34,[-1,0,0]),f([-1.0,13.5,3.8],[-1.3,-3.9,0],34,[-1,0,0])],[10.8,11.8,f([21,8,13],[13,11.5,4],32),f([20.5,8.5,12.3],[13,11.5,4],32)],[11.8,13.0,f([-6,9,15],[-13.5,3.4,4],34),f([-7.5,8,13.5],[-14,2.9,4],34)],
 [13.0,14.3,f([26,16.5,11],[13.0,11,4],32),f([25,15.8,10],[13.0,11,4],32)],[14.3,15.3,f([44,30,46],[5,17,4],38),f([42,31,45],[5,17,4],38)],[15.3,16.2,f([21.5,12.6,5.4],[13.1,10.4,4],28),f([21.2,13.3,4.6],[13.1,10.4,4],28)],[16.2,17.35,f([25,17.5,17],[14.6,12.2,4],32),f([24.4,17.2,16.3],[14.6,12.2,4],32)],[17.35,19.4,f([8.2,22.5,12],[14.4,11.4,4],32),f([9.4,22.2,13.5],[14.4,11.4,4],32)],
 [19.4,20.6,f([2,34,36],[9,9,4],36),f([6,33,38],[9,9,4],36)],[20.6,21.6,f([38,28,36],[7,8,4],44),f([30,30,42],[6,8,4],44)],[21.6,DUR+2,f([27,18,21],[12.5,14.2,4],38),f([21,19,15],[12.8,14.4,4],36)]];
function pose(t){const k=CAMS.find(q=>t>=q[0]&&t<q[1]),u0=cl((t-k[0])/(k[1]-k[0])),u=lp(u0,ss(u0),.5),m=(a,b)=>a.map((v,i)=>lp(v,b[i],u));const p=V(...m(k[2].p,k[3].p)),l=V(...m(k[2].l,k[3].l));p.x+=.03*Math.sin(t*.9);p.y+=.03*Math.sin(t*1.3+1);cam.position.copy(p);cam.up.set(...k[2].up);cam.lookAt(l);cam.fov=lp(k[2].f,k[3].f,u);cam.updateProjectionMatrix();key.target.position.copy(l);key.position.copy(l).add(V(KO.x*1.6,KO.y*1.7,KO.z*1.5))}
// ---------- overlay per time
const PCT='46% OFF';
function over(t,st){const Y=540;if(st.k=='old'){g.save();g.lineCap='round';for(let i=0;i<34;i++){const sp=900+i*37%400,x=((i*211+t*sp)%(W+300))-150,y=(i*397)%H,l=40+i*13%90;g.strokeStyle=`rgba(225,215,195,${.18+(i%5)*.05})`;g.lineWidth=2+(i%3);g.beginPath();g.moveTo(x,y);g.lineTo(x-l,y+l*.12);g.stroke()}g.restore()}
 if(st.k=='old'){rtag(t,-1,2.85,'WHIPS THE WHOLE DRIVE',W/2,Y,70);rtag(t,3.0,5.0,'ONLY PULLS TIGHT',W/2,Y,78);rtag(t,5.1,7.35,'THE EXTRA JUST HANGS',W/2,Y,72);if(st.tail&&t>5.15)arr(t,5.15,7.35,st.tail[22],st.tail[52])}
 if(st.k=='hero'){rtag(t,8.35,10.75,PCT,W/2,Y-40,96,GR,-.04);if(t>9.2)spinArrow(t,9.2,10.75,st.hp,230,'#1fa152')}
 if(st.k=='pull'){rtag(t,10.9,11.75,'PULL IT OUT',W/2,Y,84,YE);rtag(t,11.8,12.95,'HOOK BOTH ENDS',W/2,Y,80,YE)}
 if(st.k=='tight'){rtag(t,13.1,14.25,'PRESS THE HANDLE',W/2,Y,76,YE);if(t>15.35&&t<16.15)spinArrow(t,15.35,16.15,HS.localToWorld(V(0,0,0)),170,'#1fa152');rtag(t,14.3,16.2,'KEEP A HAND ON THE STRAP',W/2,Y,60,YE,0);rtag(t,16.3,17.35,'PRESS THE TAB',W/2,Y,84,YE);rtag(t,17.4,19.35,'LIFT TO LOCK',W/2,Y,84,GR);if(t>16.5&&t<17.3)ringMark(t,16.5,17.3,HS.userData.TB.localToWorld(V(-.5,.3,0)),85)}
 if(st.k=='wide'){rtag(t,19.45,20.55,'NO LOOSE TAIL',W/2,Y,88,GR);rtag(t,20.6,21.55,'NOTHING TO TIE',W/2,Y,84,YE)}
 const a=21.6;if(t>=a){const z=1+.16*ss((t-a)/3.6);g.save();g.fillStyle='rgba(8,9,12,.28)';g.fillRect(0,0,W,H);g.translate(W/2,1010);g.scale(z*.62,z*.62);g.rotate(.012*Math.sin((t-a)*2.2));g.beginPath();g.roundRect(-440,-410,880,820,44);g.fillStyle='#fff';g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=40;g.fill();g.shadowBlur=0;g.clip();const w=820,h=w*photo.height/photo.width;g.drawImage(photo,-w/2,-h/2,w,h);g.restore();rtag(t,a+.03,99,'RETRACTABLE RATCHET STRAP',W/2,440,60,YE);rtag(t,a+.2,99,PCT,W/2,1330,90,GR,-.04);rtag(t,22.9,99,'TAP THE LINK BELOW',W/2-20,1560+8*Math.sin(t*7),72)}
 txt('#ad  ·  AI-generated video',W/2,318,38,'#fff','center',700,.16);
 let c=null;for(const x of CAP)if(t>=x[0]-.02&&t<x[1])c=x;if(c&&t<a)txt(c[2],W/2,1500,78,'#fff','center',900,.2)}
export function seek(t){const st=state(t);r.toneMappingExposure=st.k=='hero'?.98:.95;S.environmentIntensity=.6;pose(t);draw();g.clearRect(0,0,W,H);g.imageSmoothingQuality='high';g.drawImage(r.domElement,0,0,W,H);const v=g.createRadialGradient(W/2,H*.48,H*.32,W/2,H*.5,H*.74);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.4)');g.fillStyle=v;g.fillRect(0,0,W,H);over(t,st)}
window.isBlur=t=>!!(Math.round(t*30)%2);window.OPENER={seek,setCaps:c=>CAP=c,jpg:()=>cvs.toDataURL('image/jpeg',.94),ready:false};
const ff=new FontFace('Montserrat','url(mont.ttf)',{weight:'100 900'});ff.load().then(x=>{document.fonts.add(x);return Promise.all([700,800,900].map(w=>document.fonts.load(w+' 40px Montserrat')))}).then(()=>photo.decode()).then(()=>new Promise(k=>{const q=()=>NL?setTimeout(q,50):k();q()})).then(()=>{draw();OPENER.ready=true});
