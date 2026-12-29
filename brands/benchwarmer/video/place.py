import json,soundfile as sf,numpy as np,sys
D=float(sys.argv[1]);st=[float(x) for x in sys.argv[2:]]
L=json.load(open('lines.json'));a,sr=sf.read('vo.wav');o=np.zeros(int(D*sr))
for l,s in zip(L,st):
    seg=a[int(l['start']*sr):int((l['end']+.03)*sr)];i=int(s*sr);seg=seg[:len(o)-i];o[i:i+len(seg)]+=seg;print(s,round(s+len(seg)/sr,2),l['text'])
sf.write('vot.wav',o,sr)
