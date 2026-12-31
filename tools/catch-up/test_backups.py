"""python3 tools/catch-up/test_backups.py"""
import datetime as dt, json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import backups as b
now = dt.datetime(2026, 12, 31, 18, tzinfo=dt.timezone.utc)
R = lambda h, st="completed": {"display_title": "Hard Hat: short-backup", "status": st, "created_at": (now - dt.timedelta(hours=h)).isoformat()}
T = [{"slug": "a", "topic": "topic a"}, {"slug": "b", "topic": "topic b"}]
RE = [("2026-12-31T10", "saw-guard"), ("2026-12-30T10", "tape-spring")]
assert b.decide(2, [], now, RE, T, set())[0] is None                       # enough ready
assert b.decide(0, [R(1, "in_progress")], now, RE, T, set())[0] is None    # one at a time
assert b.decide(0, [R(6)], now, RE, T, set())[0] == "redo tape spring, folder mech3d tape-spring"  # failed: goes again
assert b.decide(0, [R(6), R(12), R(20)], now, RE, T, set())[0] is None     # daily cap
assert b.decide(1, [R(30)], now, [], T, {"a"})[0] == "topic b"
ok = re.compile(r"^[A-Za-z0-9 ,'-]{5,120}$")                               # the workflow's own check
assert all(ok.match(t["topic"]) for t in json.load(open(f"{H}/../tiktok-shop/backup_topics.json"))["topics"])
print("ok")
