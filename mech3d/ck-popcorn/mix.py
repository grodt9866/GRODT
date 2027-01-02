import numpy as np,soundfile as sf,subprocess,sys
from scipy.signal import butter,sosfilt
sr=48000;DUR=34.38;n=int(DUR*sr);rng=np.random.default_rng(5)
def load(f,af='anull',ss=0):
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(ss),'-i',f,'-af',af,'-ac','1','-ar',str(sr),'/tmp/x.wav'],check=True);return sf.read('/tmp/x.wav')[0]
CH='highpass=f=80,equalizer=f=3500:t=q:w=1.2:g=2,deesser=i=0.35,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=1.5'
v=np.zeros(n)
for f,o in [('vo4.wav',0)]:
    a=load(f,CH);i=int(o*sr);a=a[:n-i];v[i:i+len(a)]+=a
v*=.1/np.sqrt((v[np.abs(v)>.01]**2).mean())
room=sosfilt(butter(2,[200,3000],'band',fs=sr,output='sos'),rng.standard_normal(n));room*=.0009/np.sqrt((room**2).mean())
s=np.zeros(n);bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
import json as _j
o2n=lambda t:t
def put(x,at,g):
    at=o2n(at);i=int(at*sr);j=min(n,i+len(x))
    if j>i:s[i:j]+=g*x[:j-i]
def noise(a,b,g,lo,hi,fi=.1,fo=.15):
    L=o2n(b)-o2n(a);d=np.arange(int(L*sr))/sr;x=bp(rng.standard_normal(len(d)),lo,hi);put(x/np.sqrt((x**2).mean())*np.clip(d/fi,0,1)*np.clip((L-d)/fo,0,1),a,g)
def sizzle(a,b,g):
    noise(a,b,g,2500,9000)
    for _ in range(int((b-a)*30)):
        d=np.arange(int(.012*sr))/sr;put(bp(rng.standard_normal(len(d)),1800,8000)*np.exp(-d*400),a+rng.random()*(b-a-.03),g*8*rng.random()**2)
def whoosh(at,dur=.35,g=.05):
    d=np.arange(int(dur*sr))/sr;put(bp(rng.standard_normal(len(d)),400,3500)*np.sin(np.pi*d/dur)**2,at,g*3)
def thud(at,g=.3):
    d=np.arange(int(.3*sr))/sr;put(np.sin(2*np.pi*(110*d-80*d*d))*np.exp(-d*15),at,g)
def pop(at,g,f=420):
    d=np.arange(int(.12*sr))/sr;put(np.sin(2*np.pi*(f*d-900*d*d))*np.exp(-d*40)+.6*bp(rng.standard_normal(len(d)),800,7000)*np.exp(-d*90),at,g)
def corn(at,g):  # a real popcorn pop: short bright crack, varied
    lo=600+600*rng.random();hi=3500+3500*rng.random();k=110+110*rng.random();d=np.arange(int(.06*sr))/sr;put(bp(rng.standard_normal(len(d)),lo,hi)*np.exp(-d*k)+.5*np.sin(2*np.pi*(220+320*rng.random())*d)*np.exp(-d*(60+60*rng.random())),at,g*(.7+.6*rng.random()))
def clank(at,g):
    d=np.arange(int(.6*sr))/sr;put(sum(a*np.sin(2*np.pi*f*d)*np.exp(-d*k) for f,a,k in[(520,.7,9),(1340,.45,13),(2410,.3,18),(3650,.2,26)]),at,g)
def tick(at,g):
    d=np.arange(int(.02*sr))/sr;put(bp(rng.standard_normal(len(d)),2000,9000)*np.exp(-d*300),at,g)
# hook
sizzle(0,2.7,.007);noise(0,2.7,.004,200,900,.05,.2)
for x in (0.75,2.0): corn(x,.07)
for x in rng.uniform(.2,2.5,4): corn(x,.04)
whoosh(2.62);noise(4.3,5.7,.004,1500,7000,1.0,.05);noise(4.4,5.7,.003,300,1200,1.0,.05);pop(5.7,.45,300);thud(5.7,.3)
whoosh(6.45);sizzle(6.6,10.75,.006)
for i in range(8): corn(8.3+i*.16,.08)
noise(9.0,10.7,.003,300,1500,.4,.3)
whoosh(10.68);whoosh(11.78)
noise(11.9,12.5,.004,400,2500,.1,.2)
for i in range(3): tick(13.92+i*.09,.15)
clank(15.05,.05);whoosh(15.2,.5,.03);sizzle(15.35,18.35,.004)
for x in(16.5,16.65,16.8): corn(x,.12)
clank(17.0,.03)
for x in np.sort(rng.uniform(17.5,18.0,26)): tick(x,.1)
clank(18.2,.05);whoosh(18.35,.4,.025);noise(18.4,19.3,.006,120,700,.15,.25);sizzle(18.4,19.8,.0025)
noise(21.6,22.45,.006,120,700,.15,.25);whoosh(22.5,.5,.03);sizzle(22.4,25.75,.004)
ts=[];t=22.4
while t<23.9: ts.append(t);t+=max(.04,.35*np.exp(-(t-22.4)*1.6))*rng.uniform(.5,1.5)
t=23.9
while t<25.5: ts.append(t);t+=.08+.9*((t-23.9)/1.2)**2*rng.uniform(.7,1.3)
ts+=[25.65]
for x in ts: corn(x,.05+.04*rng.random())
clank(23.3,.03)
noise(26.5,27.2,.007,1500,6000,.15,.2)
whoosh(27.22);sizzle(27.3,28.65,.006)
noise(28.7,29.4,.02,150,1200,.08,.15);noise(28.7,29.4,.006,1200,4000,.08,.15);clank(30.0,.08);thud(30.0,.15);whoosh(30.45,.4,.02)
thud(31.55,.18);clank(31.55,.015);whoosh(31.92);pop(32.3,.07);pop(32.6,.05,300);pop(32.9,.06)
np.save('/tmp/v.npy',v);np.save('/tmp/s.npy',s)
m=load('mus/Groove_Grove.mp3','anull',4)[:n];m=np.pad(m,(0,n-len(m)));m*=.1/np.sqrt((m**2).mean())
env=sosfilt(butter(1,5,fs=sr,output='sos'),np.abs(v));duck=1-.5*np.clip(env/.03,0,1)
tt=np.arange(n)/sr;fade=np.clip((DUR-tt)/.8,0,1)*np.clip(tt/.15,0,1)
MG=float(sys.argv[1]) if len(sys.argv)>1 else .09
bed=(m*MG*duck+.75*s*(1-.35*np.clip(env/.03,0,1)))*fade
o=v+bed+room
vr=np.sqrt((v[np.abs(v)>.01]**2).mean());mr=np.sqrt(((m*MG*duck)[env>.03]**2).mean());print('voice over music dB',20*np.log10(vr/mr),'voice over bed dB',20*np.log10(vr/np.sqrt((bed[env>.03]**2).mean())))
sf.write('/tmp/pre0.wav',o/max(1,np.abs(o).max()/.95),sr);subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/pre0.wav','-af','volume=8dB,alimiter=limit=0.6:attack=3:release=60:level=false','/tmp/pre.wav'],check=True)
import json as J
r=subprocess.run(['ffmpeg','-i','/tmp/pre.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr;q=J.loads(r[r.rindex('{'):r.rindex('}')+1])
subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/pre.wav','-af',f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={q['input_i']}:measured_TP={q['input_tp']}:measured_LRA={q['input_lra']}:measured_thresh={q['input_thresh']}:offset={q['target_offset']}:linear=true",'-ar','48000','mix.wav'],check=True)
