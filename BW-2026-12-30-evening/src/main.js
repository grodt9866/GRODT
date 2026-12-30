// BENCHWARMER TEAM SLANDER: Steelers (Dec 30, 2026 evening). THE CAST look, 2026 season only, one adult fan. window.OPENER.seek(t)
import * as T from 'three'; import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {person,ease,pop,tex,txt} from './people.js'; import {stadium} from './stadium.js'; import CAPS from './caps.json';
const W=1080,H=1920,R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H);document.getElementById('gl').appendChild(R.domElement);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.95;
const S=new T.Scene(),cam=new T.PerspectiveCamera(31,W/H,.1,200);S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.35;
const TM={PIT:{a:'#101820',b:'#FFB612',c:'#ffffff',city:'PITTSBURGH',helmet:'#101820'},CAR:{a:'#0085CA',b:'#101820',c:'#ffffff',city:'CAROLINA',helmet:'#BFC0BF'},
 NE:{a:'#002244',b:'#C60C30',c:'#B0B7BC',city:'NEW ENGLAND',helmet:'#B0B7BC'},CLE:{a:'#311D00',b:'#FF3C00',c:'#ffffff',city:'CLEVELAND',helmet:'#FF3C00'},
 CIN:{a:'#FB4F14',b:'#000000',c:'#ffffff',city:'CINCINNATI',helmet:'#FB4F14'},JAX:{a:'#006778',b:'#D7A22A',c:'#ffffff',city:'JACKSONVILLE',helmet:'#101820'},
 BAL:{a:'#241773',b:'#000000',c:'#9E7C0C',city:'BALTIMORE',helmet:'#000000'}};
const st=stadium(S,TM.PIT);
const SK='#e0a878',fan=person(S,{...TM.PIT,num:'86',age:'adult',hat:'beanie',seed:5,skin:SK});
const P={};for(const k of Object.keys(TM))P[k]=person(S,{...TM[k],num:k==='PIT'?'7':'00',age:'player',seed:k.length*3+k.charCodeAt(0)%7});
const P2={CAR:person(S,{...TM.CAR,num:'21',age:'player',seed:31}),CAR3:person(S,{...TM.CAR,num:'54',age:'player',seed:35}),NE:person(S,{...TM.NE,num:'91',age:'player',seed:32}),CLE:person(S,{...TM.CLE,num:'4',age:'player',seed:33}),PITK:person(S,{...TM.PIT,num:'9',age:'player',seed:34}),PIT2:person(S,{...TM.PIT,num:'15',age:'player',seed:36})};
const PF1=person(S,{...TM.PIT,num:'43',age:'dad',hat:'none',seed:12,skin:'#b9774c'}),CF1=person(S,{...TM.CAR,num:'1',age:'adult',seed:11,skin:'#f0c29a'});
const ALL=[fan,...Object.values(P),...Object.values(P2),PF1,CF1];
const M=(c,x={})=>new T.MeshStandardMaterial({color:c,roughness:.6,...x});
const mkBall=()=>{const g=new T.Group(),b=new T.Mesh(new T.SphereGeometry(.12,24,16),M('#7a3e1d'));b.scale.set(1.6,1.6,2.8);b.castShadow=true;g.add(b);const l=new T.Mesh(new T.BoxGeometry(.03,.012,.14),M('#ffffff'));l.position.y=.118;g.add(l);S.add(g);return g};
const balls=[0,1,2,3,4].map(mkBall);
const flagTex=rip=>tex(512,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.beginPath();g.moveTo(0,0);g.lineTo(w,h*.5);g.lineTo(0,h);if(rip){g.lineTo(0,h*.72);g.lineTo(w*.36,h*.62);g.lineTo(w*.22,h*.5);g.lineTo(0,h*.42)}g.closePath();g.fillStyle='#101820';g.fill();g.lineWidth=14;g.strokeStyle='#FFB612';g.stroke();txt(g,'PITTSBURGH',w*.36,h*.5,52,'#FFB612',null,0,w*.52)});
let T0=flagTex(false),T1=flagTex(true);const pen=new T.Group();S.add(pen);
const stick=new T.Mesh(new T.CylinderGeometry(.02,.02,1.05,8),M('#d8c49c'));stick.position.y=.42;pen.add(stick);
const flag=new T.Mesh(new T.PlaneGeometry(.66,.33),new T.MeshStandardMaterial({map:T0,transparent:true,alphaTest:.5,side:T.DoubleSide,roughness:.8}));flag.position.set(-.33,.78,0);pen.add(flag);
const TAPES=[[-.2,.05,.4],[-.42,-.04,-.5],[-.12,-.07,.1],[-.5,.06,.7],[-.3,-.02,-.2],[-.08,.08,-.6],[-.36,.1,.3],[-.24,-.1,.9]].map(([x,y,r])=>{const m=new T.Mesh(new T.PlaneGeometry(.2,.06),M('#e6e1d6',{side:T.DoubleSide}));m.position.set(x,.78+y,.006);m.rotation.z=r;pen.add(m);return m});
const roll=new T.Mesh(new T.TorusGeometry(.07,.035,10,20),M('#e6e1d6'));S.add(roll);
// umbrella-less rain hood: a big gold poncho cone for Jacksonville
const poncho=new T.Mesh(new T.ConeGeometry(.55,1.0,24,1,true),M('#FFB612',{side:T.DoubleSide,transparent:true,opacity:.55}));S.add(poncho);
// halftime clock board (Cincinnati): a small stand-alone board on the field
const hbT=tex(512,256,(g,w,h)=>{g.fillStyle='#0b0d12';g.fillRect(0,0,w,h);g.strokeStyle='#FB4F14';g.lineWidth=14;g.strokeRect(7,7,w-14,h-14);txt(g,'HALFTIME',w/2,62,56,'#ffd21f',null,0,w*.9);txt(g,'CIN 24',w/2,132,70,'#ffffff',null,0,w*.9);txt(g,'PIT 3',w/2,202,70,'#ffffff',null,0,w*.9)});
const hb=new T.Group();{const s=new T.Mesh(new T.PlaneGeometry(1.5,.75),new T.MeshBasicMaterial({map:hbT}));s.position.y=2.35;hb.add(s);for(const x of[-.55,.55]){const p=new T.Mesh(new T.CylinderGeometry(.03,.03,2.0,8),M('#444'));p.position.set(x,1.0,-.02);hb.add(p)}}S.add(hb);
const ui=document.getElementById('ui'),mk=(id)=>{const d=document.createElement('div');d.id=id;ui.appendChild(d);return d};const head=mk('head'),age=mk('age'),card=mk('card'),cap=mk('cap');const end=document.getElementById('end');
let last={};const put=(el,html,cls='')=>{const k=html+cls;if(last[el.id]===k)return;last[el.id]=k;el.innerHTML=html;el.className=cls;el.style.display=html?'block':'none'};
const em=s=>s.split(' ').map(w=>w.includes('-')?'<span style="white-space:nowrap">'+w+'</span>':w).join(' ').replace(/(\d+)(?![^<]*>)/g,'<em>$1</em>');
const L=[0,5.492,12.737,20.795,26.914,33.722,42.603],DUR=52.4,END=50.0;
const WK=['','WEEK 2','WEEK 4','WEEK 10','WEEK 14','WEEK 15','WEEK 16'];
const V=(x,y,z)=>new T.Vector3(x,y,z),hv=V(0,0,0),hv2=V(0,0,0);
const arc=(a,b,u,h)=>V(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+h*4*u*(1-u),a[2]+(b[2]-a[2])*u);
const mid=p=>{p.hands.r.getWorldPosition(hv);p.hands.l.getWorldPosition(hv2);return hv.clone().add(hv2).multiplyScalar(.5)};
const cl=x=>Math.max(0,Math.min(1,x));
function camWide(u,side=0,cx=0){cam.position.set(side*2.6+u*.14,1.55,13.2-u*.3);cam.lookAt(cx-.1,1.3,0)}
function camMed(u,p,k,side=-1){const h=2.25*k,d=2.6*h+.6,Hh=.5547*d,ly=h-.1354*Hh;cam.position.set(p[0]+side*.7*k+u*.08*side,ly+.2*k,p[2]+d-u*.18);cam.lookAt(p[0],ly,p[2])}
function camAt(u,pos,look,dz=.2){cam.position.set(pos[0]+u*.1,pos[1],pos[2]-u*dz);cam.lookAt(look[0],look[1],look[2])}
function holdPen(f,on,droop=0,tapes=0,ripped=false,sway=0){pen.visible=on;if(!on)return;f.hands.r.getWorldPosition(hv);pen.position.copy(hv);pen.scale.setScalar(Math.max(.55,f.k));pen.rotation.set(0,f.root.rotation.y,-.12+droop*1.25+sway);flag.material.map=ripped?T1:T0;TAPES.forEach((m,i)=>m.visible=i<tapes)}
const recol=k=>{if(last.col!==k){last.col=k;const c=TM[k];st.recolor(c.a,c.b,c.c)}};
const jumpy=(t,a,f=5.6,h=.6)=>t>a?Math.abs(Math.sin((t-a)*f))*h:0;
// a pass from a to defender d: ball i leaves at a0, lands at a1, then stays in his hands
function pick(i,lt,a0,a1,from,d,h=.7){if(lt<a0)return;const b=balls[i];b.visible=true;const tg=mid(d);if(lt<a1)b.position.copy(arc(from,[tg.x,tg.y,tg.z],(lt-a0)/(a1-a0),h));else b.position.copy(tg).add(V(0,.05,.08));b.rotation.set(0,1.2,lt<a1?lt*14:1.57)}
function seek(t){
  let k=0;while(k<L.length-1&&t>=L[k+1])k++;const lt=t-L[k];
  ALL.forEach(p=>p.root.visible=false);balls.forEach(b=>b.visible=false);roll.visible=false;poncho.visible=false;hb.visible=false;
  const show=(p,q)=>{p.root.visible=true;p.act(t,q)};
  let FP=[1.15,0,.75],pen0=[true,0,0,false,0],cardH='',cardC='',mood='tense',rain=0,tearOn=false;
  if(k===0){recol('PIT');mood='sad';
    if(t<1.5){// frame 0: tight, already collapsing; Carolina #21 catches the pick right behind him
      show(P2.CAR,{x:.2,z:-1.3,ry:.15,pose:t<.45?'stand':'carry',from:'stand',u:ease(t,.35,.5),jump:jumpy(t,.5,5.6,.4)});
      const q={pose:'headhold',from:'freeze',u:.35+.65*ease(t,0,.6),sob:1,sit:ease(t,.2,1.5)*.35,shock:.8};show(fan,{x:FP[0],z:FP[2],ry:-.3,...q});pen0=[true,1.0+ease(t,0,1.2)*.3,0,false,Math.sin(t*5)*.08];
      pick(0,t,-.15,.45,[2.4,2.8,-.4],P2.CAR,.3);const u=t;cam.position.set(FP[0]-.55+u*.12,2.05-u*.05,FP[2]+4.6-u*.35);cam.lookAt(FP[0]-.45,1.95,FP[2]-.6)}
    else if(t<3.0){mood='sad';const D=[P.CAR,P2.CAR,P2.CAR3];show(P.CAR,{x:-1.4,z:-.8,ry:.4,pose:t<1.9?'stand':'carry',from:'stand',u:ease(t,1.8,1.9),jump:jumpy(t,1.9,5.4,.4)});
      show(P2.CAR,{x:-.2,z:-1.3,ry:.1,pose:t<2.3?'stand':'carry',from:'stand',u:ease(t,2.2,2.3),jump:jumpy(t,2.3,5.2,.4)});show(P2.CAR3,{x:1.0,z:-1.0,ry:-.3,pose:t<2.7?'stand':'carry',from:'stand',u:ease(t,2.6,2.7),jump:jumpy(t,2.7,5.0,.4)});
      show(P.PIT,{x:-2.3,z:.5,ry:1.1,pose:'throw',from:'stand',u:.5+.5*Math.sin((t-1.5)*10)});
      [1.9,2.3,2.7].forEach((a,i)=>pick(i+1,t,a-.4,a,[-2.1,2.0,.5],D[i],.6));cam.position.set(.5+(t-1.5)*.1,2.8,12.0-(t-1.5)*.4);cam.lookAt(-.6,1.2,-.6)}
    else{mood='joy';const q={pose:'slump',from:'headhold',u:pop(t,3.0,3.4),sob:1,sit:ease(t,3.0,3.6),mouth:'sad'};show(fan,{x:FP[0],z:FP[2],ry:-.3,...q});pen0=[true,.7,0,false,0];
      show(CF1,{x:-.75,z:-.2,ry:.3,pose:'cheer',jump:jumpy(t,3.0,5.6,.6)});cardH='<b>PANTHERS 16 · STEELERS 6</b><s>5 INTERCEPTIONS · IN PITTSBURGH</s>';cardC='lost';
      if(t<4.3)camMed(t-3.0,FP,1.05,1);else camWide(t-4.3,-.2,-.1)}
  }
  if(k===1){recol('NE');const sacks=[2.05,2.55,3.05,3.5],strip=4.2;
    if(lt<2.0){mood='tense';show(fan,{x:FP[0],z:FP[2],ry:-.3,pose:'cheer',jump:jumpy(lt,0,5.2,.3)});pen0=[true,0,0,false,Math.sin(lt*7)*.12];show(P.NE,{x:-1.2,z:-.8,ry:.35,pose:'crossed'});camWide(lt,.4,-.2)}
    else if(lt<5.9){mood='joy';// sacked again and again, then the ball pops out and goes the other way
      const n=sacks.filter(a=>lt>a).length,down=n>0?Math.max(0,1-Math.abs(lt-sacks[n-1]-.22)/.22):0;
      show(P.PIT,{x:-.5,z:-.4,ry:.7,pose:lt<strip?(down>.3?'slump':'freeze'):'slump',from:'freeze',u:lt<strip?1:pop(lt,strip,strip+.3),shock:1,sit:lt<strip?down:1});
      show(P2.NE,{x:-.5+.55+.35*(1-down),z:-.55,ry:-1.2,pose:lt<strip?'carry':'cheer',jump:lt<strip?down*.25:0});
      if(lt>strip-.1){const b=balls[0];b.visible=true;const u=cl((lt-strip+.1)/1.7);show(P.NE,{x:-.3+u*2.4,z:.1,ry:1.4,pose:'carry',walk:1,pace:14});if(lt<strip+.25)b.position.copy(arc([-.4,.9,-.2],[-.3,.3,.1],(lt-strip+.1)/.35,.5));else b.position.copy(mid(P.NE)).add(V(0,.05,.08));b.rotation.set(0,1.57,0)}
      if(lt<strip)camAt(lt-2.0,[.6,2.0,9.2],[-.5,1.0,-.5]);else{cam.position.set(-.2+(lt-strip)*.9,2.1,10.4);cam.lookAt(-.1+(lt-strip)*1.2,1.0,0)}}
    else{mood='joy';const r=lt<6.15?{pose:'freeze',from:'cheer',u:ease(lt,5.9,6.0),shock:1}:{pose:'facepalm',from:'freeze',u:pop(lt,6.15,6.5),sob:1};show(fan,{x:FP[0],z:FP[2],ry:-.3,...r});pen0=[true,lt>6.15?.7:.1,0,lt>6.3,0];camMed(lt-5.9,FP,1.2,-1)}
  }
  if(k===2){recol('CLE');const kick=2.3,hm=6.3,hmC=6.95;
    if(lt<2.2){mood='tense';show(fan,{x:FP[0],z:FP[2],ry:-.3,pose:'cheer',jump:jumpy(lt,0,5.4,.35)});pen0=[true,0,0,true,Math.sin(lt*7)*.12];show(PF1,{x:-.4,z:-.6,ry:.2,pose:'cheer',jump:jumpy(lt,.1,5,.3)});camMed(lt,FP,1.05,1)}
    else if(lt<4.5){mood='joy';show(P.CLE,{x:-.3,z:-.2,ry:Math.PI*.95,pose:'stand',walk:lt<kick?.6:0,x:-.3+Math.min(lt,kick)*.05});if(lt>kick){const b=balls[0];b.visible=true;const u=cl((lt-kick)/1.6);b.position.copy(arc([-.3,.3,-.6],[.1,4.6,-16],u,3.2));b.rotation.set(lt*10,0,0)}
      cam.position.set(.9-(lt-2.2)*.15,1.7,7.4);cam.lookAt(-.2,1.8,-6)}
    else if(lt<6.1){mood='tense';const r=lt<4.75?{pose:'freeze',from:'cheer',u:ease(lt,4.5,4.6),shock:1}:{pose:'pray',from:'freeze',u:pop(lt,4.75,5.1)};show(fan,{x:FP[0],z:FP[2],ry:-.3,...r});pen0=[true,-.6,0,true,0];camMed(lt-4.5,FP,1.25,-1)}
    else{mood='joy';show(P.PIT,{x:-1.9,z:-.2,ry:1.0,pose:'throw',from:'stand',u:ease(lt,6.1,hm)});show(P2.CLE,{x:.6,z:-1.6,ry:-1.0,pose:lt<hmC?'stand':'cheer',from:'stand',u:pop(lt,hmC,hmC+.25),jump:jumpy(lt,hmC,5.5,.5)});
      pick(0,lt,hm,hmC,[-1.75,2.1,-.3],P2.CLE,2.2);cam.position.set(-.2+(lt-6.1)*.2,2.2,10.4-(lt-6.1)*.4);cam.lookAt(-.4,1.9,-1)}
  }
  if(k===3){recol('CIN');
    if(lt<2.1){mood='joy';show(P.CIN,{x:.4,z:-.9,ry:-.3,pose:'cheer',jump:jumpy(lt,0,5.5,.55)});show(fan,{x:.95,z:.9,ry:-.5,pose:'crossed',mouth:'sad'});pen0=[true,.5,1,true,0];cam.position.set(.3+lt*.12,1.8,8.6-lt*.2);cam.lookAt(-.2,1.6,-1)}
    else if(lt<4.4){mood='sad';const wx=FP[0]-(lt-2.1)*.9;show(fan,{x:wx,z:.4,ry:-1.5,pose:'hold',walk:1,mouth:'sad'});pen0=[true,1.05,1,true,Math.sin(lt*6)*.06];camAt(lt-2.1,[1.2,1.5,7.8],[wx,1.0,.4],.1)}
    else{mood='joy';show(P.CIN,{x:-1.2,z:-.7,ry:.4,pose:'cheer',jump:jumpy(lt,4.4,5.6,.6)});show(P2.CAR,{x:-9,z:-9});P2.CAR.root.visible=false;
      show(fan,{x:FP[0],z:FP[2],ry:-.3,pose:'slump',sit:ease(lt,4.4,4.9),mouth:'sad',sob:1});pen0=[true,.8,1,true,0];tearOn=lt>5.0;camMed(lt-4.4,FP,1.1,1)}
  }
  if(k===4){recol('JAX');rain=.8;const kk=[1.85,2.45,3.05];
    if(lt<1.8){mood='tense';show(fan,{x:FP[0],z:FP[2],ry:-.3,pose:'crossed',mouth:'sad'});pen0=[true,.6,2,true,0];fan.head.getWorldPosition(hv);poncho.position.set(hv.x,hv.y-.25,hv.z);camWide(lt,.2,-.2)}
    else if(lt<3.5){mood='tense';show(P2.PITK,{x:-.4,z:-.4,ry:Math.PI*.97,pose:'stand'});kk.forEach((a,i)=>{if(lt>a){const b=balls[i];b.visible=true;const u=cl((lt-a)/.9);b.position.copy(arc([-.35,.3,-.6],[.4*(i-1),4.0,-13],u,2.4));b.rotation.set(lt*10,0,lt*3)}});
      cam.position.set(1.0-(lt-1.8)*.1,1.8,7.6);cam.lookAt(-.3,1.7,-4)}
    else if(lt<5.1){mood='joy';const x=-2.2+(lt-3.5)*2.4;show(P.JAX,{x,z:-.2,ry:1.4,pose:'carry',walk:1,pace:14});balls[3].visible=true;balls[3].position.copy(mid(P.JAX)).add(V(0,.05,.08));balls[3].rotation.set(0,1.57,0);
      show(P2.CAR,{x:-9,z:-9});P2.CAR.root.visible=false;cam.position.set(x*.6,1.5,6.8);cam.lookAt(x,1.1,-.2)}
    else{mood='joy';const r=lt<5.3?{pose:'freeze',from:'crossed',u:ease(lt,5.1,5.2),shock:1}:{pose:'shrug',from:'freeze',u:pop(lt,5.3,5.7),mouth:'sad'};show(fan,{x:FP[0],z:FP[2],ry:-.3,...r});pen0=[true,.8,2,true,0];
      fan.head.getWorldPosition(hv);poncho.position.set(hv.x,hv.y-.25,hv.z);show(P.JAX,{x:-1.25,z:-.8,ry:.4,pose:'cheer',jump:jumpy(lt,5.1,5.5,.5)});camMed(lt-5.1,FP,1.15,-1)}
  }
  if(k===5){recol('PIT');const fails=[.35,1.15,1.95,2.75,3.5];
    if(lt<4.0){mood='joy';// the Ravens keep failing on third down; the fan laughs at them
      show(P.BAL,{x:-1.3,z:-.4,ry:.9,pose:'throw',from:'stand',u:.5+.5*Math.sin(lt*8)});fails.forEach((a,i)=>{if(lt>a&&i<5){const b=balls[i],u=cl((lt-a)/.55);b.visible=lt<a+1.2;{const h0=mid(P.BAL);b.position.copy(arc([h0.x+.25,h0.y+.1,h0.z+.2],[-.2+i*.15,.12,-.6],u,.6))};b.rotation.set(lt*12,i,0)}});
      show(fan,{x:FP[0],z:FP[2],ry:-.3,pose:'cheer',jump:jumpy(lt,0,6,.3),mouth:'joy'});pen0=[true,-.3,3,true,Math.sin(lt*8)*.15];
      if(lt<2.1)camWide(lt,.1,-.2);else camAt(lt-2.1,[.4,1.9,8.4],[-.1,1.2,-.3])}
    else if(lt<7.0){mood='tense';const r=lt<4.35?{pose:'freeze',from:'cheer',u:ease(lt,4.0,4.12),shock:1}:{pose:'headhold',from:'freeze',u:pop(lt,4.35,4.7),shock:.6};show(fan,{x:FP[0],z:FP[2],ry:-.3,...r});pen0=[true,.4,3,true,0];
      if(lt<5.5)camMed(lt-4.0,FP,1.2,-1);else{fan.head.getWorldPosition(hv);const u=lt-5.5;cam.position.set(hv.x+.05,hv.y+.2,hv.z+4.6-u*.3);cam.lookAt(hv.x,hv.y+.05,hv.z)}}
    else{mood='sad';show(P.BAL,{x:-1.2,z:-.8,ry:.4,pose:'shrug'});show(P.PIT,{x:-.1,z:-1.1,ry:.1,pose:'shrug'});show(fan,{x:FP[0],z:FP[2],ry:-.3,pose:'slump',sit:ease(lt,7.0,7.5),mouth:'sad'});pen0=[true,.7,3,true,0];
      cardH='<b>RAVENS 13 · STEELERS 13</b><s>RAVENS: 0-FOR-13 ON THIRD DOWN</s>';cardC='lost';camWide(lt-7.0,.2,-.2)}
  }
  if(k===6){recol('PIT');
    if(t<44.8){mood='sad';const D=[P.CAR,P2.CAR,P2.CAR3,CF1];const xs=[-1.6,-.6,.4,1.3];
      show(P.PIT,{x:-2.4,z:.5,ry:1.1,pose:'throw',from:'stand',u:.5+.5*Math.sin((t-42.6)*9)});
      D.forEach((p,i)=>show(p,{x:xs[i],z:-1.1+(i%2)*.4,ry:-.4-.1*i,pose:t<43.0+i*.45?'stand':'carry',from:'stand',u:ease(t,42.9+i*.45,43.0+i*.45),jump:jumpy(t,43.0+i*.45,5.4,.4)}));
      [0,1,2,3].forEach(i=>pick(i,t,42.65+i*.45,43.0+i*.45,[-2.2,2.0,.5],D[i],.6));
      const u=t-42.6;cam.position.set(3.6-u*.25,1.25,8.2-u*.2);cam.lookAt(-.4,1.3,-.6)}
    else if(t<45.9){mood='sad';// two different quarterbacks: #7 then #15, both into blue mitts
      const q2=t>=45.35;show(q2?P2.PIT2:P.PIT,{x:-1.0,z:.2,ry:1.0,pose:'throw',from:'stand',u:ease(t,q2?45.35:44.8,q2?45.6:45.05)});
      show(P2.CAR3,{x:.75,z:-.8,ry:-1.0,pose:t<(q2?45.75:45.25)?'stand':'carry',from:'stand',u:ease(t,q2?45.65:45.15,q2?45.75:45.25),jump:jumpy(t,q2?45.75:45.25,5.4,.4)});
      pick(4,t,q2?45.45:44.9,q2?45.75:45.25,[-.85,2.0,.2],P2.CAR3,.7);
      cam.position.set(-.1+(t-44.8)*.1,1.9,8.6-(t-44.8)*.3);cam.lookAt(-.1,1.4,-.3)}
    else if(t<48.5){mood='tense';rain=.5;const tp=t<46.6?3:t<47.0?5:t<47.5?7:8;show(fan,{x:FP[0],z:FP[2],ry:-.45,pose:'hold',sit:1,mouth:'sad'});pen0=[true,-.4,tp,true,0];
      fan.head.getWorldPosition(hv);if(t<47.2)camMed(t-45.9,FP,1.0,1);else{const u=t-47.2;cam.position.set(hv.x-.05,hv.y+.25,hv.z+5.2-u*.3);cam.lookAt(hv.x-.05,hv.y+.1,hv.z)}}
    else{mood='joy';cardH='<b>SEND THIS TO A STEELERS FAN</b>';cardC='send';show(fan,{x:FP[0],z:FP[2],ry:-.45,pose:'hold',sit:1,mouth:'sad'});pen0=[true,-.4,8,true,Math.sin(t*3)*.05];show(CF1,{x:-.75,z:-.1,ry:.25,pose:'cheer',jump:jumpy(t,48.5,5.6,.7)});camWide(t-48.5,-.3,-.2)}
  }
  balls.forEach(b=>{});
  const tears=[];if(tearOn){}
  if(!fan.root.visible)pen0=[false];holdPen(fan,...pen0);if(k===6&&t>=45.9&&t<48.5){fan.hands.l.getWorldPosition(hv2);roll.visible=true;roll.position.copy(hv2).add(V(0,.02,.12));roll.rotation.set(1.2,t*2,0);}
  st.update(t,mood,rain);
  put(head,t<1.5?'5 PICKS<br><u>AT HOME</u>':'');
  put(age,t>=1.5&&k>=1&&t<48.5?WK[k]:'');
  put(card,(cardH&&t>=1.5&&t<END)?cardH:'',cardC);
  const c=CAPS.find(c=>t>=c[0]&&t<c[1]);put(cap,c&&t>=1.5&&t<END&&!cardH?em(c[2]):'');
  end.style.opacity=t<END?0:Math.min(1,(t-END)/.15);
  R.render(S,cam)}
document.fonts.load('80px Anton').then(()=>document.fonts.ready).then(()=>{T0=flagTex(false);T1=flagTex(true);window.OPENER={seek,DURATION:DUR,ready:true}});
