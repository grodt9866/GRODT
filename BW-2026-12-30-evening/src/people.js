// THE BENCHWARMER CAST (Kai, Dec 29, 2026: picked style 1, "Go with the first one"). Smooth cartoon people, two-dot faces, always in a jersey.
//   const dad = person(scene, {a:'#125740', b:'#ffffff', city:'NEW YORK', num:'12', age:'dad'});
//   dad.act(t, {pose:'cheer', from:'pray', u:0.4, x:-1, z:0, ry:0, jump:0.3, look:0.2, mouth:'joy', sob:0})
import * as T from 'three';
const V=(x,y,z)=>new T.Vector3(x,y,z), mix=(a,b,u)=>a+(b-a)*u, cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const ease=(t,a,b)=>{const u=cl((t-a)/(b-a));return u*u*(3-2*u)}, pop=(t,a,b)=>{const u=cl((t-a)/(b-a));return 1+2.7*Math.pow(u-1,3)+1.7*Math.pow(u-1,2)};
export const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
export const txt=(g,s,x,y,z,f,st,lw,max)=>{g.font=z+'px Anton';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';if(st){g.lineWidth=lw;g.strokeStyle=st;g.strokeText(s,x,y,max)}g.fillStyle=f;g.fillText(s,x,y,max)};
const INK='#1a0f0a';   // a dark beard hides the mouth: only use light beards
// size per age: overall scale, head size, belly, hair and beard defaults
export const AGES={baby:{k:.42,hd:1.45,belly:1.05,hair:'#3b2417'},kid:{k:.62,hd:1.28,belly:.86,hair:'#3b2417'},teen:{k:.86,hd:1.06,belly:.78,hair:'#3b2417'},adult:{k:1,hd:1,belly:1,hair:'#3b2417'},dad:{k:1.02,hd:1,belly:1.16,hair:'#4a3226'},old:{k:.97,hd:1.02,belly:1.12,hair:'#c9c6c0',beard:'#d8d5cf'},player:{k:1.10,hd:.98,belly:.92,wide:1.22,hair:'#1d1410'}};
// hands: where they go. s = side (-1/1), m = body measures. up = elbow lift, lean = body, tilt = head nod, crouch, mouth
export const POSES={
 stand:   {h:(s,m)=>V(s*(m.sw+.16),m.hip-.02,.06),up:0,mouth:'flat'},
 pray:    {h:(s,m)=>V(s*.10,m.tY-.06,m.bz+.26),up:0,mouth:'flat',tilt:.05},
 cheer:   {h:(s,m)=>V(s*(m.sw+.32),m.hc+m.hr*.75,.10),up:1,mouth:'joy',tilt:-.20,lean:-.05},
 freeze:  {h:(s,m)=>V(s*(m.sw+.34),m.tY+.16,.24),up:.5,mouth:'oh',tilt:-.08},
 headhold:{h:(s,m)=>V(s*m.hr*.93,m.hc+m.hr*.42,m.hr*.55),up:.4,mouth:'sad',tilt:.26,lean:.12,crouch:.35},
 slump:   {h:(s,m)=>V(s*(m.sw+.04),m.hip-.16,.20),up:-.2,mouth:'sad',tilt:.40,lean:.20,crouch:.25},
 shrug:   {h:(s,m)=>V(s*(m.sw+.30),m.tY-.10,.30),up:-.2,mouth:'flat',tilt:.02},
 crossed: {h:(s,m)=>V(-s*.13,m.tY-m.ty*(s>0?.42:.50),m.bz+(s>0?.17:.13)),up:-.2,mouth:'flat'},
 point:   {h:(s,m)=>s>0?V(m.sw+.62,m.tY+.02,.30):V(-(m.sw+.16),m.hip,.06),up:.2,mouth:'oh'},
 hold:    {h:(s,m)=>s>0?V(m.sw+.24,m.tY-.10,.32):V(-(m.sw+.16),m.hip,.06),up:-.1,mouth:'flat'},
 carry:   {h:(s,m)=>s>0?V(.20,m.tY-m.ty*.50,m.bz+.16):V(-(m.sw+.30),m.tY-.08,.30),up:0,mouth:'flat',lean:.14},
 throw:   {h:(s,m)=>s>0?V(m.sw+.22,m.hc+m.hr*.5,-.18):V(-(m.sw+.10),m.tY,.52),up:.7,mouth:'flat',lean:-.06},
 facepalm:{h:(s,m)=>s>0?V(m.hr*.12,m.hc+m.hr*.12,m.hr*1.10):V(-(m.sw+.12),m.hip,.08),up:.2,mouth:'sad',tilt:.30,lean:.08},
};
export function person(scene,o={}){
  const A=AGES[o.age||'adult'], a=o.a||'#3a1d0c', b=o.b||'#ff4d0a', c=o.c||'#fff6ea', skin=o.skin||'#c97f4e', pants=o.pants||(o.age==='player'?'#e9e4da':'#33507d'), hat=o.hat||(o.age==='player'?'helmet':'beanie');
  const m={sw:.33*(A.wide||1),ty:.62,hip:.78,belly:.36*A.belly,hr:.40*A.hd}; m.tY=m.hip+m.ty; m.bz=m.belly*.82; m.hc=m.tY+m.hr*1.06*.93+.02; const AL=1.02, AR=.085, HA=.125;
  const root=new T.Group(), body=new T.Group(), HD=new T.Group(); root.add(body); body.add(HD); scene.add(root);
  const mk=(color,map,side)=>new T.MeshStandardMaterial({color:map?'#fff':color,map:map||null,roughness:.55,side:side||T.FrontSide});
  const part=(g,color,par,map,side)=>{const x=new T.Mesh(g,mk(color,map,side)); x.castShadow=x.receiveShadow=true; par.add(x); return x};
  // jersey: city, number, stripes on the hem and sleeves. NEVER a team logo
  const jt=()=>tex(2048,1024,(g,w,h)=>{g.fillStyle=a;g.fillRect(0,0,w,h);[[.05,.055,b],[.105,.03,c],[.135,.055,b]].forEach(([y,q,k])=>{g.fillStyle=k;g.fillRect(0,h*(1-y-q),w,h*q)});for(const x of [w/2,0,w]){if(o.city)txt(g,o.city,x,h*.27,o.city.length>10?62:78,c,null,0,430);txt(g,String(o.num??'1'),x,h*.53,360,c,b.toLowerCase()===c.toLowerCase()?null:b,32)}});
  const st=tex(256,64,(g,w,h)=>{g.fillStyle=a;g.fillRect(0,0,w,h);[[.58,.10,b],[.68,.08,c],[.76,.10,b]].forEach(([x,q,k])=>{g.fillStyle=k;g.fillRect(w*x,0,w*q,h)})});
  const pr=[[0,0],[m.belly*.8,0],[m.belly*.98,.05],[m.belly,.18],[m.belly*.96,.36],[m.sw*.98,.60],[m.sw*.98,.78],[m.sw*.78,.92],[m.sw*.42,1],[0,1.02]].map(([x,y])=>V(x,y*m.ty,0));
  const lg=new T.LatheGeometry(new T.CatmullRomCurve3(pr,false,'catmullrom',.35).getPoints(48).map(p=>new T.Vector2(Math.max(0,p.x),p.y)),64,Math.PI); {const uv=lg.attributes.uv,p=lg.attributes.position;for(let i=0;i<uv.count;i++)uv.setY(i,p.getY(i)/m.ty)} lg.scale(1,1,.82);
  const torso=part(lg,a,body,jt()); torso.position.y=m.hip; document.fonts.load('40px Anton').then(()=>{torso.material.map=jt();torso.material.needsUpdate=true});
  const col=part(new T.TorusGeometry(m.sw*.44,.032,12,40),b,body); col.rotation.x=Math.PI/2-.12; col.position.set(0,m.tY-.012,.015);
  part(new T.CylinderGeometry(.12,.13,.16,24),skin,body).position.y=m.tY+.03; const pel=part(new T.SphereGeometry(m.belly*.93,32,20),pants,body); pel.scale.set(1,.55,.8); pel.position.y=m.hip+.02;
  const tube=(p,q,r,r0,r1,f0=0,f1=1,n=20)=>{const cv=new T.QuadraticBezierCurve3(p,q,r),pt=u=>cv.getPoint(f0+(f1-f0)*u),g=new T.TubeGeometry({getPointAt:pt,getTangentAt:u=>cv.getTangent(f0+(f1-f0)*u),computeFrenetFrames(s,x){return T.Curve.prototype.computeFrenetFrames.call(this,s,x)}},n,1,16,false),P=g.attributes.position,d=V(0,0,0);for(let i=0;i<=n;i++){const O=pt(i/n),R=mix(r0,r1,i/n);for(let j=0;j<=16;j++){const k=i*17+j;d.fromBufferAttribute(P,k).sub(O).multiplyScalar(R).add(O);P.setXYZ(k,d.x,d.y,d.z)}}return g};
  const set=(x,g)=>{x.geometry.dispose();x.geometry=g}, E=()=>new T.BufferGeometry();
  const arms=[-1,1].map(s=>{const hand=new T.Group();body.add(hand);const p=part(new T.SphereGeometry(HA,24,18),skin,hand);p.scale.set(.86,1.12,.62);const th=part(new T.CapsuleGeometry(HA*.3,HA*.55,6,12),skin,hand);th.position.set(-s*HA*.78,-HA*.05,HA*.2);th.rotation.z=s*.75;return{s,hand,skin:part(E(),skin,body),slv:part(E(),a,body,st,T.DoubleSide)}});
  const legs=[-1,1].map(s=>{const shoe=part(new T.SphereGeometry(.144,24,16),o.shoes||'#f4f0e6',root);shoe.scale.set(.95,.72,1.5);return{s,shoe,leg:part(E(),pants,root)}});
  // head: skin ball, two dots, one mouth. Nothing else on the face
  const hr=m.hr,hy=hr*1.06, hg=new T.SphereGeometry(hr,64,48); {const p=hg.attributes.position;for(let i=0;i<p.count;i++){const u=-p.getY(i)/hr,j=1+.07*Math.max(0,u*(1.2-u));p.setXYZ(i,p.getX(i)*j,p.getY(i)*1.06,p.getZ(i)*.96*j)}hg.computeVertexNormals()} part(hg,skin,HD);
  const surf=(x,y,k=1)=>V(x*hr,y*hy,Math.sqrt(Math.max(0,1-x*x-y*y))*hr*.96*k);
  const cap=(r,th,color,map)=>{const g=new T.SphereGeometry(hr*r,48,24,0,Math.PI*2,0,Math.PI*th);g.scale(1,1.12,.96);return part(g,color,HD,map,T.DoubleSide)};
  const beard=o.beard===undefined?A.beard:o.beard; if(beard){const g=new T.SphereGeometry(hr*1.05,48,24,0,Math.PI*2,Math.PI*.60,Math.PI*.40);g.scale(1.05,1.08,1.0);part(g,beard,HD,null,T.DoubleSide)}
  if(hat==='beanie'){cap(1.055,.345,b,tex(64,256,(g,w,h)=>[b,a,b,c,b,a,b].forEach((k,i)=>{g.fillStyle=k;g.fillRect(0,h*i/7,w,h/7+1)})));const R=hr*1.055*Math.sin(Math.PI*.345),bd=part(new T.TorusGeometry(R,hr*.085,14,56),a,HD);bd.rotation.x=Math.PI/2;bd.scale.set(1,.96,1.35);bd.position.y=hr*1.055*Math.cos(Math.PI*.345)*1.12;part(new T.IcosahedronGeometry(hr*.21,4),c,HD).position.y=hr*1.3}
  else if(hat==='none'){const h=cap(1.045,.36,o.hair||A.hair);h.rotation.x=-.16}
  else if(hat==='helmet'){const H=o.helmet||a,g=new T.SphereGeometry(hr*1.17,56,40,Math.PI*.5+.78,Math.PI*2-1.56,0,Math.PI*.74);g.scale(1,1.08,1.04);part(g,H,HD,null,T.DoubleSide);const g2=new T.SphereGeometry(hr*1.171,56,24,0,Math.PI*2,0,Math.PI*.33);g2.scale(1,1.08,1.04);part(g2,H,HD,null,T.DoubleSide);
    const sg=new T.TorusGeometry(hr*1.18,hr*.035,8,60,Math.PI*.95);sg.rotateZ(Math.PI*.215);const sp=part(sg,b,HD);sp.rotation.set(0,-Math.PI/2,0);sp.rotation.z=0;sp.scale.set(1.04,1.08,3.2);sp.rotation.order='YXZ';
    const bar=(y,w)=>{const q=new T.QuadraticBezierCurve3(V(-w*hr,y*hr,hr*.74),V(0,(y-.02)*hr,hr*1.62),V(w*hr,y*hr,hr*.74));part(new T.TubeGeometry(q,30,hr*.032,10),o.mask||'#d9dce2',HD)};bar(-.46,.92);bar(-.76,.80);const post=(p1,p2)=>part(new T.TubeGeometry(new T.LineCurve3(p1,p2),4,hr*.03,8),o.mask||'#d9dce2',HD);post(V(0,-.47*hr,hr*1.17),V(0,-.77*hr,hr*1.17));for(const sx of[-1,1])post(V(sx*.92*hr,-.46*hr,hr*.74),V(sx*.80*hr,-.76*hr,hr*.74)),post(V(sx*.92*hr,-.46*hr,hr*.74),V(sx*.98*hr,-.2*hr,hr*.62))}
  const dots=[-1,1].map(s=>{const x=new T.Mesh(new T.SphereGeometry(hr*.088,28,20),new T.MeshStandardMaterial({color:INK,roughness:.8}));HD.add(x);return{s,x}});
  const mc=document.createElement('canvas');mc.width=mc.height=512;const mT=new T.CanvasTexture(mc);mT.colorSpace=T.SRGBColorSpace;const mg=new T.SphereGeometry(hr*(beard?1.075:1.012),40,30,Math.PI/2-.8,1.6,Math.PI/2-.24,1.25);mg.scale(beard?1.04:1.02,1.06,beard?1.01:.99);const mo=new T.Mesh(mg,new T.MeshStandardMaterial({map:mT,transparent:true,roughness:.7,polygonOffset:true,polygonOffsetFactor:-4}));mo.renderOrder=3;HD.add(mo);
  let last='';const mouth=(k,w=0)=>{const id=k+w.toFixed(2);if(id===last)return;last=id;const g=mc.getContext('2d'),x=256,y=235;g.clearRect(0,0,512,512);g.strokeStyle=g.fillStyle=beard?'#0d0705':INK;g.lineWidth=24;g.lineCap=g.lineJoin='round';g.beginPath();
    if(k==='flat'){g.moveTo(x-46,y);g.lineTo(x+46,y);g.stroke()}else if(k==='smile'){g.moveTo(x-60,y-22);g.quadraticCurveTo(x,y+56,x+60,y-22);g.stroke()}else if(k==='joy'){const h=112+w*14;g.moveTo(x-88,y-34);g.lineTo(x+88,y-34);g.bezierCurveTo(x+84,y+h,x-84,y+h,x-88,y-34);g.closePath();g.fill();g.stroke()}else if(k==='oh'){g.ellipse(x,y+8,26,34,0,0,7);g.fill()}else{g.moveTo(x-62,y+34);g.quadraticCurveTo(x,y-46-w*8,x+62,y+34);g.stroke()}mT.needsUpdate=true};
  const num=(p,k)=>p[k]||0;
  /** t seconds; pose/from/u blend; jump 0..1; walk 0..1 (steps); sit 0..1; look -1..1; sob adds a small shake; blink automatic */
  function act(t,q={}){const B=POSES[q.pose||'stand'],F=POSES[q.from||q.pose||'stand'],u=q.u===undefined?1:q.u,U=cl(u),L=k=>mix(num(F,k),num(B,k),U),jump=q.jump||0,walk=q.walk||0,sit=q.sit||0,ph=t*(q.pace||9)+(o.seed||0),cheer=(q.pose==='cheer'?U:0);
    root.position.set(q.x||0,(q.y||0)+jump*.55*A.k-sit*.34*A.k,q.z||0);root.rotation.y=q.ry||0;root.scale.setScalar(A.k*(q.scale||1));
    const cr=L('crouch')+(q.crouch||0),sq=1-.10*cr+.05*jump+(q.squash||0)+Math.sin(t*2.2+(o.seed||0))*.006;body.scale.set(1/Math.sqrt(sq),sq,1/Math.sqrt(sq));body.position.y=-.05*cr+(q.sob?Math.sin(t*7)*.012*q.sob:0)+walk*Math.abs(Math.sin(ph))*.045;body.rotation.x=L('lean');body.rotation.z=cheer*Math.sin(t*11+(o.seed||0))*.045+(q.roll||0);
    HD.position.set(0,m.tY+hy*.93+.02,.02+L('lean')*.2);HD.rotation.set(L('tilt')+(q.nod||0),(q.look||0)*.6,cheer*Math.sin(t*11+.8)*.05);
    for(const x of arms){const s=x.s,S=V(s*m.sw*.86,m.tY-m.ty*.17,0);let h=F.h(s,m).lerp(B.h(s,m),u);if(cheer){h.x+=s*.05*Math.sin(t*22+s)*cheer;h.y+=.12*Math.cos(t*22+(o.seed||0))*cheer}if(walk){h.z+=Math.sin(ph)*s*.26*walk;h.y+=.05*walk}if(q.hand&&q.hand[s])h.copy(q.hand[s]);const d=h.clone().sub(S);if(d.length()>AL)h=S.clone().add(d.setLength(AL));
      const n=h.distanceTo(S),bend=Math.sqrt(Math.max(0,AL*AL-n*n))*.62+.05,k=S.clone().lerp(h,.5).addScaledVector(V(s,-.55+.5*L('up'),.12).normalize(),bend*1.35);set(x.skin,tube(S,k,h,AR*1.05,AR*.8,.3,1));set(x.slv,tube(S,k,h,AR*1.75,AR*1.72,0,.5));x.hand.position.copy(h);x.hand.quaternion.setFromUnitVectors(V(0,1,0),h.clone().sub(k).normalize())}
    for(const l of legs){const s=l.s,w=Math.sin(ph)*s*walk,lift=Math.max(0,Math.cos(ph)*s)*walk,H=V(s*m.belly*.46,m.hip+body.position.y,0),f=V(s*(m.belly*.55+.04),.086+jump*(s>0?.27:.14)+lift*.16+sit*.36,-w*.34+(s>0?-.55*jump*.55:0)+sit*.52),k=H.clone().lerp(f,.5).add(V(s*(.04+cr*.08),sit*.20,.05+cr*.22+jump*.12+lift*.12));set(l.leg,tube(H,k,f.clone().add(V(0,.04,0)),.136,.115));l.shoe.position.copy(f).add(V(0,-.006,.063));l.shoe.rotation.x=jump*.6-w*.25}
    mouth(q.mouth||((U>.45?B:F).mouth),q.pose==='cheer'?Math.round(Math.sin(t*22)*4)/4:0);const bl=((t+(o.seed||0)*.37)%2.9)<.10,big=1+(q.shock||0)*.25;for(const d of dots){d.x.position.copy(surf(d.s*.30+(q.look||0)*.08,.07+(q.lookY||0)*.06));d.x.scale.set(big,(bl?.14:1.22)*big,.45)}
    root.updateMatrixWorld(true)}
  act(0,{}); return {root,body,head:HD,hands:{l:arms[0].hand,r:arms[1].hand},m,act,k:A.k};
}
