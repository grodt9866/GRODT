import json
W=json.load(open('../words.json'));out=[];cur=[]
def flush():
    global cur
    if cur: out.append([cur[0][0],cur[-1][1],' '.join(w[2] for w in cur)]);cur=[]
for w in W:
    w=[w[0],w[1],w[2].replace('Spring -loaded','Spring-loaded')]
    if w[2]=='-loaded' and cur: cur[-1][2]+='-loaded';continue
    if cur and (len(' '.join(x[2] for x in cur)+' '+w[2])>20 or len(cur)>=4): flush()
    cur.append(w)
    if w[2][-1] in '.,?:!': flush()
flush()
for i,c in enumerate(out): c[1]=round(min(out[i+1][0]-.02 if i+1<len(out) else 99,c[1]+.35),2)
rep={'ring,':'ring?','the clutch.':'The clutch.','wall,':'wall?','symbol,':'symbol?','clicking,':'clicking?','tight.':'tight...','going,':'going...','up.':'up,','harder.':'harder,'}
for c in out:
    ws=c[2].split(' ');ws=[rep.get(x,x) for x in ws];c[2]=' '.join(ws)
    c[2]=c[2].replace('Springs','springs') if c[2].startswith('Springs squeeze') else c[2]
json.dump(out,open('caps.json','w'));print([c[2] for c in out])
m=[]
for c in out:
    if m and ' ' not in c[2] and m[-1][2][-1] not in '.?,!' : m[-1][2]+=' '+c[2];m[-1][1]=c[1]
    else: m.append(c)
for i in range(1,len(m)):
    if m[i-1][2][-1] in '.?' and m[i][2][0].islower(): m[i][2]=m[i][2][0].upper()+m[i][2][1:]
json.dump(m,open('caps.json','w'));print([c[2] for c in m])
