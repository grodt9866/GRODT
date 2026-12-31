import json,re,numpy as np,soundfile as sf,os
os.chdir('/tmp/R2')
from importlib.machinery import SourceFileLoader
S=SourceFileLoader('s','/tmp/R2/segs.py').load_module().S
SR=48000; keys=[k for k,_,_ in S]
chap={'c2c','c1a','c1d','h4','c2c','c3b','h7','c4c','c5x','h10','h12','c8d','v1','v2','v3'}
def build(INNER,KEEP,GAP,GAPC,OPEN0):
    out=[];SEG={};WT={};allw=[];t=None
    for i,k in enumerate(keys):
        x,sr=sf.read(f'raw/{k}.wav'); x=x if x.ndim==1 else x.mean(1); W=json.load(open(f'raw/{k}.words.json'))
        pieces=[];newW=[];cur=0.0;a=max(0,W[0]['start']-0.04);pos=a
        for j,w in enumerate(W):
            if j>0:
                gap=w['start']-W[j-1]['end']
                if gap>INNER:
                    ke=W[j-1]['end']+KEEP/2; pieces.append(x[int(pos*sr):int(ke*sr)]); cur+=ke-pos; pos=w['start']-KEEP/2
            newW.append((w,cur+(w['start']-pos),cur+(w['end']-pos)))
        b=min(len(x)/sr,W[-1]['end']+0.08); pieces.append(x[int(pos*sr):int(b*sr)])
        seg=np.concatenate(pieces); y=np.interp(np.arange(int(len(seg)*SR/sr))/SR,np.arange(len(seg))/sr,seg)
        start=OPEN0-newW[0][1] if k=='open' else t
        out.append((int(start*SR),y))
        SEG[k]=[round(start+newW[0][1],3),round(start+newW[-1][2],3)]
        d={}
        for w,s0,e0 in newW:
            tok=re.sub(r"[^a-z0-9']","",(w.get('word') or w.get('text')).lower()); d.setdefault(tok,[]).append(round(start+s0,3)); allw.append([round(start+s0,3),round(start+e0,3),(w.get('word') or w.get('text')),k])
        WT[k]=d
        if i+1<len(keys):
            nW=json.load(open(f'raw/{keys[i+1]}.words.json')); nlead=min(0.04,nW[0]['start'])
            t=SEG[k][1]+(GAPC if k in chap else GAP)-nlead
    DUR=round(SEG['end'][1]+8.4,2); vo=np.zeros(int((DUR+1)*SR))
    for p,y in out: vo[p:p+len(y)]+=y
    return vo,SEG,WT,allw,DUR
def metric(v):
    h=int(SR*.05);e=np.sqrt([np.mean(v[i:i+h]**2)+1e-12 for i in range(0,len(v)-h,h)]);on=e>.02
    gap=best=0;where=0
    for i,x in enumerate(on):
        gap=0 if x else gap+1
        if gap>best: best=gap;where=i*.05
    return best*.05,where
for params in [(0.5,0.4,0.45,0.55,0.3),(0.45,0.35,0.4,0.5,0.25),(0.4,0.3,0.35,0.45,0.2),(0.4,0.3,0.3,0.45,0.2),(0.4,0.3,0.3,0.4,0.2),(0.35,0.25,0.3,0.4,0.2)]:
    vo,SEG,WT,allw,DUR=build(*params)
    m=metric(vo[:int((SEG['end'][1]+0.05)*SR)]); print(params,'DUR',DUR,'metric',m,flush=True)
    if m[0]<=0.75: break
sf.write('vo.wav',vo,SR); json.dump({'SEG':SEG,'WT':WT,'W':allw,'DUR':DUR},open('timing.json','w'))
sf.write('vo_chk.wav',vo[:int((SEG['end'][1]+0.05)*SR)],SR)
print(SEG['open'],SEG['c1a'])
