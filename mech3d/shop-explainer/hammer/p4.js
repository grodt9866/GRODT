function wdim(t,a,b,x0,x1,y,z,s,c){if(t<a||t>b)return;dim(t,a,b,[x0,y,z],[x1,y,z]);const p=scr([(x0+x1)/2,y,z]);rtag(t,a+.1,b,s,cl(p[0],300,W-300),p[1]-90,54,c,0)}
function over(t,st){const Y=540,C=C0,DD=D0;
 rtag(t,-11,-8.14,"CAN'T REACH IT",W/2,860,92);ringMark(t,-9.9,-8.12,[XJ-1,NY,.3],70);
 if(st.k=='old'&&t>-8.1&&t<-6.5){wdim(t,-8.0,-6.52,-6.5,6.5,4.6,1.5,'HAMMER HEAD',RE);wdim(t,-7.45,-6.52,-5,5,-4.2,2.7,'GAP',YE)}
 rtag(t,-6.42,-5.1,'NO ROOM TO PRY',W/2,Y-60,88);rtag(t,-4.5,-3.02,'CHEWED-UP WOOD',W/2,Y-60,84);
 rtag(t,3.72,5.7,'17% OFF',745,1290,104,GR);
 rtag(t,4.72,5.68,'THE CLAW MOVES',W/2,Y-60,80,GR);rtag(t,5.8,6.14,'1',W/2,Y-60,120,YE);rtag(t,6.2,6.52,'2',W/2,Y-60,120,YE);rtag(t,6.58,6.92,'3',W/2,Y-60,120,YE);rtag(t,7.0,7.44,'4 POSITIONS',W/2,Y-60,88,YE);
 rtag(t,7.95,8.82,'STRAIGHT OUT',W/2,Y-60,80,GR);
 if(st.k=='turn')wdim(t,9.0,10.45,-1.9,5.1,10.2,1.5,'NARROW',GR);
 rtag(t,B+.6,B+1.65,'DROPS RIGHT IN',W/2,1340,82,GR);rtag(t,B+1.95,B+3.25,'HOOK THE NAIL',W/2,Y,82);
 if(st.k=='gap'){ringMark(t,B+3.5,B+5.8,st.heel,62);rtag(t,B+4.1,B+5.8,'IT ROCKS HERE',W/2,Y,82,YE);
  const e=V(st.p.x+Math.cos(st.th)*15,st.p.y+Math.sin(st.th)*15,0);arr(t,B+6.05,B+7.45,[e.x+5.5,e.y,0],[e.x+1.4,e.y,0],44);rtag(t,B+6.1,B+7.45,'LONG PULL HERE',690,620,64);
  const nx=GN.position.x;arr(t,B+7.75,B+10.5,[nx-.6,NY+1.6,.5],[nx-2.6,NY+1.6,.5],40,'#1fa152');rtag(t,B+7.85,B+9.0,'SHORT MOVE HERE',W/2,Y,76,GR);rtag(t,B+9.1,B+10.58,'MORE FORCE',W/2,Y,90,GR)}
 rtag(t,B+10.75,C0-.05,"NAIL'S OUT",W/2,Y,92,GR);
 if(st.k=='mag'){const q=HM.position;lab(t,C+1.5,C+2.95,'SLOT',[q.x+HX,q.y-4.6,q.z+HR],-250,230,70);lab(t,C+3.0,C+4.08,'MAGNET',[q.x+HX,q.y-3.95,q.z+HR-.4],-240,-330,70);rtag(t,C+.3,C+1.2,'OTHER END',W/2,Y,84);
  rtag(t,C+4.95,C+6.15,'IT STAYS PUT',W/2,Y,84,GR);rtag(t,C+6.5,C+7.95,'ONE HAND',W/2,Y,96,YE);rtag(t,C+8.15,C+9.5,"NOBODY'S HOLDING IT",W/2,Y,68,GR);rtag(t,C+10.0,C+11.38,'FLAT FACE',W/2,Y,90);rtag(t,C+11.44,C+12.28,'DRIVEN HOME',W/2,Y,90,GR)}
 rtag(t,DD+.05,DD+1.25,'NAILED DOWN?',W/2,Y,90);if(st.k=='pry'){rtag(t,DD+1.4,DD+2.6,'CLAW UNDER IT',W/2,Y,84);const e=V(st.p.x+Math.cos(st.th)*15,st.p.y+Math.sin(st.th)*15,0);arr(t,DD+2.65,DD+3.6,[e.x-5.5,e.y,0],[e.x-1.4,e.y,0],44);rtag(t,DD+2.7,DD+3.5,'PUSH',300,Y+170,96);rtag(t,DD+3.56,39.18,'IT LIFTS',350,Y,96,GR)}
 rtag(t,39.35,40.75,'16 OZ',W/2,Y,104,YE);rtag(t,40.85,41.42,'FORGED STEEL',W/2,Y,84);rtag(t,41.46,42.0,'RUBBER GRIP',W/2,Y,84);rtag(t,43.1,44.35,'ALL ONE TOOL',W/2,Y,88,GR);
 const a=44.35;if(t>=a){const z=1+.1*ss((t-a)/2);g.save();g.fillStyle='rgba(8,9,12,.55)';g.fillRect(0,0,W,H);g.translate(W/2,900);g.scale(z,z);g.rotate(.015*Math.sin((t-a)*2.4));g.beginPath();g.roundRect(-450,-330,900,660,44);g.fillStyle='#fff';g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=40;g.fill();g.shadowBlur=0;g.clip();g.drawImage(photo,60,80,1540,920,-430,-257,860,514);g.restore();rtag(t,a+.03,99,'NAIL PULLER HAMMER',W/2,470,72,YE);rtag(t,a+.1,99,'17% OFF',W/2,1325,104,GR);rtag(t,a+.3,99,'TAP THE LINK BELOW',W/2-30,1500+8*Math.sin(t*7),68)}
 txt('#ad  ·  AI-generated video',W/2,318,38,'#fff','center',700,.16);
 let c=null;for(const x of CAP)if(t>=x[0]-.02&&t<x[1])c=x;if(c&&t<a)txt(c[2],W/2,1500,78,'#fff','center',900,.2)}
export function seek(tau){const t=tau<7.02?tau-10:tau<26.1?tau-3.6:tau<30.5?tau+8.7:tau+12.45;const st=state(t);r.toneMappingExposure={hero:.9}[st.k]||.92;S.environmentIntensity=.5;pose(t);draw();g.clearRect(0,0,W,H);g.imageSmoothingQuality='high';g.drawImage(r.domElement,0,0,W,H);const v=g.createRadialGradient(W/2,H*.48,H*.32,W/2,H*.5,H*.74);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.4)');g.fillStyle=v;g.fillRect(0,0,W,H);over(t,st)}
