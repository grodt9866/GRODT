import json, re
from faster_whisper import WhisperModel
seg = json.load(open('lines.json'))
m = WhisperModel('base.en', device='cpu', compute_type='int8')
ws=[]
for s_,_ in [m.transcribe(__import__('soundfile').read('vo16.wav',dtype='float32')[0], word_timestamps=True, beam_size=1)]:
    for s in s_:
        for w in s.words: ws.append((w.start, w.end, w.word.strip()))
# align script words to whisper times per line: distribute by whisper words inside each line window
out=[]
for s in seg:
    sw = s['text'].split(); inside=[w for w in ws if w[0] >= s['start']-0.15 and w[0] < s['end']+0.05]
    if len(inside) >= 1:
        # map proportionally by index
        for j,word in enumerate(sw):
            k = min(len(inside)-1, round(j*(len(inside)-1)/max(1,len(sw)-1))) if len(sw)>1 else 0
            out.append({'w':word,'t':round(max(s['start'],inside[k][0]),3),'line':s['i']})
    else:
        d=(s['end']-s['start'])/len(sw)
        for j,word in enumerate(sw): out.append({'w':word,'t':round(s['start']+j*d,3),'line':s['i']})
# monotonic
for i in range(1,len(out)):
    if out[i]['t'] < out[i-1]['t']: out[i]['t']=out[i-1]['t']+0.05
json.dump({'lines':seg,'words':out}, open('timing.json','w'), indent=1)
print(' '.join(w[2] for w in ws))
