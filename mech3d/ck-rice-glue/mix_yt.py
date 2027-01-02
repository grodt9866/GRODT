import numpy as np,soundfile as sf
def _yv():
    sr=24000;v,_=sf.read('vo.wav');a,_=sf.read('raw/yt_0.wav');b,_=sf.read('raw/yt_1.wav')
    def trim(x):
        e=np.abs(x)>.012;i=np.argmax(e);j=len(x)-np.argmax(e[::-1]);return x[i:min(len(x),j+int(.12*sr))]
    a=trim(a);b=trim(b);n=int(34.5*sr);o=np.zeros(n)
    o[:len(a)]=a;m1=v[int(2.0*sr):int(4.85*sr)];m2=v[int(6.45*sr):int(30.6*sr)];k=int(2.8*sr);o[k:k+len(m1)]=m1;k=int(5.65*sr);o[k:k+len(m2)]=m2;k=int(30.05*sr);o[k:k+len(b)]=b[:n-k]
    sf.write('vo_yt.wav',o,sr);print('yt a',len(a)/sr,'b',len(b)/sr)
_yv()
import numpy as np,soundfile as sf,subprocess
from scipy.signal import butter,sosfilt
sr=48000;DUR=34.5;n=int(DUR*sr);rng=np.random.default_rng(5)
def load(f,af='anull'):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af',af,'-ac','1','-ar',str(sr),'x.wav'],check=True);return sf.read('x.wav')[0]
CH='highpass=f=80,equalizer=f=3500:t=q:w=1.2:g=2,deesser=i=0.35,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=1.5'
v=np.zeros(n);a=load('vo_yt.wav',CH)[:n];v[:len(a)]=a;v*=.1/np.sqrt((v[np.abs(v)>.01]**2).mean())
s=np.zeros(n);bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
SH_=[0];LO_=[-9];HI_=[99]
def put(x,at,g):
    if at<LO_[0] or at>=HI_[0]:return
    at=at+SH_[0]
    i=int(at*sr);j=min(n,i+len(x));s[i:j]+=g*x[:j-i]
def noise(a,b,g,lo,hi,fi=.1,fo=.15):
    L=b-a;d=np.arange(int(L*sr))/sr;x=bp(rng.standard_normal(len(d)),lo,hi);put(x/np.sqrt((x**2).mean())*np.clip(d/fi,0,1)*np.clip((L-d)/fo,0,1),a,g)
def bubble(a,b,g,r=16):
    for _ in range(int((b-a)*r)):
        f=180+rng.random()*420;d=np.arange(int(.07*sr))/sr;put(np.sin(2*np.pi*(f*d+f*4*d*d))*np.exp(-d*55),a+rng.random()*(b-a-.1),g*(.3+rng.random()))
def whoosh(at,dur=.35,g=.05):
    d=np.arange(int(dur*sr))/sr;put(bp(rng.standard_normal(len(d)),400,3500)*np.sin(np.pi*d/dur)**2,at,g*3)
def thud(at,g=.3,f=110):
    d=np.arange(int(.3*sr))/sr;put(np.sin(2*np.pi*(f*d-80*d*d))*np.exp(-d*15),at,g)
def pop(at,g):
    d=np.arange(int(.12*sr))/sr;put(np.sin(2*np.pi*(420*d-900*d*d))*np.exp(-d*40)+.6*bp(rng.standard_normal(len(d)),800,7000)*np.exp(-d*90),at,g)
def clank(at,g):
    d=np.arange(int(.7*sr))/sr;put(sum(a*np.sin(2*np.pi*f*d)*np.exp(-d*k) for f,a,k in[(310,.7,7),(870,.5,11),(1610,.3,16),(2730,.2,24)]),at,g)
def crack(at,g):
    for i in range(5):
        d=np.arange(int(.02*sr))/sr;put(bp(rng.standard_normal(len(d)),1500,9000)*np.exp(-d*300),at+i*.012+rng.random()*.01,g*(.5+rng.random()))
def tick(a,b,g):
    t=a
    while t<b: d=np.arange(int(.02*sr))/sr;put(np.sin(2*np.pi*2600*d)*np.exp(-d*250),t,g);t+=.25
def ding(at,g):
    d=np.arange(int(1.2*sr))/sr;put(np.sin(2*np.pi*1760*d)*np.exp(-d*4)+.4*np.sin(2*np.pi*2640*d)*np.exp(-d*6),at,g)
SH_[0]=0.8;LO_[0]=2.0;HI_[0]=4.85
# rice cues v2 (middle animation runs .26 s ahead of video)
thud(.33,.2,90);noise(.3,.6,.01,200,1500,.02,.2)
whoosh(2.0);bubble(2.1,4.8,.012,10);noise(3.6,4.7,.006,300,2000,.2,.3)
whoosh(4.85);whoosh(6.5);noise(6.75,9.95,.02,500,6000,.2,.3);pop(6.58,.05);pop(7.95,.04);pop(8.96,.05)
V=lambda x:x-.26
whoosh(9.99);pop(10.05,.05);noise(V(10.62),V(12.3),.025,300,4000,.1,.3);pop(12.1,.05)
for x in np.arange(V(13.95),V(14.6),.13): noise(x,x+.05,.02,3000,9000,.005,.03)
pop(13.6,.05);pop(14.7,.05);bubble(V(15.3),V(17.9),.02,24);noise(V(15.3),V(17.9),.006,200,1200,.3,.3)
clank(V(17.45),.1);pop(16.38,.05);bubble(V(18.0),V(23.8),.008,8);pop(20.34,.05);tick(V(19.04),V(20.5),.015)
whoosh(V(22.6));pop(22.66,.05);pop(25.68,.05);tick(25.68,27.2,.015)
whoosh(27.3);pop(27.5,.05);clank(27.6,.05);noise(28.35,30.0,.02,1500,7000,.05,.2)
whoosh(30.6);thud(31.0,.12,130);clank(31.62,.05);pop(31.95,.07);pop(32.6,.07);pop(33.0,.05)
SH_[0]=-0.8;LO_[0]=6.45;HI_[0]=30.6
# rice cues v2 (middle animation runs .26 s ahead of video)
thud(.33,.2,90);noise(.3,.6,.01,200,1500,.02,.2)
whoosh(2.0);bubble(2.1,4.8,.012,10);noise(3.6,4.7,.006,300,2000,.2,.3)
whoosh(4.85);whoosh(6.5);noise(6.75,9.95,.02,500,6000,.2,.3);pop(6.58,.05);pop(7.95,.04);pop(8.96,.05)
V=lambda x:x-.26
whoosh(9.99);pop(10.05,.05);noise(V(10.62),V(12.3),.025,300,4000,.1,.3);pop(12.1,.05)
for x in np.arange(V(13.95),V(14.6),.13): noise(x,x+.05,.02,3000,9000,.005,.03)
pop(13.6,.05);pop(14.7,.05);bubble(V(15.3),V(17.9),.02,24);noise(V(15.3),V(17.9),.006,200,1200,.3,.3)
clank(V(17.45),.1);pop(16.38,.05);bubble(V(18.0),V(23.8),.008,8);pop(20.34,.05);tick(V(19.04),V(20.5),.015)
whoosh(V(22.6));pop(22.66,.05);pop(25.68,.05);tick(25.68,27.2,.015)
whoosh(27.3);pop(27.5,.05);clank(27.6,.05);noise(28.35,30.0,.02,1500,7000,.05,.2)
whoosh(30.6);thud(31.0,.12,130);clank(31.62,.05);pop(31.95,.07);pop(32.6,.07);pop(33.0,.05)
SH_[0]=0;LO_[0]=-9;HI_[0]=99
whoosh(0,.3,.05);thud(1.25,.2,90);noise(1.23,1.5,.01,200,1500,.02,.2)
whoosh(29.8);thud(29.8+.35,.12,130);clank(29.8+.97,.05)
pop(29.8+1.8,.07);pop(29.8+2.2,.07);pop(29.8+3.3,.05)
m=load('/home/claude/dl/Inspired.mp3')[:n];m=np.pad(m,(0,n-len(m)));m*=.1/np.sqrt((m**2).mean())
env=sosfilt(butter(1,5,fs=sr,output='sos'),np.abs(v));duck=1-.5*np.clip(env/.03,0,1)
t=np.arange(n)/sr;fade=np.clip((DUR-t)/.8,0,1)*np.clip(t/.05,0,1)
bed=(m*.14*duck+.75*s*(1-.35*np.clip(env/.03,0,1)))*fade;o=v+bed
vr=np.sqrt((v[np.abs(v)>.01]**2).mean());mm=(m*.14*duck)[env>.03];print('voice over music dB',round(20*np.log10(vr/np.sqrt((mm**2).mean())),1))
sf.write('pre_yt.wav',o/max(1,np.abs(o).max()/.95),sr)
subprocess.run(['ffmpeg','-v','error','-y','-i','pre_yt.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=9','-ar','48000','mix_yt.wav'],check=True)
