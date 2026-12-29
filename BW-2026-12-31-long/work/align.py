import json,re,difflib,soundfile as sf
from faster_whisper import WhisperModel
seg=json.load(open('lines.json'))
m=WhisperModel('small.en',device='cpu',compute_type='int8')
a,_=sf.read('vo16.wav',dtype='float32')
ws=[]
for s in m.transcribe(a,word_timestamps=True,beam_size=3)[0]:
    for w in s.words: ws.append((w.start,w.end,w.word.strip()))
norm=lambda x:re.sub(r'[^a-z0-9]','',x.lower())
sw=[];
for s in seg:
    for w in s['text'].split(): sw.append((w,s['i']))
A=[norm(w) for w,_ in sw]; B=[norm(w[2]) for w in ws]
sm=difflib.SequenceMatcher(None,A,B,autojunk=False)
T=[None]*len(A)
for blk in sm.get_matching_blocks():
    for k in range(blk.size): T[blk.a+k]=ws[blk.b+k][0]
# interpolate missing within line bounds
out=[]
for i,(w,li) in enumerate(sw):
    t=T[i]; L=seg[li]
    if t is None or t<L['start']-0.3 or t>L['end']+0.3:
        # interpolate between neighbors in same line
        prev=next((T[j] for j in range(i-1,-1,-1) if T[j] is not None and sw[j][1]==li),None)
        nxt=next(((T[j],j) for j in range(i+1,len(sw)) if T[j] is not None and sw[j][1]==li),None)
        lo=prev if prev is not None else L['start']; 
        if nxt: hi,jn=nxt; 
        else: hi,jn=L['end'],len(sw)
        t=lo+(hi-lo)*0.5 if prev is not None else L['start'] if i==0 or sw[i-1][1]!=li else lo
        T[i]=t
    out.append({'w':w,'t':round(max(L['start'],min(t,L['end'])),3),'line':li})
for i in range(1,len(out)):
    if out[i]['t']<out[i-1]['t']: out[i]['t']=out[i-1]['t']+0.02
miss=sum(1 for x in sm.get_matching_blocks() for _ in range(x.size))
print('matched',miss,'of',len(A))
# per-line match ratio check
for s in seg:
    idx=[k for k,(w,li) in enumerate(sw) if li==s['i']]
    hyp=' '.join(w[2] for w in ws if w[0]>=s['start']-0.1 and w[0]<s['end']+0.1)
    r=difflib.SequenceMatcher(None,norm(s['text']),norm(hyp)).ratio()
    if r<0.8: print('LOW',s['i'],round(r,2),'|',s['text'][:60],'|',hyp[:80])
# caption words: script spelling, but numbers as Whisper's digits
cap=[]
NUMW=set("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million point oh and minus".split())
def isnumw(w):
    parts=re.sub(r"[^a-z\-]","",w.lower()).split('-'); return all(p in NUMW for p in parts if p) and any(parts)
for tag,i1,i2,j1,j2 in sm.get_opcodes():
    dig=[j for j in range(j1,j2) if any(ch.isdigit() for ch in ws[j][2])]
    if tag=='equal' or not dig:
        for i in range(i1,i2): cap.append({'w':out[i]['w'],'t':out[i]['t'],'line':out[i]['line']})
    else:
        for i in range(i1,i2):
            w=out[i]['w']
            if not isnumw(w) or w.lower().strip('.,') in ('and','one'): 
                if w.lower().strip('.,')=='and' or not isnumw(w): cap.append({'w':w,'t':out[i]['t'],'line':out[i]['line']})
        for j in dig:
            t=ws[j][0]; li=next((x['i'] for x in seg if x['start']-0.2<=t<=x['end']+0.2),seg[-1]['i'])
            cap.append({'w':ws[j][2],'t':round(t,3),'line':li,'num':1})
cap.sort(key=lambda x:x['t'])
m2=[]
for c in cap:
    if m2 and c.get('num') and re.match(r'^[.,%]',c['w']) and m2[-1].get('num'): m2[-1]['w']+=c['w']; continue
    if m2 and c.get('num') and m2[-1].get('num') and m2[-1]['w'].endswith(','): m2[-1]['w']+=c['w']; continue
    m2.append(c)
cap=m2
json.dump({'lines':seg,'words':out,'cap':cap},open('timing.json','w'),indent=0)
