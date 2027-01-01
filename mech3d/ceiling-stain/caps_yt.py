import json
W=json.load(open('../words_yt.json'));out=[];cur=[]
def flush():
    global cur
    if cur: out.append([cur[0][0],cur[-1][1],' '.join(w[2] for w in cur)]);cur=[]
for w in W:
    if cur and (len(' '.join(x[2] for x in cur)+' '+w[2])>20 or len(cur)>=4): flush()
    cur.append(w)
    if w[2][-1] in '.,?': flush()
flush()
for i,c in enumerate(out): c[1]=round(min(out[i+1][0]-.02 if i+1<len(out) else 99,c[1]+.35),2)
fix={'Then prime?':'Then prime,','Then paint?':'then paint.','water drag ':'water dragged ','water drag':'water dragged','Fresh paint,':'Fresh paint.','Water -based':'Water-based','oil -based':'oil-based','A shellac or oil':'A shellac or oil-based','it can keep':'It can keep','-based stain':'stain-blocking','-blocking primer':'primer','Nope,':'Nope.','it and call a':'it, and call a','breaker and':'breaker, and'}
for c in out:
    for a,b in fix.items(): c[2]=c[2].replace(a,b)
json.dump(out,open('caps_yt.json','w'));print([c[2] for c in out])
