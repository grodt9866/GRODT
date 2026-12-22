import re
s=open('/home/runner/bwlong/BW-2026-12-19-long/work/scene.html').read()
s=s.replace("BEST QB OR JUST HEALTHY? · ANSWER AT THE END","ALREADY A HALL OF FAMER? · ANSWER AT THE END")
s=s.replace("const STOPS=['BORN','HIGH SCHOOL','OHIO ST','LSU','DRAFT','2021','2022–23','2024–25','2026','VS BEST','VERDICT'];",
 "const STOPS=['BORN','HIGH SCHOOL','STANFORD','DRAFT','CAROLINA','THE PEAK','FELL APART','49ERS','SUPER BOWL','COMEBACK','VERDICT'];")
# plays
a=s.index('const PLAYS={'); b=s.index('const YD=20')
PL=r'''const PLAYS={
 1:{bug:'TNF · AT CHARGERS · Q1 · 10:36 · 2ND & 16 · MIDFIELD',los:60,qb:[55,26.6],qbn:'',snapW:'flips',catchW:'catches',yac:1,tdW:'touchdown',loop:true,
    o:[['McCAFFREY',[[0,55,31],[0.8,58,38],[1.4,62,42],[2.2,74,40],[3.0,90,34],[4,112,30]],1],['',[[0,60,8],[2,72,10]],0],['',[[0,60,46],[2,70,48]],0]],
    d:[['',[[0,67,40],[1.4,65,41],[2.2,72,39],[3,84,36],[4,100,32]]],['',[[0,72,26],[1.6,70,34],[2.6,78,36],[4,98,34]]],['',[[0,63,22],[1.2,62,28],[2,66,34]]]],
    ball:{throwAt:1.0,from:[54,26.6],to:[62,42],catchAt:1.4,run:[[1.4,62,42],[2.2,74,40],[3.0,90,34],[4,112,30]]},cam:[[0,58,32,1.15],[1.0,61,38,1.3],[1.4,63,40,1.5],[2.6,80,37,1.35],[4,104,32,1.25]],td:true},
 2:{bug:'VS UC DAVIS · Q2 · 5:53 · 2ND & 8 · STAN 48',los:58,qb:[53,26.6],qbn:'HOGAN',snapW:'his',catchW:'davis',yac:1,tdW:'touchdown',
    o:[['McCAFFREY',[[0,58,38],[1,65,42],[1.8,73,38],[2.8,92,32],[4,112,30]],1],['',[[0,58,10],[2,70,12]],0]],
    d:[['',[[0,66,44],[1.8,72,41],[2.8,86,36],[4,104,32]]],['',[[0,75,28],[1.8,76,34],[3,94,31]]],['',[[0,64,24],[1.5,66,30],[2.5,76,33]]]],
    ball:{throwAt:1.0,from:[52,26.6],to:[73,38],catchAt:1.8,run:[[1.8,73,38],[2.8,92,32],[4,112,30]]},cam:[[0,58,30,1.15],[1.0,66,35,1.25],[1.8,74,37,1.45],[4,104,31,1.25]],td:true},
 3:{bug:'ROSE BOWL · Q1 · 14:49 · 1ST & 10 · STAN 25',los:35,qb:[30,26.6],qbn:'HOGAN',snapW:'hogan',catchW:'him',yac:1,tdW:'touchdown',
    o:[['McCAFFREY',[[0,35,36],[1,42,40],[1.6,48,38],[2.6,68,34],[3.4,90,30],[4,112,28]],1],['',[[0,35,8],[2,48,10]],0]],
    d:[['',[[0,44,44],[1.6,49,41],[2.6,64,37],[3.4,84,33],[4,104,30]]],['',[[0,52,26],[1.6,52,33],[2.8,70,30]]],['',[[0,58,40],[2,60,38],[3,76,34]]]],
    ball:{throwAt:1.0,from:[29,26.6],to:[48,38],catchAt:1.6,run:[[1.6,48,38],[2.6,68,34],[3.4,90,30],[4,112,28]]},cam:[[0,36,30,1.15],[1,44,35,1.25],[1.6,49,37,1.45],[4,104,29,1.25]],td:true},
 4:{bug:'BIG GAME AT CAL · Q3 · 12:27 · 2ND & 8 · STAN 10',los:20,qb:[15,26.6],qbn:'McCAFFREY',hero:1,snapW:'including',catchW:'run',
    qbk:[[0,15,26.6],[0.6,18,27],[1.2,23,30],[2,40,33],[3,72,31],[3.9,111,28]],
    o:[['',[[0,20,23],[1.5,24,24]],0],['',[[0,20,31],[1.5,25,33]],0]],
    d:[['',[[0,24,28],[1.2,23,33],[2,30,35]]],['',[[0,30,20],[2,42,28],[3,60,30]]],['',[[0,35,40],[2,46,36],[3,64,33],[3.9,95,30]]]],
    ball:{throwAt:99,from:[15,26.6],to:[15,26.6],catchAt:3.9,run:[[0,15,26.6]]},cam:[[0,20,27,1.45],[1.2,25,29,1.45],[2.5,55,32,1.25],[3.9,104,29,1.35]],td:true},
 5:{bug:'AT DETROIT · Q2 · 11:04 · 2ND & GOAL · DET 6',los:104,qb:[99,26.6],qbn:'NEWTON',snapW:'six-yard',catchW:'pass',yac:1,
    o:[['McCAFFREY',[[0,99,31],[0.8,100,29],[1.2,102,28],[2,108,28.5],[2.6,112,29]],1],['',[[0,104,22],[1.5,105,22]],0]],
    d:[['',[[0,106,26],[1.2,104,28],[2,108,30]]],['',[[0,107,33],[1.4,106,31],[2.2,109,30]]]],
    ball:{throwAt:0.9,from:[99,26.6],to:[102,28],catchAt:1.2,run:[[1.2,102,28],[2,108,28.5],[2.6,112,29]]},cam:[[0,102,27,1.7],[1.2,104,28,1.8],[2.6,108,28,1.85]],td:true},
 6:{bug:'VS JACKSONVILLE · Q3 · 13:49 · 1ST & 10 · CAR 16',los:26,qb:[21,26.6],qbn:'McCAFFREY',hero:1,snapW:'broke',catchW:'run',
    qbk:[[0,21,26.6],[0.6,24,28],[1.2,30,24],[2,50,22],[3,80,24],[3.9,111,26]],
    o:[['',[[0,26,23],[1.5,29,22]],0],['',[[0,26,30],[1.5,30,31]],0]],
    d:[['',[[0,30,26],[1.2,31,27],[2,36,25]]],['',[[0,38,14],[2,52,18],[3,66,22]]],['',[[0,42,36],[2,58,28],[3,76,26],[3.9,98,27]]]],
    ball:{throwAt:99,from:[21,26.6],to:[21,26.6],catchAt:3.9,run:[[0,21,26.6]]},cam:[[0,26,27,1.45],[1.2,31,25,1.45],[2.5,62,24,1.25],[3.9,104,26,1.35]],td:true},
 7:{bug:'AT RAMS · Q2 · 12:10 · 2ND & 8 · LAR 34',los:76,qb:[71,26.6],qbn:'McCAFFREY',hero:1,snapW:'halfback',catchW:'aiyuk',
    o:[['AIYUK',[[0,76,46],[1,86,47],[2,100,44],[2.6,107,42],[3,109,41]],0],['',[[0,76,10],[2,88,12]],0]],
    d:[['',[[0,84,45],[1.2,92,46],[2.6,104,44]]],['',[[0,95,30],[2,103,38],[2.6,105,40]]]],
    ball:{throwAt:1.2,from:[70,26.6],to:[107,42],catchAt:2.6,run:[[2.6,107,42],[3,109,41]]},cam:[[0,76,30,1.15],[1.2,86,36,1.15],[2.6,104,41,1.4],[3,106,41,1.45]],td:true},
 8:{bug:'VS CINCINNATI · Q1 · 3:19 · 1ST & GOAL · CIN 2',los:108,qb:[103,26.6],qbn:'McCAFFREY',hero:1,snapW:'two-yard',catchW:'cincinnati',
    qbk:[[0,103,26.6],[0.5,105,27],[1,108,26.6],[1.5,111,26.6]],
    o:[['',[[0,108,24],[1,109,24]],0],['',[[0,108,29],[1,109,29]],0]],
    d:[['',[[0,109.5,25],[1,109,25.5]]],['',[[0,110,29],[1,109.5,28]]],['',[[0,112,27],[1.2,111,27]]]],
    ball:{throwAt:99,from:[103,26.6],to:[103,26.6],catchAt:1.5,run:[[0,103,26.6]]},cam:[[0,105,27,1.85],[1.5,109,27,1.9]],td:true},
 9:{bug:'SUPER BOWL LVIII · Q2 · 4:23 · 2ND & 10 · KC 21',los:89,qb:[85,22.5],qbn:'JENNINGS',snapW:'receiver',catchW:'him',yac:1,tdW:'touchdown',
    o:[['McCAFFREY',[[0,85,31],[0.8,89,38],[1.4,92,42],[2.2,101,40],[3,111,36]],1],['',[[0,89,10],[2,96,12]],0]],
    d:[['',[[0,95,40],[1.4,94,41],[2.2,100,41.5],[3,107,39]]],['',[[0,100,30],[1.6,99,36],[2.4,104,38]]]],
    ball:{throwAt:0.8,from:[85,22.5],to:[92,42],catchAt:1.4,run:[[1.4,92,42],[2.2,101,40],[3,111,36]]},cam:[[0,88,30,1.3],[0.8,90,36,1.35],[1.4,93,40,1.5],[3,106,37,1.45]],td:true}};
PLAYS[10]=Object.assign({},PLAYS[1],{snapW:'thursday',catchW:'fifty-yard',tdW:'touchdown',loop:false});
'''
s=s[:a]+PL+s[b:]
# colors: hero orange, teammates blue, defense white
old="const ppl=[[P.qbn,P.qbk||[[0,P.qb[0],P.qb[1]],[1,P.qb[0]-2,P.qb[1]],[4,P.qb[0]-2,P.qb[1]]],1]].concat(P.o).concat(P.d.map(x=>[x[0],x[1],0]));"
assert old in s
s=s.replace(old,"const ppl=[[P.qbn,P.qbk||[[0,P.qb[0],P.qb[1]],[1,P.qb[0]-2,P.qb[1]],[4,P.qb[0]-2,P.qb[1]]],P.hero?1:2]].concat(P.o.map(x=>[x[0],x[1],x[2]?1:2])).concat(P.d.map(x=>[x[0],x[1],0]));")
old2="c.innerHTML=`<circle r=\"34\" fill=\"${o?'#FF762E':'#F4F4F4'}\" stroke=\"#111820\" stroke-width=\"5\"/><circle r=\"9\" cy=\"-4\" fill=\"${o?'#111820':'#3b4652'}\"/>`"
assert old2 in s
s=s.replace(old2,"c.innerHTML=`<circle r=\"34\" fill=\"${o===1?'#FF762E':o===2?'#3f7cc4':'#F4F4F4'}\" stroke=\"#111820\" stroke-width=\"5\"/><circle r=\"9\" cy=\"-4\" fill=\"${o?'#111820':'#3b4652'}\"/>`")
s=s.replace("tg.className='tag'+(o?' o':'')","tg.className='tag'+(o===1?' o':'')")
# draft board
a=s.index('const QBS='); b=s.index('B.hookboard=')
DB=r'''const DR=[[1,'MYLES GARRETT','CLE','garrett'],[2,'MITCHELL TRUBISKY','CHI','trubisky'],[3,'SOLOMON THOMAS','SF','thomas'],[4,'LEONARD FOURNETTE','JAX','fournette'],[5,'COREY DAVIS','TEN','davis'],[6,'JAMAL ADAMS','NYJ','adams'],[7,'MIKE WILLIAMS','LAC','williams'],[8,'???','CAR','took'],[9,'JOHN ROSS','CIN','later'],[10,'PATRICK MAHOMES','KC','mahomes']];
B.draft=s=>mk(`<div class="kick" style="top:28px">2017 NFL DRAFT · ROUND 1</div><div class="board" style="position:absolute;left:0;top:0;width:1920px;height:850px">
 ${DR.map((q,i)=>`<div class="row d${i}" style="top:${108+i*73}px;height:64px;font-size:44px;${i==7?'border-color:#FF762E;':''}"><span class="pk"${i==7?' style="color:#FF762E"':''}>PICK ${q[0]}</span><span class="nm">${q[1]}</span><span class="tm">${q[2]}</span></div>`).join('')}</div>`);
'''
s=s[:a]+DB+s[b:]
a=s.index('U.draft='); b=s.index('function keyAt')
UD=r'''U.draft=(d,s,lt,b)=>{const T=b.t+lt;
  DR.forEach((q,i)=>{const e=d.querySelector('.d'+i);const nm=e.querySelector('.nm');
   if(s.stage===1){if(i<7){const tw=wordTime(b.li,q[3],LN[b.li].start);const l=T-(tw==null?b.t+1+i:tw-0.15);e.style.opacity=l<0?0.15:1;e.style.transform=`translateX(${l<0?0:(1-eo(l/0.25))*-250}px)`;e.style.borderColor=(l>=0&&l<1.2)?'#FF762E':'#26384c'}else{e.style.opacity=i==7?(0.6+0.3*Math.sin(lt*5)):0.15}}
   else{if(i<7){e.style.opacity=0.45;e.style.transform='none';e.style.borderColor='#26384c'}
    else{const tw=wordTime(b.li,q[3],LN[b.li].start);const l=T-(tw==null?b.t+1+(i-7)*2:tw);
     if(i==7){nm.textContent=l<0?'???':'CHRISTIAN McCAFFREY · RB';nm.style.color=l<0?'#687684':'#FF762E';e.style.background=l<0?'#142131':'#2a1a10';e.style.opacity=1;e.style.transform=l<0?`translateX(${Math.sin(lt*20)*3}px)`:`scale(${lerp(1.15,1.03,eo(l/0.3))})`;d._flash=l>=0&&l<0.15}
     else{e.style.opacity=l<0?0.15:1;e.style.transform=`translateX(${l<0?0:(1-eo(l/0.25))*250}px)`}}}});
  d.querySelector('.board').style.transform=`translateY(${-8*Math.sin(lt*0.5)}px)`};
'''
s=s[:a]+UD+s[b:]
open('scene.html','w').write(s)
print('ok')
