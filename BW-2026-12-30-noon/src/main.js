// BENCHWARMER TEAM SLANDER: Patriots (Dec 30, 2026 noon). THE CAST look, 2026 season only, one adult fan. window.OPENER.seek(t)
import * as T from 'three'; import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {person,ease,pop,tex,txt} from './people.js'; import {stadium} from './stadium.js'; import CAPS from './caps.json';
const W=1080,H=1920,R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H);document.getElementById('gl').appendChild(R.domElement);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.95;
const S=new T.Scene(),cam=new T.PerspectiveCamera(31,W/H,.1,200);S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.35;
const TM={NE:{a:'#002244',b:'#C60C30',c:'#B0B7BC',city:'NEW ENGLAND',helmet:'#B0B7BC'},NYJ:{a:'#125740',b:'#ffffff',c:'#ffffff',city:'NEW YORK',helmet:'#125740'},
 SEA:{a:'#002244',b:'#69BE28',c:'#ffffff',city:'SEATTLE'},JAX:{a:'#006778',b:'#D7A22A',c:'#ffffff',city:'JACKSONVILLE',helmet:'#101820'},
 GB:{a:'#203731',b:'#FFB612',c:'#ffffff',city:'GREEN BAY',helmet:'#FFB612'},DET:{a:'#0076B6',b:'#B0B7BC',c:'#ffffff',city:'DETROIT',helmet:'#B0B7BC'},
 MIN:{a:'#4F2683',b:'#FFC62F',c:'#ffffff',city:'MINNESOTA',helmet:'#4F2683'}};
const st=stadium(S,TM.NYJ);
// THE FAN: one adult, same body and jersey all video
const SK='#d99a6c',fan=person(S,{...TM.NE,num:'12',age:'adult',hat:'none',seed:4,skin:SK});
const P={};for(const k of Object.keys(TM))P[k]=person(S,{...TM[k],num:k==='NE'?'10':'00',age:'player',seed:k.length*3+k.charCodeAt(0)%7});
const P2={SEA:person(S,{...TM.SEA,num:'24',age:'player',seed:21}),MIN:person(S,{...TM.MIN,num:'31',age:'player',seed:22}),NYJ:person(S,{...TM.NYJ,num:'34',age:'player',seed:23}),NEK:person(S,{...TM.NE,num:'3',age:'player',seed:24})};
const JF1=person(S,{...TM.NYJ,num:'5',age:'adult',seed:11,skin:'#e8b48a'}),JF2=person(S,{...TM.NYJ,num:'9',age:'dad',hat:'none',seed:12,skin:'#b9774c'});
const ALL=[fan,...Object.values(P),...Object.values(P2),JF1,JF2];
const M=(c,x={})=>new T.MeshStandardMaterial({color:c,roughness:.6,...x});
const mkBall=()=>{const g=new T.Group(),b=new T.Mesh(new T.SphereGeometry(.12,24,16),M('#7a3e1d'));b.scale.set(1.6,1.6,2.8);b.castShadow=true;g.add(b);const l=new T.Mesh(new T.BoxGeometry(.03,.012,.14),M('#ffffff'));l.position.y=.118;g.add(l);S.add(g);return g};
const balls=[0,1,2,3].map(mkBall);
// pennant: new -> ripped -> taped
const flagTex=rip=>tex(512,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.beginPath();g.moveTo(0,0);g.lineTo(w,h*.5);g.lineTo(0,h);if(rip){g.lineTo(0,h*.72);g.lineTo(w*.36,h*.62);g.lineTo(w*.22,h*.5);g.lineTo(0,h*.42)}g.closePath();g.fillStyle='#002244';g.fill();g.lineWidth=14;g.strokeStyle='#C60C30';g.stroke();txt(g,'NEW ENGLAND',w*.36,h*.5,50,'#ffffff',null,0,w*.52)});
const T0=flagTex(false),T1=flagTex(true);const pen=new T.Group();S.add(pen);
const stick=new T.Mesh(new T.CylinderGeometry(.02,.02,1.05,8),M('#d8c49c'));stick.position.y=.42;pen.add(stick);
const flag=new T.Mesh(new T.PlaneGeometry(.66,.33),new T.MeshStandardMaterial({map:T0,transparent:true,alphaTest:.5,side:T.DoubleSide,roughness:.8}));flag.position.set(-.33,.78,0);pen.add(flag);
const TAPES=[[-.2,.05,.4],[-.42,-.04,-.5],[-.12,-.07,.1],[-.5,.06,.7],[-.3,-.02,-.2],[-.08,.08,-.6],[-.36,.1,.3],[-.24,-.1,.9]].map(([x,y,r])=>{const m=new T.Mesh(new T.PlaneGeometry(.2,.06),M('#e6e1d6',{side:T.DoubleSide}));m.position.set(x,.78+y,.006);m.rotation.z=r;pen.add(m);return m});
// tape roll (last beat)
const roll=new T.Mesh(new T.TorusGeometry(.07,.035,10,20),M('#e6e1d6'));S.add(roll);
// suitcase (Munich)
const suit=new T.Group();{const b=new T.Mesh(new T.BoxGeometry(.5,.62,.24),M('#C60C30'));b.position.y=.38;b.castShadow=true;suit.add(b);const h=new T.Mesh(new T.BoxGeometry(.04,.5,.04),M('#555'));h.position.set(0,.92,0);suit.add(h);for(const x of[-.18,.18]){const w=new T.Mesh(new T.CylinderGeometry(.05,.05,.05,12),M('#222'));w.rotation.z=Math.PI/2;w.position.set(x,.05,0);suit.add(w)}const tg=new T.Mesh(new T.PlaneGeometry(.26,.12),new T.MeshBasicMaterial({map:tex(256,128,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);txt(g,'MUNICH',w/2,h/2+4,56,'#002244',null,0,w*.9)}),side:T.DoubleSide}));tg.position.set(0,.45,.125);suit.add(tg)}S.add(suit);
const tears=[0,1,2,3].map(()=>{const m=new T.Mesh(new T.SphereGeometry(.045,12,10),new T.MeshStandardMaterial({color:'#6fc3ff',roughness:.2,emissive:'#2a7fd0',emissiveIntensity:.5}));m.scale.y=1.4;S.add(m);return m});
// overlay
const ui=document.getElementById('ui'),mk=(id)=>{const d=document.createElement('div');d.id=id;ui.appendChild(d);return d};const head=mk('head'),age=mk('age'),card=mk('card'),cap=mk('cap');const end=document.getElementById('end');
let last={};const put=(el,html,cls='')=>{const k=html+cls;if(last[el.id]===k)return;last[el.id]=k;el.innerHTML=html;el.className=cls;el.style.display=html?'block':'none'};
const em=s=>s.split(' ').map(w=>w.includes('-')?'<span style="white-space:nowrap">'+w+'</span>':w).join(' ').replace(/(\d+)(?![^<]*>)/g,'<em>$1</em>');
// beats = line starts from the voice timing (lines.json)
const L=[0,4.558,11.984,17.733,24.954,29.951,37.599],DUR=49.0,END=46.75;
const WK=['','WEEK 1 · SEATTLE','WEEK 3 · JACKSONVILLE','WEEK 9 · GREEN BAY','WEEK 10 · MUNICH','WEEK 14 · MINNESOTA','WEEK 16 · JETS'];
const V=(x,y,z)=>new T.Vector3(x,y,z),hv=V(0,0,0),hv2=V(0,0,0);
const arc=(a,b,u,h)=>V(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+h*4*u*(1-u),a[2]+(b[2]-a[2])*u);
const mid=p=>{p.hands.r.getWorldPosition(hv);p.hands.l.getWorldPosition(hv2);return hv.clone().add(hv2).multiplyScalar(.5)};
function camWide(u,side=0,cx=0){cam.position.set(side*2.6+u*.14,1.55,13.2-u*.3);cam.lookAt(cx-.1,1.3,0)}
function camMed(u,p,k,side=-1){const h=2.25*k,d=2.6*h+.6,Hh=.5547*d,ly=h-.1354*Hh;cam.position.set(p[0]+side*.7*k+u*.08*side,ly+.2*k,p[2]+d-u*.18);cam.lookAt(p[0],ly,p[2])}
function camAt(u,pos,look,dz=.2){cam.position.set(pos[0]+u*.1,pos[1],pos[2]-u*dz);cam.lookAt(look[0],look[1],look[2])}
function holdPen(f,on,droop=0,tapes=0,ripped=false,sway=0){pen.visible=on;if(!on)return;f.hands.r.getWorldPosition(hv);pen.position.copy(hv);pen.scale.setScalar(Math.max(.55,f.k));pen.rotation.set(0,f.root.rotation.y,-.12+droop*1.25+sway);flag.material.map=ripped?T1:T0;TAPES.forEach((m,i)=>m.visible=i<tapes)}
const recol=k=>{if(last.col!==k){last.col=k;const c=TM[k];st.recolor(c.a,c.b,c.c)}};
const jumpy=(t,a,f=5.6,h=.6)=>t>a?Math.abs(Math.sin((t-a)*f))*h:0;
function seek(t){
  let k=0;while(k<L.length-1&&t>=L[k+1])k++;const lt=t-L[k];
  ALL.forEach(p=>p.root.visible=false);balls.forEach(b=>b.visible=false);suit.visible=false;roll.visible=false;
  const show=(p,q)=>{p.root.visible=true;p.act(t,q)};
  let FP=[1.15,0,.75],pen0=[true,0,0,false,0],cardH='',cardC='',mood='tense',rain=0,tearOn=false;
  if(k===0){recol('NYJ');mood='joy';
    show(JF1,{x:t<1.5?.2:-.75,z:t<1.5?-.9:-.1,ry:.25,pose:'cheer',jump:jumpy(t,0,5.6,.7)});show(JF2,{x:-1.5,z:-1.2,ry:.3,pose:'cheer',jump:jumpy(t,.2,5.2,.6)});
    // frame 0: already mid-collapse
    const q=t<.15?{pose:'freeze',from:'cheer',u:1,shock:1}:t<2.7?{pose:'headhold',from:'freeze',u:pop(t,.15,.45),sob:1}:{pose:'slump',from:'headhold',u:pop(t,2.7,3.1),sob:1,sit:ease(t,2.7,3.3),mouth:'sad'};
    show(fan,{x:FP[0],z:FP[2],ry:-.3,...q});pen0=[true,-.8,0,false,0];
    if(t>=2.65)cardH='<b>JETS 34 · PATRIOTS 0</b><s>THE JETS WERE 5-9</s>',cardC='lost';
    if(t<1.5)camMed(.6+t*1.6,FP,1.25,-1);else if(t<2.65)camWide(t-1.5,-.3,-.3);else camMed(t-2.65,FP,1.0,1);
  }
  if(k===1){recol('SEA');const p3=[2.75,3.35,3.95],lose=4.6;
    if(lt<2.15){mood='tense';show(fan,{x:FP[0],z:FP[2],ry:-.3,pose:'cheer',jump:jumpy(lt,0,5.2,.35)});pen0=[true,0,0,false,Math.sin(lt*7)*.12];
      show(P.SEA,{x:-1.2,z:-.8,ry:.35,pose:'slump'});camWide(lt,.4,-.2)}
    else if(lt<4.25){mood='tense';show(P.NE,{x:-.9,z:-.4,ry:.9,pose:'throw',from:'stand',u:.5+.5*Math.sin((lt-2.2)*10.5)});
      show(P.SEA,{x:.75,z:-.9,ry:-.9,pose:lt<p3[0]?'stand':'cheer',from:'stand',u:pop(lt,p3[0],p3[0]+.25),jump:jumpy(lt,p3[0],5.5,.4)});
      p3.forEach((a,i)=>{if(lt>a-.5){const b=balls[i];b.visible=true;const u=Math.min(1,(lt-a+.5)/.5),tg=mid(P.SEA);if(u<1)b.position.copy(arc([-.75,1.9,-.3],[tg.x,tg.y,tg.z],u,.5));else b.position.copy(tg).add(V(-.1+i*.1,.05+i*.08,.1));b.rotation.set(0,1.2,u<1?lt*14:1.57)}});
      camAt(lt-2.15,[0,1.9,7.6],[-.05,1.4,-.6])}
    else{mood=lt<lose?'tense':'joy';const r=lt<lose?{pose:'freeze',from:'cheer',u:ease(lt,4.25,4.37),shock:1}:{pose:'crossed',from:'freeze',u:pop(lt,lose,lose+.4),mouth:'sad'};
      show(fan,{x:FP[0],z:FP[2],ry:-.3,...r});pen0=[true,lt>lose?.6:.1,0,false,0];
      if(lt<5.8)camMed(lt-4.25,FP,1.2,-1);else{show(P2.SEA,{x:-1.3,z:-.7,ry:.4,pose:'cheer',jump:jumpy(lt,5.8,5.6,.6)});camWide(lt-5.8,.3,-.3)}}
  }
  if(k===2){recol('JAX');mood='joy';
    if(lt<1.95){show(P.JAX,{x:-.3,z:-.5,ry:.6,pose:'carry',walk:1,x:-1.6+lt*.9});balls[0].visible=true;balls[0].position.copy(mid(P.JAX)).add(V(0,.05,.08));balls[0].rotation.set(0,1.57,0);
      show(fan,{x:FP[0],z:FP[2],ry:-.3,pose:'crossed'});pen0=[false];camWide(lt,-.2,-.3)}
    else if(lt<3.6){show(P2.NEK,{x:-.4,z:-.4,ry:-.2,pose:lt<3.0?'stand':'shrug',from:'stand',u:pop(lt,3.0,3.3),mouth:lt<3.0?null:'sad',walk:lt<2.15?.4:0});const kk=[2.15,2.9];kk.forEach((a,i)=>{if(lt>a){const b=balls[i];b.visible=true;const u=Math.min(1,(lt-a)/.8);b.position.copy(arc([-.35,.3,-.2],[.6*Math.sin(u*9)*u,4.2,-13],u,2.5));b.rotation.set(lt*10,Math.sin(lt*17)*.6,lt*4)}});
      mood='tense';cam.position.set(.9-(lt-1.95)*.1,1.6,6.2);cam.lookAt(-.3,1.6,-4)}
    else{const r=lt<3.95?{pose:'freeze',from:'crossed',u:ease(lt,3.6,3.72),shock:1}:{pose:'shrug',from:'freeze',u:pop(lt,3.95,4.3),mouth:'sad'};show(fan,{x:FP[0],z:FP[2],ry:-.3,...r});pen0=[true,.6,0,false,0];
      show(P.JAX,{x:-1.25,z:-.7,ry:.4,pose:'cheer',jump:jumpy(lt,3.6,5.5,.6)});if(lt<4.7)camMed(lt-3.6,FP,1.15,-1);else camWide(lt-4.7,.5,-.2)}
  }
  if(k===3){recol('NE');
    if(lt<2.0){mood='tense';show(fan,{x:FP[0],z:FP[2],ry:-.3,pose:'pray'});pen0=[true,-.75,0,false,Math.sin(lt*3)*.05];show(P.GB,{x:-1.2,z:-.8,ry:.4,pose:'crossed'});camMed(lt,FP,1.0,1)}
    else if(lt<3.7){mood='joy';show(P.NE,{x:-.2,z:-.4,ry:.2,pose:'freeze',shock:1});const tg=mid(P.NE);[0,1,2,3].forEach(i=>{const a=2.05+i*.28;if(lt>a){const b=balls[i],u=Math.min(1,(lt-a)/.45);b.visible=true;b.position.copy(arc([tg.x,tg.y,tg.z],[-1+i*.6,.13,.4-i*.15],u,.5));b.rotation.set(lt*9,i,u*3)}});
      show(P.GB,{x:-1.25,z:-.9,ry:.5,pose:'cheer',jump:jumpy(lt,2.6,5.5,.5)});camAt(lt-2.0,[.2,1.7,7.2],[-.35,1.0,-.4])}
    else if(lt<5.1){mood='joy';show(P.GB,{x:-.3,z:-.4,ry:.3,pose:'carry',jump:jumpy(lt,3.7,5.6,.6)});balls[0].visible=true;balls[0].position.copy(mid(P.GB)).add(V(0,.05,.08));balls[0].rotation.set(0,1.57,0);camMed(lt-3.7,[-.3,0,-.4],1.25,1)}
    else{mood='joy';const r=lt<5.35?{pose:'freeze',from:'pray',u:ease(lt,5.1,5.2),shock:1}:{pose:'facepalm',from:'freeze',u:pop(lt,5.35,5.7),sob:1};show(fan,{x:FP[0],z:FP[2],ry:-.3,...r});pen0=[true,lt>5.35?.7:.1,0,lt>5.6,0];camMed(lt-5.1,FP,1.25,-1)}
  }
  if(k===4){recol('DET');
    if(lt<2.5){mood='tense';const wx=-1.6+lt*1.0;show(fan,{x:wx,z:.6,ry:-1.2,pose:'hold',walk:1});suit.visible=true;suit.position.set(wx+.45,0,.75);suit.rotation.set(0,-.2,-.25);pen0=[true,.2,0,true,0];camWide(lt,0,-.3)}
    else{mood='joy';show(P.DET,{x:-1.2,z:-.7,ry:.4,pose:lt<2.9?'stand':'cheer',from:'stand',u:pop(lt,2.9,3.2),jump:jumpy(lt,3.1,5.6,.6)});
      suit.visible=true;suit.position.set(FP[0]+.05,0,FP[2]-.05);suit.rotation.set(0,-.3,0);
      const r=lt<3.1?{pose:'freeze',from:'hold',u:ease(lt,2.9,3.0),shock:1}:{pose:'slump',from:'freeze',u:pop(lt,3.1,3.5),sob:1,sit:ease(lt,3.1,3.6),mouth:'sad'};
      show(fan,{x:FP[0],z:FP[2],ry:-.3,...r});pen0=[true,.65,0,true,0];if(lt<3.6)camWide(lt-2.5,.5,-.2);else camMed(lt-3.6,FP,1.05,-1)}
  }
  if(k===5){recol('NE');const thr=3.75,tip=4.25,pick=5.25;
    if(lt<1.25){mood='tense';show(fan,{x:FP[0],z:FP[2],ry:-.3,pose:'pray'});pen0=[true,-.75,0,true,Math.sin(lt*4)*.05];camMed(lt,FP,1.25,-1)}
    else if(lt<5.4){mood=lt<pick?'tense':'joy';const db=ease(lt,2.35,3.3);show(P.NE,{x:-1.9-db*.5,z:-.2,ry:1.0,pose:lt<2.35?'stand':lt<thr-.25?'carry':'throw',from:lt<thr-.25?'stand':'carry',u:lt<thr-.25?ease(lt,2.35,2.6):ease(lt,thr-.25,thr),walk:lt>2.35&&lt<3.3?1:0});if(lt>2.35&&lt<thr-.05){const b=balls[0];b.visible=true;b.position.copy(mid(P.NE)).add(V(0,.05,.08));b.rotation.set(0,1.57,0)}
      show(P.MIN,{x:-.45,z:-.7,ry:-1.0,pose:lt<tip-.2?'stand':'cheer',from:'stand',u:pop(lt,tip-.2,tip),jump:lt>tip-.25&&lt<tip+.25?Math.sin(Math.PI*(lt-tip+.25)/.5)*.7:0});
      show(P2.MIN,{x:.95,z:-1.5,ry:-1.1,pose:lt<pick?'stand':'carry',from:'stand',u:ease(lt,pick-.15,pick)});
      if(lt>thr-.05){const b=balls[0];b.visible=true;const a=mid(P.NE),c=mid(P.MIN).add(V(0,.4,0)),d=mid(P2.MIN);
        if(lt<tip)b.position.copy(arc([a.x,a.y,a.z],[c.x,c.y,c.z],(lt-thr+.05)/(tip-thr+.05),.3));else if(lt<pick)b.position.copy(arc([c.x,c.y,c.z],[d.x,d.y,d.z],(lt-tip)/(pick-tip),1.6));else b.position.copy(d).add(V(0,.05,.08));b.rotation.set(lt*11,lt*5,0)}
      if(lt>=4.7)P.MIN.root.visible=false;if(lt<3.6)camWide(lt-1.25,0,-.4);else if(lt<4.7)camAt(lt-3.6,[-.5,2.3,10.5],[-.45,1.7,-.8],.3);else camAt(lt-4.7,[1.6,1.9,6.6],[.8,1.6,-1.4],.2)}
    else{mood='joy';const r=lt<5.75?{pose:'freeze',from:'pray',u:ease(lt,5.4,5.5),shock:1}:{pose:'slump',from:'freeze',u:pop(lt,5.75,6.15),sob:1,sit:ease(lt,5.75,6.3),mouth:'sad'};
      show(fan,{x:FP[0],z:FP[2],ry:-.3,...r});pen0=[true,.65,2,true,0];tearOn=lt>6.0;camMed(lt-5.4,FP,1.2,1)}
  }
  if(k===6){recol('NYJ');rain=.7;
    if(t<38.8){mood='joy';show(JF1,{x:-.75,z:-.1,ry:.25,pose:'cheer',jump:jumpy(t,37.6,5.6,.7)});show(P2.NYJ,{x:-1.6,z:-1.0,ry:.35,pose:'cheer',jump:jumpy(t,37.7,5.2,.6)});show(fan,{x:FP[0],z:FP[2],ry:-.3,pose:'slump',sit:1,mouth:'sad',sob:.5});pen0=[true,.7,3,true,0];camWide(t-37.6,.3,-.2)}
    else if(t<41.9){mood='joy';cardH='<b>FIRST DOWNS: JETS 32 · PATRIOTS 5</b><s>JETS 34 · PATRIOTS 0</s>';cardC='lost';
      show(P.NYJ,{x:-.3,z:-.6,ry:.3,pose:'cheer',jump:jumpy(t,38.8,5.6,.35)});show(P2.NYJ,{x:-1.7,z:-1.1,ry:.4,pose:'cheer',jump:jumpy(t,38.9,5.2,.35)});show(JF2,{x:1.0,z:-1.4,ry:-.2,pose:'cheer',jump:jumpy(t,39,5,.3)});
      if(t<40.1){const u=t-38.8;cam.position.set(-.6+u*.08,1.3,14.5-u*.2);cam.lookAt(-.4,3.1,-.8)}else{const u=t-40.1;cam.position.set(.7-u*.1,1.3,13.0-u*.5);cam.lookAt(-.4,2.9,-.8)}}
    else if(t<44.8){mood='tense';const tp=t<42.6?3:t<43.3?4:t<44?6:8;show(fan,{x:FP[0],z:FP[2],ry:-.45,pose:'hold',sit:1,mouth:'sad'});pen0=[true,-.4,tp,true,0];
      fan.head.getWorldPosition(hv);if(t<43.4){camMed(t-41.9,FP,1.0,1)}else{const u=t-43.4;cam.position.set(hv.x-.05,hv.y+.25,hv.z+5.2-u*.3);cam.lookAt(hv.x-.05,hv.y+.1,hv.z)}}
    else{mood='joy';cardH='<b>SEND THIS TO A PATRIOTS FAN</b>';cardC='send';show(fan,{x:FP[0],z:FP[2],ry:-.45,pose:'hold',sit:1,mouth:'sad'});pen0=[true,-.4,8,true,Math.sin(t*3)*.05];if(t<45.9){camMed(t-44.95,FP,.95,1)}else{show(JF1,{x:-.75,z:-.1,ry:.25,pose:'cheer',jump:jumpy(t,45.9,5.6,.7)});camWide(t-45.9,-.3,-.2)}}
  }
  tears.forEach(m=>m.visible=false);if(tearOn){fan.head.getWorldPosition(hv);tears.forEach((m,i)=>{const s=i%2?1:-1,ph=((lt*1.6+i*.37)%1);m.visible=true;m.position.set(hv.x+s*.13*fan.k,hv.y-.05-ph*.55,hv.z+.36*fan.k);m.scale.setScalar(1-ph*.4)})}
  if(!fan.root.visible)pen0=[false];holdPen(fan,...pen0);if(k===6&&t>=41.9&&t<44.95){fan.hands.l.getWorldPosition(hv2);roll.visible=true;roll.position.copy(hv2).add(V(0,.02,.12));roll.rotation.set(1.2,t*2,0);}
  st.update(t,mood,rain);
  // overlay: frame 0 headline only (to 1.5 s), then WEEK tag, cards, captions
  put(head,t<1.5?'SHUT OUT BY<br><u>THE <span style="color:#FF762E">5-9</span> JETS</u>':'');
  put(age,t>=1.5&&k>=1&&t<44.8?WK[k]:'');
if(t>=2.65&&t<5.0){cardH='<b>JETS 34 · PATRIOTS 0</b><s>THE JETS WERE 5-9</s>';cardC='lost'}
  put(card,(cardH&&t>=1.5&&t<END)?cardH:'',cardC);
  const c=CAPS.find(c=>t>=c[0]&&t<c[1]);put(cap,c&&t>=1.5&&t<END&&!(cardH&&t<END)?em(c[2]):'');
  end.style.opacity=t<END?0:Math.min(1,(t-END)/.15);
  R.render(S,cam)}
document.fonts.load('80px Anton').then(()=>document.fonts.ready).then(()=>{window.OPENER={seek,DURATION:DUR,ready:true}});
