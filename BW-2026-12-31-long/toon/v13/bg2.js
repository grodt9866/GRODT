// v12 sets (Audrey r11: cap every set at 3-4 uses). Visible band on the 1400x1920 board is about y 960-1420 above the floor.
const fl=(c,lines='#000',op=.2)=>{let m=rc(-10,1420,1420,510,c,0);for(let i=-9;i<10;i++)m+=`<path d="M${700+i*110} 1420 L${700+i*320} 1920" stroke="${lines}" stroke-opacity="${op}" stroke-width="5"/>`;return m};
const spot=(x,y,rx,ry,c='#fff',a=.7)=>{const[g,f]=rg([[0,c,a],[1,c,0]]);return g+`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`};
const sign=(x,y,w,h,bgc,txtc,s,fs=54)=>rc(x,y,w,h,bgc,10,7)+`<text x="${x+w/2}" y="${y+h/2+fs*.36}" text-anchor="middle" font-family="Toon, sans-serif" font-weight="800" font-size="${fs}" fill="${txtc}">${s}</text>`;
Object.assign(BG,{
 // high-school gym / weight room: bleachers, banner, racks, dumbbells
 gym(o={}){const c=o.c||'#2e7d32';let b=rc(0,0,BW,BH,'#e7dcc6',0,0);for(let y=0;y<1000;y+=60)b+=`<path d="M0 ${y} H1400" stroke="#000" stroke-opacity=".06" stroke-width="4"/>`;
  b+=rc(-10,930,1420,60,c,0)+sign(470,1040,460,90,c,'#fff',o.banner||'HOME GYM',44);
  for(let i=0;i<6;i++)b+=rc(-10,1010+i*62,1420,62,i%2?'#b98a55':'#c99a63',0,4);
  for(const x of[140,1260]){b+=rc(x-70,1060,140,360,'#3b4048',6,6)+rc(x-90,1110,180,16,'#9aa3ab',4,4);for(const s of[-1,1])b+=rc(x+s*100-14,1082,28,72,'#22262c',6,4)}
  for(let i=0;i<5;i++){const x=400+i*150;b+=rc(x-50,1346,100,22,'#9aa3ab',6,4)+rc(x-62,1330,24,54,'#22262c',6,4)+rc(x+38,1330,24,54,'#22262c',6,4)}
  b+=spot(700,980,620,260,'#fffbe0',.55);return{base:b,mid:fl('#c98f4e')+`<path d="M0 1600 H1400" stroke="#fff" stroke-width="10" opacity=".7"/><circle cx="700" cy="1700" r="150" fill="none" stroke="${c}" stroke-width="12"/>`}},
 // LSU-style campus: live oaks, brick hall, clock tower, purple-and-gold flags
 campus(){let b=sky('#4aa5e6','#a5d8f5','#fff1cf')+cloud(200,520,1.1)+cloud(1050,430,1.3);
  b+=rc(300,820,800,600,'#c9a27c',6,7)+q('M280 830 L700 640 L1120 830Z','#8b3a2b');for(let i=0;i<5;i++)for(let j=0;j<3;j++)b+=rc(360+i*150,890+j*160,80,110,'#eaf4fb',6,5);
  b+=rc(640,520,120,320,'#d7b48e',4,7)+ci(700,600,42,'#fff')+`<path d="M700 600 V574 M700 600 L718 610" stroke="${O}" stroke-width="6"/>`+q('M620 520 L700 430 L780 520Z','#5a6b3a');
  const oak=(x,s)=>`<g transform="translate(${x},1420) scale(${s})">${rc(-26,-260,52,262,'#6b4a2e',10)}${q('M-260 -250 q-40 -120 80 -150 q40 -120 180 -80 q120 -60 200 40 q120 10 80 140 q-40 80 -200 60 q-120 40 -200 0 q-120 40 -140 -10z','#4f8a3c')}<path d="M-180 -270 q20 60 -10 120 M160 -260 q-10 60 20 110" stroke="#9aa07f" stroke-width="10" fill="none" opacity=".8"/></g>`;
  b+=oak(120,1.05)+oak(1290,1.15);for(const x of[470,930])b+=`<path d="M${x} 1420 V1080" stroke="${O}" stroke-width="8"/>`+q(`M${x} 1084 h110 l-24 34 l24 34 h-110z`,x<700?'#461d7c':'#fdd023',5);
  return{base:b,mid:rc(-10,1420,1420,130,'#7fb85f',0)+rc(-10,1540,1420,400,'#d8d0bf',0)+[...Array(8)].map((_,i)=>`<path d="M${i*190} 1540 l-40 380" stroke="${O}" stroke-width="4" opacity=".35"/>`).join('')}},
 // press room: team backdrop wall, podium and mics
 press(o={}){const c=o.c||['#4f2683','#ffc62f'];let b=rc(0,0,BW,BH,'#2b2f38',0,0)+rc(-10,880,1420,560,c[0],0,6);
  for(let y=900;y<1420;y+=120)for(let x=(y/120%2)*110-60;x<1400;x+=220)b+=`<g transform="translate(${x},${y})">${ci(0,0,34,c[1],5)}<text x="0" y="12" text-anchor="middle" font-family="Toon, sans-serif" font-weight="800" font-size="30" fill="${c[0]}">${o.mark||'MN'}</text></g>`;
  b+=spot(700,1000,700,300,'#fff',.35)+rc(-10,840,1420,48,'#1b1e24',0);for(const x of[240,700,1160])b+=rc(x-30,790,60,56,'#555c66',6,5)+spot(x,900,120,70,'#fff7d0',.45);
  return{base:b,mid:fl('#3c424c','#000',.3),fg:q('M1080 1920 L1110 1560 H1330 L1360 1920Z','#1e2128',7)+rc(1090,1520,260,56,c[0],8,7)+`<path d="M1180 1520 l-30 -110 M1240 1520 l10 -120 M1300 1520 l40 -100" stroke="${O}" stroke-width="7"/>`+ci(1150,1404,16,'#222')+ci(1250,1394,16,'#222')+ci(1340,1414,16,'#222')}},
 // TV analyst studio: desk, big screens, studio lights
 studio(o={}){let b=rc(0,0,BW,BH,'#0f1a33',0,0);for(let x=0;x<1400;x+=90)b+=`<path d="M${x} 0 V1420" stroke="#2a3f73" stroke-width="3" opacity=".5"/>`;
  b+=spot(700,1000,760,380,'#3a7bd5',.45);const scr=(x,y,w,h,s,col)=>rc(x,y,w,h,'#0a0f1c',10,8)+rc(x+14,y+14,w-28,h-28,col,4,0)+`<text x="${x+w/2}" y="${y+h/2+18}" text-anchor="middle" font-family="Toon, sans-serif" font-weight="800" font-size="50" fill="#fff">${s}</text>`;
  b+=scr(110,1030,380,180,o.l||'NFL TALK','#c8102e')+scr(510,1010,380,200,o.m||'LIVE','#1f4fa8')+scr(910,1030,380,180,o.r||'BREAKING','#c8102e');
  b+=rc(-10,1230,1420,40,'#22345e',0)+`<path d="M0 1250 H1400" stroke="#ffd12e" stroke-width="6"/>`;for(const x of[160,1240])b+=`<path d="M${x} 0 V120" stroke="${O}" stroke-width="7"/>`+q(`M${x-60} 120 h120 l-20 60 h-80z`,'#3a424b',6);
  return{base:b,mid:fl('#1a2440','#4a6bb3',.35),fg:q('M990 1920 L1020 1540 Q1200 1500 1420 1540 V1920Z','#e8eef7',8)+rc(1000,1520,440,40,'#1f4fa8',10,7)+`<path d="M1020 1600 H1400" stroke="#ffd12e" stroke-width="10"/>`}},
 // community hall: banner, long table with meal boxes, string lights
 hall(o={}){let b=rc(0,0,BW,BH,'#f1e3c8',0,0);for(let x=0;x<1400;x+=140)b+=rc(x,0,70,1420,'#f6ead4',0,0);b+=rc(-10,1240,1420,180,'#b27a4a',0,5);
  b+=sign(330,860,740,120,'#b5533c','#fff',o.banner||'HAPPY THANKSGIVING',56);let L='';for(let x=40;x<1400;x+=90){const y=820+Math.sin(x/140)*24;L+=ci(x,y,13,['#ffd12e','#ff7a3d','#8fd14f','#58b7ff'][x/90%4|0],4)}b+=`<path d="M0 810 Q350 860 700 810 T1400 810" stroke="${O}" stroke-width="4" fill="none"/>`+L;
  for(const x of[100,1300])b+=rc(x-60,1050,120,170,'#fff',6,5)+rc(x-46,1064,92,142,'#e0f1fb',2,3);
  b+=rc(160,1290,1080,34,'#8a5630',6,6)+rc(200,1324,20,96,'#5b3b22',2)+rc(1180,1324,20,96,'#5b3b22',2);for(let i=0;i<8;i++){const x=220+i*130;b+=rc(x-44,1224,88,66,i%2?'#e8c48e':'#d9a86a',6,5)+`<path d="M${x-44} 1250 H${x+44}" stroke="#b5533c" stroke-width="6"/>`}
  return{base:b,mid:fl('#c8a57a','#000',.15)}},
 // inside the team bus at night: seats, windows with passing lights
 bus(o={}){let b=rc(0,0,BW,BH,'#1c2230',0,0);b+=rc(-10,930,1420,300,'#0b1224',0,6);const r=rnd(31);for(let i=0;i<5;i++){const x=20+i*280;b+=rc(x,950,250,250,'#0e1a38',18,6);for(let k=0;k<4;k++)b+=ci(x+30+r()*190,980+r()*180,6+r()*10,['#ffd27a','#ff9b5a','#9fd1ff'][k%3],0,'opacity=".8"')}
  b+=rc(-10,1220,1420,40,'#39435a',0,5)+rc(-10,880,1420,50,'#2a3142',0,5);for(let x=80;x<1400;x+=260)b+=rc(x,895,120,18,'#fff3c4',6,3);
  for(let i=0;i<6;i++){const x=40+i*250;b+=q(`M${x} 1430 V1270 Q${x} 1230 ${x+40} 1230 H${x+160} Q${x+200} 1230 ${x+200} 1270 V1430Z`,o.c||'#4f2683',6)+rc(x+20,1250,160,14,'#fff',6,0,'opacity=".25"')}
  return{base:b,mid:rc(-10,1420,1420,510,'#2a2f3a',0)+`<path d="M700 1420 L560 1920 M700 1420 L840 1920" stroke="#ffd12e" stroke-width="6" opacity=".5"/>`}},
 // draft stage: big board of picks, lights, curtain
 draft(o={}){let b=rc(0,0,BW,BH,'#0c1020',0,0)+spot(700,1000,760,420,'#5e7fd8',.4);for(let x=0;x<1400;x+=70)b+=`<path d="M${x} 0 Q${x+35} 500 ${x} 1420" stroke="#1d2744" stroke-width="30" fill="none"/>`;
  b+=rc(170,1262,1060,158,'#0a0f1c',14,8);const picks=o.picks||['17','21','22'];picks.forEach((p,i)=>{const y=1272+i*46;b+=rc(200,y,1000,40,i==picks.length-1?'#4f2683':'#1f2a48',8,4)+`<text x="230" y="${y+31}" font-family="Toon, sans-serif" font-weight="800" font-size="30" fill="#ffd12e">PICK ${p}</text>`+rc(420,y+10,760,20,'#ffffff',6,0,'opacity=".18"')});
  b+=rc(-10,1410,1420,10,'#222a40',0,0)+`<path d="M0 1412 H1400" stroke="#ffd12e" stroke-width="6"/>`;
  return{base:b,mid:fl('#1b2238','#5e7fd8',.3)}},
 // Louisiana riverside: levee, the wide river, a barge, cypress and a porch house
 bayou(){let b=sky('#5fb0e8','#b5e0f7','#ffe6b8')+cloud(250,560,1.2)+cloud(1050,480,1)+ci(1130,720,70,'#fff3c0',0);
  b+=rc(-10,1040,1420,160,'#3d7fa8',0)+`<path d="M60 1090 q40 -10 80 0 M400 1130 q40 -10 80 0 M900 1100 q40 -10 80 0 M1200 1150 q40 -10 80 0" stroke="#cfeaf7" stroke-width="6" fill="none"/>`+rc(880,1040,360,46,'#8a4b2a',6,6)+rc(1120,990,90,52,'#d8d0bf',4,5);
  b+=q('M-20 1200 Q400 1150 700 1190 T1420 1180 V1420 H-20Z','#6fae4f');const cyp=(x,s)=>`<g transform="translate(${x},1300) scale(${s})">${q('M-24 0 L-10 -220 H10 L24 0Z','#6b4a2e')}${q('M-120 -200 q20 -120 120 -150 q110 30 120 150 q-120 40 -240 0z','#4b7a3a')}<path d="M-90 -190 v60 M-40 -180 v70 M30 -185 v60 M80 -195 v55" stroke="#8ba178" stroke-width="6"/></g>`;
  b+=cyp(110,1)+cyp(1300,1.15)+`<g transform="translate(560,1420)">${rc(-160,-200,320,200,'#f2e3c2',6,6)}${q('M-190 -190 L0 -300 L190 -190Z','#6b7f8f')}${rc(-190,-70,380,20,'#fff',4,5)}${rc(-40,-130,80,130,'#7a4d2c',4,5)}${rc(-130,-160,70,60,'#cde8f5',4,5)}${rc(60,-160,70,60,'#cde8f5',4,5)}</g>`;
  return{base:b,mid:rc(-10,1420,1420,90,'#5da24a',0)+rc(-10,1500,1420,430,'#b99b6b',0)+`<path d="M0 1560 Q700 1520 1400 1580" stroke="#000" stroke-opacity=".15" stroke-width="8" fill="none"/>`}},
});
// trophy hall: fill the glass case (r11 polish)
{const T0r=BG.trophy;BG.trophy=()=>{const o=T0r();const cup=(x,y,s,c='#f2c230')=>`<g transform="translate(${x},${y}) scale(${s})">${rc(-40,-24,80,24,'#5b3b22',4,5)}${rc(-12,-70,24,48,c,4,5)}${q('M-58 -160 H58 Q58 -70 0 -66 Q-58 -70 -58 -160Z',c,6)}${q('M-58 -150 q-44 10 -30 50 q10 20 34 20 M58 -150 q44 10 30 50 q-10 20 -34 20','none',6)}</g>`;
 const ball=(x,y)=>`<g transform="translate(${x},${y})"><ellipse cx="0" cy="-46" rx="70" ry="42" fill="#8a4b2a" stroke="${O}" stroke-width="6"/><path d="M-26 -46 H26 M-14 -56 v20 M0 -56 v20 M14 -56 v20" stroke="#fff" stroke-width="5"/></g>`;
 o.base+=cup(300,1310,.95)+cup(470,1310,.8,'#e7e7ef')+ball(960,1310)+cup(1100,1310,1.0,'#d08a3a');return o}}
// v13 sets (Audrey r12: purple-wall stadium overused; two stadium scenes in a row)
Object.assign(BG,{
 // training room: treatment tables, ice tubs, tape shelf
 training(){let b=rc(0,0,BW,BH,'#dfe8ee',0,0);for(let y=0;y<1420;y+=80)b+=`<path d="M0 ${y} H1400" stroke="#000" stroke-opacity=".05" stroke-width="4"/>`;b+=rc(-10,980,1420,40,'#4f2683',0);
  b+=sign(480,1040,440,80,'#ffffff','#4f2683','TRAINING ROOM',40);for(const x of[120,1100]){b+=rc(x,1230,220,40,'#5a6b7c',10,6)+rc(x+20,1270,16,150,'#3b4048',2,4)+rc(x+184,1270,16,150,'#3b4048',2,4)+rc(x+10,1210,200,24,'#ffffff',10,5)}
  b+=rc(1040,1040,300,150,'#f7f7f7',6,6);for(let i=0;i<4;i++)b+=ci(1080+i*68,1115,24,'#f2e6c9',5)+ci(1080+i*68,1115,9,'#bbb',3);
  for(const x of[420,980]){b+=q(`M${x-90} 1420 V1320 Q${x-90} 1296 ${x-66} 1296 H${x+66} Q${x+90} 1296 ${x+90} 1320 V1420Z`,'#b8c4cc',6)+rc(x-84,1300,168,26,'#7fd0f0',8,3)}
  b+=spot(700,980,620,300,'#fff',.5);return{base:b,mid:fl('#9fb0bb','#000',.12)}},
 // airport gate: big window, plane, gate sign, seats
 airport(){let b=rc(0,0,BW,BH,'#cfd6dc',0,0)+rc(-10,900,1420,440,'#9fd4f5',0,6)+cloud(300,1010,.9)+cloud(1000,980,1.1);
  b+=`<g transform="translate(760,1190)">${q('M-420 0 Q-380 -46 -200 -50 H300 Q380 -50 420 0 Q380 40 300 40 H-300 Q-400 40 -420 0Z','#ffffff',7)}${q('M-60 -40 L80 -200 H140 L60 -40Z','#e8eef2',6)}${q('M260 -48 L330 -160 H370 L340 -48Z','#4f2683',6)}${[...Array(9)].map((_,i)=>ci(-240+i*56,-10,12,'#7fc4ff',4)).join('')}</g>`;
  for(let x=0;x<1400;x+=200)b+=`<path d="M${x} 900 V1340" stroke="${O}" stroke-width="10"/>`;b+=rc(-10,1330,1420,90,'#7d8a96',0,6)+sign(80,930,300,80,'#111','#ffd12e','GATE 12',44);
  for(let i=0;i<5;i++){const x=200+i*230;b+=rc(x,1350,180,50,'#2b3a4a',10,5)+rc(x,1296,180,60,'#3b4f63',10,5)}
  return{base:b,mid:fl('#8d99a4','#000',.15)}},
 // indoor practice facility: turf, netting, dome roof lights
 practice(o={}){let b=rc(0,0,BW,BH,'#2a3340',0,0);for(let i=0;i<9;i++)b+=`<path d="M${-100+i*200} 1420 Q700 300 ${1500-i*200} 1420" stroke="#3d4a5c" stroke-width="10" fill="none"/>`;for(let x=60;x<1400;x+=180)b+=rc(x,860,120,22,'#fffbe0',8,4)+spot(x+60,900,160,90,'#fffbe0',.35);
  b+=rc(-10,1000,1420,420,'#1f2630',0,0);let net='';for(let x=0;x<1400;x+=40)net+=`<path d="M${x} 1010 V1420" stroke="#8a97a8" stroke-width="2" opacity=".5"/>`;for(let y=1010;y<1420;y+=40)net+=`<path d="M0 ${y} H1400" stroke="#8a97a8" stroke-width="2" opacity=".5"/>`;b+=net+rc(-10,1330,1420,90,o.c||'#4f2683',0,6)+`<path d="M0 1336 H1400" stroke="#ffd12e" stroke-width="6"/>`;
  let m=rc(-10,1420,1420,510,'#3f9142',0);for(const y of[1480,1600,1780])m+=`<path d="M0 ${y} H1400" stroke="#fff" stroke-width="8" opacity=".8"/>`;for(let i=-3;i<=3;i++)m+=`<path d="M${700+i*160} 1420 L${700+i*470} 1920" stroke="#fff" stroke-width="6" opacity=".5"/>`;return{base:b,mid:m}},
 // his apartment: big window on a city at dusk, sofa, plant, lamp
 condo(){let b=rc(0,0,BW,BH,'#e9e1d4',0,0)+rc(150,860,1100,480,'#2a3a5a',8,8);b+=`<g><clipPath id="cnd"><rect x="158" y="868" width="1084" height="464"/></clipPath><g clip-path="url(#cnd)">${sky('#3b2a63','#d9635b','#ffc56b').replace('width="1400" height="1920"','width="1400" height="1920" transform="translate(0,480) scale(1,.45)"')}${blocks(['#3a3150','#4a3d60','#2e2744'],1060,52,[150,1260],1).replace(/translate\(0,0\)/g,'')}</g></g>`;
  b+=`<path d="M700 868 V1332" stroke="#2a3a5a" stroke-width="16"/>`+q('M1300 1420 L1312 1250 H1370 L1382 1420Z','#b5533c')+q('M1340 1250 q-90 -70 -60 -180 q60 50 60 180 q0 -160 50 -210 q40 100 -50 210','#4f9a4b');
  b+=`<path d="M90 1420 V1150" stroke="${O}" stroke-width="8"/>`+q('M40 1150 h100 l-20 -70 h-60z','#ffe6a0');return{base:b,mid:fl('#a88a6a','#000',.15),fg:q('M860 1920 V1620 Q860 1560 920 1560 H1400 V1920Z','#8a5a8f',8)+rc(880,1520,540,70,'#9b6aa0',30,7)}},
 // LSU dorm room: bunk, posters, desk lamp
 dorm(){let b=rc(0,0,BW,BH,'#d8d2e8',0,0)+rc(-10,1300,1420,120,'#b9b0d1',0,0);b+=rc(90,900,300,260,'#461d7c',8,6)+`<text x="240" y="1050" text-anchor="middle" font-family="Toon, sans-serif" font-weight="800" font-size="70" fill="#fdd023">LSU</text>`+rc(1010,920,260,220,'#fdd023',8,6)+`<text x="1140" y="1050" text-anchor="middle" font-family="Toon, sans-serif" font-weight="800" font-size="50" fill="#461d7c">GEAUX</text>`;
  b+=rc(520,880,360,260,'#fff',8,7)+rc(540,900,320,220,'#1d2b4d',3)+ci(780,960,26,'#fff3c0',0);b+=rc(40,1180,420,240,'#6b4a2e',6,6)+rc(60,1160,380,60,'#e8e0ff',18,6)+rc(1000,1240,340,30,'#8a5630',4,6)+rc(1010,1270,20,150,'#5b3b22',2)+rc(1310,1270,20,150,'#5b3b22',2)+`<path d="M1250 1240 l30 -90 l-40 -30" stroke="${O}" stroke-width="8" fill="none"/>`+q('M1210 1110 h70 l-10 30 h-50z','#fdd023');
  return{base:b,mid:fl('#8d7fb0','#000',.15)}},
 // snowy night field in Minneapolis-style skyline
 snowfield(){let b=sky('#050b1e','#14224a','#34508a')+stars(60,700)+blocks(['#1c2a44','#24355a','#2d4170'],980,19,[-20,1400],1);const r=rnd(61);for(let i=0;i<140;i++)b+=ci(r()*1400,r()*1400,2+r()*5,'#fff',0,'opacity=".8"');for(const x of[120,1280])b+=`<path d="M${x} 1420 V900" stroke="${O}" stroke-width="12"/>`+rc(x-70,860,140,60,'#fffbe0',10,6)+spot(x,900,300,220,'#fffbe0',.5);
  let m=rc(-10,1420,1420,510,'#eef4fa',0);for(const y of[1470,1570,1740])m+=`<path d="M0 ${y} H1400" stroke="#9fc2e0" stroke-width="8" opacity=".6"/>`;const r2=rnd(62);for(let i=0;i<40;i++)m+=`<ellipse cx="${r2()*1400}" cy="${1430+r2()*480}" rx="${20+r2()*40}" ry="6" fill="#cfdeee"/>`;return{base:b,mid:m}},
 // family den on draft night: couch, TV with the picks
 den(){let b=rc(0,0,BW,BH,'#f0d9b5',0,0);for(let x=0;x<1400;x+=120)b+=rc(x,0,8,1420,'#e6c99d',0,0);b+=rc(-10,1330,1420,90,'#c99a63',0,5);
  b+=rc(430,900,540,330,'#1b1b1f',14,8)+rc(452,922,496,286,'#1f4fa8',6,0)+`<text x="700" y="1010" text-anchor="middle" font-family="Toon, sans-serif" font-weight="800" font-size="52" fill="#ffd12e">NFL DRAFT</text><text x="700" y="1090" text-anchor="middle" font-family="Toon, sans-serif" font-weight="800" font-size="60" fill="#fff">ROUND 1</text>`+rc(620,1230,160,26,'#333',4,5)+rc(360,1256,680,74,'#8a5630',6,6);
  b+=rc(80,980,220,180,'#fff',8,6)+rc(96,996,188,148,'#9fd8f7',3,3)+rc(1100,980,220,180,'#fff',8,6)+rc(1116,996,188,148,'#9fd8f7',3,3);
  return{base:b,mid:fl('#b57a48','#000',.2),fg:q('M-20 1920 V1660 Q-20 1600 40 1600 H420 Q480 1600 480 1660 V1920Z','#7a2f3a',8)+rc(-30,1560,540,70,'#8e3b47',30,7)}},
});
{const G=BG.gym;BG.weights=(o={})=>{let b=rc(0,0,BW,BH,'#c8ccd1',0,0);for(let y=0;y<1420;y+=70)for(let x=(y/70%2)*70;x<1400;x+=140)b+=rc(x,y,140,70,'#d2d6da',0,2,'stroke-opacity=".3"');
  b+=rc(200,920,1000,300,'#cfe3ee',6,8)+rc(220,940,960,260,'#e6f2f8',2,0,'opacity=".7"')+sign(500,1000,400,80,o.c||'#2b6cb0','#fff','WEIGHT ROOM',40);
  for(const x of[100,1300])b+=rc(x-60,1040,120,380,'#2c3138',6,6)+rc(x-90,1100,180,14,'#aab2ba',4,4)+ci(x-96,1107,34,'#1c1f24',5)+ci(x+96,1107,34,'#1c1f24',5);
  for(const x of[420,980])b+=rc(x-110,1330,220,30,'#2c3138',10,5)+rc(x-10,1360,20,60,'#2c3138',2,4)+`<path d="M${x-150} 1270 H${x+150}" stroke="#9aa3ab" stroke-width="12"/>`+ci(x-150,1270,40,'#1c1f24',5)+ci(x+150,1270,40,'#1c1f24',5);
  return{base:b,mid:rc(-10,1420,1420,510,'#2f3338',0)+[...Array(8)].map((_,i)=>`<path d="M0 ${1480+i*60} H1400" stroke="#000" stroke-opacity=".25" stroke-width="4"/>`).join('')}}}
