// ================= JETS FAN: A LIFE STORY (scene body) =================
const TS=[0,4.6,8.76,14.53,19.03,23.86,28.78,34.48,40.15,43.92,48.53,50.6];const ENDT=53.12;
// tile -> [model, scale, flag wear]
const AGE=[[6,1.02,2],[1,.6,0],[2,.62,0],[3,.77,0],[4,.88,1],[5,.98,1],[5,1.0,1],[5,1.0,1],[6,1.02,2],[6,1.02,2],[6,1.02,2],[6,1.02,2]];
const TEAM=(o)=>({skin:'#8a5534',numc:'#fff',...o});
const NYJ=TEAM({jersey:GRN,trim:WH,pants:WH,sock:GRN,helmet:GRN,stripe:WH}),DEN=TEAM({jersey:'#fb4f14',trim:'#0a2343',pants:WH,helmet:'#0a2343',stripe:'#fb4f14'}),
 PIT=TEAM({jersey:'#16130f',trim:'#ffb612',pants:'#ffb612',helmet:'#16130f',stripe:'#ffb612'}),NE=TEAM({jersey:'#0b2545',trim:'#c60c30',pants:'#c0c4c8',helmet:'#c0c4c8',stripe:'#c60c30'});
const TM={kick:person({...NYJ,skin:sk}),hold:person({...NYJ}),qb:person({...NYJ,skin:sk}),ol:person({...NYJ,skin:'#a86f49'}),ne:person({...NE}),ne2:person({...NE,skin:sk}),db:person({...NYJ})};
// ---------- props
const bv=new Vox();for(let x=-5;x<=5;x++)for(let y=-3;y<=3;y++)for(let z=-3;z<=3;z++){if(x*x/27+(y*y+z*z)/9.5<=1)bv.set(x,y,z,Math.abs(x)==3?'#ffffff':(y==3||(y==2&&z==0))&&Math.abs(x)<3?'#ffffff':'#9a4a22')}
const ballM=bv.mesh(.5,.5,.5,.075);S.add(ballM);const ball2=ballM.clone();S.add(ball2);
const XS=12,TX=i=>i*XS;
const GR=[['#79d95f','#70d057','#82e068','#6ac852'],['#d8a56b','#cf9a5f','#deae76','#c89257'],['#f1f6fb','#e6eef6','#ffffff','#dde8f2']];
const KIND=[0,1,0,1,0,0,0,1,0,0,0,0];
KIND.forEach((k,i)=>{const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');{const gd=g.createLinearGradient(0,0,1024,1024);gd.addColorStop(0,GR[k][2]);gd.addColorStop(1,GR[k][3]);g.fillStyle=gd;g.fillRect(0,0,1024,1024);if(k==0){g.globalAlpha=.10;g.fillStyle='#ffffff';for(let a=0;a<8;a+=2)g.fillRect(a*128,0,128,1024);g.globalAlpha=1}if(k==1){g.globalAlpha=.12;g.fillStyle='#6d4527';for(let b=0;b<1024;b+=96)g.fillRect(0,b,1024,6);g.globalAlpha=1}}
 if([2,4,5,6,8].includes(i)){g.fillStyle='rgba(255,255,255,.92)';for(const y of [200,520,840])g.fillRect(0,y,1024,16)}
 if([1,3,7].includes(i)){g.fillStyle='#1f7a55';g.fillRect(170,330,684,480);g.fillStyle='#f4f4f0';g.fillRect(200,360,624,20);g.fillRect(200,760,624,20)}
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=16;
 const t=new T.Mesh(new T.PlaneGeometry(9.2,8.4),new T.MeshLambertMaterial({map:tx}));t.rotation.x=-Math.PI/2;t.position.set(TX(i),0,-.6);t.receiveShadow=true;S.add(t);
 const edge=['#4fae40','#b07a48','#d3e0ec'][k];[[9.2,.45,8.4,edge],[9.2,.75,8.4,'#ff6b0f'],[8.5,.9,7.7,'#12305e'],[7.1,.9,6.3,'#1b427d'],[5.2,.8,4.5,'#12305e']].reduce((y,[w,h,d,c])=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:c}));m.position.set(TX(i),y-h/2,-.6);m.receiveShadow=true;S.add(m);
  if(c=='#12305e'&&w>8)for(let q=-4;q<=4;q++){const st=new T.Mesh(new T.CylinderGeometry(.27,.27,.16,18),new T.MeshLambertMaterial({color:'#1f7a55'}));st.rotation.x=Math.PI/2;st.position.set(TX(i)+q*.92,y-h/2,-.6+d/2+.06);S.add(st)}
  return y-h},-.005)});
const CL=[];for(let i=0;i<34;i++){const v=new Vox();for(let k=0;k<5;k++)v.box(Math.floor(rnd(i*7+k)*7),Math.floor(rnd(i*3+k*5)*2),Math.floor(rnd(i+k*11)*3),4+Math.floor(rnd(k+i)*4),2,3,'#ffffff');const m=v.mesh(5,0,2,.42);m.material=new T.MeshBasicMaterial({color:'#ffffff'});m.castShadow=m.receiveShadow=false;m.position.set(-8+i*4.6,(rnd(i*2.2)-.42)*15,-14-rnd(i)*9);S.add(m);CL.push(m)}
function board(w,h,st={}){const c=document.createElement('canvas');c.width=Math.round(w*180);c.height=Math.round(h*180);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;const f=new T.MeshBasicMaterial({map:tx}),s=new T.MeshLambertMaterial({color:st.side||'#0d1626'});const m=new T.Mesh(new T.BoxGeometry(w,h,.5),[s,s,s,s,f,s]);m.castShadow=m.receiveShadow=true;const g=grp();g.add(m);m.position.y=h/2;if(st.legs)for(const x of [-w*.32,w*.32]){const l=new T.Mesh(new T.BoxGeometry(.3,st.legs,.3),s);l.position.set(x,-st.legs/2,0);l.castShadow=true;g.add(l)}
 let key='',last=null;return {g,m,redo(){key='';if(last)this.set(...last)},set(lines,bg='#101c33'){last=[lines,bg];const k=JSON.stringify([lines,bg]);if(k==key)return;key=k;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);x.strokeStyle='rgba(255,255,255,.22)';x.lineWidth=14;x.strokeRect(7,7,c.width-14,c.height-14);x.textAlign='center';x.textBaseline='middle';lines.forEach(([s,sz,y,col])=>{x.fillStyle=col||'#fff';x.font=`${sz}px Anton`;x.fillText(s,c.width/2,y*c.height)});tx.needsUpdate=true}}}
const B={};const G1='#1b6b45',RD='#d6342c';
const place=(b,i,x,y,z,ry=0)=>{b.g.position.set(TX(i)+x,y,z);b.g.rotation.y=ry;b.y0=y;return b};
const two=(a,b,bg,c1='#ffffff',c2='#ffd23f')=>[[[a,170,.3,c1],[b,170,.71,c2]],bg];
// island 0 + 9: the 35-14 win
B.w0=place(board(4.6,2.5,{legs:3.6,side:'#0f3d28'}),0,1.6,3.6,-3.2);B.w0.set(...two('NYJ 35','ARI 14',G1));
B.w9=place(board(4.6,2.5,{legs:3.6,side:'#0f3d28'}),9,-1.6,3.6,-3.2);B.w9.set(...two('NYJ 35','ARI 14',G1));
// island 1: the guarantee
B.g1=place(board(5.4,2.3,{legs:3.9,side:'#0f3d28'}),1,-.4,3.9,-3.4);B.g1.set([['"I GUARANTEE IT."',128,.4,'#fff'],['JOE NAMATH, JAN 1969',64,.78,'#ffd23f']],G1);
// island 2: 1999
B.s2=place(board(4.4,2.5,{legs:3.5,side:'#0f3d28'}),2,1.3,3.5,-3.3);
const TO=[...Array(6)].map((_,k)=>{const b=place(board(2.3,.95,{side:'#7c1f1a'}),2,-1.4+(k%3)*2.4,0,-.4);b.set([['TURNOVER',96,.55,'#fff']],RD);return b});
// island 3: 41-0 then 30-10
B.w3=place(board(4.7,2.5,{legs:3.9,side:'#0f3d28'}),3,1.25,3.9,-3.2);B.w3.set([['41-0',230,.4,'#ffd23f'],['PLAYOFF WIN',100,.8,'#fff']],G1);
B.l3=place(board(5.6,3.9,{side:'#7c1f1a'}),3,.5,0,-1.6);B.l3.set([['30-10',280,.36,'#fff'],['NEXT WEEK',110,.75,'#ffe1a8']],RD);
// island 4: kicks
B.s4=place(board(4.2,2.5,{legs:3.6}),4,-2.2,3.6,-3.6);
// island 5: halftime lead
B.s5=place(board(4.8,2.9,{legs:3.6}),5,1.2,3.6,-3.4);
// island 6: two wins, then the third
B.a6=place(board(2.9,1.7,{legs:1.4,side:'#0f3d28'}),6,-2.4,1.4,-2.6);B.a6.set([['BEAT IND',92,.32,'#fff'],['17-16',110,.72,'#ffd23f']],G1);
B.b6=place(board(2.9,1.7,{legs:1.4,side:'#0f3d28'}),6,.6,1.4,-2.6);B.b6.set([['BEAT NE',92,.32,'#fff'],['28-21',110,.72,'#ffd23f']],G1);
B.c6=place(board(5.2,3.0,{side:'#7c1f1a'}),6,-.9,0,-1.1);B.c6.set([['PIT 24',200,.32,'#fff'],['NYJ 19',200,.74,'#ffe1a8']],RD);
// island 7: TD board
B.s7=place(board(3.6,2.1,{legs:3.6,side:'#0b2545'}),7,2.6,3.6,-3.6);B.s7.set([['TOUCHDOWN',120,.36,'#fff'],['PATRIOTS',110,.74,'#ff8a8a']],'#0b2545');
// island 8: zero picks
B.s8=place(board(5.4,3.0,{legs:3.5}),8,.3,3.5,-3.5);
// island 10: next year sign
B.n10=place(board(3.3,1.4,{legs:1.1,side:'#7c1f1a'}),10,2.2,1.1,1.6);B.n10.set([['NEXT YEAR',150,.55,'#fff']],RD);
// giant numbers
const G5={1:['00100','01100','00100','00100','00100','00100','01110'],6:['01110','10000','10000','11110','10001','10001','01110'],0:['01110','10001','10001','10001','10001','10001','01110']};
const big=(d,c,c2,cell)=>{const g=grp();const geo=new T.BoxGeometry(cell-.03,cell-.03,cell*2);G5[d].forEach((r,y)=>[...r].forEach((b,x)=>{if(b=='1'){const m=new T.Mesh(geo,new T.MeshLambertMaterial({color:(x+y)%2?c:c2}));m.position.set((x-2)*cell,(6-y+.5)*cell,0);m.castShadow=m.receiveShadow=true;g.add(m)}}));return g};
const CE=.6,one=big(1,'#ffc72c','#ffd45a',CE),zero=big(0,'#8b929a','#a0a7ae',CE),s1=big(1,'#8b929a','#a0a7ae',.62),s6=big(6,'#8b929a','#a0a7ae',.62);
// crib
const crib=x=>{const v=new Vox();for(let i=0;i<=20;i+=3)v.box(i,0,12,1,9,1,'#fff').box(i,0,0,1,9,1,'#fff');v.box(0,9,0,21,1,1,'#fff').box(0,9,12,21,1,1,'#fff').box(0,2,0,21,2,13,'#a8e0c4');for(let k=0;k<=12;k+=3)v.box(0,0,k,1,9,1,'#fff').box(20,0,k,1,9,1,'#fff');v.box(0,9,0,1,1,13,'#fff').box(20,9,0,1,1,13,'#fff');const m=v.mesh(10.5,0,6.5,.125);m.position.set(x,0,0);S.add(m);return m};
const crib1=crib(TX(1)+2.2);
const cup=()=>{const G='#ffb81c',L='#ffd65c',v=new Vox().box(2,0,1,7,2,5,GRN).box(5,2,3,1,2,1,G).box(4,4,2,3,1,3,G).box(3,5,1,5,5,5,G).box(2,10,0,7,1,7,L);for(const x of [0,9])v.box(x,9,3,2,1,1,L).box(x,6,3,2,1,1,L).box(x?10:0,6,3,1,4,1,L);v.box(4,6,6,1,3,1,'#fff3c4');return v.mesh(5.5,0,3.5,.13)};
const cup1=cup();S.add(cup1);const cup10=cup();S.add(cup10);
// uprights
const posts=(x,z)=>{const g=grp(),mt=new T.MeshLambertMaterial({color:'#ffd21f'});[[0,1.1,.22,2.2],[-1.6,4.1,.18,3.8],[1.6,4.1,.18,3.8]].forEach(([px,py,w,h])=>{const m=new T.Mesh(new T.BoxGeometry(w,h,w),mt);m.position.set(px,py,0);m.castShadow=true;g.add(m)});const b=new T.Mesh(new T.BoxGeometry(3.38,.2,.2),mt);b.position.y=2.25;b.castShadow=true;g.add(b);g.position.set(x,0,z);return g};
posts(TX(4)+1.6,-3.6);
// couch (island 5)
{const v=new Vox().box(0,0,0,20,5,9,'#3f8f6a').box(0,5,0,20,6,3,'#2f7a5a').box(-2,0,0,2,8,9,'#2f7a5a').box(20,0,0,2,8,9,'#2f7a5a');const m=v.mesh(10,0,4,.15);m.position.set(TX(5)-2.4,0,1.0);m.rotation.y=.3;S.add(m)}
// thanksgiving table (island 7)
const TBL=grp();{const v=new Vox().box(0,6,0,22,1,10,'#8a5a36').box(1,0,1,1,6,1,'#6d4527').box(20,0,1,1,6,1,'#6d4527').box(1,0,8,1,6,1,'#6d4527').box(20,0,8,1,6,1,'#6d4527').box(-1,7,-1,24,1,12,'#f4f0e6');
 v.box(8,8,3,7,3,5,'#b86a2c').box(9,11,4,5,1,3,'#c97a38').box(6,8,4,2,2,1,'#e8d7b0').box(15,8,4,2,2,1,'#e8d7b0').box(3,8,3,3,1,3,'#e04a3a').box(17,8,5,3,2,3,'#f2c14e');const m=v.mesh(11,0,5,.12);TBL.add(m);TBL.position.set(TX(7)-2.2,0,1.3)}
const pc19=new Vox();pc19.box(0,0,0,14,3,5,'#5d6570').box(1,3,0,5,3,5,'#6b7380').box(5,3,0,6,5,5,'#737b88').box(10,3,0,4,2,5,'#6b7380').box(2,-1,1,10,1,3,'#4f5662');const cloud=pc19.mesh(6,0,1.5,.2);S.add(cloud);const cdrop=[...Array(10)].map((_,k)=>{const m=new T.Mesh(new T.BoxGeometry(.05,.35,.05),new T.MeshBasicMaterial({color:'#7fa6cf'}));S.add(m);return m});
const stick=new Vox().box(0,0,0,1,5,1,'#e8d7b0').box(-1,5,-1,3,3,3,'#b86a2c').mesh(.5,0,.5,.1);S.add(stick);
// particles
const NP=170,part=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial(),NP);part.frustumCulled=false;S.add(part);const mx=new T.Matrix4(),ps=new T.Vector3(),sc=new T.Vector3(),cc=new T.Color();
function parts(mode,x0,t,o){part.visible=o>0;if(!part.visible)return;for(let i=0;i<NP;i++){const a=rnd(i*1.7),b=rnd(i*2.9+4),c=rnd(i*5.1+9);const H=12,sp=mode=='rain'?17:mode=='snow'?1.7:3.4+c*1.6;const y=H-((a*H*3+t*sp*(mode=='rain'?1:.8+b*.5))%H);const sw=mode=='rain'?0:Math.sin(t*2+i)*.35;ps.set(x0+(b-.5)*10+sw,y,(c-.6)*8);EU.set(mode=='conf'?t*4+i:0,mode=='conf'?t*3+i*2:0,0);Q.setFromEuler(EU);mode=='rain'?sc.set(.035,.55,.035):mode=='snow'?sc.set(.11,.11,.11):sc.set(.2,.03,.13);sc.multiplyScalar(i/NP<o?1:0);mx.compose(ps,Q,sc);part.setMatrixAt(i,mx);cc.set(mode=='rain'?'#7fa6cf':mode=='snow'?'#ffffff':['#178a5a','#ffffff','#ff6b0f','#ffc72c'][i%4]);part.setColorAt(i,cc)}part.instanceMatrix.needsUpdate=part.instanceColor.needsUpdate=true}
// ---------- overlay
const ui=document.getElementById('ui'),EL={};
const el=(id,cls,html)=>{const d=document.createElement('div');d.className=cls;d.innerHTML=html;ui.appendChild(d);EL[id]=d;return d};
const pop=(t,a,b)=>{const p=Math.max(0,Math.min(1,(t-a)/.28));return [Math.min(1,p*3)*Math.max(0,Math.min(1,(b-t)/.14)),.5+.5*E.back(p)]};
const TT=[['','JETS: WON BIG,<br>STILL OUT'],['SUPER BOWL III, 1969','DAD'],['AFC TITLE GAME, 1999','AGE 8'],['PLAYOFFS, JANUARY 2003','AGE 12'],['PLAYOFFS, JANUARY 2005','AGE 14'],['AFC TITLE GAME, 2010','AGE 19'],['PLAYOFFS, JANUARY 2011','AGE 20'],['THANKSGIVING 2012','AGE 22'],['2025 SEASON','AGE 35'],['DECEMBER 2026','AGE 36'],['57 YEARS LATER','DAD 1. SON 0'],['','']];
TT.forEach((a,i)=>el('tt'+i,'tt',`<i>${a[0]}</i><b id=tb${i}>${a[1]}<u>.</u></b>`));EL.tt0.querySelector('i').style.setProperty('display','none','important');EL.tt0.querySelector('b').style.setProperty('font-size','118px','important');EL.tt0.querySelector('b').style.lineHeight='1.0';EL.tt0.querySelector('u').style.display='none';EL.tt0.style.whiteSpace='normal';EL.tt0.style.width='1000px';
el('send','chip hot big','<b>SEND THIS TO A JETS FAN</b>');el('el','stamp','ELIMINATED');el('lp','stamp','LAST ONE');el('so','stamp','STILL OUT');el('cap','cap','');
EL.lp.style.fontSize='150px';EL.so.style.fontSize='150px';
const pc=(id,o)=>{const d=EL[id];d.style.opacity=o;d.style.visibility=o>.01?'visible':'hidden'};
const CAP=window.CAPS;
const land=(t,a,d=.3)=>t>a&&t<a+d?Math.sin((t-a)/d*Math.PI)*.24:0;
const fall=(t,a,h=11,d=.17)=>t<a-d?99:K(t,[[a-d,h],[a,0,'in'],[a+.09,.28,'out'],[a+.18,0,'in']]);
const rise=(t,a)=>t<a-.1?-99:K(t,[[a-.1,-7.5],[a+.22,0,'back']]);
const jump=(t,f=7,h=.5)=>Math.abs(Math.sin(t*f))*h;
// ---------- shots: [t, dx, camY above target, dist, targetY, yaw, cut]
const SH=[
 [[0,.2,1.8,22,2.6,.22],[1.45,.2,1.9,22,2.7,.1],[1.5,.2,1.8,20,2.8,-.12,1],[2.85,.2,1.9,21,2.9,-.18],[3.0,0,2.8,30,3.6,.1,1],[4.6,0,2.6,27,3.4,-.08]],
 [[0,-.4,3.0,24,3.0,.28],[1.3,-.4,2.2,20,3.6,.12],[2.6,0,2.6,24,3.0,-.05],[3.2,1.6,1.6,17,1.8,-.2,1],[4.2,1.8,1.4,15,1.7,-.28]],
 [[0,.3,2.8,23,2.6,-.28],[1.5,.6,2.2,20,3.2,-.1],[3.4,-.6,2.6,24,2.4,.1,1],[4.9,-.3,2.4,25,2.6,.18],[5.0,.6,2.0,21,3.4,0,1],[5.8,.6,2.2,22,3.4,.08]],
 [[0,0,2.6,24,3.0,.3],[.7,0,1.8,20,2.9,.16],[2.7,0,1.6,22,3.1,-.12],[3.0,0,2.8,27,3.0,-.05],[4.5,0,2.2,23,2.6,.14]],
 [[0,-.6,2.4,23,2.6,.3],[1.4,-.2,2.6,26,3.0,.08],[2.6,0,2.4,26,3.2,-.12],[3.7,-1.6,2.0,22,4.2,.0,1],[4.8,-1.6,2.2,23,4.2,.1]],
 [[0,.2,2.8,24,2.7,-.3],[1.3,.6,2.0,20,3.6,-.12],[3.4,-.9,2.6,25,3.4,.1,1],[4.9,-1.0,2.6,25,3.2,.16]],
 [[0,-.8,2.6,22,2.2,.26],[.95,-.7,2.5,23,2.3,.16],[1.0,-.6,2.4,27,2.4,-.2,1],[1.8,-.3,2.4,27,2.4,-.1],[2.4,0,2.6,26,2.6,-.06,1],[4.5,0,2.6,27,2.6,-.14],[5.9,0,2.4,25,2.6,.06]],
 [[0,-1.6,2.6,22,2.0,-.3],[1.7,-1.0,2.4,23,2.2,-.1],[2.0,1.0,2.2,23,2.4,.22,1],[3.9,1.6,2.2,24,2.4,.1],[4.3,2.4,2.6,28,2.8,-.1,1],[5.7,2.6,2.6,28,3.0,-.2]],
 [[0,0,2.6,25,3.0,-.28],[1.0,0,2.2,24,3.6,-.1],[2.2,-.2,2.2,25,3.4,.06,1],[3.8,-.2,2.2,26,3.4,.14]],
 [[0,-.8,2.8,23,3.0,.3],[1.0,-.8,2.2,21,3.6,.12],[2.2,.4,2.6,26,3.0,0,1],[3.0,-.6,2.8,27,3.0,-.06],[4.6,-.8,2.6,27,3.0,-.12]],
 [[0,0,2.6,31,3.6,-.2],[1.1,.2,2.6,30,3.6,-.06],[2.1,.3,2.6,31,3.6,.06]],
 [[0,0,2.4,22,2.6,.2],[2.5,0,2.2,20,2.6,.05]]];
const mixS=(a,b,p)=>a.map((v,i)=>v+(b[i]-v)*p);
function shot(i,u){const k=SH[i];if(u<=k[0][0])return k[0].slice(1,6);for(let n=1;n<k.length;n++)if(u<k[n][0]){if(k[n][6])return k[n-1].slice(1,6);return mixS(k[n-1].slice(1,6),k[n].slice(1,6),E.io((u-k[n-1][0])/(k[n][0]-k[n-1][0])))}return k[k.length-1].slice(1,6)}
const SKY=[[126,200,246],[222,242,255]],GLO=[[122,136,156],[198,204,212]];
const GLOOM=[[0,.85],[4.4,.85],[4.7,0],[12.2,0],[12.6,.8],[14.4,.8],[14.7,0],[17.9,0],[18.2,.9],[18.9,.9],[19.2,0],[20.6,0],[20.9,.6],[21.6,.3],[22,.7],[23.7,.8],[24,0],[27.4,0],[27.7,.9],[28.5,.9],[28.8,0],[31,0],[31.3,.9],[34.3,.9],[34.6,0],[38.3,0],[38.6,.8],[40,.8],[40.3,.2],[43.8,.4],[44.1,0],[45.9,0],[46.2,.9],[48.4,.9],[48.7,.3],[50.4,.4],[50.7,0]];
function seek(t){
 let i=0;while(i<11&&t>=TS[i+1]-.12)i++;const u=t-TS[i],X=TX(i);
 const [mi,scl,wear]=AGE[i];let f={x:X,sc:scl,up:0,m:'smile',y:0},tilt=.35,fs=1.15;
 const HP=[[-1.6,0,1.4],[2.2,.3,0],[-1.6,0,1.6],[-2.4,0,1.6],[-2.6,0,1.8],[-2.2,0,1.9],[1.9,0,1.4],[-2.8,0,2.0],[-2.4,0,1.7],[2.2,0,1.6],[.9,0,1.2],[0,0,1.6]];
 f.x+=HP[i][0];f.y=HP[i][1];f.z=HP[i][2];
 if(i==0){f.m='sad';f.up=.25+.1*Math.sin(t*3);f.upR=0;f.hx=.18;f.hy=Math.sin(t*2.2)*.35;tilt=-.45+Math.sin(t*3)*.1;f.ry=.25;f.tear=true;f.y+=t>1.52&&t<1.75?K(t,[[1.52,0],[1.62,.25,'out'],[1.75,0,'in']]):0;f.sit=K(t,[[1.55,0],[1.75,.0]])}
 if(i==1){f.on=t>7.7?1:0;f.y=.3+jump(t,6,.2);f.up=.5+.4*Math.sin(t*11);f.m='open';f.sc=.5;fs=.8;tilt=.1+Math.sin(t*11)*.3;f.z=0}
 if(i==2){const dn=t>12.3;f.up=dn?K(t,[[12.3,1],[12.8,.1]]):.95+.05*Math.sin(t*12);f.y+=dn?0:jump(t,8,.32);f.m=t<12.3?'open':t<13.7?'open':'sad';f.ry=.45;f.hx=K(t,[[13.6,-.1],[13.9,.35]]);f.tear=t>13.9;f.hy=dn&&t<13.6?Math.sin(t*9)*.3:0}
 if(i==3){const h=t<17.3;f.y+=h&&t>15.2?jump(t,7.5,.6):0;f.up=h?1:K(t,[[17.3,1],[17.7,0]]);f.m=h?'open':t<18?'open':'sad';f.hx=h?-.15:K(t,[[17.3,0],[17.5,-.4],[17.9,-.4],[18.3,.35]]);f.ry=h?Math.sin(t*5)*.3:0;f.tear=t>18.3;tilt=.35+K(t,[[17.9,0],[18.1,1.0]])}
 if(i==4){f.ry=.9;f.up=t<20.6?.4:t<20.9?1:t<21.7?.3:t<22.0?1:K(t,[[22.6,1],[23,.1]]);f.m=t<20.7?'smile':t<20.9?'open':t<21.8?'sad':t<22.1?'open':'sad';f.hy=K(t,[[20.3,0],[20.7,-.5],[21.4,0],[21.8,-.5],[22.6,0]]);f.hx=t>22.8?.35:0;f.tear=t>22.9;f.y+=(t>20.55&&t<20.85)||(t>21.75&&t<22.05)?jump(t,10,.35):0}
 if(i==5){f.sit=1;f.y=.0;f.up=t<27.4?.9+.1*Math.sin(t*12):K(t,[[27.5,1],[27.9,0]]);f.m=t<27.5?'open':'sad';f.hx=t<27.5?-.1:K(t,[[27.5,0],[27.9,.4]]);f.y+=t<27.4&&t>25.2?jump(t,7,.35):0;f.tear=t>27.9;f.ry=.35;tilt=t<27.5?.3:1.1}
 if(i==6){f.ry=-.4;const w=t<31.06;f.up=w&&t>29.4?1:w?.4:K(t,[[31.1,1],[31.5,.1]]);f.y+=w&&t>29.5?jump(t,8,.4):0;f.m=w?(t>29.4?'open':'smile'):'sad';f.hx=w?0:.35;f.tear=t>31.6;f.hy=t>33.2?Math.sin(t*3)*.3:0}
 if(i==7){f.ry=.6;f.sit=0;f.up=t<38.4?.3:K(t,[[38.45,.3],[38.6,1],[39.2,1],[39.6,.2]]);f.m=t<37.9?'smile':t<38.5?'open':'sad';f.hx=K(t,[[38.4,0],[38.6,-.3],[39.4,-.3],[39.7,.3]]);f.tear=t>39.5}
 if(i==8){f.ry=.4;f.up=.6+.3*Math.sin(t*4);f.m=t<41.5?'smile':'sad';f.hx=t>42.6?.3:0;f.hy=Math.sin(t*2.5)*.2;tilt=.2}
 if(i==9){f.ry=-.3;f.up=t<45.9?.9+.1*Math.sin(t*12):K(t,[[46.1,.9],[46.4,.1]]);f.y+=t<45.9&&t>44.8?jump(t,7,.4):0;f.m=t<46.1?'open':'sad';f.hx=t>46.2?.35:0;f.tear=t>46.5;tilt=t>46.1?-.4:.3}
 if(i==10){f.m=t<49.7?'sad':'smile';f.up=t<49.7?.15:.5+.1*Math.sin(t*6);f.hx=t<49.7?.2:0;f.ry=-.2;tilt=t<49.7?-.3:.2}
 if(i==11){f.m='open';f.up=.6+.4*Math.sin(t*9);tilt=.2+Math.sin(t*9)*.3;f.y+=jump(t,6,.25);f.z=1.6}
 // hop in / out
 if(i>=2){const a=TS[i]-.12,p=Math.min(1,(t-a)/.36);if(p<1){const x0=f.x-3.6;f.x=x0+(f.x-x0)*p;f.y+=(1-p)*(1-p)*1.2+3.0*p*(1-p);f.up=1;f.m='open';f.ry=.6;f.sit=0}else f.sq=(f.sq||0)+land(t,a+.36,.22)}
 if(i<11&&i>=1){const b=TS[i+1]-.12,p=(t-(b-.2))/.2;if(p>0){f.y+=p*p*1.8;f.x+=p*p*2.6;f.sit=0;f.up=1}}
 PP.forEach((P,k)=>k==mi?0:pose(P,null));const FAN=PP[mi];pose(FAN,f);
 FG.forEach(m=>m.visible=false);FGb.visible=false;hold(FAN,FG[wear],tilt+Math.sin(t*6)*.08,fs,0);if(i==1&&t<=7.7)FG[wear].visible=false;
 // dads
 pose(DADY,i==1?{x:X-1.4,z:.6,y:t>7.3?jump(t,6,.45):0,up:t>7.3?.9+.1*Math.sin(t*12):t>5.9?.55:.2,upR:t>7.3?.9+.1*Math.sin(t*12+1):.2,m:t>7.3?'open':'smile',sc:1.02,ry:.25,hy:Math.sin(t*2)*.15}:null);
 {const on=i==1&&t>7.25;cup1.visible=on;if(on){DADY.g.updateMatrixWorld(true);const w=DADY.aR.localToWorld(new T.Vector3(-.15,-1.0,.2));cup1.position.copy(w);cup1.position.y+=K(t,[[7.25,3],[7.45,0,'in']]);cup1.rotation.y=Math.sin(t*3)*.3}}
 const dOn=i==10;one.visible=dOn;one.position.set(X-1.9,dOn?fall(t,48.75):0,0);pose(DADO,dOn?{x:X-1.9,y:7*CE+fall(t,48.75)+jump(t,5.6,.3),z:0,up:.95,upR:.2,m:'open',sc:1.0,ry:.2}:null);
 cup10.visible=dOn;if(dOn){DADO.g.updateMatrixWorld(true);DADO.fh.getWorldPosition(cup10.position);cup10.position.y+=.35;cup10.scale.setScalar(.9)}
 zero.visible=dOn&&t>49.5;zero.position.set(X+.9,fall(t,49.72),-.2);if(dOn){FAN.g.position.y=t>49.6?7*CE+fall(t,49.72):FAN.g.position.y;FAN.g.position.z=-.2;FAN.g.position.x=X+.9}
 if(dOn){hold(FAN,FG[wear],tilt+Math.sin(t*6)*.08,fs,0)}
 crib1.visible=i<=1;
 // ---- island 0 / 9 boards
 B.w0.g.visible=i<=1;B.w0.g.position.y=B.w0.y0+Math.sin(t*2.4)*.06;if(B.w0.g.position.y<-50)B.w0.g.visible=false;
 B.w9.g.visible=i>=8&&i<=10;{const y=rise(t,44.8);B.w9.g.position.y=B.w9.y0+(y<-50?0:y)-K(t,[[46.9,0],[47.2,9,'in']]);B.w9.g.visible=B.w9.g.visible&&y>-50}
 // island 1
 {const y=rise(t,5.85);B.g1.g.visible=i<=2&&y>-50;B.g1.g.position.y=B.g1.y0+(y<-50?0:y)-K(t,[[7.5,0],[7.8,9,'in']])}
 // island 2
 {B.s2.g.visible=i>=1&&i<=3;const y=rise(t,9.9);B.s2.g.position.y=B.s2.y0+(y<-50?0:y);if(y<-50)B.s2.g.visible=false;
  if(t<13.65)B.s2.set([['NYJ 10',170,.3,'#fff'],['DEN 0',170,.71,'#ffd23f']],G1);else B.s2.set([['DEN 23',170,.3,'#fff'],['NYJ 10',170,.71,'#ffe1a8']],RD);
  TO.forEach((b,k)=>{const a=12.32+k*.2,y=fall(t,a,9);b.g.visible=i>=1&&i<=3&&y<50;b.g.position.y=Math.floor(k/3)*1.0+y;b.g.position.z=-.4;b.g.rotation.y=(rnd(k*3)-.5)*.5})}
 // island 3
 B.w3.g.visible=i>=2&&i<=4;{const y=rise(t,15.3);B.w3.g.position.y=B.w3.y0+(y<-50?0:y);if(y<-50)B.w3.g.visible=false;const c=K(t,[[17.95,0],[18.12,1]]);B.w3.g.visible=B.w3.g.visible&&c<.5}
 {const y=fall(t,18.02);B.l3.g.visible=i>=2&&i<=4&&y<50;B.l3.g.position.y=y}
 // island 4: kicks
 {B.s4.g.visible=i>=3&&i<=5;if(t<20.75)B.s4.set([['NYJ 17',170,.3,'#fff'],['PIT 17',170,.71,'#ffd23f']]);else if(t<21.9)B.s4.set([['NO GOOD',170,.5,'#ff8a3a']],'#101c33');else if(t<22.75)B.s4.set([['NO GOOD',150,.36,'#ff8a3a'],['AGAIN',150,.74,'#fff']],'#101c33');else B.s4.set([['PIT 20',170,.3,'#fff'],['NYJ 17  OT',150,.71,'#ffe1a8']],RD)}
 const tm=(n,s)=>pose(TM[n],s);const x4=TX(4);
 ballM.visible=false;ball2.visible=false;const bl=(x,y,z,r=0,m=ballM)=>{m.visible=true;m.position.set(x,y,z);m.rotation.set(r,.4,r*1.3)};
 if(i>=3&&i<=5){const k1=20.5,k2=21.72;const kk=t<21.3?k1:k2;tm('kick',{x:x4+.6+K(t,[[kk-.55,-1.1],[kk,0]]),z:1.6,run:t>kk-.55&&t<kk?1:0,ph:t*15,ry:Math.PI,lean:.1,upR:t>kk?.6:0,up:t>kk?.6:0,sc:1.05});
  tm('hold',{x:x4+.6,z:.4,kneel:1,ry:Math.PI,fl:1.1,fr:1.1,sc:1.05});
  for(const [a,side] of [[k1,1],[k2,-1]]){if(t>a&&t<a+1.0){const p=(t-a)/1.0;bl(x4+.6+side*(p*3.4),.4+Math.sin(p*2.6)*4.2,.4-p*5.2,t*14)}else if(t<=a&&t>a-.6&&Math.abs(t-a)<.6&&(side==1||t>21.3))bl(x4+.6,.3,.4,0)}}else{tm('kick',null);tm('hold',null)}
 // island 5
 {B.s5.g.visible=i>=4&&i<=6;const y=rise(t,25.3);B.s5.g.position.y=B.s5.y0+(y<-50?0:y);if(y<-50)B.s5.g.visible=false;
  if(t<27.5)B.s5.set([['HALFTIME',110,.2,'#ffd23f'],['NYJ 17',170,.5,'#fff'],['IND 13',170,.8,'#cfe0ff']],G1);else B.s5.set([['FINAL',110,.2,'#ffe1a8'],['IND 30',170,.5,'#fff'],['NYJ 17',170,.8,'#ffe1a8']],RD);
  const fl=K(t,[[27.45,0],[27.75,1]]);B.s5.g.rotation.x=0;B.s5.m.rotation.y=fl<1&&fl>0?Math.sin(fl*Math.PI)*1.2:0}
 {const on=i==5&&t>27.6;cloud.visible=on;const cx=TX(5)-2.2,cy=K(t,[[27.6,9],[27.95,3.2,'back']]);cloud.position.set(cx+.1,cy,1.9);cdrop.forEach((m,k)=>{m.visible=on&&t>27.95;const ph=((t*2.2+k*.137)%1);m.position.set(cx-.8+(k%5)*.4,cy-.2-ph*3.2,1.9+(k>4?.3:-.2))})}
 // island 6
 {const ya=rise(t,29.5),yb=rise(t,30.4),hit=K(t,[[31.15,0],[31.5,1,'out']]);
  B.a6.g.visible=i>=5&&i<=7&&ya>-50;B.a6.g.position.y=B.a6.y0+(ya<-50?0:ya)-hit*1.4;B.a6.g.rotation.z=hit*1.35;
  B.b6.g.visible=i>=5&&i<=7&&yb>-50;B.b6.g.position.y=B.b6.y0+(yb<-50?0:yb)-hit*1.4;B.b6.g.rotation.z=-hit*1.35;
  const y=fall(t,31.12);B.c6.g.visible=i>=5&&i<=7&&y<50;B.c6.g.position.y=y}
 // island 7: the butt fumble
 const x7=TX(7);TBL.visible=i>=6&&i<=8;
 {const on=i>=6&&i<=8;stick.visible=on;if(on){FAN.g.updateMatrixWorld(true);if(i==7&&t<38.45){FAN.aR.updateMatrixWorld(true);const w=FAN.aR.localToWorld(new T.Vector3(-.1,-.9,.2));stick.position.copy(w);stick.rotation.set(0,0,.3)}else{stick.position.set(x7-2.6,K(t,[[38.45,1.6],[38.8,.05,'in']]),2.6);stick.rotation.set(0,0,1.4)}}}
 if(i>=6&&i<=8&&!(i==8&&t>40.5)){const back=K(t,[[36.4,0],[37.95,1,'io']]),bump=K(t,[[37.95,0],[38.15,1,'out']]);
  tm('ol',{x:x7+1.7,z:1.0,ry:Math.PI*.5,lean:.35,kneel:.2,up:.3,sc:1.12,rz:0,x2:0});
  tm('qb',{x:x7+3.5-back*1.4+bump*.05,z:1.0,ry:-Math.PI*.5+(t>38.1?.4:0),run:t>36.4&&t<37.95?1:0,ph:t*16,sc:1.08,rx:K(t,[[38.0,0],[38.3,-1.3,'in']]),y:K(t,[[38.0,0],[38.3,.35]]),fl:t<38?1.1:.2,fr:t<38?1.1:.2,up:t>38.4?.8:0});
  const gr=K(t,[[38.6,0],[38.85,1]]),run=K(t,[[38.85,0],[40.0,1,'lin']]);
  tm('ne',{x:x7+3.0+run*6,z:2.2-gr*.6,ry:Math.PI*.5,run:t>38.85?1:0,ph:t*17,lean:.2+(1-gr)*.3,sc:1.08,up:run>.6?1:0,fl:gr>.5?1:0});
  tm('ne2',{x:x7+3.9,z:-.4,ry:-Math.PI*.4,run:t<38?1:0,ph:t*15,lean:.2,sc:1.05,up:t>38.9?1:0,y:t>38.9?jump(t,8,.3):0});
  if(t<38.0){TM.qb.g.updateMatrixWorld(true);const w=TM.qb.aL.localToWorld(new T.Vector3(.15,-1.0,.2));if(i==7)bl(w.x,w.y,w.z,.2)}
  else if(t<38.6){const p=(t-38.0)/.6;bl(x7+2.2+p*1.0,1.6+Math.sin(p*3.14)*1.4-p*1.2,1.4+p*.5,t*16)}
  else if(i==7){TM.ne.g.updateMatrixWorld(true);const w=TM.ne.aL.localToWorld(new T.Vector3(.15,-1.0,.2));bl(w.x,w.y,w.z,.2)}}
 else for(const n of ['qb','ol','ne','ne2'])tm(n,null);
 {const y=rise(t,38.9);B.s7.g.visible=i>=6&&i<=8&&y>-50;B.s7.g.position.y=B.s7.y0+(y<-50?0:y)}
 // island 8: zero picks
 {B.s8.g.visible=i>=7&&i<=9;const g=Math.max(1,Math.min(17,1+Math.floor(K(t,[[41.1,0],[43.2,16.99,'lin']]))));B.s8.set([['INTERCEPTIONS',96,.17,'#cfe0ff'],['0',300,.55,t>43.1?'#ff8a3a':'#fff'],['GAME '+g+' OF 17',84,.88,'#ffd23f']]);
  const x8=TX(8);if(i>=7&&i<=9){const ph=((t-40.6)%1.0+1)%1.0,ju=Math.sin(Math.min(1,ph/.5)*Math.PI);tm('db',{x:x8+1.8,z:.9,ry:-.6,y:t>40.6?Math.max(0,ju)*.9:0,up:t>40.6&&ph<.5?1:0,m:'open',sc:1.05,hy:t>40.6&&ph>.5?.4:0});
   if(i==8&&t>40.6){bl(x8+4.6-ph*6,1.2+Math.sin(ph*3.14)*3.3+.3,.9-ph*.4,t*14)}}else tm('db',null)}
 // island 9: 16 straight years
 {const on=i>=9&&i<=10&&i!=10;s1.visible=on&&t>47.0;s6.visible=on&&t>47.2;s1.position.set(TX(9)-2.9,fall(t,47.24),.6);s6.position.set(TX(9)-.7,fall(t,47.45),.6)}
 // particles
 const rain=K(t,GLOOM);if(i==1&&t>7.25)parts('conf',X,t,.9);else if(i==3&&t>15.2&&t<17.3)parts('conf',X,t,1);else if(i==9&&t<45.9&&t>44.8)parts('conf',X,t,.5);else if(i==11)parts('conf',X,t,.5);else parts('rain',X,t,rain>.5?(rain-.5)*2:0);
 const g=rain,mixc=(a,b)=>a.map((v,k)=>Math.round(v+(b[k]-v)*g));document.body.style.background=`linear-gradient(rgb(${mixc(SKY[0],GLO[0])}),rgb(${mixc(SKY[1],GLO[1])}))`;hemi.intensity=1.75-.35*g;sun.intensity=2.3-1.35*g;CL.forEach((m,k)=>{m.material.color.setScalar(1-.22*g);m.position.x=-8+k*4.6+Math.sin(k)*2+t*.15});
 // camera
 let s=shot(i,u);s[0]+=X;if(i>0){const p=(t-(TS[i]-.12))/.42;if(p<1){const q=shot(i-1,TS[i]-.12-TS[i-1]);q[0]+=TX(i-1);const e=E.out(Math.max(0,p));s=mixS(q,s,e);s[2]+=Math.sin(e*3.14)*3}}
 const hit=[1.55,7.3,12.35,13.7,18.05,20.6,21.8,27.5,31.15,38.1,46.15,47.25,47.45,48.78,49.75].reduce((a,h)=>a+(t>h&&t<h+.35?Math.exp(-(t-h)*11)*Math.sin((t-h)*60)*.16:0),0);
 const yw=s[4]+Math.sin(t*.6)*.03;C.position.set(s[0]+Math.sin(yw)*s[2],s[3]+s[1]+hit,Math.cos(yw)*s[2]);C.lookAt(s[0],s[3]+hit,0);C.setViewOffset(W,H,0,-40,W,H);C.updateMatrixWorld();
 sun.position.set(s[0]-7,17,13);sun.target.position.set(s[0],1,0);sun.target.updateMatrixWorld();R.render(S,C);
 // overlay
 const endO=K(t,[[ENDT,0],[ENDT+.12,1,'lin']]);document.getElementById('end').style.opacity=endO;
 TT.forEach((a,k)=>{const o=k==i&&t<ENDT&&k<11?1:0;pc('tt'+k,o);const p=Math.min(1,(t-Math.max(TS[k]-.12,-9))/.22);EL['tt'+k].style.transform=`translateX(-50%) scale(${k?.7+.3*E.back(Math.max(0,p)):1})`});
 document.getElementById('tb1').firstChild.textContent=t<7.75?'DAD':'SON, 1990';EL.tt1.querySelector('i').textContent=t<7.75?'SUPER BOWL III, 1969':'NEVER BACK SINCE';
 {let o=pop(t,1.55,2.85);pc('el',o[0]);EL.el.style.transform=`translate(-50%,-50%) rotate(-7deg) scale(${1.5-.5*Math.min(1,Math.max(0,(t-1.55)/.14))})`;
  o=pop(t,33.2,34.35);pc('lp',o[0]);EL.lp.style.transform=`translate(-50%,-50%) rotate(-6deg) scale(${1.5-.5*Math.min(1,Math.max(0,(t-33.2)/.14))})`;
  o=pop(t,46.14,47.1);pc('so',o[0]);EL.so.style.transform=`translate(-50%,-50%) rotate(-6deg) scale(${1.5-.5*Math.min(1,Math.max(0,(t-46.14)/.14))})`;
  o=pop(t,50.68,ENDT);pc('send',o[0]);EL.send.style.transform=`translate(-50%,-50%) scale(${o[1]})`}
 let cur=null;CAP.forEach(c=>{if(t>=c[0]-.03&&t<c[1]-.03)cur=c});const cp=EL.cap;if(cur&&t>=1.5&&t<50.6){cp.innerHTML=cur[2];const p=Math.min(1,(t-cur[0]+.03)/.12);cp.style.visibility='visible';cp.style.transform=`translate(-50%,-50%) scale(${.88+.12*E.out(p)})`}else cp.style.visibility='hidden';
}
window.OPENER={DURATION:D,seek,ready:false};document.fonts.load('80px Anton').then(()=>document.fonts.ready).then(()=>{Object.values(B).forEach(b=>b.redo());TO.forEach(b=>b.redo());seek(0);OPENER.ready=true});
