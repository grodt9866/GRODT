import json,re,sys
T=json.load(open('/tmp/R2/timing.json'))
fix={'Jamar':"Ja'Marr",'Gritty':'Griddy','gritty':'Griddy','Judy':'Jeudy','Rager':'Reagor','Rhaegar':'Reagor','Riegor':'Reagor','Stephon':'Stefon','Sims':'Simms','Torrey':'Torry','Ricky':'Rickey'}
W=sorted([[s,e,fix.get(tx.strip('.,?!'),tx.strip('.,?!')),k] for s,e,tx,k in T['W']])
M=[]
for w in W:
    if M and re.fullmatch(r'\d',M[-1][2]) and re.fullmatch(r'\d{3}',w[2]) and w[3]==M[-1][3]: M[-1]=[M[-1][0],w[1],M[-1][2]+','+w[2],w[3]]
    elif M and M[-1][2]=='4' and w[2]=='43': M[-1]=[M[-1][0],w[1],'4.43',w[3]]
    else: M.append(list(w))
keys=list(T['SEG'].keys()); byk={}
for w in M: byk.setdefault(w[3],[]).append(w)
caps=[[0.0,' ']]
for k in keys:
    ws=byk[k];j=0
    while j<len(ws):
        n=3 if len(ws)-j!=4 else 2;chunk=ws[j:j+n]
        for q in range(1,len(chunk)):
            if chunk[q][0]-chunk[q-1][1]>0.25 or re.search(r'\d',chunk[q][2]) and re.search(r'\d',chunk[q-1][2]): chunk=chunk[:q];break
        txt=[c[2].upper() for c in chunk]
        idx=next((q for q,x in enumerate(txt) if re.search(r'\d',x)),max(range(len(txt)),key=lambda q:len(txt[q])))
        txt[idx]='*'+txt[idx]+'*';caps.append([round(chunk[0][0],2),' '.join(txt)]);j+=len(chunk)
    caps.append([round(T['SEG'][k][1]+0.25,2),' '])
caps.sort(key=lambda c:c[0])
open(sys.argv[1],'w').write('const SEG='+json.dumps(T['SEG'])+';\nconst CAPS='+json.dumps(caps)+';\nconst DUR='+str(T['DUR'])+';\nconst WT='+json.dumps(T['WT'])+';\n')
print(T['DUR'])
