import json
W=json.load(open('../words.json'));out=[];cur=[]
fix={'hammer,':'hammer.','drill,':'Drill,','air,':'air.','Next,':'Next:'}
def flush():
    global cur
    if cur: out.append([cur[0][0],cur[-1][1],' '.join(w[2] for w in cur)]);cur=[]
for i,w in enumerate(W):
    w=[w[0],w[1],w[2]]
    if cur and (len(' '.join(x[2] for x in cur)+' '+w[2])>20 or len(cur)>=4): flush()
    cur.append(w)
    if w[2][-1] in '.,?:!': flush()
flush()
for i,c in enumerate(out): c[1]=round(min(out[i+1][0]-.02 if i+1<len(out) else 99,c[1]+.35),2)
rep={'drill,':'drill and hammer,','and hammer,':'','Drill,':'Drill,','Rotary hammer.':'Rotary hammer.','Rotary hammer,':'Rotary hammer.','drill only?':'Drill only?','silica,':'silica:','Next,':'Next:','air, then a':'air. Then a','then a loose':'Then a loose','trapped air,':'trapped air.','Next,':'Next:','then a loose piston.':'Then a loose piston.','hits a minute while':'hits a minute, while'}
for c in out: c[2]=rep.get(c[2],c[2])
json.dump(out,open('caps.json','w'));print([c[2] for c in out])
