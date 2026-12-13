// ---------- extra v2 elements: upright guides + side measurements
const GUIDE=el('g',{opacity:0});
const gx=[xft(80-9.25),xft(80+9.25)];
gx.forEach(x=>el('line',{x1:x,x2:x,y1:TOP,y2:BOT,stroke:'#FF762E','stroke-width':5,'stroke-dasharray':'18 14'},GUIDE));
function sideDim(y){const g=el('g',{opacity:0});
  const s=el('line',{x1:0,x2:0,y1:y,y2:y,stroke:'#687684','stroke-width':12,'stroke-linecap':'round'},g);
  const w=el('line',{x1:0,x2:0,y1:y,y2:y,stroke:'#FF762E','stroke-width':12,'stroke-linecap':'round'},g);
  const sb=el('rect',{x:0,y:y-118,width:200,height:76,rx:14,fill:'#687684'},g); const st=el('text',{x:0,y:y-62,fill:'#F4F4F4','font-family':'Anton','font-size':52,'text-anchor':'middle'},g);
  const wb=el('rect',{x:0,y:y-118,width:250,height:76,rx:14,fill:'#FF762E'},g); const wt=el('text',{x:0,y:y-62,fill:'#111820','font-family':'Anton','font-size':52,'text-anchor':'middle'},g);
  return {g,s,w,sb,st,wb,wt}}
const SD=sideDim(TOP+21*PXYD);
function measure(t,ballX,sl,wl,dur){tl.set(SD.s,{attr:{x1:FX+10,x2:FX+10}},t).set(SD.w,{attr:{x1:ballX+10,x2:ballX+10}},t)
  .set(SD.sb,{attr:{x:(FX+ballX)/2-100}},t).set(SD.st,{attr:{x:(FX+ballX)/2},textContent:sl},t)
  .set(SD.wb,{attr:{x:(ballX+FX+FW)/2-125}},t).set(SD.wt,{attr:{x:(ballX+FX+FW)/2},textContent:wl},t)
  .to(SD.g,{opacity:1,duration:.05},t).to(SD.s,{attr:{x2:ballX-28},duration:dur,ease:'power2.out'},t).to(SD.w,{attr:{x2:FX+FW-10},duration:dur,ease:'power2.out'},t+.15)}
// ---------- headlines (cuts, no fades)
const HEAD=document.getElementById('head'); const heads={};
function H(id,html,size){const d=document.createElement('div');d.innerHTML=html;if(size)d.style.fontSize=size+'px';HEAD.appendChild(d);heads[id]=d;return d}
H('h0','NFL HASHES =<br><b>GOALPOST WIDTH</b>',112);
H('h1','HIGH SCHOOL?<br><b>NOT EVEN CLOSE</b>');
H('h3','HIGH SCHOOL:<br><b>PERFECT THIRDS</b>');
H('h5','COLLEGE:<br><b>40 FEET</b>');H('h3b','SAME GAME.<br><b>3 DIFFERENT FIELDS</b>',108);
H('h6','NFL:<br><b>18\' 6"</b>');
H('h7','WHY IT<br><b>MATTERS</b>',140);
H('h8','ONE SIDE IS<br><b>2X WIDER</b>');
H('h9','NFL:<br><b>ALMOST EVEN</b>');
H('h11','HASH =<br><b>UPRIGHT</b>',140);
H('h12','TEXAS:<br><b>COLLEGE HASHES</b>',112);
H('h15','WHAT DOES<br><b>YOUR SCHOOL RUN?</b>',104);
// ---------- captions: up to 3 words, break after punctuation, keep word pairs together
const KEEP=new Set(['high school','wide side','short side','your move','your school','dead straight']);
const pages=[];{let cur=[];W.forEach((w,i)=>{const prev=cur.length?W[cur[cur.length-1]]:null;
  const pair=prev&&KEEP.has((prev.w+' '+w.w).toLowerCase().replace(/[^a-z ]/g,'').replace('-',' '));
  const brk=prev&&(/[.,?!]$/.test(prev.w)||prev.line!=w.line||(cur.length>=3&&!pair)||(cur.length>=2&&!pair&&i+1<W.length&&KEEP.has((w.w+' '+W[i+1].w).toLowerCase().replace(/[^a-z ]/g,''))));
  if(brk){pages.push(cur);cur=[]}cur.push(i)});pages.push(cur)}
const CAP=document.getElementById('cap');
function caption(t){let pg=t<W[0].t?pages[0]:null;for(const p of pages){if(W[p[0]].t<=t+0.02)pg=p}
  const line=pg?TIMING.lines[W[pg[0]].line]:null;
  if(!pg||t>line.end+0.35||t>=END0){CAP.innerHTML='';return}
  CAP.innerHTML='<span class="pill">'+pg.map(i=>`<i class="${W[i].t<=t+0.02&&(i==pg[pg.length-1]||W[i+1].t>t+0.02)?'on':''}">${W[i].w.replace(/[.,?]/g,'').replace(/-/g,' ').toUpperCase()}</i>`).join(' ')+'</span>'}
// ---------- timeline
const END0=TIMING.lines[TIMING.lines.length-1].end+0.3, DURATION=END0+1.3;
const tl=gsap.timeline({paused:true});
const HS=[xft(53.33),xft(106.67)], CO=[xft(60),xft(100)], NF=[xft(70.75),xft(89.25)];
const CAM=document.getElementById('cam'); gsap.set(CAM,{transformOrigin:'540px 372px'});
const ALLH=Object.values(heads);
const show=(id,t)=>{tl.set(ALLH,{opacity:0},t).fromTo(heads[id],{opacity:1,scale:1.18},{opacity:1,scale:1,duration:.14,ease:'back.out(2)',immediateRender:false},t)};
const CHIPS=['chipHS','chipCO','chipNFL','chipTX','chipCM','chipOC'].map(i=>document.getElementById(i));
const chip=(id,x,y,t,out)=>{const c=document.getElementById(id);tl.set(CHIPS,{opacity:0},t).set(c,{left:x,top:y},t).fromTo(c,{opacity:0,x:-80},{opacity:1,x:0,duration:.18,ease:'power3.out',immediateRender:false},t);if(out)tl.set(c,{opacity:0},out)};
function dim(t,xs,label,out){tl.set(dimLine,{attr:{x1:xs[0]+24,x2:xs[0]+24}},t).set(dimBox,{attr:{x:(xs[0]+xs[1])/2-120}},t).set(dimTxt,{attr:{x:(xs[0]+xs[1])/2},textContent:label},t)
    .set(DIM,{opacity:1},t).to(dimLine,{attr:{x2:xs[1]-24},duration:.28,ease:'power2.out'},t); if(out)tl.set(DIM,{opacity:0},out)}
const rows=(xs,t,d,ease)=>tl.to(HL,{x:xs[0],duration:d,ease:ease||'power3.inOut'},t).to(HR,{x:xs[1],duration:d,ease:ease||'power3.inOut'},t);
// 0: frame 0 = the answer. Zoomed on the goal end, NFL rows under the uprights, guides glowing
gsap.set(HL,{x:NF[0]}); gsap.set(HR,{x:NF[1]}); gsap.set(GP,{opacity:1}); gsap.set(GUIDE,{opacity:1}); gsap.set([glowL,glowR],{opacity:.5});
gsap.set(heads.h0,{opacity:1}); gsap.set('#chipNFL',{left:90,top:1190,opacity:1});
tl.fromTo(CAM,{scale:1.7},{scale:1.5,duration:L[1],ease:'none',immediateRender:true},0);
tl.fromTo(GUIDE,{opacity:1},{opacity:.35,duration:.25,yoyo:true,repeat:5,immediateRender:false},0.4);
// 1-2: hard cut out, rows slam out to high school
show('h1',L[1]); tl.set(CAM,{scale:1},L[1]).set([glowL,glowR],{opacity:0},L[1]); chip('chipHS',90,1190,L[1]);
rows(HS,L[2]-0.15,.2,'power4.in'); tl.fromTo(CAM,{x:0},{x:14,duration:.05,yoyo:true,repeat:3,immediateRender:false},L[2]+0.06);
tl.set([GUIDE,GP],{opacity:0},L[5]);

// trio: three fields side by side (HS / COLLEGE / NFL)
{const S=document.getElementById('trio');const mk=(tag,a)=>{const e=document.createElementNS(NS,tag);for(const k in a)e.setAttribute(k,a[k]);S.appendChild(e);return e};
 [['HIGH SCHOOL',53.33,'#F4F4F4','#111820'],['COLLEGE',60,'#687684','#F4F4F4'],['NFL',70.75,'#FF762E','#111820']].forEach(([lab,d],i)=>{});
 const cols=[['HIGH SCHOOL',53.33,'#F4F4F4','#111820'],['COLLEGE',60,'#687684','#F4F4F4'],['NFL',70.75,'#FF762E','#111820']];
 cols.forEach(([lab,d,bgc,fg],i)=>{const x0=40+i*340,w=320,y0=380,h=820,px=w/160;
  mk('rect',{x:x0,y:y0,width:w,height:h,rx:10,fill:'#163527',stroke:'#F4F4F4','stroke-width':4});
  for(let y=y0+60;y<y0+h;y+=70)mk('line',{x1:x0+4,x2:x0+w-4,y1:y,y2:y,stroke:'#F4F4F4','stroke-opacity':.6,'stroke-width':3});
  [d,160-d].forEach(f=>{for(let y=y0+74;y<y0+h-10;y+=14)mk('rect',{x:x0+f*px-9,y:y,width:18,height:5,fill:'#F4F4F4'})});
  const g=mk('rect',{x:x0+20,y:y0+h+26,width:w-40,height:84,rx:14,fill:bgc});const tx=mk('text',{x:x0+w/2,y:y0+h+86,'text-anchor':'middle','font-family':'Anton','font-size':50,fill:fg});tx.textContent=lab;});}
show('h3b',L[3]); tl.set('#fieldsvg',{opacity:0},L[3]).set(CHIPS,{opacity:0},L[3]).set('#trio',{opacity:1},L[3]).set(DIM,{opacity:0},L[3]);
tl.fromTo('#trio',{scale:1.08},{scale:1,transformOrigin:'540px 800px',duration:.35,ease:'power3.out',immediateRender:false},L[3]);
tl.set('#trio',{opacity:0},L[5]).set('#fieldsvg',{opacity:1},L[5]).set([GUIDE,GP],{opacity:0},L[5]);

// 3-4: thirds
show('h3',L[5]); chip('chipHS',90,1190,L[5]); tl.to(BR,{opacity:1,duration:.12},L[5]+0.9).to(brT,{opacity:1,duration:.12},L[5]+1.3);
dim(L[6],HS,'53\' 4"',L[7]); tl.set([BR,brT],{opacity:0},L[7]);
// 5: college
show('h5',L[7]); chip('chipCO',90,1190,L[7]); rows(CO,L[7]+0.05,.22,'power4.in'); dim(L[7]+0.3,CO,'40\'',L[8]);
// 6: NFL
show('h6',L[8]); chip('chipNFL',90,1190,L[8]); rows(NF,L[8]+0.05,.2,'power4.in'); tl.fromTo(CAM,{x:0},{x:12,duration:.05,yoyo:true,repeat:3,immediateRender:false},L[8]+0.26);
dim(L[8]+0.4,NF,'18\' 6"',L[9]); tl.set(dimBox,{attr:{x:(NF[0]+NF[1])/2-120}},L[8]+0.4);
// 7: why it matters — push in on the field
show('h7',L[9]); tl.set(CHIPS,{opacity:0},L[9]).fromTo(CAM,{scale:1},{scale:1.08,duration:1.5,ease:'power1.in',immediateRender:false},L[9]);
// 8: high school hash: short side vs wide side (2x)
show('h8',L[10]); chip('chipHS',90,1190,L[10]); tl.set(CAM,{scale:1},L[10]); rows(HS,L[10],.01);
const by=TOP+21*PXYD; tl.set(BALL,{x:HS[0],y:by,scale:1.4},L[10]).fromTo(BALL,{opacity:0,scale:2.4},{opacity:1,scale:1.4,duration:.3,ease:'bounce.out',immediateRender:false},L[10]+0.6);
measure(L[10]+2.2,HS[0],'53\' 4"','106\' 8"',.5);
tl.fromTo(SD.wb,{scale:1},{scale:1.15,transformOrigin:'center',duration:.15,yoyo:true,repeat:1,immediateRender:false},L[10]+4.3);
// 9-10: NFL almost even
show('h9',L[11]); chip('chipNFL',90,1190,L[11]); tl.set(SD.g,{opacity:0},L[11]); rows(NF,L[11]+0.1,.25,'power4.in'); tl.to(BALL,{x:NF[0],duration:.25,ease:'power4.in'},L[11]+0.1);
measure(L[12]-0.1,NF[0],'70\' 9"','89\' 3"',.4);
// 11: kick lines up with the upright (ball stays on the field)
show('h11',L[13]); tl.set([SD.g],{opacity:0},L[13]).set(GP,{opacity:1},L[13]);
const ky=TOP+17*PXYD; tl.set(BALL,{x:NF[0],y:ky,scale:1.2},L[13]);
tl.set(KICK,{attr:{x1:NF[0],x2:NF[0],y1:ky-26,y2:ky-26}},L[13]).set(KICK,{opacity:1},L[13]+1.0).to(KICK,{attr:{y2:TOP},duration:.8,ease:'power2.out'},L[13]+1.0);
tl.to(CAM,{scale:1.55,duration:1.6,ease:'power2.inOut'},L[13]+1.6).to([glowL],{opacity:.6,duration:.2},L[13]+2.4);
// 12-14: Texas — college rows from the first frame
tl.set([KICK,BALL,GP,glowL],{opacity:0},L[14]-0.02).set(CAM,{scale:1},L[14]-0.02); rows(CO,L[14]-0.02,.01);
show('h12',L[14]); chip('chipTX',60,1190,L[14]); dim(L[14]+0.2,CO,'40\'',L[16]);
tl.fromTo(heads.h12,{rotation:0},{rotation:-2,duration:.1,yoyo:true,repeat:3,immediateRender:false},L[15]);
// 15-16: your call
show('h15',L[16]); tl.set(DIM,{opacity:0},L[16]).set('#fieldsvg',{opacity:.15},L[16]).set(CHIPS,{opacity:0},L[16]);
tl.fromTo('#cardA',{opacity:0,x:-200,rotation:-8},{opacity:1,x:0,rotation:-3,duration:.28,ease:'back.out(1.6)',immediateRender:false},L[16]);
tl.fromTo('#cardB',{opacity:0,x:200,rotation:8},{opacity:1,x:0,rotation:3,duration:.28,ease:'back.out(1.6)',immediateRender:false},L[16]+1.1);
chip('chipCM',150,950,L[17]); tl.set('#chipCM',{left:(1080-760)/2},L[17]);
tl.to('#cardA',{borderColor:'#FF762E',scale:1.04,duration:.15,yoyo:true,repeat:1},L[17]).to('#cardB',{borderColor:'#FF762E',scale:1.04,duration:.15,yoyo:true,repeat:1},L[17]+0.3);
const oc=TIMING.words.find(w=>/^send/i.test(w.w)); if(oc){tl.set('#chipCM',{opacity:0},oc.t);chip('chipOC',150,950,oc.t)}
// end card
tl.set('#end',{opacity:1},END0).set('#wm',{opacity:0},END0).set(CHIPS,{opacity:0},END0);
tl.to({}, {duration:0.01}, DURATION);
