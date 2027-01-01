// YouTube cut of BW-2027-01-01-evening (style: slow-motion). New opening: 485 yards and one snap, a short freeze before the snap, then the fumble in slow motion; same checked scenes; a take in the GM's office; new music.
FILMS.ravensyt=(()=>{const D=3.967,E=-2.212,src=FILMS.ravens,SL=3.3,K=.35;
 const slowTag=t=>`<g transform="translate(540,1130)"><rect x="-150" y="-46" width="300" height="80" rx="16" fill="#12161b" stroke="#111" stroke-width="7"/>`+txt(t,0,14,46,{ns:1,f:'#ffd12e'})+'</g>';
 const shots=[
  // A: Cincinnati at night, frozen before the snap, then the snap in slow motion
  [0,()=>BG.stadium({night:true,glow:'#8a3a10',cols:['#fb4f14','#111111','#ffffff'],wall:'#111111',trim:'#fb4f14',seed:71}),t=>{const go=t>=SL,s=rvSnap(go?(t-SL)*K:0);
    return{...s,cam:go?{...cam(t-SL,1.3,1.18,3),x:s.cam.x*.5}:{z:mix(1.05,1.3,P(t,0,SL,'power1.in')),x:S(t*2)*6,y:0},bob:go?.3:0,
    u:(t<1.4?pop(540,640,1,txt('485 YARDS.',0,0,150,{f:'#fff'})+txt('WATCH THE SNAP.',0,140,96,{f:'#ffd12e'})):NUM.table(t,{at:1.4,rh:112,title:'WEEK 17 · AT BENGALS',him:2,rows:[['SCORE','30-30',-1],['TIME LEFT','UNDER 1:00',.6],['RAVENS','IN FG RANGE',1.2]]}))+(go?slowTag('SLOW-MO'):slowTag('PAUSED'))}}],
  // B: the tunnel, the yards, the overtime loss
  [7.5,()=>BG.tunnel({c:'#fb4f14'}),t=>{const x=mix(760,640,P(t,0,2.8));return{cam:cam(t,1.15,1.05,3),w:shadow(x,1760,180)+rst(x,1760,1.1,{mood:'sad',hr:9,look:[0,.3],L:[-108,225],eL:[-150,170],R:[150,130],inR:rpen(0,60)}),
    u:NUM.score(t,{at:0,tag:'WEEK 17 · OVERTIME',a:'RAVENS',x:30,b:'BENGALS',y_:37,fa:'#fff',fb:'#ff5a4a',foot:'485 YARDS. LOST IN OT.'})}}]];
 for(const[a,b,f]of src.shots)if(a>=6.56&&a<36.85)shots.push([+(a+D).toFixed(3),b,f]);
 // C: the GM's office, the take
 shots.push([40.675,()=>BG.office(),t=>({cam:cam(t,1.1,1.18,7.4),w:shadow(430,1760,170)+rst(430,1760,1.08,{mood:t<2.6?'calm':'sad',hr:t<2.6?0:8,look:[.6,-.5],L:[-150,200],R:[170,-40],eR:[220,80],inR:rpen(5,-10)}),
   u:t<4.6?NUM.table(t,{at:0,rh:112,title:'WEEK 7 · HALFTIME, UP 13-0',him:2,rows:[['RECORD BEFORE','4-2',.2],['LOST THAT GAME','13-35',1.6],['RECORD AFTER','1-7-1',3.6]]}):NUM.bars(t,{at:4.6,title:'AFTER WEEK 7',rows:[['WINS',1,'#ffd12e'],['LOSSES',7,'#ff5a4a'],['TIES',1,'#8b98a4']]})})]);
 const caps=[[0,' '],[1.4,'IT COMES DOWN'],[2.3,'TO *ONE SNAP*'],[3.5,' '],[4.25,'TIED AT *30*'],[5.25,'UNDER A *MINUTE* LEFT'],[6.5,'*FIELD GOAL RANGE*'],[7.9,'*GONE*'],[8.8,'LOST IN *OVERTIME*'],[10.0,' ']];
 for(const[a,s]of src.caps)if(a>=6.56&&a<36.85)caps.push([+(a+D).toFixed(3),s]);
 caps.push(...[[42.887,'*HOT TAKE*'],[43.8,'THIS SEASON *DIED*'],[44.6,'AT *HALFTIME*'],[45.35,'IN *WEEK 7*'],[46.5,'AFTER IT?'],[47.35,'*1 WIN*, *7 LOSSES*'],[48.9,'AND A *TIE*'],[49.9,' ']].map(([a,c])=>[+(a+E).toFixed(3),c]));
 return{dur:48.05,caps,shots}})();
