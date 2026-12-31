// YouTube cut of BW-2027-01-01-noon: new opening (two 39-38 games), same checked scenes, a take at the end, new music.
FILMS.eaglesyt=(()=>{const D=0.948,src=FILMS.eagles;
 const shots=[[0,()=>BG.stormroof(),t=>{const j=t>4.6?Math.abs(S((t-4.6)*5))*30:0;return{cam:cam(t,1.25,1.06,5.5),w:shadow(700,1760,190)+stand(700,1760-j,1.15,{mood:t<4.6?'shock':'smug',look:[0,-.6],L:t<1.8?[-170,-30]:[-150,120],eL:t<1.8?[-215,95]:null,R:[170,-30],eR:[215,95],inR:pen(0,-10)}),
   u:t<1.3?pop(540,620,bk(t,0,.25),txt('39-38.',0,0,190,{f:'#fff'})+txt('TWICE.',0,170,150,{f:'#ffd12e'})):NUM.tiles(t,{at:1.3,items:[['W 39-38','AT DALLAS','#ffd12e',0],['L 38-39','AT ARIZONA','#ff5a4a',3.3]]})}}]];
 for(const[a,b,f]of src.shots)if(a>=7.0)shots.push([+(a-D).toFixed(3),b,f]);
 const caps=[[0,' '],[1.3,'THE *EAGLES* PLAYED'],[1.9,'TWO *39-38* GAMES'],[4.65,'THEY WON *ONE*'],[5.6,' ']];
 for(const[a,s]of src.caps)if(a>=7.0&&a-D<47.3)caps.push([+(a-D).toFixed(3),s]);
 caps.push([47.4,'*HOT TAKE*'],[48.2,'THANKSGIVING *HURT THEM*'],[50.3,'NO WIN *SINCE*'],[51.95,'*4 AND 11*'],[52.75,' ']);
 return{dur:55.0,caps,shots}})();
