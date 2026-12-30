import json
W=json.load(open('../words.json'));out=[];cur=[]
fix={'wins':'winds','Job.':'job.','jobe.':'job.','remember.':'remember...','though.':'though...','spring.':'spring.','is':'is'}
def flush():
    global cur
    if cur: out.append([cur[0][0],cur[-1][1],' '.join(w[2] for w in cur)]);cur=[]
for i,w in enumerate(W):
    w=[w[0],w[1],fix.get(w[2],w[2])]
    if cur and (len(' '.join(x[2] for x in cur)+' '+w[2])>20 or len(cur)>=4): flush()
    cur.append(w)
    if w[2][-1] in '.,?': flush()
flush()
for i,c in enumerate(out): c[1]=round(min(out[i+1][0]-.02 if i+1<len(out) else 99,c[1]+.35),2)
json.dump(out,open('caps.json','w'));print([c[2] for c in out])
