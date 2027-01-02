import numpy as np,soundfile as sf,subprocess,sys
from scipy.signal import butter,sosfilt
sr=48000;name=sys.argv[1];DUR={'short':11,'long':40.4}[name];n=int(DUR*sr);rng=np.random.default_rng(3)
def load(f,af='anull',ss=0):
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(ss),'-i',f,'-af',af,'-ac','1','-ar',str(sr),'x.wav'],check=True);return sf.read('x.wav')[0]
CH='highpass=f=80,equalizer=f=3500:t=q:w=1.2:g=2,deesser=i=0.35,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=1.5'
v=np.zeros(n);P,K=12.6,25.8
for f,o in([('v_s.wav',0)] if name=='short' else[('v_i.wav',0),('v_p.wav',P),('v_k.wav',K)]):
    a=load(f,CH);i=int(o*sr);a=a[:n-i];v[i:i+len(a)]+=a
v*=.1/np.sqrt((v[np.abs(v)>.01]**2).mean())
s=np.zeros(n);bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
def put(x,at,g):
    i=int(at*sr);j=min(n,i+len(x));s[i:j]+=g*x[:j-i]
def noise(a,b,g,lo,hi,fi=.1,fo=.15):
    d=np.arange(int((b-a)*sr))/sr;x=bp(rng.standard_normal(len(d)),lo,hi);put(x/np.sqrt((x**2).mean())*np.clip(d/fi,0,1)*np.clip((b-a-d)/fo,0,1),a,g)
def sizzle(a,b,g):
    noise(a,b,g,2500,9000)
    for _ in range(int((b-a)*38)):
        d=np.arange(int(.012*sr))/sr;put(bp(rng.standard_normal(len(d)),1800,8000)*np.exp(-d*400),a+rng.random()*(b-a-.03),g*9*rng.random()**2)
def bubble(a,b,g,r=16):
    for _ in range(int((b-a)*r)):
        f=180+rng.random()*420;d=np.arange(int(.07*sr))/sr;put(np.sin(2*np.pi*(f*d+f*4*d*d))*np.exp(-d*55),a+rng.random()*(b-a-.1),g*(.3+rng.random()))
def whoosh(at,dur=.35,g=.05):
    d=np.arange(int(dur*sr))/sr;put(bp(rng.standard_normal(len(d)),400,3500)*np.sin(np.pi*d/dur)**2,at,g*3)
def thud(at,g=.3):
    d=np.arange(int(.3*sr))/sr;put(np.sin(2*np.pi*(110*d-80*d*d))*np.exp(-d*15),at,g)
def pop(at,g):
    d=np.arange(int(.12*sr))/sr;put(np.sin(2*np.pi*(420*d-900*d*d))*np.exp(-d*40)+.6*bp(rng.standard_normal(len(d)),800,7000)*np.exp(-d*90),at,g)
def clank(at,g):
    d=np.arange(int(.7*sr))/sr;put(sum(a*np.sin(2*np.pi*f*d)*np.exp(-d*k) for f,a,k in[(310,.7,7),(870,.5,11),(1610,.3,16),(2730,.2,24)]),at,g)
if name=='short':
    sizzle(0,2.33,.011);sizzle(2.33,6.5,.007);bubble(2.33,6.5,.02);whoosh(2.2);whoosh(6.38);noise(6.75,7.8,.010,1500,6000,.2,.3);whoosh(7.95,.5,.08);thud(8.55,.35);sizzle(8.5,11,.02);thud(9.63,.12)
else:
    sizzle(0,2.15,.011);sizzle(2.15,3.25,.008);whoosh(3.15);bubble(3.25,5,.015);whoosh(4.95);noise(5.05,9.6,.005,3000,8000);whoosh(9.6,.35,.07);bubble(9.7,12.5,.018)
    whoosh(P-.1);whoosh(P+1.2);bubble(P+4.3,P+9.3,.012,10)
    for x in(P+7.0,P+7.7,P+8.3,P+8.8,P+9.2,P+9.55):pop(x,.05)
    pop(P+9.95,.6);thud(P+9.95,.4);noise(P+9.97,P+11.0,.03,500,6000,.01,.8)
    whoosh(K-.1);bubble(K,K+3.7,.025,26);clank(K+4.42,.22);thud(K+4.42,.3);clank(K+4.75,.1);noise(K+5.3,K+8.5,.008,900,5000,.8,.3);bubble(K+5.25,K+7.4,.016);bubble(K+9.8,K+10.6,.03,34);noise(K+8.5,K+10.6,.006,3000,8000);whoosh(K+10.55);thud(K+12.2,.2)
m=load('wp.mp3','anull',0)[:n];m=np.pad(m,(0,n-len(m)));m*=.1/np.sqrt((m**2).mean())
env=sosfilt(butter(1,5,fs=sr,output='sos'),np.abs(v));duck=1-.55*np.clip(env/.03,0,1)
t=np.arange(n)/sr;fade=np.clip((DUR-t)/.7,0,1)
o=v+(m*.18*duck+.75*s*(1-.35*np.clip(env/.03,0,1)))*fade
vr=np.sqrt((v[np.abs(v)>.01]**2).mean());bed=(m*.18*duck+.75*s*(1-.35*np.clip(env/.03,0,1)))[env>.03];print('voice over bed dB',20*np.log10(vr/np.sqrt((bed**2).mean())))
sf.write(name+'_pre.wav',o/max(1,np.abs(o).max()/.95),sr)
subprocess.run(['ffmpeg','-v','error','-y','-i',name+'_pre.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=9','-ar','48000',name+'.wav'],check=True)
