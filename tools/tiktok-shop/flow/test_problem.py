"""Checks preflight.py's hook-and-problem-first rule (Kai, Jan 1, 2027)."""
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from preflight import problem
W=[{"s":i*.35} for i in range(80)]
def P(at=7.5,**k): return {"discount":{"percent":38,"at":at},"problem":{**{"hook":"This strap can let go","hook_score":9,"why":"the webbing slips because the spool never locked","product_at":6.8},**k}}
assert problem(P(),W)==[]
assert problem({"problem":{"exempt":"hammer"}},W)==[]
for plan,key in (({}, "no-problem-first"),(P(hook=""),"no-hook"),(P(hook_score=8),"weak-hook"),(P(why="it slips"),"problem-not-explained"),(P(product_at=3),"product-timing"),(P(product_at=12),"product-timing"),(P(at=2),"tag-before-product")):
    assert any(key in b for b in problem(plan,W)),key
assert any("too-thin" in b for b in problem(P(),[{"s":i} for i in range(40)]))
print("ok")
