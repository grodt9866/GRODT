"""Replays Dec 23-27, 2026 against yt-thumbs.py with a pretend YouTube, Windsor and GitHub. Run: python3 tools/test_yt_thumbs.py"""
import contextlib, datetime, importlib.util, io, json, os, subprocess, tempfile, unittest, zoneinfo
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
TOO_MANY = "Error calling tool 'execute_action': YouTube refused the request: HTTP 429 The user has uploaded too many thumbnails recently. Please try the request again later."
QUOTA = "Error calling tool 'execute_action': The daily YouTube API quota of Windsor.ai is used up. Google resets it at midnight Pacific Time. Please try again after that."


def picture(seed):
    im = Image.effect_noise((64, 36), 90).resize((1280, 720)) if seed is None else Image.new("L", (1280, 720), 0)
    if seed is not None:
        im.paste(255, (seed * 90, 0, seed * 90 + 300, 720))
    out = io.BytesIO(); im.convert("RGB").save(out, "JPEG"); return out.getvalue()


class World:
    """youtube: video -> picture. main_cached: what the /main/ link still serves (GitHub keeps it for 5 minutes)."""
    def __init__(self): self.youtube, self.main_cached, self.refuse, self.uploads, self.private, self.ignored = {}, {}, {}, [], set(), set()


class Test(unittest.TestCase):
    def setUp(self):
        spec = importlib.util.spec_from_file_location("ytt", os.path.join(HERE, "yt-thumbs.py"))
        self.t = t = importlib.util.module_from_spec(spec); spec.loader.exec_module(t)
        self.w = w = World()
        self.old = os.getcwd(); self.tmp = tempfile.TemporaryDirectory(); os.chdir(self.tmp.name)
        for d in ("thumbs", "brands/benchwarmer/thumbs"): os.makedirs(d)
        self.git("init", "-q"); os.environ.update(WINDSOR_API_KEY="x", BW_WINDSOR_API_KEY="x")

        class FakeWindsor:
            def __init__(s, key): pass
            def find(s, account, title): return None
            def set_thumb(s, account, video, url):
                w.uploads.append(video)
                if account in w.refuse: raise RuntimeError(w.refuse[account])
                ref, path = url.split("/GRODT/", 1)[1].split("/", 1)
                if video not in w.ignored: w.youtube[video] = w.main_cached[path] if ref == "main" and path in w.main_cached else \
                    subprocess.run(["git", "show", f"{'HEAD' if ref == 'main' else ref}:{path}"], capture_output=True, check=True).stdout
                # a video that isn't public yet comes back with a signed i9 link (seen on every such upload Dec 25 and 27)
                host = "i9.ytimg.com" if video in w.private else "i.ytimg.com"
                return f"Updated the thumbnail of YouTube video {video}. Thumbnail URL: https://{host}/vi/{video}/maxresdefault.jpg"

        def is_live(video, jpg):
            if video in w.private or video not in w.youtube: return False  # a scheduled video shows no public picture
            a, b = (t.small(Image.open(x)) for x in (io.BytesIO(w.youtube[video]), jpg))
            return sum(x * y for x, y in zip(a, b)) / (sum(x * x for x in a) * sum(y * y for y in b)) ** .5 > .93
        t.Windsor, t.is_live, t.time.sleep = FakeWindsor, is_live, lambda s: None

    def tearDown(self): os.chdir(self.old); self.tmp.cleanup()
    def git(self, *a): subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@t", *a], check=True, capture_output=True)

    def video(self, folder, days_ago, vid, seed, **extra):
        p = f"{folder}/{(datetime.date.today() - datetime.timedelta(days=days_ago)).isoformat()}"
        open(p + ".jpg", "wb").write(picture(seed)); json.dump({"title": vid, "video_id": vid, "status": "pending", **extra}, open(p + ".json", "w"))
        self.git("add", "-A"); self.git("commit", "-qm", vid); return p

    def at(self, clock):
        """Pretend it is this time in Denver on the day of a video made 0 days ago."""
        t = datetime.datetime.fromisoformat(f"{datetime.date.today().isoformat()}T{clock}").replace(tzinfo=zoneinfo.ZoneInfo("America/Denver"))
        self.t.clock = lambda: t.astimezone(datetime.timezone.utc)

    def run_job(self):
        out, code = io.StringIO(), 0
        with contextlib.redirect_stdout(out):
            try: self.t.main()
            except SystemExit as e: code = e.code
        return code, out.getvalue()

    BW, HH = "brands/benchwarmer/thumbs", "thumbs"

    def test_redesigned_picture_is_not_replaced_by_the_old_cached_one(self):
        p = self.video(self.BW, 4, "burrow", 1)
        self.w.main_cached[p + ".jpg"] = picture(8)  # the link still serves the old design
        self.run_job()
        self.assertTrue(self.t.is_live("burrow", p + ".jpg"), "the old design went up")

    def test_upload_limit_waits_without_failing_and_stops_asking(self):
        self.video(self.BW, 4, "burrow", 1); self.video(self.BW, 7, "purdy", 2); self.w.refuse["237429"] = TOO_MANY
        code, out = self.run_job()
        self.assertEqual(code, 0, out); self.assertEqual(self.w.uploads, ["burrow"])

    def test_daily_quota_waits_without_failing(self):
        self.video(self.BW, 4, "burrow", 1); self.w.refuse["237429"] = QUOTA
        self.assertEqual(self.run_job()[0], 0)

    def test_one_brands_limit_does_not_hold_up_the_other(self):
        self.w.refuse["237429"] = TOO_MANY; self.video(self.BW, 4, "burrow", 1); h = self.video(self.HH, 0, "deck", 3)
        self.assertEqual(self.run_job()[0], 0); self.assertTrue(self.t.is_live("deck", h + ".jpg"))

    def test_limit_on_a_new_video_still_emails(self):
        self.video(self.HH, 0, "deck", 3); self.w.refuse["144256"] = TOO_MANY
        self.assertEqual(self.run_job()[0], 1)

    def test_a_wait_of_two_days_emails(self):
        old = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=49)).isoformat()
        self.video(self.BW, 6, "burrow", 1, waiting_since=old); self.w.refuse["237429"] = TOO_MANY
        self.assertEqual(self.run_job()[0], 1)

    def test_it_catches_up_once_the_limit_lifts(self):
        p = self.video(self.BW, 4, "burrow", 1); self.w.refuse["237429"] = TOO_MANY; self.run_job()
        self.assertIn("waiting_since", json.load(open(p + ".json")))
        self.w.refuse.clear(); self.assertEqual(self.run_job()[0], 0)
        d = json.load(open(p + ".json")); self.assertEqual(d["status"], "done"); self.assertNotIn("waiting_since", d)

    # Dec 25, 2026: the window video was scheduled for 9 AM, so every run before that uploaded again and failed
    def scheduled(self, hours, **extra):
        t = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=hours)
        return self.video(self.BW, 0, "window", 1, goes_live=t.isoformat(), **extra)

    def test_a_scheduled_video_gets_its_picture_once_without_failing(self):
        self.scheduled(4); self.w.private.add("window")
        self.assertEqual([self.run_job()[0] for _ in range(4)], [0] * 4); self.assertEqual(self.w.uploads, ["window"])

    def test_a_new_design_before_go_live_is_sent(self):
        p = self.scheduled(4); self.w.private.add("window"); self.run_job()
        open(p + ".jpg", "wb").write(picture(5)); self.git("add", "-A"); self.git("commit", "-qm", "redesign")
        self.assertEqual(self.run_job()[0], 0); self.assertEqual(len(self.w.uploads), 2)
        self.w.private.clear(); self.assertTrue(self.t.is_live("window", p + ".jpg"))

    # Dec 27, 2026: the Barry Sanders hand-off had no go-live time, so the job took the video for public and failed again
    def test_no_go_live_time_and_not_public_sends_once_without_failing(self):
        self.video(self.BW, 0, "sanders", 1); self.w.private.add("sanders")
        for hour in ("03:46", "05:57", "06:52", "07:44", "08:42", "11:50"):
            self.at(hour); self.assertEqual(self.run_job()[0], 0, hour)
            if hour < "09": self.assertEqual(self.w.uploads, ["sanders"], hour)
        self.assertLessEqual(len(self.w.uploads), 2)

    def test_a_late_video_scheduled_for_the_afternoon(self):
        p = self.video(self.BW, 0, "late", 1); self.w.private.add("late")
        for hour in ("11:50", "14:40"): self.at(hour); self.assertEqual(self.run_job()[0], 0, hour)
        self.assertEqual(self.w.uploads, ["late"])
        self.w.private.clear(); self.at("18:15"); self.assertEqual(self.run_job()[0], 0)
        d = json.load(open(p + ".json")); self.assertEqual(d["status"], "done"); self.assertNotIn("private_since", d)

    def test_a_wrong_picture_on_a_public_video_is_sent_again(self):
        p = self.video(self.BW, 0, "sanders", 1); self.w.private.add("sanders"); self.at("06:00"); self.run_job()
        self.w.private.clear(); self.w.youtube["sanders"] = picture(8); self.at("14:40"); self.assertEqual(self.run_job()[0], 0)
        self.assertTrue(self.t.is_live("sanders", p + ".jpg"))

    def test_no_go_live_time_is_checked_once_public(self):
        p = self.video(self.BW, 0, "sanders", 1); self.w.private.add("sanders"); self.at("06:00"); self.run_job()
        self.w.private.clear(); self.at("11:50"); self.assertEqual(self.run_job()[0], 0)
        self.assertEqual(json.load(open(p + ".json"))["status"], "done"); self.assertEqual(self.w.uploads, ["sanders"])

    def test_after_go_live_it_is_checked(self):
        p = self.scheduled(-1, status="accepted"); self.w.youtube["window"] = picture(1); self.assertEqual(self.run_job()[0], 0)
        self.assertEqual(json.load(open(p + ".json"))["status"], "done"); self.assertEqual(self.w.uploads, [])

    def test_a_wrong_picture_after_go_live_is_still_an_error(self):
        self.scheduled(-1, status="accepted"); self.w.youtube["window"] = picture(8); self.w.ignored.add("window")
        self.assertEqual(self.run_job()[0], 1)

    def test_both_go_live_formats_are_read(self):
        f = self.t.go_live
        self.assertEqual(f({"go_live": "09:00 America/Denver"}, "2026-12-25").isoformat(), "2026-12-25T09:00:00-07:00")
        self.assertEqual(f({"goes_live": "2026-12-27T09:00:00-07:00"}, "2026-12-27").isoformat(), "2026-12-27T09:00:00-07:00")
        for missing in ({}, {"go_live": "soon"}, {"goes_live": None}):  # both brands go public at 9 AM Denver
            self.assertEqual(f(missing, "2026-12-27").isoformat(), "2026-12-27T09:00:00-07:00")

    def test_other_errors_still_email(self):
        self.video(self.BW, 4, "burrow", 1); self.w.refuse["237429"] = "Error calling tool: login expired"
        self.assertEqual(self.run_job()[0], 1)


unittest.main(warnings="ignore")
