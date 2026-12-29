# Benchwarmer audio: original synthesized bed + SFX + Edward voice, ducked. No outside music files.
import json, numpy as np, soundfile as sf, sys
SR=48000; T=json.load(open('timing.json')); L=[l['start'] for l in T['lines']]
dur=float(sys.argv[1]); n=int(dur*SR); t=np.arange(n)/SR; rng=np.random.default_rng(7)
bed=np.zeros(n)
def put(sig,at,gain=1.0):
    i=int(at*SR); j=min(n,i+len(sig));
    if i<n: bed[i:j]+=gain*sig[:j-i]
def kick():
    tt=np.arange(int(.32*SR))/SR; f=45+80*np.exp(-tt*28); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*9)
def clap():
    tt=np.arange(int(.18*SR))/SR; x=rng.standard_normal(len(tt)); x=np.diff(np.r_[0,x]); return x*np.exp(-tt*28)*.5
def hat():
    tt=np.arange(int(.05*SR))/SR; x=np.diff(np.r_[0,rng.standard_normal(len(tt))]); return np.diff(np.r_[0,x])*np.exp(-tt*90)*.25
bpm=96; beat=60/bpm; end=dur-1.2
k,c,h=kick(),clap(),hat()
b=0.0; i=0
while b<end:
    if i%4 in (0,2) or (i%8==7): put(k,b,.9)
    if i%4 in (1,3): put(c,b,.55)
    put(h,b+beat/2,.6); put(h,b,.35)
    b+=beat; i+=1
# bass: A minor pulse, 8ths, root pattern A A F G
roots=[55.0,55.0,43.65,49.0]
b=0.0; i=0
while b<end:
    f=roots[(i//8)%4]; tt=np.arange(int(beat/2*SR))/SR; s=np.tanh(2.5*np.sin(2*np.pi*f*tt))*np.exp(-tt*5)
    put(s,b,.33); b+=beat/2; i+=1
# low pad
pad=np.zeros(n)
for f in (110,164.8,220): pad+=np.sin(2*np.pi*f*t+rng.uniform(0,6))*.05
pad*=np.clip(t/2,0,1)*np.clip((end-t)/1.0,0,1); bed+=pad
bed[t>end]*=0
# end sting
tt=np.arange(int(1.4*SR))/SR; put((np.sin(2*np.pi*220*tt)+.6*np.sin(2*np.pi*330*tt)+.4*np.sin(2*np.pi*440*tt))*np.exp(-tt*3)*.25,end)
put(kick(),end,1.2)
# duck under the voice
voice,vsr=sf.read('vo.wav'); assert vsr==24000
v=np.interp(np.arange(n)/SR, np.arange(len(voice))/vsr, voice, right=0)
env=np.convolve(np.abs(v),np.ones(int(.08*SR))/int(.08*SR),'same'); duck=1-0.62*np.clip(env/0.04,0,1)
duck=np.convolve(duck,np.ones(int(.12*SR))/int(.12*SR),'same')
bed*=duck*0.55
# sfx
sfx=np.zeros(n)
def whoosh(at,g=.35):
    m=int(.35*SR); tt=np.arange(m)/SR; x=rng.standard_normal(m); y=np.zeros(m); a=0
    for q in range(m):
        al=0.02+0.25*(q/m); a+=al*(x[q]-a); y[q]=a
    y*=np.sin(np.pi*tt/.35)**2; i=int(at*SR); j=min(n,i+m); sfx[i:j]+=g*y[:j-i]/np.max(np.abs(y))
def thud(at,g=.8):
    tt=np.arange(int(.4*SR))/SR; s=np.sin(2*np.pi*np.cumsum(38+60*np.exp(-tt*20))/SR)*np.exp(-tt*7); i=int(at*SR); j=min(n,i+len(s)); sfx[i:j]+=g*s[:j-i]
def pop(at,g=.25):
    tt=np.arange(int(.08*SR))/SR; s=np.sin(2*np.pi*(900-5000*tt)*tt)*np.exp(-tt*50); i=int(at*SR); j=min(n,i+len(s)); sfx[i:j]+=g*s[:j-i]
for x in (L[1],L[3],L[5],L[7],L[8],L[9],L[10],L[11],L[13],L[14],L[16]): whoosh(x-0.12)
thud(L[2]+0.06); thud(L[3],.6); thud(L[7]+0.27,.6); thud(L[8]+0.26); thud(L[11]+0.33,.5)
for x in (L[10]+0.6,L[10]+2.2,L[12]-0.1,L[14],L[16],L[16]+1.1,L[17]): pop(x)
mix=bed+sfx*0.5+v*1.0
mix/= max(1.0,np.max(np.abs(mix))/0.95)
sf.write('mix_raw.wav',np.stack([mix,mix],1),SR)
print('ok')
