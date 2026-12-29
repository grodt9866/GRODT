// Justin Jefferson plays. x in yards (10 = offense's own goal line, 110 = opponent goal line), y 0-53.3 (offense's right = larger y).
// Hero (qbk) = Jefferson; o[0] = the quarterback (ball stays with him until `hold`).
const OL=(x,t1,s0)=>[22,24.3,26.6,28.9,31.2].map(y=>['',s0?[[0,x,y],[s0,x,y],[t1,x-1.2,y]]:[[0,x,y],[t1,x-1.2,y]],0]);
const DL=(x,t1,s0)=>[23,25.5,27.8,30.2].map(y=>['',s0?[[0,x,y],[s0,x+0.3,y],[t1,x-1.6,y]]:[[0,x,y],[t1,x-1.6,y]]]);
const QB=(nm,x,back,tt)=>[nm,[[0,x-5,26.6],[tt*0.6,x-5-back,26.6],[tt,x-5-back,26.6],[4,x-5-back+0.5,26.6]],0];
const PLAYS={};
// 1: cold open. Nov 13, 2022 at Buffalo, 4th & 18 from MIN 27 (x 37). Cut with the ball arriving, before the result.
const BUF_HERO=[[0,41,44],[0.6,47,43.5],[1.2,55,42],[1.7,60,43],[2.3,65,45],[2.9,68,46.2],[3.15,68.6,46.5],[3.5,69.2,47.4],[4,69.5,48.2]];
const BUF_O=[['KIRK COUSINS',[[0,33,26.6],[0.9,30.5,26.6],[1.7,30.5,26.6],[2.4,31.5,26.2],[4,32,26]],0],['',[[0,37,8],[1.5,50,8.5],[3,61,11],[4,64,12]],0],['',[[0,37,35],[1.2,45,33],[2.5,52,30],[4,55,29]],0]].concat(OL(37,2.6));
const BUF_D=DL(38.2,2.6).concat([['CAM LEWIS',[[0,56,40],[1.2,60,41],[2.0,64,43.6],[2.9,67.7,45.7],[3.15,68.2,46.1],[3.6,69,47.6],[4,69.4,48.6]]],['',[[0,45,46],[1,52,45],[2,60,45.5],[3.15,66.4,47.4],[4,68,48]]],['',[[0,52,14],[1.5,55,12],[3,60,12]]],['',[[0,44,26],[1.5,42,29],[3,45,34]]]]);
PLAYS[1]={hold:1.7,bug:'NOV 13, 2022 · AT BUFFALO · Q4 · 4TH & 18 · DOWN 4',los:37,qbn:'JUSTIN JEFFERSON',hero:1,snapW:'fourth',catchW:'jefferson',cutAt:3.12,nopre:1,ang:38,
  tmap:[['cousins',1.0],['deep',1.7],['both',2.75],['jefferson',3.12]],
  qbk:BUF_HERO,o:BUF_O,d:BUF_D,
  ball:{throwAt:1.7,from:[30.8,26.6],to:[68.6,46.5],catchAt:3.15,run:BUF_HERO},
  cam:[[0,40,33,1.08],[1.0,43,35,1.04],[1.7,51,39,1.0],[2.6,63,43,1.15],[3.12,67.6,45.6,1.5]],td:false};
// 5: the same play in full, later in the story, wider and higher. 32 yards to BUF 41 (x 69).
PLAYS[5]={hold:1.7,bug:'NOV 13, 2022 · AT BUFFALO · Q4 · 4TH & 18 · DOWN 4',los:37,qbn:'JUSTIN JEFFERSON',hero:1,snapW:'fourth',catchW:'rips',gain:'32 YARDS',ang:56,tease0:2.2,teaseMax:3.6,
  tmap:[['fourth',0.05],['throws',1.7],['both',2.8],['rips',3.15],['grass',3.75],['thirty-two',4]],
  qbk:BUF_HERO,o:BUF_O,d:BUF_D,
  ball:{throwAt:1.7,from:[30.8,26.6],to:[68.6,46.5],catchAt:3.15,run:BUF_HERO},
  cam:[[0,38,30,0.95],[1.7,50,37,0.92],[2.6,62,42,1.05],[3.15,67.5,45.5,1.3],[4,68.5,46.5,1.35]],td:false};
// 2: Sept 29, 2018, LSU vs Ole Miss: 65-yard TD from Burrow, his first in college (spot drawn generic: LSU 35 = x 45).
const OM_H=[[0,45.5,10],[0.8,55,10],[1.6,64,11],[2.6,72,12],[3.3,90,14],[4,110,15]];
PLAYS[2]={hold:1.4,bug:'SEPT 29, 2018 · LSU VS OLE MISS',los:45,qbn:'JUSTIN JEFFERSON',hero:1,snapW:'burrow',catchW:'deep',yac:1,tdW:'touchdown',td:true,tease0:1.0,ang:44,
  qbk:OM_H,o:[QB('JOE BURROW',45,3,1.4),['',[[0,45,44],[1.5,58,44],[3,66,40]],0]].concat(OL(45,1.4)),
  d:DL(46.2,1.4).concat([['',[[0,52,12],[0.8,56,11.5],[1.6,62,12],[2.6,69,13.5],[3.3,84,15],[4,102,16]]],['',[[0,58,24],[1.6,62,20],[2.6,72,17],[4,100,17]]],['',[[0,52,42],[2,60,40],[4,80,30]]]]),
  ball:{throwAt:1.4,from:[42,26.6],to:[72,12],catchAt:2.6,run:OM_H},
  cam:[[0,46,22,1.0],[1.4,56,16,0.95],[2.6,70,13,1.1],[3.3,88,14,1.1],[4,104,15,1.15]]};
// 3: Dec 28, 2019 Peach Bowl vs Oklahoma: one of his four first-half TDs (drawn generic).
const PB_H=[[0,91,40],[0.6,96,37],[1.2,101,32],[1.8,105,29],[2.4,107,28],[4,108,27.5]];
PLAYS[3]={hold:1.0,bug:'DEC 28, 2019 · PEACH BOWL · VS OKLAHOMA',los:90,qbn:'JUSTIN JEFFERSON',hero:1,snapW:'burrow',catchW:'again',td:true,tease0:0.7,teaseMax:2.6,ang:40,
  tmap:[['burrow',0.4],['finds',1.0],['again',1.85],['and',2.6]],
  qbk:PB_H,o:[QB('JOE BURROW',90,2,1.0),['',[[0,90,12],[1,98,13],[2,104,16]],0]].concat(OL(90,1.2)),
  d:DL(91.2,1.2).concat([['',[[0,95,36],[0.8,98,34],[1.5,102,31],[1.85,104.2,29.6],[2.4,106,29]]],['',[[0,100,26],[1.2,101,27],[1.9,104,28]]],['',[[0,96,14],[2,102,16]]]]),
  ball:{throwAt:1.0,from:[85.5,26.6],to:[105,29],catchAt:1.85,run:PB_H},
  cam:[[0,92,30,1.1],[1.0,96,31,1.15],[1.85,103,30,1.35],[4,104,30,1.4]]};
// 4: Sept 27, 2020, week 3 vs Tennessee: first NFL TD, 71 yards (drawn generic: own 39 = x 49).
const TEN_H=[[0,49.5,12],[0.7,57,12],[1.3,63,16],[1.8,66,19],[2.8,85,22],[4,110,24]];
PLAYS[4]={hold:0.9,bug:'SEPT 27, 2020 · WEEK 3 · VS TENNESSEE',los:49,qbn:'JUSTIN JEFFERSON',hero:1,snapW:'seven',catchW:'touchdown',yac:1,tdW:'out',td:true,ang:40,
  qbk:TEN_H,o:[QB('KIRK COUSINS',49,2,0.9),['',[[0,49,44],[1,58,43],[2,64,40]],0]].concat(OL(49,1.0)),
  d:DL(50.2,1.0).concat([['',[[0,56,14],[1.3,62,15],[1.8,64.5,18],[2.4,70,21]]],['',[[0,62,24],[1.8,67,22],[2.8,80,23],[4,104,24]]],['',[[0,60,40],[2,66,32],[4,96,26]]]]),
  ball:{throwAt:0.9,from:[43,26.6],to:[66,19],catchAt:1.8,run:TEN_H},
  cam:[[0,52,20,1.05],[0.9,58,18,1.05],[1.8,66,19,1.2],[2.8,84,21,1.05],[4,104,23,1.1]]};
// 6: Sept 15, 2024, week 2 vs San Francisco: 97-yard TD (drawn generic: own 3 = x 13).
const SF_H=[[0,13.5,46],[0.8,22,45],[1.6,32,42],[2.2,38,40],[3.0,62,36],[4,110,32]];
PLAYS[6]={hold:1.2,bug:'SEPT 15, 2024 · WEEK 2 · VS SAN FRANCISCO',los:13,qbn:'JUSTIN JEFFERSON',hero:1,snapW:'week',catchW:'ninety-seven',yac:1,tdW:'touchdown',td:true,tease0:1.6,ang:42,
  qbk:SF_H,o:[QB('',13,0.5,1.2),['',[[0,13,8],[1.5,24,9],[3,34,12]],0]].concat(OL(13,1.2)),
  d:DL(14.2,1.2).concat([['',[[0,22,44],[1.2,28,43],[2.2,36,41.5],[2.8,44,39]]],['',[[0,34,34],[1.6,35,38],[2.4,42,38],[4,100,33]]],['',[[0,40,22],[2.4,48,30],[4,104,31]]]]),
  ball:{throwAt:1.2,from:[11.5,26.6],to:[38,40],catchAt:2.2,run:SF_H},
  cam:[[0,18,36,1.0],[1.2,26,38,0.98],[2.2,38,39,1.15],[3.0,60,36,1.05],[4,104,32,1.1]]};
// 7: Dec 6, 2026 vs Carolina, 3rd & 6: over the middle, 64-yard TD (drawn generic: own 36 = x 46).
const CAR_H=[[0,46.5,40],[0.6,52,36],[1.2,58,30],[1.7,62,27],[2.6,80,25],[4,110,24]];
PLAYS[7]={hold:1.0,bug:'DEC 6, 2026 · VS CAROLINA · 3RD & 6',los:46,qbn:'JUSTIN JEFFERSON',hero:1,snapW:'cousins',catchW:'middle',yac:1,tdW:'touchdown',td:true,tease0:1.3,ang:40,
  qbk:CAR_H,o:[QB('KIRK COUSINS',46,2,1.0),['',[[0,46,10],[1.2,56,12],[2.4,62,16]],0]].concat(OL(46,1.1)),
  d:DL(47.2,1.1).concat([['',[[0,52,38],[0.8,56,34],[1.5,60,29],[2.0,64,27],[2.6,74,26]]],['',[[0,56,24],[1.2,57,27],[1.9,62,26],[2.6,70,25.5]]],['',[[0,64,30],[1.8,66,28],[2.6,76,27],[4,104,25]]]]),
  ball:{throwAt:1.0,from:[41,26.6],to:[62,27],catchAt:1.7,run:CAR_H},
  cam:[[0,48,32,1.05],[1.0,54,30,1.05],[1.7,61,28,1.2],[2.6,78,26,1.05],[4,104,25,1.1]]};
// 8: Dec 26, 2026 vs Washington, 3rd quarter: the 7-yard catch that passed Torry Holt (drawn generic).
const WAS_H=[[0,60.5,42],[0.6,64,42],[1.2,67,44],[1.6,67.6,45.6],[2.2,68,46.5],[4,68.4,47]];
PLAYS[8]={hold:0.8,bug:'DEC 26, 2026 · VS WASHINGTON · Q3',los:60,qbn:'JUSTIN JEFFERSON',hero:1,snapW:'third',catchW:'catch',gain:'7 YARDS',ang:36,
  qbk:WAS_H,o:[QB('KIRK COUSINS',60,1.5,0.8),['',[[0,60,10],[1,66,11],[2,69,13]],0]].concat(OL(60,1.0)),
  d:DL(61.2,1.0).concat([['',[[0,66,44],[0.8,67,44],[1.5,67.4,45.2],[2.2,67.9,46]]],['',[[0,68,30],[1.5,67,36],[2.2,68,44]]]]),
  ball:{throwAt:0.8,from:[53.5,26.6],to:[67.6,45.6],catchAt:1.6,run:WAS_H},
  cam:[[0,60,36,1.15],[0.8,63,39,1.2],[1.6,67,44,1.45],[4,67.5,45,1.5]]};
