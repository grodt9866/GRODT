/* Benchwarmer SPLIT FIELD engine (Dec 26, 2026). Plain canvas 2D, deterministic: everything is a function of time.
   Two (or one) views of the same field from behind the offense, a divider that slides toward the side being talked about,
   flat team-colored players, ribbons and dots drawn ON the turf, big two-tone line captions, stat cards.
   Our own drawings: colors + numbers only, no logos, no likenesses, round hands (never fingers). README.md has the rules. */
const W=1080,H=1920,OR='#FF762E',INK='#0B1016',WHT='#F6F4EE',GRN='#5FD08A',RED='#FF4B4B',BLU='#4FA3FF';
const cv=document.getElementById('c'),g=cv.getContext('2d');
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,k)=>a+(b-a)*k;
const ease=k=>{k=cl(k);return k*k*(3-2*k)},out=k=>1-Math.pow(1-cl(k),3),back=k=>{k=cl(k);const c=1.9;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
const seg=(t,a,d)=>cl((t-a)/d);
const key=(t,ks)=>{if(t<=ks[0][0])return ks[0][1];for(let i=1;i<ks.length;i++)if(t<=ks[i][0]){const[a,x]=ks[i-1],[b,y]=ks[i];const k=ease((t-a)/(b-a));return Array.isArray(x)?x.map((v,j)=>lerp(v,y[j],k)):lerp(x,y,k)}return ks[ks.length-1][1]};
const rnd=s=>{let x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const mix=(a,b,k)=>{const f=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=f(a),B=f(b);return`rgb(${A.map((v,i)=>Math.round(lerp(v,B[i],k)))})`};
const F=(w,s,f='Inter')=>`${w} ${s}px ${f}`;
function rr(x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}

/* daylight stands: drawn once */
const crowd=(()=>{const c=document.createElement('canvas');c.width=W+200;c.height=420;const q=c.getContext('2d');q.fillStyle='#5c6f86';q.fillRect(0,0,c.width,c.height);
 const pal=['#F6F4EE','#FF762E','#2E5FD0','#F6F4EE','#d94b3d','#F0B83C','#7fa7c9','#FF762E','#3b4b5a'];let n=0;
 for(let r=0;r<11;r++){const y=14+r*38;if(r%6==5){q.fillStyle='#8c9cb0';q.fillRect(0,y-8,c.width,34);q.fillStyle='#fff';q.fillRect(0,y-8,c.width,4);continue}
  for(let i=0;i<50;i++){n++;const x=i*26+(r%2)*13+rnd(n)*6,yy=y+rnd(n+9)*7;q.fillStyle=pal[Math.floor(rnd(n+3)*pal.length)];q.beginPath();q.roundRect(x-10,yy,21,34,8);q.fill();q.fillStyle=['#c79270','#7a4e35','#e0b593'][Math.floor(rnd(n+5)*3)];q.beginPath();q.arc(x,yy-5,7.5,0,7);q.fill()}}
 return c})();

/* one view of the field. cam={x,y,h,f,hor}; box=[x0,x1] on screen. World: X yards left/right, Y yards past the line of scrimmage */
function View(box,cam){const cx=(box[0]+box[1])/2;return{box,cam,p(X,Y,Z=0){const d=Math.max(.8,Y-cam.y);return[cx+cam.f*(X-cam.x)/d,cam.hor+cam.f*(cam.h-Z)/d,cam.f/d]}}}
const SL=60; // the split leans, like a sideline seen at an angle
function clipView(v,fn){g.save();g.beginPath();const a=v.box[0]<=0?-200:v.box[0],b=v.box[1]>=W?W+200:v.box[1];g.moveTo(a+SL,0);g.lineTo(b+SL,0);g.lineTo(b-SL,H);g.lineTo(a-SL,H);g.closePath();g.clip();fn();g.restore()}
function quad(v,x0,y0,x1,y1,c){const a=v.p(x0,y0),b=v.p(x1,y0),d=v.p(x1,y1),e=v.p(x0,y1);g.fillStyle=c;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(d[0],d[1]);g.lineTo(e[0],e[1]);g.fill()}
function field(v,o={}){const hz=v.cam.hor,near=v.cam.y+.9;
 const bx=v.box[0]-80,bw=v.box[1]-v.box[0]+160;let s=g.createLinearGradient(0,0,0,hz-230);s.addColorStop(0,'#58b1ea');s.addColorStop(1,'#d3edfb');g.fillStyle=s;g.fillRect(bx,0,bw,hz);
 g.fillStyle='rgba(255,255,255,.85)';for(const[x,y,r]of[[120,70,46],[180,56,60],[250,74,44],[860,40,40],[920,30,54],[985,46,38]]){g.beginPath();g.ellipse(x+(o.t||0)*4,y,r*1.5,r*.62,0,0,7);g.fill()}
 g.drawImage(crowd,-100+(v.cam.x*-6),hz-268);g.fillStyle='rgba(225,240,250,.16)';g.fillRect(bx,hz-268,bw,268);g.fillStyle='#17324a';g.fillRect(bx,hz-24,bw,26);g.fillStyle=OR;g.fillRect(bx,hz-24,bw,4);
 g.fillStyle='#3d9449';g.fillRect(bx,hz,bw,H-hz);
 const los=o.los??41; // yard line of the line of scrimmage
 for(let y=-40;y<75;y+=5){const Y=y-(los%5);if(Y+5<near)continue;if(((y/5)%2+2)%2)quad(v,-30,Math.max(Y,near),30,Y+5,'#48a556')}
 for(let y=-40;y<75;y+=5){const Y=y-(los%5);if(Y<near)continue;quad(v,-27,Y-.07,27,Y+.09,'rgba(255,255,255,.92)')}
 for(let y=-40;y<45;y++){const Y=y;if(Y<near)continue;for(const X of[-9,-3.1,3.1,9])quad(v,X-.34,Y-.045,X+.34,Y+.05,'rgba(255,255,255,.72)')}
 for(let n=0;n<100;n+=10){const Y=n-los;if(Y<near+1||Y>45)continue;const t=String(n>50?100-n:n);for(const X of[-6.3,6.3]){const p=v.p(X,Y+.5);g.save();g.translate(p[0],p[1]);g.scale(1,cl(v.cam.h/(Y-v.cam.y)*1.25,.12,.9));g.font=F(900,p[2]*1.75);g.textAlign='center';g.fillStyle='rgba(255,255,255,.72)';g.fillText(t,0,0);g.restore()}}
 s=g.createLinearGradient(0,hz,0,hz+200);s.addColorStop(0,'rgba(214,240,214,.5)');s.addColorStop(1,'rgba(214,240,214,0)');g.fillStyle=s;g.fillRect(bx,hz,bw,200);
 s=g.createLinearGradient(0,1380,0,H);s.addColorStop(0,'rgba(8,40,24,0)');s.addColorStop(1,'rgba(8,40,24,.55)');g.fillStyle=s;g.fillRect(bx,1380,bw,H-1380);
 if(o.gain!==undefined&&o.gain!==null){const a=o.gainA??1;g.globalAlpha=a;quad(v,-27,o.gain-.13,27,o.gain+.13,OR);g.globalAlpha=1}}
/* a strip painted on the grass along pts [[X,Y],...], drawn up to fraction k */
function ribbon(v,pts,k,c,w=.42,alpha=.92){let L=0;const d=pts.slice(1).map((p,i)=>{const l=Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]);L+=l;return l});let left=L*cl(k);if(left<=0)return null;const q=[pts[0]];for(let i=0;i<d.length&&left>0;i++){const f=Math.min(1,left/d[i]);q.push([lerp(pts[i][0],pts[i+1][0],f),lerp(pts[i][1],pts[i+1][1],f)]);left-=d[i]}
 g.save();g.globalAlpha=alpha;g.lineCap='round';g.lineJoin='round';const sub=[];for(let i=1;i<q.length;i++)for(let j=0;j<8;j++)sub.push([lerp(q[i-1][0],q[i][0],j/8),lerp(q[i-1][1],q[i][1],j/8)]);sub.push(q[q.length-1]);
 for(let i=1;i<sub.length;i++){const a=v.p(...sub[i-1]),b=v.p(...sub[i]);g.strokeStyle=c;g.lineWidth=b[2]*w;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}g.restore();return q[q.length-1]}
function ball(x,y,r,rot=0,c='#8a4a24'){g.save();g.translate(x,y);g.rotate(rot);g.fillStyle=c;g.beginPath();g.moveTo(-r,0);g.quadraticCurveTo(0,-r*1.15,r,0);g.quadraticCurveTo(0,r*1.15,-r,0);g.fill();g.strokeStyle=WHT;g.lineWidth=Math.max(1,r*.13);g.beginPath();g.moveTo(-r*.38,-r*.12);g.lineTo(r*.38,-r*.12);for(let i=-1;i<2;i++){g.moveTo(i*r*.24,-r*.3);g.lineTo(i*r*.24,r*.06)}g.stroke();g.restore()}

/* PLAYER. origin = feet. s = pixels per yard (a player is 2.05 yards tall).
   o: {j jersey, p pants, h helmet, s socks, n number, skin, front, low 0..1 (crouch), run phase or null, lean rad, arms 'down|block|carry|up', ball, dim} */
function player(x,y,s,o){const u=s*2.05/100,sk=o.skin||'#7a4e35',lo=o.low||0,ph=o.run,sw=ph==null?0:Math.sin(ph*6.283),N=o.n;
 g.save();g.globalAlpha*=o.dim??1;g.fillStyle='rgba(0,0,0,.34)';g.beginPath();g.ellipse(x,y+u*1,u*(25+lo*8),u*5.5,0,0,7);g.fill();
 g.translate(x,y);g.scale(u*(o.flip?-1:1),u);if(o.lean)g.rotate(o.lean);if(ph!=null)g.translate(0,-Math.abs(Math.cos(ph*6.283))*2.4);
 g.lineCap='round';g.lineJoin='round';const hip=-45+lo*13,sh=-79+lo*22,line=(pts,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()};
 for(const d of[-1,1]){const up=ph==null?0:Math.max(0,sw*d)*15,kx=d*(8.5+lo*10),fx=d*(9+lo*8);const knee=[kx,hip+22+lo*-3-up*.7],foot=[fx,-4-up];
  line([[d*6,hip],knee],14.5,o.p);line([knee,foot],10,o.s);line([knee,[lerp(knee[0],foot[0],.25),lerp(knee[1],foot[1],.25)]],12.5,o.p);
  g.fillStyle='#14171c';g.beginPath();g.roundRect(foot[0]-6,foot[1]-2,12,7.5,3);g.fill()}
 // arms behind the body for carry / down
 const arm=(d,a)=>{let e,h;if(a=='block'){e=[d*24,sh+12];h=[d*15,sh-5]}else if(a=='up'){e=[d*24,sh-9];h=[d*17,sh-30]}else if(a=='head'){e=[d*30,sh-8];h=[d*13,sh-22]}else if(a=='carry'){e=[d*23,sh+20];h=[d*9,sh+27]}else{e=[d*(23+lo*3),sh+18];h=[d*(20+lo*2)+(ph==null?0:sw*d*3),sh+35-(ph==null?0:sw*d*9)]}
  line([[d*17,sh+5],[lerp(d*17,e[0],.7),lerp(sh+5,e[1],.7)]],13,o.j);line([[lerp(d*17,e[0],.75),lerp(sh+5,e[1],.75)],e,h],8.2,sk);g.fillStyle=o.g||WHT;g.beginPath();g.arc(h[0],h[1],5,0,7);g.fill();return h};
 const A=o.arms||'down',AL=Array.isArray(A)?A[0]:A,AR=Array.isArray(A)?A[1]:A;let hl,hr;if(!o.front){hl=arm(-1,AL);hr=arm(1,AR)}
 // torso: pads wide, waist narrow
 g.fillStyle=o.j;g.beginPath();g.moveTo(-23,sh+5);g.quadraticCurveTo(-22,sh-6,-9,sh-7);g.lineTo(9,sh-7);g.quadraticCurveTo(22,sh-6,23,sh+5);g.lineTo(18,sh+15);g.lineTo(14,hip+2);g.quadraticCurveTo(0,hip+6,-14,hip+2);g.lineTo(-18,sh+15);g.closePath();g.fill();
 g.save();g.clip();g.fillStyle='rgba(0,0,0,.16)';g.fillRect(6,sh-10,20,60);g.fillStyle='rgba(255,255,255,.10)';g.fillRect(-24,sh-8,48,5);g.restore();
 g.fillStyle=o.t||'#14171c';g.fillRect(-14,hip-1,28,3.4);
 if(N!=null){g.font=F(900,21);g.textAlign='center';g.fillStyle=o.nc||WHT;g.fillText(N,0,sh+23)}
 if(o.front){hl=arm(-1,AL);hr=arm(1,AR)}
 // helmet
 const hy=sh-15,hx=(o.look||0)*3;g.fillStyle=sk;g.fillRect(-5,sh-9,10,6);g.fillStyle=o.h;g.beginPath();g.ellipse(hx,hy,12.5,13.2,0,0,7);g.fill();g.save();g.clip();g.fillStyle='rgba(0,0,0,.18)';g.fillRect(hx+4,hy-16,14,34);g.fillStyle=o.st||'rgba(255,255,255,.85)';if(!o.front)g.fillRect(hx-1.9,hy-15,3.8,30);else{g.fillRect(hx-1.9,hy-15,3.8,9)}g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(hx-5.5,hy-7,3.4,2.4,-.6,0,7);g.fill();g.restore();
 if(o.front){g.fillStyle=sk;g.beginPath();g.roundRect(hx-8,hy-3,16,12,5);g.fill();g.fillStyle='#14171c';g.fillRect(hx-5.5,hy-.5,3,2.6);g.fillRect(hx+2.5,hy-.5,3,2.6);line([[hx-10,hy+4],[hx+10,hy+4]],1.7,'#cfd6dc');line([[hx-8.5,hy+8.5],[hx+8.5,hy+8.5]],1.7,'#cfd6dc');line([[hx,hy+3],[hx,hy+11]],1.5,'#cfd6dc')}
 if(o.ball){const h=o.ball=='l'?hl:hr;ball(h[0],h[1]-1,8.5,-.9)}
 g.restore()}
/* draw players far to near. list: {X,Y,...player options} */
function squad(v,list){[...list].sort((a,b)=>b.Y-a.Y).forEach(o=>{const p=v.p(o.X,o.Y,o.Z||0);if(o.Z>.05){const q=v.p(o.X,o.Y);g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(q[0],q[1],q[2]*.55,q[2]*.13,0,0,7);g.fill()}player(p[0],p[1],p[2],o)})}

/* push a side back while the other one is talked about */
function dim(v,a=.55){if(a<=0)return;g.fillStyle=`rgba(10,24,34,${a*.85})`;g.fillRect(v.box[0]-80,v.cam.hor,v.box[1]-v.box[0]+160,H)}
/* orange ring on the grass under the player to watch */
function ring(v,X,Y,c=OR,r=.95){const q=v.p(X,Y);g.save();g.strokeStyle=c;g.lineWidth=q[2]*.09;g.beginPath();g.ellipse(q[0],q[1],q[2]*r,q[2]*r*.3,0,0,7);g.stroke();g.restore()}

/* overlays */
function tag(x,y,t,o={}){const s=o.s||34;g.save();g.globalAlpha*=o.a??1;g.font=F(800,s);const w=g.measureText(t).width+s*1.1;g.translate(x,y);g.scale(o.k??1,o.k??1);g.rotate(o.r||0);g.fillStyle=o.bg||INK;rr(-w/2,-s*.85,w,s*1.7,s*.32);g.fill();if(o.bd){g.strokeStyle=o.bd;g.lineWidth=4;g.stroke()}g.fillStyle=o.c||WHT;g.textAlign='center';g.fillText(t,0,s*.36);g.restore()}
/* the stadium screen: logo, two-tone line captions, and a lower strip (text, or marks [made, total, shown]) */
function board(t,chunks,o={}){const x=46,y=92,w=988,h=o.strip||o.marks?356:276;g.save();
 g.fillStyle='#24384c';g.fillRect(200,0,26,y+10);g.fillRect(854,0,26,y+10);g.shadowColor='rgba(10,30,50,.4)';g.shadowBlur=26;g.shadowOffsetY=10;g.fillStyle='#17324a';rr(x-14,y-14,w+28,h+28,26);g.fill();g.shadowColor='transparent';g.fillStyle='#0c1722';rr(x,y,w,h,14);g.fill();
 for(let i=0;i<34;i++){const on=(Math.floor(t*5)+i)%3==0;g.fillStyle=on?'#ffd9a8':OR;g.beginPath();g.arc(x+15+i*(w-30)/33,y-6.5,4.2,0,7);g.fill()}
 g.globalAlpha=.95;g.drawImage(wmImg,x+26,y+20,40*wmImg.width/wmImg.height,40);g.globalAlpha=1;
 const c=chunks.find(c=>t>=c.t&&t<c.end);if(c){const k=c.t<=0?1:out((t-c.t)/.12);g.save();g.globalAlpha=k;let s=74;const parse=()=>{g.font=F(900,s);let hot=false,X=0,L=0;const sp=g.measureText(' ').width*.9,r=[];for(let q of c.text.split(' ')){let on=hot;if(q.startsWith('*')){on=hot=true;q=q.slice(1)}const e=q.match(/\*([.,?!:]*)$/);if(e){q=q.slice(0,-e[0].length)+e[1];hot=false}const ww=g.measureText(q).width;if(X+ww>w-60){X=0;L++}r.push([q,X,L,on]);X+=ww+sp}return[r,L]};let[r,L]=parse();while(L>1){s-=3;[r,L]=parse()}
  g.textAlign='left';for(const[q,X,l,on]of r){g.fillStyle=on?OR:WHT;g.fillText(q,x+30+X,y+136+l*s*1.12+(L?0:36)+(1-k)*12)}g.restore()}
 if(o.strip||o.marks){g.fillStyle='#1d3246';rr(x+12,y+278,w-24,66,8);g.fill();g.textAlign='left';let sx=x+34;if(o.marks){const[n,m,sh]=o.marks;for(let i=0;i<Math.min(m,sh);i++){const st=Math.min(74,900/m),X=sx+10+i*st,Y=y+311;if(i<n)ball(X,Y,Math.min(26,st*.44),-.5,'#F0A54A');else{g.strokeStyle='#FF6B5E';g.lineWidth=6;g.lineCap='round';g.beginPath();const z=Math.min(15,st*.25);g.lineWidth=8;g.moveTo(X-z,Y-z);g.lineTo(X+z,Y+z);g.moveTo(X+z,Y-z);g.lineTo(X-z,Y+z);g.stroke()}}}
  else{g.font=F(900,38);g.fillStyle='#FFD23F';g.fillText(o.strip,sx,y+325)}g.textAlign='right';g.font=F(700,23);g.fillStyle='#a9bccb';if(!o.marks)g.fillText(o.src||'',x+w-30,y+320)}
 g.restore()}
/* text painted on the grass in true perspective: centre X, from Yn (near) to Yf (far), wd yards wide */
const _paint={};function turf(v,txt,X,Yn,Yf,wd,c=WHT,k=1){if(k<=0)return;const id=txt+c;let q=_paint[id];if(!q){q=_paint[id]=document.createElement('canvas');q.width=900;q.height=600;const z=q.getContext('2d');z.textAlign='center';z.textBaseline='alphabetic';let f=640;z.font=F(900,f);const m=z.measureText(txt).width;z.save();z.translate(450,575);z.scale(860/m,1.18);z.lineJoin='round';z.lineWidth=46;z.strokeStyle='rgba(12,60,30,.55)';z.strokeText(txt,0,0);z.fillStyle=c;z.fillText(txt,0,0);z.restore();
   z.globalCompositeOperation='destination-out';for(let i=0;i<900;i++){z.fillStyle=`rgba(0,0,0,${.1+rnd(i+.3)*.3})`;z.fillRect(rnd(i)*900,rnd(i+77)*600,2+rnd(i+5)*3,8+rnd(i+9)*18)}}
 const a=v.p(X,Yf),b=v.p(X,Yn);g.save();g.globalAlpha=.96*cl(k*1.5);const y1=lerp(b[1],a[1],k);for(let y=Math.floor(b[1]);y>y1;y-=2){const d=v.cam.f*v.cam.h/(y-v.cam.hor),Y=d+v.cam.y,sy=(Yf-Y)/(Yf-Yn)*600;if(sy<0||sy>598)continue;const pw=v.cam.f/d*wd,cx=v.p(X,Y)[0];g.drawImage(q,0,sy,900,2,cx-pw/2,y-2,pw,2.6)}g.restore()}
/* THE BENCH: two Benchwarmer subs in the foreground, backs to us. mood per guy: watch | head (hands on helmet) | cheer | no (shakes head) | laugh | phone (turns round and holds up a phone) */
const SUB={j:'#17324a',p:'#F3F1EC',h:OR,s:OR,st:'#fff',nc:'#FF8A4A',t:OR};
function bench(t,m,look=0){const y=1945,s=226;[[128,0,m[0]],[968,1,m[1]]].forEach(([x,i,md])=>{const o={...SUB,n:i?'8½':'00',skin:i?'#c79270':'#5b3826',low:.05,arms:'down',look:look*2.2+(i?-.6:.6)*0};let dy=Math.sin(t*2.2+i*2)*3,lean=look*.05;
  if(md=='head'){o.arms='head';dy-=6;lean+=Math.sin(t*7+i)*.03}else if(md=='cheer'){o.arms='up';dy-=70+Math.abs(Math.sin(t*9+i))*60;lean=Math.sin(t*9+i)*.07}else if(md=='no'){o.look=Math.sin(t*13+i)*2.6;o.arms=i?'head':'down'}else if(md=='laugh'){dy+=Math.sin(t*22+i)*7;lean=Math.sin(t*11+i*2)*.09;o.arms=i?['down','head']:'down'}else if(md=='phone'){o.front=1;o.arms=i?['up','down']:['down','up'];dy-=34;lean=Math.sin(t*5+i)*.04}
  g.save();g.translate(x,y+dy);g.rotate(lean);player(0,0,s,o);if(md=='phone'){const u=s*2.05/100,hx=(i?-17:17)*u,hy=(-79+1.1-30-8)*u;g.fillStyle='#111820';rr(hx-24,hy-44,48,84,9);g.fill();g.fillStyle=OR;rr(hx-19,hy-37,38,64,4);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(hx-8,hy-18);g.lineTo(hx+12,hy-5);g.lineTo(hx-8,hy+8);g.fill()}g.restore()});
 g.fillStyle='#8a5a34';g.fillRect(-10,1752,W+20,44);g.fillStyle='#a8713f';g.fillRect(-10,1752,W+20,12);g.fillStyle='#5d6b78';for(const x of[90,520,980])g.fillRect(x-16,1796,32,130)}
function divider(x,a=1){if(a<=0)return;g.save();g.globalAlpha=a;const X=y=>x+SL-2*SL*y/H,line=(w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(X(440),440);g.lineTo(X(H),H);g.stroke()};line(20,'#fff');line(9,OR);g.restore()}
/* our logo, top left, on every frame before the end card */
const wmImg=new Image();wmImg.src=WMARK;
