// YouTube cut of BW-2027-01-02-noon: a new opening (an argument: the greatest touchdown tight end learned the job on a basketball court),
// then the same checked scenes from 'In Detroit' on, 'That's how.' cut (no 'How?' to answer), golden grade added in ffmpeg, new music.
FILMS.gatesyt=(()=>{const src=FILMS.gates,D=2.819,CUT=42.5,C=1.0,NC=CUT-D; // old 8.119 -> new 5.30; old 42.5-43.5 removed from the voice
 const nt=a=>a<CUT?a-D:a<CUT+C?NC:a-D-C;
 const shots=[
  // 0 the Hall of Fame hall in low golden light; he bounces on his toes with a basketball up, the take card already up at frame 0
  [0,()=>{const g=BG.hall();g.base+='<rect x="-10" y="0" width="1420" height="1420" fill="#4a2c0c" opacity=".38"/>';return g},t=>{const j=Math.abs(S(t*4.5))*26,sp=-150-60*Math.abs(S(t*4.5));return{cam:cam(t,1.24,1.08,2.7),bob:1,w:shadow(560,1760,190)+me(560,1760-j,1.14,{...SDJ,mood:'smug',look:[.5,-.5],tilt:4*S(t*4.5),L:[-150,-10],eL:[-200,110],R:[150,sp],inR:hoop(0,-30,1)})+`<g transform="translate(1060,1620)">${bust(1.15)}</g>`,
   u:pop(540,700,1+.04*S(t*6),txt('GREATEST',0,0,150,{f:'#ffd12e'})+txt('TD TIGHT END',0,140,110,{f:'#fff'})+txt('EVER?',0,260,110,{f:'#fff'}))}}],
  // 0b where he learned it: the college gym, rising for the dunk
  [2.62,()=>BG.gym({seed:44}),t=>{const r=src.shots[0][2](t);r.u=pop(540,590,bk(t,.7),txt('HIS FOOTBALL',0,0,120,{f:'#fff'})+txt('SCHOOL:',0,130,120,{f:'#fff'})+txt('THE GYM',0,290,170,{f:'#ffd12e'}));return r}]];
 for(const[a,b,f]of src.shots){if(a<7.8)continue;
  if(a>=CUT-.6&&a<CUT+C){const off=CUT+C-a;shots.push([+NC.toFixed(3),b,t=>f(t+off)])}else shots.push([+nt(a).toFixed(3),b,f])}
 shots.sort((p,q)=>p[0]-q[0]);
 const caps=[[0,' '],[0.08,'*HOT TAKE*'],[1.1,' '],[2.65,'LEARNED THE JOB'],[3.35,'ON A *BASKETBALL COURT*'],[4.75,' ']];
 for(const[a,s]of src.caps){if(a<8.0)continue;if(/THAT'S HOW/.test(s))continue;const n=+nt(a).toFixed(3);if(caps.length&&caps[caps.length-1][0]>=n)caps.pop();caps.push([n,s])}
 return{dur:+(src.dur-D-C).toFixed(3),caps,shots}})();
