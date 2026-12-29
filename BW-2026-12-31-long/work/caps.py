import json,re
U={'zero':0,'oh':0,'one':1,'two':2,'three':3,'four':4,'five':5,'six':6,'seven':7,'eight':8,'nine':9,'ten':10,'eleven':11,'twelve':12,'thirteen':13,'fourteen':14,'fifteen':15,'sixteen':16,'seventeen':17,'eighteen':18,'nineteen':19}
T={'twenty':20,'thirty':30,'forty':40,'fifty':50,'sixty':60,'seventy':70,'eighty':80,'ninety':90}
ORD={'first':1,'second':2,'third':3,'fourth':4,'fifth':5,'sixth':6,'seventh':7,'eighth':8,'ninth':9}
SC={'hundred':100,'thousand':1000,'million':10**6}
def val(tok):
    """value of a single token like 'forty-two', 'twenty-seventh'; returns (n, ordinal) or None"""
    parts=tok.split('-'); n=0; ordn=False
    for p in parts:
        if p in U: n+=U[p]
        elif p in T: n+=T[p]
        elif p in ORD: n+=ORD[p]; ordn=True
        else: return None
    return n,ordn
def core(w): return re.sub(r"[^a-z\-]","",w.lower())
def isnum(w):
    c=core(w); return c and (val(c) is not None or c in SC or c=='point')
YEAR=[False]
def parse(ws):
    toks=[core(w) for w in ws]; 
    if 'point' in toks:
        i=toks.index('point'); a=parse(ws[:i])[0]; dec=''.join(str(val(t)[0]) for t in toks[i+1:]); return a+'.'+dec, False
    ordn=any(val(t) and val(t)[1] for t in toks if t not in SC)
    if any(t in SC for t in toks):
        total=0;cur=0
        for t in toks:
            if t in SC:
                cur=max(cur,1)*SC[t]
                if SC[t]>=1000: total+=cur;cur=0
            else: cur+=val(t)[0]
        n=total+cur
        if toks[-1]=='million': return f"{n//10**6} million", ordn
        return (f"{n:,}" if n>=1000 and not YEAR[0] else str(n)), ordn
    return ''.join(str(val(t)[0]) for t in toks), ordn
def convert(words):
    m=[]
    for w,t in words:
        if m and re.fullmatch(r'[A-Z]',m[-1][0]) and re.fullmatch(r'[A-Z][.,?!:;]*',w): m[-1]=(m[-1][0]+w,m[-1][1])
        else: m.append((w,t))
    words=m
    out=[];i=0
    while i<len(words):
        w,t=words[i]
        if isnum(w) and core(w)!='point':
            j=i
            while True:
                while j<len(words) and isnum(words[j][0]) and not re.search(r'[.,?!:;]$',words[j][0]):
                    j+=1
                    v=val(core(words[j-1][0]))
                    if v and v[1]: break   # an ordinal ends a number ('first nine' is 1st + 9, never 19th)
                else:
                    if j<len(words) and isnum(words[j][0]):
                        # 'one thousand, eight hundred' keeps going after a comma on 'thousand'
                        if core(words[j][0])=='thousand' and words[j][0].endswith(',') and j+1<len(words) and isnum(words[j+1][0]) and core(words[j+1][0])!='point':
                            j+=1; continue
                        j+=1
                    elif j<len(words) and core(words[j][0])=='and' and j>i and core(words[j-1][0]) in SC and j+1<len(words) and isnum(words[j+1][0]) and core(words[j+1][0]) not in SC:
                        j+=1; continue   # 'a hundred and seven', 'one thousand and five'
                break
            run=words[i:j]
            score=len(out)>=2 and core(out[-1][0]) in ('to','and') and re.search(r'\d',out[-2][0]) is not None
            if len(run)==1 and val(core(run[0][0])) and val(core(run[0][0]))[0]<=10 and not (i>0 and core(words[i-1][0])=='minus') and not score:
                out.append((w,t)); i+=1; continue
            if core(run[0][0]) in SC and out and core(out[-1][0])=='a': t=out[-1][1]; out.pop()
            YEAR[0]= i>0 and core(words[i-1][0]) in ('in','since');
            s,o=parse([x[0] for x in run if core(x[0])!='and']); tail=re.findall(r'[.,?!:;]+$',run[-1][0]); 
            if o: s+= {1:'st',2:'nd',3:'rd'}.get(int(s[-1]) if s[-1].isdigit() and not s.endswith(('11','12','13')) else 0,'th')
            pre='−' if i>0 and core(words[i-1][0])=='minus' else ''
            if pre: out.pop()
            out.append((pre+s+(tail[0] if tail else ''),t)); i=j
        else:
            c=core(w); ps=c.split('-')
            k=0
            while k<len(ps)-1 and (ps[k] in U or ps[k] in T): k+=1
            if '-' in c and k>0 and k<len(ps) and ps[k] not in ('niners',) and val('-'.join(ps[:k])) and val('-'.join(ps[:k]))[0]>10:
                n=val('-'.join(ps[:k]))[0]; rest='-'.join(ps[k:]); tail=re.findall(r'[.,?!:;]+$',w)
                out.append((f"{n}-{rest}"+(tail[0] if tail else ''),t))
            else: out.append((w,t))
            i+=1
    return out
STOP=set('a the to of and in for an at on his he by with as or'.split())
def chunks(timing):
    W=timing['words']; lines=timing['lines']; C=[]
    for L in lines:
        ws=[(w['w'],w['t']) for w in W if w['line']==L['i']]
        ws=convert(ws)
        # sentences
        sent=[];cur=[]
        for w in ws:
            cur.append(w)
            if re.search(r'[.?!:;,]$',w[0]): sent.append(cur);cur=[]
        if cur: sent.append(cur)
        for snt in sent:
            k=0
            while k<len(snt):
                n=min(3,len(snt)-k)
                if len(snt)-k==4: n=2
                while n>1 and core(snt[k+n-1][0]) in STOP and k+n<len(snt): n-=1
                C.append({'t':snt[k][1],'ws':[[re.sub(r'[,;:]$','',x[0]),x[1]] for x in snt[k:k+n]],'li':L['i']}); k+=n
    for i,c in enumerate(C):
        nxt=C[i+1]['t'] if i+1<len(C) else 1e9
        c['end']=min(nxt, lines[c['li']]['end']+0.25)
    return C
if __name__=='__main__':
    t=json.load(open('vo10/timing.json')); C=chunks(t)
    print(' | '.join(' '.join(w[0] for w in c['ws']) for c in C[:140]))
    json.dump(C,open('caps.json','w'))
