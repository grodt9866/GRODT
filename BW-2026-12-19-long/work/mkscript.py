import json,sys
PFR="https://www.pro-football-reference.com/players/B/BurrJo01.htm"
P=[]
def p(ch,t,*b): P.append({"ch":ch,"t":t,"b":[list(x) for x in b]})
# 0 COLD OPEN
p(0,"Seventy-five yards in a Super Bowl. Burrow lets it fly. Tee Higgins runs under it. Touchdown. But by our count, he has missed twenty-two games. So which Joe Burrow is real?",
  (None,{"k":"play","id":3}),
  ("twenty-two",{"k":"stamp","txt":"22 GAMES MISSED · OUR COUNT"}),
  ("which",{"k":"stamp","txt":"WHICH ONE IS REAL?"}))
p(0,"Through fourteen weeks, Joe Burrow led the NFL in passing yards and touchdowns. He's second in the MVP odds.",
  (None,{"k":"stats","kick":"2026 · THROUGH WEEK 14","items":[[3759,"PASS YDS · #1"],[30,"TD PASSES · #1"]],"src":"BENGALS.COM, DEC 18, 2026"}),
  ("second",{"k":"count","kick":"MVP ODDS · DEC 14, 2026","n":400,"pre":"+","sub":"#2 BEHIND BROCK PURDY","src":"SPORTS ILLUSTRATED / DRAFTKINGS"}))
p(0,"Here is that count. Six games in twenty twenty. Seven in twenty twenty-three. Nine in twenty twenty-five. Three of his first six seasons, derailed.",
  (None,{"k":"count","kick":"GAMES MISSED TO INJURY · OUR COUNT","n":22,"sub":"2020: 6 · 2023: 7 · 2025: 9","src":"BENGALS.COM · PRO-FOOTBALL-REFERENCE"}),
  ("three",{"k":"stamp","txt":"3 OF HIS FIRST 6 SEASONS DERAILED"}))
p(0,"So here's the question. Is Joe Burrow the best quarterback in football? Or just the best when he's healthy? Stay to the end for our answer.",
  (None,{"k":"question","q":"BEST QB IN FOOTBALL?"}),
  ("or",{"k":"vs","l":"BEST","r":"JUST HEALTHY","li":[],"ri":[]}),
  ("stay",{"k":"stamp","txt":"ANSWER AT THE END"}))
p(0,"This is Joe Burrow. From birth to the NFL.",
  (None,{"k":"title","name":"JOE BURROW","sub":"FROM BIRTH TO THE NFL"}))
# 1 BORN
p(1,"Chapter one. Joseph Lee Burrow was born on December tenth, nineteen ninety-six, in Ames, Iowa.",
  (None,{"k":"chapter","n":1,"name":"BORN","year":"1996"}),
  ("joseph",{"k":"map","pins":["ames"],"label":"AMES, IOWA","chip":"DEC 10, 1996","zoom":[531,219,2.4]}))
p(1,"Football was the family business. His dad, Jimmy, and both of his older brothers, Jamie and Dan, played at Nebraska.",
  (None,{"k":"headline","kick":"FAMILY BUSINESS","h":"DAD + 2 BROTHERS: NEBRASKA","sub":"JIMMY · JAMIE · DAN"}))
p(1,"And his dad became a coach, at Iowa State, Nebraska, North Dakota State, and Ohio University.",
  (None,{"k":"ranks","kick":"JIMMY BURROW · COACHING STOPS","items":["IOWA STATE","NEBRASKA","NORTH DAKOTA STATE","OHIO UNIVERSITY"],"src":"BENGALS.COM"}))
p(1,"In two thousand five, Ohio made him its defensive coordinator. So the family landed in Athens, Ohio. That's where Joe grew up.",
  (None,{"k":"map","pins":["ames","athens"],"line":["ames","athens"],"label":"ATHENS, OHIO","chip":"DAD: OHIO DC, 2005–18","zoom":[640,250,1.6]}),
  ("that's",{"k":"stamp","txt":"HOME"}))
# 2 HIGH SCHOOL
p(2,"Chapter two. Athens High School, in The Plains, Ohio. And he started fast. As a sophomore he threw forty-seven touchdown passes.",
  (None,{"k":"chapter","n":2,"name":"HIGH SCHOOL","year":"2012–2014"}),
  ("as",{"k":"count","kick":"SOPHOMORE · ATHENS HS · 2012","n":47,"sub":"TD PASSES","src":"MAXPREPS"}))
p(2,"As a junior, forty-seven again. Then his senior year got silly. Four thousand four hundred forty-five yards. Sixty-three touchdown passes. Two interceptions.",
  (None,{"k":"bars","kick":"ATHENS HS · TD PASSES BY SEASON","items":[["2012",47,0],["2013",47,0]],"dec":0,"tag":"","src":"MAXPREPS"}),
  ("then",{"k":"stats","kick":"SENIOR YEAR · 2014","items":[[4445,"PASS YDS"],[63,"TD PASSES"],[2,"INTERCEPTIONS"]],"src":"MAXPREPS"}))
p(2,"Three seasons. A hundred fifty-seven touchdown passes. He was named Mister Ohio Football, and he took Athens to the state title game.",
  (None,{"k":"bars","kick":"ATHENS HS · TD PASSES BY SEASON","items":[["2012",47,0],["2013",47,0],["2014",63,1]],"dec":0,"tag":"157 CAREER","src":"MAXPREPS"}),
  ("he",{"k":"headline","kick":"2014","h":"MR. OHIO FOOTBALL","sub":"ATHENS: STATE RUNNER-UP"}))
p(2,"He could hoop, too. First-team all-state in basketball as a senior.",
  (None,{"k":"headline","kick":"ATHENS HS · BASKETBALL","h":"FIRST-TEAM ALL-STATE","sub":"SENIOR YEAR"}))
p(2,"Recruiters had him as a four-star. On May twenty-seventh, twenty fourteen, Ohio State offered. He committed the same day.",
  (None,{"k":"stars","n":4,"sub":"247SPORTS · DUAL-THREAT QB"}),
  ("he",{"k":"map","pins":["athens","columbus"],"line":["athens","columbus"],"label":"COLUMBUS, OHIO","chip":"OHIO STATE · 2015","zoom":[720,258,3.2]}))
p(2,"The hometown kid was going to the Buckeyes. And that's where it almost ended.",
  (None,{"k":"headline","kick":"MAY 27, 2014","h":"COMMITTED: OHIO STATE","sub":"THE SAME DAY IT OFFERED"}))
# 3 OHIO STATE
p(3,"Chapter three. Ohio State. He redshirted his first year. Then he waited. In two seasons as a backup, he threw thirty-nine passes.",
  (None,{"k":"chapter","n":3,"name":"OHIO STATE","year":"2015–2017"}),
  ("in",{"k":"stats","kick":"OHIO STATE · 2016–2017","items":[[39,"PASS ATT"],[287,"PASS YDS"],[2,"TD PASSES"]],"src":"SPORTS-REFERENCE"}))
p(3,"In the spring of twenty eighteen, he lost the starting job to Dwayne Haskins.",
  (None,{"k":"depth","kick":"OHIO STATE QBs · 2018","rows":["DWAYNE HASKINS","JOE BURROW"],"src":"BENGALS.COM"}))
p(3,"So he finished his degree in three years and transferred to LSU, a team he'd never played for, in a conference he'd never seen.",
  (None,{"k":"headline","kick":"MAY 2018","h":"GRAD TRANSFER: LSU","sub":"OHIO STATE DEGREE IN 3 YEARS"}),
  ("transferred",{"k":"map","pins":["columbus","batonrouge"],"line":["columbus","batonrouge"],"label":"BATON ROUGE, LA","chip":"LSU · 2018","zoom":[650,380,1.6]}))
# 4 LSU
p(4,"Chapter four. Baton Rouge. His first year was solid, not special. Twenty-eight ninety-four yards, sixteen touchdowns, a ten and three season and a Fiesta Bowl win.",
  (None,{"k":"chapter","n":4,"name":"LSU","year":"2018–2019"}),
  ("twenty-eight",{"k":"stats","kick":"LSU · 2018","items":[[2894,"PASS YDS"],[16,"TD PASSES"],[10,"WINS","","","–3"]],"src":"SPORTS-REFERENCE"}),
  ("fiesta",{"k":"stamp","txt":"FIESTA BOWL WIN"}))
p(4,"Then came twenty nineteen. Week two, at Texas. Third and seventeen, two minutes, twenty-seven seconds left, LSU up six.",
  (None,{"k":"score","kick":"SEPT 7, 2019 · AUSTIN · 4TH QTR","a":["LSU",37],"b":["TEXAS",31],"note":"3RD & 17 · 2:27 LEFT"}))
p(4,"Burrow steps up and finds Justin Jefferson. Sixty-one yards. Touchdown. LSU wins forty-five to thirty-eight.",
  (None,{"k":"play","id":1}))
p(4,"That season, he threw sixty touchdown passes, an FBS record at the time. Five thousand six hundred seventy-one yards, an SEC record. He completed seventy-six percent.",
  (None,{"k":"stats","kick":"LSU · 2019","items":[[60,"TD PASSES · THEN FBS RECORD"],[5671,"PASS YDS · SEC RECORD"],[76.3,"COMP %","1"]],"src":"SPORTS-REFERENCE · BENGALS.COM"}))
p(4,"LSU went fifteen and oh and won the national title, beating Clemson forty-two to twenty-five.",
  (None,{"k":"score","kick":"CFP NATIONAL CHAMPIONSHIP · JAN 13, 2020","a":["LSU",42],"b":["CLEMSON",25],"note":"15–0 · NATIONAL CHAMPIONS"}))
p(4,"And he won the Heisman by eighteen hundred forty-six points, the biggest margin ever.",
  (None,{"k":"bars","kick":"2019 HEISMAN VOTING · POINTS","items":[["BURROW",2608,1],["HURTS",762,0]],"dec":0,"tag":"+1,846 · BIGGEST EVER","src":"CBS SPORTS"}))
p(4,"Then, in his speech, he talked about home.",
  (None,{"k":"headline","kick":"DEC 14, 2019","h":"THE HEISMAN SPEECH","sub":"NEW YORK"}))
p(4,"I'm up here for all those kids in Athens and Athens County that go home to not a lot of food on the table, hungry after school.",
  (None,{"k":"quote","q":"“I'm up here for all those kids in Athens and Athens County that go home to not a lot of food on the table, hungry after school.”","who":"JOE BURROW · HEISMAN SPEECH, 2019"}))
p(4,"People listened. By the end of January, about six hundred fifty thousand dollars had poured into the Athens County Food Pantry.",
  (None,{"k":"count","kick":"AFTER THE SPEECH · BY JAN 31, 2020","n":650,"pre":"$","suf":"K","sub":"RAISED FOR THE ATHENS COUNTY FOOD PANTRY","src":"FOUNDATION FOR APPALACHIAN OHIO"}))
p(4,"Two years earlier, he was a backup at Ohio State. Now there was only one question left. Where would he go first?",
  (None,{"k":"vs","l":"2017","r":"2019","li":["OSU BACKUP","11 PASSES"],"ri":["HEISMAN","60 TD PASSES"],"keep":0}),
  ("where",{"k":"stamp","txt":"PICK 1?"}))
# 5 DRAFT + ROOKIE
p(5,"Chapter five. The twenty twenty NFL draft. With the first pick, the Cincinnati Bengals took Joe Burrow.",
  (None,{"k":"chapter","n":5,"name":"DRAFT","year":"2020"}),
  ("with",{"k":"draft","stage":1}))
p(5,"After him went Chase Young and Jeff Okudah. Then, at five and six, two more quarterbacks: Tua Tagovailoa and Justin Herbert.",
  (None,{"k":"draft","stage":2}))
p(5,"And he moved about three hours from where he grew up.",
  (None,{"k":"map","pins":["batonrouge","cincy"],"line":["batonrouge","cincy"],"label":"CINCINNATI, OHIO","chip":"ABOUT 3 HOURS FROM ATHENS","zoom":[700,300,2.6]}))
p(5,"His debut, against the Chargers. He ran one in himself from twenty-three yards out. The Bengals still lost by three.",
  (None,{"k":"play","id":4}),
  ("bengals",{"k":"score","kick":"SEPT 13, 2020 · NFL DEBUT","a":["CHARGERS",16],"b":["BENGALS",13],"note":"FINAL"}))
p(5,"Ten games in, he had thirteen touchdown passes. Then, at Washington, on November twenty-second, his left knee gave out.",
  (None,{"k":"stats","kick":"2020 · FIRST 10 GAMES","items":[[2688,"PASS YDS"],[13,"TD PASSES"],[5,"INTERCEPTIONS"]],"src":"PRO-FOOTBALL-REFERENCE"}),
  ("his",{"k":"injury","h":"TORN ACL + MCL","sub":"NOV 22, 2020 · SEASON OVER"}))
p(5,"Torn A C L. Torn M C L. Season over. And people started asking if he'd ever be the same.",
  (None,{"k":"count","kick":"GAMES MISSED · 2020","n":6,"sub":"OF 16","src":"PRO-FOOTBALL-REFERENCE"}),
  ("people",{"k":"stamp","txt":"THE SAME?"}))
# 6 2021
p(6,"Chapter six. Twenty twenty-one. Less than ten months after surgery, he led the NFL in completion percentage. Seventy point four.",
  (None,{"k":"chapter","n":6,"name":"THE RUN","year":"2021"}),
  ("less",{"k":"count","kick":"2021 · COMPLETION %","n":70.4,"dec":1,"suf":"%","sub":"#1 IN THE NFL","src":"PRO-FOOTBALL-REFERENCE"}))
p(6,"Against Baltimore, he threw for five hundred twenty-five yards. Still the Bengals' single-game record.",
  (None,{"k":"count","kick":"DEC 26, 2021 · VS BALTIMORE","n":525,"sub":"PASS YDS · BENGALS RECORD","src":"BENGALS.COM"}))
p(6,"He finished with forty-six eleven yards and thirty-four touchdowns, and won Comeback Player of the Year.",
  (None,{"k":"stats","kick":"2021 SEASON","items":[[4611,"PASS YDS"],[34,"TD PASSES"],[10,"QB RECORD","","","–6"]],"src":"PRO-FOOTBALL-REFERENCE"}),
  ("won",{"k":"stamp","txt":"COMEBACK PLAYER OF THE YEAR"}))
p(6,"In the playoffs, Tennessee sacked him nine times. Tied for the most ever in a playoff game. Tie game, twenty seconds left.",
  (None,{"k":"count","kick":"DIVISIONAL ROUND · AT TENNESSEE","n":9,"sub":"SACKS · TIED POSTSEASON RECORD","src":"AP"}),
  ("tie",{"k":"score","kick":"JAN 22, 2022 · NASHVILLE","a":["BENGALS",16],"b":["TITANS",16],"note":"0:20 LEFT"}))
p(6,"Burrow fires deep right to Ja'Marr Chase. Nineteen yards. Then Evan McPherson kicks it through from fifty-two. And Cincinnati wins.",
  (None,{"k":"play","id":2}),
  ("then",{"k":"score","kick":"DIVISIONAL ROUND · FINAL","a":["BENGALS",19],"b":["TITANS",16],"note":"52-YD FG AS TIME EXPIRES"}))
p(6,"In the AFC title game at Kansas City, they were down twenty-one to three. They won in overtime, twenty-seven to twenty-four.",
  (None,{"k":"score","kick":"AFC CHAMPIONSHIP · KANSAS CITY","a":["BENGALS",3],"b":["CHIEFS",21],"note":"2ND QUARTER"}),
  ("they",{"k":"score","kick":"AFC CHAMPIONSHIP · FINAL / OT","a":["BENGALS",27],"b":["CHIEFS",24],"note":"FROM 21–3 DOWN"}))
p(6,"In his second season, Joe Burrow was in the Super Bowl. And that seventy-five yard touchdown gave Cincinnati the lead.",
  (None,{"k":"score","kick":"SUPER BOWL LVI · 3RD QTR","a":["BENGALS",17],"b":["RAMS",13],"note":"AFTER THE 75-YD TD"}))
p(6,"But the Rams sacked him seven times, and won it twenty-three to twenty.",
  (None,{"k":"count","kick":"SUPER BOWL LVI","n":7,"sub":"TIMES SACKED","src":"ESPN"}),
  ("won",{"k":"score","kick":"SUPER BOWL LVI · FINAL","a":["RAMS",23],"b":["BENGALS",20],"note":"FEB 13, 2022"}))
p(6,"So let's check the scoreboard at halftime.",
  (None,{"k":"question","kick":"HALFTIME","q":"BEST, OR JUST HEALTHY?","chip":"THE SCOREBOARD SO FAR"}))
p(6,"The case for best: a Super Bowl trip in year two, the league's best completion rate, and a franchise-record five hundred twenty-five yard game.",
  (None,{"k":"vs","l":"BEST","r":"JUST HEALTHY","li":["SUPER BOWL TRIP, YEAR 2","#1 COMPLETION %","525-YD GAME"],"ri":[]}),
  ("super",{"k":"stamp","txt":"SUPER BOWL TRIP"}),
  ("league's",{"k":"stamp","txt":"#1 IN THE NFL: 70.4%"}),
  ("five",{"k":"stamp","txt":"525 YARDS"}))
p(6,"The case for just healthy: his rookie season ended on the turf at Washington. And the next injury was coming.",
  (None,{"k":"vs","l":"BEST","r":"JUST HEALTHY","li":["SUPER BOWL TRIP, YEAR 2","#1 COMPLETION %","525-YD GAME"],"ri":["2020: TORN ACL + MCL","6 GAMES MISSED"],"keepL":1}),
  ("next",{"k":"stamp","txt":"MORE TO COME"}))
# 7 2022-2023
p(7,"Chapter seven. Twenty twenty-two. Twelve and four. Thirty-five touchdowns. His first Pro Bowl, and fourth in the MVP vote.",
  (None,{"k":"chapter","n":7,"name":"PAID","year":"2022–2023"}),
  ("twelve",{"k":"stats","kick":"2022 SEASON","items":[[12,"WINS","","","–4"],[35,"TD PASSES"],[4,"MVP VOTE","","#"]],"src":"PRO-FOOTBALL-REFERENCE"}),
  ("his",{"k":"stamp","txt":"PRO BOWL"}))
p(7,"In the playoffs, they beat Baltimore twenty-four to seventeen. Then at Buffalo, on the opening drive, Burrow found Ja'Marr Chase for a twenty-eight-yard touchdown. The Bengals won that one, twenty-seven to ten.",
  (None,{"k":"score","kick":"2022 PLAYOFFS · WILD CARD","a":["BENGALS",24],"b":["RAVENS",17],"note":"FINAL"}),
  ("then",{"k":"play","id":5}),
  ("won",{"k":"score","kick":"2022 PLAYOFFS · DIVISIONAL","a":["BENGALS",27],"b":["BILLS",10],"note":"AT BUFFALO"}))
p(7,"Back to the AFC title game. Back at Kansas City. This time they lost by three.",
  (None,{"k":"score","kick":"AFC CHAMPIONSHIP · JAN 29, 2023","a":["CHIEFS",23],"b":["BENGALS",20],"note":"FINAL"}))
p(7,"That September, the Bengals paid him. Five years. Two hundred seventy-five million dollars. At the time, the highest-paid player in NFL history.",
  (None,{"k":"count","kick":"SEPT 7, 2023 · 5-YEAR EXTENSION","n":275,"pre":"$","suf":"M","sub":"HIGHEST-PAID PLAYER EVER (AT THE TIME)","src":"CBS SPORTS"}))
p(7,"Ten weeks later, on a Thursday night at Baltimore, he hurt his right wrist. His throwing wrist. Season over, again.",
  (None,{"k":"injury","h":"RIGHT WRIST","sub":"NOV 16, 2023 · AT BALTIMORE"}),
  ("season",{"k":"stamp","txt":"SEASON OVER. AGAIN."}))
# 8 2024-2025
p(8,"Chapter eight. Twenty twenty-four. Healthy all seventeen games. He led the NFL in passing yards and touchdowns. Forty-nine eighteen yards. Forty-three touchdowns.",
  (None,{"k":"chapter","n":8,"name":"THE PEAK","year":"2024–2025"}),
  ("he",{"k":"stats","kick":"2024 · NFL LEADER","items":[[4918,"PASS YDS · #1"],[43,"TD PASSES · #1"],[17,"GAMES"]],"src":"PRO-FOOTBALL-REFERENCE"}))
p(8,"He won Comeback Player of the Year again. Only Chad Pennington had ever won it twice.",
  (None,{"k":"bars","kick":"COMEBACK PLAYER OF THE YEAR · 2 WINS","items":[["PENNINGTON",2,0],["BURROW",2,1]],"dec":0,"tag":"ONLY TWO EVER","src":"BENGALS.COM"}))
p(8,"But the Bengals went nine and eight, and missed the playoffs.",
  (None,{"k":"score","kick":"2024 · BENGALS","a":["WINS",9],"b":["LOSSES",8],"note":"NO PLAYOFFS"}))
p(8,"Then, twenty twenty-five. Week two, against Jacksonville, a toe injury. He missed nine games.",
  (None,{"k":"injury","h":"TOE","sub":"SEPT 14, 2025 · 9 GAMES MISSED"}))
#DUP
p(8,"Without him, Cincinnati went one and eight. They finished six and eleven. Three straight years with no playoffs.",
  (None,{"k":"score","kick":"2025 · BENGALS WITHOUT BURROW","a":["WINS",1],"b":["LOSSES",8],"note":"6–11 OVERALL"}),
  ("three",{"k":"stamp","txt":"3 STRAIGHT: NO PLAYOFFS"}))
# 9 2026
p(9,"Chapter nine. Right now. Through fourteen weeks, Burrow leads the NFL again. Thirty-seven fifty-nine yards. Thirty touchdowns. Seven interceptions.",
  (None,{"k":"chapter","n":9,"name":"RIGHT NOW","year":"2026"}),
  ("through",{"k":"stats","kick":"2026 · THROUGH WEEK 14","items":[[3759,"PASS YDS · #1"],[30,"TD PASSES · #1"],[7,"INTERCEPTIONS"]],"src":"BENGALS.COM, DEC 18, 2026"}))
p(9,"In June, after Cincinnati traded for defensive tackle Dexter Lawrence, Burrow restructured his contract to free up cap room.",
  (None,{"k":"headline","kick":"JUNE 2026","h":"BURROW RESTRUCTURES","sub":"CAP ROOM AFTER DEXTER LAWRENCE TRADE"}))
p(9,"November first, against Tennessee. Four hundred sixty-two yards, five touchdown passes. Then in overtime, tied at thirty-six, he scrambled nine yards for the go-ahead touchdown. Bengals win, forty-three to thirty-six.",
  (None,{"k":"stats","kick":"NOV 1, 2026 · VS TENNESSEE","items":[[462,"PASS YDS"],[5,"TD PASSES"],[38,"COMPLETIONS"]],"src":"ESPN"}),
  ("then",{"k":"play","id":6}),
  ("bengals",{"k":"score","kick":"NOV 1, 2026 · OVERTIME","a":["BENGALS",43],"b":["TITANS",36],"note":"FINAL / OT"}))
p(9,"The Bengals are nine and four, first in the AFC North. And he's four hundred thirty-one yards from twenty-five thousand for his career. That would make him the third-fastest quarterback to get there.",
  (None,{"k":"score","kick":"2026 · AFC NORTH","a":["WINS",9],"b":["LOSSES",4],"note":"1ST IN THE DIVISION"}),
  ("he's",{"k":"bars","kick":"CAREER PASS YDS · THROUGH WEEK 14","items":[["BURROW",24569,1],["MILESTONE",25000,0]],"dec":0,"tag":"431 TO GO","src":"BENGALS.COM"}))
p(9,"This week his ribs had him limited in practice, but he has no injury designation. Sunday, they play at Carolina.",
  (None,{"k":"map","pins":["cincy","charlotte"],"line":["cincy","charlotte"],"label":"SUNDAY · AT CAROLINA","chip":"DEC 20 · 11 AM DENVER","zoom":[735,315,2.6]}))
# 10 VS THE BEST
p(10,"Chapter ten. Versus the best. Let's put him next to the other top quarterbacks of his era: Brock Purdy, Josh Allen, Patrick Mahomes, and Lamar Jackson.",
  (None,{"k":"chapter","n":10,"name":"VS THE BEST","year":"2026"}),
  ("brock",{"k":"ranks","kick":"THE COMPARISON","items":["BROCK PURDY","JOSH ALLEN","PATRICK MAHOMES","LAMAR JACKSON"],"src":"ESPN · PRO-FOOTBALL-REFERENCE"}))
p(10,"This season, through fourteen weeks, Burrow has the most passing yards of the group. Thirty-seven fifty-nine. Mahomes is next, at thirty-four forty-one.",
  (None,{"k":"bars","kick":"2026 PASS YDS · THROUGH WEEK 14","items":[["BURROW",3759,1],["MAHOMES",3441,0],["PURDY",3149,0],["ALLEN",3081,0]],"dec":0,"tag":"#1 IN THE NFL","src":"ESPN"}))
p(10,"Touchdown passes? Burrow thirty. Purdy twenty-nine. Mahomes twenty-four. Allen twenty.",
  (None,{"k":"bars","kick":"2026 TD PASSES · THROUGH WEEK 14","items":[["BURROW",30,1],["PURDY",29,0],["MAHOMES",24,0],["ALLEN",20,0]],"dec":0,"tag":"#1 IN THE NFL","src":"ESPN"}))
p(10,"Now career passer rating, all-time, minimum fifteen hundred attempts. Purdy is first. Jackson, second. Burrow is third, at one oh two point four. Ahead of Mahomes, and ahead of Allen.",
  (None,{"k":"bars","kick":"CAREER PASSER RATING · ALL-TIME · MIN. 1,500 ATT","items":[["PURDY",107.2,0],["JACKSON",102.7,0],["BURROW",102.4,1],["MAHOMES",100.8,0],["ALLEN",94.0,0]],"at":[0.3,0.6,0.9,1.2,1.5],"tag":"#3 ALL-TIME","src":"PRO-FOOTBALL-REFERENCE, THROUGH WEEK 13"}))
p(10,"But here's the gap. Since twenty twenty, Josh Allen has played a hundred thirteen games. Mahomes, a hundred eight. Burrow, ninety. Lamar Jackson, also ninety.",
  (None,{"k":"bars","kick":"GAMES PLAYED · 2020 TO NOW","items":[["ALLEN",113,0],["MAHOMES",108,0],["BURROW",90,1],["JACKSON",90,0]],"at":[0.2,0.5,0.8,1.1],"dec":0,"tag":"23 FEWER THAN ALLEN","src":"ESPN"}))
p(10,"So the arm is elite. The missing games are the gap.",
  (None,{"k":"vs","l":"ARM","r":"GAMES","li":["#1 IN YDS + TD THRU WK 14","#3 CAREER RATING"],"ri":["90 GAMES SINCE 2020","ALLEN: 113"]}),
  ("missing",{"k":"stamp","txt":"THE GAP"}))
# 11 VERDICT

p(11,"So. Is Joe Burrow the best quarterback in football? Or just the best when he's healthy?",
  (None,{"k":"question","q":"BEST, OR JUST HEALTHY?","chip":"OUR TAKE"}))
p(11,"The case against is real. Twenty-two games missed. Three seasons derailed. And three straight years with no playoffs.",
  (None,{"k":"vs","l":"BEST","r":"JUST HEALTHY","li":[],"ri":["22 GAMES MISSED","3 SEASONS DERAILED","NO PLAYOFFS 2023–25"]}),
  ("twenty-two",{"k":"stamp","txt":"22 MISSED"}))
p(11,"But look at what he does when he plays. An NFL passing title, and through fourteen weeks this year, he led the league again. Two Comeback Player awards. A Super Bowl trip in his second year.",
  (None,{"k":"vs","l":"BEST","r":"JUST HEALTHY","li":["2024 PASSING TITLE","2 COMEBACK AWARDS","SUPER BOWL TRIP, YEAR 2"],"ri":["22 GAMES MISSED","3 SEASONS DERAILED","NO PLAYOFFS 2023–25"],"keepR":1}))
p(11,"Our verdict. When he's on the field, he's as good as anyone: number one in yards and touchdowns through fourteen weeks, third all-time in passer rating. But the best quarterback in football has to be on the field in January. Right now, he's the best when healthy. One healthy playoff run changes that.",
  (None,{"k":"vs","l":"BEST","r":"JUST HEALTHY","li":["#1 YDS + TD THRU WK 14","#3 ALL-TIME RATING","2 COMEBACK AWARDS"],"ri":["22 GAMES MISSED","3 SEASONS DERAILED","NO PLAYOFFS 2023–25"],"keepR":1}),
  ("right",{"k":"vs","l":"BEST","r":"JUST HEALTHY","li":["#1 YDS + TD THRU WK 14","#3 ALL-TIME RATING","2 COMEBACK AWARDS"],"ri":["22 GAMES MISSED","3 SEASONS DERAILED","NO PLAYOFFS 2023–25"],"win":"r","winDelay":0.2,"keep":1}),
  ("best",{"k":"stamp","txt":"OUR VERDICT: BEST WHEN HEALTHY"}))
p(11,"So you tell us. Best quarterback in football, or just the best when he's healthy? Drop best or healthy in the comments.",
  (None,{"k":"debate","a":"BEST","b":"HEALTHY"}),
  ("drop",{"k":"stamp","txt":"COMMENT: BEST OR HEALTHY"}))
p(11,"Follow for more.",(None,{"k":"end"}))
S={"brand":"BENCHWARMER","date":"2026-12-19","slot":"long","pillar":"KNOWLEDGE",
 "title":"22 Games Missed, #1 in Yards: Is Joe Burrow the Best QB?",
 "hook":P[0]["t"],"paras":P,"lines":[x["t"] for x in P],"narration":" ".join(x["t"] for x in P)}
json.dump(S,open('/home/runner/bwlong/script_draft.json','w'),indent=1)
print(len(P),'clips',len(S['narration'].split()),'words')
