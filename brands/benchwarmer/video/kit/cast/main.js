// EXAMPLE SCENE: copy the folder, then write your own beats in seek(). Same contract as every Benchwarmer render: window.OPENER.seek(t)
import * as T from 'three'; import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'; import {person,ease,pop} from './people.js'; import {stadium} from './stadium.js';
const W=innerWidth,H=innerHeight,R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H);document.getElementById('gl').appendChild(R.domElement);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.92;
const S=new T.Scene(),cam=new T.PerspectiveCamera(31,W/H,.1,200);S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.35;
const JETS={a:'#125740',b:'#ffffff',c:'#ffffff',city:'NEW YORK'},st=stadium(S,JETS);
const kid=person(S,{...JETS,num:'16',age:'kid',seed:1}),teen=person(S,{...JETS,num:'16',age:'teen',hat:'none',seed:2,skin:'#c97f4e'}),dad=person(S,{...JETS,num:'16',age:'dad',seed:3}),old=person(S,{...JETS,num:'16',age:'old',hat:'none',seed:4}),qb=person(S,{...JETS,num:'0',age:'player',seed:5,skin:'#7a4a2e'});
const ALL=[[kid,-1.12,.9],[teen,-.72,-1.3],[dad,-.12,.3],[old,.98,.5],[qb,.72,-1.5]];
function seek(t){const joy=t>=.8&&t<2,sad=t>=2.45;st.board(t<.8?'KICK IS UP':joy?"IT'S GOOD!":'FLAG',t<2?'':'ON THE PLAY',joy?'#7dff6a':'#ffd21f');st.update(t,t<.8?'tense':joy?'joy':'sad',ease(t,2.5,3));
  ALL.forEach(([p,x,z],i)=>{const d=i*.05,j=t>.86&&t<2?Math.max(0,Math.sin(Math.PI*(((t-.86+d)%.56)/.56))):0;const q={x,z,ry:-x*.12,look:t<.8?Math.sin(t*4+i)*.5:0};
    p.act(t,t<.8?{...q,pose:'pray'}:t<2?{...q,pose:'cheer',from:'pray',u:pop(t,.8+d,1.05+d),jump:j*.55}:t<2.45?{...q,pose:'freeze',from:'cheer',u:ease(t,2,2.12),shock:1}:{...q,pose:['headhold','facepalm','headhold','shrug','slump'][i],from:'freeze',u:pop(t,2.45+d,2.85+d),sob:1})});
  cam.position.set(-.2+t*.08,1.35,11.2);cam.lookAt(0,2.05,0);R.render(S,cam)}
document.fonts.load('40px Anton').then(()=>{window.OPENER={seek,DURATION:4.2,ready:true}});
