import {r,S,cam,THREE,W,H,D,M,house,sideCut,deck,ledger,nails,bolts,joists,hangers,beam,boards,flash,drops,dsd,arrow,cable,pipe,draw} from './scene.js';
const DUR=45.0,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lp=(a,b,u)=>a+(b-a)*u,out=x=>1-Math.pow(1-cl(x),3),inn=x=>cl(x)**2;
// key moments (from the voice)
const STRIP=6.4,RAIN=11.3,ROT=13.9,SOFF=16.5,FL=18.0,FLR=19.3,BEND=21.2,PULL=22.1,RESET1=24.4,BOLT=25.3,SAFE=28.4,JOIN=34.4,SLIP=36.5,HANG=37.5,BACK=40.2;
const fix=t=>t>=SOFF+.5; // ledger moved onto the wall (siding off)
const lx=t=>fix(t)?.056:.15;
const ROTC=new THREE.Color('#3b2a1e'),PINE=new THREE.Color('#ffffff');
const rot=t=>t<RAIN+.6?0:t<SOFF?ss((t-RAIN-.6)/3.6):t<SOFF+.6?1-ss((t-SOFF)/.6):0;
const sag=t=>t<2.6?.45+.3*ss((t-.25)/.3)+.25*ss((t-1.15)/.3):t<STRIP?1:t<STRIP+.4?1-ss((t-STRIP)/.4):t>44.2?.3*ss((t-44.2)/.8):0; // hook sag
const awayX=t=>{ // deck parts fly off / come back
 if(t<STRIP)return 0;if(t<JOIN)return 12*inn((t-STRIP-.25)/1.0);return 12*(1-out((t-JOIN)/1.1))};
function state(t){
 // ---- ledger position
 let L=[lx(t),.1,0],lr=0;
 if(t>=SOFF&&t<FL+.5){const off=out((t-SOFF)/.5)*(1-ss((t-FL)/.5));L[0]+=1.3*off;L[1]+=.15*off}
 if(t>=PULL&&t<RESET1){const u=ss((t-PULL)/1.6);L[1]-=.13*u;L[0]+=.05*u;lr=-3*D*u}
 if(t>=RESET1&&t<RESET1+.3){const u=1-ss((t-RESET1)/.3);L[1]-=.13*u;L[0]+=.05*u;lr=-3*D*u}
 // hook: whole deck pivots about the beam; ledger end drops and pulls off the wall
 const sg=sag(t);
 deck.position.set(0,0,0);deck.rotation.z=0;
 const pv=[6.4,.27],a=8.5*D*sg;deck.position.set(pv[0]-pv[0]*Math.cos(a)+pv[1]*Math.sin(a)+.3*sg,pv[1]-pv[0]*Math.sin(a)-pv[1]*Math.cos(a),0);deck.rotation.z=a;
 ledger.position.set(...L);ledger.rotation.z=lr;
 nails.forEach((n,i)=>{n.visible=t<RESET1;n.rotation.z=(t<STRIP?-7*D*sg:0)+(t>=PULL&&t<RESET1?-12*D*ss((t-PULL-.2)/1.4):0)*(i%2?1:.8)});
 bolts.forEach((b,i)=>{const s=BOLT+i*.12;b.visible=t>=BOLT;b.children[0].position.x=-.18+.7*(1-out((t-s)/.5));b.children[1].position.x=.006+.7*(1-out((t-s)/.5));b.children[2].position.x=.035+.7*(1-out((t-s-.15)/.5));b.userData.back.visible=t>s+.7;b.userData.back.position.x=-.0+.0;b.userData.back.scale.setScalar(t>s+.7?out((t-s-.7)/.2):0)});
 // joists, beam, boards
 const ax=awayX(t),jx=lx(t)+.125;
 joists.forEach((j,i)=>{j.position.set(jx+ax*(1+i*.08),.27,0);j.rotation.z=0;if(i==4&&t>=SLIP&&t<HANG+.7){const u=t<HANG?out((t-SLIP)/.35):1-ss((t-HANG)/.7);j.rotation.z=-(1.9*D)*u}j.visible=ax<11.5;j.children.slice(1).forEach(n=>n.visible=t<HANG)});
 hangers.forEach((h,i)=>{const s=HANG+i*.08,u=out((t-s)/.45);h.visible=t>=s;h.position.set(jx,.27-1.2*(1-u),0);h.scale.setScalar(1)});
 beam.position.set(ax,0,0);beam.visible=ax<11.5;
 boards.forEach((b,i)=>{const hm=b.userData.home;let dy=0,rz=0;if(t>=STRIP-.4&&t<JOIN){const u=inn((t-STRIP+.4-i*.03)/.8);dy=9*u;rz=u*(i%2?.4:-.3)}if(t>=JOIN&&t<BACK+.2+i*.07+.5){dy=t<BACK?9:9*(1-out((t-BACK-.2-i*.07)/.5))}b.position.set(hm.x,hm.y+dy,hm.z);b.rotation.z=rz;b.visible=dy<8.5});
 // siding comes off
 const so=t<SOFF?0:out((t-SOFF)/.7);sideCut.position.set(1.4*so,-.3*so,0);sideCut.visible=so<.99;
 // flashing slides down into place
 const fu=t<FL?0:out((t-FL)/.7);flash.visible=t>=FL;flash.position.set(.052,.87+1.6*(1-fu),0);
 // rot
 const ro=rot(t);M.rim.color.copy(PINE).lerp(ROTC,ro);M.sheath.color.copy(PINE).lerp(ROTC,ro*.85);M.rim.roughness=.75+.2*ro;M.cutR.color.set('#f07a1f').lerp(ROTC,ro);M.cutS.color.set('#f07a1f').lerp(ROTC,ro*.85);
 // safety glow
 const sg2=t>=SAFE+1.6&&t<SAFE+5.4?.5+.5*Math.sin((t-SAFE)*6):0;cable.material.emissive.set('#ffd030');cable.material.emissiveIntensity=sg2*.8;pipe.material.emissive.set('#ff7a30');pipe.material.emissiveIntensity=sg2*.5;
 // rain
 const m=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),ps=new THREE.Vector3();let n=0;
 const rainA=t>=RAIN&&t<SOFF,rainB=t>=FLR&&t<BEND+.3;
 dsd.forEach((d,i)=>{let vis=false;if(rainA||rainB){const T=1.3,ph=((t*.9/T+d.p)%1);const k=(t-(rainA?RAIN:FLR));if(k>d.p*1.2){vis=true;if(rainA){ // fall down the siding, hit the ledger top, go behind it
    if(ph<.55){ps.set(.2+.02*Math.sin(i),3.2-2.33*(ph/.55),d.z)}else if(i%3==0){ps.set(2.0,0,0);vis=false}else{const u=(ph-.55)/.45;ps.set(.145,.87-.75*u,i%4==1?3.03:d.z)}}
   else{ // fall down the wrap, onto the flashing, run out and drip off clear of the ledger
    if(ph<.45)ps.set(.08,3.0-2.12*(ph/.45),d.z);else if(ph<.65)ps.set(.08+.13*((ph-.45)/.2),.89,d.z);else{const u=(ph-.65)/.35;ps.set(.215+.15*u,.86-2.5*u*u,d.z)}}}}
  if(!vis)ps.set(0,-50,0);sc.set(d.s,d.s*1.4,d.s);m.compose(ps,q,sc);drops.setMatrixAt(n++,m)});drops.instanceMatrix.needsUpdate=true;
 arrows.forEach((a,i)=>{const on=t>=BEND&&t<RESET1;a.visible=on;a.position.set(lx(t)+.06,ledger.position.y+.77+.15+.08*Math.abs(Math.sin(t*5+i))+(t>=PULL?-.13*ss((t-PULL)/1.6):0),-1.8+i*1.8)});
 pose(t)}
const arrows=[0,1,2].map(()=>arrow());
// cameras [t0,t1,{p,l,f},{p,l,f},ease]
const f=(p,l,v=36)=>({p,l,f:v});
const C=[
 [0,2.9,f([1.5,.75,5.0],[.25,.25,2.6]),f([4.0,1.8,9.0],[.8,.25,2.3]),'s'],
 [2.9,4.9,f([4.8,2.9,9.5],[.6,.4,1.2]),f([3.8,2.3,8.0],[.4,.45,1.5]),''],
 [4.9,STRIP-.2,f([2.4,1.0,5.8],[.3,.35,2.3]),f([2.0,.8,5.0],[.3,.35,2.4]),''],
 [STRIP-.2,STRIP+.9,f([7.5,4.2,13],[2.2,.6,0]),f([7.0,4.0,12],[2.0,.6,0]),''],
 [STRIP+.9,RAIN,f([2.8,2.2,7.8],[.1,.6,2.0]),f([1.9,1.6,6.4],[.05,.55,2.3]),'q'],
 [RAIN,ROT,f([2.4,3.4,7.4],[0,1.6,2.0]),f([1.7,1.6,5.9],[0,.8,2.4]),''],
 [ROT,SOFF,f([.9,1.0,4.9],[-.05,.45,2.6]),f([.7,.8,4.3],[-.05,.45,2.7]),''],
 [SOFF,FL+.3,f([3.4,2.0,7.6],[.4,.6,1.6]),f([3.0,1.9,7.0],[.3,.7,1.8]),''],
 [FL+.3,BEND-.15,f([1.2,1.6,5.0],[.05,.8,2.6]),f([.95,1.25,4.4],[.05,.75,2.7]),'q'],
 [BEND-.15,22.8,f([3.3,2.2,7.4],[.3,.4,.8]),f([2.8,1.7,6.6],[.25,.35,1.0]),''],
 [22.8,RESET1,f([1.5,-.3,3.8],[.2,.35,2.0]),f([1.3,-.2,3.4],[.18,.3,2.0]),''],
 [RESET1,26.4,f([3.0,2.2,4.6],[.15,.45,1.2]),f([2.4,1.7,3.9],[.12,.45,1.3]),'q'],
 [26.4,SAFE,f([.95,.0,4.6],[.1,.45,1.0]),f([.8,.1,4.0],[.08,.45,1.0]),''],
 [SAFE,31.2,f([-2.7,.52,1.96],[-.1,.42,1.96],60),f([-2.1,.5,1.96],[-.1,.42,1.96],60),''],
 [31.2,JOIN,f([-1.1,.3,1.35],[-.25,.6,2.3],60),f([-.95,.32,1.55],[-.25,.6,2.4],60),''],
 [JOIN,SLIP,f([5.2,3.0,8.4],[1.4,.4,.8]),f([4.4,2.6,7.4],[1.1,.4,.9]),''],
 [SLIP,38.3,f([2.1,1.2,5.2],[.35,.5,2.5]),f([1.8,1.0,4.7],[.3,.5,2.55]),'q'],
 [38.3,BACK,f([1.2,.15,3.8],[.3,.5,2.6]),f([1.05,.2,3.5],[.3,.5,2.6]),''],
 [BACK,42.6,f([3.2,2.1,6.6],[.8,.3,.5]),f([6.5,4.6,9.5],[2.4,.2,0]),'s'],
 [42.6,44.0,f([8.5,6.5,7],[2.6,-.3,.2]),f([8.0,6.0,8.5],[2.4,-.2,.4]),''],
 [44.0,DUR+.1,f([2.2,1.0,6.0],[.3,.25,2.5]),f([1.5,.75,5.0],[.25,.25,2.6]),'s']];
function pose(t){const k=C.find(c=>t>=c[0]&&t<c[1])||C[C.length-1],u0=(t-k[0])/(k[1]-k[0]),e=k[4],u=e=='q'?out(u0*1.4):e=='l'?u0:e=='s'?ss(u0*1.15):lp(u0,ss(u0),.5),mm=(a,b)=>a.map((v,i)=>lp(v,b[i],u));const p=mm(k[2].p,k[3].p),l=mm(k[2].l,k[3].l);
 let sh=0;for(const[h,a]of[[0,.06],[.25,.09],[1.15,.1],[PULL+1.2,.03]])if(t>=h&&t<h+.6)sh+=a*Math.exp(-(t-h)*6);p[0]+=Math.sin(t*113)*sh;p[1]+=Math.cos(t*97)*sh;cam.position.set(...p);cam.lookAt(...l);cam.fov=lp(k[2].f,k[3].f,u);cam.updateProjectionMatrix()}
// ---- overlay
const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');document.body.appendChild(cv);
const OR='#ff8a2a';function tx(s,x,y,z,c,al='left',it=0,wt=800){g.font=`${it?'italic ':''}${wt} ${z}px Inter,'Liberation Sans',sans-serif`;g.textAlign=al;g.textBaseline='alphabetic';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=14;g.shadowOffsetY=3;g.lineJoin='round';g.lineWidth=z*.09;g.strokeStyle='rgba(8,10,14,.55)';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y);g.shadowBlur=0;g.shadowOffsetY=0}
const bk=(x,y,w,h)=>{const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'rgba(8,12,18,.66)');q.addColorStop(.55,'rgba(8,12,18,.42)');q.addColorStop(1,'rgba(8,12,18,0)');g.save();g.translate(x,y);g.scale(w,h);g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()};
function stat(t,a,b,k,v,x=90,y=330,vz=110){if(t<a||t>b)return;const u=out((t-a)/.22),o=cl((b-t)/.12);g.globalAlpha=Math.min(u,o);const X=x-40*(1-u);bk(x+330,y+50,640,220);tx('///',X,y,46,OR,'left',1);tx(k,X+74,y,48,'#fff','left',1);tx(v,X,y+118,vz,'#fff','left',1);g.globalAlpha=1}
function chip(t,a,b,s,y,col=OR){if(t<a||t>b)return;g.globalAlpha=Math.min(out((t-a)/.25),cl((b-t)/.12));g.font=`italic 800 46px Inter,'Liberation Sans',sans-serif`;const w=g.measureText(s).width+90;g.fillStyle='rgba(14,17,22,.86)';g.strokeStyle=col;g.lineWidth=5;g.beginPath();g.roundRect(W/2-w/2,y-60,w,84,42);g.fill();g.stroke();g.fillStyle=col;g.beginPath();g.arc(W/2-w/2+40,y-18,12,0,7);g.fill();tx(s,W/2+18,y,46,'#fff','center',1);g.globalAlpha=1}
function tag(t,a,b,s,p,dx,dy){if(t<a||t>b)return;const q=new THREE.Vector3(...p).project(cam),x=(q.x+1)*W/2,y=(1-q.y)*H/2,u=out((t-a)/.28);g.globalAlpha=cl((b-t)/.12);g.strokeStyle='#fff';g.lineWidth=5;g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=8;g.beginPath();g.arc(x,y,12,0,7);g.stroke();g.beginPath();g.moveTo(x+dx*.06,y+dy*.06);g.lineTo(x+dx*u,y+dy*u);g.stroke();g.shadowBlur=0;if(u>.7){g.font=`italic 800 72px Inter,'Liberation Sans',sans-serif`;const tw=g.measureText(s).width;let X=x+dx;const al=dx<0?'right':'left';if(al=='left'&&X+tw>W-40)X=W-40-tw;if(al=='right'&&X-tw<40)X=40+tw;tx(s,X,y+dy+(dy<0?-20:76),72,'#fff',al,1)}g.globalAlpha=1}
let CAP=[];export function setCaps(c){CAP=c}
function over(t){
 if(t<2.85||t>44.35){tx('THIS DECK HANGS',W/2,330,98,'#fff','center',1,900);tx('ON NAILS',W/2,470,150,OR,'center',1,900)}
 {const q=ledger.localToWorld(new THREE.Vector3(.125,.45,2.5));tag(t,5.0,6.1,'LEDGER',[q.x,q.y,q.z],60,-640)}
 tag(t,8.0,11.2,'NAILED OVER SIDING',[.22,.7,3.0],40,-420);
 tag(t,14.0,16.2,'HIDDEN ROT',[-.06,.5,3.0],-30,-420);
 tag(t,18.6,20.9,'FLASHING',[.12,.88,3.0],40,-430);
 stat(t,19.6,20.9,'TUCKED','UNDER THE WRAP',90,330,84);
 tag(t,21.4,23.8,'NAILS BEND',[.25,.3,2.3],40,-250);
 stat(t,25.5,28.3,'½-INCH BOLTS','STAGGERED',90,330,110);
 stat(t,29.9,33.9,'BEFORE YOU DRILL','WIRES + PIPES?',90,330,96);
 tag(t,28.7,29.8,'RIM JOIST',[-.13,.6,1.96],60,-330);tag(t,29.9,31.1,'ELECTRIC CABLE',[-.36,.16,1.96],60,-260);tag(t,31.4,33.0,'WATER PIPE',[-.6,.75,2.1],40,330);
 chip(t,32.6,34.3,'EYE PROTECTION',1180);chip(t,32.9,34.3,'PERMITS + LOCAL CODE',1290);
 tag(t,36.3,37.4,'ANGLED NAILS SLIP',[.25,.5,2.6],40,-430);
 tag(t,38.4,40.1,'JOIST HANGER',[.35,.4,2.67],40,-430);
 stat(t,40.6,44.25,'WHAT HOLDS IT','BOLTS · FLASH · HANGERS',70,330,70);
 let c=null;for(const x of CAP)if(t>=x[0]-.02&&t<x[1])c=x;if(c)tx(c[2],W/2,1452,86,'#fff','center',0,800)}
export function seek(t){t=((t%DUR)+DUR)%DUR;state(t);draw();g.globalAlpha=1;g.imageSmoothingQuality="high";g.drawImage(r.domElement,0,0,W,H);const v=g.createRadialGradient(W/2,H*.48,H*.3,W/2,H*.5,H*.72);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=v;g.fillRect(0,0,W,H);over(t)}
window.isBlur=t=>false;window.OPENER={DURATION:DUR,seek,setCaps,jpg:()=>cv.toDataURL('image/jpeg',.93),ready:true};
