const DR=[[1,'JOE BURROW','QB · LSU','CIN','burrow'],[12,'HENRY RUGGS','WR','LV','ruggs'],[15,'JERRY JEUDY','WR','DEN','jerry'],[17,'CEEDEE LAMB','WR','DAL','ceedee'],[21,'JALEN REAGOR','WR','PHI','jalen'],[22,'JUSTIN JEFFERSON','WR','MIN','minnesota']];
B.draft=s=>mk(`<div class="kick" style="top:28px">2020 NFL DRAFT · ROUND 1</div><div class="board" style="position:absolute;left:0;top:0;width:1920px;height:850px">
 ${DR.map((q,i)=>`<div class="row d${i}" style="top:${130+i*112}px;height:96px;font-size:54px;${i==5?'border-color:#FF762E;background:#2a1a10;':''}"><span class="pk"${i==5?' style="color:#FF762E"':''}>PICK ${q[0]}</span><span class="nm"${i==5?' style="color:#FF762E"':''}>${q[1]}</span><span class="tm" style="margin-right:30px">${q[2]}</span><span class="tm">${q[3]}</span></div>`).join('')}</div>`);
var UDRAFT=(d,s,lt,b)=>{const T=b.t+lt;
  DR.forEach((q,i)=>{const e=d.querySelector('.d'+i);
   const live=(s.stage===1&&i===0)||(s.stage===2&&i>=1&&i<=4)||(s.stage===3&&i===5);
   const shown=(s.stage===2&&i===0)||(s.stage===3&&i<5);
   if(live){const tw=wordTime(b.li,q[4],LN[b.li].start);const l=T-(tw==null?b.t+0.6+i*0.8:tw-0.15);e.style.opacity=l<0?0.15:1;e.style.transform=`translateX(${l<0?0:(1-eo(l/0.25))*-250}px) scale(${i==5&&l>=0?lerp(1.14,1.04,eo(l/0.3)):1})`;if(i==5)d._flash=l>=0&&l<0.15}
   else{e.style.opacity=shown?1:0.15;e.style.transform='none'}});
  d.querySelector('.board').style.transform=`translateY(${-8*Math.sin(lt*0.5)}px)`};
