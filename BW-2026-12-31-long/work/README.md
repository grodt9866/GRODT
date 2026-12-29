# BW long: Justin Jefferson (From Birth to the NFL), NOT PUBLISHED
Built Dec 29, 2026 by the "long" job. Audrey REJECTED both registrations:
- BW-2026-12-29-long (v1.mp4, not saved): rookie record stated as current, Top 100 year wrong. Both fixed in v2.
- BW-2026-12-31-long (v2.mp4 here): Atlas final APPROVED. Audrey REJECTED (accuracy 3) for:
  1. The Buffalo mid-game score card (~259-265 s) shows "BILLS WON 27 / VIKINGS 23". The WON tag comes from B.score in scene.html (x[1]>y[1]). Fix: no WON tag on in-game scores (add a `live:1` flag or drop WON when the label says Q4/2:00).
  2. She thought 48 career TD was wrong (her own sum: 46). Atlas confirmed 48 (2023 = 5 TD). Optionally add a season-by-season TD card so it's self-evident.
  Other problems (scores 6-7): CAM LEWIS tag on the wrong disc (4.4-6.3, 18.5-19.7, 274-276 s); name tag covers the ball; chapter one starts at 22.7 s, not 20; no drawn play in chapters 1/3/7 (use a 2025 TD for ch. 7); 2.90 words/s, and the lesson wants 3.0-3.2 with 1,700-1,900 words; cards held 11-12.6 s at 237.6, 356.9 and 529.1 s; "still" may sound split at 550 s.
  Time words: "next up, the Jets on Sunday" and "219 yards this month" are only right until Jan 3.
Rebuild: work/ holds everything except node_modules/frames (pipeline as in BW-2026-12-27-long/work).
