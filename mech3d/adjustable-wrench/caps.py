import json
W=json.load(open('../words.json'));out=[];cur=[]
fix={'So,':'So','load,':'load?','it,':'it.','tooth.':'tooth.'}
def flush():
    global cur
    if cur: out.append([cur[0][0],cur[-1][1],' '.join(w[2] for w in cur)]);cur=[]
for w in W:
    w=[w[0],w[1],fix.get(w[2],w[2])]
    if cur and (len(' '.join(x[2] for x in cur)+' '+w[2])>20 or len(cur)>=4): flush()
    cur.append(w)
    if w[2][-1] in '.,?': flush()
flush()
k=1
while k<len(out):
    if len(out[k][2].split())==1 and out[k-1][2][-1] not in '.?,' and len(out[k-1][2]+out[k][2])<26:
        out[k-1]=[out[k-1][0],out[k][1],out[k-1][2]+' '+out[k][2]];out.pop(k)
    else:k+=1
for i in range(1,len(out)):
    if out[i-1][2][-1] in '.?' and out[i][2][0].islower(): out[i][2]=out[i][2][0].upper()+out[i][2][1:]
for i,c in enumerate(out): c[1]=round(min(out[i+1][0]-.02 if i+1<len(out) else 99,c[1]+.35),2)
out[-1][2]=out[-1][2] if out[-1][2].endswith('...') else out[-1][2].replace('jaw.','jaw...')
json.dump(out,open('caps.json','w'));print([c[2] for c in out])
