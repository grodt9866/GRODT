import json, re, glob, os, subprocess, numpy as np, soundfile as sf, sys
# Benchwarmer voiceover assembler. Voice = EDWARD (Speko inworld-tts-2), one clip per sentence saved as raw_0.wav, raw_1.wav ...
# Usage: python3 voice.py script.json --raw <dir>   -> vo.wav + lines.json
s = json.load(open(sys.argv[1]))
if '--raw' not in sys.argv: sys.exit('Benchwarmer uses Edward (Speko). Voice each sentence, save raw_N.wav, then: voice.py script.json --raw <dir>')
d = sys.argv[sys.argv.index('--raw') + 1]
lines = [x.strip() for x in re.split(r'(?<=[.?!])\s+', s['narration']) if x.strip()]
files = sorted(glob.glob(os.path.join(d, 'raw_*.wav')), key=lambda f: int(re.findall(r'raw_(\d+)', f)[0]))
if len(files) != len(lines): sys.exit(f'{len(files)} clips for {len(lines)} sentences: one raw_N.wav per sentence')
sr = 24000
pauses = [0.32,0.48,0.40,0.55,0.36,0.62,0.44,0.38,0.70,0.42]   # varied, a little longer before key points
seg=[]; audio=[]; t=0.0
for i,(l,f) in enumerate(zip(lines, files)):
    tmp = f + '.24k.wav'
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-ac','1','-ar',str(sr),tmp], check=True)
    a,_ = sf.read(tmp, dtype='float32'); os.remove(tmp)
    nz = np.where(np.abs(a) > 0.01)[0]
    a = a[(max(0,nz[0]-240) if i else nz[0]):nz[-1]+600]   # first word at 0.0 s
    seg.append({'i':i,'text':l,'start':round(t,3),'end':round(t+len(a)/sr,3)}); audio.append(a); t += len(a)/sr
    if i < len(lines)-1:
        p = pauses[i % len(pauses)]; audio.append(np.zeros(int(p*sr),np.float32)); t += p
audio.append(np.zeros(int(0.4*sr),np.float32))
a = np.concatenate(audio); sf.write('vo.wav', a, sr)
json.dump(seg, open('lines.json','w'), indent=1); print(len(lines),'lines', round(len(a)/sr,2),'s')
