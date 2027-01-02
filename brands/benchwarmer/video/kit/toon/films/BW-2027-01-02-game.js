// BW-2027-01-02-game: YOU MAKE THE CALL #1, Seattle at the 1 (Super Bowl XLIX). Series pieces (keep every day): SB() scoreboard, SIGN() bench signs, CD() countdown, TAG() what-if/real pill, STAMP().
// Generic jerseys, team colors only, no logos, no real numbers of the real players.
const SEA={hc:'#002244',hs:'#69be28',shirt:'#002244',trim:'#69be28',stripes:1,pants:'#a5acaf',skin:'#8a5a3a'};
const NEP={hc:'#c0c5ce',hs:'#c60c30',shirt:'#ffffff',trim:'#c60c30',stripes:1,pants:'#c0c5ce',skin:'#e0ad83'};
const HEADSET=`<path d="M-104 -10 Q0 -160 104 -10" stroke="#111" stroke-width="16" fill="none"/><path d="M-104 -10 Q0 -160 104 -10" stroke="#3a3f48" stroke-width="8" fill="none"/><rect x="-124" y="-36" width="34" height="66" rx="14" fill="#2b2f36" stroke="#111" stroke-width="6"/><rect x="90" y="-36" width="34" height="66" rx="14" fill="#2b2f36" stroke="#111" stroke-width="6"/><path d="M-110 24 Q-100 80 -42 78" stroke="#111" stroke-width="8" fill="none"/><circle cx="-36" cy="78" r="11" fill="#2b2f36" stroke="#111" stroke-width="4"/>`;
const COACHC={hat:'hair',hc:'#e8e8e8',shirt:'#002244',trim:'#69be28',num:'',stripes:0,pants:'#2b2b2b',skin:'#e6b58c',extra:HEADSET};
const DOME=(o={})=>BG.stadium({cols:['#002244','#69be28','#ffffff','#c60c30','#a5acaf'],wall:o.wall||'#1b2430',trim:o.trim||'#69be28',seed:o.seed||49,glow:o.glow||'#2f6a4a',...o});
// THE SCOREBOARD (series look): one clean board, score, clock, down, ball spot, timeouts
const SB=(t,o={})=>{const hl=o.hl||'',fl=k=>hl===k?(S(t*9)>0?Y_:'#fff'):'#fff';const g=pan(960,420)+txt('SEA',-300,112,64,{ns:1})+txt('24',-300,260,150,{ns:1,f:'#fff'})+txt('NE',300,112,64,{ns:1})+txt('28',300,260,150,{ns:1,f:R_})
 +rc(-130,40,260,240,'#0b0e12',18,6)+txt(o.clock||'0:26',0,195,112,{ns:1,f:Y_})+txt('4TH QTR',0,92,40,{ns:1,f:'#9fb0bb'})
 +rc(-450,300,900,96,'#1d252e',14,0)+txt('2ND & GOAL',-290,364,44,{ns:1,f:fl('down')})+txt('BALL ON 1',0,364,44,{ns:1,f:fl('spot')})+txt('1 TIMEOUT',290,364,44,{ns:1,f:fl('to')});return put(t,{at:o.at??-1,y:o.y||450},g,420)};
const SIGN=(x,y,s,text,lit=0,k=1)=>k<=0?'':`<g transform="translate(${x},${y}) scale(${s*k})"><rect x="-178" y="-98" width="356" height="196" rx="24" fill="${lit?Y_:'#fff'}" stroke="#111" stroke-width="11"/><rect x="-160" y="-80" width="320" height="160" rx="16" fill="none" stroke="#111" stroke-opacity=".18" stroke-width="5"/>`+txt(text,0,27,fit(text,80,300),{ns:1,f:'#111'})+'</g>';
// a bench player who holds up his sign on cue (a = seconds into the shot; -1 = already up)
const HOLDER=(t,x,feet,s,text,a,o={})=>{const k=a<0?1:bk(t,a,.35),up=a<0||t>a,hy=feet-384*s+(o.dip||0),sy=hy-290*s+(up?S(t*3+x)*6:0);const look=o.look||[0,-.2];
 return person({...SEA,full:1,num:o.num,x,y:hy,s,mood:o.mood||'calm',look,L:up?[-122,-190]:[-150,160],R:up?[122,-190]:[150,160],hr:up?S(t*2+x)*3:0})+(up?SIGN(x,sy,s*.84,text,o.lit,k):'')};
const BENCH=`<rect x="80" y="1590" width="1240" height="46" rx="12" fill="#a06a3c" stroke="#111" stroke-width="8"/><rect x="80" y="1636" width="1240" height="120" rx="8" fill="#6b4428" stroke="#111" stroke-width="8"/><path d="M80 1696 H1320" stroke="#000" stroke-opacity=".2" stroke-width="6"/>`;
// countdown (series look): a ring that drains, 3-2-1
const CD=(t,a,len=3.6)=>{if(t<a)return'';const u=cl((t-a)/len),n=3-Math.min(2,Math.floor(u*3)),q=(u*3)%1,r=170,ang=2*Math.PI*(1-u),ex=540+r*S(ang),ey=700-r*Math.cos(ang);const k=bk(t,a+(3-n)*len/3,.25);
 return `<circle cx="540" cy="700" r="${r+40}" fill="${N_}" stroke="#111" stroke-width="12"/><circle cx="540" cy="700" r="${r}" fill="none" stroke="#39434e" stroke-width="34"/>`+(u<1?`<path d="M540 ${700-r} A${r} ${r} 0 ${ang>Math.PI?1:0} 1 ${ex} ${ey}" stroke="${n==1?R_:Y_}" stroke-width="34" fill="none" stroke-linecap="round"/>`:'')+pop(540,700,k,txt(String(n),0,82,230,{f:n==1?R_:'#fff'}))};
const TAG=(t,s='WHAT IF',f=Y_)=>pop(540,478,bk(t,.05,.25),`<rect x="-150" y="-42" width="300" height="84" rx="42" fill="${f}" stroke="#111" stroke-width="8"/>`+txt(s,0,20,54,{ns:1,f:'#111'}));
const STAMP=(t,a,s,f=R_,y=1000,r=-8)=>{const k=P(t,a,a+.22,'back.out(3)');if(t<a)return'';const z=fit(s,110,760);return `<g transform="translate(540,${y}) rotate(${r}) scale(${1.6-.6*k})" opacity="${Math.min(1,k*1.4)}"><rect x="${-s.length*z*.36-50}" y="-82" width="${s.length*z*.72+100}" height="164" rx="18" fill="#fff" stroke="${f}" stroke-width="16"/>`+txt(s,0,38,z,{ns:1,f})+'</g>'};
const PODIUM=(x)=>`<rect x="${x-170}" y="1580" width="340" height="200" rx="18" fill="#2a3440" stroke="#111" stroke-width="9"/><rect x="${x-190}" y="1560" width="380" height="50" rx="12" fill="#3a4654" stroke="#111" stroke-width="8"/>`+[-60,0,60].map((d,i)=>`<path d="M${x+d} 1562 L${x+d*.6} 1500" stroke="#111" stroke-width="9"/><circle cx="${x+d*.6}" cy="1492" r="20" fill="${['#c60c30','#333','#1f6fd1'][i]}" stroke="#111" stroke-width="6"/>`).join('');
const PRESS=()=>{const r=BG.locker({c:'#002244',dark:.4});r.base+=`<rect x="200" y="560" width="1000" height="520" rx="16" fill="#0f1a2b" stroke="#111" stroke-width="10"/>`;return r};
const W1=CD; // keep name
const GAUGE=(t,o)=>{const g=NUM.gauge(t,o);return t<o.at+o.dur?g.replace(/>[\d.,]+%</g,'><'):g};
FILMS.call={dur:42.15,caps:[[0,'DOWN *4* IN THE'],[0.85,'*SUPER BOWL*'],[1.9,'*1 YARD* FROM SCORING'],[2.85,'*26 SECONDS* LEFT'],[4.6,' '],[5.1,'*2ND* DOWN'],[6.2,'WITH *1* TIMEOUT'],[7.3,' '],
[7.6,'YOUR *CHOICES*'],[8.5,'RUN *LYNCH*'],[9.85,'*THROW* IT'],[10.45,'OR *SPIKE* IT'],[11.3,'TO STOP THE *CLOCK*'],[12.5,' '],
[13.25,"WHAT'S *YOUR CALL?*"],[17.0,' '],
[17.6,'*SPIKE* IT'],[18.1,'YOU WASTE A *DOWN*'],[20.0,'JUST *2 TRIES* LEFT'],[21.1,' '],
[21.85,'HAND IT TO *LYNCH*'],[23.15,'RUNS FROM *THE 1*'],[23.7,'WORK A LITTLE'],[24.3,'OVER *HALF*'],[25.5,' '],
[26.2,'*SEATTLE THREW*'],[27.5,'MALCOLM *BUTLER*'],[28.05,'READ THE *SLANT*'],[29.5,'*PICKED* IT OFF'],[30.2,'THE *PATRIOTS* WON'],[31.6,' '],
[32.3,'*WHY THROW?*'],[33.35,'PETE CARROLL'],[33.85,"DIDN'T LIKE *RUNNING*"],[34.65,"INTO NEW ENGLAND'S"],[35.6,'*GOAL LINE* DEFENSE'],[36.5,' '],
[37.05,'HE PLANNED TO'],[37.9,'*THROW* ONCE'],[38.8,'THEN *RUN*'],[39.15,'ON *3RD* AND *4TH*'],[40.3,' ']],shots:[
 // 0 HOOK: loud dome sideline, the coach faces us, headset on, the board above him. Already moving (push in, crowd bobbing)
 [0,()=>DOME({seed:49}),t=>({cam:cam(t,1.0,1.12,5.4),bob:1,w:shadow(700,1770,200)+person({...COACHC,full:1,x:700,y:1770-384*1.12,s:1.12,mood:'sad',look:[S(t*1.3)*.4,-.5],L:[-150,150],R:[150,130],hr:S(t*1.7)*4}),u:SB(t,{at:-1})})],
 // 0b closer: 2nd down and one timeout flash on the board
 [5.1,()=>DOME({seed:49}),t=>({cam:{...cam(t,1.3,1.38,2.5),y:-60},bob:1,w:shadow(700,1770,200)+person({...COACHC,full:1,x:700,y:1770-384*1.12,s:1.12,mood:'shock',look:[.2,-.7],L:[-150,160],R:[150,120],hr:-4}),u:SB(t,{at:-1,hl:t<1.1?'down':'to'})})],
 // 1 THE CHOICES: three bench players stand behind the bench, each holds up his sign as Edward says it
 [7.6,()=>DOME({seed:51,glow:'#3a5a8a'}),t=>({cam:cam(t,1.02,1.08,5),bob:1,w:HOLDER(t,400,1720,.92,'RUN LYNCH',1.75,{num:'0'})+HOLDER(t,700,1720,.92,'THROW IT',3.35,{num:'00'})+HOLDER(t,1000,1720,.92,'SPIKE IT',4.5,{num:'0'})+BENCH,u:CARRY(t,SB(9,{at:-1}))})],
 // 2 WHAT'S YOUR CALL: same bench, wider, every sign up, 3-2-1 ring
 [13.25,()=>DOME({seed:51,glow:'#3a5a8a'}),t=>({cam:cam(t,1.1,1.0,4),bob:1,w:HOLDER(t,400,1720,.92,'RUN LYNCH',-1,{num:'0',mood:'calm'})+HOLDER(t,700,1720,.92,'THROW IT',-1,{num:'00',mood:'calm'})+HOLDER(t,1000,1720,.92,'SPIKE IT',-1,{num:'0',mood:'calm'})+BENCH,u:CD(t,1.25,3.05)})],
 // 3 WHAT IF: SPIKE. Field level at the goal line, the quarterback spikes it, a down is gone
 [17.6,()=>DOME({seed:77,glow:'#6a4a2a',wall:'#22262e'}),t=>{const thr=.7,bx=770,by=t<thr?1440:t<1.0?mix(1440,1735,P(t,thr,1.0,'power2.in')):1735-Math.abs(S((t-1.0)*7))*170*Math.max(0,1-(t-1.0)/1.4);
   return{cam:cam(t,1.2,1.08,3),bob:.5,w:shadow(640,1770,190)+pl({...SEA,num:'00',x:640,y:1770-384*1.12,s:1.12,mood:t<thr?'calm':'sad',look:[.5,.6],L:[-120,150],R:t<thr?[130,110]:[170,220],tilt:t<thr?0:6})+shadow(bx,1770,50)+ball(bx,by,1.0,t*500),
   u:TAG(t)+NUM.tiles(t,{at:1.0,items:[['2ND','USED','#8b98a4',0],['3RD','LEFT',Y_,1.75],['4TH','LEFT',Y_,2.05]],y:560})+STAMP(t,1.2,'DOWN GONE',R_,1060)}}],
 // 4 WHAT IF: RUN LYNCH. He flies at a wall of defenders and hangs there: nobody knows
 [21.85,()=>DOME({seed:24,glow:'#5a2f6a',night:true}),t=>{const x=kf(t,[[0,-120],[1.3,520,'none'],[2.1,690,'power1.out']]),lift=kf(t,[[1.2,0],[2.1,80,'power2.out'],[5,90,'sine.inOut']]),r=run(t,3,1.1),fr=t>2.1;
   let w='';for(const[dx,n]of[[860,'00'],[1010,'0'],[1160,'00']])w+=shadow(dx,1770,150)+pl({...NEP,num:n,flip:-1,x:dx,y:1770-384*1.0+30,s:1.0,mood:'mad',look:[-1,-.3],squash:.08,L:[-150,60],R:[150,60]});
   w+=shadow(x,1830,170)+pl({...SEA,num:'0',x,y:1830-384*1.1-lift-(t<1.2?r.bob:0),s:1.1,mood:'mad',step:t<1.2?r.step:null,tilt:fr?22+S(t*2)*3:t>1.2?15:5,look:[1,0],L:[-160,60],R:[170,20],inR:ball(0,-10,.9,-30)});
   if(fr)w+=pop(x+250,1830-384*1.1-lift-40,bk(t,2.2),txt('?',0,0,200,{f:Y_}));
   return{cam:cam(t,1.15,1.02,3.5),bob:1,w,u:TAG(t)+GAUGE(t,{at:1.45,dur:1.6,from:0,to:53.9,min:0,max:100,dec:1,unit:'%',label:'RUNS FROM THE 1 · SINCE 2000',y:560})+STAMP(t,3.25,'COIN FLIP',R_,1700)}}],
 // 5 REAL: back at the bench, THROW IT lights up, the other signs drop
 [26.15,()=>DOME({seed:51,glow:'#3a5a8a'}),t=>({cam:cam(t,1.0,1.2,2.4),bob:1,w:HOLDER(t,400,1720+60*P(t,.2,.6),.92,'RUN LYNCH',-1,{num:'0',mood:'shock',dip:60*P(t,.2,.6)})+HOLDER(t,700,1720,.92,'THROW IT',-1,{num:'00',lit:1,mood:'shock'})+HOLDER(t,1000,1720+60*P(t,.2,.6),.92,'SPIKE IT',-1,{num:'0',mood:'shock',dip:60*P(t,.2,.6)})+BENCH,u:TAG(t,'REAL CALL','#69be28')})],
 // 6 REAL: the slant, the defender reads it, picks it off
 [28.55,()=>DOME({seed:15,glow:'#1f4a7a',wall:'#14202e',trim:'#c60c30'}),t=>{const r=STAT.int(t,{us:{...SEA},them:{...NEP,num:'0'}});r.u=(r.u||'');return r}],
 // 6b Patriots celebrate, final holds
 [30.75,()=>DOME({seed:28,cols:['#ffffff','#c60c30','#002244','#c0c5ce'],glow:'#7a2a3a',trim:'#c60c30'}),t=>{const j=Math.abs(S(t*6))*50;return{cam:cam(t,1.15,1.05,1.5),bob:1,w:conf(t,['#c60c30','#fff','#002244'])+shadow(700,1770,210)+pl({...NEP,num:'0',x:700,y:1770-384*1.2-j,s:1.2,mood:'happy',L:[-170,-40],R:[160,-80],inR:ball(0,-34,1,-20)}),u:NUM.score(t,{at:0,a:'SEA',x:'24',b:'NE',y_:'28',tag:'FINAL',fa:'#fff',fb:Y_})}}],
 // 7 WHY: the press room after the game, the coach at a podium
 [32.3,PRESS,t=>({cam:cam(t,1.05,1.15,2.6),w:person({...COACHC,extra:'',full:1,x:700,y:1760-384*1.1,s:1.1,mood:'sad',look:[0,.4],L:[-150,170],R:[150,170]})+PODIUM(700),u:pop(540,760,bk(t,.3)*(1+.05*S(t*8)),txt('?',0,80,300,{f:Y_}))})],
 // 7b what he saw: a wall of white jerseys crouched on the goal line
 [34.95,()=>DOME({seed:62,glow:'#4a4a2a',night:true}),t=>{let w='';[[250,'0'],[470,'00'],[700,'0'],[930,'00'],[1150,'0']].forEach(([x,n],i)=>{const k=P(t,i*.08,.4+i*.08,'back.out(2)');w+=shadow(x,1790,140)+pl({...NEP,num:n,flip:x>700?-1:1,x,y:1790-384*1.02+40*(1-k)+20,s:1.02,mood:'mad',look:[0,.1],squash:.1,L:[-150,90],R:[150,90]})});
   return{cam:cam(t,1.22,1.05,2.4),bob:1,w,u:pop(540,700,bk(t,.6),`<rect x="-430" y="-110" width="860" height="220" rx="26" fill="${N_}" stroke="#111" stroke-width="12"/>`+txt('NEW ENGLAND',0,-14,76,{ns:1,f:'#fff'})+txt('GOAL LINE DEFENSE',0,74,70,{ns:1,f:Y_}))}}],
 // 7c the plan: back at the podium, the plan fills in
 [36.9,PRESS,t=>({cam:{...cam(t,1.2,1.3,4),x:-30},w:person({...COACHC,extra:'',full:1,x:700,y:1760-384*1.1,s:1.1,mood:'sad',look:[-.3,-.2],L:[-150,170],R:[150,170]})+PODIUM(700),u:NUM.table(t,{at:.1,rh:110,title:'THE PLAN',him:0,vf:'#fff',rows:[['2ND DOWN','THROW',0],['3RD DOWN','RUN',2.3],['4TH DOWN','RUN',3.1]]})})],
 // 8 the viewer: a Seattle fan on his couch, phone out
 [40.85,()=>BG.home({team:['#002244','#69be28']}),t=>({cam:cam(t,1.15,1.05,1.3),w:person({...SEA,hat:'beanie',hc:'#69be28',hs:'#002244',full:1,num:'0',x:700,y:1600-384*1.15,s:1.15,mood:'shock',look:[.3,.5],L:[-150,150],R:[120,60],inR:phone}),u:pop(540,700,bk(t,.05),`<rect x="-460" y="-120" width="920" height="240" rx="30" fill="#fff" stroke="#111" stroke-width="12"/>`+txt('WHAT DID',0,-10,96,{ns:1,f:'#111'})+txt('YOU PICK?',0,90,96,{ns:1,f:R_}))})]]};

// v3 voice: short gaps stretched to about 0.7 s (Audrey round 2). Old time -> new time for every shot start and caption.
(()=>{const INS=[[4.85,.1],[7.38,.25],[8.55,.4],[9.65,.3],[10.53,.25],[16.35,.3],[19.83,.25],[22.88,.25],[27.3,.2],[33.23,.25],[37.1,.3],[41.95,.1]],m=x=>+(x+INS.reduce((s,[a,d])=>s+(a<x?d:0),0)).toFixed(3);
 const F=FILMS.call;F.shots.forEach(s=>s[0]=s[0]?m(s[0]):0);F.caps.forEach(c=>c[0]=c[0]?m(c[0]):0);F.dur=m(F.dur)})();
