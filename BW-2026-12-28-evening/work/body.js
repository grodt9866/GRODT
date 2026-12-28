// ================= BROWNS FAN: A LIFE STORY (scene body) =================
const TS=[0,4.773,9.416,13.5,16.579,21.444,25.393,29.552,33.857,37.305,41.778,45.331,49.194,51.484];const ENDT=52.95;const NI=TS.length;
// island -> [model, scale, pennant wear (-1 none)]
const AGE=[[0,1.02,3],[1,.6,-1],[1,.6,-1],[2,.62,0],[2,.64,0],[3,.77,1],[4,.88,1],[5,.98,1],[6,1.0,2],[6,1.0,2],[6,1.0,2],[0,1.02,2],[0,1.02,3],[0,1.02,3]];
const TEAM=(o)=>({skin:'#8a5534',numc:'#fff',...o});
const CLE=TEAM({jersey:BRN,trim:BOR,pants:WH,sock:BOR,helmet:BOR,nostripe:1,mask:WH}),BAL=TEAM({jersey:'#241773',trim:'#16130f',pants:WH,helmet:'#16130f',stripe:'#9e7c0c'}),
 DEN=TEAM({jersey:'#fb4f14',trim:'#0a2343',pants:WH,helmet:'#0a2343',stripe:'#fb4f14'}),PIT=TEAM({jersey:'#16130f',trim:'#ffb612',pants:'#ffb612',helmet:'#16130f',stripe:'#ffb612'}),
 KC=TEAM({jersey:'#e31837',trim:'#ffb81c',pants:WH,helmet:'#e31837',stripe:WH});
const TM={kick:person({...BAL,skin:sk}),hold:person({...BAL}),den:person({...DEN,skin:sk}),c1:person({...CLE}),c2:person({...CLE,skin:sk}),pit:person({...PIT}),kc:person({...KC,skin:sk}),qb:person({...CLE,skin:sk})};
// ---------- props
const bv=new Vox();for(let x=-5;x<=5;x++)for(let y=-3;y<=3;y++)for(let z=-3;z<=3;z++){if(x*x/27+(y*y+z*z)/9.5<=1)bv.set(x,y,z,Math.abs(x)==3?'#ffffff':(y==3||(y==2&&z==0))&&Math.abs(x)<3?'#ffffff':'#9a4a22')}
const ballM=new T.Mesh(new T.SphereGeometry(.3,20,14),new T.MeshLambertMaterial({color:'#8a4320'}));ballM.scale.set(1.45,.95,.95);ballM.castShadow=true;S.add(ballM);
{const l=new T.Mesh(new T.TorusGeometry(.29,.025,6,20),new T.MeshLambertMaterial({color:'#fff'}));l.rotation.y=Math.PI/2;l.position.x=.17;ballM.add(l);const l2=l.clone();l2.position.x=-.17;ballM.add(l2)}
const XS=12,TX=i=>i*XS;
const GR=[['#79d95f','#70d057','#82e068','#6ac852'],['#f3d98a','#ecd07e','#f8e19a','#e3c56e']];
const KIND=[0,1,0,0,0,0,0,0,0,0,0,0,1,0];
KIND.forEach((k,i)=>{const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');{const gd=g.createLinearGradient(0,0,1024,1024);gd.addColorStop(0,GR[k][2]);gd.addColorStop(1,GR[k][3]);g.fillStyle=gd;g.fillRect(0,0,1024,1024);if(k==0){g.globalAlpha=.10;g.fillStyle='#ffffff';for(let a=0;a<8;a+=2)g.fillRect(a*128,0,128,1024);g.globalAlpha=1}}
 if([0,2,5,6,9,11].includes(i)){g.fillStyle='rgba(255,255,255,.92)';for(const y of [200,520,840])g.fillRect(0,y,1024,16)}
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=16;
 const t=new T.Mesh(new T.PlaneGeometry(9.2,8.4),new T.MeshLambertMaterial({map:tx}));t.rotation.x=-Math.PI/2;t.position.set(TX(i),0,-.6);t.receiveShadow=true;S.add(t);
 const edge=['#4fae40','#d4b45e'][k];[[9.2,.45,8.4,edge],[9.2,.75,8.4,'#ff6b0f'],[8.5,.9,7.7,'#12305e'],[7.1,.9,6.3,'#1b427d'],[5.2,.8,4.5,'#12305e']].reduce((y,[w,h,d,c])=>{const m=new T.Mesh(new RoundedBoxGeometry(w,h,d,3,.14),new T.MeshLambertMaterial({color:c}));m.position.set(TX(i),y-h/2,-.6);m.receiveShadow=true;S.add(m);
  if(c=='#12305e'&&w>8)for(let q=-4;q<=4;q++){const st=new T.Mesh(new T.CylinderGeometry(.27,.27,.16,18),new T.MeshLambertMaterial({color:'#ff6b0f'}));st.rotation.x=Math.PI/2;st.position.set(TX(i)+q*.92,y-h/2,-.6+d/2+.06);S.add(st)}
  return y-h},-.005)});
// round clouds (no cubes)
const CL=[];const cm=new T.MeshBasicMaterial({color:'#ffffff'});for(let i=0;i<40;i++){const g=grp();for(let k=0;k<4;k++){const r=.9+rnd(i*7+k)*.9;const s=new T.Mesh(new T.SphereGeometry(r,18,12),cm);s.position.set((k-1.5)*1.1+rnd(i+k)*.4,(k%2)*.4,rnd(k*3+i)*.6);s.scale.y=.7;g.add(s)}g.position.set(-8+i*4.6,(rnd(i*2.2)-.42)*15,-14-rnd(i)*9);CL.push(g)}
function board(w,h,st={}){const c=document.createElement('canvas');c.width=Math.round(w*180);c.height=Math.round(h*180);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;const f=new T.MeshBasicMaterial({map:tx}),s=new T.MeshLambertMaterial({color:st.side||'#0d1626'});const m=new T.Mesh(new T.BoxGeometry(w,h,.5),[s,s,s,s,f,s]);m.castShadow=m.receiveShadow=true;const g=grp();g.add(m);m.position.y=h/2;if(st.legs)for(const x of [-w*.32,w*.32]){const l=new T.Mesh(new T.BoxGeometry(.3,st.legs,.3),s);l.position.set(x,-st.legs/2,0);l.castShadow=true;g.add(l)}
 let key='',last=null;return {g,m,redo(){key='';if(last)this.set(...last)},set(lines,bg='#101c33'){last=[lines,bg];const k=JSON.stringify([lines,bg]);if(k==key)return;key=k;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);x.strokeStyle='rgba(255,255,255,.22)';x.lineWidth=14;x.strokeRect(7,7,c.width-14,c.height-14);x.textAlign='center';x.textBaseline='middle';lines.forEach(([s,sz,y,col])=>{x.fillStyle=col||'#fff';x.font=`${sz}px Anton`;x.fillText(s,c.width/2,y*c.height)});tx.needsUpdate=true}}}
const B={};const RD='#d6342c',PUR='#241773';
const place=(b,i,x,y,z,ry=0)=>{b.g.position.set(TX(i)+x,y,z);b.g.rotation.y=ry;b.y0=y;return b};
// island 4: road sign; island 5: 43-0 board; island 7: playoff sign; island 10: three cards; island 11: OT board
B.sg4=place(board(3.4,1.2,{legs:4.1,side:'#1a1050'}),4,3.3,4.1,-2.6,-.25);B.sg4.set([['BALTIMORE  →',120,.55,'#fff']],PUR);
B.s5=place(board(4.8,2.8,{legs:3.4,side:'#7c1f1a'}),5,1.3,3.4,-3.3);B.s5.set([['PIT 43',190,.3,'#fff'],['CLE 0',190,.72,'#ffe1a8']],RD);
B.p7=place(board(3.0,.9,{side:'#0d1626',legs:3.1}),7,1.5,3.1,-1.6,-.35);B.p7.set([['PLAYOFFS',110,.55,'#ffd23f']]);
const CARD=[0,1,2].map(k=>{const b=place(board(1.9,2.5,{side:'#b8860b'}),10,-.3+k*1.9,0,-1.9);b.set([['1ST',150,.3,'#16130f'],['ROUND',110,.6,'#16130f'],['PICK',90,.84,'#7a4a00']],'#ffd23f');return b});
B.s11=place(board(4.8,2.8,{legs:4.4,side:'#7c1f1a'}),11,1.4,4.4,-3.3);B.s11.set([['BAL 23',190,.3,'#fff'],['CLE 20  OT',170,.72,'#ffe1a8']],RD);
// uprights (island 0)
const posts=(x,z,s=1)=>{const g=grp(),mt=new T.MeshLambertMaterial({color:'#ffd21f'});[[0,1.1,.22,2.2],[-1.6,4.1,.18,3.8],[1.6,4.1,.18,3.8]].forEach(([px,py,w,h])=>{const m=new T.Mesh(new T.CylinderGeometry(w/2,w/2,h,12),mt);m.position.set(px,py,0);m.castShadow=true;g.add(m)});const b=new T.Mesh(new T.CylinderGeometry(.1,.1,3.38,12),mt);b.rotation.z=Math.PI/2;b.position.y=2.25;b.castShadow=true;g.add(b);g.position.set(x,0,z);g.scale.setScalar(s);return g};
posts(TX(0)+2.6,-3.6);
// crib (island 2), smooth bars
const crib=x=>{const g=grp(),wt=new T.MeshLambertMaterial({color:'#ffffff'});for(let i=0;i<=8;i++)for(const z of [-.8,.8]){const b=new T.Mesh(new T.CylinderGeometry(.05,.05,1.1,8),wt);b.position.set(-1.3+i*.325,.55,z);g.add(b)}for(const z of [-.8,.8]){const r=new T.Mesh(new RoundedBoxGeometry(2.8,.12,.14,2,.05),wt);r.position.set(0,1.1,z);g.add(r)}for(const x of [-1.35,1.35]){const r=new RoundedBoxGeometry(.14,1.2,1.74,2,.05);const m=new T.Mesh(r,wt);m.position.set(x,.6,0);g.add(m)}const mat=new T.Mesh(new RoundedBoxGeometry(2.7,.25,1.6,2,.1),new T.MeshLambertMaterial({color:BOR}));mat.position.y=.25;g.add(mat);g.traverse(q=>q.castShadow=true);g.position.set(x,0,1.3);return g};
const crib2=crib(TX(2)-1.6);
// trophy cup (smooth)
const cup=()=>{const g=grp(),G=new T.MeshLambertMaterial({color:'#ffb81c'}),L=new T.MeshLambertMaterial({color:'#ffd65c'});const pts=[];for(let k=0;k<=12;k++){const y=k/12;pts.push(new T.Vector2(.08+.38*Math.pow(y,1.6),.5+y*.75))}const bowl=new T.Mesh(new T.LatheGeometry(pts,28),G);bowl.material.side=T.DoubleSide;g.add(bowl);const st=new T.Mesh(new T.CylinderGeometry(.07,.1,.4,16),G);st.position.y=.3;g.add(st);const ba=new T.Mesh(new T.CylinderGeometry(.32,.36,.14,24),L);ba.position.y=.07;g.add(ba);for(const s of [-1,1]){const h=new T.Mesh(new T.TorusGeometry(.17,.035,8,18,Math.PI),L);h.position.set(s*.44,.95,0);h.rotation.z=s>0?-Math.PI/2:Math.PI/2;g.add(h)}g.traverse(q=>q.castShadow=true);return g};
const cup1=cup();const cup12=cup();cup12.scale.setScalar(1.25);
const ped12=new T.Mesh(new T.CylinderGeometry(.6,.7,1.1,28),new T.MeshLambertMaterial({color:'#f4f0e6'}));ped12.position.set(TX(12)-1.0,.55,-.2);ped12.castShadow=ped12.receiveShadow=true;S.add(ped12);cup12.position.set(TX(12)-1.0,1.1,-.2);
const tro7=[...Array(10)].map(()=>{const c=cup();c.scale.setScalar(.55);return c});
// moving truck (island 4)
const TRK=grp();{const box=new T.Mesh(new RoundedBoxGeometry(3.3,1.9,1.7,3,.12),new T.MeshLambertMaterial({color:'#ece8df'}));box.position.set(0,1.45,0);TRK.add(box);const cab=new T.Mesh(new RoundedBoxGeometry(1.2,1.35,1.6,3,.2),new T.MeshLambertMaterial({color:'#8d949b'}));cab.position.set(2.3,1.17,0);TRK.add(cab);const win2=new T.Mesh(new RoundedBoxGeometry(.06,.5,1.3,2,.02),new T.MeshLambertMaterial({color:'#9fd3f0'}));win2.position.set(2.92,1.5,0);TRK.add(win2);
 for(const x of [-1.1,1.0,2.3])for(const z of [-.85,.85]){const w=new T.Mesh(new T.CylinderGeometry(.36,.36,.25,20),new T.MeshLambertMaterial({color:'#222'}));w.rotation.x=Math.PI/2;w.position.set(x,.36,z);TRK.add(w)}
 const hel=new T.Mesh(new RoundedBoxGeometry(1.1,1.0,1.1,4,.42),new T.MeshLambertMaterial({color:BOR}));hel.position.set(-.6,2.9,0);TRK.add(hel);const hs=new T.Mesh(new RoundedBoxGeometry(.16,.06,1.12,2,.02),new T.MeshLambertMaterial({color:BRN}));
 const gp=posts(0,0,.32);S.remove(gp);gp.position.set(.9,2.4,0);TRK.add(gp);TRK.traverse(q=>q.castShadow=true)}
// columns (island 6)
const colM=c=>{const m=new T.Mesh(new RoundedBoxGeometry(1.7,1,1.7,3,.12),new T.MeshLambertMaterial({color:c}));m.castShadow=m.receiveShadow=true;S.add(m);return m};
const colC=colM(BOR),colP=colM('#ffb612');
// gate (island 7)
const GATE=grp();const gdL=new T.Mesh(new RoundedBoxGeometry(1.0,1.7,.16,2,.05),new T.MeshLambertMaterial({color:'#8d949b'})),gdR=gdL.clone();{for(const x of [-1.15,1.15]){const p=new T.Mesh(new T.CylinderGeometry(.12,.12,2.3,12),new T.MeshLambertMaterial({color:'#5d6570'}));p.position.set(x,1.15,0);GATE.add(p)}const pl=grp(GATE),pr=grp(GATE);pl.position.x=-1.1;pr.position.x=1.1;gdL.position.set(.52,.9,0);gdR.position.set(-.52,.9,0);pl.add(gdL);pr.add(gdR);GATE.userData={pl,pr};GATE.position.set(TX(7)+1.5,0,-1.6);GATE.rotation.y=-.35;const lk=grp();lk.position.set(TX(7)+1.5,.95,-1.3);const lb=new T.Mesh(new RoundedBoxGeometry(.42,.36,.16,2,.05),new T.MeshLambertMaterial({color:'#ffc72c'}));lk.add(lb);const sh2=new T.Mesh(new T.TorusGeometry(.13,.04,8,20,Math.PI),new T.MeshLambertMaterial({color:'#9aa0a6'}));sh2.position.y=.18;lk.add(sh2);GATE.userData.lk=lk;GATE.traverse(q=>q.castShadow=true)}
// pedestals (island 8)
const PED=[...Array(16)].map((_,k)=>{const m=new T.Mesh(new T.CylinderGeometry(.3,.36,.55,22),new T.MeshLambertMaterial({color:'#e9e4d8'}));m.castShadow=m.receiveShadow=true;m.position.set(TX(8)-3.15+(k%8)*.9,0,-2.4+Math.floor(k/8)*1.05);S.add(m);return m});
// tape roll
const tapeR=grp();{const tm2=new T.MeshLambertMaterial({color:'#b9b6ad'});const ro=new T.Mesh(new T.CylinderGeometry(.42,.42,.3,32,1,true),tm2);ro.material.side=T.DoubleSide;ro.rotation.x=Math.PI/2;tapeR.add(ro);const inn=new T.Mesh(new T.CylinderGeometry(.22,.22,.31,24,1,true),new T.MeshLambertMaterial({color:'#8a6a44',side:T.DoubleSide}));inn.rotation.x=Math.PI/2;tapeR.add(inn);const fc2=new T.Mesh(new T.RingGeometry(.22,.42,32),new T.MeshLambertMaterial({color:'#a8a59c',side:T.DoubleSide}));fc2.position.z=.155;tapeR.add(fc2);const fc3=fc2.clone();fc3.position.z=-.155;tapeR.add(fc3);const strip=new T.Mesh(new T.BoxGeometry(.28,.6,.02),tm2);strip.position.set(.3,-.48,0);strip.rotation.z=.25;tapeR.add(strip);tapeR.traverse(q=>q.castShadow=true)}
const STRIP=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial({color:'#b9b6ad'}));STRIP.castShadow=true;S.add(STRIP);
// particles
const NP=170,part=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial(),NP);part.frustumCulled=false;S.add(part);const mx=new T.Matrix4(),ps=new T.Vector3(),sc=new T.Vector3(),cc=new T.Color();
function parts(mode,x0,t,o){part.visible=o>0;if(!part.visible)return;for(let i=0;i<NP;i++){const a=rnd(i*1.7),b=rnd(i*2.9+4),c=rnd(i*5.1+9);const H=12,sp=mode=='rain'?17:3.4+c*1.6;const y=H-((a*H*3+t*sp*(mode=='rain'?1:.8+b*.5))%H);const sw=mode=='rain'?0:Math.sin(t*2+i)*.35;ps.set(x0+(b-.5)*10+sw,y,(c-.6)*8);EU.set(mode=='conf'?t*4+i:0,mode=='conf'?t*3+i*2:0,0);Q.setFromEuler(EU);mode=='rain'?sc.set(.035,.55,.035):sc.set(.2,.03,.13);sc.multiplyScalar(i/NP<o?1:0);mx.compose(ps,Q,sc);part.setMatrixAt(i,mx);cc.set(mode=='rain'?'#7fa6cf':['#ff3c00','#ffffff','#5a3a1a','#ffc72c'][i%4]);part.setColorAt(i,cc)}part.instanceMatrix.needsUpdate=part.instanceColor.needsUpdate=true}
// ---------- overlay
const ui=document.getElementById('ui'),EL={};
const el=(id,cls,html)=>{const d=document.createElement('div');d.className=cls;d.innerHTML=html;ui.appendChild(d);EL[id]=d;return d};
const pop=(t,a,b)=>{const p=Math.max(0,Math.min(1,(t-a)/.28));return [Math.min(1,p*3)*Math.max(0,Math.min(1,(b-t)/.14)),.5+.5*E.back(p)]};
const TT=[['','BALTIMORE TOOK<br>HIS TEAM'],['NFL CHAMPIONS, 1964','HIS PARENTS'],['THE DRIVE, JAN 1987','3 MONTHS'],['PLAYOFFS, JAN 1995','AGE 8'],['NOVEMBER 1995','AGE 9'],['RETURN GAME, 1999','AGE 12'],['PLAYOFFS, JAN 2003','AGE 16'],['2007 SEASON','AGE 21'],['2017 SEASON','AGE 31'],['PLAYOFFS, JAN 2021','AGE 34'],['MARCH 2022','AGE 35'],['DEC 27, 2026','AGE 40'],['TITLES SINCE 1964','HIM: 0'],['','']];
TT.forEach((a,i)=>el('tt'+i,'tt',`<i>${a[0]}</i><b id=tb${i}>${a[1]}<u>.</u></b>`));EL.tt0.querySelector('i').style.setProperty('display','none','important');EL.tt0.querySelector('b').style.setProperty('font-size','118px','important');EL.tt0.querySelector('b').style.lineHeight='1.0';EL.tt0.querySelector('u').style.display='none';EL.tt0.style.whiteSpace='normal';EL.tt0.style.width='1000px';
el('send','chip hot big','<b>SEND THIS TO A BROWNS FAN</b>');el('ot','stamp','OVERTIME');el('dr','stamp','THE DRIVE');el('o16','stamp','0-16');el('gone','stamp','GONE');el('cap','cap','');
for(const k of ['dr','o16','gone','ot'])EL[k].style.fontSize='150px';EL.cap.style.top='1392px';EL.cap.style.whiteSpace='nowrap';EL.send.style.top='300px';
const pc=(id,o)=>{const d=EL[id];d.style.opacity=o;d.style.visibility=o>.01?'visible':'hidden'};
const CAP=window.CAPS;
const land=(t,a,d=.3)=>t>a&&t<a+d?Math.sin((t-a)/d*Math.PI)*.24:0;
const fall=(t,a,h=11,d=.17)=>t<a-d?99:K(t,[[a-d,h],[a,0,'in'],[a+.09,.28,'out'],[a+.18,0,'in']]);
const rise=(t,a)=>t<a-.1?-99:K(t,[[a-.1,-7.5],[a+.22,0,'back']]);
const jump=(t,f=7,h=.5)=>Math.abs(Math.sin(t*f))*h;
// ---------- shots: [t (from island start), dx, camY above target, dist, targetY, yaw, cut]
const SH=[
 [[0,-1.5,.5,12,1.75,.18],[1.45,-1.4,.6,11.5,1.85,.08],[1.5,0,2.4,23,2.9,-.14,1],[3.0,0,2.2,22,3.0,-.2],[3.05,-1.2,1.2,15,2.0,.25,1],[4.7,-1.2,1.0,14,2.0,.15]],
 [[0,-.4,2.4,19,2.6,.28],[1.3,-.4,1.8,16,2.6,.12],[1.35,.4,1.2,13,2.2,-.25,1],[3.0,.4,1.4,14,2.4,-.12],[3.3,0,3.6,22,4.6,0,1],[4.6,0,3.2,22,5.2,.06]],
 [[0,-1.0,1.6,15,1.6,.25],[1.0,-1.0,1.5,14,1.6,.12],[1.05,.6,2.6,24,2.0,-.15,1],[2.6,-.4,2.6,24,2.0,.05],[3.35,-1.4,1.2,12,1.4,.2,1],[4.1,-1.4,1.1,11,1.4,.1]],
 [[0,0,2.2,20,2.4,.3],[1.4,0,1.8,18,2.4,.1],[1.9,-.9,1.2,13,2.0,-.2,1],[3.1,-.9,1.1,12,2.0,-.1]],
 [[0,-1,2.0,18,2.2,.3],[1.5,-1,1.8,17,2.2,.15],[1.6,1.5,2.4,25,2.4,-.1,1],[3.2,3.0,2.2,25,2.4,.05],[3.3,-1.2,1.1,12,2.0,.2,1],[4.9,-1.2,1.0,11,2.0,.1]],
 [[0,-.4,2.2,20,2.6,-.3],[1.4,-.2,1.8,18,2.6,-.1],[2.4,.4,2.6,25,3.4,.08,1],[4.0,.4,2.6,26,3.4,.16]],
 [[0,0,2.0,22,2.4,.26],[1.4,0,2.0,22,2.6,.12],[1.5,.8,1.4,17,2.8,-.18,1],[3.1,.8,1.6,18,3.0,-.08],[3.2,-.6,1.4,18,2.4,.16,1],[4.2,-.6,1.4,17.5,2.4,.1]],
 [[0,-.6,2.2,21,2.2,-.3],[1.3,-.6,2.0,20,2.2,-.12],[1.4,.4,1.6,17,2.0,.2,1],[2.9,.6,1.6,17,2.0,.1],[3.0,.4,1.3,17,2.0,-.1,1],[4.3,.4,1.3,16.5,2.0,-.04]],
 [[0,0,3.6,22,1.8,.28],[1.5,0,3.2,20,1.8,.1],[1.6,-1.5,1.0,12,1.6,-.15,1],[3.5,-1.5,.9,11,1.6,-.05]],
 [[0,0,2.2,20,2.4,-.28],[1.4,0,2.0,18,2.4,-.1],[1.5,1.0,1.6,17,2.2,.2,1],[3.0,1.4,1.6,18,2.2,.1],[3.1,-.3,1.5,19,2.2,-.1,1],[4.5,-.3,1.4,18.5,2.2,-.04]],
 [[0,1.2,2.4,24,2.4,.2],[1.3,1.3,2.2,23.5,2.4,.08],[1.4,1.6,1.8,25,2.4,-.08,1],[2.5,2.0,1.8,25,2.4,-.03],[2.6,-.4,1.4,14,2.0,.2,1],[3.6,-.4,1.3,13,2.0,.1]],
 [[0,.4,2.0,25,4.3,-.3],[1.4,.4,1.8,24,4.3,-.12],[1.5,.5,1.6,22,4.1,.1,1],[2.6,.4,1.5,21.5,4.1,.04],[2.7,.3,1.4,20,3.9,-.05,1],[3.9,.3,1.4,19.5,3.9,0]],
 [[0,-.6,1.6,26,2.4,.18],[1.1,-.6,1.5,25,2.4,.08],[1.16,1.8,.5,13,2.5,-.12,1],[2.3,1.8,.5,12.5,2.5,-.06]],
 [[0,0,1.4,14,2.0,.2],[3.2,0,1.2,13,2.0,.05]]];
const mixS=(a,b,p)=>a.map((v,i)=>v+(b[i]-v)*p);
function shot(i,u){const k=SH[i];if(u<=k[0][0])return k[0].slice(1,6);for(let n=1;n<k.length;n++)if(u<k[n][0]){if(k[n][6])return k[n-1].slice(1,6);return mixS(k[n-1].slice(1,6),k[n].slice(1,6),E.io((u-k[n-1][0])/(k[n][0]-k[n-1][0])))}return k[k.length-1].slice(1,6)}
const SKY=[[126,200,246],[222,242,255]],GLO=[[122,136,156],[198,204,212]];
const GLOOM=[[0,.85],[4.6,.85],[4.85,0],[12.7,0],[13.0,.7],[13.4,.7],[13.6,0],[18.1,0],[18.5,.75],[21.3,.8],[21.5,0],[23.9,0],[24.2,.85],[25.3,.85],[25.5,0],[28.5,0],[28.8,.85],[29.4,.85],[29.6,0],[32.5,0],[32.8,.7],[33.7,.7],[33.95,.85],[37.2,.85],[37.4,0],[40.4,0],[40.7,.8],[41.6,.8],[41.85,.2],[45.2,.3],[45.45,.85],[49.0,.85],[49.3,.35],[51.3,.3],[51.5,.85]];
function seek(t){
 let i=0;while(i<NI-1&&t>=TS[i+1]-.12)i++;const u=t-TS[i],X=TX(i);
 const [mi,scl,wear0]=AGE[i];let wear=wear0;let f={x:X,sc:scl,up:0,m:'smile',y:0},tilt=.35,fs=1.15;
 const HP=[[-1.6,0,1.5],[0,0,0],[-1.6,.3,1.3],[-1.0,0,1.6],[-1.6,0,1.8],[-2.2,0,1.8],[-2.6,0,1.8],[-2.2,0,1.6],[-1.6,0,1.6],[-2.0,0,1.7],[-2.6,0,1.7],[-1.6,0,1.6],[1.9,0,1.2],[0,0,1.6]];
 f.x+=HP[i][0];f.y=HP[i][1];f.z=HP[i][2];let onFan=i!=1,tapeOn=false;
 if(i==0){f.m='sad';f.up=.3+.1*Math.sin(t*3);f.upR=0;f.hx=.15;f.hy=Math.sin(t*2.2)*.3;tilt=-.4+Math.sin(t*3)*.1;f.ry=.3;f.tear=true;f.y+=t>1.0&&t<1.25?K(t,[[1.0,0],[1.1,.25,'out'],[1.25,0,'in']]):0}
 if(i==2){f.sit=1;f.y=.25;f.sc=.6;fs=.8;f.ry=.35;const sad=t>12.8;f.up=sad?.9+.1*Math.sin(t*10):.3+.3*Math.sin(t*5);f.m=sad?'open':t>11.0?'open':'smile';f.tear=sad;f.hx=sad?.2:0}
 if(i==3){f.ry=.35;const hold2=t>15.55;f.up=t<15.3?.95+.05*Math.sin(t*12):hold2?.6:.4;f.y+=t<15.3&&t>13.9?jump(t,8,.4):0;f.m='open';if(!hold2)wear=-1}
 if(i==4){f.ry=.6;f.m=t<18.3?'smile':t<20.85?'open':'sad';f.up=t<18.3?.3:t<20.85?.75:K(t,[[20.85,.8],[21.2,.15]]);f.hy=t>18.3&&t<19.8?K(t,[[18.3,0],[19.8,-.9]]):t>=19.8?-.9+K(t,[[19.8,0],[20.4,.9]]):0;f.tear=t>20.95;if(t<20.86)wear=0;tilt=t>20.86?-.3:.3}
 if(i==5){const h=t<23.9;f.ry=.3;f.up=h?.95+.05*Math.sin(t*12):K(t,[[23.95,1],[24.3,.1]]);f.y+=h&&t>22.0?jump(t,7.5,.5):0;f.m=h?'open':'sad';f.tear=t>24.3;f.hx=h?-.12:.35}
 if(i==6){f.ry=.5;const w=t<28.6;f.up=w&&t>26.2?.95:w?.4:K(t,[[28.6,1],[29.0,.1]]);f.y+=w&&t>26.2?jump(t,8,.35):0;f.m=w?'open':'sad';f.tear=t>29.0;f.hx=w?0:.35}
 if(i==7){const run=K(t,[[31.9,0],[32.55,1,'lin']]),back=K(t,[[32.65,0],[33.0,1,'out']]);f.x+=run*2.4-back*1.2;f.run=t>31.9&&t<32.6?1:0;f.ph=t*15;f.ry=t<31.9?.4:1.25;f.m=t<32.6?'smile':'sad';f.up=t<31.9?.5:.2;f.sq=t>32.6&&t<32.85?.3:0;f.tear=t>33.0;if(t>32.7)f.ry=.3}
 if(i==8){f.sit=1;f.y=.0;f.ry=.3;f.m='sad';f.up=.15;f.hx=.3;f.tear=t>35.6;tilt=-.2}
 if(i==9){const w=t<40.5;f.ry=.3;f.up=w&&t>38.1?.95+.05*Math.sin(t*12):w?.4:K(t,[[40.5,.9],[41.0,.1]]);f.y+=w&&t>38.1?jump(t,7.5,.5):0;f.m=w?'open':'sad';f.tear=t>41.3;f.hx=w?-.1:.35;f.hy=t>40.4&&t<41.2?K(t,[[40.4,0],[40.9,-.7]]):0}
 if(i==10){f.ry=.4;f.m=t<44.3?'open':'smile';f.hy=t>42.9&&t<44.3?K(t,[[42.9,0],[43.7,-.8]]):0;f.up=t<44.4?.35:.85;tilt=.2}
 if(i==11){f.ry=.25;f.m='sad';f.up=.35;f.upR=t>47.6?.8:.1;f.hx=.1;f.tear=t>46.3;tapeOn=t>47.55;tilt=-.25+Math.sin(t*2)*.05;if(t>48.6)wear=3}
 if(i==12){f.ry=-.35;f.m='sad';f.up=.45;f.upR=t<50.35?.9:K(t,[[50.35,.55],[51.0,.85]]);tapeOn=true;f.hy=K(t,[[49.3,-.6],[50.2,-.6],[50.5,0]])}
 if(i==13){f.m='smile';f.up=.35;f.upR=.1;tilt=-.15+Math.sin(t*2)*.05;f.hx=.1;f.ry=.15}
 // hop in / out
 if(i>=3&&i<NI-1){const a=TS[i]-.12,p=Math.min(1,(t-a)/.36);if(p<1){const x0=f.x-3.6;f.x=x0+(f.x-x0)*p;f.y+=(1-p)*(1-p)*1.2+3.0*p*(1-p);f.up=1;f.m='open';f.ry=.6;f.sit=0}else f.sq=(f.sq||0)+land(t,a+.36,.22)}
 if(i>=3&&i<NI-2){const b=TS[i+1]-.12,p=(t-(b-.2))/.2;if(p>0){f.y+=p*p*1.8;f.x+=p*p*2.6;f.sit=0;f.up=1}}
 PP.forEach((P,k)=>pose(P,null));const FAN=PP[mi];pose(FAN,onFan?f:null);
 FG.forEach(m=>m.visible=false);if(onFan&&wear>=0)hold(FAN,FG[wear],tilt+Math.sin(t*6)*.08,fs,0);
 tapeR.visible=onFan&&tapeOn;if(tapeR.visible){FAN.g.updateMatrixWorld(true);const w=FAN.aR.localToWorld(new T.Vector3(-.15,-1.0,.25));tapeR.position.copy(w);tapeR.rotation.set(0,.4,0);tapeR.scale.setScalar(f.sc);STRIP.visible=false;if(i==12&&t>50.3&&wear>=0){const F=FG[wear];F.updateMatrixWorld(true);const rip=F.localToWorld(new T.Vector3(1.0,1.0,.1));const hd=tapeR.position.clone();const L=rip.distanceTo(hd);STRIP.visible=true;STRIP.scale.set(.16,.03,L);STRIP.position.copy(hd).add(rip).multiplyScalar(.5);STRIP.lookAt(rip)}}
 // parents (island 1) / dad (island 3)
 const par=i==1&&t>4.3;
 pose(DADY,par?{x:X-1.1,z:.6,y:t>5.7&&t<8.0?jump(t,6,.45):0,up:t>5.7&&t<8.0?.9+.1*Math.sin(t*12):.2,upR:t>5.7&&t<8.0?.9+.1*Math.sin(t*12+1):.2,m:t<8.0?'open':'smile',sc:1.0,ry:.3,hy:t>8.0?K(t,[[8.0,0],[8.8,0]]):0,hx:t>8.0?-.5:0}:i==3?{x:X+.6,z:.8,up:t<15.4?.2:.6,upR:t<15.4?.6:.9,m:'smile',sc:1.0,ry:-.5,hy:-.2}:null);
 const p12=i==12;if(p12){pose(DADY,{x:X-2.3,z:.3,up:.15,upR:.55,m:'smile',sc:1.0,ry:.35});}pose(MOM,p12?{x:X-3.3,z:-.3,up:.2,upR:.2,m:'smile',sc:.95,ry:.4}:par?{x:X+1.1,z:.7,y:t>5.8&&t<8.0?jump(t,6.3,.4):0,up:t>5.8&&t<8.0?.9+.1*Math.sin(t*11):.25,upR:t>5.8&&t<8.0?.9:.25,m:'open',sc:.95,ry:-.3,hx:t>8.0?-.5:0}:null);
 if(i==3&&t<=15.55){hold(DADY,FG[0],.3,1.15,0);if(t>15.3){const p=(t-15.3)/.25;FAN.g.updateMatrixWorld(true);const a=new T.Vector3();FAN.fh.getWorldPosition(a);FG[0].position.lerp(a,p)}}
 cup1.visible=par&&t>5.6;if(cup1.visible){DADY.g.updateMatrixWorld(true);const w=DADY.aR.localToWorld(new T.Vector3(-.15,-1.0,.2));cup1.position.copy(w);cup1.position.y+=K(t,[[5.6,3],[5.8,0,'in']])+K(t,[[8.0,0],[9.0,9,'in']]);cup1.rotation.y=t*1.5}
 cup12.visible=i>=12;cup12.rotation.y=t*.8;ped12.visible=i==12||i==11||i==13;
 crib2.visible=i>=1&&i<=3;
 const tm=(n,s)=>pose(TM[n],s);for(const n in TM)tm(n,null);ballM.visible=false;const bl=(x,y,z,r=0)=>{ballM.visible=true;ballM.position.set(x,y,z);ballM.rotation.set(r,.4,r*1.3)};
 // island 0: the OT kick
 if(i==0){const x0=TX(0)+2.0,k1=.55;tm('kick',{x:x0+.6+K(t,[[0,-.9],[k1,0]]),z:-.2,run:t<k1?1:0,ph:t*15,ry:Math.PI,lean:.1,upR:t>k1?.6:0,up:t>k1?.6:0,sc:1.05});tm('hold',{x:x0+.6,z:-1.2,kneel:1,ry:Math.PI,fl:1.1,fr:1.1,sc:1.05,up:t>1.7?1:0,upR:t>1.7?1:0});
  if(t<k1)bl(x0+.6,.3,-1.2,0);else if(t<k1+1.3){const p=(t-k1)/1.3;bl(x0+.6,.4+Math.sin(p*2.5)*4.6,-1.2-p*3.6,t*14)}}
 // island 2: the drive
 if(i>=1&&i<=3){const x2=TX(2),r=K(t,[[10.4,0],[12.7,1,'lin']]);tm('den',{x:x2+4.0-r*7.6,z:-1.4+Math.sin(r*6)*.5,ry:-Math.PI/2,run:t>10.4&&t<12.7?1:0,ph:t*16,sc:1.0,up:t>12.7?1:0,upR:t>12.7?1:0,lean:.15});
  if(t<12.75){TM.den.g.updateMatrixWorld(true);const w=TM.den.aL.localToWorld(new T.Vector3(.15,-1.0,.2));bl(w.x,w.y,w.z,.2)}
  const d1=K(t,[[11.1,0],[11.45,1]]),d2=K(t,[[11.85,0],[12.2,1]]);
  tm('c1',{x:x2+.8,z:-.2-d1*.9,ry:Math.PI*.9,rx:-d1*1.3,y:d1*.3,up:d1,upR:d1,sc:1.0});tm('c2',{x:x2-1.5,z:-.3-d2*.9,ry:Math.PI*.9,rx:-d2*1.3,y:d2*.3,up:d2,upR:d2,sc:1.0})}
 // island 3: home playoff win
 if(i==3){const x3=TX(3);tm('c1',{x:x3+2.3,z:-1.6,ry:-.3,up:1,upR:1,y:jump(t,7,.4),sc:1.05})}
 // island 4: the move
 TRK.visible=i>=3&&i<=5;{const dr=K(t,[[18.3,0],[19.8,1,'in']]);TRK.position.set(TX(4)-.6+dr*10,0,-1.6);TRK.rotation.y=0}
 B.sg4.g.visible=i>=3&&i<=5;
 // island 5: 43-0
 {B.s5.g.visible=i>=4&&i<=6;const y=rise(t,23.95);B.s5.g.position.y=B.s5.y0+(y<-50?0:y);if(y<-50)B.s5.g.visible=false}
 if(i==5){const x5=TX(5);tm('c1',{x:x5+.4,z:-.4,ry:-.2,up:t<23.9?1:0,upR:t<23.9?1:.2,y:t<23.9?jump(t,7,.4):0,sc:1.05,hx:t>24?.4:0});tm('pit',{x:x5+2.6,z:.2,ry:-.6,run:t>23.9?1:0,ph:t*15,up:t>24?1:0,upR:t>24?1:0,y:t>24?jump(t,8,.4):0,sc:1.05})}
 // island 6: up 17, lose by 3
 {const on=i>=5&&i<=7,x6=TX(6);colC.visible=colP.visible=on;const hC=K(t,[[25.9,.05],[26.4,2.7,'back']]),hP=K(t,[[25.9,.05],[26.4,.8,'back'],[28.25,.8],[28.6,3.7,'out']]);const tip=K(t,[[28.6,0],[29.1,.55,'in']]);
  colC.scale.y=hC;colC.rotation.z=tip;colC.position.set(x6-.2-Math.sin(tip)*hC/2,hC/2*Math.cos(tip),-1.4);colP.scale.y=hP;colP.position.set(x6+2.0,hP/2,-1.4);
  if(i==6){const fl=K(t,[[28.6,0],[29.1,1,'in']]);tm('c1',{x:x6-.2-fl*1.0,y:hC-fl*hC,z:-1.4+fl*.8,ry:.2,rz:fl*1.4,up:t<28.6?1:.6,upR:t<28.6?1:.6,sc:.95});tm('pit',{x:x6+2.0,y:hP,z:-1.4,ry:-.3,up:t>28.6?1:0,upR:t>28.6?1:0,sc:.95})}}
 // island 7: ten wins, gate shuts
 {const on=i>=6&&i<=8,x7=TX(7);B.p7.g.visible=GATE.visible=on;tro7.forEach((c,k)=>{c.visible=on&&t>30.5+k*.07;c.position.set(x7-3.2+k*.6,fall(t,30.55+k*.07,6),-2.6);if(c.position.y>50)c.visible=false});
  const sh=K(t,[[32.5,0],[32.66,1,'in']]);GATE.userData.lk.visible=on&&t>32.66;GATE.userData.lk.position.y=.95+K(t,[[32.66,1.2],[32.8,0,'in']]);GATE.userData.pl.rotation.y=-1.35*(1-sh);GATE.userData.pr.rotation.y=1.35*(1-sh)}
 // island 8: 0-16 pedestals
 PED.forEach((m,k)=>{const on=i>=7&&i<=9;m.visible=on;const p=K(t,[[34.75+k*.045,0],[34.95+k*.045,1,'back']]);m.scale.set(1,Math.max(.01,p),1);m.position.y=.275*p})
 // island 9: first playoff win, then gone
 if(i==9){const x9=TX(9),sp=K(t,[[38.3,0],[38.5,1]]);const hitk=K(t,[[41.25,0],[41.5,1,'out']]);
  tm('c1',{x:x9+.6,z:-.6,ry:-.3,up:t<40.5?(t>38.3?1:.3):.2,upR:t<40.5?1:.2,y:t>38.5&&t<40.5?jump(t,7,.4):0,sc:1.05,rx:hitk*-1.3,hx:t>40.5?.4:0});
  if(t<38.3){TM.c1.g.updateMatrixWorld(true);const w=TM.c1.aR.localToWorld(new T.Vector3(-.15,-1.0,.2));bl(w.x,w.y,w.z,.2)}else if(t<38.9){bl(x9+.9,K(t,[[38.3,2.4],[38.5,.3,'in'],[38.7,1.0,'out'],[38.9,.3,'in']]),-.2,t*12)}
  const kw=K(t,[[40.4,0],[41.2,1,'lin']]);tm('kc',{x:x9+5.2-kw*3.6,z:-.4,ry:-Math.PI/2,run:t>40.4&&t<41.2?1:0,ph:t*14,sc:1.05,up:t>41.2?1:0,upR:t>41.2?1:0,on:t>40.3?1:0})}
 // island 10: three picks for one QB
 {const on=i>=9&&i<=11;CARD.forEach((b,k)=>{const a=42.95+k*.32,go=K(t,[[a,0],[a+.85,1,'in']]);b.g.visible=on&&go<.99;b.g.position.x=TX(10)-.3+k*1.9+go*9;b.g.position.y=b.y0+(go>0&&go<1?jump(t,9,.7):0);b.g.rotation.z=-go*.4});
  if(i==10){const yq=fall(t,44.35,9);tm('qb',{x:TX(10)+.9,y:yq>50?0:yq,z:.4,ry:-.2,up:t>44.6?1:.3,upR:t>44.6?1:.3,sc:1.05,on:t>44.1?1:0})}}
 // island 11: OT board
 {B.s11.g.visible=i>=10&&i<=12;const y=rise(t,46.05);B.s11.g.position.y=B.s11.y0+(y<-50?0:y);if(y<-50)B.s11.g.visible=false}
 if(i==11){const x0=TX(11);tm('kick',{x:x0+3.2,z:-.6,ry:-.5,up:1,upR:1,y:jump(t,7,.4),sc:1.0})}
 // particles
 const rain=K(t,GLOOM);if(i==1&&t>5.6&&t<8.1)parts('conf',X,t,.9);else if(i==3&&t>13.95&&t<15.4)parts('conf',X,t,1);else if(i==5&&t>22.0&&t<23.9)parts('conf',X,t,.8);else if(i==9&&t>38.2&&t<40.5)parts('conf',X,t,.9);else parts('rain',X,t,rain>.5?(rain-.5)*2:0);
 const g=rain,mixc=(a,b)=>a.map((v,k)=>Math.round(v+(b[k]-v)*g));document.body.style.background=`linear-gradient(rgb(${mixc(SKY[0],GLO[0])}),rgb(${mixc(SKY[1],GLO[1])}))`;hemi.intensity=1.75-.35*g;sun.intensity=2.3-1.35*g;cm.color.setScalar(1-.22*g);CL.forEach((m,k)=>{m.position.x=-8+k*4.6+Math.sin(k)*2+t*.15});
 // camera
 let s=shot(i,u);s[0]+=X;if(i>0&&i!=13){const p=(t-(TS[i]-.12))/.42;if(p<1){const q=shot(i-1,TS[i]-.12-TS[i-1]);q[0]+=TX(i-1);const e=E.out(Math.max(0,p));s=mixS(q,s,e);s[2]+=Math.sin(e*3.14)*3}}
 const hit=[1.0,12.84,15.5,19.3,20.88,23.96,28.6,32.65,35.5,41.25,46.1,48.6].reduce((a,h)=>a+(t>h&&t<h+.35?Math.exp(-(t-h)*11)*Math.sin((t-h)*60)*.16:0),0);
 const yw=s[4]+Math.sin(t*.6)*.03;C.position.set(s[0]+Math.sin(yw)*s[2],s[3]+s[1]+hit,Math.cos(yw)*s[2]);C.lookAt(s[0],s[3]+hit,0);C.setViewOffset(W,H,0,-40,W,H);C.updateMatrixWorld();
 sun.position.set(s[0]-7,17,13);sun.target.position.set(s[0],1,0);sun.target.updateMatrixWorld();R.render(S,C);
 // overlay
 const endO=K(t,[[ENDT,0],[ENDT+.12,1,'lin']]);document.getElementById('end').style.opacity=endO;
 TT.forEach((a,k)=>{const o=k==i&&t<ENDT&&k<NI-1&&!(k==0&&t>1.5)?1:0;pc('tt'+k,o);const p=Math.min(1,(t-Math.max(TS[k]-.12,-9))/.22);EL['tt'+k].style.transform=`translateX(-50%) scale(${k?.7+.3*E.back(Math.max(0,p)):1})`});
 const stp=(id,a,b)=>{const o=pop(t,a,b);pc(id,o[0]);EL[id].style.transform=`translate(-50%,-50%) rotate(-6deg) scale(${1.5-.5*Math.min(1,Math.max(0,(t-a)/.14))})`};
 stp('ot',1.65,2.95);stp('dr',12.82,13.42);stp('o16',35.5,36.35);stp('gone',41.25,41.72);
 {const o=pop(t,51.55,ENDT);pc('send',o[0]);EL.send.style.transform=`translate(-50%,-50%) scale(${o[1]})`}
 let cur=null;CAP.forEach(c=>{if(t>=c[0]-.03&&t<c[1]-.03)cur=c});const cp=EL.cap;const stOn=(t>1.5&&t<3.0)||(t>12.75&&t<13.45)||(t>35.45&&t<36.4)||(t>41.2&&t<41.78);if(cur&&t>=1.6&&t<51.5&&!stOn){cp.innerHTML=cur[2];cp.style.fontSize=cur[2].replace(/<[^>]+>/g,'').length>20?'64px':'78px';const p=Math.min(1,(t-cur[0]+.03)/.12);cp.style.visibility='visible';cp.style.transform=`translate(-50%,-50%) scale(${.88+.12*E.out(p)})`}else cp.style.visibility='hidden';
}
const seekW=t=>{if(t<13.42)return seek(t);if(t<13.62)return seek(13.42);const v=t-.2;return seek(v<16.579?v:v<20.699?16.579+(v-16.579)*4.865/4.12:v+.745)};window.OPENER={DURATION:D,seek:seekW,ready:false};document.fonts.load('80px Anton').then(()=>document.fonts.ready).then(()=>{Object.values(B).forEach(b=>b.redo());CARD.forEach(b=>b.redo());seek(0);OPENER.ready=true});
