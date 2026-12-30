"""python3 tools/tiktok-shop/test_fallback.py"""
import datetime as dt, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fallback as f
T = lambda s: dt.datetime.fromisoformat(s).replace(tzinfo=f.DEN)
D = "2026-12-29"
V = [{"title": "one", "text": "first stand-in", "look": "3D"}, {"title": "two", "text": "second stand-in", "look": "3D"}]
def post(at, text="x", st="scheduled"): return {"status": st, "text": text, "dueAt": T(at).isoformat(), "sentAt": None}
day = [post(D + "T00:00", st="sent"), post(D + "T12:00", st="sent"), post("2026-12-30T00:00")]
go = lambda at, slots={}, log=[], v=V, p=day: f.decide(T(at), slots, log, v, p)
assert go(D + "T15:00")[0]["title"] == "one" and go(D + "T15:00")[1] == T(D + "T18:00")
assert go(D + "T18:20")[1] == T(D + "T18:26")                                             # GitHub started late
assert go(D + "T18:55")[0] is None and go(D + "T10:00")[0] is None and go(D + "T01:30")[0] is None  # too late / shop run still has its chance
assert go(D + "T15:00", {D: "shop"})[0] is None                                            # shop video passed
am = go(D + "T04:00"); assert am[0]["title"] == "one" and am[1] == T(D + "T06:00")             # 6 AM stand-in
assert go(D + "T04:00", {D + " 6AM": "shop"})[0] is None and go(D + "T04:00", {D: "shop"})[0]  # each slot has its own mark
assert go(D + "T15:00", {D + " 6AM": "shop"})[0] and go(D + "T15:00", {D + " 6PM": "shop"})[0] is None
assert go(D + "T06:40")[0] and go(D + "T06:55")[0] is None                                     # stays 5 h from the noon Short
assert go(D + "T04:00", log=[{"date": D, "slot": "6AM", "result": "SCHEDULED Dec 29 6:00 AM"}])[0] is None
assert go(D + "T15:00", p=day + [post(D + "T06:00", "first stand-in", "sent")])[0]["title"] == "two"  # both slots, two different Shorts
L = lambda r, s="6PM", d=D: [{"date": d, "slot": s, "result": r}]
assert go(D + "T15:00", log=L("SCHEDULED Dec 29 6:00 PM"))[0] is None                       # passed, slots.json forgotten
assert go(D + "T15:00", log=L("NOT SCHEDULED. Slot empty"))[0]["title"] == "one"
assert go(D + "T15:00", log=L("DRAFT (not scheduled)"))[0]["title"] == "one"
assert go(D + "T15:00", log=L("scheduled", d="2026-12-28"))[0]["title"] == "one"            # yesterday's
assert go(D + "T16:00", p=day + [post(D + "T18:00", "first stand-in")])[0] is None          # already booked: never twice
assert go(D + "T16:00", p=day + [post("2026-12-28T18:00", "first stand-in", "sent")])[0]["title"] == "two"
assert go(D + "T15:00", v=[])[2].startswith("EMPTY")
O = [{"title": "old", "text": "2D one"}]
assert f.pool({"videos": V, "held_2d": O, "use_2d_until_3d": True}) == V + O                 # 3D always first
assert f.pool({"videos": V, "held_2d": O}) == V and f.pool({"videos": O}) == []              # switch off = 3D only
P = f.pool({"videos": V[:1], "held_2d": O, "use_2d_until_3d": True})
assert go(D + "T04:00", v=P)[0]["title"] == "one"
assert go(D + "T15:00", v=P, p=day + [post(D + "T06:00", "first stand-in", "sent")])[0]["title"] == "old"  # 2D only once the 3D ones are used
R = json.load(open(os.path.join(f.HERE, "reserve.json")))["videos"]
assert len({f.key(v) for v in R}) == len(R) and all(len(v["text"]) < 2200 and "commission" not in v["text"] for v in R)
f.shop_set(D, {}, json.load(open(os.path.join(f.HERE, "log.json"))))
print("ok")
