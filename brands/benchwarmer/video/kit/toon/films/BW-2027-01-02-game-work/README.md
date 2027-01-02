BW-2027-01-02-game (You Make the Call #1, Seattle at the 1): scene source ../BW-2027-01-02-game.js (insert before the player in scenes.js, with CARRY and phone from BW-2027-01-02-noon.js).
Render used a local stats.js patch: QB={num:'00'}, WR={num:'0'}, int QB mood calm then shock (kit file unchanged).
Voice: raw clips in script.json lines via voice.py, then short gaps stretched to ~0.7 s (ins.json). Mix: kit/mix.py cues.json. End card: endcard-1080x1920.png + "WHAT DID YOU PICK? / COMMENT YOUR CALL", 2.2 s.
Series pieces to reuse: SB() scoreboard, SIGN()/HOLDER() bench signs, CD() countdown ring, TAG() WHAT IF / REAL CALL, STAMP().
Audrey next-time notes: show the reason visually in the "why" beat; give players distinct (roster-checked) numbers; runner shouldn't look sure in a coin-flip what-if; pick less famous moments and a different kind of decision.
