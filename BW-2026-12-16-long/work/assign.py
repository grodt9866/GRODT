import glob,os,re,sys,base64,json
D='/home/runner/.claude/projects/-home-runner-work-GRODT-GRODT/03f2aa80-35ac-44c7-885e-44bc52f15d78/tool-results/'
used=set(open('/home/runner/bwlong/used.txt').read().split())
fs=sorted([f for f in glob.glob(D+'mcp-Speko-audio_synthesize-*.txt') if f not in used],key=lambda f:int(re.findall(r'-(\d{10,})-',f)[0]))
idx=[int(x) for x in sys.argv[1].split(',')]
assert len(fs)==len(idx),(len(fs),len(idx))
import soundfile as sf
for n,f in zip(idx,fs):
    txt=open(f).read(); m=re.search(r'audio_base64\\?":\\?"([A-Za-z0-9+/=]+)',txt)
    out=f'/home/runner/bwlong/vo7/raw_{n}.wav'; open(out,'wb').write(base64.b64decode(m.group(1)))
    open('/home/runner/bwlong/used.txt','a').write(f+'\n'); a,sr=sf.read(out); print(n,round(len(a)/sr,2),end=' | ')
