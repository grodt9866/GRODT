#!/usr/bin/env python3
"""False-cut transition for long videos (Kai, Dec 27, 2026: "Make the transition a little more smooth").
The peak dives into something plain inside the shot (window glass, sky, dark helmet, grass), that fills the frame, and the
beginning fades up under it still moving the same way. Sound overlaps the picture cut on both sides: the peak rings out past
it, the next scene's music starts before it, a quiet whoosh peaks on it. No silence, no title card, no REWIND tag.

  picture: peakcut.py pic peak.mp4 body.mp4 X Y out.mp4 [--band 850] [--end-zoom 16]
     peak.mp4 ends at the cut, body.mp4 starts at it; same size and fps. X,Y = point in peak.mp4's LAST frame to dive into
     (a plain patch at least 1/16 of the frame wide, no text on it). Rows under --band (caption strip) never zoom.
     Best: render both clips WITHOUT captions and chips, and add those afterwards.
  sound:   peakcut.py mix peak_voice.wav peak_bed.wav body_voice.wav body_music.wav out.wav
     Files at mix level (music already ducked). peak_voice ends mid-sentence, right before the word that gives the result away.
     Body voice starts 0.42 s after the cut, so start body.mp4's words there too.
"""
import sys,subprocess,numpy as np
DIVE,FADE_BEFORE,FADE,GAP=.55,.10,.27,.42
def probe(f):
    o=subprocess.run(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height,r_frame_rate','-of','csv=p=0',f],capture_output=True,text=True).stdout.strip().split(',')
    a,b=map(int,o[2].split('/'));return int(o[0]),int(o[1]),a/b
def pic(A):
    import cv2
    band=int(A[A.index('--band')+1]) if '--band' in A else None; endz=float(A[A.index('--end-zoom')+1]) if '--end-zoom' in A else 16
    pk,bd,X,Y,out=A[0],A[1],float(A[2]),float(A[3]),A[4]
    W,H,fps=probe(pk); assert (W,H)==probe(bd)[:2],'clips must be the same size'
    ca,cb=cv2.VideoCapture(pk),cv2.VideoCapture(bd); F=[]
    ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(fps),'-i','-','-c:v','libx264','-crf','17','-preset','veryfast','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
    nd=round(DIVE*fps)
    while True:                       # stream everything before the dive, hold the last nd frames
        ok,f=ca.read()
        if not ok: break
        F.append(f)
        if len(F)>nd: ff.stdin.write(F.pop(0).tobytes())
    def z_at(im,z,x,y):
        w,h=W/z,H/z; l=min(max(x-w/2,0),W-w); t=min(max(y-h/2,0),H-h)
        r=cv2.warpAffine(im,np.array([[z,0,-l*z],[0,z,-t*z]],np.float32),(W,H),flags=cv2.INTER_LINEAR)
        if band: r[band:]=im[band:]
        return r
    def dive(im,t):                   # accelerates in, 9-sample motion blur
        acc=np.zeros((H,W,3),np.float32)
        for q in range(9):
            u=max(0,(t+(q/9-.5)*.028+DIVE)/DIVE); k=min(1,u*1.6)
            cv2.accumulate(z_at(im,float(np.exp(np.log(endz)*u**2.4)),W/2+(X-W/2)*k,H/2+(Y-H/2)*k),acc)
        return (acc/9).astype(np.uint8)
    def land(im,t):                   # keeps moving forward, then settles back to the real framing by itself
        u=min(1,max(0,(t+FADE_BEFORE)/.95)); return z_at(im,1+.05*np.sin(np.pi*u)*(1-u*.3),W/2,H*.52)
    ok,b0=cb.read(); k=-len(F); body=b0
    while True:
        t=k/fps
        if k>0:
            ok,body=cb.read()
            if not ok: break
        a=F[k+len(F)] if k<0 else F[-1]
        m=min(1,max(0,(t+FADE_BEFORE)/FADE)); m=m*m*(3-2*m)
        im=dive(a,t) if m==0 else land(body,t) if m==1 else cv2.addWeighted(dive(a,t),1-m,land(b0 if k<0 else body,t),m,0)
        ff.stdin.write(im.tobytes()); k+=1
    ff.stdin.close(); ff.wait()
def mix(A):
    import soundfile as sf
    SR=48000
    def rd(f):
        r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True); return np.frombuffer(r.stdout,np.float32).astype(float)
    def lp(x,f): X=np.fft.rfft(x); q=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/(1+(q/f)**4),len(x))
    va,ba,vb,mb=map(rd,A[:4]); c=len(va); rv=np.sqrt(np.mean(va[np.abs(va)>1e-4]**2)); rng=np.random.default_rng(4)
    n=c+int(GAP*SR)+len(vb); o=np.zeros(n+SR)
    def add(x,q):
        if q<0: x=x[-q:]; q=0
        x=x[:len(o)-q]; o[q:q+len(x)]+=x
    f=int(.06*SR); va[-f:]*=np.linspace(1,0,f); add(va,0); add(vb,c+int(GAP*SR))
    bed=np.resize(ba,c); f=int(.12*SR); bed[-f:]=bed[-f:]*np.linspace(1,0,f)+lp(bed,500)[-f:]*np.linspace(0,1,f); add(bed,0)
    tl=min(int(.7*SR),c); add(lp(bed[-tl:][::-1],500)*np.linspace(1,0,tl)**2,c)          # the peak rings out
    L=int(.7*SR); ir=lp(rng.normal(size=L)*np.exp(-np.arange(L)/SR*8),2600); ir/=np.sqrt(np.sum(ir**2))
    w0=va[-int(.35*SR):]; N=len(w0)+L; wet=np.fft.irfft(np.fft.rfft(w0,N)*np.fft.rfft(ir,N),N)*.5; add(wet*np.clip(np.arange(N)/(.3*SR),0,1),c-len(w0))
    x=np.arange(SR)/SR; e=np.where(x<.6,(x/.6)**4,np.exp(-(x-.6)*6)); no=rng.normal(size=SR)
    ws=(lp(no,900)-lp(no,180))*e+.35*(lp(no,3000)-lp(no,900))*e**2; add(ws*rv*.55/np.abs(ws).max(),c-int(.6*SR))
    s=c-int(.3*SR); mu=np.resize(mb,n-s).copy(); f=int(.75*SR); mu[:f]*=np.linspace(0,1,f); add(mu,s)   # next scene's music leads
    o=o[:n]; o/=max(1,np.abs(o).max()/.95); sf.write(A[4],np.stack([o,o],1),SR); print(f'cut {c/SR:.3f}s, body voice {c/SR+GAP:.3f}s, total {n/SR:.2f}s')
if __name__=='__main__':
    if len(sys.argv)<6: sys.exit(__doc__)
    {'pic':pic,'mix':mix}[sys.argv[1]](sys.argv[2:])
