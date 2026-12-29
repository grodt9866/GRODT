import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
const W=720,H=1280, C={br:'#3a1d0c',or:'#ff4d0a',wh:'#fff6ea',skin:'#c97f4e',hair:'#2a1a12',jean:'#33507d'};
// style table: proportions + surface
export const ST={
 smooth:{name:'SMOOTH CARTOON',head:.40,hs:[1,1.06,.96],sw:.33,ty:.62,hip:.78,belly:.36,ar:.085,al:1.02,lr:.115,hand:.125,eye:.105,mode:'std',rough:.55,fps:24},
 clay:{name:'CLAY',head:.44,hs:[1.08,.98,1],sw:.36,ty:.58,hip:.60,belly:.42,ar:.115,al:.95,lr:.155,hand:.15,eye:.095,mode:'clay',rough:.92,fps:12},
 bobble:{name:'BOBBLEHEAD',head:.68,hs:[1,1.02,.98],sw:.26,ty:.44,hip:.50,belly:.27,ar:.075,al:.92,lr:.10,hand:.11,eye:.165,mode:'gloss',rough:.16,fps:24,base:1,d:1.20},
 felt:{name:'FELT PUPPET',head:.50,hs:[1.12,.92,1],sw:.33,ty:.60,hip:.62,belly:.37,ar:.095,al:1.08,lr:.13,hand:.145,eye:.12,mode:'felt',rough:1,fps:24,skin:'#d48a52',fur:1,d:1.02},
 comic:{name:'COMIC BOOK',head:.37,hs:[.94,1.16,.95],sw:.40,ty:.66,hip:.92,belly:.27,ar:.07,al:1.15,lr:.09,hand:.13,eye:.10,mode:'toon',rough:1,fps:12,d:1.06},
};
const P0=new URLSearchParams(location.search).get('style')||'smooth', P=ST[P0]; const skin=P.skin||C.skin;
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); R.setSize(W,H); document.body.appendChild(R.domElement);
R.shadowMap.enabled=true; R.shadowMap.type=T.PCFSoftShadowMap; R.toneMapping=P.mode==='toon'?T.NoToneMapping:T.ACESFilmicToneMapping; R.toneMappingExposure=.92;
const S=new T.Scene(); S.fog=new T.Fog('#26305e',13,46); const cam=new T.PerspectiveCamera(31,W/H,.1,200);
const U={seed:{value:0}};
const NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}\n`;
const ramp=new T.DataTexture(new Uint8Array([120,120,120,255,205,205,205,255,255,255,255,255]),3,1); ramp.minFilter=ramp.magFilter=T.NearestFilter; ramp.needsUpdate=true;
function mk(color,map,o={}){
  const b={color:map?'#ffffff':color,map:map||null,side:o.side||T.FrontSide,transparent:!!o.tr}; let m;
  if(P.mode==='toon'){ m=new T.MeshToonMaterial({...b,gradientMap:ramp});
    if(!o.plain) m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`float lum=dot(outgoingLight,vec3(.33))/max(.02,dot(diffuseColor.rgb,vec3(.33)));vec2 q=mat2(.8,-.6,.6,.8)*gl_FragCoord.xy/7.;float dd=length(fract(q)-.5);outgoingLight*=lum<.75?(dd<.33?.62:1.):1.;\n#include <opaque_fragment>`)}; return m;}
  m=P.mode==='gloss'?new T.MeshPhysicalMaterial({...b,roughness:.3,clearcoat:1,clearcoatRoughness:.06}):new T.MeshStandardMaterial({...b,roughness:o.rough??P.rough});
  if(P.mode==='clay'&&!o.plain) m.onBeforeCompile=s=>{s.uniforms.seed=U.seed;
    s.vertexShader='uniform float seed;varying vec3 vO;'+NOISE+s.vertexShader.replace('#include <begin_vertex>',`vO=position;vec3 transformed=position+normal*((n3(position*7.+seed)-.5)*.060+(n3(position*19.+seed)-.5)*.020);`);
    s.fragmentShader='varying vec3 vO;'+NOISE+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      vec3 c=floor(vO*5.)+.5;vec3 d=vO*5.-c;float r=length(d+.3*n3(vO*11.));float fp=sin(r*95.)*smoothstep(.55,.2,r)*step(.45,h3(c));float bb=n3(vO*34.)*.55+fp*.34;
      normal=normalize(normal-vec3(dFdx(bb),dFdy(bb),0.)*2.6);`)};
  return m;
}
const feltMat=(color,map,k,N)=>{const m=new T.MeshStandardMaterial({color:map?'#fff':color,map,roughness:1}); m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>',`vO=position;vec3 transformed=position+normal*${(k/N*.030).toFixed(4)}+vec3(0.,-${(k/N*k/N*.009).toFixed(4)},0.);`);
  s.fragmentShader='varying vec3 vO;'+NOISE+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>\nfloat hh=n3(vO*150.)*.75+n3(vO*60.)*.25;if(hh<${(.28+k/N*.42).toFixed(3)})discard;diffuseColor.rgb*=${(.62+.5*k/N).toFixed(3)};`)}; m.customProgramCacheKey=()=>'f'+k; return m;};
const inkM=w=>{const m=new T.MeshBasicMaterial({color:'#120a06',side:T.BackSide}); m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position+normal*${w};`)}; m.customProgramCacheKey=()=>'i'+w; return m;};
/** add a part; returns group whose .set(geo) swaps geometry */
function part(geo,color,parent,o={}){ const g=new T.Group(); const m=new T.Mesh(geo,mk(color,o.map,o)); m.castShadow=!o.ns; m.receiveShadow=true; g.add(m);
  if(P.mode==='toon'&&!o.noInk) g.add(new T.Mesh(geo,inkM(o.ink||.013)));
  if(P.mode==='felt'&&!o.plain) for(let k=1;k<=12;k++) g.add(new T.Mesh(geo,feltMat(color,o.map,k,12)));
  g.set=q=>{const old=g.children[0].geometry; g.children.forEach(c=>c.geometry=q); old.dispose()}; parent.add(g); return g;}
function tex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.canvas=c;return t}
const txt=(g,s,x,y,z,f,st,lw)=>{g.font=z+'px Anton';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';if(st){g.lineWidth=lw;g.strokeStyle=st;g.strokeText(s,x,y)}g.fillStyle=f;g.fillText(s,x,y)};
const jersey=()=>tex(2048,1024,(g,w,h)=>{g.fillStyle=C.br;g.fillRect(0,0,w,h);[[.05,.055,C.or],[.105,.03,C.wh],[.135,.055,C.or]].forEach(([y,a,c])=>{g.fillStyle=c;g.fillRect(0,h*(1-y-a),w,h*a)});
  for(const x of [w/2]){txt(g,'CLEVELAND',x,h*.27,78,C.wh);txt(g,'16',x,h*.53,380,C.wh,C.or,34)}});
const sleeve=()=>tex(256,64,(g,w,h)=>{g.fillStyle=C.br;g.fillRect(0,0,w,h);[[.58,.10,C.or],[.68,.08,C.wh],[.76,.10,C.or]].forEach(([x,a,c])=>{g.fillStyle=c;g.fillRect(w*x,0,w*a,h)})});
const beanieT=()=>tex(64,256,(g,w,h)=>{[C.or,C.br,C.or,C.wh,C.or,C.br,C.or].forEach((c,i)=>{g.fillStyle=c;g.fillRect(0,h*i/7,w,h/7+1)})});

// ------- light + stadium
S.background=tex(16,512,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);(P.mode==='toon'?[[0,'#1a2a6c'],[.5,'#3a56b8'],[1,'#ffb347']]:[[0,'#0d1638'],[.45,'#33479a'],[.72,'#e0865a'],[1,'#ffc27a']]).forEach(([a,c])=>q.addColorStop(a,c));g.fillStyle=q;g.fillRect(0,0,w,h)});
S.add(new T.HemisphereLight('#cfe0ff','#4a7a3a',P.mode==='toon'?1.5:.75));
const key=new T.DirectionalLight('#fff1dc',P.mode==='toon'?2.4:2.9); key.position.set(3.2,6,5); key.castShadow=true; key.shadow.mapSize.set(2048,2048); Object.assign(key.shadow.camera,{left:-3,right:3,top:4,bottom:-2}); key.shadow.bias=-.0006; key.shadow.normalBias=.02; key.shadow.radius=5; S.add(key);
const rim=new T.DirectionalLight('#8fb4ff',P.mode==='toon'?0:2.2); rim.position.set(-4,4,-5); S.add(rim);
if(P.mode!=='toon'){const pm=new T.PMREMGenerator(R); S.environment=pm.fromScene(new RoomEnvironment(),.04).texture; S.environmentIntensity=P.mode==='gloss'?.75:.35;}
const field=tex(1024,1024,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#1f7a2c':'#278a36';g.fillRect(0,i*h/8,w,h/8+1)}g.fillStyle='#fff';for(let i=0;i<8;i++){g.fillRect(0,i*h/8,w,7);for(let x=0;x<w;x+=64)for(let k=1;k<5;k++)g.fillRect(w/2-14+(x<w/2?-120:120),i*h/8+k*h/40,28,4)}});
const fl=new T.Mesh(new T.PlaneGeometry(44,44),new (P.mode==='toon'?T.MeshToonMaterial:T.MeshStandardMaterial)({map:field,roughness:1})); fl.rotation.x=-Math.PI/2; fl.position.z=-10; fl.receiveShadow=true; S.add(fl);
let sd=5; const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const crowd=[]; {const rows=9, tiers=new T.Group(); S.add(tiers);
  for(let r=0;r<rows;r++){const rad=17+r*.85,y=1.0+r*.62+(r>4?1.0:0); const st=new T.Mesh(new T.CylinderGeometry(rad+.85,rad+.85,r===4?1.7:.64,64,1,true,Math.PI*.62,Math.PI*.76),new T.MeshStandardMaterial({color:r===4?'#ff4d0a':'#53586a',side:T.BackSide,roughness:1})); st.position.y=y-.5+(r===4?.5:0); tiers.add(st);
    for(let a=Math.PI*.64;a<Math.PI*1.36;a+=.95/rad) if(rnd()<.95) crowd.push({x:Math.sin(a)*rad,z:Math.cos(a)*rad,y,a,p:rnd()*6,c:rnd(),s:.85+rnd()*.3});}
  const wall=new T.Mesh(new T.CylinderGeometry(16.8,16.8,1.1,64,1,true,Math.PI*.6,Math.PI*.8),new T.MeshStandardMaterial({color:C.br,side:T.BackSide,roughness:.9})); wall.position.y=.5; S.add(wall);
  for(const [x,rot] of [[-6.6,.25],[6.6,-.25]]){const g=new T.Group(); const pole=new T.Mesh(new T.CylinderGeometry(.16,.22,12,10),new T.MeshStandardMaterial({color:'#8890a0'})); pole.position.y=4; g.add(pole);
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){const l=new T.Mesh(new T.CircleGeometry(.42,20),new T.MeshBasicMaterial({color:'#fffbe8',toneMapped:false,fog:false})); l.position.set((i-1.5)*1.0,9+j*1.0,.3); g.add(l)}
    const gl=new T.Sprite(new T.SpriteMaterial({map:tex(128,128,(g,w)=>{const q=g.createRadialGradient(64,64,4,64,64,64);q.addColorStop(0,'rgba(255,248,220,.75)');q.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=q;g.fillRect(0,0,w,w)}),transparent:true,depthWrite:false,blending:T.AdditiveBlending})); gl.scale.set(10,10,1); gl.position.set(0,10,.6); g.add(gl); g.position.set(x,2,-27); g.rotation.y=rot; S.add(g)}
  // goal post behind him
  const ym=new T.MeshStandardMaterial({color:'#ffd21f',roughness:.5}); const post=(x,y,h,r=.075)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,h,12),ym);m.position.set(x,y,-13);S.add(m);return m}; post(0,1,2.2,.11); post(-2.3,5,6); post(2.3,5,6); post(0,2.05,4.6).rotation.z=Math.PI/2;}
const cg=[new T.CapsuleGeometry(.24,.36,3,8),new T.SphereGeometry(.2,10,8),new T.CapsuleGeometry(.06,.4,2,6)], cm=()=>new (P.mode==='toon'?T.MeshToonMaterial:T.MeshStandardMaterial)({roughness:P.mode==='gloss'?.3:1});
const IB=new T.InstancedMesh(cg[0],cm(),crowd.length),IH=new T.InstancedMesh(cg[1],cm(),crowd.length),IA=new T.InstancedMesh(cg[2],cm(),crowd.length*2); S.add(IB,IH,IA); IB.frustumCulled=IH.frustumCulled=IA.frustumCulled=false;
crowd.forEach((c,i)=>{const k=new T.Color(c.c<.45?C.or:c.c<.8?'#5a2f16':C.wh); IB.setColorAt(i,k); IH.setColorAt(i,new T.Color(['#e0a070','#8a5a3a','#f0c49a','#5a3826'][i%4])); IA.setColorAt(2*i,k); IA.setColorAt(2*i+1,k)});
// scoreboard
const sbT=tex(1024,400,()=>{}); function board(t){const g=sbT.canvas.getContext('2d'),on=t>1.95; g.fillStyle='#0b0d12';g.fillRect(0,0,1024,400);g.strokeStyle=C.or;g.lineWidth=16;g.strokeRect(8,8,1008,384);
  t<.8?txt(g,'KICK IS UP',512,210,190,'#ffd21f'):!on?txt(g,"IT'S GOOD!",512,210,200,'#7dff6a'):(txt(g,'FLAG',512,140,190,'#ffd21f'),txt(g,'ON THE PLAY',512,300,110,'#fff')); sbT.needsUpdate=true}
const sb=new T.Mesh(new T.PlaneGeometry(7.0,2.73),new T.MeshBasicMaterial({map:sbT,toneMapped:false,fog:false})); sb.position.set(0,9.6,-25.4); S.add(sb);

// ------- the fan
const F=new T.Group(); S.add(F); const tY=P.hip+P.ty, body=new T.Group(); F.add(body);
const prof=[[.0,0],[P.belly*.80,.0],[P.belly*.98,.05],[P.belly*1.0,.18],[P.belly*.96,.36],[P.sw*.98,.60],[P.sw*.98,.78],[P.sw*.78,.92],[P.sw*.42,1.0],[.0,1.02]];
const crv=new T.CatmullRomCurve3(prof.map(([x,y])=>new T.Vector3(x,y*P.ty,0)),false,'catmullrom',.35).getPoints(48).map(p=>new T.Vector2(Math.max(0,p.x),p.y));
const lg=new T.LatheGeometry(crv,64,Math.PI); {const uv=lg.attributes.uv,ps=lg.attributes.position; for(let i=0;i<uv.count;i++)uv.setY(i,ps.getY(i)/P.ty)} lg.scale(1,1,.82);
const torso=part(lg,C.br,body,{map:jersey()}); torso.position.y=P.hip;
const col=part(new T.TorusGeometry(P.sw*.44,.032,12,40),C.or,body); col.rotation.x=Math.PI/2-.12; col.position.set(0,tY-.012,.015);
const neck=part(new T.CylinderGeometry(P.sw*.36,P.sw*.4,.16,24),skin,body); neck.position.y=tY+.03;
const pel=part(new T.SphereGeometry(P.belly*.93,32,20),C.jean,body); pel.scale.set(1,.55,.80); pel.position.y=P.hip+.02;
const slT=sleeve(), tube=(a,b,c,r0,r1,f0=0,f1=1,n=20)=>{const cv=new T.QuadraticBezierCurve3(a,b,c), g=new T.TubeGeometry({getPointAt:u=>cv.getPoint(f0+(f1-f0)*u),getTangentAt:u=>cv.getTangent(f0+(f1-f0)*u),computeFrenetFrames(s,cl){return T.Curve.prototype.computeFrenetFrames.call(this,s,cl)}},n,1,16,false);
  const p=g.attributes.position; for(let i=0;i<=n;i++){const u=i/n,o=cv.getPoint(f0+(f1-f0)*u),r=r0+(r1-r0)*u; for(let j=0;j<=16;j++){const k=i*17+j,d=new T.Vector3().fromBufferAttribute(p,k).sub(o).multiplyScalar(r); p.setXYZ(k,o.x+d.x,o.y+d.y,o.z+d.z)}} return g};
const V=(x,y,z)=>new T.Vector3(x,y,z), E0=()=>new T.BufferGeometry();
const arms=[-1,1].map(s=>({s,skin:part(E0(),skin,body),slv:part(E0(),C.br,body,{map:slT,side:T.DoubleSide}),hand:new T.Group()}));
arms.forEach(a=>{body.add(a.hand); const p=part(new T.SphereGeometry(P.hand,24,18),skin,a.hand); p.scale.set(.86,1.12,.62); const th=part(new T.CapsuleGeometry(P.hand*.30,P.hand*.55,6,12),skin,a.hand); th.position.set(-a.s*P.hand*.78,-P.hand*.05,P.hand*.2); th.rotation.z=a.s*.75});
const legs=[-1,1].map(s=>({s,leg:part(E0(),C.jean,F),shoe:part(new T.SphereGeometry(P.lr*1.25,24,16),'#f4f0e6',F)})); legs.forEach(l=>l.shoe.scale.set(.95,.72,1.5));
// head
const HD=new T.Group(); body.add(HD); const hr=P.head, hy=hr*P.hs[1]; const hg=new T.SphereGeometry(hr,64,48); {const p=hg.attributes.position; for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=-y/hr; const j=P.mode==='toon'?1+.10*Math.max(0,u)*Math.max(0,1-u)*2:1+.07*Math.max(0,u*(1.2-u)); p.setXYZ(i,x*P.hs[0]*j,y*P.hs[1],z*P.hs[2]*j)} hg.computeVertexNormals()}
part(hg,skin,HD); const surf=(x,y,k=1)=>V(x*hr*P.hs[0],y*hr*P.hs[1],Math.sqrt(Math.max(0,1-x*x-y*y))*hr*P.hs[2]*k);
for(const s of []){const e=part(new T.SphereGeometry(hr*.2,20,14),skin,HD); e.scale.set(.5,1,.7); e.position.set(s*hr*P.hs[0]*.99,-hr*.04,0)}
const nose=part(new T.SphereGeometry(hr*.17,24,18),P.mode==='felt'?'#b5563a':'#b86a3e',HD); nose.position.copy(surf(0,-.06,1.07)); nose.visible=false;
// beanie
{const bg=new T.SphereGeometry(hr*1.055,48,24,0,Math.PI*2,0,Math.PI*.345); bg.scale(P.hs[0],P.hs[1]*1.06,P.hs[2]); const b=part(bg,C.or,HD,{map:beanieT(),side:T.DoubleSide}); const bandR=hr*1.055*Math.sin(Math.PI*.345), by=hr*1.055*Math.cos(Math.PI*.345)*P.hs[1]*1.06;
 const bd=part(new T.TorusGeometry(bandR,hr*.085,14,56),C.br,HD); bd.rotation.x=Math.PI/2; bd.scale.set(P.hs[0],P.hs[2],1.35); bd.position.y=by; const pom=part(new T.IcosahedronGeometry(hr*.21,5),C.wh,HD); pom.position.y=hr*1.24*P.hs[1]}
// eyes
const eyes=[-1,1].map(s=>{const g=new T.Group(); const p=surf(s*.33,.04,.97); g.position.copy(p); g.rotation.y=s*.16; HD.add(g); const r=P.eye;
 const w=part(new T.SphereGeometry(r,32,24),'#ffffff',g,{plain:1,rough:.15,ink:.009}); w.scale.set(.92,1.12,.62); const ir=new T.Group(); g.add(ir);
 const pu=new T.Mesh(new T.SphereGeometry(r*.50,24,18),new T.MeshStandardMaterial({color:'#1a0f0a',roughness:.1})); pu.scale.z=.35; ir.add(pu); const hl=new T.Mesh(new T.SphereGeometry(r*.15,12,10),new T.MeshBasicMaterial({color:'#fff'})); hl.position.set(r*.17,r*.2,r*.17); ir.add(hl);
 const ld=part(new T.SphereGeometry(r*1.10,28,16,0,Math.PI*2,0,Math.PI/2),skin,g,{plain:P.mode==='felt',noInk:1,side:T.DoubleSide}); ld.scale.set(.95,1.12,.68);
 const cp=part(new T.SphereGeometry(r*1.09,28,12,0,Math.PI*2,0,Math.PI*.40),skin,g,{plain:P.mode==='felt',noInk:1,side:T.DoubleSide}); cp.scale.set(.96,1.13,.69);
 const br=part(new T.CapsuleGeometry(hr*.062,r*1.25,6,14),C.hair,HD); return {s,g,ir,ld,br,w,cp}});
// mouth decal
const dots=[-1,1].map(s=>{const m=new T.Mesh(new T.SphereGeometry(hr*.088,28,20),new T.MeshStandardMaterial({color:'#1a0f0a',roughness:P.mode==='gloss'?.15:.8})); m.userData.s=s; HD.add(m); return m}); eyes.forEach(e=>{e.g.visible=false;e.br.visible=false});
const mT=tex(512,512,()=>{}); const mg=new T.SphereGeometry(hr*1.012,40,30,Math.PI/2-.80,1.60,Math.PI/2-.24,1.25); mg.scale(P.hs[0]*1.02,P.hs[1],P.hs[2]*1.03); const mM=P.mode==='toon'?new T.MeshBasicMaterial({map:mT,transparent:true}):new T.MeshStandardMaterial({map:mT,transparent:true,roughness:P.mode==='gloss'?.2:.7}); mM.polygonOffset=true; mM.polygonOffsetFactor=-4; const mo=new T.Mesh(mg,mM); mo.renderOrder=3; if(P.mode==='felt')mo.scale.setScalar(1.07); if(P.mode==='clay'){mo.scale.set(1.03,1,1.075);mM.polygonOffsetFactor=-30;} if(P.mode==='toon')mo.scale.set(1.08,1,1.09); HD.add(mo);
function mouth(kind,a=0){const g=mT.canvas.getContext('2d'); g.clearRect(0,0,512,512); g.strokeStyle=g.fillStyle='#1a0f0a'; g.lineWidth=24; g.lineCap=g.lineJoin='round'; const cx=256,cy=235; g.beginPath();
  if(kind==='flat'){g.moveTo(cx-46,cy);g.lineTo(cx+46,cy);g.stroke()}
  else if(kind==='joy'){const h=112+a*14;g.moveTo(cx-88,cy-34);g.lineTo(cx+88,cy-34);g.bezierCurveTo(cx+84,cy+h,cx-84,cy+h,cx-88,cy-34);g.closePath();g.fill();g.stroke()}
  else if(kind==='oh'){g.ellipse(cx,cy+8,26,34,0,0,7);g.fill()}
  else{g.moveTo(cx-62,cy+34);g.quadraticCurveTo(cx,cy-46-a*8,cx+62,cy+34);g.stroke()} mT.needsUpdate=true}
const tears=[-1,1].map(s=>{const t=part(new T.SphereGeometry(P.eye*.36,16,12),'#6cc4ff',HD,{plain:1,rough:.05,noInk:1}); return {s,t}});
if(P.base){const b=part(new T.CylinderGeometry(.62,.68,.16,56),'#191c24',S); b.position.y=.08; const pq=()=>tex(860,130,(g,w,h)=>{g.fillStyle='#d9a531';g.fillRect(0,0,w,h);txt(g,'LONG-SUFFERING FAN',w/2,h/2+4,92,'#2a1a06')}); const pl=new T.Mesh(new T.PlaneGeometry(.86,.13),new T.MeshStandardMaterial({map:tex(860,130,(g,w,h)=>{g.fillStyle='#d9a531';g.fillRect(0,0,w,h);txt(g,'LONG-SUFFERING FAN',w/2,h/2+4,92,'#2a1a06')}),roughness:.35,metalness:.3})); pl.position.set(0,.085,.70); pl.userData.plaque=()=>{pl.material.map=pq()}; S.add(pl); F.position.y=.16}
const flag=part(new T.PlaneGeometry(.30,.30,8,8),'#ffd21f',S,{side:T.DoubleSide,noInk:1,plain:1});

// ------- acting
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), sm=(t,a,b)=>{const u=cl((t-a)/(b-a));return u*u*(3-2*u)}, back=(t,a,b)=>{const u=cl((t-a)/(b-a));return 1+2.7*Math.pow(u-1,3)+1.7*Math.pow(u-1,2)}, mix=(a,b,u)=>a+(b-a)*u;
window.DUR=4.2; const VV=(a,b,u)=>a.clone().lerp(b,u);
window.draw=t0=>{const t=Math.floor(t0*P.fps+1e-4)/P.fps; U.seed.value=P.fps===12?Math.floor(t*6)*3.7:0;
  const up=t<.80?0:back(t,.80,1.05), sad=t<2.45?0:back(t,2.45,2.85), shock=sm(t,1.98,2.10)*(1-sm(t,2.45,2.75)), joy=cl(up)*(1-sm(t,1.98,2.08));
  const crouch=sm(t,.62,.78)*(1-sm(t,.80,.90)); let j=0; if(t>.86&&t<1.98){const u=((t-.86)%.56)/.56; j=Math.sin(Math.PI*u)*.30} const land=t>.86&&t<2.1?Math.pow(1-Math.abs(((t-.86)%.56)/.56-.0),12):0;
  const sq=1-.10*crouch-.05*land*joy+.05*j-.05*sad*(1-sm(t,2.85,3.2)), shiver=t<.7?Math.sin(t*46)*.007:0, sob=sad>.5?Math.sin((t-2.8)*7)*.012:0;
  F.position.y=(P.base?.16:0)+(P.base?0:j); body.scale.set(1/Math.sqrt(sq),sq,1/Math.sqrt(sq)); body.position.set(shiver,-.05*sad*P.hip-.02*crouch+sob-(P.base?0:0),0); body.rotation.x=.10*crouch+.13*sad-.05*joy; body.rotation.z=joy*Math.sin(t*11)*.045;
  // head
  HD.position.set(0,tY+hy*.93+.02,.02+.05*sad); const wob=P.base?1:0; const vib=t<2?Math.sin(t*15)*.10*(.4+joy):Math.sin((t-2)*13)*.26*Math.exp(-(t-2)*1.3); HD.rotation.set(.30*sad-.20*joy-.10*shock-.03, t<.8?mix(-.30,.28,sm(t,0,.75)):.0+.05*Math.sin(t*3)*sad, wob*vib+(joy?Math.sin(t*11+.8)*.05*joy:0)+sad*Math.sin((t-2.6)*2.4)*.06);
  if(wob){HD.position.x=vib*.25;}
  // arms
  const hc=HD.position, L=P.al; arms.forEach(a=>{const s=a.s, sh=V(s*P.sw*.86,tY-P.ty*.17,0);
    const tense=V(s*.10,tY-.06+Math.sin(t*46+s)*.006,P.belly*.82+.26), high=V(s*(P.sw+.30+.05*Math.sin(t*22+s)),hc.y+hr*.75+.16*Math.cos(t*22),.10), hold=V(s*hr*P.hs[0]*.93,hc.y+hr*(P.base?-.12:.42),hr*.52+.05*sad);
    let h=VV(tense,high,up); h=VV(h,V(s*(P.sw+.34),tY+.16,.24),shock); h=VV(h,hold,sad); const d=h.clone().sub(sh); if(d.length()>L)h=sh.clone().add(d.setLength(L));
    const len=h.distanceTo(sh), bend=Math.sqrt(Math.max(0,(L*L-len*len)))*.62+.05, out=V(s*1,-.55+.5*up-.1*sad,.12+.15*sad).normalize(); const m=sh.clone().lerp(h,.5).addScaledVector(out,bend*1.35);
    a.skin.set(tube(sh,m,h,P.ar*1.05,P.ar*.80,.30,1)); a.slv.set(tube(sh,m,h,P.ar*1.75,P.ar*1.72,0,.50)); a.hand.position.copy(h); const dir=h.clone().sub(m).normalize(); a.hand.quaternion.setFromUnitVectors(V(0,1,0),dir); });
  // legs
  const kn=.10*crouch+.10*sad+.10*(j>0?j:0); legs.forEach(l=>{const s=l.s,kick=j*.55, hp=V(s*P.belly*.46,P.hip+body.position.y,0), ft=V(s*(P.belly*.55+.05),P.lr*.75-(0)+kick*(s>0?.5:.25),j*(s>0?-.55:.0)); const kp=hp.clone().lerp(ft,.5).add(V(s*(.04+kn*.5),0,.05+kn*1.6)); l.leg.set(tube(hp,kp,ft.clone().add(V(0,P.lr*.35,0)),P.lr*1.18,P.lr*1.0)); l.shoe.position.copy(ft).add(V(0,-P.lr*.05,P.lr*.55)); l.shoe.rotation.x=kick*1.2});
  // face
  const blink=(t>.35&&t<.45)||(t>3.35&&t<3.47)?1:0; eyes.forEach(e=>{const wide=.18*shock+.08*joy; e.w.scale.set(.92*(1+wide*.6),1.12*(1+wide),.62); const r=P.eye; e.ir.position.set(t<.8?mix(-.30,.34,sm(t,0,.75))*r:0,(t<.8?.18:joy?.12:-.02-.26*sad)*r,r*.56); e.ir.scale.setScalar(1-.35*shock); const lid=blink?1:mix(mix(.12,.26,joy),mix(0,.50,sad),t<1.98?0:1); e.ld.rotation.x=mix(-1.25,.42,lid); e.ld.rotation.z=e.s*(-.34*sad); e.cp.visible=lid>.35; e.cp.rotation.z=e.ld.rotation.z; const by=.04+(P.eye/hr)*(1.28+.42*shock+.22*joy); e.br.position.copy(surf(e.s*.35,Math.min(.50,by),1.05)); e.br.rotation.set(0,e.s*.2,Math.PI/2+e.s*(t<.8?.12:-.16*joy-.55*sad-.30*shock))});
  if(t<.8)mouth('flat'); else if(t<1.98)mouth('joy',Math.sin(t*22)); else if(t<2.5)mouth('oh'); else mouth('sad',Math.sin((t-2.5)*7));
  dots.forEach(d=>{const lx=t<.8?mix(-.05,.05,sm(t,0,.75)):0, ly=t<.8?.02:joy>.4?.03:sad>.4?-.03:0; d.position.copy(surf(d.userData.s*.30+lx,.07+ly,P.mode==='felt'?1.075:P.mode==='clay'?1.03:1.0)); const k=1+.22*shock; d.scale.set(k,(blink?.14:1.22)*k,.45)});
  tears.forEach(q=>{const u=((t-2.95)*.85+(q.s>0?.4:0)); const k=u-Math.floor(u); q.t.visible=false; const p=surf(q.s*.40,mix(-.02,-.62,k),1.03); q.t.position.copy(p); q.t.scale.set(.85,1.25,.6)});
  // penalty flag flying in
  const f=cl((t-1.55)/.55); flag.visible=t>1.55; flag.position.set(mix(1.9,.78,f),mix(2.4,.05,f*f)+Math.sin(f*Math.PI)*.9,mix(-1.2,.9,f)); flag.rotation.set(-1.35*f+(1-f)*t*9,(1-f)*t*7,.5); 
  // crowd
  const D=new T.Object3D(); crowd.forEach((c,i)=>{const b=joy>.3?Math.abs(Math.sin(t*9+c.p))*.34:sad>.3?0:.04*Math.sin(t*4+c.p),ar=joy>.3?1:t<.8?.55:.0; D.rotation.set(0,c.a+Math.PI,0); D.scale.setScalar(c.s); D.position.set(c.x,c.y+b,c.z); D.updateMatrix(); IB.setMatrixAt(i,D.matrix); D.position.y=c.y+b+.62*c.s; D.updateMatrix(); IH.setMatrixAt(i,D.matrix);
    for(const s of [-1,1]){D.position.set(c.x+Math.cos(c.a)*s*.26,c.y+b+mix(.05,.62,ar),c.z-Math.sin(c.a)*s*.26); D.rotation.set(0,c.a+Math.PI,s*.25*ar); D.scale.setScalar(c.s); D.updateMatrix(); IA.setMatrixAt(2*i+(s>0?1:0),D.matrix)}}); IB.instanceMatrix.needsUpdate=IH.instanceMatrix.needsUpdate=IA.instanceMatrix.needsUpdate=true;
  board(t); const top=tY+hr*2.5, z=sm(t,2.3,3.4)*.75; const dist=mix(6.5,5.3,sm(t,2.3,3.2))*(P.d||1); cam.position.set(mix(-.35,.12,t/4.2),mix(1.05,1.25,sm(t,2.3,3.2)),dist); cam.lookAt(0,mix(1.72,1.52,sm(t,2.3,3.2))+(P.base?.1:0),0); R.render(S,cam);};
document.fonts.load('40px Anton').then(async()=>{ // redraw jersey once the font is in
  S.traverse(o=>{if(o.userData.plaque)o.userData.plaque()}); const nt=jersey(); torso.children.forEach(m=>{m.material.map=nt;m.material.needsUpdate=true}); window.ready=true});
