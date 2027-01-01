import json
fix={'nail\'s':"nail's",'mail':'nailed','-ounce':'ounce'}
O={'a':0,'b':10.5,'c':22.5,'d':34.8};out=[]
for k,o in O.items():
    W=json.load(open(f'ham/{k}.wav.json'));cur=[]
    def fl():
        global cur
        if cur: out.append([round(cur[0][0]+o,2),round(cur[-1][1]+o,2),' '.join(c[2] for c in cur)]);cur=[]
    for w in W:
        t=fix.get(w[2],w[2])
        cur.append([w[0],w[1],t]);s=' '.join(c[2] for c in cur)
        if t[-1] in '.,?' or len(cur)>=4 or len(s)>=15: fl()
    fl()
m=[]
for c in out:
    if m and len(c[2].split())==1 and c[0]-m[-1][1]<.3 and m[-1][2][-1] not in '.,?': m[-1]=[m[-1][0],c[1],m[-1][2]+' '+c[2]]
    else: m.append(c)
out=m
for a,b in zip(out,out[1:]):
    a[2]=a[2].rstrip('.,')
    if b[0]-a[1]<.35: a[1]=b[0]
out[-1][2]=out[-1][2].rstrip('.')
json.dump(out,open('caps.json','w'));print(out)
