import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
export const LAND=!!window.LAND,W=LAND?1920:1080,H=LAND?1080:1920;export {THREE};
export const r=new THREE.WebGLRenderer({antialias:!window.NOAA,preserveDrawingBuffer:true});r.setSize(W,H);r.setPixelRatio(1);r.toneMapping=THREE.NoToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.localClippingEnabled=true;
export const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(36,W/H,.05,200);
const pm=new THREE.PMREMGenerator(r);S.environment=null;S.environmentIntensity=.45;
export const key=new THREE.DirectionalLight('#ffe2bd',3.2);key.position.set(8,16,12);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-9,right:9,top:12,bottom:-6,near:1,far:60});key.shadow.bias=-.0005;key.shadow.normalBias=.02;S.add(key);key.target.position.set(1,3,0);S.add(key.target);
const rim=new THREE.DirectionalLight('#7fb2ff',1.1);rim.position.set(-6,5,-8);S.add(rim);
const fill=new THREE.DirectionalLight('#ffffff',.7);fill.position.set(-3,3,12);S.add(fill);
let sd=7;export const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;export const D=Math.PI/180;
export function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const wear=cv(512,512,(g,w,h)=>{g.fillStyle='#8a8a8a';g.fillRect(0,0,w,h);for(let i=0;i<160;i++){const x=rnd()*w,y=rnd()*h,R=10+rnd()*60,v=90+rnd()*110|0,q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,`rgba(${v},${v},${v},.28)`);q.addColorStop(1,`rgba(${v},${v},${v},0)`);g.fillStyle=q;g.fillRect(x-R,y-R,2*R,2*R)}});
const grainT=(base,dk,lt)=>{const t=cv(1024,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<70;i++){const y=rnd()*h,a=2+rnd()*8,p=rnd()*6,v=rnd();g.strokeStyle=v>.5?`rgba(${dk},${.12+rnd()*.3})`:`rgba(${lt},${.1+rnd()*.25})`;g.lineWidth=.8+rnd()*3;g.beginPath();for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x/170+p)*a);g.stroke()}});t.colorSpace=THREE.SRGBColorSpace;return t};
const pine=grainT('#d8b07a','120,72,30','245,215,165'),oak=grainT('#a77a4c','80,48,22','200,160,110');
const conc=cv(512,512,(g,w,h)=>{g.fillStyle='#9a9892';g.fillRect(0,0,w,h);for(let i=0;i<3000;i++){const v=110+rnd()*80|0;g.fillStyle=`rgba(${v},${v},${v-4},.35)`;g.fillRect(rnd()*w,rnd()*h,2,2)}});conc.colorSpace=THREE.SRGBColorSpace;
const soilT=cv(512,512,(g,w,h)=>{g.fillStyle='#6b4f36';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const v=rnd();g.fillStyle=v>.6?`rgba(130,102,76,.35)`:v>.3?`rgba(84,62,44,.35)`:`rgba(110,100,88,.3)`;const s=.6+rnd()*1.8;g.beginPath();g.ellipse(rnd()*w,rnd()*h,s,s*.7,rnd()*3,0,7);g.fill()}});soilT.colorSpace=THREE.SRGBColorSpace;
const tileT=cv(512,512,(g,w,h)=>{g.fillStyle='#bfc3c0';g.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(let x=0;x<2;x++){const v=232+rnd()*14|0;g.fillStyle=`rgb(${v},${v},${v-4})`;g.fillRect(x*256+((y%2)*128)%256+5,y*128+5,246,118);if(y%2)g.fillRect(0,y*128+5,123,118)}});tileT.colorSpace=THREE.SRGBColorSpace;
const gt=new THREE.DataTexture(new Uint8Array([118,138,178,222,255]),5,1,THREE.RedFormat);gt.minFilter=gt.magFilter=THREE.NearestFilter;gt.needsUpdate=true;
const OK=['color','map','emissive','emissiveMap','emissiveIntensity','transparent','opacity','side','clippingPlanes','clipShadows','depthWrite'];
export const std=o=>{const p={gradientMap:gt};for(const k of OK)if(k in o&&o[k]!==undefined)p[k]=o[k];return new THREE.MeshToonMaterial(p)};
export const CLIP=new THREE.Plane(new THREE.Vector3(0,0,-1),0); // keep z<=0 for pipes
export const M={
 pine:std({map:pine,roughness:.75,bumpMap:pine,bumpScale:.4}),
 oak:std({color:'#e0a060',roughness:.55,bumpMap:oak,bumpScale:.3}),
 conc:std({map:conc,roughness:.95,bumpMap:conc,bumpScale:.6}),
 soil:std({map:soilT,roughness:1,bumpMap:soilT,bumpScale:1}),
 floor:std({color:'#4f4c48',roughness:.9,map:conc}),
 dry:std({color:'#56697a',roughness:.9,bumpMap:wear,bumpScale:.15}),
 tile:std({map:tileT,roughness:.25}),
 counter:std({color:'#2d3033',roughness:.3,metalness:.1,bumpMap:wear,bumpScale:.1}),
 ss:std({color:'#cfd8e0',metalness:1,roughness:.28,roughnessMap:wear}),
 iron:std({color:'#3a4152',metalness:.6,roughness:.55,bumpMap:wear,bumpScale:.3}),
 cut:std({color:'#d8392c',roughness:.5}),
 pvcO:std({color:'#f1f0ea',roughness:.38,clippingPlanes:[CLIP],clipShadows:true}),
 pvcI:std({color:'#c4c1b8',roughness:.55,side:THREE.BackSide,clippingPlanes:[CLIP]}),
 pvcE:std({color:'#f07a1f',roughness:.5}),
 sewO:std({color:'#3b3d40',metalness:.35,roughness:.6,clippingPlanes:[CLIP],clipShadows:true,bumpMap:wear,bumpScale:.4}),
 sewI:std({color:'#2a2622',roughness:.9,side:THREE.BackSide,clippingPlanes:[CLIP]}),
 wax:std({color:'#efe6d0',roughness:.6}),
 flame:new THREE.MeshBasicMaterial({color:'#ffc35a',transparent:true,opacity:.95})};
M.floor.map.repeat.set(20,20);
export const add=(p,g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
export const box=(p,m,x0,x1,y0,y1,z0,z1)=>add(p,new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
export const cbox=(p,m,x0,x1,y0,y1,z0,z1)=>{const o=box(p,m,x0,x1,y0,y1,z0,z1);box(p,M.cut,x0+.002,x1-.002,y0+.002,y1-.002,z1-.002,z1+.006).castShadow=false;return o};
const puff=cv(128,128,(g,w,h)=>{const l=g.createRadialGradient(64,64,0,64,64,62);l.addColorStop(0,'rgba(255,255,255,.95)');l.addColorStop(.45,'rgba(255,255,255,.6)');l.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=l;g.fillRect(0,0,w,h)});puff.colorSpace=THREE.SRGBColorSpace;
export function puffs(n,col){return[...Array(n)].map(()=>{const m=new THREE.SpriteMaterial({map:puff,color:col,transparent:true,depthWrite:false,opacity:0});const s=new THREE.Sprite(m);s.userData.noInk=1;S.add(s);s.userData={noInk:1,p:rnd(),q:rnd(),w:rnd(),sz:.7+rnd()*.6};return s})}
// ---- ink outlines: second pass = normals + object id, edges found in a shader
S.add(new THREE.HemisphereLight('#ffffff','#d9c4b8',1.25));
const RA=new THREE.WebGLRenderTarget(W,H,{samples:4,type:THREE.HalfFloatType}),RB=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qm=new THREE.ShaderMaterial({uniforms:{a:{value:RA.texture},b:{value:RB.texture},px:{value:new THREE.Vector2(1/W,1/H)},th:{value:2.1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 v;uniform sampler2D a,b;uniform vec2 px;uniform float th;
float e1(float R){vec4 c=texture2D(b,v);float m=0.;for(int i=0;i<12;i++){float q=float(i)*.5236;vec4 s=texture2D(b,v+vec2(cos(q),sin(q))*px*R);float d=step(.006,abs(s.a-c.a));d=max(d,step(.62,distance(s.rgb,c.rgb))*step(.01,c.a)*step(c.a,.98));m+=d;}return m/12.;}
void main(){vec3 c=texture2D(a,v).rgb;float e=max(smoothstep(.0,.34,e1(th)),0.);c=mix(c,vec3(.016,.02,.032),e*.92);float L=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(L),c,.84);c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c,1.);}`});
qs.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),qm));let nid=0;const idOf=()=>((nid++*47)%225+10)/255;
function inkMat(o){if(o.isSprite){const m=new THREE.SpriteMaterial({map:puff,alphaTest:.5,transparent:false,color:'#ffffff'});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','gl_FragColor=vec4(.5,.5,1.,.995);')};return m}
 const id=o.userData.ink??idOf(),src=Array.isArray(o.material)?o.material[0]:o.material;const m=new THREE.MeshNormalMaterial({side:src.side,blending:THREE.NoBlending});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace(/}\s*$/,'gl_FragColor=vec4(normal*.5+.5,'+id.toFixed(5)+');}')};if(o.userData.perI)m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('void main() {','varying float vI;void main() { vI=mod(float(gl_InstanceID)*47.,211.)/255.+.05;');s.fragmentShader=s.fragmentShader.replace('void main() {','varying float vI;void main() {').replace(/}\s*$/,'gl_FragColor=vec4(normal*.5+.5,vI);}')};m.customProgramCacheKey=()=>(o.userData.perI?'p':'i')+id.toFixed(5);return m}
export function draw(){r.setRenderTarget(RA);r.setClearColor('#8fd6cc',1);r.render(S,cam);const back=[];const bg=S.background;S.background=null;
 S.traverse(o=>{if((o.isMesh||o.isSprite)){if(o.userData.noInk){back.push([o,null,o.visible]);o.visible=false;return}const src=Array.isArray(o.material)?o.material[0]:o.material;if(!o.userData.im)o.userData.im=inkMat(o);if(!o.isSprite)o.userData.im.clippingPlanes=src.clippingPlanes;else o.userData.im.rotation=src.rotation;back.push([o,o.material,o.visible]);o.material=o.userData.im}});
 r.setRenderTarget(RB);r.setClearColor('#000000',0);const sh=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;r.render(S,cam);r.shadowMap.autoUpdate=sh;S.background=bg;back.forEach(([o,m,v])=>{if(m)o.material=m;else o.visible=v});r.setRenderTarget(null);r.render(qs,qc)}
