// BW-2027-01-01-noon: Eagles Team Slander (toon). Insert before the player in scenes.js.
const EAG={hc:'#004c54',hs:'#a5acaf',shirt:'#004c54',trim:'#a5acaf',stripes:1,pants:'#a5acaf',skin:'#e0ad83',num:11};
const FAN={hat:'beanie',hc:'#004c54',hs:'#a5acaf',shirt:'#004c54',trim:'#fff',num:40,stripes:1,pants:'#2f3e46',skin:'#d9a57c'};
const GIA={hc:'#0b2265',hs:'#a71930',shirt:'#0b2265',trim:'#fff',stripes:1,pants:'#a5acaf',skin:'#7a4a2e',num:97};
const HOU={hc:'#03202f',hs:'#a71930',shirt:'#03202f',trim:'#a71930',stripes:1,pants:'#fff',skin:'#7a4a2e',num:28};
const JAX={hc:'#006778',hs:'#d7a22a',shirt:'#006778',trim:'#d7a22a',stripes:1,pants:'#fff',skin:'#7a4a2e',num:22};
const ari={night:false};
// the running object: a midnight-green pennant on a stick; k = how many losses have torn it (0-5)
const pen=(k=0,a=0)=>{const bites=[[150,-150],[110,-170],[190,-140],[70,-185],[230,-135]].slice(0,k).map(([x,y])=>`<path d="M${x} ${y-10} l14 22 l-22 10z" fill="#111"/>`).join('');
 return `<g transform="rotate(${a})"><path d="M0 40 L0 -230" stroke="#111" stroke-width="16" stroke-linecap="round"/><path d="M0 40 L0 -230" stroke="#c98a4a" stroke-width="8" stroke-linecap="round"/><path d="M4 -228 L290 -160 L4 -96Z" fill="#004c54" stroke="#111" stroke-width="8" stroke-linejoin="round"/><text x="96" y="-148" font-family="Toon" font-size="44" fill="#fff" stroke="#111" stroke-width="7" paint-order="stroke">PHI</text>${bites}${k>2?`<path d="M30 -200 l40 70" stroke="#e8e0c8" stroke-width="14"/>`:''}</g>`};
const umb=`<g><path d="M0 0 L0 -250" stroke="#111" stroke-width="10"/><path d="M-200 -230 Q0 -400 200 -230 Q150 -250 100 -230 Q50 -250 0 -230 Q-50 -250 -100 -230 Q-150 -250 -200 -230Z" fill="#004c54" stroke="#111" stroke-width="8"/></g>`;
const wet=t=>[...Array(60)].map((_,i)=>{const x=(i*197)%1400,y=((i*331)%2000+t*2100)%2000-60;return `<path d="M${x} ${y} l-14 62" stroke="#a9cbe6" stroke-width="5" opacity=".55"/>`}).join('');
const snow=t=>[...Array(55)].map((_,i)=>{const x=(i*233)%1400+S(t*1.5+i)*30,y=((i*271)%2000+t*240)%2000-40;return `<circle cx="${x}" cy="${y}" r="${7+i%4*3}" fill="#fff" opacity=".85"/>`}).join('');
const turkey=`<g><ellipse cx="0" cy="40" rx="190" ry="40" fill="#fff" stroke="#111" stroke-width="7"/><path d="M-130 30 Q-140 -110 0 -115 Q140 -110 130 30Z" fill="#b8692e" stroke="#111" stroke-width="8"/><path d="M-60 -70 Q-20 -95 30 -80" stroke="#e5a160" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M120 -20 L190 -60" stroke="#111" stroke-width="22" stroke-linecap="round"/><circle cx="196" cy="-64" r="22" fill="#fff" stroke="#111" stroke-width="7"/></g>`;
BG.london=()=>{let b=sky('#0a1430','#1f3566','#46608f')+stars(40,500);
 // clock tower (generic, no real logo)
 b+=rc(980,330,170,1100,'#8a7a5a',4)+q('M970 330 L1065 150 L1160 330Z','#6e6046',6)+rc(1065-6,90,12,70,'#6e6046',0,5)+`<circle cx="1065" cy="470" r="70" fill="#fdf3c8" stroke="#111" stroke-width="8"/><path d="M1065 470 V420 M1065 470 L1100 490" stroke="#111" stroke-width="8" stroke-linecap="round"/>`;for(let y=600;y<1400;y+=90)b+=rc(1000,y,130,40,'#6f6248',2,4);
 b+=blocks(['#2a3350','#323c5e','#232b45'],860,41,[-20,940],1);
 let m=rc(-10,1420,1420,520,'#2b3140',0,0);for(let i=0;i<8;i++)m+=`<path d="M${i*190-40} ${1500+i%3*120} h120" stroke="#8aa0c8" stroke-width="6" opacity=".35"/>`;
 // red double-decker bus parked across the back
 m+=rc(80,1170,640,260,'#c8202a',18,7)+rc(80,1300,640,10,'#111',0,0);for(let i=0;i<5;i++){m+=rc(110+i*122,1190,100,80,'#bfe4f5',6,5)+rc(110+i*122,1320,100,70,'#bfe4f5',6,5)}m+=ci(200,1432,42,'#222',6)+ci(600,1432,42,'#222',6);
 // street lamp glow
 const[g,f]=rg([[0,'#ffe9a8',.7],[1,'#ffe9a8',0]]);m+=rc(860,820,16,600,'#222',3,4)+g+`<circle cx="868" cy="820" r="180" fill="${f}"/>`+ci(868,820,26,'#ffe9a8',5);
 return{base:b,mid:m}};
BG.desert=()=>{let b=sky('#2b1d52','#e0603a','#ffb45a');const[g,f]=rg([[0,'#fff3c4',1],[.5,'#ffd17a',.6],[1,'#ffd17a',0]]);b+=g+`<circle cx="700" cy="1150" r="300" fill="${f}"/>`+ci(700,1150,150,'#ffe08a',0);
 b+=q('M-20 1300 L180 980 L300 1120 L420 900 L620 1300Z','#7a3b3a')+q('M700 1300 L880 1020 L1000 1140 L1160 940 L1420 1300Z','#8a4636')+rc(-10,1290,1420,140,'#a85a3a',0,0);
 const cac=(x,s)=>`<g transform="translate(${x},1420) scale(${s})"><path d="M-30 0 V-300 Q0 -340 30 -300 V0Z M-30 -150 H-90 V-230 Q-60 -260 -50 -230 V-180 H-30 M30 -120 H90 V-210 Q60 -240 50 -210 V-150 H30" fill="#3f8a4a" stroke="#111" stroke-width="8" stroke-linejoin="round"/></g>`;
 let m=rc(-10,1420,1420,520,'#d99a5a',0,0);for(let i=0;i<6;i++)m+=`<path d="M${i*260-60} ${1520+i%2*150} q120 -30 240 0" stroke="#b97a40" stroke-width="8" fill="none"/>`;
 return{base:b+cac(160,1.1)+cac(1240,.9),mid:m}};
BG.lot=()=>{let b=sky('#5d6b7d','#8a97a6','#b9c3cc');for(let i=0;i<8;i++)b+=cloud(i*190,250+i%3*90,1.4,'#9aa5b1',1);
 // closed stadium behind the lot, its lights off
 b+=q('M100 1300 Q700 760 1300 1300Z','#4a5560',7)+q('M180 1300 Q700 860 1220 1300Z','#3a434c',6)+rc(160,1240,1080,70,'#004c54',0,5);
 let m=rc(-10,1420,1420,520,'#5a6068',0,0);for(let x=-40;x<1400;x+=230)m+=`<path d="M${x} 1440 L${x-60} 1920" stroke="#e9edf0" stroke-width="10" opacity=".7"/>`;m+=rc(-10,1400,1420,60,'#eef2f5',20,0);
 m+=rc(1050,1180,22,250,'#333',3,4)+rc(960,1150,200,40,'#333',6,4)+rc(980,1110,160,40,'#fff',6,4)+`<text x="1060" y="1142" text-anchor="middle" font-family="Toon" font-size="30" fill="#111">LOT C</text>`;
 return{base:b,mid:m}};
BG.dining=()=>{const h=BG.home({team:['#004c54','#a5acaf']});let m=rc(-10,1420,1420,520,'#b57a48',0);for(let y=1470;y<1920;y+=74)m+=`<path d="M0 ${y} H1400" stroke="#000" stroke-opacity=".2" stroke-width="5"/>`;return{base:h.base,mid:m}};
BG.bar=()=>{let b=rc(0,0,BW,BH,'#3a2418',0,0);for(let x=0;x<1400;x+=120)b+=rc(x,0,60,1420,'#43291c',0,0);
 for(const y of[560,800])b+=rc(40,y,1320,26,'#6b4428',4,6);const bc=['#2f7a3a','#7a2f2f','#c99a3a','#2f4f7a','#a5acaf'];for(let i=0;i<22;i++){const x=70+i*60,y=i%2?800:560;b+=rc(x,y-110,34,110,bc[i%5],10,4)+rc(x+10,y-140,14,34,bc[i%5],3,4)}
 const[g,f]=rg([[0,'#7ff0c0',.6],[1,'#7ff0c0',0]]);b+=g+`<ellipse cx="700" cy="330" rx="420" ry="160" fill="${f}"/>`;
 b+=rc(-10,1080,1420,340,'#5a3622',6,7)+rc(-10,1060,1420,40,'#8a5a34',8,7);for(let x=120;x<1400;x+=300)b+=rc(x,1260,90,30,'#c8323e',14,5)+rc(x+38,1290,14,130,'#333',3,4);
 let m=rc(-10,1420,1420,520,'#2a1a12',0,0);for(let y=1470;y<1920;y+=80)m+=`<path d="M0 ${y} H1400" stroke="#000" stroke-opacity=".3" stroke-width="5"/>`;return{base:b,mid:m}};
BG.stoop=()=>{let b=sky('#4b5566','#7a8597','#aab3c0');for(let i=0;i<7;i++)b+=cloud(i*210,220+i%2*120,1.3,'#8892a2',1);
 const row=(x,c)=>{let g=rc(x,560,280,870,c,0,6)+rc(x-6,540,292,36,'#e9e2d0',4,5);for(const y of[660,860,1060])for(const k of[30,160])g+=rc(x+k,y,90,130,'#2d3a4a',4,5)+rc(x+k-6,y+130,102,14,'#e9e2d0',2,4);return g+rc(x+90,1240,100,180,'#3a2418',4,5)};
 b+=row(-40,'#9a3b2e')+row(240,'#b0533c')+row(520,'#8a3426')+row(800,'#a94a36')+row(1080,'#963a2c');
 let m=rc(-10,1420,1420,520,'#59606a',0,0);for(let i=0;i<5;i++)m+=rc(150+i*280,1420,260,24,'#cfc8b8',2,4)+rc(170+i*280,1444,220,24,'#cfc8b8',2,4);m+=rc(-10,1600,1420,40,'#c9c2b2',0,4);return{base:b,mid:m}};
const sitFan=(x,s,o={})=>person({...FAN,full:1,x,y:1600-384*s,s,...o});
const stand=(x,feet,s,o={})=>person({...FAN,full:1,x,y:feet-384*s,s,...o});
// fixed
FILMS.eagles={dur:55.0,caps:[[0,' '],[1.5,'TO A *3-WIN* TEAM'],[3.0,'10 DAYS BEFORE'],[4.75,'THEY MADE *NFL HISTORY*'],[6.6,' '],[7.1,'*WEEK 5*, LONDON'],[8.8,'*UP 1*'],[9.7,'ALL THEY HAD TO DO'],[10.6,'WAS HOLD *8 SECONDS*'],[12.0,'*53-YARD* RETURN'],[13.75,'*57-YARD* FIELD GOAL'],[15.49,' '],[16.04,'*WEEK 9*'],[16.94,'SACKED *7 TIMES*'],[18.34,'FIRST GIANTS WIN'],[19.94,'IN PHILLY SINCE *2013*'],[22.14,' '],[22.74,'*THANKSGIVING*'],[23.64,'DOWN *21* IN DALLAS'],[25.34,'THEY WIN ON A *59-YARDER*'],[27.14,'BIGGEST *THANKSGIVING*'],[28.04,'*COMEBACK* EVER'],[29.49,' '],[30.04,'*10 DAYS* LATER'],[31.04,'ARIZONA'],[31.94,'*UP 15*'],[33.44,'HOW DO YOU *LOSE*'],[34.14,'TO THE *3-9* CARDINALS'],[35.14,'ON THEIR *5TH*'],[36.14,'STARTING *QB*?'],[37.54,' '],[38.04,'NEXT, THE *3-WIN* COLTS'],[39.39,'*SHUT OUT*'],[40.44,'AT *HOME*'],[41.54,' '],[42.14,'*WEEK 16*'],[43.34,'*UP 3*'],[44.19,'*4 MINUTES* LEFT'],[45.69,'TEXANS SCORE'],[46.34,'*46 SECONDS* LEFT'],[48.34,'ANOTHER LEAD...'],[49.24,'*GONE*'],[50.14,'*4 AND 11*'],[51.19,'SEND THIS TO'],[51.84,'AN *EAGLES FAN*'],[53.04,' ']],shots:[
 // 0 HOOK: his dark living room, already slumping; the board melts a 15-point lead
 [0,()=>BG.home({dark:1,team:['#004c54','#a5acaf']}),t=>{const k=P(t,1.7,2.8),sl=P(t,.0,1.4,'power2.out');
   return{cam:cam(t,1.24,1.08,3),w:sitFan(700,1.2,{mood:t<1.7?'shock':'sad',hr:-6*sl,tilt:-4*sl,look:[0,-.6],L:mx([-170,-40],[-110,210],P(t,1.8,2.4)),R:[200,40],eR:[200,140],inR:pen(0,mix(-10,40,k))}),
   u:t<1.5?pop(540,640,bk(t,0,.25),txt('BLEW 15',0,0,170,{f:'#fff'})+txt('TO 3-9 TEAM',0,150,120,{f:'#ffd12e'})):NUM.score(t,{at:1.5,tag:'WEEK 13 · AT CARDINALS',a:'EAGLES',x:Math.round(mix(35,38,P(t,2.2,2.9))),b:'CARDINALS',y_:Math.round(mix(20,39,P(t,1.9,2.9))),fa:'#fff',fb:t>2.6?'#ff5a4a':'#ffd12e',foot:t>2.9?'FINAL: LOST BY 1':t>1.95?' ':'EAGLES UP 15'})}}],
 // 1 the trophy room: the case is empty, ten days earlier
 [3.0,()=>BG.trophy(),t=>{const x=mix(-120,560,P(t,0,1.3,'power2.out')),r=run(t,2.2,1);return{cam:cam(t,1.05,1.15,3.6),w:shadow(x,1760,170)+stand(x,1760,1.1,{mood:t<1.8?'calm':'happy',look:[1,-.5],step:t<1.3?r.step:null,L:[-150,200],R:t<1.8?[150,200]:[170,-40],eR:t<1.8?null:[220,90],inR:pen(0,t<1.8?20:-10)}),
   u:NUM.tiles(t,{at:.1,items:[['10','DAYS EARLIER','#fff',0],['NFL','HISTORY','#ffd12e',1.7]]})}}],
 // 2 WEEK 5 London, night rain, 8 seconds left
 [7.0,()=>BG.london(),t=>{const j=t<3.5?Math.abs(S(t*6))*26:0;return{cam:cam(t,1.1,1.2,4),w:wet(t)+shadow(560,1760,170)+stand(560,1760-j,1.1,{mood:t<3.2?'happy':'shock',look:[.6,-.5],L:[-170,-30],eL:[-215,95],R:[120,40],eR:[160,150],inR:umb}),
   u:(v=>NUM.gauge(t,{at:0,from:v,to:v,min:10,max:0,dur:.2,dec:0,unit:' SEC',label:'WEEK 5 · UP 17-16'}))(t<4.0?8:Math.round(mix(8,1,P(t,4.0,4.9))))}}],
 // 3 the tunnel: return, field goal, 19-17
 [12.0,()=>BG.tunnel({c:'#2fb7c6'}),t=>{const q2=cl((t-1.95)/1.0),bx=mix(1200,300,q2),by=mix(1500,500,q2)-S(q2*Math.PI)*260,dn=P(t,2.6,3.5);
   return{cam:{...cam(t,1.15,1.05,5),x:t>3.0&&t<3.35?S(t*80)*8:0},w:shadow(700,1760,190)+stand(700,1760+40*dn,1.15,{mood:t<2.9?'shock':'sad',squash:.08*dn,hr:14*dn,look:t<2?[-.5,-.3]:[-1,-.8],L:t<2.9?[-150,40]:[-108,225],R:t<2.9?[150,40]:[108,225],eL:t<2.9?[-210,110]:[-150,170],eR:t<2.9?[210,110]:[150,170],inR:t<2.9?pen(1,-20):''})+(t>1.95&&q2<1?ball(bx,by,1.1,t*720):'')+(t>2.9?`<g transform="translate(960,1700) rotate(70)">${pen(1)}</g>`:''),
   u:t<2.95?NUM.tiles(t,{at:.0,items:[['53','KICK RETURN','#fff',0],['57','FIELD GOAL','#ff5a4a',1.75]]}):NUM.score(t,{at:2.95,tag:'WEEK 5 · LONDON',a:'EAGLES',x:17,b:'JAGUARS',y_:19,fa:'#fff',fb:'#ff5a4a',foot:'FINAL'})}}],
 // 4 WEEK 9: day stadium in Giants blue, the sack, the pile of sacks
 [15.94,()=>BG.stadium({night:false,cols:['#004c54','#a5acaf','#ffffff','#111111'],wall:'#004c54',trim:'#a5acaf',seed:9}),t=>{const s=STAT.sack(Math.min(t,2.6),{us:EAG,them:GIA});
   return{...s,u:NUM.strip(t,{at:0,n:7,cols:7,label:'SACKS · WEEK 9',dur:1.6})}}],
 [18.59,()=>BG.street(),t=>{const s=1.1;return{cam:cam(t,1.2,1.08,3.6),w:shadow(640,1760,170)+stand(640,1760,s,{mood:'mad',look:[.4,-.6],hr:-6,L:[-108,225],eL:[-150,170],R:[170,-40],eR:[220,80],inR:pen(2,-25)}),
   u:NUM.tiles(t+ -0.0 ,{at:0,items:[['19-11','GIANTS WIN','#ff5a4a',0],['2013',"GIANTS' LAST WIN HERE",'#fff',1.2]]})}}],
 // 5 THANKSGIVING: bright dining room, down 21, then the 59-yarder
 [22.44,()=>BG.dining(),t=>{const W=t>3.95,j=W?Math.abs(S((t-3.95)*6.5))*70:0;
   return{cam:cam(t,1.12,1.04,7),bob:W?1:0,w:(W?conf(t,['#004c54','#fff','#a5acaf','#ffd12e']):'')+shadow(700,1790,220)+stand(700,1790-j,1.15,{mood:W?'happy':'sad',look:[0,-.5],L:W?[-170,-20]:[-108,225],eL:W?[-215,95]:[-150,170],R:W?[170,-20]:[108,225],eR:W?[215,95]:[150,170],inR:W?pen(2,0):''})+`<g transform="translate(700,1590)">${rc(-520,-30,1040,60,'#8a5a34',10,8)}${rc(-480,30,40,300,'#6b4428',6,7)}${rc(440,30,40,300,'#6b4428',6,7)}${rc(-520,-38,1040,22,'#fff',6,5)}</g>`+`<g transform="translate(${W?1000:420},1530) scale(.75)">${turkey}</g>`,
   u:t<3.75?NUM.count(t,{at:.1,from:0,to:21,dur:1.2,label:'POINTS DOWN · 31-10',f:'#ff5a4a'}):NUM.gauge(t,{at:3.75,from:20,to:59,min:0,max:65,dur:1.1,dec:0,unit:' YD',label:'WINS 39-38 · 0:02 LEFT'})}}],
 // 6 ARIZONA: desert sunset, the same 15-point lead melts again
 [29.94,()=>BG.desert(),t=>{const sink=P(t,3.4,6.8,'power1.in');return{cam:cam(t,1.08,1.2,8),w:shadow(700,1760,190)+stand(700,1760+sink*170,1.15,{mood:t<2.5?'happy':t<3.4?'shock':'sad',look:[0,-.6],L:t<2.5?[-170,-30]:[-150,120],eL:t<2.5?[-215,95]:null,R:t<2.5?[170,-30]:[150,120],eR:t<2.5?[215,95]:null,inR:pen(3,t<2.5?0:40)})+(sink>0?rc(0,1760+sink*170-60,1400,400,'#d99a5a',0,0):''),
   u:t<4.0?NUM.score(t,{at:.1,tag:'WEEK 13 · AT CARDINALS',a:'EAGLES',x:35,b:'CARDINALS',y_:20,fa:'#ffd12e',fb:'#fff',foot:t>2.0?'UP 15 · CARDS WERE 3-9':' '}):NUM.table(t,{at:4.0,rh:118,title:'CARDINALS IN 2026',him:1,rows:[['RECORD GOING IN','3-9',0],['STARTING QB','5TH',.35],['FINAL','39-38',.7]]})}}],
 // 7 WEEK 14: snowy, empty parking lot at home
 [37.94,()=>BG.lot(),t=>{return{cam:cam(t,1.15,1.05,4.2),w:snow(t)+shadow(620,1760,170)+stand(620,1760,1.05,{mood:'sad',look:[.3,-.3],hr:10,L:[-108,225],eL:[-150,170],R:[150,130],inR:pen(4,70)}),
   u:NUM.tiles(t,{at:0,items:[['27-0','COLTS WIN','#ff5a4a',0],['0-8','PHI ON 3RD','#fff',.3],['168','TOTAL YDS','#fff',.6]]})}}],
 // 8 WEEK 16: rainy night stadium, 13-10 with 4:15 left, then the Texans touchdown
 [42.04,()=>BG.bar(),t=>{return{cam:cam(t,1.2,1.08,3.6),w:shadow(700,1760,190)+stand(700,1760,1.15,{mood:'happy',look:[0,-.6],L:[-170,-30],eL:[-215,95],R:[170,-30],eR:[215,95],inR:pen(4,-10)}),
   u:NUM.score(t,{at:0,tag:'WEEK 16 · 4TH QUARTER',a:'EAGLES',x:13,b:'TEXANS',y_:10,fa:'#ffd12e',fb:'#fff',foot:t>1.4?'4:15 LEFT':' '})}}],
 [45.64,()=>BG.stadium({night:true,glow:'#2a4a5a',cols:['#004c54','#a5acaf','#ffffff'],wall:'#004c54',trim:'#a5acaf',seed:46}),t=>{const s=STAT.td(Math.min(t,2.8),{us:HOU,them:EAG});return{...s,w:wet(t)+s.w,u:NUM.tiles(t,{at:.6,items:[['0:46','LEFT','#ff5a4a',0],['114','STROUD PASS YDS','#ff5a4a',.5],['17-13','TEXANS WIN','#fff',1.0]]})}}],
 // 9 back on the street, the pennant shredded; the record
 [48.34,()=>BG.stoop(),t=>{const d=P(t,0,.8);return{cam:cam(t,1.05,1.18,6.4),w:wet(t*.6)+shadow(700,1760,180)+stand(700,1760,1.15,{mood:t<4.4?'sad':'smug',look:t<4.4?[0,-.3]:[.4,-.6],hr:t<4.4?8:0,L:[-108,225],eL:[-150,170],R:t<2.8?[150,130]:[170,-60],eR:t<2.8?null:[215,60],inR:pen(5,mix(10,60,d))}),
   u:NUM.bars(t,{at:.0,title:'2026 RECORD',rows:[['WINS',4,'#ffd12e'],['LOSSES',11,'#ff5a4a']]})}}]]};

(()=>{const F=FILMS.eagles.shots,close=t=>({z:1.42-.03*P(t,0,2),x:S(t*.9)*8,y:150}),wide=t=>({z:.98+.03*P(t,0,2),x:S(t*.9)*8,y:0});
 const cuts=[[5.0,close],[9.2,close],[13.5,close],[20.44,close],[25.44,wide],[26.24,close],[32.04,close],[33.94,wide],[40.04,close],[44.04,close],[50.19,close]];
 for(const[at,c]of cuts){let i=F.length-1;while(F[i][0]>at)i--;const[st,bg,fn]=F[i],off=at-st;F.splice(i+1,0,[at,bg,t=>{const r=fn(t+off);return{...r,cam:c(t)}}])}})();
