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

/* crowd: drawn once */
const crowd=(()=>{const c=document.createElement('canvas');c.width=W+120;c.height=760;const q=c.getContext('2d');q.fillStyle='#0a0e18';q.fillRect(0,0,c.width,c.height);
 const pal=['#26314a','#3a3450','#5a4632','#2f4a5a','#4d2f38','#59606e','#7a4a2c'];let n=0;
 for(let r=0;r<19;r++){const y=20+r*39;if(r%7==6){q.fillStyle='#05070c';q.fillRect(0,y-8,c.width,30);continue}
  for(let i=0;i<46;i++){n++;const x=i*26+(r%2)*13+rnd(n)*6,yy=y+rnd(n+9)*7;q.fillStyle=pal[Math.floor(rnd(n+3)*pal.length)];q.beginPath();q.roundRect(x-10,yy,21,32,8);q.fill();q.fillStyle=['#8a644c','#5d4032','#a98468'][Math.floor(rnd(n+5)*3)];q.beginPath();q.arc(x,yy-5,7.5,0,7);q.fill()}}
 return c})();

/* one view of the field. cam={x,y,h,f,hor}; box=[x0,x1] on screen. World: X yards left/right, Y yards past the line of scrimmage */
function View(box,cam){const cx=(box[0]+box[1])/2;return{box,cam,p(X,Y,Z=0){const d=Math.max(.8,Y-cam.y);return[cx+cam.f*(X-cam.x)/d,cam.hor+cam.f*(cam.h-Z)/d,cam.f/d]}}}
function clipView(v,fn){g.save();g.beginPath();g.rect(v.box[0],0,v.box[1]-v.box[0],H);g.clip();fn();g.restore()}
function quad(v,x0,y0,x1,y1,c){const a=v.p(x0,y0),b=v.p(x1,y0),d=v.p(x1,y1),e=v.p(x0,y1);g.fillStyle=c;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(d[0],d[1]);g.lineTo(e[0],e[1]);g.fill()}
function field(v,o={}){const hz=v.cam.hor,near=v.cam.y+.9;
 g.drawImage(crowd,-60+(v.cam.x*-6),hz-735);let s=g.createLinearGradient(0,0,0,hz);s.addColorStop(0,'rgba(4,7,13,.93)');s.addColorStop(.6,'rgba(4,7,13,.72)');s.addColorStop(1,'rgba(4,7,13,.35)');g.fillStyle=s;g.fillRect(v.box[0],0,v.box[1]-v.box[0],hz+4);
 g.fillStyle='#14462a';g.fillRect(v.box[0],hz,v.box[1]-v.box[0],H-hz);
 const los=o.los??41; // yard line of the line of scrimmage
 for(let y=-40;y<75;y+=5){const Y=y-(los%5);if(Y+5<near)continue;if(((y/5)%2+2)%2)quad(v,-30,Math.max(Y,near),30,Y+5,'#1a5433')}
 for(let y=-40;y<75;y+=5){const Y=y-(los%5);if(Y<near)continue;quad(v,-27,Y-.07,27,Y+.09,'rgba(246,244,238,.78)')}
 for(let y=-40;y<45;y++){const Y=y;if(Y<near)continue;for(const X of[-9,-3.1,3.1,9])quad(v,X-.34,Y-.045,X+.34,Y+.05,'rgba(246,244,238,.5)')}
 for(let n=0;n<100;n+=10){const Y=n-los;if(Y<near+1||Y>45)continue;const t=String(n>50?100-n:n);for(const X of[-6.3,6.3]){const p=v.p(X,Y+.5);g.save();g.translate(p[0],p[1]);g.scale(1,cl(v.cam.h/(Y-v.cam.y)*1.25,.12,.9));g.font=F(900,p[2]*1.75);g.textAlign='center';g.fillStyle='rgba(246,244,238,.5)';g.fillText(t,0,0);g.restore()}}
 s=g.createLinearGradient(0,hz,0,hz+240);s.addColorStop(0,'rgba(5,12,14,.62)');s.addColorStop(1,'rgba(5,12,14,0)');g.fillStyle=s;g.fillRect(v.box[0],hz,v.box[1]-v.box[0],240);
 s=g.createLinearGradient(0,1430,0,H);s.addColorStop(0,'rgba(5,12,14,0)');s.addColorStop(1,'rgba(5,12,14,.72)');g.fillStyle=s;g.fillRect(v.box[0],1430,v.box[1]-v.box[0],H-1430);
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
 const arm=(d,a)=>{let e,h;if(a=='block'){e=[d*24,sh+12];h=[d*15,sh-5]}else if(a=='up'){e=[d*24,sh-9];h=[d*17,sh-30]}else if(a=='carry'){e=[d*23,sh+20];h=[d*9,sh+27]}else{e=[d*(23+lo*3),sh+18];h=[d*(20+lo*2)+(ph==null?0:sw*d*3),sh+35-(ph==null?0:sw*d*9)]}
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
function squad(v,list){[...list].sort((a,b)=>b.Y-a.Y).forEach(o=>{const p=v.p(o.X,o.Y);player(p[0],p[1],p[2],o)})}

/* push a side back while the other one is talked about */
function dim(v,a=.55){if(a<=0)return;g.fillStyle=`rgba(6,12,14,${a})`;g.fillRect(v.box[0],0,v.box[1]-v.box[0],H)}
/* orange ring on the grass under the player to watch */
function ring(v,X,Y,c=OR,r=.95){const q=v.p(X,Y);g.save();g.strokeStyle=c;g.lineWidth=q[2]*.09;g.beginPath();g.ellipse(q[0],q[1],q[2]*r,q[2]*r*.3,0,0,7);g.stroke();g.restore()}

/* overlays */
function tag(x,y,t,o={}){const s=o.s||34;g.save();g.globalAlpha*=o.a??1;g.font=F(800,s);const w=g.measureText(t).width+s*1.1;g.translate(x,y);g.scale(o.k??1,o.k??1);g.rotate(o.r||0);g.fillStyle=o.bg||INK;rr(-w/2,-s*.85,w,s*1.7,s*.32);g.fill();if(o.bd){g.strokeStyle=o.bd;g.lineWidth=4;g.stroke()}g.fillStyle=o.c||WHT;g.textAlign='center';g.fillText(t,0,s*.36);g.restore()}
/* stat card: small title, one huge number, one small line, optional bar 0..1 */
function card(x,y,o){const k=o.k??1;if(k<=0)return;g.save();g.translate(x,y);g.scale(k,k);g.globalAlpha=cl(k*1.4);const w=o.w||400,h=o.h||(o.bar!=null||o.row?266:222);g.fillStyle='rgba(8,12,18,.92)';const q=30;g.beginPath();g.moveTo(-w/2,0);g.lineTo(w/2-q,0);g.lineTo(w/2,q);g.lineTo(w/2,h);g.lineTo(-w/2+q,h);g.lineTo(-w/2,h-q);g.closePath();g.fill();g.fillStyle=o.c||OR;g.fillRect(-w/2,0,10,h-q);g.beginPath();g.moveTo(w/2-q,0);g.lineTo(w/2,0);g.lineTo(w/2,q);g.fill();g.textAlign='center';g.fillStyle=WHT;g.font=F(800,33);g.fillText(o.title,0,52);g.fillStyle=o.c||OR;g.font=F(900,o.big||120);g.fillText(o.num,0,o.ny||158);if(o.sub){g.fillStyle='#b9c4ce';g.font=F(700,30);g.fillText(o.sub,0,o.sy||202)}
 if(o.bar!=null){g.fillStyle='#2a3340';rr(-w/2+30,222,w-60,22,11);g.fill();g.fillStyle=o.c||OR;rr(-w/2+30,222,Math.max(22,(w-60)*o.bar),22,11);g.fill()}
 if(o.row){const[n,m,sh]=o.row,st=Math.min(46,(w-50)/m);for(let i=0;i<m;i++){const X=-st*(m-1)/2+i*st,on=i<n;if(i>=sh)continue;g.globalAlpha=on?1:.9;if(on)ball(X,226,st*.42,-.5);else{g.strokeStyle=RED;g.lineWidth=5;g.lineCap='round';const r=st*.2;g.beginPath();g.moveTo(X-r,226-r);g.lineTo(X+r,226+r);g.moveTo(X+r,226-r);g.lineTo(X-r,226+r);g.stroke()}}}
 g.restore()}
/* line captions, top left: chunks=[{t,end,text}] with *orange words* */
function captions(t,chunks,o={}){const c=chunks.find(c=>t>=c.t&&t<c.end);if(!c)return;const s=o.s||78,maxw=o.w||930,x0=70,y0=o.y||246;g.save();const k=c.t<=0?1:out((t-c.t)/.13);g.globalAlpha=k;g.translate(0,(1-k)*16);g.font=F(900,s);g.textAlign='left';
 let hot=false,x=x0,y=y0;const sp=g.measureText(' ').width*.92;g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=14;
 for(let w of c.text.split(' ')){let on=hot;if(w.startsWith('*')){on=hot=true;w=w.slice(1)}const e=w.match(/\*([.,?!:]*)$/);let tail='';if(e){tail=e[1];w=w.slice(0,-e[0].length);hot=false}const ww=g.measureText(w+tail).width;if(x+ww>x0+maxw){x=x0;y+=s*1.1}g.fillStyle=on?OR:WHT;g.fillText(w+tail,x,y);x+=ww+sp}g.restore()}
function divider(x,a=1){if(a<=0)return;g.save();g.globalAlpha=a;const y=392;g.fillStyle=INK;g.fillRect(x-7,y,14,H-y);g.fillStyle=OR;g.fillRect(x-1.5,y,3,H-y);g.restore()}
function source(t,a=1,y=1590){g.save();g.globalAlpha=a;g.font=F(700,25);const w=g.measureText(t).width+30;g.fillStyle='rgba(8,12,18,.82)';rr(56,y,w,44,8);g.fill();g.fillStyle='#c3ccd4';g.textAlign='left';g.fillText(t,71,y+31);g.restore()}
/* our logo, top left, on every frame before the end card */
const wmImg=new Image();wmImg.src=WMARK;
function watermark(y=106,h=48){g.save();g.globalAlpha=.95;g.drawImage(wmImg,70,y,h*wmImg.width/wmImg.height,h);g.restore()}
