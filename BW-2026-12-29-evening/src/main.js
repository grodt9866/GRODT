// BENCHWARMER TEAM SLANDER: Packers (Dec 29, 2026). THE CAST look. window.OPENER.seek(t)
import * as T from 'three'; import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {person,ease,pop,tex,txt} from './people.js'; import {stadium} from './stadium.js'; import CAPS from './caps.json';
const W=1080,H=1920,R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H);document.getElementById('gl').appendChild(R.domElement);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.95;
const S=new T.Scene(),cam=new T.PerspectiveCamera(31,W/H,.1,200);S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.35;
const TM={GB:{a:'#203731',b:'#FFB612',c:'#ffffff',city:'GREEN BAY',helmet:'#FFB612'},CHI:{a:'#0B162A',b:'#C83803',c:'#ffffff',city:'CHICAGO'},DEN:{a:'#FB4F14',b:'#002244',c:'#ffffff',city:'DENVER',helmet:'#002244'},
 PHI:{a:'#004C54',b:'#A5ACAF',c:'#ffffff',city:'PHILADELPHIA'},SEA:{a:'#002244',b:'#69BE28',c:'#ffffff',city:'SEATTLE'},ARI:{a:'#97233F',b:'#ffffff',c:'#FFB612',city:'ARIZONA',helmet:'#f2f2f2'},
 TB:{a:'#D50A0A',b:'#34302B',c:'#ffffff',city:'TAMPA BAY',helmet:'#5a5550'},SF:{a:'#AA0000',b:'#B3995D',c:'#ffffff',city:'SAN FRANCISCO',helmet:'#B3995D'},BUF:{a:'#00338D',b:'#C60C30',c:'#ffffff',city:'BUFFALO',helmet:'#f2f2f2'}};
const st=stadium(S,TM.CHI);
// THE FAN: same skin, same number (96, his birth year), ages through the video
const SK='#d99a6c',F={...TM.GB,num:'96',skin:SK};
const FAN={baby:person(S,{...F,age:'baby',seed:1}),kid:person(S,{...F,age:'kid',seed:2}),teen:person(S,{...F,age:'teen',hat:'none',seed:3}),young:person(S,{...F,age:'adult',hat:'none',seed:4}),adult:person(S,{...F,age:'adult',seed:5}),dad:person(S,{...F,age:'dad',seed:6})};
const P={};for(const k of ['GB','CHI','DEN','PHI','SEA','ARI','TB','SF','BUF'])P[k]=person(S,{...TM[k],num:'00',age:'player',seed:k.length*3+k.charCodeAt(0)%7});
const BF1=person(S,{...TM.CHI,num:'21',age:'adult',seed:11,skin:'#e8b48a'}),BF2=person(S,{...TM.CHI,num:'21',age:'dad',hat:'none',seed:12,skin:'#b9774c'});
const ALL=[...Object.values(FAN),...Object.values(P),BF1,BF2];
const M=(c,x={})=>new T.MeshStandardMaterial({color:c,roughness:.6,...x});
// football
const ball=new T.Group();{const b=new T.Mesh(new T.SphereGeometry(.12,24,16),M('#7a3e1d'));b.scale.set(1.6,1.6,2.8);b.castShadow=true;ball.add(b);const l=new T.Mesh(new T.BoxGeometry(.03,.012,.14),M('#ffffff'));l.position.y=.118;ball.add(l)}S.add(ball);
const balls=[0,1,2].map(()=>ball.clone());balls.forEach(b=>S.add(b));
// pennant: the one thing he keeps. New -> ripped -> taped
const flagTex=rip=>tex(512,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.beginPath();g.moveTo(0,0);g.lineTo(w,h*.5);g.lineTo(0,h);if(rip){g.lineTo(0,h*.72);g.lineTo(w*.36,h*.62);g.lineTo(w*.22,h*.5);g.lineTo(0,h*.42)}g.closePath();g.fillStyle='#203731';g.fill();g.lineWidth=14;g.strokeStyle='#FFB612';g.stroke();txt(g,'GREEN BAY',w*.36,h*.5,58,'#FFB612',null,0,w*.52)});
const T0=flagTex(false),T1=flagTex(true);const pen=new T.Group();S.add(pen);
const stick=new T.Mesh(new T.CylinderGeometry(.02,.02,1.05,8),M('#d8c49c'));stick.position.y=.42;pen.add(stick);
const flag=new T.Mesh(new T.PlaneGeometry(.66,.33),new T.MeshStandardMaterial({map:T0,transparent:true,alphaTest:.5,side:T.DoubleSide,roughness:.8}));flag.position.set(-.33,.78,0);pen.add(flag);
const TAPES=[[-.2,.05,.4],[-.42,-.04,-.5],[-.12,-.07,.1],[-.5,.06,.7],[-.3,-.02,-.2],[-.08,.08,-.6],[-.36,.1,.3],[-.24,-.1,.9]].map(([x,y,r])=>{const m=new T.Mesh(new T.PlaneGeometry(.2,.06),M('#e6e1d6',{side:T.DoubleSide}));m.position.set(x,.78+y,.006);m.rotation.z=r;pen.add(m);return m});
// the gift
const gift=new T.Group();{gift.add(new T.Mesh(new T.BoxGeometry(.5,.4,.4),M('#2e7d4a')));const r1=new T.Mesh(new T.BoxGeometry(.09,.42,.42),M('#FFB612'));gift.add(r1);const r2=new T.Mesh(new T.BoxGeometry(.52,.42,.09),M('#FFB612'));gift.add(r2);const bw=new T.Mesh(new T.TorusGeometry(.09,.035,8,16),M('#FFB612'));bw.position.y=.25;gift.add(bw);gift.children.forEach(c=>c.castShadow=true)}S.add(gift);
const tears=[0,1,2,3].map(()=>{const m=new T.Mesh(new T.SphereGeometry(.045,12,10),new T.MeshStandardMaterial({color:'#6fc3ff',roughness:.2,emissive:'#2a7fd0',emissiveIntensity:.5}));m.scale.y=1.4;S.add(m);return m});
// snow
const SN=700,sg=new T.BufferGeometry(),sp=new Float32Array(SN*3);let sd=9;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};const SB=[...Array(SN)].map(()=>[rnd()*16-8,rnd()*9,rnd()*12-6,rnd()]);sg.setAttribute('position',new T.BufferAttribute(sp,3));
const snow=new T.Points(sg,new T.PointsMaterial({color:'#ffffff',size:.06,transparent:true,opacity:.9}));S.add(snow);
function setSnow(t,on){snow.visible=on>0;if(!on)return;SB.forEach((q,i)=>{sp[i*3]=q[0]+Math.sin(t*.8+q[3]*9)*.3;sp[i*3+1]=((q[1]-t*(.9+q[3]*.6))%9+9)%9-.2;sp[i*3+2]=q[2]});sg.attributes.position.needsUpdate=true;snow.material.opacity=.9*on}
// overlay
const ui=document.getElementById('ui'),mk=(id)=>{const d=document.createElement('div');d.id=id;ui.appendChild(d);return d};const head=mk('head'),age=mk('age'),card=mk('card'),cap=mk('cap');const end=document.getElementById('end');
let last={};const put=(el,html,cls='')=>{const k=html+cls;if(last[el.id]===k)return;last[el.id]=k;el.innerHTML=html;el.className=cls;el.style.display=html?'block':'none'};
const em=s=>s.split(' ').map(w=>w.includes('-')?'<span style="white-space:nowrap">'+w+'</span>':w).join(' ').replace(/(\d+)(?![^<]*>)/g,'<em>$1</em>');
// beats = line starts from the voice timing
const L=[0,4.267,8.554,13.048,19.571,24.588,30.527,34.75,38.727,42.835,45.466],DUR=49.3;
const AGE=[[30,2026],[1,1998],[7,2004],[18,2015],[19,2016],[24,2021],[25,2022],[29,2026],[30,2026],[30,2026],[30,2026]];
const V=(x,y,z)=>new T.Vector3(x,y,z),hv=V(0,0,0),hv2=V(0,0,0);
const arc=(a,b,u,h)=>V(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+h*4*u*(1-u),a[2]+(b[2]-a[2])*u);
function camWide(u,side=0,cx=0){cam.position.set(side*2.6+u*.14,1.55,13.2-u*.3);cam.lookAt(-.1,1.3,0)}
function camMed(u,p,k,side=-1){const h=2.25*k,d=2.6*h+.6,Hh=.5547*d,ly=h-.1354*Hh;cam.position.set(p[0]+side*.7*k+u*.08*side,ly+.2*k,p[2]+d-u*.18);cam.lookAt(p[0],ly,p[2])}
function holdPen(f,on,droop=0,tapes=0,ripped=false,sway=0){pen.visible=on;if(!on)return;f.hands.r.getWorldPosition(hv);pen.position.copy(hv);pen.scale.setScalar(Math.max(.55,f.k));pen.rotation.set(0,f.root.rotation.y,-.12+droop*1.25+sway);flag.material.map=ripped?T1:T0;TAPES.forEach((m,i)=>m.visible=i<tapes)}
const recol=k=>{if(last.col!==k){last.col=k;const c=TM[k];st.recolor(c.a,c.b,c.c)}};
let SCAN=false;const CHG=[];
function seek(t){
  let k=0;while(k<L.length-1&&t>=L[k+1])k++;const lt=t-L[k];
  ALL.forEach(p=>p.root.visible=false);ball.visible=false;balls.forEach(b=>b.visible=false);gift.visible=false;let snowOn=0;
  const show=(p,q)=>{p.root.visible=true;p.act(t,q)};
  let FP=[1.15,0,.75];let fan=FAN.dad,pq={},pen0=[true,0,0,false,0],cardH='',cardC='';
  const react=(a,b,pose2,d=0)=>lt<a?null:lt<b?{pose:'freeze',from:'stand',u:ease(lt,a,a+.12),shock:1}:{pose:pose2,from:'freeze',u:pop(lt,b+d,b+d+.4),sob:1};
  if(k===0){recol('CHI');fan=FAN.dad;snowOn=1;
    const toss=ease(lt,-.45,.5);
    show(BF1,{x:-.75,z:-.1,ry:.25,pose:lt<.5?'stand':'cheer',from:'stand',u:pop(lt,.5,.75),jump:lt>.55?Math.abs(Math.sin((lt-.55)*5.6))*.7:0});
    show(BF2,{x:-1.4,z:-1.2,ry:.3,pose:'cheer',jump:Math.abs(Math.sin(lt*5.2+1))*.6});
    pq=lt<.55?{pose:'stand',from:'carry',u:ease(lt,-.3,.2)}:lt<1.0?{pose:'freeze',from:'stand',u:ease(lt,.55,.67),shock:1}:{pose:'headhold',from:'freeze',u:pop(lt,1.0,1.4),sob:1};
    show(fan,{x:FP[0],z:FP[2],ry:-.3,...pq});
    gift.visible=true;fan.hands.r.getWorldPosition(hv);fan.hands.l.getWorldPosition(hv2);const a=hv.clone().add(hv2).multiplyScalar(.5).add(V(0,.05,.18));
    BF1.hands.r.getWorldPosition(hv);BF1.hands.l.getWorldPosition(hv2);const b=hv.clone().add(hv2).multiplyScalar(.5).add(V(0,.28,0));
    gift.position.copy(arc([a.x,a.y,a.z],[b.x,b.y,b.z],toss,.9));gift.rotation.set(toss*3,toss*2,0);
    pen0=[lt>.4,lt>1.0?.7:0,0,false];
    if(lt>=2.4)cardH='<b>BEARS 21 · PACKERS 19</b><s>BEARS CLINCH THE PLAYOFFS</s>',cardC='lost';
    if(lt<1.5)camWide(lt,0,-.2);else if(lt<2.4)camMed(lt-1.5,FP,fan.k,-1);else camWide(lt-2.4,.6,0);
  }
  if(k===1){recol('DEN');fan=FAN.baby;const bp=[.55,0,.9];
    show(P.DEN,{x:-.8,z:-.4,ry:.35,pose:lt<3.3?'crossed':'cheer',from:'crossed',u:pop(lt,3.3,3.6),jump:lt>3.4?Math.abs(Math.sin((lt-3.4)*5.5))*.6:0});
    show(fan,{x:bp[0],z:bp[2],ry:-.35,sit:1,pose:lt<3.4?'hold':'slump',from:'hold',u:ease(lt,3.4,3.8),mouth:lt<3.4?'smile':'sad',sob:lt>3.6?1:0});
    pen0=[true,lt>3.6?.5:0,0,false,Math.sin(lt*3)*.05];
    if(lt>=1.25)cardH=lt<3.3?'<b>PACKERS: 11-PT FAVORITES</b><s>SUPER BOWL XXXII</s>':'<b>DENVER 31 · PACKERS 24</b><s>SUPER BOWL XXXII · 1998</s>',cardC=lt<3.3?'':'lost';
    if(lt<1.25)camMed(lt,bp,.62,-1);else if(lt<2.8)camWide(lt-1.25,-.6,0);else camWide(lt-2.8,.5,-.1);
  }
  if(k===2){recol('PHI');fan=FAN.kid;const ct=2.55;
    const j=lt>ct-.35&&lt<ct+.5?Math.sin(Math.PI*(lt-ct+.35)/.85):0;
    show(P.PHI,{x:-.9,z:-.5,ry:.3,pose:lt<ct-.4?'stand':lt<ct+.5?'cheer':'cheer',from:'stand',u:ease(lt,ct-.4,ct-.2),jump:lt<ct+.6?j*.9:Math.abs(Math.sin((lt-ct)*5.5))*.5});
    if(lt>1.5&&lt<ct){ball.visible=true;const u=ease(lt,1.5,ct);P.PHI.hands.r.getWorldPosition(hv);ball.position.copy(arc([-6,3.2,-4],[hv.x,hv.y+.1,hv.z],(lt-1.5)/(ct-1.5),2.2));ball.rotation.set(0,1.2,lt*14)}
    else if(lt>=ct){ball.visible=true;P.PHI.hands.r.getWorldPosition(hv);P.PHI.hands.l.getWorldPosition(hv2);ball.position.copy(hv.add(hv2).multiplyScalar(.5)).add(V(0,.1,0))}
    const r=react(ct,ct+.4,'shrug');show(fan,{x:FP[0],z:FP[2],ry:-.3,...(r||{pose:'hold',mouth:'smile'})});
    pen0=[true,lt>ct+.5?.6:0,0,false,lt<ct?Math.sin(lt*6)*.12:0];
    if(lt>=1.1)cardH=lt<3.3?'<b>4TH &amp; 26</b><s>EAGLES NEED 26 YARDS</s>':'<b>LOST 17-20 IN OVERTIME</b><s>DIVISIONAL ROUND · 2004</s>',cardC=lt<3.3?'':'lost';
    if(lt<1.1)camMed(lt,FP,.62,-1);else if(lt<3.3)camWide(lt-1.1,-.4,-.3);else camMed(lt-3.3,FP,.62,1);
  }
  if(k===3){recol('SEA');fan=FAN.teen;const hit=3.3;
    if(lt<hit+.45)show(P.GB,{x:-.15,z:-.6,ry:-.2,pose:lt<hit?'stand':'freeze',from:'stand',u:ease(lt,hit,hit+.12),shock:lt>hit?1:0,nod:lt>hit&&lt<hit+.3?-.3*Math.sin((lt-hit)/.3*Math.PI):0});
    const sj=lt>hit+.6?Math.abs(Math.sin((lt-hit-.6)*5.5))*.6:0;show(P.SEA,{x:-1.5,z:-1.0,ry:.45,pose:lt<hit+.5?'stand':'carry',from:'stand',u:ease(lt,hit+.4,hit+.6),jump:sj*.5,hand:lt>hit+.5?{'-1':V(-.16,1.22,.5),'1':V(.16,1.22,.5)}:null});
    if(lt>1.9){ball.visible=true;const hp=V(-.15,2.75,-.6);if(lt<hit){const u=(lt-1.9)/(hit-1.9);ball.position.set(-1.8+u*1.65,.2+Math.abs(Math.sin(u*Math.PI*2.5))*(1-u)*.6+u*u*u*2.55,.3-u*.9);ball.rotation.set(lt*9,lt*5,0)}
      else if(lt<hit+.6){ball.position.copy(arc([hp.x,hp.y,hp.z],[-1.4,1.95,-.6],(lt-hit)/.6,.25));ball.rotation.set(lt*11,0,lt*7)}else{P.SEA.hands.r.getWorldPosition(hv);P.SEA.hands.l.getWorldPosition(hv2);ball.position.copy(hv.add(hv2).multiplyScalar(.5)).add(V(0,.05,.06));ball.rotation.set(0,1.57,0)}}
    const r=react(hit,hit+.45,'headhold');show(fan,{x:FP[0],z:FP[2],ry:-.3,...(r||{pose:'cheer',jump:Math.abs(Math.sin(lt*5.4))*.4})});
    pen0=[true,lt>hit+.6?1.0:0,lt>4.6?1:0,lt>hit+.5,0];
    if(lt>=.7)cardH=lt<5.1?'<b>PACKERS 19 · SEAHAWKS 7</b><s>NFC TITLE GAME · 2015</s>':'<b>LOST 22-28 IN OVERTIME</b><s>NFC TITLE GAME · 2015</s>',cardC=lt<5.1?'':'lost';
    if(lt<1.7)camMed(lt,FP,.86,-1);else if(lt<2.6)camWide(lt-1.7,-.2,-.2);else if(lt<4.7){const u=lt-2.6;cam.position.set(-1.05+u*.1,2.1,8.0-u*.2);cam.lookAt(-.85,1.9,-.6);fan.root.visible=false;pen0[0]=false;cardH=''}else{P.GB.root.visible=false;camMed(lt-4.7,FP,1.1,1)}
  }
  if(k===4){recol('ARI');fan=FAN.young;const ct=2.0,lose=3.55;
    show(P.GB,{x:-.6,z:-.8,ry:.1,pose:lt<ct-.3?'stand':'cheer',from:'stand',u:pop(lt,ct-.3,ct),jump:lt>ct-.3&&lt<ct+.4?Math.sin(Math.PI*(lt-ct+.3)/.7):lt>lose?0:Math.abs(Math.sin(lt*5))*.3});
    if(lt>.6){ball.visible=true;P.GB.hands.r.getWorldPosition(hv);P.GB.hands.l.getWorldPosition(hv2);const tgt=hv.clone().add(hv2).multiplyScalar(.5).add(V(0,.12,0));if(lt<ct)ball.position.copy(arc([-1.2,2.2,-14],[tgt.x,tgt.y,tgt.z],(lt-.6)/(ct-.6),6.5));else ball.position.copy(tgt);ball.rotation.set(-.6,0,lt*12)}
    if(lt>lose-.1)show(P.ARI,{x:-1.7,z:-.4,ry:.5,pose:'cheer',jump:Math.abs(Math.sin((lt-lose)*5.6))*.7});
    const r=lt<lose?(lt<ct?{pose:'pray'}:{pose:'cheer',from:'pray',u:pop(lt,ct,ct+.25),jump:Math.abs(Math.sin((lt-ct)*5.6))*.6}):(lt<lose+.4?{pose:'freeze',from:'cheer',u:ease(lt,lose,lose+.12),shock:1}:{pose:'slump',from:'freeze',u:pop(lt,lose+.4,lose+.8),sob:1,sit:ease(lt,lose+.4,lose+.9)});
    show(fan,{x:FP[0],z:FP[2],ry:-.3,...r});pen0=[true,lt>lose+.4?.65:1.05,1,true,0];
    if(lt>=ct)cardH=lt<lose?'<b>PACKERS 20 · CARDINALS 20</b><s>HAIL MARY AT 0:00</s>':'<b>LOST 20-26 IN OVERTIME</b><s>ARIZONA SCORED FIRST · 2016</s>',cardC=lt<lose?'':'lost';
    if(lt<ct){cam.position.set(.3,1.4,12.5-lt*.3);cam.lookAt(.05,1.6+Math.min(1.2,lt*.6),-2)}else if(lt<lose){P.GB.root.visible=false;camMed(lt-ct,FP,1.35,-1)}else camWide(lt-lose,.5,-.4);
  }
  if(k===5){recol('GB');fan=FAN.adult;const th=[.6,1.2,1.8],fg=3.7,cr=th.filter(a=>lt>a+.5).length*.32;
    show(P.GB,{x:-.35,z:-.6,ry:-.5,pose:lt<.45?'stand':lt<2.3?'throw':'stand',from:'stand',u:lt<2.3?.5+.5*Math.sin((lt-.45)*10.5):ease(lt,2.3,2.5),crouch:cr});
    if(!(lt>.45&&lt<2.4))show(P.TB,{x:-1.3,z:-1.2,ry:.4,pose:lt<4.3?'crossed':'cheer',from:'crossed',u:pop(lt,4.3,4.6),jump:lt>4.4?Math.abs(Math.sin((lt-4.4)*5.5))*.6:0});
    th.forEach((a,i)=>{if(lt>a){const b=balls[i];b.visible=true;const u=Math.min(1,(lt-a)/.55);b.position.copy(arc([-1.0,2.15,-.35],[-2.1-i*.35,.2,-1.9-i*.25],u,1.0));b.rotation.set(0,.4,u<1?lt*14:1.57)}});
    if(lt>fg){ball.visible=true;const u=Math.min(1,(lt-fg)/1.0);ball.position.copy(arc([-.3,.4,-1],[0,4.5,-13],u,3));ball.rotation.set(lt*10,0,0)}
    const r=lt<2.4?{pose:'pray'}:{pose:'facepalm',from:'pray',u:pop(lt,2.4,2.8),sob:1};show(fan,{x:FP[0],z:FP[2],ry:-.3,...r});pen0=[lt>2.4,.6,2,true,0];
    if(lt>=2.4||lt>=.9&&lt<.45)cardH=lt<fg?'<b>DOWN 23-31 · 1ST &amp; GOAL</b><s>NFC TITLE GAME · 2021</s>':'<b>FIELD GOAL: 26-31</b><s>NEVER GOT IT BACK · 2021</s>',cardC=lt<fg?'':'lost';
    if(lt<.45)camMed(lt,FP,1,-1);else if(lt>=2.4&&lt<fg){P.GB.root.visible=false;P.TB.root.visible=false;pen0[0]=false;camMed(lt-2.4,FP,1.2,-1)}else if(lt<fg){const u=lt-.45;cam.position.set(0-u*.12,2.3,8.8-u*.15);cam.lookAt(-1.3,1.05,-1.3);fan.root.visible=false;pen0[0]=false}else camWide(lt-fg,.4,-.1);
  }
  if(k===6){recol('GB');fan=FAN.adult;snowOn=.7;const bl=1.0;
    show(P.GB,{x:.05,z:-1.0,ry:-.4,pose:lt<bl?'hold':'freeze',from:'hold',u:ease(lt,bl,bl+.12),shock:lt>bl?1:0});
    show(P.SF,{x:-.75,z:-.35,ry:.6,pose:lt<bl-.3?'stand':'cheer',from:'stand',u:pop(lt,bl-.3,bl),jump:lt>bl-.3&&lt<bl+.4?Math.sin(Math.PI*(lt-bl+.3)/.7):lt>2.2?Math.abs(Math.sin((lt-2.2)*5.5))*.6:0});
    if(lt<bl+1.2){ball.visible=true;P.GB.hands.r.getWorldPosition(hv);if(lt<bl-.15)ball.position.copy(hv).add(V(0,.1,.1));else ball.position.copy(arc([hv.x,hv.y,hv.z],[1.4,.12,-2.6],Math.min(1,(lt-bl+.15)/1.2),1.6));ball.rotation.set(lt*13,lt*6,0)}
    const r=react(2.1,2.5,'crossed');show(fan,{x:FP[0],z:FP[2],ry:-.3,...(r||{pose:'pray'})});pen0=[lt>2.1,.15,lt>3.1?3:2,true,0];
    if(lt>=2.1){P.GB.root.visible=false;P.SF.root.visible=false}if(lt>=2.1)cardH='<b>LOST 10-13</b><s>49ERS WALK-OFF KICK · 2022</s>',cardC='lost';
    if(lt<2.1){const u=lt;cam.position.set(.8-u*.12,1.8,8.0-u*.2);cam.lookAt(-.35,1.5,-.7);fan.root.visible=false;pen0[0]=false}else camMed(lt-2.1,FP,1.3,-1);
  }
  if(k===7){recol('CHI');fan=FAN.dad;const lose=3.0;FP=[.85,0,.75];
    show(P.CHI,{x:-1.25,z:-.6,ry:.35,pose:lt<lose?'slump':'cheer',from:'slump',u:pop(lt,lose,lose+.3),jump:lt>lose?Math.abs(Math.sin((lt-lose)*5.6))*.6:0});
    const r=lt<lose?{pose:'cheer',jump:Math.abs(Math.sin(lt*5.2))*.35}:{pose:'slump',from:'cheer',u:pop(lt,lose,lose+.35),sob:1};show(fan,{x:FP[0],z:FP[2],ry:-.3,...r});
    pen0=[true,lt>lose?.6:.35,3,true,lt<lose?Math.sin(lt*7)*.08:0];
    if(lt>=.9)cardH=lt<lose?'<b>HALFTIME: PACKERS 21 · BEARS 3</b><s>WILD CARD · JAN 2026</s>':'<b>BEARS WIN 31-27</b><s>WILD CARD · JAN 2026</s>',cardC=lt<lose?'':'lost';
    if(lt<1.8){P.CHI.root.visible=false;camMed(lt,FP,1.45,-1)}else camWide(lt-1.8,.4,-.2);
  }
  if(k===8){recol('GB');fan=FAN.dad;const lose=2.0,xm=3.2;FP=[.85,0,.75];
    show(P.BUF,{x:-1.25,z:-.6,ry:.35,pose:lt<lose?'slump':'cheer',from:'slump',u:pop(lt,lose,lose+.3),jump:lt>lose?Math.abs(Math.sin((lt-lose)*5.6))*.6:0});
    const r=lt<lose?{pose:'cheer',jump:Math.abs(Math.sin(lt*5.2))*.3}:lt<lose+.2?{pose:'freeze',from:'cheer',u:ease(lt,lose,lose+.1),shock:1}:{pose:'slump',from:'freeze',u:pop(lt,lose+.2,lose+.5),sob:1,sit:ease(lt,lose+.2,lose+.55),mouth:'sad'};
    show(fan,{x:FP[0],z:FP[2],ry:-.3,...r});pen0=[true,lt>lose?.6:0,4,true,0];snowOn=lt>xm?ease(lt,xm,xm+.4):0;
    if(lt>=.6)cardH=lt<lose?'<b>PACKERS 30 · BILLS 13</b><s>DEC 13, 2026</s>':'<b>LOST 37-40</b><s>DEC 13, 2026</s>',cardC=lt<lose?'':'lost';
    if(lt>=xm){cardH='<b>DEC 25 · AT CHICAGO</b><s>CHRISTMAS</s>',cardC='';P.BUF.root.visible=false}
    if(lt<lose){camMed(lt,[-1.25,0,-.6],1.25,1);fan.root.visible=false;pen0[0]=false}else if(lt<xm){P.BUF.root.visible=false;camMed(lt-lose,FP,1.15,-1)}else camWide(lt-xm,.3,0);
  }
  if(k>=9){recol('CHI');fan=FAN.dad;snowOn=1;
    show(BF1,{x:-.75,z:-.1,ry:.25,pose:'cheer',jump:Math.abs(Math.sin(t*5.6))*.7});show(BF2,{x:-1.85,z:-1.1,ry:.3,pose:'cheer',jump:Math.abs(Math.sin(t*5.2+1))*.6});
    gift.visible=true;BF1.hands.r.getWorldPosition(hv);BF1.hands.l.getWorldPosition(hv2);gift.position.copy(hv.add(hv2).multiplyScalar(.5)).add(V(0,.28,0));gift.rotation.set(0,t,0);
    const tp=k===9?(lt<1.3?4:lt<1.75?5:lt<2.15?6:8):8;
    show(fan,{x:FP[0],z:FP[2],ry:-.45,pose:k===9&&lt>1.2?'hold':'slump',from:'slump',u:ease(lt,1.2,1.5),mouth:'sad',sob:.5});pen0=[true,k===9&&lt>1.2?.0:.5,tp,true,0];
    if(k===9){cardH='<b>BEARS 21 · PACKERS 19</b><s>ANOTHER GIFT FOR CHICAGO</s>';cardC='lost';if(lt<1.25)camWide(lt,0,-.3);else{const u=lt-1.25;fan.hands.r.getWorldPosition(hv);cam.position.set(hv.x+.35-u*.1,hv.y+.75,hv.z+2.6-u*.25);cam.lookAt(hv.x-.35,hv.y+.55,hv.z)}}
    else{cardH='';cardC='';camWide(lt,.2,0)}
  }
  tears.forEach(m=>m.visible=false);if(k===8&&lt>2.2&&lt<3.3){fan.head.getWorldPosition(hv);tears.forEach((m,i)=>{const s=i%2?1:-1,ph=((lt*1.6+i*.37)%1);m.visible=true;m.position.set(hv.x+s*.13*fan.k,hv.y-.05-ph*.55,hv.z+.36*fan.k);m.scale.setScalar(1-ph*.4)})}setSnow(t,snowOn);holdPen(fan,...pen0);if(k===9&&lt>1.25){const u=lt-1.25;fan.head.getWorldPosition(hv);BF1.root.visible=false;BF2.root.visible=false;gift.visible=false;pen.position.set(hv.x+.3,hv.y-.13,hv.z+.25);pen.rotation.set(0,0,.04*Math.sin(t*3));cam.position.set(hv.x-.05,hv.y+.25,hv.z+5.4-u*.3);cam.lookAt(hv.x-.05,hv.y+.1,hv.z);cardH=''}st.update(t,k===0||k>=9||[1,2,3,4,5,6,7,8].includes(k)&&cardC==='lost'?'joy':'tense',0);
  // overlay: frame 0 headline only, then age chip, card and caption
  put(head,t<1.5?'PACKERS GIFT BEARS:<br><u>PLAYOFF SPOT</u>':'');
  put(age,'');
  if(SCAN)return cardH;let ct0=0;for(const [tc] of CHG)if(tc<=t+1e-6)ct0=tc;const showCard=cardH&&t>=1.5&&t<47.15&&(t-ct0)<1.3;put(card,showCard?cardH:'',cardC);
  const c=CAPS.find(c=>t>=c[0]&&t<c[1]);put(cap,c&&t>=1.5&&t<47.15&&!showCard?em(c[2]):'');
  end.style.opacity=t<47.15?0:Math.min(1,(t-47.15)/.15);
  R.render(S,cam)}
document.fonts.load('80px Anton').then(()=>document.fonts.ready).then(()=>{SCAN=true;let p=null;for(let i=0;i<=Math.round(DUR*30);i++){const t=i/30,c=seek(t);if(c!==p){CHG.push([t,c]);p=c}}SCAN=false;window.CHG=CHG;window.OPENER={seek,DURATION:DUR,ready:true}});
