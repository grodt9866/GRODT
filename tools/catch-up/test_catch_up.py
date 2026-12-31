"""python3 tools/catch-up/test_catch_up.py"""
import datetime as dt, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import catch_up as c

T = lambda s: dt.datetime.fromisoformat(s).replace(tzinfo=c.DEN)
def run(title, at, status="completed", event="schedule"):
    return {"display_title": title, "created_at": T(at).astimezone(dt.timezone.utc).isoformat(), "status": status, "event": event}
CR = {"hh": {"17 13 * * *": "short-noon"}, "bw": {"52 13 * * *": "short-noon"}}
def go(now, topics="", posts=None, hh=(), bw=()):
    return c.plan(T(now), topics, posts or {}, {"hh": list(hh), "bw": list(bw)}, CR)
noon = ("hh", "short-noon", "2026-12-29", "noon")
D = "2026-12-29T"
assert noon not in go(D + "08:30")[0]                                                    # normal run may still be late
assert noon in go(D + "09:00")[0]                                                        # it never came
assert noon not in go(D + "09:00", hh=[run("Hard Hat: 17 13 * * *", D + "06:50", "in_progress")])[0]
assert noon in go(D + "13:00", hh=[run("Hard Hat: 17 13 * * *", D + "06:50")])[0]        # finished without posting
assert noon not in go(D + "13:00", "2026-12-29 | noon | Torque wrench | IG")[0]          # logged
assert noon in go(D + "13:00", "2026-12-28 | noon | x |")[0]                             # yesterday's line doesn't count
r = [run("Hard Hat: short-noon", D + f"{h}:00", event="workflow_dispatch") for h in (13, 15, 17)]
g, up = go(D + "19:00", hh=r); assert noon in g and not up                               # three failed tries: still going
g, up = go(D + "19:00", hh=r * 4); assert noon not in g and noon in up                   # 12: a crash loop, stop
b = ("bw", "short-noon", "2026-12-29", "noon"); P = lambda st: {"BW-2026-12-29-noon": {"platforms": st}}
assert b in go(D + "13:00", posts=P({}))[0]                                              # Audrey never passed it
assert b not in go(D + "13:00", posts=P({"tiktok": {"state": "scheduled"}}))[0]
assert not [x for x in go(D + "13:00")[0] if x[:2] == ("hh", "long")]                    # Tuesday isn't a Hard Hat long day
assert ("bw", "long", "2026-12-29", "long") in go(D + "13:00")[0]
assert [x[2] for x in go(D + "14:00")[0] if x[:2] == ("hh", "short-evening")] == ["2026-12-29"]
assert not [x for x in go("2026-12-27T16:00")[0] if x[0] == "bw" and x[3] == "noon"]     # filled by hand
assert not [x for x in go("2026-12-27T13:00")[0] if x[2] < "2026-12-27"]
print("ok")
