import json,sys,re
sys.path.insert(0,'.')
t=json.load(open('vo/timing.json')); s=json.load(open('script_draft.json')); m=json.load(open('map.json'))
import caps
C=caps.chunks(t)
M=[]
for c in C:
    if M and M[-1]['li']==c['li'] and len(M[-1]['ws'])==1 and len(M[-1]['ws'][0][0])<=3 and len(c['ws'])<=3:
        p=M.pop(); c=dict(c); c['ws']=p['ws']+c['ws']; c['t']=p['t']
    M.append(c)
C=M
for c in C:
    for w in c['ws']:
        mm=re.fullmatch(r'([12]),(\d{3})([.,?!:;]*)',w[0])
        if mm and 1900<=int(mm.group(1)+mm.group(2))<=2099: w[0]=mm.group(1)+mm.group(2)+mm.group(3)
D={'timing':t,'paras':s['paras'],'map':m,'caps':C}
open('out.html','w').write(open('scene.html').read().replace('/*DATA*/null',json.dumps(D)))
print('built',len(C),'caption chunks')
