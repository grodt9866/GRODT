import numpy as np,soundfile as sf,subprocess,json as J
from scipy.signal import butter,sosfilt
sr=48000;A=4.4;S0,S1=2.7,31.95;B=6.9;DUR=A+(S1-S0)+B;n=int(DUR*sr);rng=np.random.default_rng(9)
def load(f,af='anull',ss=0):
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(ss),'-i',f,'-af',af,'-ac','1','-ar',str(sr),'/tmp/y.wav'],check=True);return sf.read('/tmp/y.wav')[0]
CH='highpass=f=80,equalizer=f=3500:t=q:w=1.2:g=2,deesser=i=0.35,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=1.5'
v0=np.load('/tmp/v.npy');s0=np.load('/tmp/s.npy');ref=np.sqrt((v0[np.abs(v0)>.01]**2).mean())
v=np.zeros(n);s=np.zeros(n)
def place(dst,x,at):
    i=int(at*sr);x=x[:n-i];dst[i:i+len(x)]+=x
def vo(f,at):
    a=load(f,CH);a*=ref/np.sqrt((a[np.abs(a)>.01]**2).mean());place(v,a,at)
vo('raw3/ya.wav',0);place(v,v0[int(S0*sr):int(S1*sr)],A);place(s,s0[int(S0*sr):int(S1*sr)],A);vo('raw3/yb.wav',A+(S1-S0)+.15)
bp=lambda x,a,b:sosfilt(butter(4,[a,b],'band',fs=sr,output='sos'),x)
d=np.arange(int(3*sr))/sr;place(s,.05*bp(rng.standard_normal(len(d)),80,600)*np.clip(d/2.2,0,1)*np.exp(-np.clip(d-2.3,0,9)*6),0.1)
d=np.arange(int(1.6*sr))/sr;place(s,.35*np.sin(2*np.pi*(60*d-10*d*d))*np.exp(-d*2.5)+.08*bp(rng.standard_normal(len(d)),300,5000)*np.exp(-d*3),2.35)
m=load('mus/Groove_Grove.mp3','anull',40)[:n];m=np.pad(m,(0,n-len(m)));m*=.1/np.sqrt((m**2).mean())
env=sosfilt(butter(1,5,fs=sr,output='sos'),np.abs(v));duck=1-.5*np.clip(env/.03,0,1)
tt=np.arange(n)/sr;fade=np.clip((DUR-tt)/.8,0,1)*np.clip(tt/.15,0,1)
room=sosfilt(butter(2,[200,3000],'band',fs=sr,output='sos'),rng.standard_normal(n));room*=.0009/np.sqrt((room**2).mean())
o=v+(m*.13*duck+.75*s*(1-.35*np.clip(env/.03,0,1)))*fade+room
vr=np.sqrt((v[np.abs(v)>.01]**2).mean());print('voice over music dB',20*np.log10(vr/np.sqrt(((m*.13*duck)[env>.03]**2).mean())),'DUR',DUR)
sf.write('/tmp/yp0.wav',o/max(1,np.abs(o).max()/.95),sr);subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/yp0.wav','-af','volume=8dB,alimiter=limit=0.6:attack=3:release=60:level=false','/tmp/yp.wav'],check=True)
r=subprocess.run(['ffmpeg','-hide_banner','-i','/tmp/yp.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr;q=J.loads(r[r.rindex('{'):r.rindex('}')+1])
subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/yp.wav','-af',f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={q['input_i']}:measured_TP={q['input_tp']}:measured_LRA={q['input_lra']}:measured_thresh={q['input_thresh']}:offset={q['target_offset']}:linear=true",'-ar','48000','ytmix.wav'],check=True)
