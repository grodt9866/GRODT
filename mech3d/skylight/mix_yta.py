import numpy as np,soundfile as sf,subprocess
from scipy.signal import butter,sosfilt,resample_poly
from scipy.ndimage import uniform_filter1d
sr=48000;DUR=7.9;n=int(DUR*sr);t=np.arange(n)/sr;rng=np.random.default_rng(3)
subprocess.run(['ffmpeg','-v','error','-y','-ss','10','-t',str(DUR),'-i','mus/wallpaper.mp3','-ac','2','-ar',str(sr),'/tmp/musa.wav'],check=True)
mu,_=sf.read('/tmp/musa.wav');mu=np.pad(mu[:n],((0,max(0,n-len(mu[:n]))),(0,0)))
v,vsr=sf.read('../yop.wav');v=resample_poly(v,2,1);v=np.pad(v[:n],(0,max(0,n-len(v[:n]))))
env=uniform_filter1d(np.abs(v),int(.15*sr));duck=uniform_filter1d(np.where(env>.01,.45,1.0),int(.25*sr))
bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
rn=bp(rng.standard_normal(n),250,5000)*.010*np.where(env>.01,.35,1.0)*np.clip(t/.3,0,1)
th=np.zeros(n)
for at,g in[(.25,.05),(2.92,.035)]:
    d=np.arange(int(1.6*sr))/sr;x=bp(rng.standard_normal(len(d)),250,900)*np.exp(-d*2.2)*(1-np.exp(-d*30));i=int(at*sr);j=min(n,i+len(x));th[i:j]+=g*x[:j-i]
th*=np.where(env>.01,.4,1.0)
music=mu*.13*(duck*np.clip(t/.8,0,1))[:,None]
o=music+(v+rn+th)[:,None];sf.write('premix_yta.wav',o,sr)
m=o.mean(1);fr=m[:len(m)//960*960].reshape(-1,960);db=10*np.log10((fr**2).mean(1)+1e-12);print('quiet10 under',round(10*np.log10((m**2).mean())-np.percentile(db,10),1))
