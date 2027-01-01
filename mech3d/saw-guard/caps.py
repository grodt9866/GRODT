import json
W=json.load(open('../words.json'));out=[];cur=[]
fix={'wins':'winds'}
def flush():
    global cur
    if cur: out.append([cur[0][0],cur[-1][1],' '.join(w[2] for w in cur)]);cur=[]
for i,w in enumerate(W):
    w=[w[0],w[1],fix.get(w[2],w[2])]
    if cur and (len(' '.join(x[2] for x in cur)+' '+w[2])>17 or len(cur)>=3): flush()
    cur.append(w)
    if w[2][-1] in '.,?': flush()
flush()
m=[]
for c in out:
    if m and len(c[2].split())==1 and len(m[-1][2].split())<3 and len(m[-1][2])+len(c[2])<=18: m[-1]=[m[-1][0],c[1],m[-1][2]+' '+c[2]]
    else: m.append(c)
out=m
for i,c in enumerate(out): c[1]=round(min(out[i+1][0]-.02 if i+1<len(out) else 99,c[1]+.35),2)
for c in out:
    c[2]=c[2].replace('drops so','drops, so').replace('five','five')
for i,x in enumerate(out):
    x[2]={'but skin conducts':'But skin conducts','changes it,':'changes it.','and watch out for':'And watch out for','blade is too,':'blade is too.','still cheaper than a':'Still cheaper than a','electricity and so':'electricity, and so','this thin wire burns':'and this wire burns','a spring and that':'a spring, and that','They bite in and':'They bite in, and','The brake is toast':'The brake is toast,'}.get(x[2],x[2])
json.dump(out,open('caps.json','w'));print([c[2] for c in out])
