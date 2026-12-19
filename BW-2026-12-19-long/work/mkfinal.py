import json
d=json.load(open('script_draft.json'))
A="https://web.archive.org/web/20261208144557/https://www.pro-football-reference.com/players/B/BurrJo01.htm"
BEN="https://www.bengals.com/team/players-roster/joe-burrow/"
SR="https://web.archive.org/web/20261125040146/https://www.sports-reference.com/cfb/players/joe-burrow-1.html"
MP="https://www.maxpreps.com/oh/the-plains/athens-bulldogs/athletes/joe-burrow/football/stats/?careerid=upsg3s8ro3si2"
src=[("Born Dec 10, 1996, Ames, Iowa; Joseph Lee Burrow",A),("Dad Jimmy + brothers Jamie and Dan played at Nebraska; dad coached Iowa State, Nebraska, NDSU, Ohio (DC 2005-18); Pro Bowls; 2023 wrist; 2024 2nd Comeback POY after Pennington; 2025 toe, 9 games; 525-yd record",BEN),
("Athens HS stats 2012-2014: 47/47/63 TD, 4,445 yds, 2 INT senior, 157 career TD",MP),("Mr. Ohio Football, state runner-up, first-team all-state basketball",BEN),
("Four-star; committed to Ohio State May 27, 2014 the day it offered","https://woub.org/?p=18402"),
("Ohio State 2016-17: 39 att, 287 yds, 2 TD; LSU 2018 2,894 yds 16 TD; 2019 60 TD (then FBS record), 5,671 yds, 76.3%",SR),
("3rd-and-17, 61-yd TD to Jefferson at Texas, Sept 7 2019, LSU won 45-38","https://www.espn.com/college-football/playbyplay/_/gameId/401110778"),
("Heisman margin 1,846, 2,608 pts vs Hurts 762","https://www.cbssports.com/college-football/news/2019-heisman-trophy-winner-qb-joe-burrow-sets-records-in-capturing-lsus-first-heisman-since-1959"),
("Heisman speech quote","https://www.wafb.com/2019/12/17/full-transcript-joe-burrow-heisman-trophy-victory-speeches/"),
("2020 draft order: Burrow 1, Young 2, Okudah 3, Tua 5, Herbert 6","https://web.archive.org/web/20261215215734/https://www.pro-football-reference.com/years/2020/draft.htm"),
("Season stats 2020-2026, playoffs 5-2, debut 23-yd TD run, SB LVI 75-yd TD to Higgins, 7 sacks",A),
("Divisional at TEN: 9 sacks tied postseason record, 19-16 on McPherson 52-yd FG","https://www.ksl.com/article/sports/nfl/mcpherson-fg-as-time-expires-lifts-bengals-past-titans-19-16/50333381"),
("Extension 5 yr $275M highest-paid ever (Sept 7, 2023)","https://www.cbssports.com/nfl/news/joe-burrow-extension-bengals-make-star-qb-highest-paid-player-in-nfl-history-with-five-year-275m-contract/"),
("2025 Bengals 6-11, 3rd straight year no playoffs","https://www.foxsports.com/articles/nfl/joe-burrows-bengals-miss-playoffs-for-the-3rd-straight-year"),
("June 9, 2026 restructure tied to Dexter Lawrence trade","https://www.bengals.com/news/joe-burrow-contract-restructure-2026"),
("2026 through Week 14: 3,759 yds, 30 TD, 7 INT; 9-4; 431 yds from 25,000, 3rd fastest; at CAR Dec 20","https://www.bengals.com/news/game-preview-2026-week-15-bengals-panthers-what-to-watch-for"),
("MVP odds +400, 2nd","https://www.si.com/betting/nfl-mvp-odds-brock-purdy-widens-lead-over-joe-burrow-jaxon-smith-njigba-rising-after-jahmyr-gibbs-injury-2026"),
("Ribs, limited Thursday, no designation","https://www.rotowire.com/football/headlines/joe-burrow-news-cleared-for-week-15-653877")]
chap=["BORN","HIGH SCHOOL","OHIO STATE","LSU","DRAFT","THE RUN (2021)","PAID (2022–23)","THE PEAK (2024–25)","RIGHT NOW (2026)","THE VERDICT"]
S=dict(d); S.update({"post_time":"YT 09:00","factual":True,
 "sources":[{"claim":c,"url":u,"checked":"2026-12-19"} for c,u in src],
 "caption":"Is Joe Burrow the best quarterback in football, or just the best when he's healthy? From Ames, Iowa to Athens, Ohio, Ohio State's bench, a 60-TD Heisman season at LSU, the No. 1 pick, a Super Bowl trip in year 2, and 22 games missed to injury (our count). Our verdict is at the end. Best or healthy? Tell us in the comments.",
 "hashtags":["#JoeBurrow","#Bengals","#NFL","#football","#Benchwarmer"],
 "chapters":chap,
 "scenes":[{"t":f"line {i}","vo":x["t"],"visual":", ".join(b[1]["k"] for b in x["b"]),"on_screen":" | ".join(str(b[1].get("kick",b[1].get("txt",b[1].get("h",b[1].get("q",""))))) for b in x["b"])} for i,x in enumerate(d["paras"])]})
json.dump(S,open('script.json','w'),indent=1)
print('ok',len(S['narration'].split()))
