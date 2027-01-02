"""python3 tools/catch-up/test_next_up.py"""
import datetime as dt, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import catch_up as c, next_up as n
T = lambda s: dt.datetime.fromisoformat(s).replace(tzinfo=c.DEN)
at = lambda s: [(f"{t:%d %H}", b, j, d) for t, b, j, d in n.due(T(s))]
assert at("2026-12-31T11:00") == [("31 09", "bw", "long", "2027-01-03"), ("31 12", "bw", "short-noon", "2027-01-01"), ("31 12", "hh", "short-noon", "2027-01-01")]
assert at("2026-12-31T16:30") == [("31 18", "bw", "short-game", "2027-01-01"), ("31 18", "hh", "short-evening", "2027-01-01")]
assert at("2026-12-31T22:30") == [("01 00", "bw", "short-evening", "2027-01-01")]
assert at("2027-01-01T00:40") == [("01 00", "bw", "short-evening", "2027-01-01")]      # GitHub late: same video, not a second one
assert ("01 09", "hh", "long", "2027-01-04") in at("2027-01-01T07:30")                  # Friday -> Monday
assert ("03 09", "bw", "long", "2027-01-05") in at("2027-01-03T07:30")                  # Sunday -> Tuesday
assert ("14 12", "hh", "short-noon", "2027-03-15") in at("2027-03-14T10:00")            # clocks change
R = lambda st: [{"display_title": "Hard Hat: short-noon for 2027-01-01", "status": st, "event": "workflow_dispatch", "created_at": "2026-12-31T19:01:00Z", "conclusion": None}]
V = lambda topics="", runs=(): n.verdict("hh", "short-noon", "2027-01-01", topics, {}, runs)
assert V() == "run" and V(runs=R("in_progress")) == "skip" and V(runs=R("completed")) == "resume"
assert V("2027-01-01 | noon | x |", R("completed")) == "skip"
# Catch-up: an early run for tomorrow doesn't count as today's; one still working on today's slot blocks a second start
CR = {"hh": {}, "bw": {}}
go = lambda now, runs: c.plan(T(now), "", {}, {"hh": runs, "bw": []}, CR)[0]
today = ("hh", "short-noon", "2026-12-31", "noon")
assert today in go("2026-12-31T13:00", R("in_progress"))
assert ("hh", "short-noon", "2027-01-01", "noon") not in go("2027-01-01T09:30", R("in_progress"))
print("ok")
