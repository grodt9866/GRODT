import json
t=json.load(open('vo8/timing.json')); s=json.load(open('script_draft.json')); m=json.load(open('map.json'))
import caps
D={'timing':t,'paras':s['paras'],'map':m,'caps':caps.chunks(t)}
open('out.html','w').write(open('scene.html').read().replace('/*DATA*/null',json.dumps(D)))
