// BW-2026-12-31-evening: Dolphins Team Slander (toon). Load after films/BW-2027-01-01-noon.js (uses its BG.bar and BG.lot), before the player in scenes.js.
// New place: BG.beach (Miami beach, day).
const MIA={hc:'#008e97',hs:'#fc4c02',shirt:'#008e97',trim:'#fff',stripes:1,pants:'#fff',skin:'#7a4a2e',num:5};
const MFAN={hat:'beanie',hc:'#008e97',hs:'#fc4c02',shirt:'#008e97',trim:'#fc4c02',num:72,stripes:1,pants:'#2f3e46',skin:'#c98d62'};
const IND={hc:'#fff',hs:'#002c5f',shirt:'#002c5f',trim:'#fff',stripes:1,pants:'#fff',skin:'#7a4a2e',num:27};
// the running object: an aqua pennant that tears a little more after each loss (k = 0-5)
const mpen=(k=0,a=0)=>{const bites=[[150,-150],[110,-170],[190,-140],[70,-185],[230,-135]].slice(0,k).map(([x,y])=>`<path d="M${x} ${y-10} l14 22 l-22 10z" fill="#111"/>`).join('');
 return `<g transform="rotate(${a})"><path d="M0 40 L0 -230" stroke="#111" stroke-width="16" stroke-linecap="round"/><path d="M0 40 L0 -230" stroke="#c98a4a" stroke-width="8" stroke-linecap="round"/><path d="M4 -228 L290 -160 L4 -96Z" fill="#008e97" stroke="#111" stroke-width="8" stroke-linejoin="round"/><path d="M4 -200 L200 -160 L4 -124Z" fill="#fc4c02" opacity=".85"/><text x="92" y="-148" font-family="Toon" font-size="44" fill="#fff" stroke="#111" stroke-width="7" paint-order="stroke">MIA</text>${bites}${k>2?`<path d="M30 -200 l40 70" stroke="#e8e0c8" stroke-width="14"/>`:''}</g>`};
const FB_=`<g transform="scale(2.4)"><ellipse rx="52" ry="32" fill="#8a4b22" stroke="#111" stroke-width="9"/><path d="M-22 0 H22 M-12 -7 V7 M0 -7 V7 M12 -7 V7" stroke="#fff" stroke-width="6"/></g>`;
const mst=(x,feet,s,o={})=>person({...MFAN,full:1,x,y:feet-384*s,s,...o});
const mrain=t=>[...Array(60)].map((_,i)=>{const x=(i*197)%1400,y=((i*331)%2000+t*2100)%2000-60;return `<path d="M${x} ${y} l-14 62" stroke="#a9cbe6" stroke-width="5" opacity=".55"/>`}).join('');
const msnow=t=>[...Array(55)].map((_,i)=>{const x=(i*233)%1400+S(t*1.5+i)*30,y=((i*271)%2000+t*240)%2000-40;return `<circle cx="${x}" cy="${y}" r="${7+i%4*3}" fill="#fff" opacity=".85"/>`}).join('');
BG.beach=()=>{let b=sky('#2f9fe8','#8fd3f5','#fff1c9')+cloud(200,420,1.2)+cloud(1050,330,1.0);
 const[g,f]=rg([[0,'#fff8d0',1],[.5,'#ffe08a',.5],[1,'#ffe08a',0]]);b+=g+`<circle cx="1120" cy="300" r="230" fill="${f}"/>`+ci(1120,300,90,'#ffe27a',0);
 // pastel hotels along the beach
 const hot=(x,w,h,c)=>{let s=rc(x,1180-h,w,h,c,8,6);for(let y=1180-h+40;y<1150;y+=70)for(let k=30;k<w-40;k+=80)s+=rc(x+k,y,46,40,'#bfe8f5',6,4);return s};
 b+=hot(40,240,520,'#f6c1b5')+hot(300,200,380,'#bfe3c9')+hot(530,260,600,'#f7e3a4')+hot(820,220,430,'#c9d6f2')+hot(1070,300,520,'#f3c0d8');
 b+=rc(-10,1170,1420,120,'#2a9bc8',0,0);for(let i=0;i<10;i++)b+=`<path d="M${i*150-40} ${1200+i%3*25} q30 -14 60 0 q30 14 60 0" stroke="#e6f7ff" stroke-width="6" fill="none"/>`;
 const palm=(x,s)=>`<g transform="translate(${x},1440) scale(${s})"><path d="M0 0 Q-30 -260 30 -520" stroke="#111" stroke-width="40" fill="none" stroke-linecap="round"/><path d="M0 0 Q-30 -260 30 -520" stroke="#a8743f" stroke-width="26" fill="none" stroke-linecap="round"/>${[-150,-80,-20,40,110,170].map(a=>`<path d="M30 -520 q${a} ${-60+Math.abs(a)*.4} ${a*1.6} ${60+Math.abs(a)*.5}" stroke="#111" stroke-width="40" fill="none" stroke-linecap="round"/><path d="M30 -520 q${a} ${-60+Math.abs(a)*.4} ${a*1.6} ${60+Math.abs(a)*.5}" stroke="#3f9a4a" stroke-width="26" fill="none" stroke-linecap="round"/>`).join('')}</g>`;
 let m=rc(-10,1290,1420,640,'#f1d79a',0,0);for(let i=0;i<14;i++)m+=`<circle cx="${(i*263)%1400}" cy="${1500+(i*137)%400}" r="6" fill="#c9a86a"/>`;
 m+=`<g transform="translate(1110,1500)"><path d="M0 0 L0 -300" stroke="#111" stroke-width="12"/><path d="M-230 -280 Q0 -420 230 -280Z" fill="#fc4c02" stroke="#111" stroke-width="8"/><path d="M-80 -280 Q0 -400 80 -280Z" fill="#fff"/></g>`;
 return{base:b+palm(120,1.0)+palm(1300,.85),mid:m}};
// MISSED KICK, wide left (the same kicker play as STAT.kick, but the ball sails left of the post and lands; no bounce, no burst). 2.6 s
const kickWide=(t0,o={})=>{const K0=.55,D=1.3,t=t0,a=T(o,'us',OFF,{num:3}),x=kf(t,[[0,250],[K0,500,'power1.in'],[.8,540]]),r=run(t,2.6,1),hx=700,hy=930,f=u=>[mix(610,hx,u),mix(1690,hy,u)-S(u*Math.PI)*330],u=cl((t-K0)/(D-K0)),m=t-D;
 const sw=t<K0?0:kf(t,[[K0,1],[1,0]]);let w=shadow(x,1700,130)+(t<K0?ball(610,1665,.85,-80):'')+at(x,1700-(t<K0-.1?r.bob:0),1.05,{...a,mood:t<K0?'mad':t<D+.1?'happy':'sad',look:t<K0?[1,1]:[-.4,-1],tilt:-sw*13,hr:t>D+.3?10:0,step:t<K0-.1?r.step:sw>0?.25:null,L:t<D+.2?[-150,40]:[-108,225],R:t<K0?[140,140]:t<D+.2?[150,-90]:[108,225]});
 if(t>=K0&&t<D)w+=fly(f,u,mix(.85,.62,u),900,.3);if(m>=0&&m<1.4)w+=ball(hx-m*260,Math.min(1690,hy-m*240+m*m*700),.6,m*900);
 return{cam:{...cam(t0,1.12,1.03,1.3)},bob:t<D?1:.15,w,u:''}};
FILMS.dolphins={dur:47.6,caps:[[0,' '],[1.5,'THE *2-12* CHARGERS'],[2.6,'*UP* WITH'],[3.0,'*6 MINUTES* LEFT'],[4.0,' '],[4.5,"AND IT WASN'T"],[5.2,'THE *FIRST LEAD*'],[5.75,'THEY *BLEW*'],[6.5,' '],[6.95,'*WEEK 7*'],[7.75,'THEIR *ONLY WIN*'],[9.3,'*WEEK 8*'],[10.2,'UP *13-3*'],[11.0,'AT THE *HALF*'],[12.3,'PATRIOTS WIN'],[12.95,'THE *2ND HALF*'],[14.0,'*21-6*'],[15.2,' '],[15.8,'THEN *INDY*'],[16.6,'KICKER MISSES'],[17.5,'A *47*'],[18.75,'THEN A *51*'],[19.2,'FOR THE *LEAD*'],[20.7,'LOSE BY *2*'],[21.7,' '],[22.25,'THE *3-8* JETS'],[23.05,'COME TO *MIAMI*'],[24.2,' '],[24.9,'*1 FOR 13*'],[25.5,'ON *3RD DOWN*'],[26.8,"JETS' FIRST WIN THERE"],[27.9,'SINCE *2014*'],[29.5,' '],[30.03,'*DENVER*'],[30.7,'HOW ARE YOU'],[31.2,'DOWN *41-3*?'],[32.6,' '],[33.3,'*WEEK 16*'],[34.75,'*UP 1*'],[35.3,'*6 MINUTES* LEFT'],[36.2,' '],[36.65,'CHARGERS KICK'],[37.3,'A *FIELD GOAL*'],[38.0,' '],[38.4,"MIAMI'S *58-YARDER*"],[39.7,'TO *WIN IT*'],[40.6,'OFF THE *UPRIGHT*'],[41.5,'*1 AND 14*'],[42.6,' '],[42.9,'SEND THIS TO'],[43.5,'A *DOLPHINS FAN*'],[44.45,' ']],shots:[
 // 0 HOOK: his dark living room; the board shows the lead, then the Chargers go ahead
 [0,()=>BG.home({dark:1,team:['#008e97','#fc4c02']}),t=>{const sl=P(t,3.3,4.2,'power2.out');
   return{cam:cam(t,1.24,1.08,4),w:mst(700,1600+30*sl,1.12,{mood:t<3.3?'shock':'sad',hr:-6*sl,tilt:-4*sl,look:[0,-.6],L:t<3.3?[-170,-30]:[-108,225],eL:t<3.3?[-215,95]:[-150,170],R:[200,40],eR:[200,140],inR:mpen(0,mix(-10,40,sl))}),
   u:t<1.5?pop(540,640,1,txt('LOST TO A',0,0,150,{f:'#fff'})+txt('2-12 TEAM',0,160,160,{f:'#ffd12e'})):NUM.score(t,{at:1.5,tag:'WEEK 16 · 6:25 LEFT',a:'DOLPHINS',x:20,b:'CHARGERS',y_:t<3.5?19:Math.round(mix(19,22,P(t,3.5,3.9))),fa:'#ffd12e',fb:t>3.5?'#ff5a4a':'#fff',foot:t>3.9?'FINAL · CHARGERS WERE 2-12':'DOLPHINS UP 1'})}}],
 // 1 the trophy room: the empty case, the losing streak fills in
 [4.4,()=>BG.trophy(),t=>({cam:cam(t,1.05,1.15,2.6),w:shadow(560,1760,170)+mst(560,1760,1.08,{mood:'sad',hr:8,look:[1,-.5],L:[-150,200],R:[150,130],inR:mpen(1,30)}),
   u:NUM.strip(t,{at:-.6,n:9,cols:9,label:'STRAIGHT LOSSES',dur:1.6})})],
 // 2 WEEK 7: Miami beach, the one win
 [6.9,()=>BG.beach(),t=>{const j=Math.abs(S(t*6.5))*60;return{cam:cam(t,1.12,1.04,2.4),bob:1,w:shadow(640,1760,180)+mst(640,1760-j,1.1,{mood:'happy',look:[0,-.6],L:[-170,-30],eL:[-215,95],R:[170,-30],eR:[215,95],inR:mpen(1,0)}),
   u:NUM.tiles(t,{at:0,items:[['W 28-25','AT JETS · WK 7','#ffd12e',0],['1','WIN ALL YEAR','#fff',.8]]})}}],
 // 3 WEEK 8: a rainy Miami street; halftime lead, then the second half
 [9.25,()=>BG.street(),t=>{const sad=t>3.05;return{cam:cam(t,1.15,1.05,3),w:mrain(t)+shadow(640,1760,170)+mst(640,1760,1.1,{mood:sad?'shock':'happy',look:[.4,-.6],L:sad?[-150,120]:[-170,-30],eL:sad?null:[-215,95],R:[170,-40],eR:[220,80],inR:mpen(1,sad?30:-10)}),
   u:t<3.05?NUM.score(t,{at:0,tag:'WEEK 8 · HALFTIME',a:'DOLPHINS',x:13,b:'PATRIOTS',y_:3,fa:'#ffd12e',fb:'#fff'}):NUM.bars(t,{at:3.05,title:'SECOND HALF · FINAL 24-19',rows:[['PATRIOTS',21,'#ff5a4a'],['DOLPHINS',6,'#008e97'],['SACKED (GAME)',5,'#ff5a4a']]})}}],
 // 4 WEEK 10 at Indianapolis: day stadium in Colts blue, two kicks wide left
 [15.5,()=>BG.stadium({night:false,cols:['#002c5f','#ffffff','#a2aaad'],wall:'#002c5f',trim:'#fff',post:1,postx:1222,seed:17}),t=>{const k2=t>=2.45,s=kickWide(k2?t-2.45:Math.max(0,t-.75),{us:MIA});
   return{...s,w:`<g transform="translate(200,0)">${s.w}</g>`,u:NUM.gauge(t,{at:0,from:k2?47:30,to:k2?51:47,min:0,max:60,dur:k2?.6:1.3,dec:0,unit:' YD',label:k2?(t<3.75?'FOR THE LEAD':'WIDE LEFT AGAIN'):(t<2.05?'FIELD GOAL TRY':'WIDE LEFT')})}}],
 // 5 the visitors' locker room
 [20.5,()=>BG.locker({c:'#008e97',dark:1}),t=>({cam:cam(t,1.18,1.06,1.8),w:shadow(700,1760,180)+mst(700,1760,1.1,{mood:'sad',hr:9,look:[0,.3],L:[-108,225],eL:[-150,170],R:[150,130],inR:mpen(2,60)}),
   u:NUM.tiles(t,{at:0,items:[['24-22','COLTS WIN','#ff5a4a',0],['2','MISSED FGs','#fff',.35],['1','MISSED XP','#fff',.7]]})})],
 // 6 WEEK 12: a Miami sports bar; third downs, then the Jets numbers
 [22.15,()=>BG.bar(),t=>{const tb=t>4.6;return{cam:cam(t,1.16,1.05,4),w:shadow(680,1760,180)+mst(680,1760,1.1,{mood:t<2.7?'calm':t<4.6?'shock':'sad',hr:t<4.6?0:9,look:t<4.6?[0,-.7]:[0,.3],L:t<2.7?[-150,200]:[-170,-30],eL:t<2.7?null:[-215,95],R:[150,130],inR:mpen(3,20)}),
   u:tb?NUM.table(t,{at:4.6,rh:110,title:'WEEK 12 · AT HOME',him:2,rows:[['HALFTIME','3-17',0],['FINAL','12-23',.3],['LAST JETS WIN','2014',.6]]}):t>2.7?NUM.count(t,{at:2.7,from:0,to:1,dur:.3,suf:' / 13',label:'THIRD DOWNS CONVERTED',f:'#ff5a4a'}):NUM.stack(t,{at:0,icon:FB_,cols:[['JETS WINS',3,'#ffd12e'],['JETS LOSSES',8,'#ff5a4a']]})}}],
 // 7 WEEK 13: Denver, snow on an empty stadium lot
 [29.95,()=>BG.lot(),t=>({cam:cam(t,1.15,1.05,3.8),w:msnow(t)+shadow(620,1760,170)+mst(620,1760,1.05,{mood:t<1.0?'calm':'shock',look:[.3,-.6],hr:t>1.6?8:0,L:t<1.0?[-150,200]:[-150,120],R:[150,130],inR:mpen(3,t<1.0?10:70)}),
   u:NUM.count(t,{at:.2,from:0,to:41,dur:1.2,label:'BRONCOS · MIAMI HAD 3',f:'#ff5a4a'})})],
 // 8 WEEK 16: back in his living room, lights on this time
 [33.2,()=>BG.home({team:['#008e97','#fc4c02']}),t=>({cam:cam(t,1.1,1.2,5.7),w:mst(700,1600,1.12,{mood:t<3.45?'happy':'shock',look:[0,-.6],L:t<3.45?[-170,-30]:[-150,120],eL:t<3.45?[-215,95]:null,R:[170,-30],eR:[215,95],inR:mpen(4,-10)}),
   u:NUM.table(t,{at:.1,rh:112,vf:'#ffd12e',title:'WEEK 16 · VS CHARGERS (2-12)',him:2,rows:[['6:25 LEFT','20-19',0],['TIPPED PASS','PICKED',2.4],['CHARGERS FG','22-20',3.45]]})})],
 // 9 home stadium at night: the 58-yarder off the upright
 [38.3,()=>BG.stadium({night:true,glow:'#0a6b78',cols:['#008e97','#fc4c02','#ffffff'],wall:'#008e97',trim:'#fc4c02',post:1,postx:1222,seed:58}),t=>{const s=STAT.kick(Math.max(0,t-1.05),{us:MIA});
   return{...s,w:`<g transform="translate(200,0)">${s.w}</g>`,u:NUM.tiles(t,{at:0,items:[['58','YARD TRY','#ffd12e',0],['22-20','FINAL','#ff5a4a',2.6]]})}}],
 // 10 boat parade on the bay, the pennant shredded: the record
 [41.5,()=>BG.boats({cols:['#008e97','#fc4c02']}),t=>({cam:cam(t,1.05,1.16,3.2),w:shadow(700,1700,180)+mst(700,1700,1.1,{mood:t<1.6?'sad':'smug',look:t<1.6?[0,-.3]:[.4,-.6],hr:t<1.6?8:0,L:[-108,225],eL:[-150,170],R:t<1.6?[150,130]:[170,-60],eR:t<1.6?null:[215,60],inR:mpen(5,t<1.6?60:10)}),
   u:NUM.bars(t,{at:0,title:'2026 RECORD',rows:[['WINS',1,'#ffd12e'],['LOSSES',14,'#ff5a4a']]})})]]};

(()=>{const F=FILMS.dolphins.shots,close=t=>({z:1.42-.03*P(t,0,2),x:S(t*.9)*8,y:150}),wide=t=>({z:.98+.03*P(t,0,2),x:S(t*.9)*8,y:0});
 const cuts=[[2.6,close],[11.5,close],[13.4,wide],[17.95,close],[24.85,close],[26.75,wide],[31.2,close],[35.3,close],[37.3,wide]];
 for(const[at_,c]of cuts){let i=F.length-1;while(F[i][0]>at_)i--;const[st,bg,fn]=F[i],off=at_-st;F.splice(i+1,0,[at_,bg,t=>{const r=fn(t+off);return{...r,cam:c(t)}}])}})();
