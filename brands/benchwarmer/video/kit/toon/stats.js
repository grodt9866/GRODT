// STAT PLAYS (Kai, Dec 30, 2026: "fine tune any animations for like interceptions, or like making an animation for a different stat").
// STAT.<name>(t, o) returns {cam,bob,w,u} for a shot in scenes.js, t = seconds since the cut. o: us / them = team looks for pl(), num, n or v = the real number.
// Load after scenes helpers (film.html order: gsap, toon, bg, stats, scenes). Helpers are looked up when called.
const kf=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0]){const a=k[i-1],b=k[i],u=gsap.parseEase(b[2]||'power1.inOut')((t-a[0])/(b[0]-a[0]));return Array.isArray(a[1])?a[1].map((v,j)=>v+(b[1][j]-v)*u):a[1]+(b[1]-a[1])*u}return k[k.length-1][1]};
// freeze time for d seconds at a: the hit lands
const hold=(t,a,d=.12)=>t<a?t:t<a+d?a:t-d;
const shake=(t,a,p=16,d=.35)=>t<a||t>a+d?0:Math.sin((t-a)*85)*p*(1-(t-a)/d);
const burst=(x,y,q,r=150,c='#ffd12e')=>q<=0||q>=1?'':[...Array(10)].map((_,i)=>{const a=i*Math.PI/5+.3,r0=r*(.35+.6*q),r1=r0+r*.5*(1-q);return `<path d="M${x+Math.cos(a)*r0} ${y+Math.sin(a)*r0} L${x+Math.cos(a)*r1} ${y+Math.sin(a)*r1}" stroke="#111" stroke-width="${24*(1-q)+4}" stroke-linecap="round"/><path d="M${x+Math.cos(a)*r0} ${y+Math.sin(a)*r0} L${x+Math.cos(a)*r1} ${y+Math.sin(a)*r1}" stroke="${c}" stroke-width="${13*(1-q)+1}" stroke-linecap="round"/>`}).join('');
const dust=(x,y,q,s=1)=>q<=0||q>=1?'':[-1.3,-.8,-.35,.35,.8,1.3].map((d,i)=>`<circle cx="${x+d*150*s*(.4+q)}" cy="${y-(30+(i%3)*22)*q*s}" r="${(34-(i%3)*6)*s*(1-q*.75)}" fill="#f4f1e4" opacity="${.8*(1-q)}"/>`).join('');
const turf=(x,y,q,n=9)=>q<=0||q>=1?'':[...Array(n)].map((_,i)=>{const a=-Math.PI*(.12+.76*i/(n-1)),v=230+(i*67)%160;return `<path d="M-14 8 L-6 -14 L12 -10 L15 9Z" transform="translate(${x+Math.cos(a)*v*q*1.3},${y+Math.sin(a)*v*q*2+430*q*q}) rotate(${i*50+q*400})" fill="${i%2?'#2f7a34':'#6b4526'}" stroke="#111" stroke-width="5"/>`}).join('');
// ball along f(q) with a tapering trail
const fly=(f,q,s=1,spin=720,tr=.2)=>{let g='';const n=9;for(let i=n;i>0;i--){const a=q-tr*i/n,b=q-tr*(i-1)/n;if(a<0||q>=1)continue;const A=f(a),B=f(b);g+=`<path d="M${A[0]} ${A[1]} L${B[0]} ${B[1]}" stroke="#fff" stroke-width="${30*s*(1-i/n)+2}" stroke-linecap="round" opacity="${.55*(1-i/n)}"/>`}const p=f(q);return g+ball(p[0],p[1],s,spin*q)};
const speed=(t,y0=1080,n=9,c='#fff')=>[...Array(n)].map((_,i)=>`<path d="M${(((i*311-t*2600)%1700)+1700)%1700-150} ${y0+i*62} h-${170+i*18}" stroke="${c}" stroke-width="${6+i%3*4}" opacity=".6" stroke-linecap="round"/>`).join('');
const at=(x,feet,s,o)=>pl({...o,x,y:feet-384*s,s});           // stand a player on the ground by his feet
const dive=(x,feet,s,q,o)=>at(x,feet+(250*q-Math.sin(q*Math.PI)*110)*s,s,{...o,tilt:o.dir*78*q});          // q 0-1: upright -> flat on the grass, dir 1 right / -1 left
const hand=(x,feet,s,h,f=1)=>[x+f*s*h[0],feet-384*s+s*h[1]];    // where his hand is, in the world
const big=(s,t,a,c='#ffd12e',z=200,y=640)=>pop(540,y,bk(t,a,.22),txt(s,0,0,z,{f:c}));
const QB={num:12},WR={num:88},CB={num:24},DL={num:97},RB={num:28};
const OFF={hc:'#1f3f7a',hs:'#fff',shirt:'#1f3f7a',trim:'#fff',stripes:1,pants:'#dfe4ea',skin:'#e0ad83'},OPP={hc:'#c0392b',hs:'#ffd12e',shirt:'#c0392b',trim:'#ffd12e',stripes:1,pants:'#f4efe2',skin:'#7a4a2e'};
const T=(o,k,d,b)=>({...d,...b,...(o[k]||{})});
const STAT={
// INTERCEPTION: he winds up and lets it go, the receiver is waiting, a defender steps in front, picks it at the top and runs it past him. 3.0 s
int(t0,o={}){const C=1.0,t=hold(t0,C,.13),q=T(o,'us',OFF,QB),w=T(o,'us',OFF,{...WR,skin:'#8a5a3a'}),d=T(o,'them',OPP,CB);
  const th=.42,A=hand(400,1700,1,[128,-70]),B=[905,905],u=cl((t-th)/(C-th)),arc=v=>[mix(A[0],B[0],v),mix(A[1],B[1],v)-S(v*Math.PI)*170];
  const arm=kf(t,[[0,[120,60]],[.24,[-150,-10],'power2.out'],[.42,[128,-70],'power3.in'],[.6,[150,190],'power2.out'],[1.05,[150,190]],[1.3,[84,-70],'back.out(2)']]);
  const sd=t>1.05,run1=t>1.42;
  // defender: crouched run in, leap, catch, land, run left across the front
  const dx=kf(t,[[0,1330],[.55,1180],[C,960,'power1.out'],[1.38,900,'power1.in'],[2.5,-260,'power1.in']]),lift=kf(t,[[.55,0],[C,330,'power2.out'],[1.38,0,'power2.in']]),ds=kf(t,[[1.38,1],[2.4,1.3]]),df=kf(t,[[1.38,1690],[2.4,1800]]),r=run(t,2.9,1.2);
  const up=kf(t,[[.5,0],[.8,1,'power2.out'],[C,1],[1.3,0]]),dl=t<C?mx([-130,150],[-92,-128],up):mx([-92,-128],[-120,165],P(t,C,1.3)),dr=t<C?mx([130,150],[62,-150],up):mx([62,-150],[112,160],P(t,C,1.3));
  const wh=t<1.0?S(t*13)*14:0,W=at(1075,1570,.74,{...w,mood:t<C?'happy':'shock',look:t<C?[-1,-.7]:[-1,.2],flip:1,L:t<C?[-120,-110+wh]:[-120,40],R:t<C?[110,-130-wh]:[120,40]});
  const Q=at(400,1700,1,{...q,mood:t<.24?'mad':t<C?'smug':'shock',tilt:kf(t,[[0,0],[.24,-9],[.42,8,'power3.in'],[.8,2],[1.1,0]]),look:t<C?[1,-.4]:[run1?kf(t,[[1.4,1],[2.2,-1.2]]):1,0],L:sd?mx([-150,170],[-84,-70],P(t,1.05,1.3,'back.out(2)')):[-140,120],R:arm,armsBack:t<.36,...(sd?{eL:[-190,60],eR:[190,60]}:{}),inR:t<th?ball(0,-20,.8,-35):''});
  const D=at(dx,df-lift-(run1?r.bob:0),ds,{...d,flip:t<C?-1:-1,mood:t<C?'mad':'smug',tilt:t<C?up*-6:run1?8:0,look:[t<C?.9:.6,t<C?-.6:0],L:dl,R:dr,step:run1?r.step:lift>20?.2:t<.55?run(t,3,1).step:null,inR:t>=C?ball(t<1.3?-10:-6,t<1.3?-22:-10,.92,-30):''});
  return{cam:{...cam(t0,1.2,1.05,1.1),x:shake(t,C,18)},bob:t>C?1:.35,w:shadow(1075,1572,95)+W+shadow(400,1702,130)+Q+(t<C&&t>=th?fly(arc,u,.95,560):'')+shadow(dx,df,130-lift*.15)+dust(900,1690,(t-1.38)/.45,.8)+D+burst(B[0],B[1],(t0-C)/.45,190),u:t>C?big(o.label||'PICKED!',t0,C+.1,'#ff5a4a',190):''}},
// SEVERAL PICKS in one game: every throw goes to a different man in the wrong shirt. o.n 2-5, one every .6 s. (n*.6)+1.2 s
picks(t,o={}){const n=Math.max(2,Math.min(5,o.n||3)),q=T(o,'us',OFF,QB),d=T(o,'them',OPP,{}),g=.6,N=[[1120,1580,.74],[285,1580,.74],[955,1500,.64],[450,1500,.64],[700,1440,.58]].slice(0,n),end=n*g+.12,i=Math.floor(t/g),lt=t-i*g;let w='';
  const got=N.map((_,j)=>t>=j*g+.5);
  for(const j of[4,3,2,1,0].filter(j=>j<n)){const[x,f,s]=N[j],a=j*g,l=kf(t,[[a+.2,0],[a+.5,150,'power2.out'],[a+.72,0,'power2.in']]),h=got[j]&&t>a+.72?Math.abs(S((t-a)*8))*34:0,r=t>a+.25;w+=shadow(x,f,90)+at(x,f-l-h,s,{...d,num:[24,21,31,20,55][j],skin:SK[(j*2+3)%5],mood:got[j]?'happy':'mad',look:[x>700?-.8:.8,.8],L:r?[-80,-135]:[-130,130],R:r?[70,-150]:[130,130],inR:got[j]?ball(-6,-24,1.05,-20):''})}
  const live=t<n*g,side=live&&N[i][0]<700?-1:1,v=kf(live?lt:9,[[0,0],[.16,1],[.24,2,'power3.in'],[.5,2],[9,2]]),arm=v<1?mx([130,120],[-140,-10],v):mx([-140,-10],[128,-70],v-1),fall=P(t,end+.1,end+.5,'power2.in');
  w+=shadow(700,1810,170)+at(700,1810,1.05,{...q,flip:side,mood:live?(i?'shock':'mad'):'sad',tilt:live?(v<1?-8*v:6):-fall*0,look:[.8,-.5],hr:live?0:14,L:live?[-140,130]:mx([-140,130],[-96,215],P(t,end,end+.3)),armsBack:live&&lt<.2,R:live?arm:mx([128,-70],[96,215],P(t,end,end+.3)),squash:live?0:P(t,end,end+.25,'back.out(3)')*.08,inR:live&&lt<.24?ball(0,-20,.8,-35):'',extra:live?'':tears(t,4)});
  if(live&&lt>=.24&&lt<.5){const[x,f,s]=N[i],A=hand(700,1810,1.05,[128,-70],side),B=[x+s*70,f-384*s-150-s*165];w+=fly(p=>[mix(A[0],B[0],p),mix(A[1],B[1],p)-S(p*Math.PI)*120],(lt-.24)/.26,mix(1.1,.75,(lt-.24)/.26),500,.35)}
  N.forEach(([x,f,s],j)=>{w+=burst(x+s*70,f-384*s-150-s*165,(t-j*g-.5)/.3,110)});
  const c=got.filter(Boolean).length;return{cam:{...cam(t,1.16,1.03,2),x:c?shake(t,(c-1)*g+.5,9,.2):0},bob:1,w,u:c?big(c+(c>1?' PICKS':' PICK'),t,(c-1)*g+.5,'#ff5a4a',180):''}},
// FUMBLE: hit from behind, the ball squirts out, bounces off its point, everybody dives. He notices last. 3.0 s
fumble(t0,o={}){const H=.7,t=hold(t0,H,.12),a=T(o,'us',OFF,RB),d=T(o,'them',OPP,{num:52}),r=run(t,2.8,1.1),x=kf(t,[[0,250],[H,560,'none'],[1.5,900,'power1.out']]),go=t<1.35;
  const by=(u)=>{const k=[[0,1330],[.3,1010],[.62,1690],[.84,1470],[1.08,1700],[1.22,1610],[1.36,1705],[1.62,1130],[1.96,1715],[2.08,1640],[2.2,1715]];return kf(u,k.map(([m,v],i)=>[m,v,i%2?'power1.out':'power2.in']))},bx=u=>kf(u,[[0,620],[.62,480],[1.08,790],[1.36,700],[1.96,1040],[2.2,1100]]),bu=t-H;
  const dx=kf(t,[[0,-40],[H,360,'power1.in'],[1.0,330],[1.75,490,'power2.in']]),dv=P(t,1.45,1.85,'power2.in'),x2=kf(t,[[1.2,1420],[1.9,925,'power2.in']]),dv2=P(t,1.5,1.9,'power2.in');
  let w=shadow(x,1640,120)+at(x,1640-(go?r.bob:t>1.95?Math.abs(S((t-1.95)*11))*48:0),1,{...a,mood:t<H?'smug':t<1.7?'calm':'shock',hr:t<H?0:kf(t,[[H,-10],[1,0]]),tilt:t<H?9:kf(t,[[H,20],[1.1,4]]),look:t<1.6?[1,0]:kf(t,[[1.6,[1,0]],[1.85,[-1.2,1.2]]]),step:go?r.step:null,L:[-130,130+S(t*18)*30],R:t<1.75?[112,160]:mx([112,160],[84,-70],P(t,1.75,2,'back.out(2)')),inR:t<H?ball(-10,-14,.88,-50):''});
  w+=shadow(dx,1700,130)+dive(dx,1690,1,dv,{...d,dir:1,mood:t<H?'mad':'shock',step:t<H||t>1.1?run(t,3,1).step:null,L:[-60,-10],R:t<H?kf(t,[[0,[140,120]],[H-.1,[130,20]],[H,[205,120],'power3.in']]):[150,-60+dv*20],look:[.8,.6]});
  if(t>1.15)w+=dive(x2,1720,1.02,dv2,{...d,dir:-1,num:90,skin:'#d9a57c',flip:-1,mood:'mad',step:run(t,3,1).step,L:[-60,-10],R:[150,-50],look:[.8,.6]});
  if(bu>=0)w+=shadow(bx(bu),1740,bu>.4?50:0)+fly(m=>[bx(m*2.2),by(m*2.2)],cl(bu/2.2,0,.9999),1.05,2100,.055);
  w+=burst(590,1330,(t0-H)/.4,170)+dust(700,1760,(t-1.88)/.6,1.5)+turf(700,1740,(t-1.88)/.7);
  return{cam:{...cam(t0,1.17,1.05,1.4),x:shake(t,H,20)+shake(t,1.88,12)},bob:.8,w,u:t>H?big(o.label||'FUMBLE!',t0,H+.1,'#ff5a4a',190):''}},
// SACK: he is still reading the field when a shadow gets bigger over him. 2.6 s
sack(t0,o={}){const H=1.15,t=hold(t0,H,.13),q=T(o,'us',OFF,QB),d=T(o,'them',OPP,DL),k=P(t,.55,H,'power2.in'),f=t>=H,s=mix(.95,1.55,k),flat=f?P(t,H,H+.1,'power4.out'):0,b=kf(t,[[0,0],[.5,1,'none']]);
  let w=`<ellipse cx="700" cy="1735" rx="${mix(90,330,k)}" ry="${mix(14,60,k)}" fill="#000" opacity="${.2+.35*k}"/>`;
  const Q=f?`<g transform="translate(700,1735) scale(${1+.45*flat},${1-.62*flat}) translate(-700,-1735)">`+at(700,1735,1.12,{...q,mood:'shock',L:[-190,60],R:[190,60]})+'</g>':at(700+S(b*6)*20,1735-Math.abs(S(t*13))*14*(t<.55?1:0),1.12,{...q,mood:t<.8?'smug':'shock',look:t<.8?[kf(t,[[0,-1],[.35,1],[.6,-.6]]),0]:[0,-1.6],L:[-120,110],R:[70,95],inR:ball(-34,-6,.85,-20)});
  const dy=f?1590-Math.abs(S((t-H)*7))*24*(t<H+.45?0:1):mix(-260,1590,P(t,.62,H,'power2.in'));
  w+=Q+(t>.62?at(700,dy,s*.82,{...d,mood:f?'smug':'mad',tilt:f?0:S(t*20)*3,L:f?mx([-190,40],[-118,-50],P(t,H+.35,H+.55,'back.out(2)')):[-190,20],R:f?mx([190,40],[118,-50],P(t,H+.35,H+.55,'back.out(2)')):[190,20],eL:[-210,150],eR:[210,150]}):'');
  if(f){const m=t-H;w+=ball(mix(760,1150,cl(m/.8)),1600-Math.abs(S(m*6))*160*Math.exp(-m*2.2)+90*cl(m*3),.9,m<1.05?m*600:630)}
  w+=turf(700,1700,(t-H)/.8,13)+dust(700,1740,(t-H)/.55,2.1)+burst(700,1560,(t0-H)/.38,330);
  return{cam:{...cam(t0,1.2,1.05,1.2),x:shake(t,H,30,.45),y:-Math.abs(shake(t,H,22,.4))},bob:.8,w,u:f?big(o.label||'SACKED!',t0,H+.12,'#ff5a4a',190):''}},
// TOUCHDOWN: launches over a diving tackler, crosses the line, spikes it. 2.8 s
td(t0,o={}){const L=1.05,t=hold(t0,1.62,.1),a=T(o,'us',OFF,RB),d=T(o,'them',OPP,{num:33}),x=kf(t,[[0,180],[.45,400,'none'],[L,800,'none'],[1.25,820]]),lift=kf(t,[[.42,0],[.74,330,'power2.out'],[L,0,'power2.in']]),r=run(t,3,1.1),dv=P(t,.3,.62,'power2.in'),sp=1.62;
  const gl=`<path d="M900 1424 L1010 1920 H1400 V1424Z" fill="${(o.us&&o.us.shirt)||OFF.shirt}"/><path d="M892 1424 L1000 1920" stroke="#fff" stroke-width="22"/><path d="M880 1424 v-92 h30 v92z" fill="#ff7a1a" stroke="#111" stroke-width="7"/>`;
  const arm=t<L?[112,150]:kf(t,[[L,[112,150]],[1.4,[120,-165],'power2.out'],[sp,[140,190],'power4.in'],[1.8,[160,-110],'back.out(2)']]);
  let w=gl+shadow(620,1720,150)+dive(kf(t,[[0,960],[.62,600]]),1700,1,dv,{...d,dir:-1,flip:-1,mood:t<.6?'mad':'shock',L:[-60,20],R:[160,20],step:t<.3?run(t,3,1).step:null})+shadow(x,1690,150-lift*.2);
  const j=t>1.8?Math.abs(S((t-1.8)*7))*70:0,X=mix(x,820,P(t,L,1.25));
  w+=dust(800,1700,(t-L)/.4)+at(X,1690-lift-(t<.42?r.bob:0)-j,1.14,{...a,mood:t<.74?'mad':'happy',tilt:kf(t,[[0,9],[.5,-8],[.8,12],[L,0]]),step:t<.42?r.step:lift>10?.22:null,L:t<L?[-150,70]:t<1.8?[-140,130]:[-150,-110],R:arm,inR:t<sp?ball(0,-24,.95,t<L?-50:0):''});
  if(t>=sp){const m=t-sp;w+=ball(990+m*90,1700-Math.abs(S(Math.min(m*3.1,Math.PI)))*620,.95,m*900)}
  w+=turf(985,1710,(t-sp)/.6)+burst(985,1690,(t0-sp)/.4,170)+(t>sp?conf(t,o.cols||['#1f3f7a','#fff','#ffd12e'],46):'');
  return{cam:{...cam(t0,1.16,1.04,1.6),x:shake(t,sp,18)},bob:t>L?1.3:.6,w,u:t>L?big(o.n>1?o.n+' TDs':(o.label||'TOUCHDOWN'),t0,L+.05,'#ffd12e',o.n>1?200:128):''}},
// RUSHING YARDS: runs at us, tacklers bounce off the stiff arm, the number climbs. o.v yards. 3.0 s
rush(t,o={}){const D=2.6,a=T(o,'us',OFF,RB),d=T(o,'them',OPP,{}),r=run(t,3,1.3),H=[.55,1.2,1.85],v=Math.round((o.v||187)*P(t,.15,D,'power1.inOut'));let w=[...Array(7)].map((_,i)=>{const z=((i/7+t*.75)%1),y=1424+Math.pow(z,2.1)*500;return `<path d="M0 ${y} H1400" stroke="#fff" stroke-width="${3+z*16}" opacity=".85"/>`}).join(''),front='';
  let hit=0,sd=1;H.forEach((h,i)=>{const s=i%2?-1:1,b=t<h,q=b?(t-h+.5)/.5:(t-h)/.6;if(Math.abs(t-h)<.2){hit=1-Math.abs(t-h)/.2;sd=s}if(q<0||q>1)return;const x=b?mix(700+s*690,700+s*285,q*q):700+s*(285+q*720),f=b?1700:1700-S(q*Math.PI*.8)*420;w+=(b?shadow(x,1705,110):'')+at(x,f,b?.98:.98+q*.25,{...d,flip:-s,num:[55,23,94][i],skin:SK[(i*3)%5],mood:b?'mad':'shock',tilt:b?-s*14:s*q*300,L:b?[120,40]:[-190,40],R:b?[180,20]:[190,40],step:b?run(t,3,1).step:null});front+=burst(700+s*285,1350,(t-h)/.28,95)});
  const reach=mx([140,150],[215,60],hit),arms=sd>0?{L:[-112,160],R:reach,inL:ball(10,-14,.85,50)}:{R:[112,160],L:[-reach[0],reach[1]],inR:ball(-10,-14,.85,-50)};
  w+=shadow(700,1760,190)+at(700,1760-r.bob,1.28,{...a,mood:hit>.2?'mad':'smug',tilt:hit*sd*6+S(t*9)*2,step:r.step,...arms})+front;
  return{cam:{...cam(t,1.15,1.04,1),x:H.reduce((x,h)=>x+shake(t,h,14,.25),0)},bob:.8,w,u:pop(540,640,bk(t,.12)*(t>D?1+.12*Math.max(0,1-(t-D)*5):1),txt(v,0,0,240,{f:t>D?'#ffd12e':'#fff'})+txt('RUSH YARDS',0,78,54))}},
// PASSING YARDS: we ride along with the ball while the number climbs, then it drops into his hands. 3.0 s
pass(t,o={}){const a=T(o,'us',OFF,QB),wr=T(o,'us',OFF,{...WR,skin:'#8a5a3a'}),R=.45,C=2.3,v=Math.round((o.v||412)*P(t,R,C,'power1.inOut'));let w='',pan=kf(t,[[R,0],[.95,1,'power2.in'],[1.75,1],[C,2,'power2.out']]);const qx=430-pan*1300,wx=700+(2-pan)*1150;
  const sl=pan*1800,wx1=(x,v)=>x+(x-700)*.7*v;w+=`<rect y="1424" width="1400" height="500" fill="#3f9142"/>`;for(let i=-1;i<13;i++){const x=i*520+150-sl;if(x<-1300||x>2100)continue;const N=['','10','20','30','40','50','40','30','20','10','G'][i+1]||'',k=wx1(x,.46);if(i%2)w+=`<path d="M${x} 1424 H${x+520} L${wx1(x+520,1)} 1920 H${wx1(x,1)}Z" fill="#37833b"/>`;w+=`<path d="M${x} 1424 L${wx1(x,1)} 1920" stroke="#fff" stroke-width="13"/>`+(N.length>1?txt(N[0],k-58,1690,120,{ns:1})+txt(N[1],k+58,1690,120,{ns:1}):'')}w+=`<path d="M0 1424 H1400" stroke="#fff" stroke-width="14"/>`;
  const u=cl((t-R)/(C-R)),B=[wx+62,905],A=hand(430,1700,1.12,[128,-80]),bx=u<=0?A[0]:kf(t,[[R,A[0]],[.95,700,'power2.out'],[1.75,720],[C,762]]),y=kf(t,[[R,A[1]],[1.2,960,'power2.out'],[1.6,960],[C,1000,'power1.in']]);
  if(qx>-300)w+=shadow(qx,1700,140)+at(qx,1700,1.12,{...a,mood:t<.25?'mad':'smug',look:[1,-.6],tilt:kf(t,[[0,0],[.22,-10],[R,9,'power3.in'],[.7,3]]),L:[-140,120],armsBack:t<.38,R:kf(t,[[0,[120,60]],[.24,[-150,-20],'power2.out'],[R,[128,-80],'power3.in'],[.65,[150,180]]]),inR:t<R?ball(0,-20,.8,-35):''});
  if(wx<1500){const r=run(t,3,1.1),j=t>C?Math.abs(S((t-C)*8))*46:0;w+=shadow(wx,1710,140)+at(wx,1710-(t<C?r.bob:j),1.12,{...wr,mood:'happy',look:t<C?[-.7,-1.2]:[0,0],step:t<C?r.step:null,L:t<C?[10,-150]:[-150,-100],R:[90,-150],inR:t>=C?ball(-10,-26,.95,-20):''})}
  if(t>=R&&t<C){const g=S(cl((t-.8)/1.1)*Math.PI),sz=mix(.9,2.6,g);w+=(g>.05?`<g opacity="${g}">${speed(t,640,10)}</g>`:'')+`<g transform="translate(${bx},${y+S(t*15)*8*g}) rotate(${mix(-28,16,u)})"><path d="M${-70*sz} ${-26*sz} h${-190*g} M${-84*sz} 0 h${-270*g} M${-70*sz} ${26*sz} h${-190*g}" stroke="#fff" stroke-width="13" stroke-linecap="round" opacity=".8"/>${ball(0,0,sz)}<path d="M${-40*sz} ${-10*sz+S(t*40)*14*sz} q${40*sz} ${-14*sz} ${80*sz} 0" fill="none" stroke="#fff" stroke-width="5" opacity=".45"/></g>`}
  w+=burst(762,1000,(t-C)/.35,150);
  return{cam:{...cam(t,1.13,1.03,.8),x:shake(t,C,10,.2)},bob:.7,w,u:pop(540,640,bk(t,R)*(t>C?1+.12*Math.max(0,1-(t-C)*5):1),txt(v,0,0,240,{f:t>C?'#ffd12e':'#fff'})+txt('PASS YARDS',0,78,54))}},
// DROP: wide open, off the hands, off the hands again, off the helmet. 2.8 s
drop(t,o={}){const a=T(o,'us',OFF,{...WR,skin:'#8a5a3a'}),C=.6,P0=[[0,[1500,420]],[C,[700,955],'power1.in'],[.82,[770,800],'power2.out'],[1.0,[630,960],'power2.in'],[1.22,[720,730],'power2.out'],[1.45,[705,1045],'power2.in'],[1.66,[930,930],'power2.out'],[2.05,[1010,1735],'power2.in'],[2.2,[1050,1650],'power2.out'],[2.36,[1080,1735],'power2.in']],b=kf(t,P0),ju=t<1.45?S(t*24)*26*(t>C?1:0):0,bonk=t>=1.45,sad=t>2.05,y=1720;
  const Lh=t<1.45?[-60+ju*.6,-128+Math.abs(ju)]:mx([-60,-120],[-150,190],P(t,1.5,1.8)),Rh=t<1.45?[64+ju*.6,-128+Math.abs(S(t*24+1.5)*26*(t>C?1:0))]:mx([64,-120],[150,190],P(t,1.5,1.8));
  let w=shadow(700,y,190)+at(700,y,1.3,{...a,mood:t<C?'happy':sad?'sad':'shock',look:sad?[1,1.4]:[cl((b[0]-700)/200,-1,1),bonk?.6:-1.2],hr:bonk?kf(t,[[1.45,-13],[1.9,0,'elastic.out(1,.4)']]):0,tilt:t<1.45?ju*.12:0,L:Lh,R:Rh,squash:bonk?kf(t,[[1.45,.12],[1.75,0]]):0});
  w+=shadow(b[0],1770,b[1]>1500?55:0)+(t<C?fly(m=>kf(m*C,P0),t/C,1.15,540,.35):ball(b[0],b[1],1.15,t<2.36?t*700:1652));
  for(const[m,x,yy]of[[C,700,955],[1.0,630,960]])w+=burst(x,yy,(t-m)/.22,90,'#fff');w+=burst(705,1045,(t-1.45)/.35,190)+dust(1010,1770,(t-2.05)/.4,.6);
  return{cam:{...cam(t,1.17,1.05,1.4),x:shake(t,1.45,16,.3)},bob:t<C?1:.2,w,u:t>1.45?big(o.n>1?o.n+' DROPS':(o.label||'DROPPED IT'),t,1.5,'#ff5a4a',150):''}},
// MISSED KICK off the upright. Use BG.stadium with post:1, postx:1022. 2.8 s
kick(t0,o={}){const K0=.55,D=1.3,t=hold(t0,D,.1),a=T(o,'us',OFF,{num:3}),x=kf(t,[[0,250],[K0,500,'power1.in'],[.8,540]]),r=run(t,2.6,1),hx=874,hy=960,f=u=>[mix(610,hx,u),mix(1690,hy,u)-S(u*Math.PI)*330],u=cl((t-K0)/(D-K0)),m=t-D;
  const sw=t<K0?0:kf(t,[[K0,1],[1,0]]);let w=shadow(x,1700,130)+(t<K0?ball(610,1665,.85,-80):'')+at(x,1700-(t<K0-.1?r.bob:0),1.05,{...a,mood:t<K0?'mad':t<D?'happy':'shock',look:t<K0?[1,1]:[1,-1],tilt:-sw*13,step:t<K0-.1?r.step:sw>0?.25:null,L:t<D?[-150,40]:mx([-150,40],[-84,-70],P(t,D+.1,D+.35,'back.out(2)')),R:t<K0?[140,140]:t<D?[150,-90]:mx([150,-90],[84,-70],P(t,D+.1,D+.35)),...(t>D+.1?{eL:[-190,60],eR:[190,60]}:{})});
  if(t>=K0&&t<D)w+=fly(f,u,mix(.85,.62,u),900,.3);if(m>=0)w+=ball(hx-m*250,hy-m*260+m*m*900>1640?1690:hy-m*260+m*m*900,.62,m*800);
  w+=turf(610,1700,(t-K0)/.5,7)+burst(hx,hy,(t0-D)/.4,130);
  return{cam:{...cam(t0,1.12,1.03,1.3),x:shake(t,D,16)},bob:t<D?1:.1,w,u:m>=0?big(o.label||'DOINK!',t0,D+.05,'#ff5a4a',210):''}},
};
