import numpy as np,soundfile as sf,subprocess,sys
from scipy.signal import butter,sosfilt
sr=48000;name,DUR,mus,ss=sys.argv[1],float(sys.argv[2]),sys.argv[3],sys.argv[4]
n=int(DUR*sr);t=np.arange(n)/sr;rng=np.random.default_rng(5)
subprocess.run(['ffmpeg','-v','error','-y','-ss',ss,'-t',str(DUR),'-i',mus,'-ac','2','-ar',str(sr),name+'_m.wav'],check=True)
mu,_=sf.read(name+'_m.wav');mu=np.pad(mu[:n],((0,max(0,n-len(mu))),(0,0)))
s=np.zeros(n);bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
def put(x,at,g):
    i=int(at*sr)
    if i<n: j=min(n,i+len(x));s[i:j]+=g*x[:j-i]
def noise(at,dur,g,a,b,fi=.2,fo=.4):
    d=np.arange(int(dur*sr))/sr;put(bp(rng.standard_normal(len(d)),a,b)*np.clip(d/fi,0,1)*np.clip((dur-d)/fo,0,1),at,g)
def whoosh(at,dur=.45,g=.16):
    d=np.arange(int(dur*sr))/sr;put(bp(rng.standard_normal(len(d)),400,3000)*np.sin(np.pi*d/dur)**2,at,g)
def drip(at,g):
    d=np.arange(int(.1*sr))/sr;put(np.sin(2*np.pi*(650*d+6000*d*d))*np.exp(-d*45),at,g)
def tick(at,g=.18):
    d=np.arange(int(.25*sr))/sr;put(sum(a*np.sin(2*np.pi*f*d)*np.exp(-d*k) for f,a,k in[(880,.6,18),(1760,.3,26)]),at,g)
def thud(at,g=.5):
    d=np.arange(int(.35*sr))/sr;put(np.sin(2*np.pi*(95*d-60*d*d))*np.exp(-d*13),at,g)
if name=='leak':
    k=.35
    # a drop lands in the bucket every 0.23 s of the 1.15 s cycle; keep a sparser audible drip
    for i in range(6): drip(.25+i*.46,.22)
    for x in(2.5,7.7,13.1):whoosh(x)
    for x in(5.2,7.8,10.6):tick(x)
    for i in range(14): drip(5.3+i*.37+rng.random()*.1,.05)
    noise(10.5,2.7,.20,900,7000,.15,.3);noise(13.1,2.5,.07,900,7000,.1,.4)
    for i in range(8): drip(13.3+i*.29,.12)
    whoosh(15.7,1.4,.2);thud(17.0,.55);[drip(17.6+i*.46,.14) for i in range(3)]
else:
    noise(0,2.6,.10,250,900,.05,.3);noise(4.3,2.0,.13,250,900,.1,.2);noise(6.3,4.9,.17,250,1100,.4,.6)
    noise(11,3.0,.06,250,1000,.1,2.8);tick(2.75);tick(4.4);whoosh(6.05,.8,.2);tick(8.6)
    noise(10.95,3.05,.10,2500,8000,.1,.15);whoosh(14.4,.7,.15);thud(15.05,.5);tick(17.4,.24)
fade=np.clip(t/.05,0,1)*np.clip((DUR-t)/.8,0,1)
mu=mu/max(1e-6,np.sqrt((mu**2).mean()))*.075
o=(mu+s[:,None])*fade[:,None];sf.write(name+'_pre.wav',o/max(1,np.abs(o).max()/.95),sr)
subprocess.run(['ffmpeg','-v','error','-y','-i',name+'_pre.wav','-af','loudnorm=I=-15:TP=-1.5:LRA=9','-ar','48000',name+'.wav'],check=True)
