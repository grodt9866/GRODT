import json
W=json.load(open('../words.json'));out=[];cur=[]
fix={'budge.':'budge...','line,':'line?','fitting,':'fitting?','round,':'round.','fixed,':'fixed.','pipe,':'pipe.','steel,':'steel.','chrome,':'Chrome?','Chrome,':'Chrome?','crime':'Crime','back,':'back.'}
def flush():
    global cur
    if cur: out.append([cur[0][0],cur[-1][1],' '.join(w[2] for w in cur)]);cur=[]
for w in W:
    w=[w[0],w[1],fix.get(w[2],w[2])]
    if cur and (len(' '.join(x[2] for x in cur)+' '+w[2])>20 or len(cur)>=4): flush()
    cur.append(w)
    if w[2][-1] in '.,?': flush()
flush()
for i in range(1,len(out)):
    if out[i-1][2][-1] in '.?' and out[i][2][0].islower(): out[i][2]=out[i][2][0].upper()+out[i][2][1:]
for i,c in enumerate(out): c[1]=round(min(out[i+1][0]-.02 if i+1<len(out) else 99,c[1]+.35),2)
for c in out:
    if c[2].startswith('And the grip'):c[2]='and the grip lets'
for c in out:
    c[2]=c[2].replace('stuck fitting.','stuck fitting,').replace('And this pipe','and this pipe')
json.dump(out,open('caps.json','w'));print([c[2] for c in out])
