// YouTube cut of BW-2026-12-31-evening: new opening (two losses by two, both on a kick) in the stadium tunnel, same checked scenes, a take in the GM's office, new music.
FILMS.dolphinsyt=(()=>{const D=-0.372,src=FILMS.dolphins;
 const shots=[[0,()=>BG.tunnel({c:'#2fc6c0'}),t=>{const sh=t>1.85;return{cam:cam(t,1.22,1.06,6),w:shadow(640,1760,180)+mst(640,1760,1.1,{mood:sh?'sad':'shock',look:[.3,-.6],L:sh?[-170,-30]:[-150,120],eL:sh?[-215,95]:null,R:[150,130],inR:mpen(2,20)}),
   u:t<1.3?pop(540,640,1,txt('LOST BY 2.',0,0,170,{f:'#fff'})+txt('TWICE.',0,160,150,{f:'#ffd12e'})):t<3.6?NUM.tiles(t,{at:1.3,items:[['22-24','AT COLTS','#ff5a4a',0],['20-22','VS CHARGERS','#ff5a4a',.5]]}):NUM.count(t,{at:3.6,from:0,to:4,dur:.8,label:'MISSED KICKS IN THOSE 2 LOSSES',f:'#ff5a4a'})}}]];
 for(const[a,b,f]of src.shots)if(a>=6.9&&a<41.5)shots.push([+(a+D).toFixed(3),b,f]);
 shots.push([41.7,()=>BG.office(),t=>({cam:cam(t,1.1,1.18,4.5),w:shadow(430,1760,170)+mst(430,1760,1.08,{mood:t<1.2?'calm':'smug',look:[.6,-.5],L:[-150,200],R:[170,-40],eR:[220,80],inR:mpen(5,-10)}),
   u:NUM.table(t,{at:.1,rh:112,title:'LOSSES DECIDED BY A KICK',him:2,rows:[['AT COLTS','22-24',0],['VS CHARGERS','20-22',.4],['MISSED KICKS','4',.8]]})})]);
 shots.push([46.2,()=>BG.boats({cols:['#008e97','#fc4c02']}),t=>({cam:cam(t,1.05,1.12,2),w:shadow(700,1700,180)+mst(700,1700,1.1,{mood:'smug',look:[.4,-.6],L:[-108,225],eL:[-150,170],R:[170,-60],eR:[215,60],inR:mpen(5,10)}),
   u:NUM.bars(t,{at:0,title:'2026 RECORD',rows:[['WINS',1,'#ffd12e'],['LOSSES',14,'#ff5a4a']]})})]);
 const caps=[[0,' '],[1.3,'*2* LOSSES BY *2*'],[1.85,'BOTH CAME DOWN'],[2.5,'TO A *KICK*'],[3.6,"THAT'S THE"],[4.0,"*DOLPHINS'* SEASON"],[4.8,'IN *ONE SENTENCE*'],[6.0,' ']];
 for(const[a,s]of src.caps)if(a>=6.9&&a<41.0)caps.push([+(a+D).toFixed(3),s]);
 caps.push([41.3,' '],[41.75,'*HOT TAKE*'],[42.5,"THEY DON'T NEED"],[43.3,'A *QB* FIRST'],[44.2,' '],[44.9,'THEY NEED'],[45.1,'A *KICKER*'],[45.9,' '],[46.2,'SEND THIS TO'],[46.7,'A *DOLPHINS FAN*'],[47.65,' ']);
 return{dur:51.0,caps,shots}})();
