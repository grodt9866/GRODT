#!/usr/bin/env python3
"""Stops a TikTok Shop video from repeating a past mistake (Kai, Dec 26, 2026). The list is ../mistakes.json.
  preflight.py list still|cut                      the lines to answer, as a JSON template
  preflight.py still answers.json still.jpg SCORE pass|fail     before spending ANY credits on that picture: every line answered,
                                                   a fresh Audrey's raw score of the PICTURE is 7+, product accuracy pass (Kai, Dec 29, 2026)
  preflight.py cut answers.json plan.json words.json out.mp4     before Audrey
  preflight.py schedule out.mp4 SCORE pass|fail    before Schedule: needs a passed cut check on this exact file, raw score 7+, product accuracy pass
  preflight.py ban clip.mp4 "why"                  a clip that failed review can't be used again
Answers: {"id": {"ok": true, "saw": "what is in the frames, at which seconds"}}. An empty or one-word 'saw' fails. Never answer from the prompt or from memory: look at the frames.
Exit 0 = go, 1 = stop. A stop is fixed in the picture, never by rewording an answer."""
import sys,json,hashlib,os,subprocess,re
R=os.path.dirname(os.path.abspath(__file__)); DB=os.path.join(R,"..","mistakes.json"); D=json.load(open(DB)); M=D["mistakes"]
sha=lambda p:hashlib.sha256(open(p,"rb").read()).hexdigest()
need=lambda st:[m for m in M if m["stage"] in (st,"both") and not m.get("auto")]
REPEAT=0.82  # measured Dec 26 on the nailer clips: true repeats 0.82-0.99, different shots 0.78 and under
def answers(st,f):
    A=json.load(open(f)); bad=[]
    for m in need(st):
        a=A.get(m["id"],{})
        if a.get("ok") is not True or len(str(a.get("saw","")).split())<4: bad.append(f"{m['id']} (failed {m['times']}x before): {m['do']}")
    return bad
def frame(v,t):
    import cv2
    c=cv2.VideoCapture(v); c.set(cv2.CAP_PROP_POS_MSEC,t*1000); ok,f=c.read()
    if not ok: sys.exit(f"STOP: can't read {v} at {t:.1f}s")
    return f
def sim(a,b):
    import cv2,numpy as np
    def g(f): f=f[int(f.shape[0]*.28):]; return cv2.GaussianBlur(cv2.resize(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY),(72,92),interpolation=cv2.INTER_AREA),(0,0),2).astype(np.float32)
    A=g(a); h,w=b.shape[:2]; best=-1
    for z in (.8,.9,1,1.12,1.25): best=max(best,cv2.matchTemplate(A,g(cv2.warpAffine(b,cv2.getRotationMatrix2D((w/2,h/2),0,z),(w,h),borderMode=cv2.BORDER_REPLICATE))[12:-12,10:-10],cv2.TM_CCOEFF_NORMED).max())
    return float(best)
PRICE=re.compile(r"\$\s*\d|\b(dollars?|bucks|cents)\b|\bunder\s+\d+\b(?!\s*(inch|in\b|second|minute|pound|ounce|feet|foot|lb))",re.I)
def offer(P,W,dur):  # Kai, Jan 1, 2027: percent off, never the price
    bad=[]; d=P.get("discount"); said=" ".join(w if isinstance(w,str) else w.get("w") or w.get("word") or w.get("text") or "" for w in W)
    if PRICE.search(said): bad.append(f"price-spoken: '{PRICE.search(said).group(0)}' in the voice; never a price, only the percent-off tag")
    if re.search(r"\d\s*(%|percent)",said,re.I): bad.append("percent-spoken: keep the number on the tag only, so it can be fixed if the sale changes")
    if not isinstance(d,dict) or "percent" not in d or len(str(d.get("seen","")).split())<4: return bad+['no-discount-read: plan.json needs "discount": {"percent": N or null, "at": seconds, "seen": "where and when it was read"}']
    if d["percent"] is None:
        if re.search(r"\bon sale\b|\bdeal\b|\bdiscount",said,re.I): bad.append("fake-sale: TikTok shows no percent off, but the voice says there is a sale")
    elif not (isinstance(d["percent"],(int,float)) and 0<d["percent"]<100): bad.append("discount percent must be the number TikTok shows")
    elif not (isinstance(d.get("at"),(int,float)) and 0<=d["at"]<=10): bad.append("offer-too-late: the percent-off tag must be on screen in the first 10 s")
    return bad
def problem(P,W):  # Kai, Jan 1, 2027: a good hook and the problem explained BEFORE the product. W = [{"s":start}, ...]
    p=P.get("problem"); bad=[]
    if not isinstance(p,dict): return ['no-problem-first: plan.json needs "problem": {"hook", "hook_score", "why", "product_at"} (README, HOOK, THEN THE PROBLEM)']
    if p.get("exempt")=="hammer": return []
    if len(str(p.get("hook","")).split())<3: bad.append("no-hook: write the exact first line in problem.hook")
    v=p.get("hook_score")
    if not (isinstance(v,(int,float)) and 9<=v<=10): bad.append("weak-hook: the hook must score 9 or 10, write five and use the best")
    if len(str(p.get("why","")).split())<6: bad.append("problem-not-explained: problem.why must say why it happens, as the voice says it")
    t=p.get("product_at"); d=P.get("discount") or {}
    if not (isinstance(t,(int,float)) and 5<=t<=9): return bad+["product-timing: the product comes in at 5 to 9 s, after the hook and the problem"]
    n=sum(w["s"]<t for w in W)
    if n<12: bad.append(f"problem-too-thin: only {n} words before the product, needs 12 or more")
    if isinstance(d,dict) and isinstance(d.get("at"),(int,float)) and d["at"]<t: bad.append("tag-before-product: the percent-off tag comes after the product arrives")
    return bad
def caption(O):
    f=O+".caption.txt"; t=open(f).read() if os.path.exists(f) else ""; bad=[]
    if len(t.split())<8: return [f"no-post-caption: write the post's caption to {f}"]
    if "#ad" not in re.findall(r"#\w+",t.lower()): bad.append("caption has no #ad")
    if len(re.findall(r"#\w+",t))<4: bad.append("caption needs #ad plus 3 to 5 hashtags")
    if PRICE.search(t): bad.append(f"caption has a price ('{PRICE.search(t).group(0)}')")
    if re.search("commission",t,re.I): bad.append("caption says commission (Kai: just don't)")
    return bad
def end(bad,what):
    if bad: print("STOP: "+what); [print(" -",b) for b in bad]; sys.exit(1)
    print("GO: "+what)
def main(a):
    if a[0]=="list": print(json.dumps({m["id"]:{"check":m["do"],"ok":False,"saw":""} for m in need(a[1])},indent=1)); return
    if a[0]=="ban":
        D["banned_clips"].append({"sha256":sha(a[1]),"clip":os.path.basename(a[1]),"why":a[2]}); json.dump(D,open(DB,"w"),indent=1,ensure_ascii=False); print("banned",a[1]); return
    if a[0]=="still":
        if len(a)!=5: sys.exit("STOP: usage: preflight.py still answers.json still.jpg SCORE pass|fail")
        f=a[2]+".still-ok.json"; h=sha(a[2]); bad=answers("still",a[1]); v=float(a[3])
        if os.path.exists(f): os.remove(f)
        if not 7<=v<=10: bad.append(f"picture scored {a[3]} raw, needs 7 to 10 (never round up)")
        if a[4]!="pass": bad.append("product accuracy did not pass on the picture: one wrong part or letter = new picture (free)")
        if not bad: json.dump({"sha256":h,"score":v},open(f,"w"))
        return end(bad,"still check for "+a[2])
    if a[0]=="cut":
        P,W,O=json.load(open(a[2])),json.load(open(a[3])),a[4]; bad=answers("cut",a[1]); ban={b["sha256"]:b["why"] for b in D["banned_clips"]}
        d3=P.get("format")=="3d"  # 3D tool explainer (Kai, Jan 1, 2027): our own render, so no Flow clip or prompt; motion is measured on the finished file
        one="shots" not in P and not d3  # finish.py's one-clip format (Dec 28, 2026: this check crashed on it, so the only format that ever passed was locked out)
        if one and not (P.get("beats") and P.get("clip")): sys.exit('STOP: plan.json needs "shots" (shots.py) or "clip" + "beats" (finish.py)')
        if one:  # the prompt book (Kai, Dec 28, 2026): no video without its prompt on record, or nothing can be learned from it
            if P.get("prompt_id") not in [t["id"] for t in json.load(open(os.path.join(R,"..","prompts.json")))["tries"]]: bad.append('no-prompt-on-record: plan.json needs "prompt_id", the id opened with prompts.py start')
        for c in ([O] if d3 else [P["clip"]] if one else sorted({s["clip"] for s in P["shots"]})):
            if sha(c) in ban: bad.append(f"reused-failed-clip: {c} already failed ({ban[sha(c)]})")
            r=subprocess.run([sys.executable,os.path.join(R,"motion_check.py"),c],capture_output=True,text=True)
            if r.returncode: bad.append(f"no-real-motion: {c}: {(r.stdout+r.stderr).strip().splitlines()[-1]}")
        said=[w if isinstance(w,dict) else w[2] for w in W]
        W=[w if isinstance(w,dict) else {"s":w[0],"e":w[1]} for w in W]  # shop-explainer's asr.py writes [start, end, word]
        wps=len(W)/(W[-1]["e"]-W[0]["s"])
        lim=3.5 if d3 else 2.6  # the 2.6 was set for 8 s clips; the explainer Kai approved and posted Jan 1 talks faster
        if wps>lim: bad.append(f"voice-too-fast: {wps:.2f} words a second, limit {lim}")
        dur=float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",O],capture_output=True,text=True).stdout); t=0; F=[]
        if one and not 7<=dur<=9.5: bad.append(f"one-clip format is 8 s, this is {dur:.1f} s")
        if d3 and not 25<=dur<=35.5: bad.append(f"3D explainer is 25 to 35 s (Kai, Jan 1, 2027), this is {dur:.1f} s")
        if d3: bad+=problem(P,W)+offer(P,said,dur)+caption(O)
        for s in ([] if one or d3 else P["shots"]):  # wide, close-up, wide of ONE moving clip is the format itself, not a repeat
            e=min(s["to"],dur); F.append((t,e,frame(O,(t+e)/2))); t=e
        for i in range(len(F)):
            for j in range(i):
                v=sim(F[i][2],F[j][2])
                if v>=REPEAT: bad.append(f"repeat-shot: shot {i+1} ({F[i][0]:.1f}-{F[i][1]:.1f}s) looks like shot {j+1} ({F[j][0]:.1f}-{F[j][1]:.1f}s), match {v:.2f}")
        if not bad: json.dump({"sha256":sha(O)},open(O+".preflight.json","w"))
        return end(bad,"cut check for "+O)
    if a[0] in ("schedule","handoff"):  # handoff: same gate, for a video Kai posts himself
        O=a[1]; f=O+".preflight.json"; bad=[]
        if a[0]=="schedule" and json.load(open(os.path.join(R,"..","kai_posts.json")))["left"]>0: bad.append("Kai posts this one himself: don't schedule it, hand it over (README, KAI POSTS THE NEXT TWO), check with: preflight.py handoff out.mp4 SCORE pass|fail")
        if not os.path.exists(f) or json.load(open(f))["sha256"]!=sha(O): bad.append("this exact file has no passed cut check")
        if float(a[2])<7: bad.append(f"raw score {a[2]} is under 7 (never round up)")
        if a[3]!="pass": bad.append("product accuracy did not pass")
        bad+=caption(O)
        return end(bad,a[0]+" check for "+O)
    sys.exit(__doc__)
if __name__=="__main__": main(sys.argv[1:] or ["help"])
