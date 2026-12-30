// TOON KIT: Benchwarmer + Hard Hat 2D cartoon people (Kai, Dec 30, 2026: simple round heads, thick outlines, dot eyes, line arms).
// Our own characters only. No fingers (round mitts), no logos, no real likeness. Everything is a pure function of its inputs, so seek(t) is exact.
const K='#111', LW=7;
const st=(f,w=LW)=>`fill="${f}" stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const ln=(d,w=LW,c=K)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
let _id=0;
function face(mood,lx=0,ly=0,sc=1){
  const X=lx*10,Y=ly*8,e=(x,rx,ry)=>`<ellipse cx="${x+X}" cy="${-4+Y}" rx="${rx}" ry="${ry}" fill="${K}"/>`;
  const br=(a,b,c,d)=>ln(`M${a+X} ${b+Y} Q${(a+c)/2+X} ${(b+d)/2-7+Y} ${c+X} ${d+Y}`,6);
  const m=(d,f)=>`<path d="${d}" transform="translate(${X},${Y})" ${st(f,6)}/>`;
  const teeth=`<g transform="translate(${X},${Y})"><path d="M-34 32 Q0 44 38 26 Q34 62 2 64 Q-28 62 -34 32Z" ${st('#fff',6)}/><path d="M-31 46 Q0 55 35 42 M-14 37 L-12 61 M4 38 L4 64 M21 34 L20 59" fill="none" stroke="${K}" stroke-width="4"/></g>`;
  const M={
    smug:e(-27,8,14)+e(27,8,14)+br(-48,-26,-14,-34)+br(14,-40,50,-46)+teeth,
    mad:e(-27,8,13)+e(27,8,13)+ln(`M${-52+X} ${-44+Y} L${-14+X} ${-26+Y} M${52+X} ${-44+Y} L${14+X} ${-26+Y}`,9)+teeth,
    happy:e(-27,8,14)+e(27,8,14)+br(-46,-36,-12,-38)+br(12,-38,46,-36)+m('M-34 26 Q0 34 34 26 Q30 66 0 66 Q-30 66 -34 26Z','#8d2f2a'),
    calm:e(-27,8,14)+e(27,8,14)+br(-46,-30,-12,-34)+br(12,-34,46,-30)+ln(`M${-22+X} ${38+Y} Q${X} ${50+Y} ${24+X} ${36+Y}`,6),
    sad:e(-27,8,13)+e(27,8,13)+ln(`M${-48+X} ${-26+Y} L${-16+X} ${-38+Y} M${48+X} ${-26+Y} L${16+X} ${-38+Y}`,6)+ln(`M${-26+X} ${54+Y} Q${X} ${30+Y} ${26+X} ${54+Y}`,7),
    shock:[-28,28].map(x=>`<circle cx="${x+X*.4}" cy="${-8+Y*.4}" r="24" ${st('#fff',5)}/><ellipse cx="${x+X}" cy="${-7+Y}" rx="6" ry="9" fill="${K}"/>`).join('')+ln(`M${-52+X} ${-44+Y} L${-16+X} ${-54+Y} M${52+X} ${-44+Y} L${16+X} ${-54+Y}`,6)+m('M-20 34 Q0 22 20 34 Q26 72 0 72 Q-26 72 -20 34Z','#8d2f2a')};
  return mood=='none'?'':(M[mood]||M.calm);
}
// o: x,y (head centre) s scale, skin, shirt, trim, num, hat helmet|hard|beanie|hair|bald, hc (hat colour), hs (stripe), mask, mood, look [x,y],
//    L / R: hand positions relative to the head, eL/eR elbows, inL/inR: svg held in the hand, tilt, hr (head tilt), full, step (walk phase 0-1), squash, tie, vest, pants
function person(o){
  o={x:0,y:0,s:1,skin:'#cf9a6b',shirt:'#444',trim:'#fff',hat:'hair',hc:'#2b1d14',mood:'calm',look:[0,0],pants:'#e9e6df',flip:1,...o};
  const id='p'+(++_id),h=o.hat,r=100;
  const L=o.L||[-150,200],R=o.R||[150,200],eL=o.eL||[(L[0]-80)/2-55,(L[1]+130)/2+15],eR=o.eR||[(R[0]+80)/2+55,(R[1]+130)/2+15];
  const arm=(sx,e,H,p)=>ln(`M${sx} 142 Q${e[0]} ${e[1]} ${H[0]} ${H[1]}`,14)+(p?`<g transform="translate(${H})">${p}</g>`:'')+`<circle cx="${H[0]}" cy="${H[1]}" r="17" ${st(o.skin,6)}/>`;
  const w=o.pads?108:92, bot=o.full?262:330;
  const torso=`M${-w} ${bot} L${-w-2} 150 Q${-w} 104 ${-w+46} 98 L${w-46} 98 Q${w} 104 ${w+2} 150 L${w} ${bot} Q0 ${bot+12} ${-w} ${bot}Z`;
  let legs='';
  if(o.full){const p=(o.step||0)*Math.PI*2,k=o.step==null?0:1;
    const leg=(x,ph)=>{const f=x+(k?Math.sin(p+ph)*52:0),l=k?Math.max(0,Math.cos(p+ph))*26:0,kx=(x+f)/2+(k?12:0);
      return ln(`M${x} 262 Q${kx} 312 ${f} ${368-l}`,40)+ln(`M${x} 262 Q${kx} 312 ${f} ${368-l}`,27,o.pants)+`<path d="M${f-20} ${384-l} q-2 -26 22 -26 q34 2 42 26z" ${st('#1c1c1c',5)}/>`};
    legs=leg(-38,0)+leg(38,Math.PI);}
  const body=`<path d="${torso}" ${st(o.shirt)}/><clipPath id="${id}b"><path d="${torso}"/></clipPath><g clip-path="url(#${id}b)"><path d="M${w-34} 90 L${w+20} 90 L${w+20} 345 L${w-52} 345Z" fill="#000" opacity=".16"/>`
    +(o.stripes?`<path d="M${-w-10} 158 h34 M${w-24} 158 h34" stroke="${o.trim}" stroke-width="12"/><path d="M${-w-10} 178 h34 M${w-24} 178 h34" stroke="${o.trim}" stroke-width="7"/>`:'')
    +(o.vest?`<path d="M-62 90 L-40 345 M62 90 L40 345" stroke="#f3ec4a" stroke-width="20"/><path d="M-110 262 H110" stroke="#f3ec4a" stroke-width="20"/>`:'')+`</g>`
    +`<path d="M-36 99 Q0 142 36 99" ${st(o.collar||o.trim,6)}/>`
    +(o.num!=null?`<text ${o.flip<0?'transform="scale(-1,1)"':''} x="0" y="${o.full?234:198}" text-anchor="middle" font-family="Toon" font-size="${o.full?92:76}" fill="${o.trim}" stroke="${K}" stroke-width="7" paint-order="stroke">${o.num}</text>`:'');
  const headR=h==='helmet'?86:r, hy=h==='helmet'?10:0;
  const head=`<ellipse cx="0" cy="${hy}" rx="${headR}" ry="${headR*.95}" ${st(o.skin)}/><clipPath id="${id}h"><ellipse cx="0" cy="${hy}" rx="${headR}" ry="${headR*.95}"/></clipPath><g clip-path="url(#${id}h)"><circle cx="-26" cy="-26" r="${headR*1.2}" fill="none" stroke="#000" stroke-width="36" opacity=".14"/></g>`;
  let back='',top='';
  if(h==='helmet'){back=`<path d="M-122 6 A122 122 0 0 1 122 6 Q124 62 92 92 L-92 92 Q-124 62 -122 6Z" ${st(o.hc)}/><path d="M66 -96 Q116 -56 112 22 Q110 62 88 84 L80 60 Q104 -20 52 -86Z" fill="#000" opacity=".16"/>`
      +(o.hs?`<path d="M-15 -117 Q0 -119 15 -117 L13 -70 L-13 -70Z" ${st(o.hs,5)}/>`:'')+`<circle cx="-103" cy="26" r="8" fill="${K}"/><circle cx="103" cy="26" r="8" fill="${K}"/>`;
    const bar=(d)=>ln(d,17)+ln(d,8,o.mask||'#cfd3d6'); top=bar('M-98 58 Q0 88 98 58')+bar('M-84 88 Q0 118 84 88')+bar('M0 74 V102');}
  if(h==='hard')top=`<path d="M-98 -34 A98 92 0 0 1 98 -34Z" ${st(o.hc)}/><path d="M-20 -122 Q0 -130 20 -122 L18 -36 L-18 -36Z" ${st(o.hc,5)}/><path d="M58 -108 Q92 -82 95 -38 L70 -38 Q72 -80 48 -112Z" fill="#000" opacity=".15"/><path d="M-120 -34 Q0 -62 120 -34 Q122 -18 108 -18 Q0 -42 -108 -18 Q-122 -18 -120 -34Z" ${st(o.hc)}/>`;
  if(h==='beanie')top=`<circle cx="0" cy="-128" r="22" ${st(o.hs||'#fff',6)}/><path d="M-97 -32 Q-94 -112 0 -114 Q94 -112 97 -32Z" ${st(o.hc)}/><path d="M-103 -50 Q0 -74 103 -50 L104 -22 Q0 -46 -104 -22Z" ${st(o.hs||'#fff',6)}/>`;
  if(h==='hair')top=`<path d="M-98 -20 Q-112 -112 -20 -114 Q64 -128 96 -58 Q102 -36 97 -18 Q74 -36 62 -62 Q10 -44 -52 -66 Q-74 -44 -98 -20Z" ${st(o.hc)}/>`;
  const sq=o.squash||0;
  return `<g transform="translate(${o.x},${o.y}) scale(${o.s*o.flip},${o.s}) rotate(${o.tilt||0})"><g transform="translate(0,${o.full?384:330}) scale(${1+sq*.6},${1-sq}) translate(0,${-(o.full?384:330)})">${legs}${o.armsBack?arm(-80,eL,L,o.inL)+arm(80,eR,R,o.inR):''}${body}
  <g transform="rotate(${o.hr||0} 0 100)">${back}${head}<g transform="translate(0,${h==='helmet'?2:4}) scale(${h==='helmet'?.86:1})">${face(o.mood,...o.look)}</g>${top}${o.extra||''}</g>${o.armsBack?'':arm(-80,eL,L,o.inL)+arm(80,eR,R,o.inR)}</g></g>`;
}
const ball=(x,y,s=1,a=0)=>`<g transform="translate(${x},${y}) rotate(${a}) scale(${s})"><path d="M-62 0 Q0 -62 62 0 Q0 62 -62 0Z" ${st('#8a4b26',6)}/><path d="M-44 -17 Q-34 0 -44 17 M44 -17 Q34 0 44 17" fill="none" stroke="#fff" stroke-width="7"/><path d="M-20 0 H20 M-12 -8 V8 M0 -9 V9 M12 -8 V8" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>`;
// a quiet backdrop: dark at the top (title), soft crowd rows, field strip
function stadium(W,H,c1,c2,o={}){const hz=o.hz??H*.7;let g=`<linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient><rect width="${W}" height="${H}" fill="url(#sk)"/>`;
  const n=o.rows??5,q=o.q||58;for(let r=0;r<n;r++)for(let i=-1;i<W/q+1;i++){const x=i*q+(r%2)*q/2,y=hz-14-(n-1-r)*q*.72+(o.cheer?Math.abs(Math.sin(o.cheer*9+i*1.7+r))*-10:0);g+=`<g opacity="${.10+r*.035}"><circle cx="${x}" cy="${y-20}" r="${q*.26}" fill="#000"/><rect x="${x-q*.36}" y="${y-4}" width="${q*.72}" height="${q}" rx="${q*.3}" fill="#000"/></g>`}
  g+=`<rect y="${hz}" width="${W}" height="${H-hz}" fill="${o.grass||'#3f7d3d'}"/><path d="M0 ${hz} H${W}" stroke="${K}" stroke-width="7"/>`;
  for(let i=0;i<=8;i++){const x=W*(i/8),k=(x-W/2)*1.9+W/2;g+=`<path d="M${x} ${hz} L${k} ${H}" stroke="#fff" stroke-width="6" opacity=".38"/>`}return g}
if(typeof window!=='undefined')Object.assign(window,{K,st,ln,person,face,ball,stadium});
