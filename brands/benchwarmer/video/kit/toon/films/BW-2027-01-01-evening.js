// BW-2027-01-01-evening: Ravens Team Slander (toon). Load after films/BW-2027-01-01-noon.js (uses its BG.bar, BG.lot, BG.stoop), before the player in scenes.js.
// New play: rvSnap (fumbled snap from under center). New: rvTV (a stat play shown on the bar's TV). New use: home at a New Year's Eve party.
const RAV={hc:'#241773',hs:'#9e7c0c',shirt:'#241773',trim:'#fff',stripes:1,pants:'#fff',skin:'#7a4a2e',num:7};
const RFAN={hat:'beanie',hc:'#241773',hs:'#9e7c0c',shirt:'#241773',trim:'#9e7c0c',num:19,stripes:1,pants:'#2f3e46',skin:'#e0ad83'};
const CIN={hc:'#fb4f14',hs:'#111',shirt:'#fb4f14',trim:'#111',stripes:1,pants:'#fff',skin:'#7a4a2e',num:97};
const LAC={hc:'#fff',hs:'#0080c6',shirt:'#0080c6',trim:'#ffc20e',stripes:1,pants:'#fff',skin:'#7a4a2e',num:30};
// the running object: a purple pennant that tears a little more after each loss (k = 0-5)
const rpen=(k=0,a=0)=>{const bites=[[150,-150],[110,-170],[190,-140],[70,-185],[230,-135]].slice(0,k).map(([x,y])=>`<path d="M${x} ${y-10} l14 22 l-22 10z" fill="#111"/>`).join('');
 return `<g transform="rotate(${a})"><path d="M0 40 L0 -230" stroke="#111" stroke-width="16" stroke-linecap="round"/><path d="M0 40 L0 -230" stroke="#c98a4a" stroke-width="8" stroke-linecap="round"/><path d="M4 -228 L290 -160 L4 -96Z" fill="#241773" stroke="#111" stroke-width="8" stroke-linejoin="round"/><path d="M4 -200 L200 -160 L4 -124Z" fill="#9e7c0c" opacity=".85"/><text x="118" y="-146" font-family="Toon" font-size="44" fill="#fff" stroke="#111" stroke-width="7" paint-order="stroke">BAL</text>${bites}${k>2?`<path d="M30 -200 l40 70" stroke="#e8e0c8" stroke-width="14"/>`:''}</g>`};
const rposter=`<rect x="540" y="450" width="190" height="230" rx="10" fill="#241773" stroke="#111" stroke-width="8"/><rect x="560" y="470" width="150" height="190" rx="6" fill="none" stroke="#9e7c0c" stroke-width="6"/><text x="635" y="585" text-anchor="middle" font-family="Toon" font-size="58" fill="#9e7c0c">BAL</text>`;
const rst=(x,feet,s,o={})=>person({...RFAN,full:1,x,y:feet-384*s,s,...o});
const rsnow=t=>[...Array(55)].map((_,i)=>{const x=(i*233)%1400+S(t*1.5+i)*30,y=((i*271)%2000+t*240)%2000-40;return `<circle cx="${x}" cy="${y}" r="${7+i%4*3}" fill="#fff" opacity=".85"/>`}).join('');
const rrain=t=>[...Array(70)].map((_,i)=>{const x=(i*197)%1400,y=((i*331)%2000+t*2300)%2000-60;return `<path d="M${x} ${y} l-16 66" stroke="#a9cbe6" stroke-width="5" opacity=".6"/>`}).join('');
const phat=`<g transform="translate(0,-55)"><path d="M-58 -78 L6 -250 L58 -70Z" fill="#ffd12e" stroke="#111" stroke-width="7" stroke-linejoin="round"/><path d="M-36 -136 L40 -118 M-18 -190 L28 -178" stroke="#241773" stroke-width="12"/><circle cx="6" cy="-254" r="20" fill="#fff" stroke="#111" stroke-width="6"/></g>`;
// FUMBLED SNAP from under center: the center snaps, the ball squirts out of the QB's hands, bounces, a Bengal dives on it. 2.0 s
const rvSnap=(t0)=>{const t=hold(t0,1.42,.12);
 const bx=kf(t,[[0,760],[.28,690],[.55,690],[.85,760],[1.1,820],[1.4,860]]),by=kf(t,[[0,1560],[.28,1470],[.55,1470],[.85,1695,'power2.in'],[1.0,1610,'power1.out'],[1.15,1700,'power2.in'],[1.28,1665],[1.4,1705,'power2.in']]);
 const dx=kf(t,[[0,1260],[.8,1100],[1.42,880,'power2.in']]),dv=P(t,.95,1.42,'power2.in');
 let w=shadow(820,1700,120)+at(820,1700,1.0,{...RAV,num:64,flip:-1,tilt:-22,mood:t<.6?'calm':'shock',look:[-1,.6],L:[-130,210],R:[130,210]});
 w+=shadow(610,1700,120)+at(610,1700,1.05,{...RAV,num:14,mood:t<.55?'calm':'shock',tilt:t<.55?8:kf(t,[[.55,8],[.9,-6]]),look:t<.55?[1,.3]:[1,1.2],L:t<.55?[150,110]:[190,20],R:t<.55?[160,130]:[200,40]});
 w+=shadow(dx,1700,130)+dive(dx,1700,1.05,dv,{...CIN,num:97,dir:-1,flip:-1,mood:'mad',step:t<.95?run(t,3,1).step:null,L:[-60,-10],R:[150,-60],look:[-.8,.6]});
 if(t<1.42)w+=ball(bx,by,.85,t<.55?-20:t*900);
 w+=burst(870,1650,(t0-1.42)/.32,130);
 return{cam:{...cam(t0,1.16,1.05,2),x:shake(t0,1.42,16,.35)},bob:.8,w}};
const TB={hc:'#d50a0a',hs:'#34302b',shirt:'#d50a0a',trim:'#fff',stripes:1,pants:'#b1babf',skin:'#7a4a2e',num:80};
// a stat play on the bar's TV: the play's world (x 0-1400, y 1020-1920) drawn small inside the screen, with a scorebug
const rvTV=(g,bug)=>{let f=`<rect x="150" y="480" width="780" height="300" fill="#2a1414"/>`;for(let i=0;i<60;i++)f+=`<circle cx="${160+(i*131)%770}" cy="${500+(i*53)%240}" r="12" fill="${['#d50a0a','#34302b','#fff'][i%3]}" opacity=".7"/>`;
 f+=`<rect x="150" y="760" width="780" height="230" fill="#3f8f3a"/>`;for(let x=150;x<930;x+=110)f+=`<path d="M${x} 760 l-30 230" stroke="#fff" stroke-width="5" opacity=".8"/>`;
 return `<rect x="110" y="430" width="860" height="600" rx="34" fill="#111" stroke="#111" stroke-width="10"/><clipPath id="tvc"><rect x="150" y="470" width="780" height="520" rx="16"/></clipPath><g clip-path="url(#tvc)">${f}<g transform="translate(150,470) scale(.557) translate(0,-1000)">${g}</g></g><rect x="300" y="930" width="480" height="70" rx="12" fill="#12161b" stroke="#111" stroke-width="6"/>`+txt(bug,540,983,44,{ns:1,f:'#ffd12e'})};
FILMS.ravens={dur:48.55,caps:[[0.0,' '],[1.5,'*485 YARDS*'],[2.7,'FUMBLE *THE SNAP*'],[3.5,'IN *FIELD GOAL RANGE*'],[4.8,'AND STILL *LOSE?*'],[6.0,' '],[6.56,'*WEEK 7*'],[7.35,'THE *BENGALS*'],[8.78,'HIS RAVENS DO'],[9.48,'SOMETHING *NO TEAM*'],[10.38,'HAD DONE IN *76 YEARS*'],[12.08,' '],[12.75,'UP *13* AT THE HALF'],[14.35,'THEY LOSE BY *22*'],[15.9,' '],[16.433,'*WEEK 10*'],[17.133,'THE *WINLESS* CHARGERS'],[18.533,'AT *HOME*'],[19.583,'WHO LOSES TO'],[20.233,'A TEAM WITH *0 WINS?*'],[21.183,'*OUTRUSHED*'],[22.383,'*160* TO *16*'],[24.583,' '],[25.38,'*TAMPA BAY*'],[25.655,'*UP 5*'],[26.455,'*2 MINUTES* LEFT'],[27.655,' '],[28.305,'TOUCHDOWN ON THE'],[28.955,'*FINAL PLAY*'],[30.155,'*8TH* STRAIGHT LOSS'],[31.255,' '],[31.68,'*PITTSBURGH*'],[32.905,'*0 FOR 13*'],[33.755,'ON *3RD DOWN*'],[34.755,'AND IT ENDS'],[35.355,'IN A *TIE*'],[36.355,' '],[36.855,"*NEW YEAR'S EVE*"],[37.805,'*BENGALS* AGAIN'],[39.305,'TIED, *UNDER A MINUTE*'],[40.655,' '],[41.205,'AND THE QB'],[41.805,'*FUMBLES* THE SNAP'],[43.205,'LOST IN *OVERTIME*'],[44.205,'AND THE BENGALS'],[45.055,'*CLINCH* THE DIVISION'],[46.355,' '],[46.805,'SEND THIS TO'],[47.355,'A *RAVENS FAN*']],shots:[
 // 0 HOOK: his dark living room, the yards count up
 [0.0,()=>BG.home({dark:1,team:['#241773','#9e7c0c']}),t=>{const sl=P(t,2.2,2.9,'power2.out');
   return{cam:cam(t,1.24,1.08,3),w:rposter+rst(700,1600+30*sl,1.12,{mood:t<2.2?'shock':'sad',hr:-6*sl,tilt:-4*sl,look:[0,-.6],L:t<2.2?[-95,-118]:[-108,225],eL:t<2.2?[-200,20]:[-150,170],R:t<2.2?[95,-118]:[108,225],eR:t<2.2?[200,20]:[150,170],inR:t<2.2?'':rpen(0,150)}),
   u:t<1.5?pop(540,640,1+.04*S(t*6),txt('485 YARDS.',0,0,140,{f:'#fff'})+txt('FUMBLED SNAP.',0,150,112,{f:'#ffd12e'})):NUM.count(t,{at:1.5,from:0,to:485,dur:.6,label:'YARDS OF OFFENSE · WEEK 17'})}}],
 // 1 Cincinnati at night, orange and black: the snap squirts loose
 [2.95,()=>BG.stadium({night:true,glow:'#8a3a10',cols:['#fb4f14','#111111','#ffffff'],wall:'#111111',trim:'#fb4f14',seed:71}),t=>({...rvSnap(t),
   u:NUM.tiles(t,{at:0,items:[['30-30','TIED','#fff',0],['FG','RANGE','#ffd12e',.35]]})})],
 // 2 the tunnel, walking off
 [4.85,()=>BG.tunnel({c:'#fb4f14'}),t=>{const x=mix(760,640,P(t,0,1.7));return{cam:cam(t,1.15,1.05,1.8),w:shadow(x,1760,180)+rst(x,1760,1.1,{mood:'sad',hr:9,look:[0,.3],L:[-108,225],eL:[-150,170],R:[150,130],inR:rpen(0,60)}),
   u:NUM.score(t,{at:0,tag:'WEEK 17 · OVERTIME',a:'RAVENS',x:30,b:'BENGALS',y_:37,fa:'#fff',fb:'#ff5a4a',foot:'FUMBLED SNAP IN FG RANGE'})}}],
 // 3 WEEK 7: a Baltimore street by day, the 76 years dial
 [6.56,()=>BG.street(),t=>{const h=t>2.23&&t<5?Math.abs(S(t*6))*20:0;return{cam:cam(t,1.12,1.04,6.4),w:shadow(640,1760,170)+rst(640,1760-h,1.1,{mood:t<2.23?'happy':t<5?'calm':'shock',look:[.4,-.7],L:t<2.23?[-170,-30]:[-150,120],eL:t<2.23?[-215,95]:null,R:[170,-40],eR:[220,80],inR:rpen(0,-10)}),
   u:t<2.23?NUM.tiles(t,{at:0,items:[['WK 7','BENGALS VISIT','#fff',0],['AT HOME','BALTIMORE','#ffd12e',.4]]}):NUM.gauge(t,{at:2.23,from:0,to:76,min:0,max:80,dur:2.3,dec:0,unit:'',label:'YEARS SINCE A TEAM DID THIS'})}}],
 // 4 halftime locker room: up 13-0, then the collapse
 [12.7,()=>BG.locker({c:'#241773'}),t=>{const bad=t>2.2;return{cam:cam(t,1.16,1.05,3.6),w:shadow(700,1760,180)+rst(700,1760-(bad?0:Math.abs(S(t*6))*24),1.1,{mood:bad?'shock':'happy',hr:bad?8:0,look:[0,-.6],L:bad?[-150,120]:[-170,-30],eL:bad?null:[-215,95],R:[150,130],inR:rpen(bad?1:0,bad?50:0)}),
   u:NUM.table(t,{at:0,rh:108,title:'WEEK 7 · VS BENGALS',him:3,rows:[['HALFTIME','13-0',0],['1ST HALF YARDS','258-59',.7],['2ND HALF','0-35',1.4],['FINAL','13-35',2.2]]})}}],
 // 5 WEEK 10, Monday night: Baltimore row houses
 [16.353,()=>BG.stoop(),t=>{const bad=t>3.25;return{cam:cam(t,1.1,1.2,4.8),w:shadow(700,1760+(bad?20:0),180)+rst(700,1760+(bad?40*P(t,3.25,3.9):0),1.12,{mood:bad?'sad':'calm',hr:bad?10*P(t,3.25,3.9):0,squash:bad?.05:0,look:bad?[0,.4]:[0,-.6],L:bad?[-108,225]:[-150,200],eL:bad?[-150,170]:null,R:bad?[108,225]:[150,130],eR:bad?[150,170]:null,inR:rpen(1,bad?75:20)}),
   u:NUM.score(t,{at:0,tag:'WEEK 10 · MONDAY NIGHT',a:'RAVENS',x:20,b:'CHARGERS',y_:23,fa:'#fff',fb:'#ff5a4a',foot:t>1.2?'CHARGERS WERE 0-8':'AT BALTIMORE'})}}],
 // 6 home stadium at night: the Chargers run over them
 [21.183,()=>BG.stadium({night:true,glow:'#3a2a8a',cols:['#241773','#9e7c0c','#ffffff'],wall:'#241773',trim:'#9e7c0c',seed:58}),t=>{const s=STAT.rush(Math.min(t,2.75),{v:160,us:LAC,them:RAV});
   return{...s,u:t<2.75?s.u:NUM.bars(t,{at:2.75,title:'RUSH YARDS · WEEK 10',rows:[['CHARGERS',160,'#0080c6'],['RAVENS',16,'#ff5a4a']]})}}],
 // 7 WEEK 14: the sports bar; up five, then the final-play touchdown on the TV
 [25.38,()=>BG.bar(),t=>{const tv=t>=1.2&&t<4.0,td=t>=4.0;return{cam:cam(t,1.18,1.06,5.9),w:shadow(680,1760,180)+rst(680,1760-(t<1.5?Math.abs(S(t*5))*18:0),1.1,{mood:td?'shock':tv&&t>3.3?'shock':'happy',look:[0,-.7],L:td?[-150,120]:[-170,-30],eL:td?null:[-215,95],R:td?[150,130]:[170,-30],eR:td?null:[215,95],inR:rpen(td?3:2,td?80:-10)}),
   u:tv?rvTV(STAT.td(Math.min(t-1.2,2.8),{us:TB,them:RAV}).w,t<3.6?'RAVENS 32 · BUCS 27':'FINAL PLAY · 0:00'):NUM.score(t,{at:td?4.0:0,tag:td?'WEEK 14 · FINAL':'WEEK 14 · VS BUCS',a:'RAVENS',x:32,b:'BUCS',y_:td?33:27,fa:td?'#fff':'#ffd12e',fb:td?'#ff5a4a':'#fff',foot:td?'TD ON THE FINAL PLAY':'UP 5 · 2:00 LEFT'})}}],
 // 8 the storm: eight straight
 [30.62,()=>BG.stormroof(),t=>({cam:cam(t,1.16,1.05,1.7),w:rrain(t)+shadow(640,1760,170)+rst(640,1760,1.08,{mood:'sad',hr:9,look:[.3,-.4],L:[-108,225],eL:[-150,170],R:[150,130],inR:rpen(3,70)}),
   u:NUM.strip(t,{at:-.9,n:8,cols:8,label:'STRAIGHT LOSSES',dur:1.0})})],
 // 9 WEEK 15: a snowy lot in Pittsburgh, zero for thirteen, then the tie
 [31.95,()=>BG.lot(),t=>{const tie=t>2.95;return{cam:cam(t,1.15,1.05,5),w:rsnow(t)+shadow(620,1760,170)+rst(620,1760,1.05,{mood:tie?'calm':t>1.0?'shock':'sad',look:tie?[1,-.3]:[.3,-.6],hr:tie?-8:0,L:tie?[-150,120]:[-150,200],R:[150,130],inR:rpen(4,tie?30:40)}),
   u:tie?NUM.score(t,{at:2.95,tag:'WEEK 15 · AT STEELERS',a:'RAVENS',x:13,b:'STEELERS',y_:13,fa:'#fff',fb:'#fff',foot:'OVERTIME · TIE'}):NUM.tiles(t,{at:0,items:[['0','CONVERTED','#ff5a4a',1.0],['13','3RD DOWNS','#fff',0]]})}}],
 // 10 NEW YEAR'S EVE: his living room, lit up for a party, then the snap
 [36.855,()=>BG.home({team:['#241773','#9e7c0c']}),t=>{const f=t>4.75,j=f?0:Math.abs(S(t*6))*30;return{cam:cam(t,1.1,1.2,9.8),bob:f?0:1,w:(f?'':conf(t,['#241773','#9e7c0c','#fff','#ffd12e']))+rposter+rst(700,1600-j,1.12,{extra:phat,mood:f?(t>7.9?'sad':'shock'):'happy',look:[0,-.6],hr:t>7.9?8:0,L:f?[-150,120]:[-170,-30],eL:f?null:[-215,95],R:f?[150,130]:[170,-30],eR:f?null:[215,95],inR:rpen(f?5:4,f?70:-10)}),
   u:f?NUM.tiles(t,{at:4.75,items:[['SNAP','FUMBLED','#ff5a4a',0],['30-30','TO OVERTIME','#fff',.9]]}):NUM.table(t,{at:0,rh:112,title:'WEEK 17 · AT BENGALS',him:1,rows:[['SCORE','30-30',0],['TIME LEFT','UNDER 1:00',2.6],['RAVENS','IN FG RANGE',3.4]]})}}],
 // 11 the empty trophy case: overtime, the division, then the record
 [43.455,()=>BG.trophy(),t=>({cam:cam(t,1.05,1.14,5),w:shadow(560,1760,170)+rst(560,1760,1.08,{mood:'sad',hr:8,look:[1,-.5],L:[-150,200],R:[150,130],inR:rpen(5,30)}),
   u:t<2.3?NUM.score(t,{at:0,tag:'WEEK 17 · OVERTIME',a:'RAVENS',x:30,b:'BENGALS',y_:37,fa:'#fff',fb:'#ff5a4a',foot:'BENGALS CLINCH THE AFC NORTH'}):NUM.bars(t,{at:2.3,title:'2026 RECORD',rows:[['WINS',5,'#ffd12e'],['LOSSES',10,'#ff5a4a'],['TIES',1,'#8b98a4']]})})]]};

(()=>{const F=FILMS.ravens.shots,close=t=>({z:1.42-.03*P(t,0,2),x:S(t*.9)*8,y:150}),wide=t=>({z:.98+.03*P(t,0,2),x:S(t*.9)*8,y:0});
 const cuts=[[9.28,close],[11.38,wide],[14.7,close],[19.583,close],[23.933,wide],[27.355,close],[29.455,wide],[33.355,close],[34.855,wide],[39.355,close],[41.655,wide],[44.055,close]];
 for(const[at_,c]of cuts){let i=F.length-1;while(F[i][0]>at_)i--;const[st,bg,fn]=F[i],off=at_-st;F.splice(i+1,0,[at_,bg,t=>{const r=fn(t+off);return{...r,cam:c(t)}}])}})();
