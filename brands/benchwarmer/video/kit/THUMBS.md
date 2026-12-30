# LONG-VIDEO THUMBNAILS MOVED (Kai, Dec 30, 2026: "simplify them")
Use `tools/toon/README.md`: the player's name and one cartoon, nothing else. Everything below is history, except the SHORTS cover-frame line.

# Benchwarmer thumbnails come from the video engine (Kai, Dec 20, 2026)
Kai: "Make the custom thumbnails using the engine that makes the videos."
Every long-video thumbnail is rendered by `bwkit.js` (the same stadium, broadcast camera, illustrated players, ball and chalk marks as the videos), at 1280x720, with the title text on top. No separately drawn pictures (the old flat field-and-number thumbnails are retired).

## EVERY THUMBNAIL IS CUSTOM (Kai, Dec 23, 2026: "custom make each thumbnail"; wins over anything below)
- Each video gets its own scene, built from ITS story: Burrow = 22 crossed-out games, Calvin Johnson = the giant 1,964, McCaffrey = Faulk's gold frame next to an empty one, Purdy = the last card on the draft board. See `../../thumbs/2026-12-16|19|20|22.spec.json`.
- Never reuse the last four thumbnails' layout, background or idea. If you could swap the name and use it for another player, it isn't custom: start again.
- Always: the player's full name big, one idea, 8 words at most besides the name, and the hero drawn LARGE by the engine (at least 70% of the height, whole helmet clear of text) in his team's colors.
- How: spec `"noField": true` + `"custom": {"css","back","front"}` (HTML behind and in front of the hero). Close camera: cy = player y minus 5.5 to 6.5, cz and tz about 1.3, f 1500; lower `cx`/`tx` together to move the hero right.
- Check it at 1280x720 and 320x180, next to the last four, before committing.
- SHORTS: the cover is a custom frame too. Frame 0 (or the clearest later frame) must read as a poster; on TikTok set it with the Buffer video asset's `metadata.thumbnailOffset` (milliseconds). GUESS THE PLAY never uses a frame that shows the answer. YouTube picks from the Short itself, so frame 0 has to work. Carousels: slide 1 is the cover.

## Make one
1. Write `spec.json` (copy `../../thumbs/2026-12-20.spec.json`):
   - `look` night|day|film, `cam` {cx,cy,cz,tx,ty,tz,f}, `teams` (team colors only, no logos), `players` [{id,num,team,keys:[[0,x,y]],face,jump,reach,stance}],
     `ball` {keys,trail}, `p` (the play moment to freeze), optional `marks` (chalk arrows/rings), `lines` (LOS/first-down bands).
   - `text`: `kicker` (PLAYER · YEAR), `big` (the one shocking number from THE QUESTION), `pill` (what the number is), `question` (2-3 words, `<b>` = orange), `chip` (second stat, top right).
2. `node kit/thumb.mjs spec.json out.jpg` (puppeteer-core must resolve from kit/: symlink `node_modules` there; Chrome at /usr/bin/google-chrome). It fails if the JPEG is over YouTube's 2 MB.
3. Look at it at full size AND at 320x180 (phone search size). Fix and re-render until the player, the ball and every word read at 320x180.

## What works (learned on the Calvin Johnson and Joe Burrow thumbnails)
- Use a SIDELINE camera, low (cz 2-2.2) and close (f 1450-1750). The players are drawn side-on, so a camera behind the play makes them look like cut-outs.
- Keep the action in the right ~40% of the frame (x > 760 px); the left side is the text, under a dark fade.
- One hero in his team colors, one opponent for contrast, at most one more player. Never let two players cover each other's numbers.
- The ball must be IN the frame and touching the story: in the catcher's hands at the top of a jump (`jump` + `reach`, ball z ~3.5 at the catch), or just leaving the QB's hand (ball z ~2.3 at the hand, freeze `p` ~0.07). A dashed trail shows where it is going.
- Rotate the look and camera from the last thumbnail, like the videos (freshness rule).
- Copyright rules still apply: names, numbers and team colors on our own drawings only; no logos, photos or real likenesses.
