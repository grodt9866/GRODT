import numpy as np,soundfile as sf,subprocess,sys
from scipy.signal import butter,sosfilt
sr=48000;name=sys.argv[1];DUR={'short':29.3,'long':41.8}[name];n=int(DUR*sr);rng=np.random.default_rng(3)
def load(f,af='anull',ss=0):
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(ss),'-i',f,'-af',af,'-ac','1','-ar',str(sr),'x.wav'],check=True);return sf.read('x.wav')[0]
CH='highpass=f=80,equalizer=f=3500:t=q:w=1.2:g=2,deesser=i=0.35,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=1.5'
v=np.zeros(n);P,K=9.9,24.5
for f,o in([('w_s.wav',0)] if name=='short' else[('w_i.wav',0),('w_p.wav',P),('w_k.wav',K)]):
    a=load(f,CH);i=int(o*sr);a=a[:n-i];v[i:i+len(a)]+=a
v*=.1/np.sqrt((v[np.abs(v)>.01]**2).mean())
s=np.zeros(n);bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
import json
AW=np.array(json.load(open('warp.json')));iv=(lambda t:float(np.interp(t,AW[:,1],AW[:,0]))) if name=='short' else (lambda t:t)
def put(x,at,g):
    at=iv(at)
    i=int(at*sr);j=min(n,i+len(x));s[i:j]+=g*x[:j-i]
def noise(a,b,g,lo,hi,fi=.1,fo=.15):
    L=iv(b)-iv(a);d=np.arange(int(L*sr))/sr;x=bp(rng.standard_normal(len(d)),lo,hi);put(x/np.sqrt((x**2).mean())*np.clip(d/fi,0,1)*np.clip((L-d)/fo,0,1),a,g)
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
def boing(at,g,f=170):
    d=np.arange(int(.45*sr))/sr;put(np.sin(2*np.pi*np.cumsum(f*(1+.5*np.exp(-d*5)*np.sin(2*np.pi*13*d)+.7*d))/sr)*np.exp(-d*8),at,g)
def slide(a,b,f0,f1,g):
    d=np.arange(int((b-a)*sr))/sr;f=np.linspace(f0,f1,len(d));put(np.sin(2*np.pi*np.cumsum(f)/sr)*np.sin(np.pi*d/(b-a))**.6,a,g)
if name=='short':
    whoosh(0,.3,.06);thud(.45,.28);sizzle(.42,1.38,.008);whoosh(1.25);sizzle(1.38,5.45,.006);bubble(1.45,5.4,.018);whoosh(5.33);whoosh(6.2);noise(6.4,6.85,.007,1500,6000,.1,.2);pop(6.66,.07);thud(7.0,.08);thud(7.35,.08);noise(7.45,8.3,.009,1500,6000,.2,.3);pop(8.0,.05);pop(9.0,.05)
    noise(9.0,9.8,.006,5000,12000,.1,.3);whoosh(9.95);pop(10.15,.07);pop(11.97,.05)
    for i in range(7): noise(12.0+i*.074,12.0+i*.074+.6,.006,3000,9000,.01,.4)
    pop(13.5,.05);noise(13.85,14.45,.007,400,2500,.1,.2);sizzle(14.0,15.9,.005);whoosh(14.75);pop(15.0,.07);thud(16.02,.28);sizzle(16.0,19.1,.012);pop(16.4,.05);pop(17.0,.05)
    for x in(17.3,17.6,17.9,20.4,20.7,21.0,25.6,25.9,26.2): pop(x,.03)
    whoosh(18.15);pop(18.35,.07);whoosh(19.0,.6,.05);thud(19.8,.3);sizzle(19.78,24.65,.009);pop(20.0,.05);thud(20.3,.06);whoosh(21.3);pop(21.4,.05);whoosh(21.8,.5,.03);pop(23.45,.1);whoosh(24.55);pop(24.78,.07)
    for i in range(6): thud(26.706+i*.172,.15)
    pop(26.62,.05);whoosh(27.62);whoosh(28.72);pop(29.0,.07);pop(29.3,.09);pop(29.95,.06)
else:
    sizzle(0,1.2,.009);whoosh(1.1);whoosh(2.68);bubble(2.8,4.1,.02);whoosh(4.02);sizzle(4.12,6.5,.008);whoosh(6.9,.35,.07);bubble(7,9.8,.016)
    whoosh(P+.65);pop(P+4.78,.6);thud(P+4.78,.4);whoosh(P+7.2);thud(P+8.55,.3);clank(P+8.55,.1);pop(P+7.9,.07);whoosh(P+9.4);clank(P+9.75,.12);noise(P+10,P+12.3,.007,900,5000,.3,.3)
    for x in(.1,.35,.5,.9,1.1,1.5,1.7,2.2): pop(P+10+x,.10)
    whoosh(K-.1);bubble(K,K+2.9,.02);whoosh(K+2.85);clank(K+3.45,.2);thud(K+3.45,.3);pop(K+3.1,.06);noise(K+4.1,K+9.6,.006,900,5000,.8,.3);bubble(K+4.1,K+9.6,.016);pop(K+8.45,.08);whoosh(K+9.55);bubble(K+10,K+11.2,.05,30);pop(K+9.95,.07);whoosh(K+11.5);pop(K+11.75,.07);noise(K+11.7,K+13.8,.012,2500,8000,.1,1.5);whoosh(K+14.2);thud(K+15.3,.2)
m=load('wp.mp3','anull',0)[:n];m=np.pad(m,(0,n-len(m)));m*=.1/np.sqrt((m**2).mean())
env=sosfilt(butter(1,5,fs=sr,output='sos'),np.abs(v));duck=1-.55*np.clip(env/.03,0,1)
t=np.arange(n)/sr;fade=np.clip((DUR-t)/.7,0,1)
o=v+(m*.145*duck+.75*s*(1-.35*np.clip(env/.03,0,1)))*fade
vr=np.sqrt((v[np.abs(v)>.01]**2).mean());bed=(m*.145*duck+.75*s*(1-.35*np.clip(env/.03,0,1)))[env>.03];print('voice over bed dB',20*np.log10(vr/np.sqrt((bed**2).mean())))
sf.write(name+'_pre.wav',o/max(1,np.abs(o).max()/.95),sr)
subprocess.run(['ffmpeg','-v','error','-y','-i',name+'_pre.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=9','-ar','48000',name+'.wav'],check=True)
