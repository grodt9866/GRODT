// YouTube cut of BW-2027-01-02-evening (insert after BW-2027-01-02-evening.js): a freeze-before opening (the kick frozen mid-air),
// then the prisoner, the same checked scenes, a take line ("That win should not count."), an OUR TAKE card, the share line. Style: weather (a wind-driven blizzard over every shot).
FILMS.snowyt=(()=>{const src=FILMS.snow,at=a=>src.shots.find(s=>Math.abs(s[0]-a)<.01),D=-1.274;
 const blizz=t=>[...Array(46)].map((_,i)=>{const x=((i*197)%1300-t*(900+(i%4)*160))%1300,xx=x<0?x+1300:x,y=((i*331)%1920+t*(260+(i%3)*70))%1920;return `<path d="M${xx-100} ${y} l90 -26" stroke="#fff" stroke-width="${3+i%3*2}" opacity="${.28+(i%4)*.1}" stroke-linecap="round"/>`}).join('');
 const W=(a0,f)=>t=>{const r=f(t);return{...r,u:(r.u||'')+blizz(t+a0)}};
 const kick=at(13.95),shed=src.shots[0],share=src.shots[src.shots.length-1];
 const shots=[
  // 0 FREEZE: the kick hangs in the air over the snowed-in stadium, a FREEZE tag stamps on
  [0,kick[1],W(0,t=>{const r=kick[2](.28);r.cam={z:1.12+t*.04,x:0,y:-60};r.u=grade(t)+`<rect width="1080" height="1920" fill="#7fa7d9" opacity=".16"/>`+pop(540,560,bk(t,.02,.2),`<g transform="rotate(-6)">${rc(-260,-80,520,160,'#fff',18,9)}${txt('FREEZE',0,44,120,{f:'#111',ns:1})}</g>`);return r})],
  // 0b the prisoner: the brush close-up from the TikTok hook, past its headline
  [0.6,shed[1],W(.6,t=>{const r=shed[2](t+1.6);r.u=grade(t);return r})]];
 for(const[a,b,f]of src.shots){if(a<4.5||a>=17.3)continue;const n=+(a+D).toFixed(3);shots.push([n,b,W(n,f)])}
 // the take: the Dolphins player in the snow, a SHOULDN'T COUNT card
 shots.push([16.26,()=>snowStad({seed:87})(),W(16.26,t=>{const r=share[2](t*.5);r.cam={z:1.05+t*.03,x:0,y:0};r.u=grade(t)+pop(540,640,bk(t,.35),`<g transform="rotate(-4)">${rc(-330,-95,660,190,'#ff5a4a',22,9)}${txt('OUR TAKE',0,40,120,{f:'#fff'})}</g>`);return r})]);
 shots.push([18.43,()=>snowStad({seed:87})(),W(18.43,t=>{const r=share[2](t+1);r.u=grade(t)+NUM.score(9,{at:0,tag:'FINAL',a:'PATRIOTS',x:3,b:'DOLPHINS',y_:0,fa:'#ffd12e',fb:'#fff'});return r})]);
 shots.sort((p,q)=>p[0]-q[0]);
 const caps=[[0,' '],[0.6,'A *PRISONER*'],[0.95,'ON *WORK RELEASE*'],[1.5,"SWEPT *THIS KICK'S SPOT*"],[2.75,' ']];
 for(const[a,s]of src.caps){if(a<4.5||a>=17.3)continue;caps.push([+(a+D).toFixed(3),s])}
 caps.push([16.03,' '],[16.38,'THAT WIN *SHOULD NOT*'],[17.23,'*COUNT*'],[18.03,' '],[18.58,'SEND THIS TO A'],[19.03,'*DOLPHINS* FAN']);
 caps.sort((p,q)=>p[0]-q[0]);
 return{dur:20.48,caps,shots}})();
