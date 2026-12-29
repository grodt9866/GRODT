#!/usr/bin/env python3
"""Copy Edward's Speko WAVs into the narration cache in one step.

usage: python3 put_audio.py WAV1 WAV2 ...
Give one saved Speko file per needed.json entry, in needed.json order
(the path each audio_synthesize result was saved to).
Prints one line. Warns if a file's length doesn't fit its text (likely mixed-up order).
"""
import sys, os, json, shutil, subprocess, statistics

HERE = os.path.dirname(os.path.abspath(__file__))
need = json.load(open(os.path.join(HERE, 'needed.json')))
src = sys.argv[1:]
if len(src) != len(need):
    sys.exit('ERROR: needed.json has %d lines but %d files were given' % (len(need), len(src)))


def dur(p):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True)
    return float(r.stdout.strip() or 0)


rates = []
for n, s in zip(need, src):
    d = dur(s)
    if d <= 0.2:
        sys.exit('ERROR: %s is empty or not audio' % s)
    rates.append(len(n['text']) / d)
med = statistics.median(rates)
odd = [i for i, r in enumerate(rates) if not (.45 * med < r < 2.2 * med)]
for n, s in zip(need, src):
    os.makedirs(os.path.dirname(n['path']), exist_ok=True)
    shutil.copy(s, n['path'])
print('cached %d lines | %.1f chars/s' % (len(src), med) + (' | WARN: check order of lines %s' % odd if odd and len(src) > 2 else ''))
