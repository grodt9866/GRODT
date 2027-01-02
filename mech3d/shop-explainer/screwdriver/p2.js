function over(t,st){const Y=500;
 rtag(t,-1,2.4,'TAKES ALL DAY',W/2,Y,92);
 if(st.k=='key'){if(t>2.5&&t<4.45){rtag(t,3.38,4.44,'HITS THE FRAME',W/2,Y,84);const a=st.th,q=[13*Math.cos(a),8,-13*Math.sin(a)];if(t>3.42)ringMark(t,3.42,4.44,q,80)}
  rtag(t,4.9,5.66,'PULL IT OUT',W/2,Y,88);rtag(t,5.94,6.6,'LINE IT UP',W/2,Y,88);rtag(t,6.72,7.45,'START AGAIN',W/2,Y,88)}
 rtag(t,8.15,9.2,'STAYS IN THE BOLT',W/2,Y-20,78,GR);
 if(st.k=='cut'){txt('INSIDE VIEW',W/2,1390,44,'#fff','center',800,.16);rtag(t,10.1,11.25,'TEETH GRAB',W/2,Y,92,GR);rtag(t,12.05,13.4,'CLICK PAST',W/2,Y,92,YE);if(t<11.1)spin(t,9.45,11.1,[0,.6,0],3.3,-1,'#1fa152');else spin(t,11.35,13.35,[0,.6,0],2.75,1,'#e3262c')}
 rtag(t,13.6,15.4,'TINY SWING',W/2,Y-20,92,GR);
 
 rtag(t,15.6,16.5,'FLIP THE LEVER',W/2,Y,84,YE);rtag(t,16.72,17.95,'NOW IT LOOSENS',W/2,Y-20,80,GR);
 rtag(t,18.25,19.15,'TOO DEEP?',W/2,Y-60,92);if(st.k=='deep'&&t<19.15)ringMark(t,18.5,19.1,[0,DB+.6,1],90);rtag(t,19.4,20.3,'STACK THE HANDLE',W/2,Y-60,76,YE);rtag(t,20.55,21.55,'REACHES IN',790,690,62,GR);
 rtag(t,22.38,23.13,'SNAPS ON',W/2,Y-70,88,GR);
 const a=23.15;if(t>=a){const z=1+.06*ss((t-a)/3);g.save();g.fillStyle='rgba(8,9,12,.62)';g.fillRect(0,0,W,H);g.translate(W/2,900);g.scale(z,z);g.rotate(.012*Math.sin((t-a)*2.2));g.beginPath();g.roundRect(-440,-410,880,820,44);g.fillStyle='#fff';g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=40;g.fill();g.shadowBlur=0;g.clip();const w=800,h=w*photo.height/photo.width;g.drawImage(photo,-w/2,-h/2,w,h);g.restore();rtag(t,a+.03,99,'24-IN-1 RATCHET SET',W/2,410,70,YE);if(t<24.55)txt('all in one case',W/2,1500,78,'#fff','center',900,.2);rtag(t,24.6,99,'TAP THE LINK BELOW',W/2-30,1480+8*Math.sin(t*7),72)}
 txt('#ad  ·  AI-generated video',W/2,318,38,'#fff','center',700,.16);
 let c=null;for(const x of CAP)if(t>=x[0]-.02&&t<x[1])c=x;if(c&&t<a)txt(c[2],W/2,1500,78,'#fff','center',900,.2)}
// curved arrow lying flat around a centre
function spin(t,a,b,c,R,dir,col){if(t<a||t>b)return;const u=out((t-a)/.5),P=[];const s0=dir<0?2.5:.9;for(let i=0;i<=24;i++){const q=s0+dir*(i/24)*1.5*u;P.push(scr([c[0]+R*Math.cos(q),c[1],c[2]-R*Math.sin(q)]))}g.globalAlpha=cl((b-t)/.1);for(const[w,k]of[[34,'#14100f'],[20,col]]){g.strokeStyle=k;g.lineWidth=w;g.lineCap='round';g.beginPath();P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()}const e=P[24],d=P[22],n=Math.atan2(e[1]-d[1],e[0]-d[0]);g.save();g.translate(...e);g.rotate(n);g.beginPath();g.moveTo(52,0);g.lineTo(-10,-42);g.lineTo(-10,42);g.closePath();g.fillStyle=col;g.lineWidth=8;g.strokeStyle='#14100f';g.stroke();g.fill();g.restore();g.globalAlpha=1}
function arc(t,a,b,c,R){if(t<a||t>b)return;g.globalAlpha=cl((b-t)/.1);for(const[w,k]of[[18,'#14100f'],[10,YE]]){g.strokeStyle=k;g.lineWidth=w;g.lineCap='round';for(const q0 of[0,PI]){g.beginPath();for(let i=0;i<=12;i++){const q=q0+(i/12-.5)*26*D,p=scr([c[0]+R*Math.cos(q),c[1],c[2]-R*Math.sin(q)]);i?g.lineTo(...p):g.moveTo(...p)}g.stroke()}}g.globalAlpha=1}
export function seek(t){const st=state(t);r.toneMappingExposure={cut:.95,bits:.95}[st.k]||.92;S.environmentIntensity=.55;pose(t);draw();g.clearRect(0,0,W,H);g.imageSmoothingQuality='high';g.drawImage(r.domElement,0,0,W,H);const v=g.createRadialGradient(W/2,H*.48,H*.32,W/2,H*.5,H*.74);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.4)');g.fillStyle=v;g.fillRect(0,0,W,H);over(t,st)}
