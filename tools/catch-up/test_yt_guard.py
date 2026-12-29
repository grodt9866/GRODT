"""python3 tools/catch-up/test_yt_guard.py"""
import datetime as dt, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import yt_guard as g
D = lambda s: dt.datetime.fromisoformat(s).replace(tzinfo=g.DEN)
def post(i, status, at, text=None, via="buffer", msg="This post would go over this channel's daily posting limit, so"):
    s = D(at).astimezone(dt.timezone.utc).isoformat()
    return {"id": i, "status": status, "via": via, "text": text or i, "dueAt": s, "sentAt": s if status == "sent" else None, "error": {"message": msg} if status == "error" else None}
now = D("2026-12-29T01:20")
sent, err = post("a", "sent", "2026-12-27T18:45"), post("b", "error", "2026-12-28T18:45")
m = g.plan([sent, err], now); assert [(p["id"], t) for p, t in m] == [("b", D("2026-12-29T18:20"))]               # the Dec 28 failure: rebooked that evening
m = g.plan([sent, err, post("c", "scheduled", "2026-12-29T18:50")], now); assert m[0][1] == D("2026-12-30T19:00")     # tomorrow is taken: next evening, 24h10m apart
assert not g.plan([sent, err, post("x", "sent", "2026-12-28T21:00", text="b", via="network")], now)                  # already live through Studio
assert not g.plan([sent, post("b", "error", "2026-12-28T18:45", msg="Video is too long")], now)                       # another kind of error: leave it
assert not g.plan([sent, post("b", "draft", "2026-12-28T18:45")], now)
assert not g.plan([post("b", "error", "2026-12-20T18:45")], now)                                                       # old
m = g.plan([err, post("n", "sent", "2026-12-28T21:00", via="network")], now); assert m[0][1] == D("2026-12-29T18:20")  # non-Buffer uploads don't use Buffer's limit
m = g.plan([post("b", "error", "2026-12-28T18:45"), post("d", "error", "2026-12-28T19:45")], now); assert m[1][1] - m[0][1] >= g.GAP
print("ok")
