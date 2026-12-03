import json,re,difflib
from num2words import num2words
d=json.load(open("audio/timing.json")); ch=json.load(open("chapters.json"))
NUMW="zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand point percent".split()
UNITS={w:i for i,w in enumerate("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split())}
TENS={w:10*(i+2) for i,w in enumerate("twenty thirty forty fifty sixty seventy eighty ninety".split())}
def norm(s): return re.sub(r"[^a-z0-9]","",s.lower())
def spoken(s): # whisper token -> list of spoken words
    s2=s.replace(",","").strip()
    m=re.fullmatch(r"[-.]?(\d+(\.\d+)?)%?[.,?!]?",s2.strip(".?!,"))
    if re.search(r"\d",s2):
        core=re.sub(r"[^\d.]","",s2).strip(".")
        try:
            if "." in core:a,b=core.split(".",1);out=num2words(int(a)).split()+["point"]+[num2words(int(c)) for c in b]
            else:out=num2words(int(core)).replace(",","").split()
            out=[x for o in out for x in o.split("-") if x!="and"]
            if "%" in s2: out.append("percent")
            return out
        except: pass
    return [x for x in re.split(r"[\s-]+",s.lower()) if norm(x)]
# whisper flat spoken stream with times
WS=[]
for w in d["words"]:
    if w[2]-w[1]<=0.001 and WS and abs(w[1]-WS[-1][2])<0.05 and False: pass
    sp=spoken(w[0]); n=len(sp)
    for i,x in enumerate(sp):
        a=w[1]+(w[2]-w[1])*i/n; b=w[1]+(w[2]-w[1])*(i+1)/n
        WS.append([norm(x),a,b,w[3]])
# script tokens per chapter, with display grouping of number runs
def to_num(run):
    # run: list of words (lowercase, no hyphens split already)
    if "point" in run:
        i=run.index("point");a=to_num(run[:i]);dec="".join(str(UNITS.get(x,"")) for x in run[i+1:]);return f"{a}.{dec}"
    total=0;cur=0
    for x in run:
        if x in UNITS:cur+=UNITS[x]
        elif x in TENS:cur+=TENS[x]
        elif x=="hundred":cur=(cur or 1)*100
        elif x=="thousand":total+=(cur or 1)*1000;cur=0
        elif x=="a":cur=cur
    v=total+cur
    return f"{v:,}"
out={"cap":[],"sp":[]}
for k,c in enumerate(ch):
    raw=c["text"].replace("—"," ")
    toks=raw.split()
    # spoken script tokens
    SP=[]  # (word, display_index)
    disp=[]
    i=0
    while i<len(toks):
        t=toks[i]; base=t.strip(".,?!:;\"").lower()
        parts=base.split("-")
        # number run?
        if all(p in NUMW or (p=="a" and i+1<len(toks) and toks[i+1].strip(".,").lower()=="hundred") for p in parts) and base not in ("point","percent","a") :
            run=[];j=i;punct=""
            while j<len(toks):
                b=toks[j].strip(".,?!:;\"").lower();ps=b.split("-")
                ok=all(p in NUMW for p in ps) or (b=="a" and j+1<len(toks) and toks[j+1].strip(".,").lower()=="hundred")
                if not ok or (run and b in("one",) and False):break
                if run and toks[j-1][-1] in ".,?!:;":break
                run+=ps;punct=toks[j][-1] if toks[j][-1] in ".,?!:;" else "";j+=1
            # pitch pattern X-twelve
            if len(parts)==2 and parts[1]=="twelve" and parts[0] in UNITS: txt=f"{UNITS[parts[0]]}/12";run=parts;j=i+1;punct=t[-1] if t[-1] in ".,?!" else ""
            else:
                if run[-1]=="percent": txt=to_num(run[:-1])+"%"
                elif len(run)==1 and run[0] in UNITS and UNITS[run[0]]<10: txt=t.split("-")[0].strip('.,?!:;"')
                else: txt=to_num(run)
                if txt in("0",""):txt=" ".join(run)
            di=len(disp);disp.append(txt+punct)
            for p in run: SP.append((p,di))
            i=j;continue
        di=len(disp);disp.append(t.replace("“","").strip('"'))
        for p in re.split(r"[\s-]+",t.lower()):
            if norm(p):SP.append((norm(p),di))
        i+=1
    ws=[w for w in WS if w[3]==k]
    sm=difflib.SequenceMatcher(None,[s[0] for s in SP],[w[0] for w in ws],autojunk=False)
    tt=[None]*len(SP)
    for a,b,n in sm.get_matching_blocks():
        for x in range(n): tt[a+x]=(ws[b+x][1],ws[b+x][2])
    # interpolate
    c0,c1=d["chapters"][k][1],d["chapters"][k][2]
    known=[(i,v) for i,v in enumerate(tt) if v]
    for i in range(len(tt)):
        if tt[i] is None:
            prev=max([x for x in known if x[0]<i],default=(-1,(c0,c0)),key=lambda x:x[0]);nxt=min([x for x in known if x[0]>i],default=(len(tt),(c1,c1)),key=lambda x:x[0])
            f=(i-prev[0])/(nxt[0]-prev[0]);a=prev[1][1]+(nxt[1][0]-prev[1][1])*f;tt[i]=(a,a+.15)
    for i,(w,di) in enumerate(SP): out["sp"].append([w,round(tt[i][0],3),round(tt[i][1],3),k])
    # merge "a" + "100..." into one display token
    for di in range(len(disp)-1):
        if disp[di].lower()=="a" and re.match(r"^\d",disp[di+1]) and any(w=="hundred" for w,dd in SP if dd==di+1):
            SP=[(w,di+1 if dd==di else dd) for w,dd in SP]; disp[di]=""
    for di,txt in enumerate(disp):
        if not txt: continue
        idx=[i for i,(w,dd) in enumerate(SP) if dd==di]
        if not idx: continue
        out["cap"].append([txt,round(tt[idx[0]][0],3),round(tt[idx[-1]][1],3),k])
    print(k,"matched",sum(n for a,b,n in sm.get_matching_blocks()),"/",len(SP))
d2=dict(d);d2["words"]=out["sp"];d2["cap"]=out["cap"]
json.dump(d2,open("audio/timing2.json","w"))
print(" ".join(c[0] for c in out["cap"] if c[3]==3)[:700])
