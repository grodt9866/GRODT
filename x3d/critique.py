"""critique.py video.mp4 outdir -> frames, contact sheets and measured facts for a cold review"""
import sys, subprocess, json, os, re, wave
import numpy as np
from PIL import Image
v, od = sys.argv[1], sys.argv[2]; os.makedirs(od, exist_ok=True)
def sh(c): return subprocess.run(c, shell=True, capture_output=True, text=True)
info = json.loads(sh(f'ffprobe -v error -show_entries stream=codec_name,width,height,avg_frame_rate:format=duration -of json "{v}"').stdout)
dur = float(info['format']['duration']); vs = [s for s in info['streams'] if 'width' in s][0]; W = vs['width']; H = vs['height']
print('format', W, 'x', H, '| duration %.1fs' % dur, '|', [s['codec_name'] for s in info['streams']])
def grab(ts, name, cols, scale):
    ims = []
    for t in ts:
        f = f'{od}/_f.png'; sh(f'ffmpeg -v error -y -ss {t:.2f} -i "{v}" -frames:v 1 "{f}"'); ims.append(Image.open(f).convert('RGB').resize((int(W * scale), int(H * scale))))
    rows = -(-len(ims) // cols); w, h = ims[0].size
    sheet = Image.new('RGB', (cols * w, rows * h), 'white')
    for i, im in enumerate(ims): sheet.paste(im, ((i % cols) * w, (i // cols) * h))
    sheet.save(f'{od}/{name}.jpg', quality=85); return f'{od}/{name}.jpg'
print('hook sheet:', grab([0.0, 0.5, 1.0, 1.5, 2.0, 3.0], 'hook', 6, 0.25))
n = min(16, max(8, int(dur // 3))); ts = [dur * (i + .5) / n for i in range(n)]
print('body sheet:', grab(ts, 'body', 8, 0.2), 'times', [round(t, 1) for t in ts])
# cuts
r = sh(f'ffmpeg -v info -i "{v}" -vf "select=\'gt(scene,0.12)\',showinfo" -f null - 2>&1 | grep -o "pts_time:[0-9.]*"')
cuts = [float(x.split(':')[1]) for x in r.stdout.split()]
print('visual cuts/changes: %d (%.1f per 10s), first at %s' % (len(cuts), len(cuts) / dur * 10, cuts[:1]))
gaps = np.diff([0] + cuts + [dur]); print('longest stretch without a cut: %.1fs' % gaps.max())
# audio
lo = sh(f'ffmpeg -i "{v}" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:|LRA:" | tail -3').stdout.split('\n')
print('loudness:', ' | '.join(x.strip() for x in lo if x.strip()))
sh(f'ffmpeg -v error -y -i "{v}" -ac 1 -ar 16000 "{od}/_a.wav"')
w = wave.open(f'{od}/_a.wav'); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
fr = a[:len(a) // 1600 * 1600].reshape(-1, 1600); db = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9)
print('audio frames (0.1s) below -45 dBFS (dead air): %.0f%%' % ((db < -45).mean() * 100), '| first 1s level %.0f dB' % db[:10].mean())
silent_runs = []; run = 0
for x in db < -45:
    run = run + 1 if x else 0
    if run == 8: silent_runs.append(1)
print('dead-air stretches >=0.8s:', len(silent_runs))
try:
    from faster_whisper import WhisperModel
    m = WhisperModel('base.en', device='cpu', compute_type='int8')
    segs, _ = m.transcribe(a, beam_size=1, word_timestamps=True)
    words = [w for s in segs for w in s.words]
except Exception as e:
    print('transcript unavailable (pip install faster-whisper):', e); words = []
txt = ' '.join(w.word.strip() for w in words)
print('transcript:', txt)
if words:
    sp = sum(w.end - w.start for w in words); print('speech: %d words, %.0f wpm over speaking time, first word at %.2fs' % (len(words), len(words) / max(1, (words[-1].end - words[0].start)) * 60, words[0].start))
