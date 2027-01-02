import soundfile as sf,numpy as np,sys
for i in range(3):
    a,sr=sf.read(f'raw3/n{i}.wav');H=int(.01*sr)
    e=np.array([np.sqrt((a[k:k+H]**2).mean()) for k in range(0,len(a),H)]);sil=e<.012
    out=[];k=0;runs=[]
    j=0
    while j<len(sil):
        if sil[j]:
            s=j
            while j<len(sil) and sil[j]: j+=1
            runs.append((s,j))
        else: j+=1
    pos=0;rng=np.random.default_rng(i)
    for s,e_ in runs:
        L=(e_-s)*.01
        if s==0 or e_>=len(sil) or L<0.42: continue
        keep=0.33+0.1*rng.random()
        c0=s*H+int((L-keep)/2*sr)*0; # cut from the middle
        mid=(s*H+e_*H)//2;half=int(keep*sr/2)
        out.append(a[pos:mid-half]);pos=mid+half-0  # drop middle
        # simple: drop middle section
        out[-1]=np.concatenate([out[-1],a[mid-half:mid-half]])
        pos_cut=(mid-half, mid+half)
        # keep keep seconds total: remove (L-keep)
        rem=int((L-keep)*sr);start=mid-rem//2
        out[-1]=a[pos if False else 0:0]
    # redo cleanly
    segs=[];pos=0
    for s,e_ in runs:
        L=(e_-s)*.01
        if s==0 or e_>=len(sil) or L<0.42: continue
        keep=0.33+0.1*rng.random();rem=int((L-keep)*sr);mid=(s+e_)*H//2;st=mid-rem//2
        segs.append(a[pos:st]);pos=st+rem
    segs.append(a[pos:])
    # trim tail/head silence
    y=np.concatenate(segs);nz=np.where(np.abs(y)>.01)[0];y=y[max(0,nz[0]-int(.03*sr)):nz[-1]+int(.15*sr)]
    sf.write(f'raw3/t{i}.wav',y,sr);print(i,len(a)/sr,'->',len(y)/sr)
