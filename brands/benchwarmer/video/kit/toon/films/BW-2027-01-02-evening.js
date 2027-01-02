// BW-2027-01-02-evening: True Story, the Snowplow Game (Patriots 3, Dolphins 0, Dec 12, 1982). Insert before the player in scenes.js.
// Look: tractor brush close-up opening, grounds-crew shed in a snowstorm, snow light, camera follows beside the tractor, faded 1982 film grade.
// Generic jerseys, no real numbers tied to a real player, no logos. Tractor is a generic green machine with a brush (no brand marks).
const CAP=`<ellipse cx="0" cy="-104" rx="62" ry="17" fill="#fff" stroke="#b9c8d6" stroke-width="4"/>`;
const NEP={hc:'#ffffff',hs:'#0a2a66',shirt:'#c8102e',trim:'#fff',stripes:1,pants:'#fff',skin:'#d9a57c',num:88,extra:CAP};   // Patriots 1982 red
const MIA={hc:'#ffffff',hs:'#f26a24',shirt:'#008e97',trim:'#fff',stripes:1,pants:'#fff',skin:'#7a4a2e',num:63,extra:CAP};
// heavy snow: a white haze over the stands and soft drifts in front (world layer, drawn before people)
const haze=`<rect x="-10" y="600" width="1420" height="740" fill="#fff" opacity=".28"/>`;
const drifts=y=>[[-40,260],[300,200],[620,240],[980,210],[1300,260]].map(([x,w],i)=>`<path d="M${x-w} ${y+60} Q${x} ${y-50-i%2*20} ${x+w} ${y+60}Z" fill="#fdfeff" stroke="#b9c8d6" stroke-width="5"/>`).join('');   // Dolphins aqua
const CREW={hat:'beanie',hc:'#3a3f46',hs:'#c98a2a',shirt:'#6b5232',trim:'#c98a2a',stripes:0,num:'',pants:'#39424c',skin:'#e0ad83'}; // grounds crew work coat
const flakes=(t,n=70,sp=260,big=1)=>[...Array(n)].map((_,i)=>{const x=((i*233)%1400+S(t*1.3+i)*40+t*60)%1400,y=((i*271)%2000+t*(sp+(i%5)*40))%2000-40;return `<circle cx="${x}" cy="${y}" r="${(5+i%4*3)*big}" fill="#fff" opacity="${.55+(i%3)*.15}"/>`}).join('');
// 1982 film grade: warm fade + soft vignette + a little flicker, on the UI layer over the picture (never over the captions: drawn first)
const grain=t=>[...Array(26)].map((_,i)=>{const r=((i*7919+Math.floor(t*24)*104729)%10007)/10007;return `<rect x="${(r*1080)|0}" y="${((r*7.3%1)*1920)|0}" width="3" height="${40+(i%5)*30}" fill="#3a2a1a" opacity=".22"/>`}).join('');
const old=t=>`<rect width="1080" height="1920" fill="#c9a066" opacity=".16"/>`+grain(t);
const grade=t=>`<rect width="1080" height="1920" fill="#d9b98a" opacity="${.13+.02*S(t*37)}"/><radialGradient id="vg"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient><rect width="1080" height="1920" fill="url(#vg)"/>`;
// the tractor, side view, facing right. b = brush spin angle; d = driver svg (seated person) or ''
const tractor=(x,y,s,b,d='',o={})=>{const g='#2f7d3a',dk='#1f5a28';let m=`<g transform="translate(${x},${y}) scale(${s*(o.flip||1)},${s})">`;
 m+=`<path d="M-250 -150 V-230" stroke="#111" stroke-width="22" stroke-linecap="round"/><path d="M-250 -150 V-230" stroke="#555" stroke-width="12" stroke-linecap="round"/>`; // exhaust
 m+=rc(-300,-150,330,120,g,18,8)+rc(-300,-150,330,26,dk,10,0)+rc(-60,-300,110,170,'#7fb7d9',10,8)+rc(-68,-312,126,22,g,8,7); // hood + cab glass
 m+=(d?`<g transform="translate(-10,-250)">${d}</g>`:'');
 m+=rc(-10,-130,170,70,g,12,8); // seat deck
 // front brush arm and spinning brush
 m+=`<path d="M20 -70 L230 -40" stroke="#111" stroke-width="26" stroke-linecap="round"/><path d="M20 -70 L230 -40" stroke="#c98a2a" stroke-width="15" stroke-linecap="round"/>`;
 m+=`<g transform="translate(260,-20)"><circle r="92" fill="#8a6a3a" stroke="#111" stroke-width="8"/>`+[...Array(12)].map((_,i)=>{const a=(b+i*30)*Math.PI/180;return `<path d="M${Math.cos(a)*26} ${Math.sin(a)*26} L${Math.cos(a)*104} ${Math.sin(a)*104}" stroke="#2b2014" stroke-width="12" stroke-linecap="round"/>`}).join('')+`<circle r="24" fill="#c98a2a" stroke="#111" stroke-width="7"/></g>`;
 // wheels
 for(const[wx,wr]of[[-220,118],[-10,70]])m+=`<g transform="translate(${wx},${-wr+70})">${ci(0,0,wr,'#222',9)}${ci(0,0,wr*.5,'#8e969e',7)}${[0,60,120].map(a=>`<path d="M${Math.cos((a+b*.6)*Math.PI/180)*wr*.5} ${Math.sin((a+b*.6)*Math.PI/180)*wr*.5} L${-Math.cos((a+b*.6)*Math.PI/180)*wr*.5} ${-Math.sin((a+b*.6)*Math.PI/180)*wr*.5}" stroke="#111" stroke-width="7"/>`).join('')}</g>`;
 return m+'</g>'};
const spray=(x,y,t,n=18,k=1)=>[...Array(n)].map((_,i)=>{const q=((t*2.4+i/n)%1),a=-.9+(i%6)*.32;return `<circle cx="${x+Math.cos(a)*q*420*k}" cy="${y+Math.sin(a)*q*300*k-q*(1-q)*260*k}" r="${(10+i%4*5)*(1-q*.5)*k}" fill="#fff" opacity="${1-q}" stroke="#c9d6e0" stroke-width="3"/>`}).join('');
// arms tucked behind the coat (no hands on screen: a skin ball on a fist read as a thumbs-up), a dark steering wheel in front
const driver=(m='smug',look=[1,0])=>person({...CREW,x:0,y:0,s:.62,mood:m,look,armsBack:1,L:[-40,210],R:[40,210],eL:[-70,180],eR:[70,180]})+`<g transform="translate(95,95) rotate(-25)"><ellipse rx="52" ry="18" fill="none" stroke="#111" stroke-width="16"/><ellipse rx="52" ry="18" fill="none" stroke="#3a3f46" stroke-width="7"/></g>`;
BG.shed=()=>{let b=rc(0,0,1400,1920,'#5a4a3a',0,0);for(let x=0;x<1400;x+=70)b+=`<path d="M${x} 0 V1420" stroke="#000" stroke-opacity=".22" stroke-width="6"/>`;
 // open roll-up door onto the snowstorm
 const[g,f]=gr([[0,'#aebccb'],[1,'#e6edf3']]);b+=g+rc(380,380,900,1040,f,6,10)+rc(360,340,940,60,'#3a2f25',6,8);for(let y=420;y<1400;y+=170)b+=`<path d="M380 ${y} q450 -30 900 0" stroke="#fff" stroke-opacity=".5" stroke-width="30" fill="none"/>`;
 b+=q('M380 1420 Q620 1330 860 1380 Q1080 1320 1280 1400 V1420Z','#fff',5);
 b+=rc(60,520,220,26,'#8a6a3a',4,5)+rc(80,560,26,120,'#8e969e',4,4)+rc(150,560,26,160,'#8e969e',4,4)+rc(60,880,240,30,'#8a6a3a',4,5)+ci(120,850,36,'#c8102e',5)+ci(220,850,30,'#c98a2a',5); // tool shelf, cans
 let m=rc(-10,1420,1420,520,'#6e6a64',0,0)+q('M380 1420 L1280 1420 L1500 1940 L160 1940Z','#f2f6f9',0,'opacity=".85"');for(let y=1480;y<1920;y+=90)m+=`<path d="M0 ${y} H1400" stroke="#000" stroke-opacity=".12" stroke-width="5"/>`;return{base:b,mid:m}};
// snowed-in field at ground level, fog, no stands (the sweep happens here)
BG.snowfield=()=>{let b=sky('#8d99a6','#b7c1cb','#dfe5ea');for(let i=0;i<7;i++)b+=cloud(i*220-40,260+i%3*110,1.6,'#a3aeb9',1);b+=rc(-10,1130,1420,300,'#c9d2da',0,0)+rc(-10,1240,1420,14,'#8e969e',0,0);
 b+=`<g opacity=".32">`+q('M-20 1000 Q700 900 1420 1000 V1250 H-20Z','#59636d',0)+[...Array(44)].map((_,i)=>ci(20+(i%22)*64,1040+Math.floor(i/22)*90+(i%2)*14,22,['#c8102e','#0a2a66','#008e97','#fff'][i%4],0)).join('')+`</g>`;for(const x of[120,1280])b+=rc(x-14,760,28,500,'#59636d',4,5)+rc(x-70,720,140,60,'#e9edf0',8,6);b+=`<g opacity=".45">`+post(1060,1400,.62)+`</g>`;
 let m=rc(-10,1400,1420,540,'#f8fbfd',0,0);for(let i=0;i<9;i++)m+=q(`M${i*170-60} ${1430+i%3*30} q85 -40 170 0`,'#ffffff',0);for(const[x,y]of[[180,1480],[520,1480],[860,1480],[1200,1480]])m+=`<path d="M${x} ${y} h60" stroke="#fff" stroke-width="10"/><path d="M${x} ${y} h60" stroke="#c9d3dc" stroke-width="4"/>`;return{base:b,mid:m}};
const snowStad=o=>()=>{const r=BG.stadium({night:false,cols:['#8a939c','#c8102e','#0a2a66','#ffffff','#008e97'],wall:'#0a2a66',trim:'#c8102e',seed:82,grass:'#f6f9fb',grass2:'#eaf0f4',lines:'none',...o});r.mid=r.mid+`<path d="M-10 1322 q60 -26 120 0 q60 -26 120 0 q60 -26 120 0 q60 -26 120 0 q60 -26 120 0 q60 -26 120 0 q60 -26 120 0 q60 -26 120 0 q60 -26 120 0 q60 -26 120 0 q60 -26 120 0 q60 -26 120 0 V1340 H-10Z" fill="#fff" stroke="#b9c8d6" stroke-width="4"/>`;r.base=r.base.replace(/#3f9be0|#8fcbf2|#d8f0fb/g,m=>({'#3f9be0':'#8592a0','#8fcbf2':'#aeb9c4','#d8f0fb':'#d9e0e6'})[m]);return r};
FILMS.snow={dur:20.1,caps:[[0,' '],[1.5,'DECIDED THIS *NFL GAME*'],[2.9,'WITH A *TRACTOR*'],[4.0,' '],[6.1,'PATRIOTS AND *DOLPHINS*'],[7.6,"CAN'T *SCORE*"],[8.2,'IN A *SNOWSTORM*'],[9.2,' '],[9.85,'LATE IN THE GAME'],[10.9,'HE *DRIVES OUT*'],[11.8,'AND *SWEEPS A SPOT*'],[12.6,'FOR THE *KICKER*'],[13.6,' '],[14.3,"IT'S *GOOD*"],[15.0,'THE *PATRIOTS* WIN'],[17.4,' '],[18.15,'SEND THIS TO A'],[18.75,'*DOLPHINS* FAN']],
 shots:[
 // 0 HOOK, frame 0 already moving: the brush spinning right at the lens, snow spraying, the engine shaking
 [0,()=>BG.shed(),t=>{const b=t*420,z=mix(1.42,1.22,P(t,0,2.6,'power1.out'));return{cam:{z,x:S(t*40)*4,y:-40},w:tractor(470,1400,1.6,b,driver('smug',[1,-.2]))+spray(470+260*1.6,1400-20*1.6,t,22,1.4),
   u:grade(t)+(t<1.5?pop(540,500,bk(t,-.3,.25),txt('A PRISONER',0,-20,140,{f:'#ffd12e'})+txt('DECIDED THIS GAME',0,115,88,{f:'#fff'})):'')}}],
 // 0b wider: he rolls toward the open door, into the storm
 [2.5,()=>BG.shed(),t=>{const x=mix(560,760,P(t,0,2.1,'power1.inOut'));return{cam:cam(t,1.1,1.0,2.2),w:flakes(t,30,240,.8)+shadow(x-40,1730,380)+tractor(x,1710,1.2,t*300,driver('smug',[1,0]))+spray(x+312,1690,t,12,.9),u:grade(t)}}],
 // 1 1982: the snowed-in stadium, two players slip in the snow
 [4.6,snowStad({}),t=>{const f1=P(t,.8,1.3,'power2.in'),f2=P(t,1.5,2.0,'power2.in');return{cam:cam(t,1.14,1.04,2.5),bob:.3,
   w:haze+flakes(t,110,320,1.15)+drifts(1830)+shadow(430,1760,170)+pl({...NEP,x:430+f1*40,y:1760-384*1.05+f1*150,s:1.05,tilt:-f1*70,mood:f1>.3?'shock':'mad',look:[1,0],L:[-150,t<.8?80:-140],R:[150,t<.8?80:-160]})
    +shadow(980,1760,170)+pl({...MIA,num:90,x:980-f2*40,y:1760-384*1.05+f2*150,s:1.05,flip:-1,tilt:f2*70,mood:f2>.3?'shock':'mad',look:[1,0],L:[-150,t<1.5?80:-140],R:[150,t<1.5?80:-160]})
    +(f1>.95?spray(470,1760,t-1.3,10,.6):'')+(f2>.95?spray(950,1760,t-2,10,.6):''),
   u:grade(t)+old(t)+NUM.tiles(t,{at:.1,items:[['1982','SNOW IN FOXBOROUGH','#fff',0]]})}}],
 // 1b closer: nobody can score, a runner spins his wheels in place
 [7.2,snowStad({seed:83}),t=>{const r=run(t,4,1.1);return{cam:{...cam(t,1.34,1.22,2.4),y:60},bob:.3,w:haze+flakes(t,120,330,1.2)+drifts(1850)+shadow(700,1760,180)+pl({...NEP,x:700+S(t*9)*10,y:1760-384*1.1-r.bob*.5,s:1.1,step:r.step,tilt:6,mood:'mad',look:[1,.3],L:[-140,130],R:[120,160],inR:ball(0,-10,.8,-40)})+spray(640,1770,t,10,.5),
   u:grade(t)+old(t)+NUM.tiles(t+5,{at:0,items:[['1982','SNOW IN FOXBOROUGH','#fff',0]]})}}],
 // 2 THE SWEEP, camera beside him: the tractor holds the middle of the frame, the field slides past, a green strip opens behind the brush
 [9.8,()=>BG.snowfield(),t=>{const sl=t*260;let g='';for(let i=0;i<6;i++){const x=((i*300-sl)%1800+1800)%1800-200;g+=`<path d="M${x} 1500 L${x-120} 1920" stroke="#c9d3dc" stroke-width="14"/>`}
   const k=P(t,1.0,2.2);return{cam:{z:1.12,x:S(t*2)*8,y:0},w:g+flakes(t,60,260)+(k>0?`<path d="M${1000-k*1100} 1600 L1000 1600 L1030 1730 L${1030-k*1200} 1730Z" fill="#4c9a4b" stroke="#111" stroke-width="6"/>`:'')+shadow(700,1640,380)+tractor(700,1600,1.2,t*500,driver(t<1.0?'calm':'smug',[1,.2]))+spray(1012,1580,t,16,1),u:grade(t)}}],
 // 2b the clean patch: holder sets it, kicker lines up, the tractor rolls off
 [12.2,()=>BG.snowfield(),t=>{const tx=mix(300,-300,P(t,0,1.6,'power1.in'));return{cam:cam(t,1.2,1.1,1.8),w:flakes(t,60,260)+`<path d="M500 1640 L1020 1640 L1060 1770 L460 1770Z" fill="#3f9a45" stroke="#111" stroke-width="7"/>`+drifts(1860)+tractor(tx,1700,.8,t*500,driver('smug',[-1,0]),{})+shadow(1000,1760,150)+pl({...NEP,num:4,x:1000,y:1760-384*1.0,s:1.0,flip:-1,mood:'happy',look:[-1,.6],L:[-150,140],R:[150,140]})+ball(760,1670,.7,-90),u:grade(t)}}],
 // 3 IT'S GOOD: low angle behind the uprights, the ball sails through the snow
 [14.25,snowStad({post:1,postx:700,seed:84}),t=>{const u=P(t,.0,.55,'power1.out'),bx=mix(700,700,u),by=mix(1900,760,u),bs=mix(1.4,.45,u);return{cam:{z:mix(1.15,1.05,P(t,0,2.3)),x:0,y:-60},bob:t>1?1:.2,w:haze+flakes(t,110,320,1.15)+(t<.7?ball(bx,by,bs,t*900):'')+(t>.5?pop(700,1380,bk(t,.5),txt('GOOD!',0,0,200,{f:'#ffd12e'})):''),
   u:grade(t)+NUM.score(t,{at:1.35,tag:'FINAL',a:'PATRIOTS',x:3,b:'DOLPHINS',y_:0,fa:'#ffd12e',fb:'#fff'})}}],
 // 3b the Patriots jump in the snow
 [16.6,snowStad({seed:85}),t=>{const j=i=>Math.abs(S(t*6+i))*70;return{cam:cam(t,1.2,1.08,1.4),bob:1,w:haze+flakes(t,110,320,1.15)+drifts(1850)+conf(t,['#c8102e','#fff','#0a2a66'],30)+[[380,0],[1020,1.3]].map(([x,i])=>shadow(x,1760,160)+pl({...NEP,num:i?52:88,x,y:1760-384*1.02-j(i),s:1.02,flip:x>700?-1:1,mood:'happy',L:[-160,-120],R:[160,-120]})).join(''),
   u:grade(t)+NUM.score(9,{at:0,tag:'FINAL',a:'PATRIOTS',x:3,b:'DOLPHINS',y_:0,fa:'#ffd12e',fb:'#fff'})}}],
 // 4 the share line: a Dolphins player, frozen, snow piling on his helmet
 [18.0,snowStad({seed:86,cols:['#8a939c','#008e97','#f26a24','#ffffff']}),t=>{const pile=P(t,0,1.9)*40;return{cam:cam(t,1.28,1.16,2),w:haze+flakes(t,120,300,1.2)+drifts(1860)+shadow(700,1760,190)+pl({...MIA,x:700,y:1760-384*1.15,s:1.15,mood:'sad',hr:-6,look:[0,-.4],L:[-118,215],R:[118,215],eL:[-170,170],eR:[170,170],extra:`<ellipse cx="0" cy="${-92-pile*.3}" rx="${70+pile}" ry="${18+pile*.5}" fill="#fff" stroke="#c9d6e0" stroke-width="4"/>`}),
   u:grade(t)+CARRY(t,NUM.score(9,{at:0,tag:'FINAL',a:'PATRIOTS',x:3,b:'DOLPHINS',y_:0,fa:'#ffd12e',fb:'#fff'}))}}]]};
// CARRY: a card from the last shot shrinks away over 1.2 s (same as BW-2027-01-02-noon)
var CARRY=CARRY||((t,g)=>{if(t>1.6)return'';const k=1-P(t,.9,1.6,'power2.in');return `<g transform="translate(540,${700-260*(1-k)}) scale(${Math.max(.01,k)}) translate(-540,-700)" opacity="${Math.min(1,k*1.5)}">${g}</g>`});
// v2 voice re-timed (pauses 0.75/0.65/0.65/0.6 so no gap passes 0.8 s): from 'Late' on, -0.15 s; from "It's good" on, -0.30 s
(()=>{const F=FILMS.snow,f=x=>x>=13.9?+(x-.3).toFixed(3):x>=9.5?+(x-.15).toFixed(3):x;F.shots.forEach(s=>s[0]=f(s[0]));F.caps.forEach(c=>c[0]=f(c[0]));F.dur=19.8})();
