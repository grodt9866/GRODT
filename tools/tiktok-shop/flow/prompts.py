#!/usr/bin/env python3
"""The prompt book: each video's Flow prompt starts from the best one so far and changes ONE thing (Kai, Dec 28, 2026:
"making the prompts better and better every time we post study what worked and what failed and fix them"). Data: ../prompts.json
  prompts.py report                      what passes and what fails, by model and by product, and what is still open
  prompts.py best PRODUCT                the winning still and motion prompt to start from
  prompts.py start new.json              BEFORE spending credits: checks the wording, then opens the try. Exit 1 = fix the prompt
      {"id","product","model","based_on":"<id from best>","changed":"the ONE thing that is different","still_prompt","motion_prompt","still":"<path of the picture that passed preflight.py still>",
       "fit":{"pieces":1,"rigid":true|"wound" (retractable straps only),"parts_move_in_clip":false,"small_print":"none|hidden|large|visible"[,"why_visible":"..."]},
       "stock":{"read":"<UTC ISO, under 3 h old>","in_stock":true,"seen":"In stock (2.5K)"}}
  prompts.py close ID SCORE pass|fail MOTION "lesson" [mistake-id ...]     after the last review (SCORE none = never reviewed)
  prompts.py live ID YYYY-MM-DD          once it is scheduled
  prompts.py stats ID VIEWS WATCH_S CLICKS ORDERS     about 48 h after it went live, '-' = Studio doesn't show it
start refuses while an earlier try has no lesson, so nothing is learned twice or skipped."""
import sys,json,os,re,hashlib
R=os.path.dirname(os.path.abspath(__file__)); DB=os.environ.get("PROMPTS_DB",os.path.join(R,"..","prompts.json"))
MISTAKES=os.path.join(R,"..","mistakes.json"); D=json.load(open(DB)); T=D["tries"]
opened=lambda:[t for t in T if t.get("open")]
won=lambda t:not t.get("open") and (t["score"] or 0)>=7 and t["accuracy"]=="pass"
def save(): json.dump(D,open(DB,"w"),indent=1,ensure_ascii=False)
def get(i):
    m=[t for t in T if t["id"]==i]
    if not m: sys.exit("STOP: no try called "+i)
    return m[0]
def best(p):
    k=p.lower(); w=[t for t in T if won(t) and any(x in t["product"].lower() for x in k.split() if len(x)>2)]
    return max(w or [t for t in T if won(t)],key=lambda t:(bool(t["still_prompt"]),t["score"])),bool(w)
MUST=[(r"walk|steps? (slowly|forward)","the hand or camera walks (a lift or a tool standing still failed the motion check)"),
 (r"(whole|entire) clip|start to end|first (frame|second) to the last","motion lasts the whole clip"),
 (r"no turning|no wrist turn|not? (turn|rotat)|same (side|way|three-quarter)","same side to the camera, no turning"),
 (r"rigid and .{0,12}unchanged|sharp and unchanged","product 'rigid and unchanged'"),
 (r"never freezes|never stop","the scene never freezes"),(r"no added text","no added text"),(r"one continuous shot","one continuous shot")]
NEVER=[(r"steam|smoke|fog|haze|breath",r"\bno\b[^.;]{0,60}$","steam, smoke, fog or breath"),(r"in front of (and behind )?the(?! camera)",r"(\bno\b|nothing|never|not)[^.;]{0,90}$","something passing in front of the product")]
USE=r"\b(peel|peels|pry|prying|slides? under|pushes .{0,40} under|scrap(e|es|ing)|hooked on|drawing a line|pulls? out)\b"
STILL=[(r"exact","'this exact' product"),(r"true to size|inches","true size in inches"),(r"(upper|top)[^.]{0,40}(plain|open|empty)|lower (middle|two-thirds)|open background above","plain space at the top for captions"),
 (r"not covered|fully visible","label not covered by fingers"),(r"no other text","no other text or logos"),(r"no face","no face")]
def check(t):
    m,s,bad=t["motion_prompt"].lower(),t["still_prompt"].lower(),[]
    bad+=["motion prompt is missing: "+w for r,w in MUST if not re.search(r,m)]
    bad+=["still prompt is missing: "+w for r,w in STILL if not re.search(r,s)]
    if re.search(USE,m) and not re.search(r"(colou?r|finish)[^.]{0,80}(same|unchanged|never (darker|changes))",m):  # Mighty Bar, Dec 30: the bar turned black as it did its job
        bad.append("motion prompt shows the product doing a job but doesn't lock its colour and finish ('the same colour in every frame, never darker')")
    if re.search(USE,m) and re.search(r"\b(peel(s|ing)?|tears?|rips?)\b|tape (lifts|lifting|rides up)",m):  # Mighty Bar, Dec 30: two takes, the tape popped up by magic, then the whole box and tape strip jumped mid-clip
        bad.append("motion prompt makes the thing the product works on peel, tear or lift (tape): Omni redrew the scene in both Mighty Bar takes (Dec 30). Pick a job where nothing the product touches changes shape, or another product")
    if re.search(r"\b(bead|caulk|sealant|glue)\b",m) and not re.search(r"ahead of the (nozzle|tip)[^.]{0,120}(stays?|remains?) (open|bare|unchanged|the same)",m):  # SILIGUN, Dec 31: a caulk blob appeared ahead of the nozzle at 5.2-6.3 s and vanished, and the crack ahead vanished too
        bad.append("motion prompt lays a bead but doesn't say the joint ahead of the tip stays open and unchanged in every frame ('the joint ahead of the tip stays open and unchanged, nothing appears ahead of the tip'); never ask the bead to 'fill the crack'")
    if re.search(r"fills? (and covers )?the (open )?(crack|gap)",m): bad.append("motion prompt says the bead fills the crack: Omni then paints caulk ahead of the nozzle (SILIGUN, Dec 31). Say the bead lies only behind the tip")
    if re.search(r"\b(flashlight|torch|work light|headlamp|lantern)\b",m) and not re.search(r"(beam|light)[^.]{0,120}(comes? (out )?(of|from)|starts? at)[^.]{0,60}(end|lens|head)",m):  # WARSUN, Dec 31: the pool of light sat centred like a camera light, not coming from the product's end, which pointed up (Audrey 6.7 twice)
        bad.append("motion prompt shows a light but doesn't say its beam visibly comes out of the product's lit end and lands on the subject ('the beam comes out of the flashlight's front end and lands on the trap')")
    if re.search(r"steps? (slowly )?forward|push(es)?[- ]in|moves? (slowly )?forward",m) and re.search(r"out of the (bottom of the )?frame|off (the )?frame|cropped",m):  # WARSUN take 2, Dec 31: Omni pushed in 3-4x further than asked and invented the hidden back end
        bad.append("motion prompt pushes the camera in while part of the product is kept out of frame: Omni pushes much further than asked and invents the hidden part (WARSUN, Dec 31). Frame the still wider with nothing of the product cut off, or make the camera drift sideways")
    for r,ok,w in NEVER:
        for h in re.finditer(r,m):
            if not re.search(ok,m[:h.start()]): bad.append(f"motion prompt asks for {w}: '...{m[max(0,h.start()-30):h.end()+15]}...'")
    if "omni" not in t["model"].lower(): bad.append("use Omni: no one-clip take on Veo Lite has passed (see report)")
    if t["based_on"] not in [x["id"] for x in T if won(x)]: bad.append("based_on must be a try that PASSED: "+", ".join(x["id"] for x in T if won(x)))
    if len(t["changed"].split())<4: bad.append("changed: say the one thing that is different and why")
    return bad
def still_ok(t):
    """No credits on a picture that hasn't scored 7+ with an accurate product (Kai, Dec 29, 2026)."""
    p=t.get("still") or ""; f=p+".still-ok.json"
    if not os.path.isfile(p): return "still: give the path of the finished picture; make and score it before the clip"
    if not os.path.isfile(f): return "still: this picture has no passed check, run preflight.py still first"
    k=json.load(open(f))
    if k["sha256"]!=hashlib.sha256(open(p,"rb").read()).hexdigest(): return "still: the picture changed after its check, score it again"
    if not k["score"]>=7: return "still: the picture scored under 7"
    t["still_score"]=k["score"]; t["still"]=os.path.basename(p)
def fit_ok(t):
    """The product has to suit the AI before any credits (Kai, Dec 29, 2026: "make sure that all the products pass on the first try")."""
    f=t.get("fit")
    if not isinstance(f,dict): return ["fit: say pieces, rigid, parts_move_in_clip and small_print (all 4 failed Omni takes came down to the product, the picture or the prompt)"]
    bad=[]
    if f.get("pieces")!=1: bad.append("fit: one product piece in the hand, not a set (three pencils 3.0, two rings 6.0)")
    if f.get("rigid")=="wound":  # retractable straps, Kai, Jan 1, 2027: one closed housing, webbing wound in, held still
        if "strap" not in t["product"].lower(): bad.append("fit: rigid 'wound' is only for retractable straps")
        if not re.search(r"(webbing|strap)[^.]{0,60}stays? (fully )?wound",t["motion_prompt"].lower()): bad.append("fit: wound straps need 'the webbing stays wound inside the housing' in the motion prompt")
    elif f.get("rigid") is not True: bad.append("fit: rigid products only (soft tool belt 5.8), or 'wound' for a retractable strap wound into its housing")
    if f.get("parts_move_in_clip") is not False: bad.append("fit: nothing on the product may move in the clip")
    p=f.get("small_print")
    if p not in ("none","hidden","large","visible"): bad.append("fit: small_print is none, hidden, large or visible")
    elif p=="visible": bad.append("fit: small print is visible: Omni garbles small print even when the still is right and the prompt spells it letter by letter (pencil neck STAGGEK, Dec 28; Mighty Bar 'Mlghty Bsr', Dec 29, 24 credits lost). Show a plain side ('none'), turn it out of view ('hidden'), or pick another product")
    return bad
def main(a):
    if a[0]=="report":
        C=[t for t in T if not t.get("open")]
        for key in ("model","product"):
            print(f"\nBy {key}:")
            for v in dict.fromkeys(t[key] for t in C):
                g=[t for t in C if t[key]==v]; print(f"  {v}: {sum(map(won,g))} of {len(g)} good, scores {', '.join(str(t['score']) for t in g)}")
        F={}
        for t in C:
            for f in t["fails"]: F[f]=F.get(f,0)+1
        print("\nWhy takes failed:",", ".join(f"{k} x{v}" for k,v in sorted(F.items(),key=lambda x:-x[1])))
        print("Last 5 lessons:"); [print("  -",t["id"]+":",t["lesson"]) for t in C[-5:]]
        S=[t for t in C if t.get("views") is not None]; print("Views logged:",", ".join(f"{t['id']} {t['views']} views, {t['avg_watch_s']} s, {t['clicks']} clicks, {t['orders']} orders" for t in S) or "none yet")
        n=[t["id"] for t in C if t.get("live") and t.get("views") is None]
        if n: print("NEEDS STATS (48 h after live):",", ".join(n))
        if opened(): print("OPEN, needs close:",", ".join(t["id"] for t in opened()))
    elif a[0]=="best":
        t,own=best(" ".join(a[1:]))
        print(("" if own else "NO WINNER YET for this product, best of any product:\n")+f"{t['id']}  score {t['score']}  {t['model']}\nLESSON: {t['lesson']}\n\nSTILL:\n{t['still_prompt'] or '(not saved)'}\n\nMOTION:\n{t['motion_prompt']}")
    elif a[0]=="start":
        t=json.load(open(a[1])); miss=[k for k in("id","product","model","based_on","changed","still_prompt","motion_prompt") if not t.get(k)]
        bad=["missing "+k for k in miss] or check(t)
        bad+=fit_ok(t)
        e=still_ok(t)
        if e: bad.append(e)
        import datetime as _d  # SILIGUN, Dec 30: 24 credits spent on a sold-out product (showcase "Sold out / Unavailable")
        st=t.get("stock") or {}
        try: age=(_d.datetime.now(_d.timezone.utc)-_d.datetime.fromisoformat(st.get("read","").replace("Z","+00:00"))).total_seconds()/3600
        except Exception: age=99
        if st.get("in_stock") is not True or age>3: bad.append('stock: read the product on https://shop.tiktok.com/streamer/showcase/product/list within 3 hours before credits and add "stock": {"read":"<UTC ISO time>","in_stock":true,"seen":"<what the Stock column says>"} (SILIGUN was sold out, Dec 30)')
        if opened(): bad.append("close this first, with its score and lesson: "+", ".join(x["id"] for x in opened()))
        if t.get("id") in [x["id"] for x in T]: bad.append("that id is already used")
        if bad: print("STOP: prompt not ready"); [print(" -",b) for b in bad]; sys.exit(1)
        T.append({**t,"format":t.get("format","one-clip"),"open":True,"score":None,"accuracy":None,"motion":None,"fails":[],"lesson":"","views":None,"avg_watch_s":None,"clicks":None,"orders":None}); save(); print("GO:",t["id"],"is open. Commit prompts.json, then generate.")
    elif a[0]=="close":
        t=get(a[1]); score=None if a[2]=="none" else float(a[2]); ids=[m["id"] for m in json.load(open(MISTAKES))["mistakes"]]; f=a[6:]
        if a[3] not in("pass","fail"): sys.exit("STOP: accuracy is pass or fail")
        if len(a[5].split())<5: sys.exit("STOP: the lesson must say what in the PROMPT to keep or change")
        if [x for x in f if x not in ids]: sys.exit("STOP: add it to mistakes.json first: "+", ".join(x for x in f if x not in ids))
        if not ((score or 0)>=7 and a[3]=="pass") and not f: sys.exit("STOP: it didn't pass, so name at least one mistakes.json id")
        t.update(score=score,accuracy=a[3],motion=float(a[4]) if a[4]!="none" else None,lesson=a[5],fails=f); t.pop("open",None); save(); print("closed",a[1])
    elif a[0]=="live": get(a[1])["live"]=a[2]; save(); print("live",a[1],a[2])
    elif a[0]=="stats":
        n=lambda x:"not shown" if x=="-" else float(x); get(a[1]).update(views=n(a[2]),avg_watch_s=n(a[3]),clicks=n(a[4]),orders=n(a[5])); save(); print("saved",a[1])
    else: sys.exit(__doc__)
if __name__=="__main__": main(sys.argv[1:] or ["help"])
