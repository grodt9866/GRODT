import numpy as np, scipy.io.wavfile as w, json, sys
from scipy.signal import butter,sosfilt,resample_poly
SR=48000
info=json.load(open(sys.argv[1])); tim=json.load(open("audio/timing2.json"))
D=info["D"]; N=int(SR*D); r=np.random.default_rng(3)
def env(n,a,d): t=np.arange(n)/SR; return np.minimum(1,t/max(a,1e-4))*np.exp(-t/d)
def place(buf,x,t,g=1.0):
    i=int(t*SR)
    if i>=len(buf) or i<0: return
    x=x[:len(buf)-i]; buf[i:i+len(x)]+=x*g
bp=lambda x,lo,hi: sosfilt(butter(2,[lo,hi],btype='band',fs=SR,output='sos'),x)
hp=lambda x,f: sosfilt(butter(2,f,btype='high',fs=SR,output='sos'),x)
lpf=lambda x,f: sosfilt(butter(2,f,btype='low',fs=SR,output='sos'),x)
chap=tim["chapters"]
def chap_at(t):
    for k,a,b in chap:
        if a-1.2<=t<b+1.2: return k
    return -1
# ---- music: 92 bpm; progressions rotate per chapter; drums drop during chapter cards ----
bpm=92; beat=60/bpm
PROG=[[(57,[220,261.6,329.6]),(57,[220,261.6,329.6]),(53,[174.6,220,261.6]),(55,[196,246.9,293.7])],
      [(53,[174.6,220,261.6]),(55,[196,246.9,293.7]),(57,[220,261.6,329.6]),(52,[164.8,207.7,246.9])],
      [(50,[146.8,174.6,220]),(53,[174.6,220,261.6]),(55,[196,246.9,293.7]),(57,[220,261.6,329.6])]]
midi=lambda m:440*2**((m-69)/12)
mus=np.zeros(N); drums=np.zeros(N); pad=np.zeros(N)
nb=int(D/beat)+2
kick_n=int(.35*SR); tt=np.arange(kick_n)/SR; KICK=np.sin(2*np.pi*(48+60*np.exp(-tt*28))*tt)*env(kick_n,.002,.11)
sh_n=int(.06*SR); SH=[hp(r.standard_normal(sh_n),6000)*env(sh_n,.004,.018) for _ in range(4)]
in_card=lambda t: any(C1-0 <= t < C0n for (k,C0_,C1),(kn,C0n,_) in zip(chap[:-1],chap[1:]))
for b in range(nb):
    t=b*beat; k=chap_at(t); card=in_card(t)
    if t>D: break
    if not card:
        place(drums,KICK,t,.8 if b%4 in(0,2) else .45)
        place(drums,SH[b%4],t+beat/2,.14);place(drums,SH[(b+1)%4],t,.07)
        if b%4==3 and k>=0: place(drums,hp(r.standard_normal(int(.12*SR)),2500)*env(int(.12*SR),.002,.05),t+beat*.75,.08)
    bar=b//4; prog=PROG[max(k,0)%3]; root,ch=prog[bar%4]
    # muted pluck bass on 8ths
    for h in (0,.5):
        f=midi(root-24+(12 if (b%4==3 and h) else 0)); n=int(.26*SR); x=np.arange(n)/SR
        pl=(np.sign(np.sin(2*np.pi*f*x))*.35+np.sin(2*np.pi*f*x))*env(n,.004,.085)
        place(mus,pl,t+h*beat,.3 if not card else .12)
    if b%4==0:
        n=int(4*beat*SR)+int(.3*SR); x=np.arange(n)/SR
        p=sum(np.sin(2*np.pi*f*x+np.sin(2*np.pi*.27*x))+.4*np.sin(2*np.pi*f*1.004*x) for f in ch)
        p=p*np.minimum(1,x/.5)*np.minimum(1,(n/SR-x)/.5); place(pad,p,t,.05 if not card else .09)
    # light keys arpeggio in later chapters for variation
    if k in (3,5,8) and not card:
        f=ch[(b*2)%3]*2; n=int(.4*SR); x=np.arange(n)/SR
        place(mus,np.sin(2*np.pi*f*x)*env(n,.003,.18)*.5+np.sin(2*np.pi*f*2*x)*env(n,.002,.06)*.15,t+beat*.5,.12)
mus=lpf(mus,900)+lpf(pad,1500)+drums
# ---- music drops (EDITING.md): abrupt cut, quick swell back in ----
for typ,t,dur in info["SFX"]:
    if typ!="drop": continue
    a=int((t-.04)*SR); b=int((t+dur)*SR); rb=int(.35*SR)
    if a<0 or a>=N: continue
    g=np.ones(N); cut=int(.03*SR)
    g[a:a+cut]=np.linspace(1,.04,len(g[a:a+cut])); g[a+cut:b]=.04
    g[b:b+rb]=np.linspace(.04,1,len(g[b:b+rb]))
    mus*=g
fade=np.ones(N); i=int((D-2.0)*SR); fade[i:]=np.linspace(1,0,N-i)**1.5; mus*=fade
# ---- sfx ----
sfx=np.zeros(N)
def tick():
    n=int(.04*SR); x=np.arange(n)/SR; f=2000+r.random()*600; return bp(r.standard_normal(n),f*.7,f*1.3)*env(n,.001,.008)+.4*np.sin(2*np.pi*f*.5*x)*env(n,.001,.01)
def whoosh(dur,f0,f1):
    n=int(dur*SR); x=r.standard_normal(n); out=np.zeros(n); seg=1024
    for s in range(0,n,seg):
        fr=f0+(f1-f0)*(s/n); out[s:s+seg]=bp(x[s:s+seg],max(80,fr*.6),fr*1.4)
    return lpf(out,8000)*np.sin(np.pi*np.arange(n)/n)**2
def snap():
    n=int(.18*SR); x=np.arange(n)/SR
    return np.sin(2*np.pi*(180+60*np.exp(-x*30))*x)*env(n,.001,.05)*.6+hp(r.standard_normal(n),1500)*env(n,.0005,.012)+bp(r.standard_normal(n),800,4000)*env(n,.01,.06)*.35
def pop():
    n=int(.12*SR); x=np.arange(n)/SR; f=700+r.random()*500; return np.sin(2*np.pi*(f+f*1.5*np.exp(-x*40))*x)*env(n,.002,.035)
def thunk():
    n=int(.35*SR); x=np.arange(n)/SR; return np.sin(2*np.pi*(70+80*np.exp(-x*35))*x)*env(n,.001,.09)*.9+lpf(r.standard_normal(n),2500)*env(n,.0005,.03)*.6
def stamp():
    n=int(.3*SR); x=np.arange(n)/SR; return np.sin(2*np.pi*(90+50*np.exp(-x*40))*x)*env(n,.001,.07)+lpf(r.standard_normal(n),3500)*env(n,.0005,.04)*.9
def tape():
    n=int(.7*SR); x=np.arange(n)/SR; ratchet=(np.sin(2*np.pi*38*x)>0.6).astype(float)
    return bp(r.standard_normal(n),2500,7000)*ratchet*env(n,.02,.4)*.6+whoosh(.7,1800,3500)*.4
def check():
    n=int(.15*SR); x=np.arange(n)/SR; return (np.sin(2*np.pi*1320*x)+.5*np.sin(2*np.pi*1980*x))*env(n,.002,.06)
def hit():
    n=int(1.6*SR); x=np.arange(n)/SR; return np.sin(2*np.pi*55*x)*env(n,.002,.45)*.8+lpf(r.standard_normal(n),3000)*env(n,.001,.06)*.5
def chapter():
    return whoosh(.8,400,2500)*.8+hit()[:int(.8*SR)]*.35
def slash():
    return whoosh(.25,3000,1200)*1.2
GEN={"tick":(tick,.5),"whoosh":(lambda:whoosh(.6,300,2200),.42),"whooshOut":(lambda:whoosh(.45,1800,400),.3),"snap":(snap,.55),"pop":(pop,.4),
     "thunk":(thunk,.8),"stamp":(stamp,.75),"tape":(tape,.35),"check":(check,.3),"hit":(hit,.6),"chapter":(chapter,.5),"slash":(slash,.6)}
for typ,t,g in info["SFX"]:
    if typ=="drop": continue
    f,base=GEN[typ]; place(sfx,f(),t,base*g)
# ---- voice ----
vsr,v=w.read("audio/vo_full.wav"); v=resample_poly(v.astype(np.float64)/32768,SR,vsr); voice=np.zeros(N); place(voice,v,0,1.0)
venv=lpf(np.abs(voice),3); duck=1-0.5*np.clip(venv/(np.percentile(venv,99)+1e-9)*2,0,1)
db=lambda x:10**(x/20)
mix=voice+mus*duck*db(-22)+sfx*db(-9)
w.write('audio/music_stem.wav',SR,(np.clip(mus*db(-22)/0.3,-1,1)*32767).astype(np.int16))
mix/=np.max(np.abs(mix))/0.89
w.write(sys.argv[2],SR,(mix*32767).astype(np.int16))
