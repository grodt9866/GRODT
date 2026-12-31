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
fix={'hose.':'hose,','Run':'run','lint,':'lint...','lie,':'lie.','but a':'But a','hookup,':'hookup','gas works':"gas work's"}
for c in out:
    for a,b in fix.items(): c[2]=c[2].replace(a,b)
json.dump(out,open('caps.json','w'));print([c[2] for c in out])
