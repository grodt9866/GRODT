import numpy as np,soundfile as sf,subprocess,sys
from scipy.signal import butter,sosfilt,resample_poly
from scipy.ndimage import uniform_filter1d
TRACK=sys.argv[1] if len(sys.argv)>1 else 'mus/dailybeetle.mp3';SS=sys.argv[2] if len(sys.argv)>2 else '6';VO=sys.argv[3] if len(sys.argv)>3 else '../vot.wav';OUT=sys.argv[4] if len(sys.argv)>4 else 'premix.wav'
sr=48000;DUR=46.5;n=int(DUR*sr);t=np.arange(n)/sr;rng=np.random.default_rng(9)
subprocess.run(['ffmpeg','-v','error','-y','-ss',SS,'-t',str(DUR),'-i',TRACK,'-ac','2','-ar',str(sr),'/tmp/mus.wav'],check=True)
mu,_=sf.read('/tmp/mus.wav');mu=mu[:n];mu=np.pad(mu,((0,n-len(mu)),(0,0)))
v,vsr=sf.read(VO);v=resample_poly(v,2,1) if vsr==24000 else v;v=v[:n];v=np.pad(v,(0,n-len(v)))
env=uniform_filter1d(np.abs(v),int(.15*sr));duck=np.where(env>.01,.45,1.0);duck=uniform_filter1d(duck,int(.25*sr))
fade=np.clip(t/.8,0,1)*np.clip((DUR-t)/1.5,0,1)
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
def thunk(at,g):
    d=np.arange(int(.09*sr))/sr;put((bp(rng.standard_normal(len(d)),300,1400)*.6+np.sin(2*np.pi*260*d))*np.exp(-d*55),at,g)
def clank(at,g):
    d=np.arange(int(.35*sr))/sr;x=sum(np.sin(2*np.pi*f*d)*np.exp(-d*k) for f,k in[(820,14),(1370,18),(2210,24)]);put(x*.5+bp(rng.standard_normal(len(d)),1500,4500)*np.exp(-d*60)*.5,at,g)

def W(o):
    K=[[0, 0], [2.14, 1.56], [3.52, 3.04], [5.58, 5.2], [7.32, 7.06], [10.3, 10.0], [13.82, 13.5], [16.84, 16.56], [17.82, 17.5], [20.24, 19.94], [22.54, 22.22], [24.58, 24.26], [25.44, 25.14], [26.68, 26.4], [29.22, 28.92], [31.4, 30.98], [33.66, 33.2], [35.26, 35.28], [36.44, 36.26], [39.0, 38.3], [46.5, 44.0]]
    for i in range(1,len(K)):
        if o<=K[i][1]:
            a,b=K[i-1];c,d=K[i];return a+(c-a)*(o-b)/(d-b)
    return o
E=.42;K=17
for at in[5.3,16.6]:whoosh(W(at-.1),.7,.07)
for at in[2.95,5.95,10.0,16.45,22.15,28.9,34.8,38.3]:whoosh(W(at-.25),.5,.035)
for k in range(K):thunk(W(7.06+k*.065+.25),.05)
roll(W(8.48),W(9.4),.05)
for k in range(4):click(W(10.95+k*.09),.09)
for k,at in enumerate([17.55,18.05,18.45,18.9]):roll(W(at),W(at)+.35,.04)
for i in range(5):thunk(W(24.31+i*.13+.2),.055)
clank(W(25.09+.25),.05)
for j in range(7):plink(W(26.25+j*.36+.18),.04,1500+j*40);thunk(W(26.25+j*.36+.19+.2),.05)
roll(W(31.18),W(31.9),.045);clank(W(31.9),.04)
for i in range(6):thunk(W(33.15+i*.17+.2),.05)
for k in range(3):plink(W(3.34+k*1.15+.45),.05,1200)
s=sosfilt(butter(2,[250,5000],'band',fs=sr,output='sos'),s)
# rain bed: very low, band-limited, ducked under speech
rn=bp(rng.standard_normal(n),250,5000)*np.where(t<15,.010,.017)*np.where(env>.01,.35,1.0)*fade
s*=np.where(env>.01,.55,1.0);s+=rn
music=mu*.13*(duck*fade)[:,None]
o=music+(v+s)[:,None]
sf.write(OUT,o/max(1,np.abs(o).max()/.95),sr)
m=o.mean(1)[:15*sr];fr=m[:len(m)//960*960].reshape(-1,960);db=10*np.log10((fr**2).mean(1)+1e-12);all_=10*np.log10((m**2).mean()+1e-12)
print('quietest10% under overall dB:',round(all_-np.percentile(db,10),1))
# rain vs voice check
vs=10*np.log10((v[env>.01]**2).mean());rs=10*np.log10((rn**2).mean()+1e-12);print('rain below voice dB:',round(vs-rs,1))
