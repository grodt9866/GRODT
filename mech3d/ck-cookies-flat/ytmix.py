import numpy as np,soundfile as sf,subprocess
from scipy.signal import butter,sosfilt
sr=48000;DUR=34.45;n=int(DUR*sr);rng=np.random.default_rng(5)
def load(f,af='anull'):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af',af,'-ac','1','-ar',str(sr),'/tmp/x.wav'],check=True);return sf.read('/tmp/x.wav')[0]
CH='highpass=f=80,equalizer=f=3500:t=q:w=1.2:g=2,deesser=i=0.35,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=1.5'
v=np.zeros(n);a=load('ytvo.wav',CH);v[:min(n,len(a))]=a[:n]
v*=.1/np.sqrt((v[np.abs(v)>.01]**2).mean())
s=np.zeros(n);bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
def put(x,at,g):
    i=int(at*sr);j=min(n,i+len(x));s[i:j]+=g*x[:j-i]
def noise(a,b,g,lo,hi,fi=.1,fo=.15):
    L=b-a;d=np.arange(int(L*sr))/sr;x=bp(rng.standard_normal(len(d)),lo,hi);put(x/np.sqrt((x**2).mean())*np.clip(d/fi,0,1)*np.clip((L-d)/fo,0,1),a,g)
def whoosh(at,dur=.35,g=.05):
    d=np.arange(int(dur*sr))/sr;put(bp(rng.standard_normal(len(d)),400,3500)*np.sin(np.pi*d/dur)**2,at,g*3)
def thud(at,g=.3):
    d=np.arange(int(.3*sr))/sr;put(np.sin(2*np.pi*(110*d-80*d*d))*np.exp(-d*15),at,g)
def pop(at,g):
    d=np.arange(int(.12*sr))/sr;put(np.sin(2*np.pi*(420*d-900*d*d))*np.exp(-d*40)+.6*bp(rng.standard_normal(len(d)),800,7000)*np.exp(-d*90),at,g)
def beep(at,g=.05,f=1250):
    for k in range(2):
        d=np.arange(int(.14*sr))/sr;put(np.sin(2*np.pi*f*d)*np.minimum(1,np.minimum(d,(.14-d))/.01),at+k*.22,g)
def click(at,g=.08):
    d=np.arange(int(.03*sr))/sr;put(bp(rng.standard_normal(len(d)),1500,6000)*np.exp(-d*200),at,g)
def hum(a,b,g,f=60):
    d=np.arange(int((b-a)*sr))/sr;x=np.sin(2*np.pi*f*d)+.5*np.sin(2*np.pi*2*f*d);put(x*np.clip(d/.3,0,1)*np.clip((b-a-d)/.3,0,1),a,g)
# YT opening: slow-mo hum, soft butter sizzle
hum(0,6.2,.02);noise(0,6.2,.004,2500,8000,.3,.2);whoosh(2.1,.6,.03);pop(2.3,.04);pop(3.45,.04);pop(4.55,.04)
_put=put
def put(x,at,g):
    if at<8.3: _put(x,at+1.8,g)
    elif at>=10.24: _put(x,at-.14,g)
whoosh(4.35);pop(4.5,.06);whoosh(5.85);pop(6.0,.06)
thud(8.95,.08);pop(8.4,.04);whoosh(10.2)
thud(10.4,.18);noise(10.4,13.2,.004,300,1800,.3,.3);pop(11.2,.05);whoosh(13.2)
for x in np.linspace(14.0,15.0,10): click(x,.04)
hum(14.2,19.7,.018);beep(17.15);pop(15.86,.04);thud(18.6,.12);noise(17.95,18.7,.01,600,3000,.1,.2);whoosh(19.6)
hum(19.7,23.6,.018);noise(19.8,23.5,.003,2500,8000,.3,.3);pop(22.2,.04);whoosh(23.5);noise(23.65,24.3,.01,600,3000,.1,.2);thud(24.2,.12);pop(24.9,.04)
whoosh(26.8);pop(26.95,.05);pop(28.8,.04);whoosh(30.85);pop(31.4,.07);pop(33.1,.07);pop(33.9,.06)
put=_put
m=load('el.mp3')[:n];m=np.pad(m,(0,max(0,n-len(m))));m*=.1/np.sqrt((m**2).mean())
env=sosfilt(butter(1,5,fs=sr,output='sos'),np.abs(v));duck=1-.5*np.clip(env/.03,0,1)
t=np.arange(n)/sr;fade=np.clip((DUR-t)/.8,0,1)
MG=float(__import__('sys').argv[1]) if len(__import__('sys').argv)>1 else .06
bed=(m*MG*duck+.75*s*(1-.35*np.clip(env/.03,0,1)))*fade;o=v+bed
vr=np.sqrt((v[np.abs(v)>.01]**2).mean());print('voice over music dB',round(20*np.log10(vr/np.sqrt(((m*MG*duck*fade)[env>.03]**2).mean())),1),'over bed',round(20*np.log10(vr/np.sqrt((bed[env>.03]**2).mean())),1))
sf.write('ytpre.wav',o/max(1,np.abs(o).max()/.95),sr)
subprocess.run(['ffmpeg','-v','error','-y','-i','ytpre.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=9','-ar','48000','ytmix.wav'],check=True)
