import json
W=json.load(open('../words.json'));out=[];ph=[];cur=[]
FIX={'or':'are','blades':"blade's",'wins':'winds'}
STOP={'a','the','and','of','to','it','so','sits','in','your','that','what','we\'ll','don\'t'}
for w in W:
    cur.append([w[0],w[1],FIX.get(w[2],w[2])])
    if w[2][-1] in '.,?': ph.append(cur);cur=[]
if cur: ph.append(cur)
def best(p):
    n=len(p);B=[0]+[1e9]*n;P=[0]*(n+1)
    for i in range(1,n+1):
        for k in (1,2,3):
            if i-k<0: continue
            last=p[i-1][2].lower().strip('.,?')
            c=B[i-k]+(5 if k==1 and n>1 else 0)+(4 if last in STOP and i<n else 0)+(1 if k==2 else 0)
            if c<B[i]: B[i]=c;P[i]=k
    r=[];i=n
    while i>0: r.append(p[i-P[i]:i]);i-=P[i]
    return r[::-1]
for p in ph:
    for c in best(p): out.append([c[0][0],c[-1][1],' '.join(x[2] for x in c).rstrip(',.')])
for i,c in enumerate(out): c[1]=round(min(out[i+1][0]-.02 if i+1<len(out) else 99,c[1]+.35),2)
json.dump(out,open('caps.json','w'));print([c[2] for c in out])
