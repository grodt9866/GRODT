import json,sys
def mk(src,off,rep):
    W=json.load(open(src));out=[];cur=[]
    def flush():
        nonlocal cur
        if cur: out.append([round(cur[0][0]+off,2),round(cur[-1][1]+off,2),' '.join(w[2] for w in cur)]);cur=[]
    for w in W:
        if cur and (len(' '.join(x[2] for x in cur)+' '+w[2])>20 or len(cur)>=4): flush()
        cur.append(w)
        if w[2][-1] in '.,?:!': flush()
    flush()
    for i,c in enumerate(out): c[1]=round(min(out[i+1][0]-.02 if i+1<len(out) else 99,c[1]+.35),2)
    for c in out: c[2]=rep.get(c[2],c[2])
    return out
json.dump(mk('../yw0.json',0,{'hammer drill,':'Hammer drill,','or rotary hammer.':'or rotary hammer?'}),open('caps_yta.json','w'))
json.dump(mk('../yw1.json',0,{}),open('caps_ytb.json','w'))
print(json.load(open('caps_yta.json')),json.load(open('caps_ytb.json')))
