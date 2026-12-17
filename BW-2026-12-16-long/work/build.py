import json
t=json.load(open('vo10/timing.json')); s=json.load(open('script_draft.json')); m=json.load(open('map.json'))
import caps
C=caps.chunks(t)
for c in C:
    for w in c['ws']:
        if w[0].rstrip('.').lower()=='relevant': w[0]='RELEVANT'+('.' if w[0].endswith('.') else '')
D={'timing':t,'paras':s['paras'],'map':m,'caps':C}
open('out.html','w').write(open('scene.html').read().replace('/*DATA*/null',json.dumps(D)))
