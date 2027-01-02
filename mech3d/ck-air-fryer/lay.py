import soundfile as sf,numpy as np,json,re
from words_raw import W
sr=48000;from scipy.signal import resample_poly
# clip, from, to, place at
plan=[];t=0
def seg(c,a,b,gap):
    global t
    t+=gap;plan.append((c,a,b,t));t+=b-a
seg(1,.07,4.60,0);seg(1,4.60,10.15,.15)
seg(2,0,2.65,.45);seg(2,2.65,9.0,.15);seg(2,9.0,11.85,.35);seg(2,11.85,15.95,.15)
seg(3,0,1.15,.5);seg(3,1.15,6.1,.05);seg(3,6.1,11.35,.35);seg(3,11.35,16.3,.4)
seg(4,0,2.5,.7);seg(4,2.5,5.8,.1);seg(4,5.8,9.4,.25);seg(4,9.4,13.3,.35);seg(4,13.3,16.65,.3);seg(4,16.65,20.0,.35)
DUR=round(t+1.9,2);v=np.zeros(int(DUR*sr));cl={i:resample_poly(sf.read(f'v{i}.wav')[0],2,1) for i in W};ws=[]
for c,a,b,at in plan:
    x=cl[c][int(a*sr):int(b*sr)].copy();f=int(.012*sr);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);i=int(at*sr);v[i:i+len(x)]+=x
    for w in W[c].split():
        s,q=w.rsplit(':',1);p,e=[int(z)/1000 for z in q.split('-')]
        if a<=p<b: ws.append([round(at+p-a,2),round(at+min(e,b)-a,2),s])
sf.write('vo.wav',v,sr);json.dump(ws,open('words.json','w'))
caps=[];cur=[]
for i,w in enumerate(ws):
    cur.append(w);s=' '.join(z[2] for z in cur);nx=ws[i+1] if i+1<len(ws) else None
    if re.search(r'[.?!,]$',w[2]) and len(s)>7 or re.search(r'[.?!]$',w[2]) or (nx and len(s+nx[2])>33) or not nx:
        caps.append([cur[0][0],(min(nx[0]-.02,w[1]+.5) if nx else w[1]+.5),s]);cur=[]
json.dump(caps,open('caps.json','w'));print(DUR);print(' '.join(f"{w[2]}@{w[0]}" for w in ws));print(len(ws)/63)
for c in caps: print(c)
