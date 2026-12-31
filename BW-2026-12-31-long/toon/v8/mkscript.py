import json
from importlib.machinery import SourceFileLoader
S=SourceFileLoader('s','/tmp/R2/segs.py').load_module().S
T=json.load(open('/tmp/R2/timing.json'));SEG=T['SEG']
s=json.load(open('/tmp/R2/script_v7.json'))
a=json.load(open('/tmp/R/anecdotes.json'))
def find(*kw): return [x for x in a if all(k.lower() in json.dumps(x).lower() for k in kw)]
new={'h2b':find('Peterson'),'h2c':find('youngest'),'h3b':find('camp','Chase'),'h6b':find('relieved'),'h9b':find('candy'),'h9c':find('Vogue'),'h9d':find('low key'),'h7b':find('hugged')}
s['narration']=' '.join(t for _,_,t in S)
s['scenes']=[{"t":f"{SEG[k][0]}-{SEG[k][1]}","vo":t,"visual":"toon 1920x1080, character acting in a drawn place","on_screen":"","life_off_field":bool(l)} for k,l,t in S]
def mm(x): x=int(x); return f"{x//60}:{x%60:02d}"
ch=[('open','The record, and the question'),('c1a','St. Rose and a house full of brothers'),('h4','LSU, Burrow and the Griddy'),('c3a','Draft night'),('h7','Rookie year'),('c5x','The catch in Buffalo'),('h8','The money, Paris, and staying home'),('c7a','The down years'),('c8a','Cousins comes back, and the record'),('v1','The verdict')]
s['chapters']='\n'.join(("0:00" if k=='open' else mm(SEG[k][0]))+' '+n for k,n in ch)
cap=s['caption'].split('\n\n')
cap[0]="Justin Jefferson just set the NFL record for receiving yards in a player's first seven seasons, and an analyst says it looks like he's lost half a step. This is his whole story: the youngest of three brothers in St. Rose, Louisiana, hanging around Patrick Peterson as a kid, the LSU camp where Ja'Marr Chase wondered who he was, the 308th-ranked receiver, Joe Burrow's \"don't pout\" story, draft night at home, the $140 million deal, the Paris runway, the down years, and what he admitted himself. Our take: he lost it for a while, and it came back."
cap[1]=s['chapters']
s['caption']='\n\n'.join(cap)
for k,v in new.items():
    for x in v[:1]: s['sources'].append({"claim":x['fact'],"url":x['url']})
json.dump(s,open('/tmp/R2/script_v8.json','w'),indent=1)
life=sum(SEG[k][1]-SEG[k][0] for k,l,_ in S if l); tot=sum(SEG[k][1]-SEG[k][0] for k,l,_ in S)
print(s['chapters']); print('life share flagged',round(life/tot,3))
strict={'open','c2a','c2b','c2c','c3a','c3b','c5x','c7a','c7b','c8a','c8b','c8d','v1','v2','v3','end','h7','h3b'}
ls=sum(SEG[k][1]-SEG[k][0] for k,l,_ in S if k not in strict); print('strict life share',round(ls/tot,3), round(ls,1),'of',round(tot,1))
