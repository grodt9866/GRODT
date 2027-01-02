import sys,numpy as np,soundfile as sf
for f in sys.argv[1:]:
    x,sr=sf.read(f);fr=int(.04*sr);P=[]
    for i in range(0,len(x)-fr,fr//2):
        s=x[i:i+fr];
        if np.sqrt((s**2).mean())<.02:continue
        s=s-s.mean();c=np.correlate(s,s,'full')[fr-1:];lo,hi=int(sr/300),int(sr/70);k=lo+np.argmax(c[lo:hi])
        if c[k]>.3*c[0]:P.append(sr/k)
    print(f,'median Hz',round(float(np.median(P)),1))
