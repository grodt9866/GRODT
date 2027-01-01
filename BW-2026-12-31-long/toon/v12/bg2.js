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
 draft(o={}){let b=rc(0,0,BW,BH,'#0c1020',0,0)+spot(700,980,760,420,'#5e7fd8',.4);for(let x=0;x<1400;x+=70)b+=`<path d="M${x} 0 Q${x+35} 500 ${x} 1420" stroke="#1d2744" stroke-width="30" fill="none"/>`;
  b+=rc(170,910,1060,410,'#0a0f1c',14,8);const picks=o.picks||['12','15','17','21','22'];picks.forEach((p,i)=>{const y=930+i*74;b+=rc(200,y,1000,62,i==picks.length-1?'#4f2683':'#1f2a48',8,4)+`<text x="240" y="${y+46}" font-family="Toon, sans-serif" font-weight="800" font-size="42" fill="#ffd12e">PICK ${p}</text>`+rc(520,y+14,640,34,'#ffffff',6,0,'opacity=".18"')});
  b+=sign(460,810,480,90,'#ffd12e','#0c1020','NFL DRAFT 2020',44);b+=rc(-10,1340,1420,80,'#222a40',0,6)+`<path d="M0 1346 H1400" stroke="#ffd12e" stroke-width="6"/>`;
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
