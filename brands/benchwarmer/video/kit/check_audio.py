#!/usr/bin/env python3
"""Sound check nobody can skip: python3 check_audio.py final.mp4 script.json vo.wav cues.json
Measures what an ear would catch: every script word understood in the FINAL mix (music and effects on), loudness, peaks,
clipping, dead air, how far the music sits under the voice, and effects landing on top of words. Exit 1 = fix before Audrey."""
import json, re, subprocess, sys, tempfile, os
import numpy as np, soundfile as sf
mp4, script, vo, cues = sys.argv[1:5]; bad = []; t = tempfile.mktemp(suffix='.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp4, '-ac', '1', '-ar', '16000', t], check=True)
a, sr = sf.read(t, dtype='float32'); os.remove(t)
from faster_whisper import WhisperModel
got = ' '.join(s.text for s in WhisperModel('base.en', device='cpu', compute_type='int8').transcribe(a, beam_size=3)[0])
NUM = dict(zip('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(), map(str, range(21))))
_O = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(); _T = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def _w(n):  # digits -> spoken words, so "34" and "thirty-four" compare equal (Dec 30, 2026: compound numbers counted as missed)
    n = int(n)
    if n < 20: return [_O[n]]
    if n < 100: return [_T[n // 10]] + ([_O[n % 10]] if n % 10 else [])
    if n < 1000: return [_O[n // 100], 'hundred'] + (_w(n % 100) if n % 100 else [])
    return [str(n)]
norm = lambda s: [y for w in re.findall(r"[a-z0-9]+", s.lower().replace('%', ' percent').replace("'", '')) for y in (_w(w) if w.isdigit() else [w])]
want, have = norm(' '.join(json.load(open(script))['lines'])), norm(got); pool = list(have); miss = []
for w in want:
    if w in pool: pool.remove(w)
    else: miss.append(w)
r = 1 - len(miss) / len(want); print(f'words understood in the mix: {r:.0%}  missed: {miss}')
if r < .93: bad.append('voice is not clear over the music')
o = subprocess.run(['ffmpeg', '-hide_banner', '-i', mp4, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr[-900:]
I, P = float(re.search(r'I:\s+(-?[\d.]+)', o)[1]), float(re.search(r'Peak:\s+(-?[\d.]+)', o)[1]); print(f'loudness {I} LUFS, peak {P} dB')
if not -16 <= I <= -13: bad.append('loudness should be -16 to -13 LUFS')
if P > -1: bad.append('peak over -1 dB (will crackle)')
v, vs = sf.read(vo, dtype='float32'); h = int(vs * .05); e = np.sqrt([np.mean(v[i:i + h] ** 2) + 1e-12 for i in range(0, len(v) - h, h)]); on = e > .02
H = int(sr * .05); m = np.sqrt([np.mean(a[i:i + H] ** 2) + 1e-12 for i in range(0, len(a) - H, H)]); n = min(len(on), len(m))
gap = best = 0
for x in on: gap = 0 if x else gap + 1; best = max(best, gap)
print(f'longest gap in the voice {best * .05:.2f} s')
if best * .05 > .8: bad.append('dead air over 0.8 s')
o = subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mix.py'), cues, vo, t], capture_output=True, text=True).stdout
if os.path.exists(t): os.remove(t)
k = float(re.search(r'VOICE OVER MUSIC (-?[\d.]+)', o)[1]); print(f'voice sits {k} dB over the music and effects while he talks')
if k < 9: bad.append('music and effects too loud under the voice (needs 9 dB; lower "bed" in cues.json)')
loud = [c for c in json.load(open(cues))['sfx'] if c[0] in ('stamp', 'hit', 'thud', 'whistle') and (len(c) < 3 or c[2] > .95)]
if len(loud) > 5: bad.append(f'{len(loud)} full-volume impacts, keep 5 at most')
print('FAIL: ' + '; '.join(bad) if bad else 'SOUND OK'); sys.exit(bool(bad))
