import json,sys
sys.path.insert(0,'.')
t=json.load(open('vo9/timing.json')); s=json.load(open('script_draft.json')); m=json.load(open('map.json'))
import caps
[c.__setitem__('w','.500') for c in t['cap'] if c['line']==0 and c['w']=='500']
C=caps.chunks(t)
[w.__setitem__(0,'.500') for c in C if c['li']==0 for w in c['ws'] if w[0]=='500']
M=[]
for c in C:
    if M and M[-1]['li']==c['li'] and len(M[-1]['ws'])==1 and len(M[-1]['ws'][0][0])<=3 and len(c['ws'])<=3:
        p=M.pop(); c=dict(c); c['ws']=p['ws']+c['ws']; c['t']=p['t']
    M.append(c)
C=M
import re as _re
for c in C:
    for w in c['ws']:
        mm=_re.fullmatch(r'([12]),(\d{3})([.,?!:;]*)',w[0])
        if mm and 1900<=int(mm.group(1)+mm.group(2))<=2099: w[0]=mm.group(1)+mm.group(2)+mm.group(3)
D={'timing':t,'paras':s['paras'],'map':m,'caps':C}
open('out.html','w').write(open('scene.html').read().replace('/*DATA*/null',json.dumps(D)))
print('built')
