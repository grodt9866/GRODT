import json
W=json.load(open('../words.json'));out=[];cur=[]
def flush():
    global cur
    if cur: out.append([cur[0][0],cur[-1][1],' '.join(w[2] for w in cur)]);cur=[]
for w in W:
    if cur and (len(' '.join(x[2] for x in cur)+' '+w[2])>20 or len(cur)>=4): flush()
    cur.append(w)
    if w[2][-1] in '.,?': flush()
flush()
for i,c in enumerate(out): c[1]=round(min(out[i+1][0]-.02 if i+1<len(out) else 99,c[1]+.35),2)
for c in out: c[2]=c[2].replace('U,','U.').replace('bottom,','bottom...').replace('plunger','plunger,').replace('in,','in.').replace('drain.','drain...').replace('water sits','Water sits').replace('U,','U.').replace("that's","That's").replace('it,','it...').replace('the trap stays','The trap stays')
json.dump(out,open('caps.json','w'));print([c[2] for c in out])
