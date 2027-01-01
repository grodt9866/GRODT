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
def crack(at,g=.4):
    d=np.arange(int(.18*sr))/sr;put(bp(rng.standard_normal(len(d)),900,7000)*np.exp(-d*38),at,g)
def clank(at,g=.3):
    d=np.arange(int(.6*sr))/sr;put(sum(a*np.sin(2*np.pi*f*d)*np.exp(-d*k) for f,a,k in[(430,.6,9),(1130,.5,14),(1890,.3,20),(2740,.2,26)]),at,g)
if name=='shelf':
    noise(0,2.45,.05,1500,7000,.02,.1)
    for x in(.38,.45,1.55,1.62): crack(x,.3);
    clank(.45,.12);clank(1.6,.12)
    whoosh(2.35);noise(2.7,1.1,.08,300,1400,.1,.1);tick(3.95,.12)
    whoosh(5.1);whoosh(5.5,.7,.1);clank(6.72,.3);noise(7.35,1.1,.07,500,2400,.1,.1);tick(8.4,.12)
    for x in(9.25,10.0,10.75): thud(x,.5);clank(x,.10)
    whoosh(11.5)
    for x in(12.3,12.7,13.0,13.25,13.5,13.7,13.85): crack(x,.16+.1*(x-12.3))
    noise(12.4,1.6,.08,800,5000,.6,.1);crack(14.02,.5);crack(14.35,.35);whoosh(14.5,.7,.2)
    for x,a in((15.42,.9),(15.5,.8),(15.58,.8)): thud(x,a);clank(x,.28)
    thud(15.3,.6);noise(15.7,.9,.06,300,1200,.1,.5);clank(16.1,.1);tick(16.65,.24)
elif name=='pipe':
    noise(0,2.75,.26,700,9000,.01,.15);noise(0,2.75,.12,150,600,.01,.15)
    whoosh(2.7,.8,.2);noise(3.3,3.0,.07,250,900,.5,.4)
    for x in(4.6,5.1,5.7,6.9,9.5,9.9): crack(x,.07)
    clank(8.0,.14);noise(6.3,4.4,.05,90,260,1.0,.05)
    for x in(9.4,9.85,10.2,10.45,10.62): clank(x,.10+.05*(x-9.4))
    crack(10.75,.7);thud(10.75,.9);noise(10.75,.75,.34,700,9000,.01,.45);noise(12.0,1.5,.32,700,9000,.4,.1);noise(12.0,1.5,.14,150,600,.4,.1);whoosh(13.3,.4,.2)
    for i in range(3): drip(13.5+.42*i+.5,.22)
    whoosh(14.9,.4,.08);noise(15.0,1.2,.04,250,900,.3,.4)
    for i in range(8): drip(16.26+.42*i,.18)
    tick(17.85,.24)
elif name=='leak':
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
