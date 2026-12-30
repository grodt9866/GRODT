# BENCHWARMER kit mix: original music bed + stadium ambience + SFX + Edward, ducked, with music drops.
# usage: python3 mix.py cues.json vo.wav out_mix.wav
# cues.json (exported from the page's window.CUES by cues.mjs):
#   {"dur":54.0,"bpm":92,"key":"A","seed":3,"drops":[[33.7,1.2]],"crowd":[[0,0.25],[29,0.25],[30.5,1.0],[33.5,0.3]],
#    "sfx":[["whoosh",4.2],["hit",20.6,1.0],["roar",31.2],["whistle",33.0],["rewind",33.75],["stamp",31.6],["pop",12.0],["tick",15.0]]}
# Every song differs (bpm, key, seed, pattern) so Benchwarmer videos don't all sound alike (Kai: "they all look the same").
import json, sys, numpy as np, soundfile as sf
C=json.load(open(sys.argv[1])); SR=48000; dur=C['dur']; n=int(dur*SR); t=np.arange(n)/SR
rng=np.random.default_rng(C.get('seed',7))
KEYS={'A':55.0,'G':49.0,'E':41.2,'D':36.7,'C':32.7,'F':43.65,'B':61.7}
root=KEYS.get(C.get('key','A'),55.0); bpm=C.get('bpm',92); beat=60/bpm; end=dur-1.2
bed=np.zeros(n)
def put(buf,sig,at,g=1.0):
    i=int(at*SR); j=min(n,i+len(sig))
    if 0<=i<n: buf[i:j]+=g*sig[:j-i]
def kick():
    tt=np.arange(int(.32*SR))/SR; f=45+85*np.exp(-tt*30); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*9)
def snare():
    tt=np.arange(int(.22*SR))/SR; x=np.convolve(rng.standard_normal(len(tt)),np.ones(6)/6,'same'); return (x*.35+np.sin(2*np.pi*190*tt)*.6)*np.exp(-tt*26)*.55
def hat(open_=False):
    # soft shaker: a very short burst of high-passed noise with random level. Kai, Dec 17, 2026: the old hat
    # (pure 5-10 kHz sine partials) sounded like a clock "ticking" under the Purdy video. Kept short and quiet
    # so it never becomes the hiss Kai called "fuzzy" on Dec 15.
    L=int((.09 if open_ else .03)*SR); tt=np.arange(L)/SR
    x=np.diff(np.diff(rng.standard_normal(L+2)))/4          # 2nd difference = steep high-pass, no tonal ring
    x=np.convolve(x,np.ones(3)/3,'same')                     # take the harsh top off
    env=np.minimum(1,tt/.002)*np.exp(-tt*(28 if open_ else 75))
    return x*env*.05*rng.uniform(.75,1.0)
# drum pattern variant by seed: marching-band toms or trap hats
variant=C.get('seed',7)%3
k,s=kick(),snare(); b=0.0; i=0
while b<end:
    if i%4==0 or (variant==1 and i%8==3) or (variant==2 and i%4==2): put(bed,k,b,.9)
    if i%4 in (1,3): put(bed,s,b,.55)
    sw=beat*.06  # light swing on the off-beat so it grooves instead of ticking
    if variant==2:  # trap feel: 8ths (was 16ths), with a short roll into every 4th bar
        put(bed,hat(),b,.3); put(bed,hat(),b+beat/2+sw,.4)
        if i%16==15:
            for q in range(4): put(bed,hat(),b+beat/2+q*beat/8,.2+.05*q)
    else:
        put(bed,hat(),b+beat/2+sw,.45); put(bed,hat(i%8==7),b,.25)
    if variant==0 and i%8 in (6,7):  # snare roll into the bar (marching feel)
        for q in range(3): put(bed,s,b+q*beat/3,.25)
    b+=beat; i+=1
# bass + stab chords (minor): i - VI - VII - i or i - iv - VI - V
prog=[[0,0,-4,-2],[0,5,-4,-5],[0,-2,-4,-5]][variant]
b=0.0; i=0
while b<end:
    f=root*2**(prog[(i//8)%4]/12); tt=np.arange(int(beat/2*SR))/SR
    put(bed,np.tanh(2.6*np.sin(2*np.pi*f*tt))*np.exp(-tt*5),b,.32)
    if i%8==0:  # brass-ish stab on the bar
        tt2=np.arange(int(.5*SR))/SR; ch=sum(np.sign(np.sin(2*np.pi*f*4*r*tt2))*.2 for r in (1,1.189,1.498))*np.exp(-tt2*6)
        ch=np.convolve(ch,np.ones(24)/24,'same'); put(bed,ch,b,.16)
    b+=beat/2; i+=1
bed[t>end]=0
tt=np.arange(int(1.4*SR))/SR; put(bed,(np.sin(2*np.pi*root*4*tt)+.6*np.sin(2*np.pi*root*6*tt)+.4*np.sin(2*np.pi*root*8*tt))*np.exp(-tt*3)*.25,end); put(bed,kick(),end,1.2)
# music drops: cut the bed for the reveal (EDITING.md "music drop"), with 40 ms ramps
gate=np.ones(n)
for a,d in C.get('drops',[]):
    i,j=int(a*SR),int((a+d)*SR); r=int(.04*SR); gate[i:j]=0; gate[max(0,i-r):i]=np.linspace(1,0,min(r,i)); gate[j:j+r]=np.linspace(0,1,len(gate[j:j+r]))
bed*=gate
# stadium ambience: band-passed pink noise, level automation from "crowd"
x=rng.standard_normal(n); amb=np.zeros(n); a=0.0
alpha=0.05
amb=np.convolve(x,np.ones(40)/40,'same')-np.convolve(x,np.ones(400)/400,'same')
lev=np.interp(t,[c[0] for c in C.get('crowd',[[0,.25]])],[c[1] for c in C.get('crowd',[[0,.25]])])
amb=amb/np.max(np.abs(amb))*lev*.22*(1+.15*np.sin(2*np.pi*.23*t))
# sfx
sfx=np.zeros(n)
def whoosh(g=.35):
    m=int(.35*SR); tt=np.arange(m)/SR; x=rng.standard_normal(m); y=np.convolve(x,np.ones(30)/30,'same'); y*=np.sin(np.pi*tt/.35)**2; return g*y/np.max(np.abs(y))
def thud(g=.8):
    tt=np.arange(int(.4*SR))/SR; return g*np.sin(2*np.pi*np.cumsum(38+60*np.exp(-tt*20))/SR)*np.exp(-tt*7)
def hit(g=1.0):   # pads/helmet collision: crack + body thud
    tt=np.arange(int(.35*SR))/SR; cr=rng.standard_normal(len(tt))*np.exp(-tt*60); cr=np.diff(np.r_[0,cr]); return g*(cr*.9+thud(1.0)[:len(tt)]*.9)
def pop(g=.25):
    tt=np.arange(int(.08*SR))/SR; return g*np.sin(2*np.pi*(900-5000*tt)*tt)*np.exp(-tt*50)
def tick(g=.18):
    tt=np.arange(int(.03*SR))/SR; return g*np.sin(2*np.pi*2400*tt)*np.exp(-tt*120)
def whistle(g=.22):
    tt=np.arange(int(.9*SR))/SR; f=3100+60*np.sign(np.sin(2*np.pi*28*tt)); return g*np.sin(2*np.pi*np.cumsum(f)/SR)*np.clip(tt/.03,0,1)*np.clip((.9-tt)/.1,0,1)
def roar(g=.9):   # crowd eruption: swelling noise with a long tail
    m=int(3.2*SR); tt=np.arange(m)/SR; x=rng.standard_normal(m); y=np.convolve(x,np.ones(25)/25,'same')-np.convolve(x,np.ones(300)/300,'same')
    env=np.clip(tt/.25,0,1)*np.exp(-np.clip(tt-.6,0,None)*1.1); return g*y/np.max(np.abs(y))*env
def rewind(g=.35):
    m=int(.75*SR); tt=np.arange(m)/SR; f=900+2600*(tt/.75)**2; return g*np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.25*np.sin(np.pi*tt/.75)
def stamp(g=.9): return thud(g)+np.r_[snare()*1.2,np.zeros(int(.4*SR)-len(snare()))][:int(.4*SR)]
F={'whoosh':whoosh,'thud':thud,'hit':hit,'pop':pop,'tick':tick,'whistle':whistle,'roar':roar,'rewind':rewind,'stamp':stamp}
for c in C.get('sfx',[]):
    typ,at=c[0],c[1]
    if typ=='roar' and not C.get('crowd_on'): continue
    g=c[2] if len(c)>2 else None
    sig=F[typ]() if g is None else F[typ](g); put(sfx,sig,at)
# voice + duck
voice,vsr=sf.read(sys.argv[2]); voice=voice if voice.ndim==1 else voice.mean(1)
v=np.interp(t,np.arange(len(voice))/vsr,voice,right=0)
env=np.convolve(np.abs(v),np.ones(int(.08*SR))/int(.08*SR),'same'); duck=1-0.62*np.clip(env/0.04,0,1); duck=np.convolve(duck,np.ones(int(.12*SR))/int(.12*SR),'same')
# Kai, Dec 15, 2026: "remove the fuzzy audio": the noise crowd bed and roar hissed under the voice. Off; set "crowd_on": true to bring it back.
if not C.get('crowd_on'): amb*=0
sfxd=sfx*(.45+.55*duck)  # effects dip under words too (Dec 26, 2026)
under=bed*duck*.55*C.get('bed',1.0)+amb*duck**.5+sfxd*.55
# AUTO BALANCE (Dec 26, 2026): music + effects always end up 10 dB under Edward while he talks; before this they sat about 4 dB under
_w=int(.05*SR); _r=lambda x:np.sqrt(np.convolve(x*x,np.ones(_w)/_w,'same')[::_w]+1e-12); _v=_r(v); _on=_v>.03
def over(): return 20*np.log10(np.sqrt(np.mean(_v[_on]**2))/np.sqrt(np.mean(_r(under)[_on]**2)))
if _on.any(): under*=min(1.0,10**((over()-10)/20)); print(f'VOICE OVER MUSIC {over():.1f} dB (want 9 or more)')
mix=under+v
mix/=max(1.0,np.max(np.abs(mix))/0.95)
sf.write(sys.argv[3],np.stack([mix,mix],1),SR); print('ok',round(dur,2))
