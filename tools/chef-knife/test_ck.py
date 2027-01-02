"""python3 -m unittest discover tools/chef-knife   (no network, no posting)"""
import datetime as dt, unittest
import ck

T = dt.datetime(2027, 1, 3, 19, 0, tzinfo=ck.DEN)
CTL = {"long_anchor": "2027-01-05"}


class Schedule(unittest.TestCase):
    def test_four_slots_a_day(self):
        self.assertEqual([s.hour for s in ck.slots(T, 24)], [0, 6, 12, 18])

    def test_long_every_other_day(self):
        self.assertEqual([str(d) for d in ck.long_days("2027-01-30", dt.datetime(2027, 1, 29, 12, tzinfo=ck.DEN), 24 * 7)], ["2027-01-30", "2027-02-01", "2027-02-03", "2027-02-05"])

    def test_own_slot_then_next_free(self):
        posts = {"x": {"state": "scheduled", "slot": ck.at(dt.date(2027, 1, 4), 6).isoformat()}}
        self.assertEqual(ck.pick_slot("CK-2027-01-04-00", posts, T).hour, 0)
        self.assertEqual(ck.pick_slot("CK-2027-01-04-06", posts, T).hour, 0)
        self.assertEqual(ck.pick_slot("CK-2027-01-03-18", posts, T).isoformat(), "2027-01-04T00:00:00-07:00")

    def test_daylight_saving(self):
        self.assertEqual(ck.live_time("CK-2027-03-14-06").utcoffset(), dt.timedelta(hours=-6))
        self.assertEqual(ck.live_time("CK-2027-03-14-00").utcoffset(), dt.timedelta(hours=-7))

    def test_missing(self):
        runs = [{"display_title": "Chef Knife: CK-2027-01-04-00", "status": "in_progress"}]
        posts = {"a": {"state": "scheduled", "slot": ck.at(dt.date(2027, 1, 4), 6).isoformat()}}
        self.assertEqual(ck.missing(posts, CTL, T, runs), ["CK-2027-01-04-12", "CK-2027-01-04-18"])
        self.assertEqual(ck.missing(posts, CTL, T, runs * 3), [])

    def test_long_starts(self):
        full = {str(h): {"state": "scheduled", "slot": ck.at(dt.date(2027, 1, 4), h).isoformat()} for h in ck.HOURS}
        self.assertEqual(ck.missing(full, CTL, T, []), ["CK-2027-01-05-long"])
        self.assertEqual(ck.missing(full | {"CK-2027-01-05-long": {"state": "queued"}}, CTL, T, []), [])

    def test_out_of_tries(self):
        runs = [{"display_title": "Chef Knife: CK-2027-01-04-00", "status": "completed"}] * 6
        self.assertNotIn("CK-2027-01-04-00", ck.missing({}, CTL, T, runs))

    def test_twin(self):
        posts = {"CK-a": {"topic": "What happens inside a steak when it hits the pan"}}
        self.assertEqual(ck.twin("CK-b", "Searing a steak in a pan: what it hits", posts), "CK-a")
        self.assertIsNone(ck.twin("CK-b", "Why popcorn pops", posts))

    def test_gate(self):
        m = {"topic": "t", "title": "t", "video": "x", "seconds": 40, "audrey": {"niche": 8, "polish": 7.9}, "atlas": "APPROVED", "youtube_title": "t #Shorts", "youtube_text": "t", "caption": "c"}
        self.assertIn("Audrey: every score must be 8 or more", ck.problems("CK-2027-01-04-00", m))
        self.assertIn("missing thumbnail", ck.problems("CK-2027-01-04-long", m))

    def test_watchdog(self):
        s = lambda h: ck.at(dt.date(2027, 1, 3), h).isoformat()
        posts = {"a": {"state": "scheduled", "slot": s(6)}}
        live = [{"status": "sent", "dueAt": "2027-01-03T13:00:00Z"}, {"status": "sent", "dueAt": "2027-01-04T01:00:00Z"}]
        self.assertEqual(ck.check_slots(posts, {"long_anchor": None}, live, T, []), ["Sun 12 PM: nothing went live on TikTok"])
        self.assertEqual(ck.check_slots({}, {"long_anchor": None}, [], T, []), [])
        self.assertIn("Sun: no long video was ready", ck.check_slots(posts, {"long_anchor": "2027-01-03"}, live, T, []))

    def test_views(self):
        self.assertEqual(ck.views({"metrics": [{"type": "views", "value": 1200}]}), 1200)
        self.assertIsNone(ck.views({"metrics": None}))


if __name__ == "__main__":
    unittest.main()
