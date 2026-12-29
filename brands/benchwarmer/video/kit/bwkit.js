// BENCHWARMER motion kit v1 (Dec 15, 2026). Bang-style: GSAP timeline + deterministic seek + frame render.
// Kai: "All the videos look the same. Use Bang Motion to animate what's going on." This kit replaces the single
// flat top-down template with a real 3D broadcast camera over a full-bleed stadium field, illustrated players
// that run, fall and catch, a ball with real arcs and shadows, a TV scorebug, case-file cards, stamps and a
// top-down coach cam, so each video can be staged like the actual play.
// World units: yards. x = across the field (0..53.33, 0 = left sideline seen from the offense's own end zone),
// y = from the offense's goal line (0) to the far goal line (100); end zones -10..0 and 100..110. z = height.
// Original drawings only: no logos, no photos, no real likenesses (playbook + copyright.md).
(function(){
const W=(window.BW_SIZE&&window.BW_SIZE[0])||1080,H=(window.BW_SIZE&&window.BW_SIZE[1])||1920;// BW_SIZE=[1280,720] for thumbnails (Kai, Dec 20, 2026)
const K=window.BW={W,H};
// ---------------------------------------------------------------- palette / looks
K.LOOKS={
  night:{sky:['#05080d','#0f1a26'],grassA:'#1f5a37',grassB:'#246640',line:'#F4F4F4',ez:'#173f2a',crowd:'#0b1118',fog:'rgba(8,14,22,',accent:'#FF762E'},
  day:{sky:['#7a9cbc','#c9d8e4'],grassA:'#3e8a4a',grassB:'#47984f',line:'#FFFFFF',ez:'#2f6d3b',crowd:'#5b6470',fog:'rgba(190,205,220,',accent:'#FF762E'},
  film:{sky:['#1b140c','#3a2c1a'],grassA:'#4d5a2e',grassB:'#566535',line:'#efe6cf',ez:'#3e4a24',crowd:'#241b12',fog:'rgba(40,30,18,',accent:'#FF762E'},
  // mystery (Dec 23, 2026, GUESS THE PLAY): dark board, outlined players, only K.heroes filled in orange. No crowd, no team colors.
  mystery:{sky:['#0d131a','#111820'],grassA:'#111820',grassB:'#131c26',line:'#3d4c5c',ez:'#0e151d',crowd:'#0d131a',fog:'rgba(17,24,32,',accent:'#FF762E',mystery:true}
};
K.heroes=[]; // mystery look: ids of the players to fill in
K.look=K.LOOKS.night;
// ---------------------------------------------------------------- camera (GSAP tweens these numbers)
// pos (cx,cy,cz) looks at (tx,ty,tz); fov = focal length in px; shake = px; roll in deg
K.cam={cx:26.7,cy:10,cz:22,tx:26.7,ty:40,tz:0,f:1500,shake:0,roll:0,sx:0,sy:0};
let F,R,U;
function basis(){const c=K.cam;let fx=c.tx-c.cx,fy=c.ty-c.cy,fz=c.tz-c.cz;let n=Math.hypot(fx,fy,fz);fx/=n;fy/=n;fz/=n;
  // right = fwd x worldUp(0,0,1)
  let rx=fy,ry=-fx,rz=0;n=Math.hypot(rx,ry)||1;rx/=n;ry/=n;
  // up = right x fwd
  const ux=ry*fz-rz*fy,uy=rz*fx-rx*fz,uz=rx*fy-ry*fx;F=[fx,fy,fz];R=[rx,ry,rz];U=[ux,uy,uz]}
function P(x,y,z){const c=K.cam;const dx=x-c.cx,dy=y-c.cy,dz=(z||0)-c.cz;
  const zc=dx*F[0]+dy*F[1]+dz*F[2];if(zc<0.3)return null;
  const xc=dx*R[0]+dy*R[1]+dz*R[2],yc=dx*U[0]+dy*U[1]+dz*U[2];
  return [W/2+c.f*xc/zc+c.sx,H/2-c.f*yc/zc+c.sy,c.f/zc,zc]}
K.P=P;
function poly(ctx,pts,fill){// near-plane clipped (Dec 16, 2026: close cameras used to drop whole grass stripes -> grey holes)
  const c=K.cam,N=0.3;let v=pts.map(p=>{const dx=p[0]-c.cx,dy=p[1]-c.cy,dz=(p[2]||0)-c.cz;return [dx*R[0]+dy*R[1]+dz*R[2],dx*U[0]+dy*U[1]+dz*U[2],dx*F[0]+dy*F[1]+dz*F[2]]});
  if(v.some(a=>a[2]<N)){const o=[];for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length];const ia=a[2]>=N,ib=b[2]>=N;if(ia)o.push(a);
    if(ia!=ib){const u=(N-a[2])/(b[2]-a[2]);o.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,N])}}v=o}
  if(v.length<3)return;const s=v.map(a=>[W/2+c.f*a[0]/a[2]+c.sx,H/2-c.f*a[1]/a[2]+c.sy]);
  ctx.beginPath();s.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
function seg(ctx,a,b,w,col){// ground segment with clipping to the near plane
  const N=12;ctx.beginPath();let pen=false;
  for(let i=0;i<=N;i++){const x=a[0]+(b[0]-a[0])*i/N,y=a[1]+(b[1]-a[1])*i/N;const q=P(x,y,0);if(!q){pen=false;continue}
    pen?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]);pen=true}
  ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()}
// ground-plane text (yard numbers): affine from 3 projected points
function groundText(ctx,txt,x,y,size,rot,col,alpha){const a=P(x,y,0),b=P(x+Math.cos(rot),y+Math.sin(rot),0),c=P(x-Math.sin(rot),y+Math.cos(rot),0);if(!a||!b||!c||a[3]<6||a[2]>160)return;// too close to the lens: a giant glyph would wash the frame
  ctx.save();ctx.globalAlpha=alpha;ctx.setTransform(b[0]-a[0],b[1]-a[1],c[0]-a[0],c[1]-a[1],a[0],a[1]);
  ctx.font=`${size}px Anton`;ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle';ctx.scale(1,-1);ctx.fillText(txt,0,0);ctx.restore()}
// ---------------------------------------------------------------- stadium + field
K.drawStadium=function(ctx,t){const L=K.look;
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,L.sky[0]);g.addColorStop(1,L.sky[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  // stands: tiers around the field, with crowd specks (deterministic)
  const tiers=[[-6,-14,4,10],[-14,-24,10,20]];
  for(const [a,b,z0,z1] of tiers){
    poly(ctx,[[a,-14,z0],[a,124,z0],[b,124,z1],[b,-14,z1]],L.crowd);
    poly(ctx,[[53.33-a,-14,z0],[53.33-a,124,z0],[53.33-b,124,z1],[53.33-b,-14,z1]],L.crowd);
    poly(ctx,[[-14,124+(-a-6),z0],[67,124+(-a-6),z0],[67,124+(-b-6),z1],[-14,124+(-b-6),z1]],L.crowd)}
  ctx.save();let s=7;
  for(let i=0;i<(L.mystery?0:900);i++){s=(s*16807)%2147483647;const r1=s/2147483647;s=(s*16807)%2147483647;const r2=s/2147483647;s=(s*16807)%2147483647;const r3=s/2147483647;
    const side=i%3;let x,y,z;const d=6+r1*16,zz=4+r1*14;
    if(side==0){x=-d;y=-12+r2*134;z=zz}else if(side==1){x=53.33+d;y=-12+r2*134;z=zz}else{x=-12+r2*77;y=118+d;z=zz}
    const q=P(x,y,z);if(!q||q[2]<0.5)continue;const fl=(Math.sin(t*3+i)*.5+.5);
    ctx.fillStyle=r3<.1?'rgba(255,190,90,'+(.35+.4*fl)+')':(r3<.55?'rgba(220,228,240,.22)':'rgba(120,135,150,.25)');
    const sz=Math.max(1.5,q[2]*.55);ctx.fillRect(q[0],q[1],sz,sz)}
  ctx.restore();
  if(L.mystery)return;
  // light towers: soft cones from the top corners (not text halos)
  for(const [x,y] of [[-18,-8],[71,-8],[-18,118],[71,118]]){const q=P(x,y,42);if(!q||K.noGlow)continue;
    const R_=Math.min(q[2]*28,520),A_=Math.min(1,260/R_);const rg=ctx.createRadialGradient(q[0],q[1],0,q[0],q[1],R_);rg.addColorStop(0,'rgba(255,248,225,'+(.55*A_)+')');rg.addColorStop(.25,'rgba(255,240,200,'+(.12*A_)+')');rg.addColorStop(1,'rgba(255,240,200,0)');
    ctx.fillStyle=rg;ctx.fillRect(q[0]-R_,q[1]-R_,R_*2,R_*2);
    if(false){ctx.fillStyle='#fff8e6';ctx.fillRect(q[0]-q[2]*2.2,q[1]-q[2]*.8,q[2]*4.4,q[2]*1.6)}}
};
K.field={teamA:'',teamB:'',hashes:'nfl'};
K.drawField=function(ctx){const L=K.look;
  // surround
  poly(ctx,[[-6,-16],[59.3,-16],[59.3,126],[-6,126]],L.grassA);
  // mowing stripes every 5 yards
  for(let y=-10;y<110;y+=5){poly(ctx,[[0,y],[53.33,y],[53.33,y+5],[0,y+5]],((y/5)&1)?L.grassA:L.grassB)}
  poly(ctx,[[0,-10],[53.33,-10],[53.33,0],[0,0]],L.ez);poly(ctx,[[0,100],[53.33,100],[53.33,110],[0,110]],L.ez);
  // lines
  for(let y=0;y<=100;y+=5){seg(ctx,[0,y],[53.33,y],y%50==0?5:3.2,L.line)}
  seg(ctx,[0,-10],[0,110],5,L.line);seg(ctx,[53.33,-10],[53.33,110],5,L.line);seg(ctx,[0,-10],[53.33,-10],5,L.line);seg(ctx,[0,110],[53.33,110],5,L.line);
  // hashes (NFL 70'9" from each sideline = 23.58 yd)
  const hx=K.field.hashes=='nfl'?[23.58,29.75]:[20,33.33];
  for(let y=1;y<100;y++){if(y%5==0)continue;for(const x of hx)seg(ctx,[x-.33,y],[x+.33,y],2.2,L.line);seg(ctx,[.3,y],[1,y],2.2,L.line);seg(ctx,[52.33,y],[53,y],2.2,L.line)}
  // numbers
  for(let y=10;y<=90;y+=10){const n=y<=50?y:100-y;const s=String(n).split('').join(' ');
    groundText(ctx,s,9,y,1.9,-Math.PI/2,L.line,.85);groundText(ctx,s,44.33,y,1.9,Math.PI/2,L.line,.85)}
  if(K.field.teamA)groundText(ctx,K.field.teamA,26.67,-5,4.2,0,'rgba(244,244,244,.5)',1);
  if(K.field.teamB)groundText(ctx,K.field.teamB,26.67,105,4.2,Math.PI,'rgba(244,244,244,.5)',1);
};
// line of scrimmage / first-down line (broadcast-style bands)
K.lines={los:null,fd:null};
K.drawBands=function(ctx){if(K.lines.los!=null)poly(ctx,[[0,K.lines.los-.15],[53.33,K.lines.los-.15],[53.33,K.lines.los+.15],[0,K.lines.los+.15]],'rgba(60,150,255,.85)');
  if(K.lines.fd!=null)poly(ctx,[[0,K.lines.fd-.15],[53.33,K.lines.fd-.15],[53.33,K.lines.fd+.15],[0,K.lines.fd+.15]],'rgba(255,214,0,.9)')};
// ---------------------------------------------------------------- movers
const sm=x=>x*x*(3-2*x);
K.path=function(keys){// keys [[p,x,y],...] p = play seconds; returns f(p)->[x,y,speed,dir]
  return function(p){if(p<=keys[0][0])return [keys[0][1],keys[0][2],0,0];
    for(let i=1;i<keys.length;i++){const a=keys[i-1],b=keys[i];if(p<=b[0]){const u=(p-a[0])/(b[0]-a[0]||1);const e=b[3]=='lin'?u:sm(u);
      return [a[1]+(b[1]-a[1])*e,a[2]+(b[2]-a[2])*e,Math.hypot(b[1]-a[1],b[2]-a[2])/(b[0]-a[0]||1),Math.atan2(b[2]-a[2],b[1]-a[1])]}}
    const l=keys[keys.length-1];return [l[1],l[2],0,0]}};
K.players=[];
K.player=function(o){// {id,num,team:{jersey,num,helm,pants,stripe},keys,label,fall:[p0,p1],catch:p}
  o.f=K.path(o.keys);K.players.push(o);return o};
K.ball={keys:[],visible:true,spin:0};
// ball keys: [p,x,y,z, peakHeight] arcs between consecutive keys (parabola over the base line)
K.ballAt=function(p){const k=K.ball.keys;if(!k.length)return null;if(p<=k[0][0])return [k[0][1],k[0][2],k[0][3],0];
  for(let i=1;i<k.length;i++){const a=k[i-1],b=k[i];if(p<=b[0]){const u=(p-a[0])/(b[0]-a[0]);const pk=b[4]||0;
    return [a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u,a[3]+(b[3]-a[3])*u+4*pk*u*(1-u),u,b[5]||'spiral']}}
  const l=k[k.length-1];return [l[1],l[2],l[3],1]};
K.carriers=[]; // [{id,from,to}] ball sits in that player's hands for from<=p<to
// ---------------------------------------------------------------- drawing a player (original 2D design)
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
K.rr=rr;
function drawPlayer(ctx,o,p,frame){const [x,y,spd,dir]=o.f(p);const q=P(x,y,0);if(!q)return;
  const s=q[2]*0.98*(K.pscale||1);// px per yard (K.pscale: bigger players, Dec 24, 2026)
  if(s<2)return;
  let lean=0,down=0;if(o.fall&&p>o.fall[0]){const u=Math.min(1,(p-o.fall[0])/(o.fall[1]-o.fall[0]));lean=sm(u)*(o.fallDir||1)*1.35;down=sm(u)}
  // facing from screen motion
  const q2=P(x+Math.cos(dir)*.5,y+Math.sin(dir)*.5,0);let face=o.face||1;if(spd>.3&&q2)face=q2[0]>=q[0]?1:-1;
  // running phase stepped "on twos" (12 fps feel) for a hand-made look
  const pp=Math.floor(p*12)/12;const ph=(o.dist0||0)+pp*Math.min(spd,9)*1.9;const run=Math.min(1,spd/2.5);
  const MY=K.look.mystery,HERO=MY&&K.heroes.includes(o.id);
  const T=!MY?o.team:(HERO?{jersey:'#FF762E',num:'#FF762E',helm:'#FF762E',pants:'#FF762E',sock:'#FF762E',glove:'#FF762E',mask:'#FF762E'}
    :{jersey:'#111820',num:'#111820',helm:'#111820',pants:'#111820',sock:'#111820',glove:'#111820',mask:'#b9c4ce'});
  ctx.save();ctx.translate(q[0],q[1]);
  // shadow
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(0,0,s*.55,s*.16,0,0,7);ctx.fill();
  // leap: o.jump=[p0,p1,heightYards] lifts the player on a parabola; the shadow stays on the grass
  if(o.jump&&p>o.jump[0]&&p<o.jump[1]){const u=(p-o.jump[0])/(o.jump[1]-o.jump[0]);const qz=P(x,y,4*o.jump[2]*u*(1-u));if(qz)ctx.translate(qz[0]-q[0],qz[1]-q[1])}
  ctx.rotate(lean);ctx.scale(face,1);
  const u=s/40;// design grid: player ~ 2.1 yd tall = 84 units
  ctx.lineJoin='round';ctx.lineCap='round';const OL=MY?(HERO?'#ffb48c':'#b9c4ce'):'#0b0f14';
  // legs
  const lg=(a,c)=>{ctx.save();ctx.translate(0,-36*u);ctx.rotate(a);ctx.fillStyle=c;rr(ctx,-5.5*u,0,11*u,22*u,5*u);ctx.fill();ctx.lineWidth=2.2*u;ctx.strokeStyle=OL;ctx.stroke();
    ctx.translate(0,20*u);ctx.rotate(-Math.abs(a)*.6);ctx.fillStyle=T.sock||'#F4F4F4';rr(ctx,-5*u,0,10*u,17*u,4.5*u);ctx.fill();ctx.stroke();ctx.fillStyle=OL;rr(ctx,-6*u,14*u,15*u,6*u,3*u);ctx.fill();ctx.restore()};
  const sw=Math.sin(ph)*0.75*run;const st=(o.stance||0)*(1-run);// o.stance: standing leg spread (radians)
  lg(-sw-st,T.pants);lg(sw+st,T.pants);
  // torso + jersey
  ctx.fillStyle=T.jersey;ctx.strokeStyle=OL;ctx.lineWidth=2.6*u;rr(ctx,-15*u,-70*u,30*u,36*u,9*u);ctx.fill();ctx.stroke();
  // shoulder pads
  ctx.beginPath();ctx.ellipse(0,-66*u,19*u,8*u,0,Math.PI,0);ctx.fill();ctx.stroke();
  if(T.stripe){ctx.fillStyle=T.stripe;ctx.fillRect(-15*u,-44*u,30*u,4*u)}
  // number
  ctx.fillStyle=T.num;ctx.font=`${17*u}px Anton`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.save();ctx.scale(face,1);ctx.fillText(String(o.num),0,-52*u);ctx.restore();
  // arms (swing opposite legs; reach up when catching)
  let reach=0;if(o.reach){const [a,b]=o.reach;if(p>a&&p<b+0.5)reach=Math.min(1,(p-a)/.25)*Math.min(1,(b+0.5-p)/.25)}
  // o.stiff=[p0,p1]: one arm locked straight out (stiff-arm), the other keeps swinging (Dec 23, 2026)
  let stiff=0;if(o.stiff){const [a,b]=o.stiff;if(p>a&&p<b+0.2)stiff=Math.min(1,(p-a)/.1)*Math.min(1,(b+0.2-p)/.1)}
  const al=1+(o.reachLong||0)*reach;// o.reachLong: arms stretch while reaching (Dec 26, 2026: a full-extension catch)
  const arm=(a)=>{ctx.save();ctx.translate(0,-64*u);ctx.rotate(a);ctx.fillStyle=T.jersey;rr(ctx,-4.5*u,0,9*u,22*u*al,4.5*u);ctx.fill();ctx.stroke();ctx.fillStyle=T.glove||'#e9e2d0';ctx.beginPath();ctx.arc(0,24*u*al,5*u,0,7);ctx.fill();ctx.stroke();ctx.restore()};
  // o.hideArms(p,frame) -> true skips the kit arms (scene draws its own)
  if(!(o.hideArms&&o.hideArms(p,frame))){arm(sw*0.9*(1-reach)+reach*(o.reachA||-2.6));arm((-sw*0.9*(1-reach)+reach*(o.reachB||-2.2))*(1-stiff)+stiff*(o.stiffA||-1.45))}
  // helmet
  ctx.fillStyle=T.helm;ctx.beginPath();ctx.arc(1*u,-81*u,11.5*u,0,7);ctx.fill();ctx.stroke();
  if(T.helmStripe){ctx.strokeStyle=T.helmStripe;ctx.lineWidth=3*u;ctx.beginPath();ctx.arc(1*u,-81*u,8*u,Math.PI*1.15,Math.PI*1.85);ctx.stroke()}
  ctx.strokeStyle=T.mask||'#cfd6dc';ctx.lineWidth=2.4*u;ctx.beginPath();ctx.moveTo(8*u,-84*u);ctx.lineTo(14*u,-80*u);ctx.lineTo(13*u,-73*u);ctx.lineTo(6*u,-72*u);ctx.stroke();
  ctx.restore();
  // name tag
  if(o.tag&&o.tagOn&&o.tagOn(p,frame)){let jdy=0;if(o.jump&&p>o.jump[0]&&p<o.jump[1]){const u=(p-o.jump[0])/(o.jump[1]-o.jump[0]);const qz=P(x,y,4*o.jump[2]*u*(1-u));if(qz)jdy=qz[1]-q[1]}const ty=q[1]-s*2.55-34+jdy+(o.tagDy||0);/* o.tagDy: px nudge toward the helmet on close shots (Dec 23, 2026) */ctx.save();ctx.font='46px Anton';const w=ctx.measureText(o.tag).width+44;const tx=Math.max(w/2+90,Math.min(W-w/2-90,q[0]));
    ctx.fillStyle=o.tagBg||'#F4F4F4';rr(ctx,tx-w/2,ty-40,w,62,14);ctx.fill();ctx.fillStyle=o.tagFg||'#111820';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(o.tag,tx,ty-9);
    ctx.beginPath();ctx.moveTo(tx-12,ty+22);ctx.lineTo(tx+12,ty+22);ctx.lineTo(tx,ty+36);ctx.closePath();ctx.fillStyle=o.tagBg||'#F4F4F4';ctx.fill();ctx.restore()}
  o._screen=q}
K.trail=[];// [{p0,p1}] ball trail windows
K.ballPos=function(p){const cw=K.carriers.find(c=>p>=c.from&&p<(c.to==null?1e9:c.to));if(cw){const o=K.players.find(z=>z.id==cw.id);const [x,y]=o.f(p);return [x+.25,y,1.25,1,'held']}return K.ballAt(p)};
function drawBall(ctx,p){if(!K.ball.visible)return;const b=K.ballPos(p);if(!b)return;
  // trail
  for(const tw of K.trail){if(p<tw.p0||p>tw.p1+0.6)continue;ctx.save();ctx.strokeStyle=K.look.accent;ctx.lineCap='round';ctx.setLineDash([18,16]);
    ctx.globalAlpha=Math.max(0,1-(p-tw.p1)/0.6)*.9;ctx.lineWidth=7;ctx.beginPath();let st=false;
    for(let pp=tw.p0;pp<=Math.min(p,tw.p1);pp+=.02){const c=K.ballAt(pp);const q=P(c[0],c[1],c[2]);if(!q)continue;st?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]);st=true}ctx.stroke();ctx.restore()}
  const sh=P(b[0],b[1],0),q=P(b[0],b[1],b[2]);if(!q||!sh)return;
  const s=q[2]*.32*(K.bscale||1);ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(sh[0],sh[1],s*.9,s*.3,0,0,7);ctx.fill();
  ctx.save();ctx.translate(q[0],q[1]);const ang=b[4]=='tumble'?p*22:(b[4]=='held'?-.4:-.5+Math.sin(p*40)*.05);ctx.rotate(ang);
  const rx=Math.max(9,s*1.05),ry=Math.max(5.5,s*.62)*(b[4]=='tumble'?(.55+.45*Math.abs(Math.cos(p*22))):1);
  ctx.fillStyle='#8a4a22';ctx.strokeStyle='#2a160a';ctx.lineWidth=Math.max(2,rx*.12);ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,7);ctx.fill();ctx.stroke();
  ctx.strokeStyle='#f4efe6';ctx.lineWidth=Math.max(1.5,rx*.08);ctx.beginPath();ctx.moveTo(-rx*.35,0);ctx.lineTo(rx*.35,0);ctx.stroke();
  for(const k of [-.2,0,.2]){ctx.beginPath();ctx.moveTo(rx*k,-ry*.25);ctx.lineTo(rx*k,ry*.25);ctx.stroke()}ctx.restore();K.ball._screen=q}
// ---------------------------------------------------------------- overlays drawn in world (chalk arrows, rings)
K.marks=[];// {type:'arrow'|'ring'|'x'|'check', ...,on:(p,t)=>0..1}
function drawMarks(ctx,p,t){for(const m of K.marks){const k=m.on(p,t);if(k<=0)continue;ctx.save();ctx.globalAlpha=Math.min(1,k*3);
  if(m.type=='arrow'){const pts=[];for(let i=0;i<=30;i++){const u=i/30;if(u>k)break;const x=m.a[0]+(m.b[0]-m.a[0])*u,y=m.a[1]+(m.b[1]-m.a[1])*u,z=(m.a[2]||0)+((m.b[2]||0)-(m.a[2]||0))*u+4*(m.h||0)*u*(1-u);const q=P(x,y,z);if(q)pts.push(q)}
    if(pts.length>1){ctx.strokeStyle=m.col||K.look.accent;ctx.lineWidth=m.w||14;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.stroke();
      if(k>=1){const a=pts[pts.length-2],b=pts[pts.length-1];const an=Math.atan2(b[1]-a[1],b[0]-a[0]);ctx.translate(b[0],b[1]);ctx.rotate(an);ctx.fillStyle=m.col||K.look.accent;ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-26,-24);ctx.lineTo(-26,24);ctx.closePath();ctx.fill()}}}
  if(m.type=='ring'){let mx=m.x,my=m.y;if(m.follow){const o=K.players.find(z=>z.id==m.follow);if(o){const r=o.f(p);mx=r[0];my=r[1]}}const q=P(mx,my,m.z||0);if(q){ctx.strokeStyle=m.col||K.look.accent;ctx.lineWidth=10;ctx.beginPath();ctx.arc(q[0],q[1],(m.r||90)*(0.6+0.4*Math.min(1,k)),-.5*Math.PI,-.5*Math.PI+Math.min(1,k)*2*Math.PI);ctx.stroke()}}
  if(m.type=='text'){const q=P(m.x,m.y,m.z||0);if(q&&!(m.pad&&(q[0]<m.pad||q[0]>W-m.pad))){ctx.font=(m.size||56)+'px '+(m.font||'Anton');ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=10;ctx.strokeStyle='rgba(0,0,0,.55)';ctx.strokeText(m.text,q[0],q[1]);ctx.fillStyle=m.col||'#F4F4F4';ctx.fillText(m.text,q[0],q[1])}}
  if(m.type=='x'||m.type=='check'){const q=P(m.x,m.y,m.z||0);if(q){const r=(m.r||90)*Math.min(1,k);ctx.strokeStyle=m.col||(m.type=='x'?'#d9452b':'#2fbf63');ctx.lineWidth=18;ctx.lineCap='round';ctx.beginPath();
    if(m.type=='x'){ctx.moveTo(q[0]-r,q[1]-r);ctx.lineTo(q[0]+r,q[1]+r);ctx.moveTo(q[0]+r,q[1]-r);ctx.lineTo(q[0]-r,q[1]+r)}else{ctx.moveTo(q[0]-r*.8,q[1]);ctx.lineTo(q[0]-r*.2,q[1]+r*.6);ctx.lineTo(q[0]+r*.9,q[1]-r*.7)}ctx.stroke()}}
  ctx.restore()}}
// ---------------------------------------------------------------- film grain + vignette (static layers drawn once)
let grains=[],vig=null;
function makeGrain(){for(let k=0;k<4;k++){const c=document.createElement('canvas');c.width=270;c.height=480;const g=c.getContext('2d');const d=g.createImageData(270,480);let s=11+k*97;
  for(let i=0;i<d.data.length;i+=4){s=(s*16807)%2147483647;const v=s%255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=18}g.putImageData(d,0,0);grains.push(c)}
  vig=document.createElement('canvas');vig.width=W;vig.height=H;const v=vig.getContext('2d');const rg=v.createRadialGradient(W/2,H*.46,H*.28,W/2,H*.5,H*.78);rg.addColorStop(0,'rgba(0,0,0,0)');rg.addColorStop(1,'rgba(0,0,0,.62)');v.fillStyle=rg;v.fillRect(0,0,W,H)}
K.fx={grain:1,sepia:0,flash:0,rewind:0,blur:0};
// ---------------------------------------------------------------- main draw
K.render=function(ctx,p,t){const frame=Math.round(t*30);basis();
  const c=K.cam;if(c.shake){c.sx=Math.sin(frame*2.7)*c.shake;c.sy=Math.cos(frame*3.1)*c.shake}else{c.sx=c.sy=0}
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);
  if(c.roll){ctx.translate(W/2,H/2);ctx.rotate(c.roll*Math.PI/180);ctx.translate(-W/2,-H/2)}
  K.drawStadium(ctx,t);K.drawField(ctx);K.drawBands(ctx);drawMarks(ctx,p,t);
  // depth sort players + ball by camera distance (far first)
  const items=K.players.map(o=>{const [x,y]=o.f(p);const q=P(x,y,0);return {o,d:q?q[3]:-1}}).filter(i=>i.d>0).sort((a,b)=>b.d-a.d);
  const bq=(()=>{const b=K.ballPos(p);if(!b)return null;const q=P(b[0],b[1],0);return q?q[3]-(K.heroTop?1000:0):null})();
  if(K.heroTop){for(const i of items)if(K.heroes.includes(i.o.id))i.d-=1000;items.sort((a,b)=>b.d-a.d)} // K.heroTop: the filled-in players and the ball are never hidden behind the crowd (Dec 24, 2026)
  let ballDrawn=false;for(const it of items){if(!ballDrawn&&bq!=null&&bq>it.d){drawBall(ctx,p);ballDrawn=true}drawPlayer(ctx,it.o,p,frame)}
  if(!ballDrawn&&K.ball.visible)drawBall(ctx,p);
  ctx.restore();
  if(!grains.length)makeGrain();
  if(K.fx.sepia>0){ctx.save();ctx.globalCompositeOperation='color';ctx.globalAlpha=K.fx.sepia;ctx.fillStyle='#8a6a3a';ctx.fillRect(0,0,W,H);ctx.restore()}
  if(K.fx.rewind>0){ctx.save();ctx.globalAlpha=K.fx.rewind;for(let i=0;i<9;i++){const y=((frame*137+i*211)%H);ctx.fillStyle='rgba(255,255,255,.16)';ctx.fillRect(0,y,W,6+(i%3)*5)}
    ctx.fillStyle='rgba(20,30,45,.25)';ctx.fillRect(0,0,W,H);ctx.restore()}
  if(!K.noVig)ctx.drawImage(vig,0,0);
  if(K.fx.grain)ctx.drawImage(grains[frame%4],0,0,W,H);
  if(K.fx.flash>0){ctx.fillStyle=`rgba(255,255,255,${K.fx.flash})`;ctx.fillRect(0,0,W,H)}
};
// ---------------------------------------------------------------- captions (2-3 words, hand-chunkable)
K.captions=function(TIMING,capEl,chunks){const W_=TIMING.words;let pages=[];
  if(chunks){// chunks: array per line of arrays of word counts, e.g. {3:[2,3,2]}
    let i=0;TIMING.lines.forEach((l,li)=>{const ws=W_.map((w,k)=>[w,k]).filter(([w])=>w.line==li).map(x=>x[1]);const plan=chunks[li];
      if(plan){let j=0;for(const n of plan){pages.push(ws.slice(j,j+n));j+=n}if(j<ws.length)pages.push(ws.slice(j))}else{for(let j=0;j<ws.length;j+=3)pages.push(ws.slice(j,j+3))}})}
  else{let cur=[];W_.forEach((w,i)=>{const prev=cur.length?W_[cur[cur.length-1]]:null;if(prev&&(/[.,?!]$/.test(prev.w)||prev.line!=w.line||cur.length>=3)){pages.push(cur);cur=[]}cur.push(i)});pages.push(cur)}
  pages=pages.filter(p=>p.length);
  return function(t,hidden){let pg=null;for(const p of pages){if(W_[p[0]].t<=t+0.02)pg=p}
    if(!pg||hidden){capEl.innerHTML='';return}const line=TIMING.lines[W_[pg[0]].line];if(t>line.end+0.35){capEl.innerHTML='';return}
    capEl.innerHTML='<span class="pill">'+pg.map(i=>`<i class="${W_[i].t<=t+0.02&&(i==pg[pg.length-1]||W_[i+1].t>t+0.02)?'on':''}">${W_[i].w.replace(/[.,?!]/g,'').replace(/-/g,' ').toUpperCase()}</i>`).join(' ')+'</span>'}};
// word time helper: first word (case-insensitive, punctuation stripped) on line li, nth occurrence
K.wordT=function(TIMING,li,word,n){n=n||1;const w=word.toLowerCase();let c=0;for(const x of TIMING.words){if(x.line==li&&x.w.toLowerCase().replace(/[^a-z0-9']/g,'')==w){c++;if(c==n)return x.t}}return TIMING.lines[li].start};
})();
