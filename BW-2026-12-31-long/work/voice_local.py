import json, re, glob, os, subprocess, numpy as np, soundfile as sf, sys
# Benchwarmer voiceover assembler. Voice = EDWARD (Speko inworld-tts-2), one clip per sentence saved as raw_0.wav, raw_1.wav ...
# Usage: python3 voice.py script.json --raw <dir>   -> vo.wav + lines.json
s = json.load(open(sys.argv[1]))
if '--raw' not in sys.argv: sys.exit('Benchwarmer uses Edward (Speko). Voice each sentence, save raw_N.wav, then: voice.py script.json --raw <dir>')
d = sys.argv[sys.argv.index('--raw') + 1]
# one clip per entry of s['lines'] when given (lets one clip hold several short sentences), else one per sentence
lines = s['lines'] if s.get('lines') else [x.strip() for x in re.split(r'(?<=[.?!])\s+', s['narration']) if x.strip()]
files = sorted(glob.glob(os.path.join(d, 'raw_*.wav')), key=lambda f: int(re.findall(r'raw_(\d+)', f)[0]))
if len(files) != len(lines): sys.exit(f'{len(files)} clips for {len(lines)} sentences: one raw_N.wav per sentence')
sr = 24000
# PITCH GUARD (Kai, Dec 15, 2026: Benchwarmer must sound the same as Hard Hat). Plain Edward sits ~130-150 Hz;
# style "instructions" pushed him to ~190-200 Hz. Any clip whose median pitch is over MAX_F0 gets re-voiced plainly.
MAX_F0 = 170
try:
    import parselmouth
    bad = []
    for i, f in enumerate(files):
        p = parselmouth.Sound(f).to_pitch(pitch_floor=70, pitch_ceiling=400).selected_array['frequency']; p = p[p > 0]
        if len(p) > 20 and np.median(p) > MAX_F0: bad.append((i, int(np.median(p)), lines[i]))
    if bad and '--force' not in sys.argv:
        for i, f0, l in bad: print(f'PITCH DRIFT raw_{i}.wav median {f0} Hz (max {MAX_F0}): "{l}"')
        sys.exit('Re-voice only those lines with Speko Edward, NO "instructions" field, speed 1.0, then rerun. Edward must sound like Hard Hat.')
except ImportError:
    print('warning: pip install praat-parselmouth for the pitch guard')
pauses = [0.10,0.13,0.11,0.15,0.10,0.14,0.12,0.10,0.16,0.11]   # varied, a little longer before key points
seg=[]; audio=[]; t=0.0
for i,(l,f) in enumerate(zip(lines, files)):
    tmp = f + '.24k.wav'
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-ac','1','-ar',str(sr),tmp], check=True)
    a,_ = sf.read(tmp, dtype='float32'); os.remove(tmp)
    nz = np.where(np.abs(a) > 0.01)[0]
    a = a[(max(0,nz[0]-240) if i else nz[0]):nz[-1]+600]   # first word at 0.0 s
    fr=int(0.02*sr);E=np.array([np.abs(a[k:k+fr]).max() for k in range(0,len(a),fr)]);q=E<0.012
    keep=np.ones(len(a),bool);k=0
    while k<len(q):
        if q[k]:
            j=k
            while j<len(q) and q[j]: j+=1
            if (j-k)*0.02>0.26: keep[(k+10)*fr:(j)*fr]=False
            k=j
        else: k+=1
    a=a[keep]
    seg.append({'i':i,'text':l,'start':round(t,3),'end':round(t+len(a)/sr,3)}); audio.append(a); t += len(a)/sr
    if i < len(lines)-1:
        p = 0.6 if i==0 else (0.30 if lines[i+1].startswith('Chapter') else pauses[i % len(pauses)]); audio.append(np.zeros(int(p*sr),np.float32)); t += p
audio.append(np.zeros(int(0.4*sr),np.float32))
a = np.concatenate(audio); sf.write('vo_dry.wav', a, sr)
# Hard Hat's voice chain (short.md VOICE QUALITY 4): high-pass 80 Hz, slight presence lift, gentle de-ess,
# light compression, very quiet room tone, so both brands' Edward sound identical.
subprocess.run(['ffmpeg','-v','error','-y','-i','vo_dry.wav','-f','lavfi','-i',f'anoisesrc=color=pink:amplitude=0.0012:sample_rate={sr}:duration={len(a)/sr:.3f}',
  '-filter_complex','[0:a]highpass=f=80,equalizer=f=3500:t=q:w=1.2:g=2,deesser=i=0.35,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=1.5[v];[1:a]lowpass=f=4000[r];[v][r]amix=inputs=2:normalize=0:duration=first[o]',
  '-map','[o]','-ac','1','-ar',str(sr),'vo.wav'], check=True)
json.dump(seg, open('lines.json','w'), indent=1); print(len(lines),'lines', round(len(a)/sr,2),'s')
