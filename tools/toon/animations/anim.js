// Five Benchwarmer 2D ideas, Bang Motion style: one paused GSAP timeline per scene drives plain numbers, draw() turns them into a frame.
const W=1080,H=1920,E=n=>gsap.parseEase(n),cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),P=(t,a,b,e='power2.inOut')=>E(e)(cl((t-a)/(b-a))),mix=(a,b,u)=>a+(b-a)*u,mx=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u));
const txt=(s,x,y,z,o={})=>`<text x="${x}" y="${y}" text-anchor="${o.a||'middle'}" font-family="Toon" font-size="${z}" fill="${o.f||'#fff'}" ${o.ns?'':`stroke="#111" stroke-width="${o.w||z*.16}" paint-order="stroke" stroke-linejoin="round"`} opacity="${o.o??1}">${s}</text>`;
const popAt=(x,y,k,g)=>`<g transform="translate(${x},${y}) scale(${Math.max(.001,k)})">${g}</g>`;
const card=(s,w,z=54,f='#fff',c='#111')=>`<rect x="${-w/2}" y="${-z*.95}" width="${w}" height="${z*1.75}" rx="22" fill="${f}" stroke="#111" stroke-width="8"/>`+txt(s,0,z*.3,z,{f:c,ns:1});
const head=(n,s,t)=>`<linearGradient id="tp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".8"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient><rect width="${W}" height="430" fill="url(#tp)"/>`+popAt(W/2,190,P(t,0,.35,'back.out(1.8)'),txt(n+'. '+s,0,0,Math.min(96,960/((s.length+3)*.62))));
const FAN={full:1,hat:'beanie',hc:'#c8102e',hs:'#fff',shirt:'#c8102e',trim:'#fff',num:12,pants:'#3b5575',skin:'#d9a57c'};
function roast(t){const lose=t>2.5,sq=P(t,3.4,4.1,'power3.in')*.42-P(t,4.1,4.5,'back.out(2)')*.1,j=t<2.4?Math.abs(Math.sin(t*6.4))*110:0,fz=t>2.4&&t<3.3;
  let g=stadium(W,H,'#0e2440',lose?'#33485c':'#3d7fb0',{hz:1300,q:86,rows:6,cheer:lose?0:t});
  const f=lose?1:0,flip=Math.abs(Math.cos(P(t,2.3,2.75)*Math.PI));
  g+=`<g transform="translate(540,560) scale(1,${Math.max(.06,flip)})"><rect x="-370" y="-150" width="740" height="300" rx="24" fill="#15181c" stroke="#111" stroke-width="12"/><rect x="-350" y="-130" width="700" height="260" rx="14" fill="none" stroke="#5a636b" stroke-width="6"/>`+txt('HOME',-190,-50,60,{ns:1})+txt('AWAY',190,-50,60,{ns:1})+txt('24',-190,90,140,{ns:1,f:'#f5b700'})+txt(t>2.52?'27':'20',190,90,140,{ns:1,f:t>2.52?'#ff5a4a':'#f5b700'})+txt(t>2.52?'0:00':'0:03',0,50,58,{ns:1,f:'#9fb0bb'})+`</g>`;
  if(t>3.5){const hgt=P(t,3.5,6,'sine.inOut')*260;g+=''; }
  const u=P(t,2.4,2.55,'power4.out'),v=P(t,3.4,4),w=Math.sin(t*12.8)*30,up=[-165,-150+w],up2=[165,-150-w];
  const L=mx(mx(up,[-190,120],u),[-105,-45],v),R=mx(mx(up2,[190,120],u),[105,-45],v);
  const drops=t>3.7?[0,1,2,3,4,5].map(i=>{const q=((t-3.7)*1.1+i/6)%1,s=i%2?1:-1;return `<path d="M0 -20 q-17 26 0 38 q17 -12 0 -38z" transform="translate(${s*(40+q*120)},${20-Math.sin(q*Math.PI)*70+q*190})" fill="#7cc6f0" stroke="#111" stroke-width="5"/>`}).join(''):'';
  g+=`<ellipse cx="540" cy="1705" rx="${240-j*.8}" ry="34" fill="#000" opacity=".28"/>`+person({...FAN,x:540,y:1065-j,s:1.62,mood:t<2.4?'happy':t<3.4?'shock':'sad',L,R,eL:mx([-205,40],[-200,150],v),eR:mx([205,40],[200,150],v),squash:Math.max(0,sq)+(t<2.4?(j<18?.05:0):0),hr:fz?Math.sin(t*50)*2:0,extra:drops});
  if(t>4.4)g+=popAt(540,830,P(t,4.4,4.75,'back.out(2)'),card('EVERY. SINGLE. YEAR.',800,66));
  return g+head(1,'TEAM ROAST',t)}
const tok=(x,y,c,h,m,s=.72,o={})=>person({x,y,s,hat:'helmet',hc:h,shirt:c,trim:'#fff',pads:1,mood:m,...o});
function play(t){let g=`<rect width="${W}" height="${H}" fill="#3f8a3e"/>`;for(let i=0;i<12;i++)g+=`<rect y="${i*170}" width="${W}" height="85" fill="#000" opacity=".06"/><path d="M0 ${i*170} H${W}" stroke="#fff" stroke-width="6" opacity=".45"/>`;
  const los=1290;g+=`<path d="M0 ${los} H${W}" stroke="#2c6bd8" stroke-width="14"/><path d="M0 ${los-510} H${W}" stroke="#f2cf2a" stroke-width="14"/>`;
  const go=P(t,1.7,3.6,'none'),route=q=>q<.45?[200,mix(1370,1120,q/.45)]:[mix(200,560,(q-.45)/.55),mix(1120,930,(q-.45)/.55)];
  const wr=route(go),after=P(t,3.6,5,'power1.in'),wx=[mix(wr[0],720,after),mix(wr[1],600,after)];
  const dp=P(t,.7,1.5);const N=40;let d='';for(let i=0;i<=N*dp;i++){const p=route(i/N);d+=(i?'L':'M')+p[0]+' '+(p[1]+10)}
  if(d)g+=`<path d="${d}" fill="none" stroke="#111" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#ff6b1a" stroke-width="17" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 34"/>`;
  const dg=P(t,1.9,3.4),db=[mix(230,330,dg),mix(1050,1080,dg)];
  [340,450,560,670,780].forEach((x,i)=>{const sh=t>1.7?Math.sin(t*14+i)*5:0;g+=tok(x,1130+sh,'#6a3fa0','#5b3390','mad',.42)+tok(x,1395+sh,'#ff6b1a','#1b1b1b','calm',.42)});
  g+=tok(db[0]+(t>3.6?after*110:0),db[1]-after*250,'#6a3fa0','#5b3390',t>2.7?'shock':'mad',.6)+tok(930,800,'#6a3fa0','#5b3390',t>3.8?'shock':'mad',.6);
  const th=P(t,2.8,3.6,'none'),q=[560,1620];
  g+=person({x:q[0],y:q[1],s:.66,hat:'helmet',hc:'#1b1b1b',hs:'#ff6b1a',shirt:'#ff6b1a',trim:'#fff',num:7,pads:1,mood:'mad',R:mx([150,-60],[170,60],P(t,2.7,2.95)),inR:t<2.8?ball(0,-30,.9,-30):''});
  g+=person({x:wx[0],y:wx[1],s:.66,hat:'helmet',hc:'#1b1b1b',hs:'#ff6b1a',shirt:'#ff6b1a',trim:'#fff',num:81,pads:1,mood:t>3.6?'happy':'calm',tilt:t>1.7?Math.sin(t*16)*5:0,L:t>2.6&&t<3.7?[-60,-110]:[-140,150],R:t>2.6&&t<3.7?[90,-110]:[110,120],inR:t>3.6?ball(-6,-10,.8,-40):''});
  if(th>0&&th<1){const e=route(1);g+=ball(mix(q[0]+110,e[0]+20,th),mix(q[1]-60,e[1]-90,th)-Math.sin(th*Math.PI)*70,.8+Math.sin(th*Math.PI)*.35,-65)}
  if(t<2.7&&t>.5)g+=popAt(740,1560,P(t,.5,.85,'back.out(2)'),''),g+=popAt(330,860,P(t,.8,1.1,'back.out(2)'),card('THE SLANT',430,60));
  if(t>4)g+=popAt(540,390,P(t,4,4.3,'back.out(2)'),card('CUT INSIDE. CATCH IT IN STRIDE.',930,50));
  return g+head(2,'PLAY BREAKDOWN',t)}
const RB=[['SANDERS',15269,'#0076b6','#b0b7bc',20,'#7a4a2e'],['GORE',16000,'#aa0000','#b3995d',21,'#7a4a2e'],['PAYTON',16726,'#c83803','#0b162a',34,'#8a5a3a'],['SMITH',18355,'#ffffff','#9aa3a8',22,'#8a5a3a']];
function race(t){let g=stadium(W,H,'#1a1330','#5b3f86',{hz:1560,q:86,rows:7,cheer:t*.6});
  g+=popAt(540,350,P(t,.2,.5,'back.out(1.8)'),card('CAREER RUSHING YARDS',860,60,'#f5b700'));
  RB.forEach((r,i)=>{const x=160+i*253,k=P(t,.7+i*.12,3.7+i*.2,'power2.inOut'),v=r[1]*k,h=v/18355*690,done=t>3.9+i*.2,win=i==3&&t>4.6;
    const wob=done?0:Math.sin(t*15+i)*4;
    g+=`<rect x="${x-104}" y="${1640-h}" width="208" height="${h+40}" fill="${i==2?'#0b162a':i==3?'#003594':r[2]}" stroke="#111" stroke-width="9"/><rect x="${x+58}" y="${1640-h+5}" width="42" height="${h+30}" fill="#000" opacity=".18"/>`;
    g+=person({x,y:1640-h-268-(win?Math.abs(Math.sin(t*7))*45:0),s:.7,full:1,hat:'helmet',hc:r[3],shirt:i==3?'#003594':i==2?'#0b162a':r[2],trim:i==2?'#c83803':'#fff',num:r[4],pads:1,skin:r[5],tilt:wob,mood:win?'happy':done?(i==3?'smug':'calm'):'shock',look:done&&i<3?[1.2,-1]:[0,0],L:win?[-150,-120]:done?[-125,215]:[-180,60+wob*5],R:win?[150,-120]:done?[125,215]:[180,60-wob*5]});
    g+=(h>95?1:0)&&txt(Math.round(v).toLocaleString('en-US'),x,1640-h+82,54)||'';g+=txt(r[0],x,1760,46)});
  return g+head(3,'STAT RACE',t)}
function life(t){const seg=[0,1.75,3.5,5.25,7.2],i=t<1.75?0:t<3.5?1:t<5.25?2:3,u=(t-seg[i])/(seg[i+1]-seg[i]);
  const bg=[['#f0b45a','#f7dca0','#b58a4a'],['#ff9a3c','#ffd2a0','#3f7d3d'],['#04304f','#4f9fd0','#3f7d3d'],['#2b3350','#c98a6a','#6a6f78']][i];
  let g=`<linearGradient id="lf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></linearGradient><rect width="${W}" height="${H}" fill="url(#lf)"/>`;
  const sx=t*300;
  if(i==0){for(let k=0;k<5;k++){const x=k*430-(sx*.6)%430;g+=`<g opacity=".55"><path d="M${x} 1400 v-190 l110 -90 l110 90 v190z" fill="#a8743c" stroke="#111" stroke-width="7"/><rect x="${x+85}" y="1290" width="50" height="110" fill="#5b3b1e"/></g>`}g+=`<circle cx="850" cy="560" r="95" fill="#fff3c4"/>`}
  if(i==1||i==2)for(let r=0;r<6;r++)for(let k=-1;k<14;k++)g+=`<circle cx="${k*90+(r%2)*45-(sx*.3)%90}" cy="${1040+r*62-Math.abs(Math.sin(t*9+k+r))*9}" r="30" fill="#000" opacity="${.1+r*.03}"/>`;
  if(i==3){for(let k=0;k<6;k++){const x=k*300-(sx*.35)%300;g+=`<rect x="${x}" y="${1000+(k*97%180)}" width="210" height="420" fill="#000" opacity=".22"/>`}}
  g+=`<rect y="1400" width="${W}" height="520" fill="${bg[2]}"/><path d="M0 1400 H${W}" stroke="#111" stroke-width="9"/>`;for(let k=0;k<7;k++){const x=k*220-sx%220;g+=`<path d="M${x} 1640 h110" stroke="#fff" stroke-width="12" opacity=".5"/>`}
  const who=[{s:.95,hat:'hair',hc:'#1c1310',shirt:'#fff',trim:'#c0392b',num:null,pants:'#3b5575',mood:'happy',c1:'WICHITA, KANSAS',c2:'1968'},{s:1.35,hat:'helmet',hc:'#fff',hs:'#ff7300',shirt:'#ff7300',trim:'#111',num:21,mood:'mad',c1:'HEISMAN TROPHY',c2:'1988'},{s:1.55,hat:'helmet',hc:'#b0b7bc',hs:'#0076b6',shirt:'#0076b6',trim:'#fff',num:20,mood:'smug',c1:'DETROIT',c2:'1989'},{s:1.55,hat:'hair',hc:'#1c1310',shirt:'#59636d',trim:'#fff',num:null,pants:'#2f3a44',mood:'calm',c1:'HE WALKS AWAY',c2:'1999'}][i];
  const st=t*(i==3?1.1:2.1),fl=P(u,0,.14,'back.out(2.5)'),bo=Math.abs(Math.sin(st*Math.PI*2))*16*who.s,yy=1600-384*who.s-bo;
  const case_=`<g transform="translate(0,14)"><path d="M-22 0 Q0 -30 22 0" fill="none" stroke="#111" stroke-width="10"/><rect x="-70" y="0" width="140" height="96" rx="12" fill="#a86b3a" stroke="#111" stroke-width="7"/><path d="M-36 0 V96 M36 0 V96" stroke="#111" stroke-width="6"/></g>`;
  const sw=Math.sin(st*Math.PI*2)*60;
  g+=`<ellipse cx="540" cy="1610" rx="${130*who.s}" ry="24" fill="#000" opacity=".25"/><g transform="translate(540,1600) scale(${.8+fl*.2}) translate(-540,-1600)">`+person({...who,x:540,y:yy,full:1,pads:who.hat=='helmet',skin:'#7a4a2e',step:st%1,tilt:i==3?0:4,hr:i==3?6:0,look:[i==3?-.6:1,0],L:[-120-sw*.5,190-Math.abs(sw)*.4],R:i==3?[140,215]:i==0?[120+sw*.5,190-Math.abs(sw)*.4]:[118,170],eR:i==3?[150,170]:null,inR:i==3?case_:i==0?'':ball(-10,-14,.85,-55)}).replaceAll('null','')+`</g>`;
  g+=popAt(540,560,P(u,.02,.22,'back.out(2)'),txt(who.c2,0,0,230))+popAt(540,700,P(u,.12,.3,'back.out(2)'),card(who.c1,Math.max(420,who.c1.length*44+90),62));
  if(u<.09&&i)g+=`<rect width="${W}" height="${H}" fill="#fff" opacity="${.85*(1-u/.09)}"/>`;
  return g+head(4,'PLAYER STORY',t)}
function guess(t){const rv=t>4.3,k=P(t,4.3,4.6,'back.out(2)');let g=stadium(W,H,rv?'#04304f':'#0c0f14',rv?'#4f9fd0':'#2a3038',{hz:1420,q:86,rows:6,cheer:rv?t:0,grass:rv?'#3f7d3d':'#1d3320'});
  g+=`<path d="M430 300 L650 300 L960 1800 L120 1800Z" fill="#fff" opacity="${rv?.05:.42}"/>`;
  if(rv)for(let i=0;i<40;i++){const q=t-4.3,a=i*2.4,x=540+Math.cos(a)*(120+i*13)*Math.min(1,q*3),y=900+Math.sin(a)*300*Math.min(1,q*3)+q*q*260;g+=`<rect x="${x}" y="${y}" width="24" height="36" rx="4" transform="rotate(${i*40+q*300} ${x} ${y})" fill="${['#0076b6','#b0b7bc','#f5b700','#fff'][i%4]}" stroke="#111" stroke-width="4"/>`}
  const br=Math.sin(t*4)*6;const me=person({x:540,y:960+br,s:1.75*(rv?.94+.06*k:1),full:1,hat:'helmet',hc:'#b0b7bc',hs:'#0076b6',shirt:'#0076b6',trim:'#fff',num:81,pads:1,stripes:0,skin:'#7a4a2e',mood:'happy',L:rv?[-150,-130]:[-125,205],R:rv?mx([125,205],[175,-110],k):[125,205],inR:rv?ball(0,-34,1,-20):''});
  g+=rv?me:`<filter id="sil"><feColorMatrix values="0 0 0 0 .01  0 0 0 0 .012  0 0 0 0 .02  0 0 0 1 0"/></filter><g filter="url(#sil)">${me}</g>`+txt('?',540,1030+br,250,{f:'#f5b700'});
  const cs=[['1,964 YARDS IN 2012',.5],['RETIRED AT 30',1.7],['THEY CALLED HIM MEGATRON',2.9]];
  if(!rv)cs.forEach((c,i)=>{if(t>c[1])g+=popAt(540,380+i*125,P(t,c[1],c[1]+.3,'back.out(2)'),card(c[0],c[0].length*36+80,52))});
  else g+=popAt(540,560,k,txt('CALVIN',0,-140,140)+txt('JOHNSON',0,0,140));
  if(t>4.3&&t<4.45)g+=`<rect width="${W}" height="${H}" fill="#fff" opacity="${1-(t-4.3)/.15}"/>`;
  return g+head(5,'NAME THE PLAYER',t)}
const SC=[[roast,6],[play,5.6],[race,6.2],[life,7.2],[guess,6.2]],tl=gsap.timeline({paused:true}),S={t:0};let D=0;SC.forEach(s=>{s[2]=D;D+=s[1]});tl.to(S,{t:D,duration:D,ease:'none'});
window.OPENER={DURATION:D,starts:SC.map(s=>s[2]),seek(t){tl.seek(Math.min(t,D-.001));let s=SC[0];for(const c of SC)if(S.t>=c[2])s=c;document.getElementById('r').innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${s[0](S.t-s[2])}<g transform="translate(1048,1880)">${txt('BENCHWARMER',0,0,30,{a:'end',f:'#ff6b1a'})}</g></svg>`}};
document.fonts.load('40px Toon').then(()=>OPENER.ready=true);
