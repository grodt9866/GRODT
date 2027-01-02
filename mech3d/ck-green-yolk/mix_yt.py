import numpy as np,soundfile as sf,subprocess
from scipy.signal import butter,sosfilt
sr=48000;DUR=33.7;n=int(DUR*sr);rng=np.random.default_rng(5)
def load(f,af='anull'):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af',af,'-ac','1','-ar',str(sr),'x.wav'],check=True);return sf.read('x.wav')[0]
CH='highpass=f=80,equalizer=f=3500:t=q:w=1.2:g=2,deesser=i=0.35,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=1.5'
v=np.zeros(n);a=load('vo_yt.wav',CH)[:n];v[:len(a)]=a;v*=.1/np.sqrt((v[np.abs(v)>.01]**2).mean())
s=np.zeros(n);bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
def put(x,at,g):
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
bubble(0,3.0,.02,22);noise(0,3.0,.006,200,1200,.2,.2);whoosh(2.85)
# v2 cues
bubble(2.95,6.15,.02,22);noise(2.95,6.15,.006,200,1200,.2,.2);pop(4.47,.05)
whoosh(6.05);pop(6.17,.05);whoosh(7.00,.7,.06);pop(7.29,.06)
thud(8.75,.22,150);thud(8.80,.18,170);pop(9.23,.05);noise(9.40,10.75,.02,300,4000,.15,.3);pop(10.13,.05)
whoosh(11.15);pop(11.35,.06);noise(11.45,11.80,.03,300,3000,.02,.2);noise(11.55,13.05,.006,200,1500,.3,.3);bubble(11.75,14.45,.022,26);pop(12.77,.05);clank(13.05,.03);noise(13.05,13.35,.015,1500,6000,.02,.2)
whoosh(13.70,.5,.04);clank(14.35,.12);pop(13.75,.05)
whoosh(15.15);pop(15.40,.06);tick(16.15,17.95,.02);bubble(15.25,18.05,.006,6)
whoosh(17.95);pop(18.21,.06);noise(19.00,19.55,.03,300,5000,.02,.4);thud(19.05,.15,90);pop(19.67,.05)
whoosh(20.85);pop(21.13,.06)
for x in(22.05,22.47,22.89): crack(x,.12);thud(x,.08,180)
noise(23.35,26.05,.015,500,6000,.1,.2);pop(23.35,.05)
whoosh(25.9);pop(26.05,.04);pop(28.05,.08);pop(28.35,.08);pop(32.3,.06)
m=load('/home/claude/dl/Daily_Beetle.mp3')[:n];m=np.pad(m,(0,n-len(m)));m*=.1/np.sqrt((m**2).mean())
env=sosfilt(butter(1,5,fs=sr,output='sos'),np.abs(v));duck=1-.5*np.clip(env/.03,0,1)
t=np.arange(n)/sr;fade=np.clip((DUR-t)/.8,0,1)*np.clip(t/.05,0,1)
bed=(m*.14*duck+.75*s*(1-.35*np.clip(env/.03,0,1)))*fade;o=v+bed
vr=np.sqrt((v[np.abs(v)>.01]**2).mean());mm=(m*.14*duck)[env>.03];print('voice over music dB',round(20*np.log10(vr/np.sqrt((mm**2).mean())),1))
sf.write('pre_yt.wav',o/max(1,np.abs(o).max()/.95),sr)
subprocess.run(['ffmpeg','-v','error','-y','-i','pre_yt.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=9','-ar','48000','mix_yt.wav'],check=True)
