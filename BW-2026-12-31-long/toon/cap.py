import json,re
L=json.load(open('/tmp/L/lines.json'));R=json.load(open('/tmp/L/relwords.json'))
keys=[k for k,_ in json.load(open('/tmp/L/segs.json'))];st={keys[i]:L[i]['start'] for i in range(len(L))}
fix={'Gritty':'Griddy','Judy':'Jeudy','Riegor':'Reagor','Stephon':'Stefon','Sims':'Simms','Torrey':'Torry','NextGen':'Next Gen','197':'97'}
W=sorted([[round(s+st[k],3),round(e+st[k],3),fix.get(tx,tx),k] for s,e,tx,k in R])
M=[]
for w in W:
    if M and re.fullmatch(r'\d',M[-1][2]) and re.fullmatch(r'\d{3}',w[2]) and w[3]==M[-1][3]: M[-1]=[M[-1][0],w[1],M[-1][2]+','+w[2],w[3]]
    elif M and M[-1][2]=='4' and w[2]=='43': M[-1]=[M[-1][0],w[1],'4.43',w[3]]
    else: M.append(list(w))
SEG={keys[i]:[L[i]['start'],L[i]['end']] for i in range(len(L))}
byk={}
for w in M: byk.setdefault(w[3],[]).append(w)
caps=[]
for k in keys:
    ws=byk[k];j=0
    while j<len(ws):
        n=3 if len(ws)-j!=4 else 2;chunk=ws[j:j+n]
        for q in range(1,len(chunk)):
            if chunk[q][0]-chunk[q-1][1]>0.25 or re.search(r'\d',chunk[q][2]) and re.search(r'\d',chunk[q-1][2]): chunk=chunk[:q];break
        txt=[c[2].upper() for c in chunk]
        idx=next((q for q,x in enumerate(txt) if re.search(r'\d',x)),max(range(len(txt)),key=lambda q:len(txt[q])))
        txt[idx]='*'+txt[idx]+'*';caps.append([round(chunk[0][0],2),' '.join(txt)]);j+=len(chunk)
    if k=='peak': caps.append([round(SEG['tease'][0]-0.42,2),' '])
caps.append([round(L[-1]['end']+0.2,2),' '])
caps.sort(key=lambda c:c[0])
DUR=round(L[-1]['end']+8.4,2)
open('/tmp/R/data.js','w').write('const SEG='+json.dumps(SEG)+';\nconst CAPS='+json.dumps(caps)+';\nconst DUR='+str(DUR)+';\n')
print(SEG['c1a'],DUR)
