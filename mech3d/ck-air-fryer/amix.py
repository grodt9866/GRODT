import numpy as np,soundfile as sf,subprocess
from scipy.signal import butter,sosfilt
sr=48000;DUR=67.9;n=int(DUR*sr);rng=np.random.default_rng(5)
def load(f,af='anull'):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af',af,'-ac','1','-ar',str(sr),'x.wav'],check=True);return sf.read('x.wav')[0]
v=load('vo.wav','highpass=f=80,equalizer=f=3500:t=q:w=1.2:g=2,deesser=i=0.35,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=1.5')[:n];v=np.pad(v,(0,n-len(v)))
v*=.1/np.sqrt((v[np.abs(v)>.01]**2).mean())
s=np.zeros(n);bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
def put(x,at,g):
    i=int(at*sr);j=min(n,i+len(x));
    if i<n: s[i:j]+=g*x[:j-i]
def noise(a,b,g,lo,hi,fi=.1,fo=.15):
    d=np.arange(int((b-a)*sr))/sr;x=bp(rng.standard_normal(len(d)),lo,hi);put(x/np.sqrt((x**2).mean())*np.clip(d/fi,0,1)*np.clip((b-a-d)/fo,0,1),a,g)
def whoosh(at,dur=.35,g=.05):
    d=np.arange(int(dur*sr))/sr;put(bp(rng.standard_normal(len(d)),400,3500)*np.sin(np.pi*d/dur)**2,at,g*3)
def thud(at,g=.2,f=110):
    d=np.arange(int(.3*sr))/sr;put(np.sin(2*np.pi*(f*d-80*d*d))*np.exp(-d*15),at,g)
def pop(at,g=.05):
    d=np.arange(int(.12*sr))/sr;put(np.sin(2*np.pi*(420*d-900*d*d))*np.exp(-d*40)+.6*bp(rng.standard_normal(len(d)),800,7000)*np.exp(-d*90),at,g)
def tick(at,g,f=1500):  # a fry landing in a metal basket
    d=np.arange(int(.09*sr))/sr;put((.6*np.sin(2*np.pi*f*d)+.5*np.sin(2*np.pi*f*.37*d))*np.exp(-d*70)+.5*bp(rng.standard_normal(len(d)),900,5000)*np.exp(-d*110),at,g)
def rattle(a,b,k,g):
    for _ in range(k): tick(a+rng.random()*(b-a),g*(.4+.6*rng.random()),900+rng.random()*1500)
def fan(a,b,g=.007):
    noise(a,b,g,180,1400,.3,.25);d=np.arange(int((b-a)*sr))/sr;put(np.sin(2*np.pi*118*d)*np.clip(d/.3,0,1)*np.clip((b-a-d)/.25,0,1),a,g*.7)
def slide(a,b,g=.02):
    noise(a,b,g*.5,300,2200,.08,.1);thud(b-.03,g*7,150)
def sizzle(a,b,g):
    noise(a,b,g,2500,9000,.4,.4)
whoosh(0,.3,.05);whoosh(.15,.7,.035);whoosh(3.0);fan(3.13,4.98);pop(3.3);whoosh(4.9);pop(5.7);pop(6.9);slide(7.0,7.9);slide(9.5,10.3)
whoosh(10.65);pop(10.85);rattle(11.1,12.75,46,.055);whoosh(13.6);pop(14.9,.04);fan(15.5,23.4);pop(15.2,.04);pop(15.95,.04);whoosh(17.2,.8,.03);slide(20.4,21.2);rattle(21.1,21.35,8,.04);pop(22.0,.07);thud(22.0,.2)
whoosh(23.35);sizzle(24,27.8,.004);fan(23.4,27.8,.004);pop(25.1,.04);pop(26.6,.05)
whoosh(27.75);slide(27.95,28.7);pop(28.0,.05);whoosh(29.1);pop(29.25);rattle(29.95,30.95,20,.06);whoosh(30.85,.3,.03);[pop(6.15+i*.17,.03) for i in range(7)];pop(9.3,.05);pop(30.8,.04);pop(31.9,.07);rattle(33.2,33.7,26,.055);pop(33.0,.07)
whoosh(34.5);pop(34.6);pop(35.8,.04)
for i in range(10): rattle(36.3+i*.209,36.3+i*.209+.08,8,.06);noise(36.3+i*.209,36.3+i*.209+.16,.008,500,3000,.03,.1)
whoosh(40.0);pop(40.2);whoosh(42.45);rattle(43.05,43.9,26,.06);pop(42.5,.05);pop(42.95,.05);pop(43.8,.04)
whoosh(45.45);pop(45.65);whoosh(48.25);fan(48.38,51.9);sizzle(48.5,51.9,.008);pop(48.8,.04)
whoosh(51.85);pop(52.0)
for x in(52.66,53.2,54.85,55.22): thud(x,.13,95);noise(x-.02,x+.16,.006,300,2500,.03,.1)
whoosh(53.7);whoosh(54.0,.45,.03);whoosh(55.35);pop(54.35,.04);pop(55.8);noise(56.6,57.4,.005,300,1400,.1,.2);pop(57.8,.04)
for i in range(3): rattle(57.5+i*.436,57.5+i*.436+.12,9,.045);thud(57.5+i*.436,.07,160)
pop(58.75,.05);pop(58.9,.07);whoosh(60.1);pop(60.25);noise(60.7,61.9,.006,4000,12000,.2,.3);whoosh(61.9);pop(62.0,.04);rattle(62.2,63.0,26,.06);slide(63.2,63.66);whoosh(63.7);fan(63.8,65.9);pop(63.9,.04);pop(64.75,.04);whoosh(65.8)
# the crunch: a burst of short snaps
for _ in range(34):
    d=np.arange(int(.03*sr))/sr;put(bp(rng.standard_normal(len(d)),900,9000)*np.exp(-d*190),66.32+rng.random()**2*.2,.5*rng.random())
thud(66.32,.2,190);pop(66.4,.05)
for _ in range(12): tick(66.7+rng.random()*.6,.02,2200)
m=load('el.mp3')[:n+sr];m=m[:n];m*=.1/np.sqrt((m**2).mean())
env=sosfilt(butter(1,5,fs=sr,output='sos'),np.abs(v));q=np.clip(env/.03,0,1);t=np.arange(n)/sr;fade=np.clip((DUR-t)/1.0,0,1)
bed=m*.15*(1-.5*q)*fade;sfx=.75*s*(1-.35*q)*fade
on=env>.03;r=lambda x:np.sqrt((x[on]**2).mean());print('voice over music dB',round(20*np.log10(r(v)/r(bed)),1),' over music+sfx',round(20*np.log10(r(v)/r(bed+sfx)),1))
o=v+bed+sfx;sf.write('pre.wav',o/max(1,np.abs(o).max()/.95),sr)
subprocess.run(['ffmpeg','-v','error','-y','-i','pre.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=9','-ar','48000','af.wav'],check=True)
