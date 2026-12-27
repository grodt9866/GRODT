s=open('/tmp/bw/eli/scene.html').read()
A='/home/runner/work/GRODT/GRODT/brands/benchwarmer/assets/'
def R(a,b):
    global s
    assert a in s,a[:70]; s=s.replace(a,b,1)
R('file:///usr/share/fonts/opentype/inter/Inter-ExtraBold.otf','file://'+A+'Inter-ExtraBold.otf')
R('file:///usr/share/fonts/opentype/inter/Inter-Bold.otf','file://'+A+'Inter-Bold.otf')
R('HALL OF FAMER, OR TWO GREAT NIGHTS? · ANSWER AT THE END','GREATEST EXIT, OR BIGGEST WHAT-IF?')
R("const STOPS=['BORN','OLE MISS','DRAFT','ROOKIE','THE RUN','THE PEAK','OTHER ELI','THE END','VERDICT'];","const STOPS=['WICHITA','OKLAHOMA ST','DRAFT','ROOKIE','THE LIONS','2,053','THE EXIT','AFTER','VERDICT'];")
R("const hs=x=>/GIANTS|OLE MISS|WINS/.test(x[0]);","const hs=x=>/^LIONS$|OKLAHOMA ST|^WINS$/.test(x[0]);")
R('<div id="flash"></div>','<div id="flash"></div><div id="cutblk" style="position:absolute;inset:0;background:#000;z-index:90;display:none"></div>')
R("function seek(t){\n","function seek(t){\n  $('cutblk').style.display=(t>LN[0].end-0.04&&t<LN[1].start-0.02)?'block':'none';\n")
a=s.index('const DR=['); b=s.index('B.hookboard=')
s=s[:a]+open('draft.js').read()+s[b:]
a=s.index('const PLAYS={'); b=s.index('const YD=20')
s=s[:a]+open('plays.js').read()+'\n'+s[b:]
R('c.innerHTML=`<circle r="${o===1?72:52}"','c.innerHTML=`<circle r="${o===1?92:56}"')
R('<circle r="${o===1?19:14}" cy="-6"','<circle r="${o===1?24:14}" cy="-8"')
R("  pt=Math.min(pt,4);\n","  if(s.tease){pt=Math.min(4,(P.tease0??1.2)+lt*1.7)}\n  pt=Math.min(pt,4);if(P.cutAt!=null)pt=Math.min(pt,P.cutAt);\n")
R("d.querySelector('.bug').style.opacity=pt>=tEnd?0:1;if(pt>=tEnd){","d.querySelector('.bug').style.opacity=(pt>=tEnd&&P.cutAt==null)?0:1;if(pt>=tEnd&&P.cutAt==null){")
R("if(P.qbk&&pt<bl.throwAt){[bx,by]=keyAt(P.qbk,pt);bx+=0.8}","if(P.qbk&&pt<bl.throwAt){[bx,by]=keyAt(P.qbk,pt);bx+=0.8;if(P.hold&&pt<P.hold){[bx,by]=keyAt(P.o[0][1],pt);bx+=0.5}}")
R('const U={};','const U={};U.draft=UDRAFT;')

R("$('qh').style.display=(b.ch===0&&t>=3&&!['question','vs','title'].includes(b.spec.k))?'block':'none';","$('qh').style.display='none';")
R("$('cutblk').style.display=(t>LN[0].end-0.04&&t<LN[1].start-0.02)?'block':'none';","")
R("p.b.forEach(([anc,spec],j)=>{let t=LN[i].start;","p.b.forEach(([anc,spec],j)=>{let t=(i===1&&!anc)?LN[0].end+0.01:LN[i].start;")
R("if(MAIN[k].t-MAIN[k-1].t<2.2&&MAIN[k].li===MAIN[k-1].li)","if(MAIN[k].t-MAIN[k-1].t<2.2&&MAIN[k].li===MAIN[k-1].li&&!MAIN[k].spec.tease&&!MAIN[k-1].spec.tease)")
R("if(s.tease){pt=Math.min(4,(P.tease0??1.2)+lt*1.7)}","if(s.tease){pt=Math.min(P.teaseMax??3.3,(P.tease0??1.2)+lt*1.7)}")
R("const pre=(lt<sn&&!P.loop)?","if(s.tease){const hp=keyAt(P.qbk,pt);c=[0,hp[0]+1.5,hp[1],1.3]}\n  const pre=(lt<sn&&!P.loop&&!s.tease)?")
R("const ang=(lt<sn&&!P.loop)?60:(lt<ce?36:28)","const ang=P.ang??(s.tease?34:((lt<sn&&!P.loop)?60:(lt<ce?36:28)))")
R("if(pt>=tEnd&&P.cutAt==null){","if(pt>=tEnd&&P.cutAt==null&&!s.tease){")
R("U.count=(d,s,lt,b)=>{const n=d.querySelector('.n');counter(n,s.n,lt,s.dec,s.pre,s.suf);n.style.transform=`scale(${lt<0.9?1:1+0.18*Math.max(0,1-(lt-0.9)/0.25)})`};",
  "U.count=(d,s,lt,b)=>{const n=d.querySelector('.n');counter(n,s.n,lt,s.dec,s.pre,s.suf,0.45);n.style.transform=`scale(${lt<0.45?1:1+0.18*Math.max(0,1-(lt-0.45)/0.25)})`};")
R("const l=lt-i*0.35;el.style.opacity=l<0?0:1;el.style.transform=`translateY(${(1-eo(l/0.35))*80}px)`;counter(el.querySelector('.n'),it[0],Math.max(0,l),it[2],it[3],it[4],0.8)",
  "const l=lt-i*0.25;el.style.opacity=l<0?0:1;el.style.transform=`translateY(${(1-eo(l/0.25))*80}px)`;counter(el.querySelector('.n'),it[0],Math.max(0,l),it[2],it[3],it[4],0.45)")
R("const at=s.at?s.at[i]:i*0.5;el.style.opacity=lt<at?0:1;const l=Math.max(0,lt-at);const u=eo(l/1.1);",
  "if(s.atw&&!s._at&&b){let f=b.t-0.06;s._at=s.atw.map((w,k)=>{const tw=wordTime(b.li,w,k?f+0.01:f);if(tw==null)return null;f=tw;return Math.max(0,tw-b.t-0.25)});s._at=s._at.map((x,k)=>x==null?k*0.3:x)}const at=s._at?s._at[i]:s.at?s.at[i]:i*0.3;el.style.opacity=lt<at?0:1;const l=Math.max(0,lt-at);const u=eo(l/0.45);")
R("const t0=s.at?Math.max(...s.at)+1.2:1.3;","const t0=(s._at||s.at)?Math.max(...(s._at||s.at))+0.7:1.0;")
R("style=\"top:${s.items.length>3?195+i*100:","style=\"top:${s.items.length>5?175+i*84:s.items.length>3?195+i*100:")
R("${s.items.length>3?'height:90px;font-size:56px;':''}","${s.items.length>5?'height:76px;font-size:50px;':s.items.length>3?'height:90px;font-size:56px;':''}")
R('<span class="pk">QB${i+1}</span>','<span class="pk">${(s.labels&&s.labels[i])||("QB"+(i+1))}</span>')

a=s.index("U.draft=(d,s,lt,b)=>{const T=b.t+lt;"); b=s.index("function keyAt")
s=s[:a]+s[b:]
R('.vsc.sm .it{font-size:34px;margin:9px 0;padding:7px 22px}','.vsc.sm .it{font-size:42px;margin:7px 0;padding:5px 22px}')
R("if(s.tease){const hp=keyAt(P.qbk,pt);c=[0,hp[0]+1.5,hp[1],1.3]}","if(P.tmap&&!s.tease){const K=[[0,0]].concat(P.tmap.map(([w,v])=>{const tw=wordTime(b.li,w,b.t);return [tw==null?dur*0.7:tw-b.t,v]}));pt=K[K.length-1][1];for(let i=1;i<K.length;i++){if(lt<=K[i][0]){const u=(lt-K[i-1][0])/Math.max(0.01,K[i][0]-K[i-1][0]);pt=lerp(K[i-1][1],K[i][1],clamp(u,0,1));break}}if(P.cutAt!=null)pt=Math.min(pt,P.cutAt);{let c2=ck[0];for(let i=1;i<ck.length;i++){if(pt<=ck[i][0]){const u=eio((pt-ck[i-1][0])/(ck[i][0]-ck[i-1][0]));c2=[0,lerp(ck[i-1][1],ck[i][1],u),lerp(ck[i-1][2],ck[i][2],u),lerp(ck[i-1][3],ck[i][3],u)];break}c2=ck[i]}c=c2}}\n  if(s.tease){const hp=keyAt(P.qbk,pt);c=[0,hp[0]+4,hp[1]-1,1.45]}")
R("const pre=(lt<sn&&!P.loop&&!s.tease)?","const pre=(lt<sn&&!P.loop&&!s.tease&&!P.nopre)?")
R("const ang=P.ang??(s.tease?34:","const ang=s.tease?34:(P.ang??(")
R("(lt<ce?36:28)))","(lt<ce?36:28))))")
R("zf=(lt<sn&&!P.loop)?0.8:(lt<ce?1:1.3)","zf=s.tease?1.15:P.nopre?1:(lt<sn&&!P.loop)?0.8:(lt<ce?1:1.3)")
R("  d._flash=pt>=tEnd&&pt<tEnd+0.15};","  d._flash=false};")
R("st.querySelector('span').style.transform=`scale(${lerp(2.4,1,eo(l/0.15))}) rotate(-4deg)`","st.querySelector('span').style.fontSize='78px';st.querySelector('span').style.transform=`scale(${lerp(1.3,1,eo(l/0.15))}) rotate(-3deg)`")
R("counter(n,s.n,lt,s.dec,s.pre,s.suf,0.45);n.style.transform=`scale(${lt<0.45?1:1+0.18*Math.max(0,1-(lt-0.45)/0.25)})`","counter(n,s.n,lt,s.dec,s.pre,s.suf,0.22);n.style.transform=`scale(${lt<0.22?lerp(0.85,1,lt/0.22):1+0.12*Math.max(0,1-(lt-0.22)/0.25)})`")
R("counter(el.querySelector('.n'),it[0],Math.max(0,l),it[2],it[3],it[4],0.45)","counter(el.querySelector('.n'),it[0],Math.max(0,l),it[2],it[3],it[4],0.22)")
R("return Math.max(0,tw-b.t-0.25)","return Math.max(0,tw-b.t-0.6)")
R("const u=eo(l/0.45);","const u=eo(l/0.25);")
R("el.style.width=(320+1180*(it[1]/mx)*u)+'px'","el.style.width=(620+880*(it[1]/mx)*u)+'px'")
R("const l=lt-0.3-i*1.0;g.style.opacity","const l=lt-0.05-i*1.0;g.style.opacity")

open('scene.html','w').write(s);print('scene ok')
