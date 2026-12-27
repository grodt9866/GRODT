import json
d=json.load(open('script_draft.json'));C="2026-12-27"
def s(c,u): return {"claim":c,"url":u,"checked":C}
PFH="https://www.profootballhof.com/players/barry-sanders/";WPB="https://en.wikipedia.org/wiki/Barry_Sanders"
E88="https://www.espn.com/college-football/story/_/id/24440133/the-untold-stories-barry-sanders-record-setting-1988-season"
WPL="https://en.wikipedia.org/wiki/List_of_Detroit_Lions_seasons"
L97="https://www.detroitlions.com/news/o-hara-looking-back-at-sanders-2-053-yard-season-19287131"
E2K="https://www.espn.com/blog/detroit-lions/post/_/id/32392/20-years-later-how-barry-sanders-reached-2k-and-a-place-in-history"
d['sources']=[
s("Born July 16, 1968, Wichita, Kansas; seventh of eleven children of William and Shirley",WPB),
s("Dad William an Oklahoma fan who at first refused to shake OSU assistant George Walstad's hand; bike 3 miles each way to summer lifting; opened senior year at wingback, 4 TD in opener; Only Iowa State and Tulsa pursued him (Nebraska assistant watched ~2 min; OU showed little interest); Walstad heard via old Wichita coaching friend",E88),
s("First start at RB: 274 yds, 4 TD; senior year 1,417 yds on 139 att (10.2), 17 TD in seven games",WPB),
s("OSU: 1986 325 yds, 1987 603 yds (11 rush TD total); led nation in kickoff return avg 31.6 in 1987; 1988 2,628 yds 37 TD (NCAA official)",WPB),
s("Thurman Thomas starter, Sanders rotated in about every third series; 1987 at Nebraska 35-0 loss, Thomas 7 yds, Sanders 60; 1988 opener 178 yds + 101-yd opening kickoff return TD vs Miami (Ohio); game logs 304 Tulsa, 320 K-State, 312 Kansas, 154 Missouri (season low); Nebraska 189 yds 4 TD, 63-42 loss, 42 most allowed by an Osborne team; Oklahoma 31-28 loss, 215 yds 2 TD, 67-yd TD after juking OU safety Kevin Thompson, dropped potential winning TD with 43 s left; Texas Tech in Tokyo 332 yds broke Marcus Allen's NCAA season record; Heisman 559 first-place votes, Peete 70, Aikman 31; Holiday Bowl 222 yds 5 TD in three quarters",E88),
s("1988 Oklahoma State: 10-2, No. 11 AP; Holiday Bowl 62-14 over Wyoming Dec 30, 1988; unanimous All-American; Oklahoma 31-28","https://en.wikipedia.org/wiki/1988_Oklahoma_State_Cowboys_football_team"),
s("Left as a junior after OSU NCAA probation; 1989 draft picks: 1 Aikman DAL, 2 Mandarich GB, 3 Sanders DET, 4 Derrick Thomas KC, 5 Deion Sanders ATL","https://en.wikipedia.org/wiki/1989_NFL_draft"),
s("Held out; signed Sept 8, 1989; debut vs Phoenix 9 carries 71 yds, first TD; Lions started 2-9, won last five; at Green Bay 30 carries 184 yds","https://en.wikipedia.org/wiki/1989_Detroit_Lions_season"),
s("First NFL carry 18 yards; season lines 1989-1998 (1,470; 1,304; 1,548; 1,352; 1,115 in 11 G; 1,883; 1,500; 1,553; 2,053; 1,491); career 15,269 yds, 99 rush TD, 5.0 avg; 10 Pro Bowls; 1,000 yds in all 10 seasons (first RB); four straight 1,500+ (1994-97, only back); MVP 1997; Hall of Fame 2004",PFH),
s("1989 rushing: Okoye 1,480, Sanders 1,470; Sanders led NFL 1990, 1994, 1996, 1997","https://en.wikipedia.org/wiki/List_of_National_Football_League_rushing_champions"),
s("Lions 1991 12-4 NFC Central champs; beat Dallas 38-6 Jan 5, 1992 (Sanders 47-yd TD Q4); lost NFC title at Washington 41-10 (Sanders 11-44)","https://en.wikipedia.org/wiki/1991_Detroit_Lions_season"),
s("Lions season records: 1993 10-6 div champs, lost WC to GB 28-24; 1994 9-7 lost WC at GB 16-12; 1995 10-6 lost WC at PHI 58-37; 1996 5-11; 1997 9-7 lost WC at TB 20-10; 1998 5-11",WPL),
s("1994: spin past Harlon Barnett and Myron Guyton, 39-yd TD vs New England Sept 25; 237 yds vs Tampa Bay Nov 13 franchise record; held to -1 yd in WC at Green Bay","https://en.wikipedia.org/wiki/1994_Detroit_Lions_season"),
s("1997: 33 yds opener, 20 yds week 2; 14 straight 100-yd games (NFL record); 215 vs TB, 216 vs IND; Jets finale needed 131, 23 yds on first 12 carries, 47-yd run last play of Q3, 114 yds on 10 carries in Q4 incl. 15-yd winning TD; linemen carried him off",L97),
s("Dec 21, 1997 vs Jets: reached 2,000 on a 2-yd run with a little over two minutes left; next play 53 yds; 184 yds; Lions won 13-10; Ray Roberts 'the most non-Barry run ever'; Barry 'thrilling, exciting, kind of humbling'; Dickerson 'Welcome to the club'",E2K),
s("Drive play-by-play: 1st & 10 own 42 at 2:15, 2-yd run; 2nd & 8 own 44, 53-yd run to NYJ 3; three kneels","https://oldschoolsportsblog.blogspot.com/2022/12/nfl-old-school-game-of-week-sanders.html"),
s("1997: three 80+ yd runs in a season, first RB; 1997 co-MVP with Brett Favre; 2,000-yard club: Dickerson 2,105, Peterson 2,097, Sanders 2,053 (third ever when set, after Simpson and Dickerson)",WPB),
s("2,000-yard rushing seasons list: Dickerson 2,105, Peterson 2,097, Jamal Lewis 2,066, Sanders 2,053","https://en.wikipedia.org/wiki/2,000-yard_club"),
s("1991 rushing: Emmitt Smith 1,563, Sanders 1,548; Sanders 1994 Offensive Player of the Year","https://en.wikipedia.org/wiki/List_of_National_Football_League_rushing_champions"),
s("Last game Dec 27, 1998 at Baltimore, Ravens 19-10; 19 carries 41 yds; last three carries -2, -5, -1","https://ca.sports.yahoo.com/blogs/nfl-shutdown-corner/barry-sanders--long-forgotten-final-game-a-precursor-to-retirement-174746566.html"),
s("Book 'Now You See Him': front office indifference 'slammed me harder than any linebacker had ever hit me'; cried on the sideline at Baltimore 1998; statement 'didn't want to take shots at people as I left'","https://www.espn.co.uk/nfl/news/story?id=1662343"),
s("'That is it. I am done.' 1999 retirement","https://www.cbsnews.com/news/barry-says-it-again-im-done/"),
s("Retired by fax to The Wichita Eagle, July 1999, the day before camp, age 31; Hall of Fame 2004; No. 20 retired; Lions ambassador 2017; statue outside Ford Field 2023; Madden NFL 25 cover fan vote 2013; Bye Bye Barry documentary 2023",WPB),
s("Walter Payton career rushing record 16,726 yards, 13 seasons","https://www.profootballhof.com/players/walter-payton/"),
s("Dec 2026: Jahmyr Gibbs matched Barry Sanders as the only Lions with a 2,000-yard scrimmage season (Barry did it in 1994 and 1997)","https://bleacherreport.com/articles/25547678-jahmyr-gibbs-breaks-terrell-davis-nfl-record-matches-barry-sanders-lions-feat-wild-stats"),
]
d['caption']=("Barry Sanders walked away 1,457 yards from Walter Payton's record, a year and a half after a 2,053-yard season. "
 "From Wichita North to the Heisman, the 2,000-yard year and the fax that ended it. Greatest exit in football, or the biggest what-if? Comment EXIT or WHAT-IF.")
d['hashtags']=["#BarrySanders","#Lions","#NFL","#NFLHistory","#Football"]
d['factual']=True;d['post_time']="YT 09:00 (Windsor)";d['hook_log']="hook: peak-first"
d['scenes']=[{"t":"0-8","vo":d['paras'][0]['t'],"visual":"1997 Jets run, 2nd & 8 own 44, cut at the handoff burst","on_screen":"LIONS 13 · JETS 10 · 4TH QUARTER"}]
d['product']=None
json.dump(d,open('script.json','w'),indent=1);print('ok',len(d['sources']))
