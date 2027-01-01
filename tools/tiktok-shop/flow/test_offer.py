"""Percent off, never the price; caption always there (Kai, Jan 1, 2027)."""
import os,tempfile
from preflight import offer,caption
S="listing page, tagged option, Jan 2"
ok={"discount":{"percent":38,"at":7,"seen":S}}; none={"discount":{"percent":None,"seen":S}}
W=lambda t:t.split()
assert offer(ok,W("it's on sale right now, tap the link below"),30)==[]
assert offer(none,W("It's the Mighty Bar, under three inches long"),30)==[]
assert offer(ok,W("under 3 inches long"),30)==[]
for t in ("Under $20, tap the link","only twenty bucks","nineteen dollars","under 20 tap the link"): assert offer(ok,W(t),30),t
assert offer(ok,W("38 percent off"),30) and offer(none,W("it's on sale right now"),30)
assert offer({},W("hi"),30) and offer({"discount":{"percent":38,"at":25,"seen":S}},W("hi"),30)
d=tempfile.mkdtemp()+"/o.mp4"
assert caption(d)
def c(t): open(d+".caption.txt","w").write(t); return caption(d)
G="Nail stuck where your hammer won't fit? This claw turns. #ad #tools #diy #hammer"
assert c(G)==[] and c(G+" Under $20") and c(G.replace("#ad","")) and c(G+" I earn a commission")
print("ok")
