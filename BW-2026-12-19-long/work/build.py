import json
t=json.load(open('vo4/timing.json')); s=json.load(open('script_draft.json')); m=json.load(open('map.json'))
import caps
C=caps.chunks(t)
D={'timing':t,'paras':s['paras'],'map':m,'caps':C}
open('out.html','w').write(open('scene.html').read().replace('/*DATA*/null',json.dumps(D)))
