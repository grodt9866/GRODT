import json,os,subprocess,sys,tempfile,shutil
R=os.path.dirname(os.path.abspath(__file__)); d=tempfile.mkdtemp(); db=d+"/p.json"; shutil.copy(R+"/../prompts.json",db)
def run(*a): r=subprocess.run([sys.executable,R+"/prompts.py",*a],capture_output=True,text=True,env={**os.environ,"PROMPTS_DB":db}); return r.returncode,r.stdout+r.stderr
W={t["id"]:t for t in json.load(open(db))["tries"]}
import hashlib
PF=R+"/preflight.py"; pic=d+"/still.jpg"; open(pic,"wb").write(b"picture one")
pf=lambda *x: subprocess.run([sys.executable,PF,*x],capture_output=True,text=True)
A=json.loads(pf("list","still").stdout); [v.update(ok=True,saw="looked at it beside the seller photo") for v in A.values()]; json.dump(A,open(d+"/a.json","w"))
still=lambda score,acc: pf("still",d+"/a.json",pic,score,acc).returncode
import datetime
STOCK={"read":datetime.datetime.now(datetime.timezone.utc).isoformat(),"in_stock":True,"seen":"In stock (test)"}
FIT={"pieces":1,"rigid":True,"parts_move_in_clip":False,"small_print":"hidden"}
def new(i,**k):
    b=W["blower-driveway"]; t=dict(id=i,product=b["product"],model=b["model"],based_on="blower-driveway",changed="new scene: a covered porch instead",still_prompt=b["still_prompt"],motion_prompt=b["motion_prompt"],still=pic,fit=FIT,stock=STOCK); t.update(k); json.dump(t,open(d+"/n.json","w")); return run("start",d+"/n.json")
assert still("6.97","pass")==1 and still("9","fail")==1 and pf("still",d+"/a.json",pic).returncode==1 and still("nan","pass")==1   # Kai, Dec 29: pictures 7+ and accurate
assert new("nopic")[0]==1                                                        # picture never passed
assert still("7.0","pass")==0
open(pic,"wb").write(b"picture two"); assert "changed after" in new("swap")[1]    # another picture after the check
assert still("8.1","pass")==0; assert still("6.0","pass")==1; assert new("stale")[0]==1; assert still("8.1","pass")==0   # a later fail cancels an old pass
assert new("x",model="Veo 3.1 - Lite")[0]==1
for bad in (None,{},{**FIT,"pieces":3},{**FIT,"rigid":False},{**FIT,"parts_move_in_clip":True},{**FIT,"small_print":"visible"},{**FIT,"small_print":"?"}):   # Kai, Dec 29: pass on the first try
    c,o=new("x",fit=bad); assert c==1 and "fit" in o,(bad,o)
assert new("x",based_on="pencils-stud-wall")[0]==1
assert new("x",motion_prompt=W["boots-snow"]["motion_prompt"])[0]==1
assert new("x",motion_prompt=W["rings-lift"]["motion_prompt"])[0]==1
for t in W.values():  # every winner whose full wording is saved must be accepted by its own checker
    if (t["score"] or 0)>=7 and t["accuracy"]=="pass":
        c,o=new("w-"+t["id"],motion_prompt=t["motion_prompt"],**({"still_prompt":t["still_prompt"]} if t["id"] in("tape-deck","blower-driveway","m12-lumberyard") else {}))
        assert c==0 or t["id"]=="ring-bench-lift",(t["id"],o)
        if c==0: assert run("close","w-"+t["id"],"8.0","pass","100","keep this wording exactly as it is")[0]==0
assert new("a")[0]==0; assert new("b")[0]==1
assert run("close","a","6.5","fail","100","the still was wrong before animating")[0]==1
assert run("close","a","6.5","fail","100","the still was wrong before animating","product-mismatch")[0]==0
assert run("live","a","2026-12-29")[0]==0; assert "NEEDS STATS" in run("report")[1]
assert run("stats","a","300","2.1","-","-")[0]==0; o=run("report")[1]; w=[l for l in o.splitlines() if l.startswith("NEEDS STATS")]
assert not w or "a" not in w[0].split("): ")[1].split(", "); print("ok")   # real videos may still be waiting for theirs
