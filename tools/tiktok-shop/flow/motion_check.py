#!/usr/bin/env python3
"""Real-motion gate for TikTok Shop clips. Run on the RAW Flow clip, before finish.py (captions would count as motion).
Usage: motion_check.py clip.mp4        exit 0 = PASS, 1 = FAIL
Catches what TikTok calls "Still Frame Content": frozen stretches, and a still photo that is only zoomed, panned or rotated.
Compares frames half a second apart. "move" = how far points travel; "real" = what is left after removing the best
single zoom/pan/rotate/skew, i.e. things moving differently from each other (hand, snow, depth). A moved photo has real ~ 0.
Both are % of frame width. It can't judge quality: still watch the frames."""
import sys,cv2,numpy as np
W=360; MOVE=0.25; REAL=0.12
cap=cv2.VideoCapture(sys.argv[1]); fps=cap.get(cv2.CAP_PROP_FPS) or 24
step=max(1,round(fps/2)); fr=[]; i=0
while True:
    ok,f=cap.read()
    if not ok: break
    if i%step==0: fr.append(cv2.cvtColor(cv2.resize(f,(W,round(f.shape[0]*W/f.shape[1])),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY))
    i+=1
if len(fr)<6: sys.exit("FAIL: clip unreadable or under 3 seconds")
rows=[]
for a,b in zip(fr,fr[1:]):
    p=cv2.goodFeaturesToTrack(a,600,0.005,6)
    if p is None: rows.append((0,0)); continue
    q,s,_=cv2.calcOpticalFlowPyrLK(a,b,p,None,winSize=(21,21),maxLevel=4)
    r,s2,_=cv2.calcOpticalFlowPyrLK(b,a,q,None,winSize=(21,21),maxLevel=4)
    good=(s.ravel()==1)&(s2.ravel()==1)&(np.linalg.norm((p-r).reshape(-1,2),axis=1)<1)
    p,q=p.reshape(-1,2)[good],q.reshape(-1,2)[good]
    if len(p)<20: rows.append((None,None)); continue
    move=float(np.percentile(np.linalg.norm(q-p,axis=1),75))
    H,_=cv2.findHomography(p,q,cv2.RANSAC,1.0)
    res=np.linalg.norm(cv2.perspectiveTransform(p[None],H)[0]-q,axis=1) if H is not None else np.zeros(1)
    rows.append((move*100/W,float(np.percentile(res,90))*100/W))
ok=[r for r in rows if r[0] is not None]
for k,r in enumerate(rows): print(f"{k/2:4.1f}s  "+("untrackable (fast motion or blur)" if r[0] is None else f"move {r[0]:5.2f}  real {r[1]:5.2f}"))
bad=[]
if len(ok)<len(rows)/2: bad.append("couldn't track most of the clip: check it by eye, redo if unsure")
still=[r[0] is not None and r[0]<MOVE and r[1]<REAL for r in rows]
if any(x and y for x,y in zip(still,still[1:])): bad.append("nothing moves for a second or more")
share=sum(r[1]>=REAL for r in ok)/max(1,len(ok))
if share<0.6: bad.append(f"only a moving photo: real motion in {share:.0%} of the clip, needs 60%")
print("FAIL: "+"; ".join(bad) if bad else f"PASS: real motion in {share:.0%} of the clip"); sys.exit(bool(bad))
