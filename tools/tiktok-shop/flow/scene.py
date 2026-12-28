"""scene.py plate.jpg out.mp4 seconds h=900 x=300 y=1500 [slide push zoom down right table=yl,yr tint=r,g,b front=mask.png test=1]
Puts the SELLER'S OWN photo of the product (sellercut.png) into an empty scene and walks a camera past it. The product is never drawn by AI, so it can't be wrong.
h = product height in px on the 1080x1920 plate, x,y = where the nose tip's bottom-left stands on the plate. Contact shadows go on the plate."""
import sys,os,subprocess,cv2,numpy as np,onnxruntime as ort
from huggingface_hub import hf_hub_download
K=dict(a.split('=',1) for a in sys.argv[4:]);k=lambda n,d:float(K.get(n,d))
s_=ort.InferenceSession(hf_hub_download('onnx-community/depth-anything-v2-small','onnx/model.onnx',local_dir=os.path.expanduser('~/.cache/depth')))
W,H=1080,1920;b=cv2.resize(cv2.imread(sys.argv[1]),(W,H),interpolation=cv2.INTER_AREA)
xx=cv2.resize(b,(518,924))[:,:,::-1]/255.;xx=((xx-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32)
e=cv2.resize(s_.run(None,{s_.get_inputs()[0].name:xx})[0].squeeze(),(W,H)).astype(np.float32);X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
bd=e.copy()
if K.get('table'):
    yl,yr=[float(v) for v in K['table'].split(',')];ed=(yl+(yr-yl)*X/W)*H;q=(Y>ed+.03*H)&(Y<ed+.17*H);c=np.linalg.lstsq(np.c_[X[q][::50],Y[q][::50],np.ones(q.sum())[::50]],bd[q][::50],rcond=None)[0];room=np.median(bd[(Y<ed-.12*H)&(Y>ed-.3*H)])
    bd=np.where(Y>ed,c[0]*X+c[1]*Y+c[2],np.minimum(cv2.GaussianBlur(bd,(0,0),25),room)).astype(np.float32)
bd=cv2.GaussianBlur(bd,(0,0),k('bgsmooth',5))/np.percentile(e,99.5)
C=cv2.imread(K.get('cut','sellercut.png'),-1);ys,xs=np.where(C[...,3]>128);C=C[ys.min():ys.max()+1,xs.min():xs.max()+1];h0,w0=C.shape[:2];sc=k('h',900)/h0;px,py=k('x',300),k('y',1500)
ti=[float(v) for v in K.get('tint','.95,.95,.95').split(',')][::-1];has=k('h',900)>0
if has:
    # shadows: tight and dark where nose and foot touch, soft and wide between them
    sh=np.zeros((H,W),np.float32);P=lambda u,v:(int(px+u*w0*sc),int(py+(v-1)*h0*sc))
    dk=k('dark',1)
    def ell(u,v,a_,b_,o,bl,ang=0): 
        t=np.zeros((H,W),np.float32);cv2.ellipse(t,P(u,v),(int(a_*w0*sc),int(b_*h0*sc)),ang,0,360,1,-1);return cv2.GaussianBlur(t,(0,0),bl*sc)*o
    an=k('ang',-6)
    for q in (ell(.38,.965,.50,.035,.55,34,an),ell(.10,.992,.105,.009,.85,5,2),ell(.66,.968,.15,.010,.85,6,an),ell(.62,.955,.24,.022,.6,16,an)): sh=1-(1-sh)*(1-np.clip(q*dk,0,1))
    b0=b.copy();b=np.clip(b*(1-.88*sh[...,None]),0,255).astype(np.uint8)
F=None
if K.get('front'): fm=cv2.resize(cv2.imread(K['front'],0),(W,H));F=np.dstack([b,cv2.GaussianBlur(fm,(0,0),.8)])
SL,PU,ZO,DN,RX=k('slide',160),k('push',.16),k('zoom',1.15),k('down',0),k('right',0);cx,cy=W*.5,H*.42
ax,ay=px+.4*w0*sc,py-.02*h0*sc;qa=float(bd[int(min(ay,H-1)),int(np.clip(ax,0,W-1))]) if has else float(np.median(bd[H//2:]));T=float(sys.argv[3])
mx=ZO*(1+PU*1.1)*sc*1.05;Cs=cv2.resize(C,None,fx=min(1,mx),fy=min(1,mx),interpolation=cv2.INTER_AREA) if has else None
if has:
    a_=Cs[...,3:].astype(np.float32)/255;cc=np.clip(Cs[...,:3].astype(np.float32)*np.array(ti)+k('lift',2),0,255);cc=cv2.GaussianBlur(cc.astype(np.float32),(0,0),k('soft',.5));Cp=np.dstack([cc*a_,a_]).astype(np.float32);r0=Cs.shape[0]/h0
def cam(t):
    u=t/T;return SL*(.5-u)+7*np.sin(2*np.pi*.9*t+.4),10*np.sin(2*np.pi*1.8*t)+4*np.sin(2*np.pi*.7*t),.02+PU*u
def frame(t):
    tx,ty,tz=cam(t);sx,sy=X.copy(),Y.copy()
    for _ in range(6):
        q=cv2.remap(bd,sx.astype(np.float32),sy.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);s=ZO*(1+tz*q);sx=(X-RX-cx-tx*(q-qa*.7))/s+cx;sy=(Y-cy-ty*(q+.25)-DN)/s+cy
    m1,m2=sx.astype(np.float32),sy.astype(np.float32);o=cv2.remap(b,m1,m2,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT).astype(np.float32)
    if has:
        s=ZO*(1+tz*qa);ox=RX+cx+tx*qa*.3+(ax-cx)*s;oy=cy+ty*(qa+.25)+DN+(ay-cy)*s   # the plate point under the tool, where it is on screen now
        z=s*sc/r0;M=np.float32([[z,0,ox-(ax-px)*s],[0,z,oy-(ay-(py-h0*sc))*s]]);l=cv2.warpAffine(Cp,M,(W,H),flags=cv2.INTER_LINEAR);o=o*(1-l[...,3:])+l[...,:3]
    if F is not None: l=cv2.remap(F,m1,m2,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT).astype(np.float32);a1=l[...,3:]/255;o=o*(1-a1)+l[...,:3]*a1
    return np.clip(o,0,255).astype(np.uint8)
if K.get('test'): cv2.imwrite(sys.argv[2],cv2.resize(np.hstack([frame(v*T) for v in (0,.5,1)]),None,fx=.45,fy=.45));sys.exit()
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-f','lavfi','-i','anoisesrc=c=brown:a=0.02:r=48000','-t',str(T),'-vf','noise=alls=6:allf=t,format=yuv420p','-c:v','libx264','-crf','12','-preset','veryfast','-c:a','aac',sys.argv[2]],stdin=subprocess.PIPE)
for i in range(round(T*30)): p.stdin.write(frame(i/30).tobytes())
p.stdin.close();p.wait()
