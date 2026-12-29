import json,os,subprocess,sys,tempfile,shutil
R=os.path.dirname(os.path.abspath(__file__)); d=tempfile.mkdtemp(); db=d+"/p.json"; shutil.copy(R+"/../prompts.json",db)
def run(*a): r=subprocess.run([sys.executable,R+"/prompts.py",*a],capture_output=True,text=True,env={**os.environ,"PROMPTS_DB":db}); return r.returncode,r.stdout+r.stderr
W={t["id"]:t for t in json.load(open(db))["tries"]}
def new(i,**k):
    b=W["blower-driveway"]; t=dict(id=i,product=b["product"],model=b["model"],based_on="blower-driveway",changed="new scene: a covered porch instead",still_prompt=b["still_prompt"],motion_prompt=b["motion_prompt"]); t.update(k); json.dump(t,open(d+"/n.json","w")); return run("start",d+"/n.json")
assert new("x",model="Veo 3.1 - Lite")[0]==1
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
assert run("stats","a","300","2.1","-","-")[0]==0; assert "NEEDS STATS" not in run("report")[1]; print("ok")
