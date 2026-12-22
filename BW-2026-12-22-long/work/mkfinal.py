import json
d=json.load(open('script_draft.json')); r=json.load(open('../research.json'))['winner']
src=[]
for c in r['chapters']:
  for f in c['facts']:
    if f.get('type')!='DEVELOPING': src.append({"claim":f['claim'],"url":f['url'],"checked":"2026-12-22"})
  if c.get('play') and c['play'].get('yards'): src.append({"claim":"PLAY: "+c['play']['description']+" ("+c['play']['date']+")","url":c['play']['url'],"checked":"2026-12-22"})
for k in ('this_week',):
  for f in r[k]:
    if f.get('type')!='DEVELOPING': src.append({"claim":f['claim'],"url":f['url'],"checked":"2026-12-22"})
for side in r['both_sides'].values():
  for f in side: src.append({"claim":f['claim'],"url":f['url'],"checked":"2026-12-22"})
for f in r['peers']:
  if 'url' in f: src.append({"claim":json.dumps({k:v for k,v in f.items() if k not in('url','publisher','checked')}),"url":f['url'],"checked":"2026-12-22"})
chap=["BORN","STANFORD","THE DRAFT","THE PEAK","IT FELL APART","SAN FRANCISCO","SUPER BOWL","THE VERDICT"]
src=[x for x in src if not (x['url']=='https://en.wikipedia.org/wiki/2017_NFL_draft' and 'Philadelphia' in x['claim'])]
for x in src:
  if x['url']=='https://en.wikipedia.org/wiki/2017_NFL_draft':
    x['claim']='2017 draft, round 1 picks 1-10: Myles Garrett (CLE), Mitchell Trubisky (CHI), Solomon Thomas (SF), Leonard Fournette (JAX), Corey Davis (TEN), Jamal Adams (NYJ), Mike Williams (LAC), Christian McCaffrey (CAR), John Ross (CIN), Patrick Mahomes (KC)'
    x['url']='https://www.nfl.com/news/mike-mayock-s-pick-by-pick-draft-analysis-0ap3000000803412'
  if "His 25 TDs including playoffs broke Jerry Rice" in x['claim']:
    x['claim']="Unanimous All-Pro, third Pro Bowl and a top-five MVP finalist. He passed Jerry Rice's 49ers mark of 23 TDs (incl. playoffs) and finished 2023 with 26: 21 regular season + 2 vs GB, 2 vs DET, 1 vs KC in Super Bowl LVIII (ESPN 2023 postseason game log)."
    src.append({"claim":"2023 postseason game log: TDs vs GB (2), vs DET (2), vs KC (1)","url":"https://site.web.api.espn.com/apis/common/v3/sports/football/nfl/athletes/3117251/gamelog?season=2023&seasontype=3","checked":"2026-12-22"})
src+= [{"claim":"PLAY: Sept 20, 2020, CAR at TB, Q4 13:25, 4th & 2 at TB 7: McCaffrey 7-yd rushing TD (toss around left end per NFL.com); his last carry of the game; TB won 31-17","url":"https://site.api.espn.com/apis/site/v2/sports/football/nfl/summary?event=401220329","checked":"2026-12-22"},
 {"claim":"He suffered an ankle injury in Week 2 at Tampa Bay and did not return","url":"https://www.nfl.com/news/panthers-rb-christian-mccaffrey-suffers-ankle-injury","checked":"2026-12-22"},
 {"claim":"Diagnosed with a high ankle sprain; out 4-6 weeks","url":"https://www.nfl.com/news/panthers-rb-christian-mccaffrey-out-4-6-weeks-due-to-high-ankle-sprain","checked":"2026-12-22"},
 {"claim":"2017 NFL Combine: 40-yard dash 4.48, vertical 37.5 in, 3-cone 6.57","url":"https://web.archive.org/web/20180111023402/http://www.nfl.com/combine/profiles/christian-mccaffrey?id=2557997","checked":"2026-12-22"}]
S=dict(d); S.update({"post_time":"YT 09:00","factual":True,"sources":src,
 "caption":"Only two players in NFL history have 8,000 rushing and 6,000 receiving yards: Marshall Faulk, a Hall of Famer, and Christian McCaffrey. From Castle Rock, Colorado to Stanford's record book, the 1,000/1,000 season, 23 missed games in two years, the trade to San Francisco, Offensive Player of the Year and the comeback. Our verdict is at the end. Hall of Famer already, or does he need the ring? Comment CANTON or RING.",
 "hashtags":["#ChristianMcCaffrey","#49ers","#NFL","#football","#Benchwarmer"],
 "chapters":chap,
 "scenes":[{"t":f"line {i}","vo":x["t"],"visual":", ".join(b[1]["k"] for b in x["b"]),"on_screen":" | ".join(str(b[1].get("kick",b[1].get("txt",b[1].get("h",b[1].get("q",b[1].get("name","")))))) for b in x["b"])} for i,x in enumerate(d["paras"])]})
json.dump(S,open('script.json','w'),indent=1)
print('ok',len(S['narration'].split()),len(src),'sources')
