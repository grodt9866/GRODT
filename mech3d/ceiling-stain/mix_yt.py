import numpy as np,soundfile as sf,subprocess
from scipy.signal import butter,sosfilt,resample_poly
from scipy.ndimage import uniform_filter1d
sr=48000;DUR=45.3;n=int(DUR*sr);t=np.arange(n)/sr;rng=np.random.default_rng(9)
subprocess.run(['ffmpeg','-v','error','-y','-ss','1','-t',str(DUR),'-i','mus/wp.mp3','-ac','2','-ar',str(sr),'/tmp/mus.wav'],check=True)
mu,_=sf.read('/tmp/mus.wav');mu=mu[:n];mu=np.pad(mu,((0,n-len(mu)),(0,0)))
v,vsr=sf.read('../vot_yt.wav');v=resample_poly(v,2,1) if vsr==24000 else v;v=v[:n];v=np.pad(v,(0,n-len(v)))
env=uniform_filter1d(np.abs(v),int(.15*sr));duck=np.where(env>.01,.45,1.0);duck=uniform_filter1d(duck,int(.25*sr))
fade=np.clip(t/1.0,0,1)*np.clip((DUR-t)/1.2,0,1)
s=np.zeros(n);bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
def put(x,at,g):
    i=int(at*sr);j=min(n,i+len(x));s[i:j]+=g*x[:j-i]
def whoosh(at,dur,g):
    d=np.arange(int(dur*sr))/sr;put(bp(rng.standard_normal(len(d)),400,3000)*np.sin(np.pi*d/dur)**2,at,g)
def roll(a,b,g):
    d=np.arange(int((b-a)*sr))/sr;x=bp(rng.standard_normal(len(d)),500,2600)*(.7+.3*np.sin(2*np.pi*7*d))*np.sin(np.pi*d/(b-a))**.5;put(x,a,g)
def plink(at,g,f=1300):
    d=np.arange(int(.12*sr))/sr;fr=f*(1+.6*np.exp(-d*40));put(np.sin(2*np.pi*np.cumsum(fr)/sr)*np.exp(-d*35),at,g)
def click(at,g):
    d=np.arange(int(.04*sr))/sr;put(bp(rng.standard_normal(len(d)),800,4000)*np.exp(-d*150),at,g)
for a,b in[(3.55,5.25),(12.75,13.6),(14.0,14.85),(16.0,17.3),(19.95,20.95),(37.81,38.8),(38.89,39.95)]:roll(a,b,.05)
for at in[3.16,5.42,11.0,17.4,19.9,24.6,40.0]:whoosh(at-.3,.7,.06)
for k in range(12):plink(24.7+k*.26+rng.random()*.05,.05,1200+rng.random()*300)
plink(27.9,.05);plink(24.35,.06,1000)
click(28.2,.08);click(28.5,.06);click(30.86,.14)
s=sosfilt(butter(2,[250,5000],'band',fs=sr,output='sos'),s)
s*=np.where(env>.01,.5,1.0)
music=mu*.12*(duck*fade)[:,None]
o=music+(v+s)[:,None]
sf.write('premix_yt.wav',o/max(1,np.abs(o).max()/.95),sr)
# voice-always-wins check: first 15 s, quietest 10% of 20 ms frames vs overall
m=o.mean(1)[:15*sr];fr=m[:len(m)//960*960].reshape(-1,960);db=10*np.log10((fr**2).mean(1)+1e-12);all_=10*np.log10((m**2).mean()+1e-12)
print('quietest10% under overall dB:',round(all_-np.percentile(db,10),1))
