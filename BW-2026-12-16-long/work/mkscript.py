import json
PFR="https://www.pro-football-reference.com/players/P/PurdBr00.htm"
P=[]
def p(ch,t,*b): P.append({"ch":ch,"t":t,"b":[list(x) for x in b]})
# COLD OPEN
p(0,"The draft's last pick is the MVP favorite. Brock Purdy. Pick two hundred sixty-two, the very last name called in the twenty twenty-two NFL draft.",
  (None,{"k":"hookboard"}),
  ("brock",{"k":"count","kick":"2022 NFL DRAFT · LAST PICK","n":262,"pre":"PICK ","sub":"OF 262","src":"PRO-FOOTBALL-REFERENCE"}),
  ("very",{"k":"stamp","txt":"MR. IRRELEVANT"}))
p(0,"Four years later, DraftKings has him at minus four fifty to win MVP.",
  (None,{"k":"count","kick":"MVP ODDS · DEC 14, 2026","n":450,"pre":"−","sub":"BROCK PURDY · ODDS-ON FAVORITE","src":"SPORTS ILLUSTRATED / DRAFTKINGS"}))
p(0,"Among quarterbacks with at least fifteen hundred attempts, no one in NFL history has a higher career passer rating. And with four games left, he's chasing the single-season record.",
  (None,{"k":"bars","kick":"CAREER PASSER RATING · MIN. 1,500 ATT","items":[["PURDY",107.3,1]],"tag":"#1 ALL-TIME","src":"PRO-FOOTBALL-REFERENCE, DEC 15, 2026"}),
  ("four",{"k":"bars","kick":"SINGLE-SEASON PASSER RATING","items":[["RODGERS 2011",122.5,0],["PURDY 2026",120.3,1]],"tag":"4 GAMES LEFT","src":"SF STANDARD, DEC 13, 2026"}))
p(0,"So here's the question. How did the last pick in the draft become the MVP favorite?",
  (None,{"k":"question","q":"PICK 262 → MVP FAVORITE?"}))
p(0,"And was he ever really elite? Or just the perfect fit for Kyle Shanahan's system? Stay to the end for our answer.",
  (None,{"k":"vs","l":"ELITE","r":"SYSTEM","li":[],"ri":[]}),
  ("stay",{"k":"stamp","txt":"ANSWER AT THE END"}))
p(0,"This is Brock Purdy. From birth to the NFL.",
  (None,{"k":"title","name":"BROCK PURDY","sub":"FROM BIRTH TO THE NFL"}))
# 1 BORN
p(1,"Chapter one. Brock Richard Purdy was born on December twenty-seventh, nineteen ninety-nine, in Queen Creek, Arizona.",
  (None,{"k":"chapter","n":1,"name":"BORN","year":"1999"}),
  ("brock",{"k":"map","pins":["queen"],"label":"QUEEN CREEK, AZ","chip":"DEC 27, 1999","zoom":[190,400,2.4]}))
p(1,"He grew up in Gilbert, about forty minutes from State Farm Stadium. And sports ran in the family. His dad, Shawn, was drafted by the Pittsburgh Pirates in nineteen eighty-seven.",
  (None,{"k":"map","pins":["gilbert"],"label":"GILBERT, AZ","chip":"40 MIN FROM STATE FARM STADIUM","zoom":[188,397,2.8]}),
  ("his",{"k":"headline","kick":"FAMILY BUSINESS","h":"DAD: DRAFTED BY THE PIRATES","sub":"MLB DRAFT · 1987"}))
p(1,"But Brock's dream was football. He has said he would sit on the coffee table at home and just watch.",
  (None,{"k":"quote","q":"I would sit on our coffee table at home and just watch…","who":"BROCK PURDY · 49ERS.COM, 2023"}))
p(1,"He didn't play tackle football until he was twelve. And when the coaches asked what position he played, he had one answer. Quarterback.",
  (None,{"k":"count","kick":"FIRST TACKLE FOOTBALL","n":12,"pre":"AGE ","src":"49ERS.COM"}),
  ("quarterback.",{"k":"stamp","txt":"QUARTERBACK"}))
# 2 HIGH SCHOOL
p(2,"Chapter two. Perry High School in Gilbert. And the start was not pretty. As a sophomore, he threw eight touchdown passes and eleven interceptions.",
  (None,{"k":"chapter","n":2,"name":"HIGH SCHOOL","year":"2015–2017"}),
  ("as",{"k":"count","kick":"SOPHOMORE YEAR · PERRY HS","n":8,"sub":"TD PASSES · 11 INTERCEPTIONS","src":"SI HIGH SCHOOL"}))
p(2,"Then came junior year. Forty-two touchdown passes. More than three hundred thirty-three passing yards a game. Eight hundred forty-two more on the ground. And Perry reached the state title game.",
  (None,{"k":"bars","kick":"PERRY HS · TD PASSES BY SEASON","items":[["2015",8,0],["2016",42,1]],"dec":0,"tag":"","src":"SI HIGH SCHOOL"}),
  ("perry",{"k":"stamp","txt":"STATE TITLE GAME"}))
p(2,"As a senior, it got ridiculous. Four thousand four hundred ten passing yards. Fifty-seven touchdown passes, an Arizona six-A record. Plus eleven hundred six rushing yards. The next-best passer in Arizona that year? Spencer Rattler, with forty-five.",
  (None,{"k":"bars","kick":"PERRY HS · TD PASSES BY SEASON","items":[["2015",8,0],["2016",42,0],["2017",57,1]],"dec":0,"tag":"","src":"SI HIGH SCHOOL · MAXPREPS"}),
  ("an",{"k":"stamp","txt":"ARIZONA 6A RECORD"}),
  ("next-best",{"k":"bars","kick":"ARIZONA 2017 · TD PASSES","items":[["PURDY · PERRY",57,1],["RATTLER · PINNACLE",45,0],["CRUZ · CASTEEL",40,0]],"dec":0,"tag":"#1 IN THE STATE","src":"MAXPREPS 2017 ARIZONA PASSING LEADERS"}))
p(2,"In the state final he threw for three hundred twenty-two yards and five touchdowns, and ran for a hundred thirty-one more. Perry still lost, forty-nine to forty-two.",
  (None,{"k":"stats","kick":"2017 6A STATE FINAL","items":[[322,"PASS YDS"],[5,"TD PASSES"],[131,"RUSH YDS"]],"src":"MAXPREPS"}),
  ("perry",{"k":"score","kick":"2017 6A STATE FINAL","a":["CHANDLER",49],"b":["PERRY",42],"note":"FINAL"}))
p(2,"He was the Arizona Republic's state Player of the Year. So the big schools lined up, right? Not really. He was a three-star recruit with four scholarship offers going into his senior year.",
  (None,{"k":"headline","kick":"2017","h":"STATE PLAYER OF THE YEAR","sub":"ARIZONA REPUBLIC"}),
  ("not",{"k":"stars","n":3,"sub":"4 OFFERS ENTERING SENIOR YEAR","src":"247SPORTS VIA MAXPREPS · SI"}))
p(2,"He took official visits to Alabama and Texas A and M. Then he signed with Iowa State. And that's where the story was supposed to slow down.",
  (None,{"k":"map","pins":["gilbert","ames"],"label":"AMES, IOWA","line":["gilbert","ames"],"chip":"IOWA STATE · 2018","zoom":[360,300,1.5]}))
# 3 IOWA STATE
p(3,"Chapter three. Ames, Iowa. Brock opened his freshman year as the third-string quarterback. Then the quarterbacks in front of him struggled, or got hurt.",
  (None,{"k":"chapter","n":3,"name":"IOWA STATE","year":"2018–2021"}),
  ("then",{"k":"depth","kick":"IOWA STATE QBs · 2018","rows":["KYLE KEMPT","ZEB NOLAND","BROCK PURDY"],"src":"PRO FOOTBALL NETWORK"}))
p(3,"October sixth, twenty eighteen, at Oklahoma State. The freshman went eighteen of twenty-three for three hundred eighteen yards and four touchdowns. He ran for eighty-four more. Iowa State won, forty-eight to forty-two.",
  (None,{"k":"headline","kick":"OCT 6, 2018","h":"FRESHMAN TAKES OVER","sub":"AT OKLAHOMA STATE"}),
  ("went",{"k":"stats","kick":"FRESHMAN AT OKLAHOMA STATE","items":[[318,"PASS YDS"],[4,"PASS TD"],[84,"RUSH YDS"]],"src":"SPORTS-REFERENCE"}),
  ("iowa",{"k":"score","kick":"OCT 6, 2018","a":["IOWA STATE",48],"b":["OKLAHOMA STATE",42],"note":"FINAL"}))
p(3,"He won seven of his first nine starts. As a sophomore he threw for three thousand nine hundred eighty-two yards, more than anyone in the Big Twelve. Jalen Hurts, at Oklahoma, finished second.",
  (None,{"k":"count","kick":"FIRST 9 STARTS","n":7,"suf":"–2","sub":"WINS – LOSSES","src":"PRO FOOTBALL NETWORK"}),
  ("as",{"k":"count","kick":"2019 · SOPHOMORE","n":3982,"sub":"PASS YDS · #1 IN THE BIG 12","src":"SPORTS-REFERENCE · PFN"}),
  ("jalen",{"k":"bars","kick":"2019 BIG 12 · PASSING YARDS","items":[["PURDY · IOWA STATE",3982,1],["HURTS · OKLAHOMA",3851,0],["EHLINGER · TEXAS",3663,0]],"dec":0,"tag":"#1 IN THE BIG 12","src":"ESPN 2019 BIG 12 LEADERS"}))
p(3,"A year later, as a junior, he took Iowa State to the Fiesta Bowl, back home in Arizona. Iowa State beat Oregon thirty-four to seventeen, and Brock was named the Offensive Player of the Game.",
  (None,{"k":"map","pins":["ames","glendale"],"line":["ames","glendale"],"label":"FIESTA BOWL","chip":"JUNIOR · JAN 2, 2021","zoom":[330,320,1.5]}),
  ("beat",{"k":"score","kick":"FIESTA BOWL · JAN 2, 2021","a":["IOWA STATE",34],"b":["OREGON",17],"note":"OFFENSIVE PLAYER OF THE GAME: PURDY"}))
p(3,"As a senior he completed almost seventy-two percent of his passes. He left Ames with twelve thousand one hundred seventy passing yards, eighty-one touchdowns, and thirty wins, the most by any starting quarterback in school history.",
  (None,{"k":"count","kick":"2021 · SENIOR","n":71.7,"dec":1,"suf":"%","sub":"COMPLETION RATE","src":"SPORTS-REFERENCE"}),
  ("left",{"k":"stats","kick":"IOWA STATE CAREER","items":[[12170,"PASS YDS"],[81,"PASS TD"],[30,"WINS"]],"src":"SPORTS-REFERENCE · PFN"}),
  ("the",{"k":"stamp","txt":"MOST WINS IN SCHOOL HISTORY"}))
p(3,"Four years. Thirty wins. More than thirty school records. And NFL teams still weren't sold.",
  (None,{"k":"headline","kick":"SPRING 2022","h":"STILL NOT SOLD","sub":"NFL TEAMS"}))
# 4 DRAFT
p(4,"Chapter four. The twenty twenty-two combine. He ran the forty in four point eight four seconds. His vertical jump was twenty-seven inches.",
  (None,{"k":"chapter","n":4,"name":"THE DRAFT","year":"2022"}),
  ("he",{"k":"stats","kick":"2022 COMBINE","items":[[4.84,"40-YD DASH","2","","s"],[27,"VERTICAL","0","",'"'],[212,"WEIGHT (LB)"]],"src":"PRO-FOOTBALL-REFERENCE"}))
p(4,"On draft weekend, eight quarterbacks went before him. Kenny Pickett in round one. Then Desmond Ridder, Malik Willis, Matt Corral, Bailey Zappe and Sam Howell. Even Chris Oladokun and Skylar Thompson, in the seventh round.",
  (None,{"k":"draft","stage":1}))
p(4,"Then, with the two hundred sixty-second pick, the very last selection of the draft, San Francisco took Brock Purdy.",
  (None,{"k":"draft","stage":2})
)
p(4,"The last pick every year gets a nickname. Mister Irrelevant. He arrived behind Trey Lance and Nate Sudfeld. Nobody expected him to play.",
  (None,{"k":"headline","kick":"TRADITION SINCE 1976","h":"MR. IRRELEVANT","sub":"THE LAST PICK OF THE DRAFT"}),
  ("he",{"k":"depth","kick":"49ERS QBs · 2022","rows":["TREY LANCE","NATE SUDFELD","BROCK PURDY"],"src":"NFL.COM"}))
p(4,"He was the first quarterback to be Mister Irrelevant since Chad Kelly, in twenty seventeen.",
  (None,{"k":"headline","kick":"APRIL 30, 2022 · DRAFT HISTORY","h":"FIRST QB TO GO LAST SINCE 2017","sub":"CHAD KELLY · DENVER","src":"NFL.COM"}))
# 5 ROOKIE
p(4,"Today, Pro-Football-Reference lists his nickname as Mister Relevant.",
  (None,{"k":"headline","kick":"TODAY","h":"MR. <span class=\"ir\">IR</span>RELEVANT","sub":"HIS LISTED NICKNAME","src":"PRO-FOOTBALL-REFERENCE"}))
p(5,"Chapter five. December fourth, twenty twenty-two, against Miami. Jimmy Garoppolo goes down with a broken foot, and the last pick in the draft walks on the field. He throws two touchdowns. San Francisco wins, thirty-three to seventeen.",
  (None,{"k":"chapter","n":5,"name":"ROOKIE","year":"2022"}),
  ("jimmy",{"k":"headline","kick":"DEC 4, 2022","h":"STARTER DOWN","sub":"GAROPPOLO OUT · PURDY IN"}),
  ("he",{"k":"stats","kick":"DEC 4, 2022 vs MIAMI","items":[[210,"PASS YDS"],[2,"PASS TD"]],"src":"ESPN GAME LOG"}),
  ("san",{"k":"score","kick":"DEC 4, 2022","a":["SAN FRANCISCO",33],"b":["MIAMI",17],"note":"FINAL"}))
p(5,"One week later, his first NFL start. The opponent? Tom Brady.",
  (None,{"k":"headline","kick":"DEC 11, 2022","h":"FIRST START vs TOM BRADY","sub":"SAN FRANCISCO vs TAMPA BAY"}))
p(5,"Twenty-two seconds before halftime, from the Tampa Bay thirty-two, Purdy throws deep down the left side for Brandon Aiyuk. Touchdown.",
  (None,{"k":"play","id":1}))
p(5,"Final score, thirty-five to seven. Sixteen of twenty-one, two touchdown passes, and one more on the ground. Mister Irrelevant just beat Tom Brady by four touchdowns.",
  (None,{"k":"score","kick":"DEC 11, 2022","a":["SAN FRANCISCO",35],"b":["TAMPA BAY",7],"note":"FINAL"}),
  ("sixteen",{"k":"stats","kick":"FIRST NFL START","items":[[16,"OF 21"],[2,"PASS TD"],[1,"RUSH TD"]],"src":"PRO-FOOTBALL-REFERENCE"}))
p(5,"He went five and oh as a starter that year. Then he won two playoff games. Against Seattle, he threw for three hundred thirty-two yards and three touchdowns.",
  (None,{"k":"count","kick":"2022 REGULAR SEASON STARTS","n":5,"suf":"–0","src":"PRO-FOOTBALL-REFERENCE"}),
  ("against",{"k":"stats","kick":"WILD CARD vs SEATTLE · W 41–23","items":[[332,"PASS YDS"],[3,"PASS TD"]],"src":"PRO-FOOTBALL-REFERENCE"}))
p(5,"He made the All-Rookie team, and finished third in Offensive Rookie of the Year voting.",
  (None,{"k":"stats","kick":"2022 AWARDS","items":[[3,"OROY VOTE","0","#",""]],"src":"PRO-FOOTBALL-REFERENCE"}),
  ("and",{"k":"stamp","txt":"ALL-ROOKIE TEAM"}))
p(5,"And then it all fell apart. The NFC Championship in Philadelphia. First quarter. Haason Reddick hits him and knocks the ball loose. The diagnosis: a torn U C L in his right elbow, his throwing arm. San Francisco lost, thirty-one to seven.",
  (None,{"k":"headline","kick":"JAN 29, 2023 · PHILADELPHIA","h":"AND THEN IT FELL APART","sub":"NFC CHAMPIONSHIP"}),
  ("the",{"k":"map","pins":["santaclara","phila"],"line":["santaclara","phila"],"label":"PHILADELPHIA","chip":"NFC TITLE GAME","zoom":[600,240,1.4]}),
  ("the",{"k":"injury","h":"TORN UCL","sub":"RIGHT (THROWING) ELBOW"}),
  ("san",{"k":"score","kick":"NFC CHAMPIONSHIP · JAN 29, 2023","a":["PHILADELPHIA",31],"b":["SAN FRANCISCO",7],"note":"FINAL"}))
# 6 2023
p(6,"Chapter six. Twenty twenty-three. After elbow surgery, he starts sixteen games. And he doesn't just play. He leads the entire NFL in passer rating, at one thirteen point oh, and in yards per attempt, at nine point six.",
  (None,{"k":"chapter","n":6,"name":"THE COMEBACK","year":"2023"}),
  ("he",{"k":"stats","kick":"2023 · #1 IN THE NFL","items":[[113.0,"PASSER RATING","1"],[9.6,"YDS / ATTEMPT","1"]],"src":"PRO-FOOTBALL-REFERENCE"}))
p(6,"Four thousand two hundred eighty yards. Thirty-one touchdowns. A Pro Bowl, and fourth in MVP voting.",
  (None,{"k":"stats","kick":"2023 SEASON","items":[[4280,"PASS YDS"],[31,"PASS TD"],[4,"MVP VOTE","0","#",""]],"src":"PRO-FOOTBALL-REFERENCE"}),
  ("a",{"k":"stamp","txt":"PRO BOWL"}))
p(6,"He also led the league in touchdown rate. Seven percent of his passes went for scores.",
  (None,{"k":"count","kick":"2023 TD RATE · #1 IN THE NFL","n":7.0,"dec":1,"suf":"%","src":"PRO-FOOTBALL-REFERENCE"}))
p(6,"In the playoffs, they got past Green Bay, twenty-four to twenty-one.",
  (None,{"k":"score","kick":"DIVISIONAL · JAN 20, 2024","a":["SAN FRANCISCO",24],"b":["GREEN BAY",21],"note":"FINAL"}))
p(6,"In the NFC Championship, Detroit led twenty-four to seven at halftime. San Francisco scored the next twenty-seven points.",
  (None,{"k":"score","kick":"NFC CHAMPIONSHIP · HALFTIME","a":["DETROIT",24],"b":["SAN FRANCISCO",7],"note":"HALF"}),
  ("san",{"k":"count","kick":"SECOND HALF RUN","n":27,"sub":"STRAIGHT POINTS","src":"PRO-FOOTBALL-REFERENCE"}))
p(6,"The play everyone remembers. Third quarter, down fourteen. Purdy throws deep down the middle for Aiyuk. The ball bounces off a defender's helmet, and Aiyuk dives and catches it. Fifty-one yards.",
  (None,{"k":"play","id":2}))
p(6,"Three plays later, Purdy finds Aiyuk again for the touchdown. Final, thirty-four to thirty-one. Mister Irrelevant is going to the Super Bowl.",
  (None,{"k":"score","kick":"NFC CHAMPIONSHIP · JAN 28, 2024","a":["SAN FRANCISCO",34],"b":["DETROIT",31],"note":"FINAL"}),
  ("mister",{"k":"stamp","txt":"SUPER BOWL BOUND"}))
p(6,"Against Kansas City, he threw for two hundred fifty-five yards, one touchdown, and no interceptions. It went to overtime. Patrick Mahomes found Mecole Hardman for the winning touchdown, with three seconds left. Twenty-five to twenty-two.",
  (None,{"k":"stats","kick":"SUPER BOWL LVIII","items":[[255,"PASS YDS"],[1,"PASS TD"],[0,"INT"]],"src":"PRO-FOOTBALL-REFERENCE"}),
  ("it",{"k":"headline","kick":"FEB 11, 2024","h":"OVERTIME","sub":"SUPER BOWL LVIII"}),
  ("patrick",{"k":"score","kick":"SUPER BOWL LVIII · OT","a":["KANSAS CITY",25],"b":["SAN FRANCISCO",22],"note":"FINAL / OT"}))
# MIDPOINT
p(5,"So let's check the scoreboard at halftime of his story. The case for elite: the last pick in the draft went five and oh as a starter, beat Tom Brady by four touchdowns, and won two playoff games as a rookie.",
  (None,{"k":"question","q":"HALFTIME SCOREBOARD","chip":"ELITE OR SYSTEM?"}),
  ("case",{"k":"vs","l":"ELITE","r":"SYSTEM","li":["5–0 AS A ROOKIE STARTER","BEAT BRADY BY 28","2 PLAYOFF WINS"],"ri":[]}))
p(5,"The case for system: he threw to weapons like Christian McCaffrey and Brandon Aiyuk, in an offense built by Kyle Shanahan. Shanahan's answer to that? Quote. That's pretty ridiculous. You've just got to watch the tape.",
  (None,{"k":"vs","l":"ELITE","r":"SYSTEM","li":["5–0 AS A ROOKIE STARTER","BEAT BRADY BY 28","2 PLAYOFF WINS"],"ri":["McCAFFREY + AIYUK","SHANAHAN'S OFFENSE"],"keepL":1}),
  ("quote.",{"k":"quote","q":"That's pretty ridiculous, you've just got to watch the tape.","who":"KYLE SHANAHAN · NBC SPORTS BAY AREA, 2023"}))
# 7 2024-25
p(8,"Chapter seven. And then twenty twenty-four happened. Six wins and nine losses in his starts. A ninety-six point one passer rating. No playoffs.",
  (None,{"k":"chapter","n":7,"name":"THE DOUBT","year":"2024–2025"}),
  ("six",{"k":"stats","kick":"2024 SEASON","items":[[6,"WINS"],[9,"LOSSES"],[96.1,"PASSER RATING","1"]],"src":"PRO-FOOTBALL-REFERENCE"}),
  ("no",{"k":"stamp","txt":"NO PLAYOFFS"}))
p(8,"Three thousand eight hundred sixty-four yards. Twenty touchdowns, and twelve interceptions.",
  (None,{"k":"bars","kick":"TD PASSES · 2023 vs 2024","items":[["2023",31,0],["2024",20,1]],"dec":0,"tag":"12 INT IN 2024","src":"PRO-FOOTBALL-REFERENCE"}))
p(8,"San Francisco paid him anyway. In May twenty twenty-five, he signed a five-year extension worth two hundred sixty-five million dollars.",
  (None,{"k":"count","kick":"MAY 2025 · 5-YEAR EXTENSION","n":265,"pre":"$","suf":"M","src":"NBC SPORTS / PFT"}))
p(8,"Then came turf toe. He missed eight games, and backup Mac Jones went five and three. If the backup wins as well, the system crowd says, maybe it really is the system.",
  (None,{"k":"injury","h":"TURF TOE","sub":"2025 · 8 GAMES MISSED"}),
  ("backup",{"k":"count","kick":"MAC JONES AS STARTER · 2025","n":5,"suf":"–3","src":"ESPN VIA ABC7"}),
  ("if",{"k":"vs","l":"ELITE","r":"SYSTEM","li":["5–0 AS A ROOKIE STARTER","#1 PASSER RATING 2023","BACK FROM A TORN UCL","17-PT PLAYOFF COMEBACK"],"ri":["McCAFFREY + AIYUK","SHANAHAN'S OFFENSE","2024: 6–9","BACKUP WENT 5–3"]}))
p(8,"When he did play in twenty twenty-five, he went seven and two in nine starts, with twenty touchdown passes.",
  (None,{"k":"stats","kick":"2025 · PURDY'S STARTS","items":[[7,"WINS"],[2,"LOSSES"],[20,"PASS TD"]],"src":"PRO-FOOTBALL-REFERENCE"}),
  ("with",{"k":"stamp","txt":"PURDY 7–2 · JONES 5–3"}))
p(8,"But in the playoffs, Purdy went back to Philadelphia, the stadium where his elbow was torn three years earlier, and won twenty-three to nineteen. A week later, Seattle crushed them, forty-one to six. His career playoff record: five wins, three losses.",
  (None,{"k":"map","pins":["santaclara","phila"],"line":["santaclara","phila"],"label":"PHILADELPHIA","chip":"WILD CARD · JAN 11, 2026","zoom":[600,240,1.4]}),
  ("and",{"k":"score","kick":"WILD CARD · JAN 11, 2026","a":["SAN FRANCISCO",23],"b":["PHILADELPHIA",19],"note":"FINAL"}),
  ("a",{"k":"score","kick":"DIVISIONAL · JAN 17, 2026","a":["SEATTLE",41],"b":["SAN FRANCISCO",6],"note":"FINAL"}),
  ("his",{"k":"stamp","txt":"CAREER PLAYOFFS: 5–3"}))
# 8 2026
p(9,"Chapter eight. Twenty twenty-six. Eleven wins and one loss in his starts.",
  (None,{"k":"chapter","n":8,"name":"MVP RACE","year":"2026"}),
  ("eleven",{"k":"count","kick":"2026 · PURDY'S STARTS","n":11,"suf":"–1","src":"PRO-FOOTBALL-REFERENCE"}))
p(9,"The only loss came in Atlanta, in October.",
  (None,{"k":"headline","kick":"OCT 25, 2026","h":"ONLY LOSS: AT ATLANTA","sub":"20–29"}))
p(9,"November fifteenth, in Dallas. A shootout. Up six with three and a half minutes left, Purdy hits Christian McCaffrey on a short pass to the right, and McCaffrey goes sixty-six yards to the end zone.",
  (None,{"k":"map","pins":["santaclara","dallas"],"line":["santaclara","dallas"],"label":"DALLAS","chip":"NOV 15, 2026","zoom":[300,360,1.5]}),
  ("up",{"k":"play","id":3}))
p(9,"San Francisco wins, forty-six to forty. Purdy's line that day: twenty-two of twenty-eight, three hundred eighty-nine yards, three touchdowns, zero interceptions.",
  (None,{"k":"score","kick":"NOV 15, 2026","a":["SAN FRANCISCO",46],"b":["DALLAS",40],"note":"FINAL"}),
  ("purdy's",{"k":"stats","kick":"AT DALLAS · NOV 15, 2026","items":[[389,"PASS YDS"],[3,"PASS TD"],[0,"INT"]],"src":"PRO-FOOTBALL-REFERENCE"}))
p(9,"One week later, against Minnesota, he sprained his ankle, and missed the next game.",
  (None,{"k":"injury","h":"ANKLE SPRAIN","sub":"NOV 22, 2026 · MISSED 1 GAME"}))
p(9,"He came back in December, and threw four touchdowns against the Giants.",
  (None,{"k":"count","kick":"DEC 6, 2026 · AT NY GIANTS","n":4,"sub":"TD PASSES · 308 PASS YDS","src":"PRO-FOOTBALL-REFERENCE"}))
p(9,"The Forty-Niners are twelve and one, and they were the first team in the league to clinch a playoff spot.",
  (None,{"k":"headline","kick":"DEC 13, 2026","h":"FIRST TO CLINCH","sub":"49ERS 12–1 · NFC WEST CHAMPIONS"}))
p(9,"On the season, he has twenty-nine touchdown passes and five interceptions. He leads the league in passer rating, yards per attempt, and completion percentage.",
  (None,{"k":"count","kick":"2026 THROUGH DEC 13","n":29,"sub":"TD PASSES · 5 INT · 71.3 COMP %","src":"PRO-FOOTBALL-REFERENCE"}),
  ("leads",{"k":"ranks","kick":"2026 · NFL RANK","items":["PASSER RATING","YDS / ATTEMPT","COMPLETION %"],"src":"SF STANDARD, DEC 13, 2026"}))
p(9,"This season, his passer rating is one twenty point three. The single-season record is Aaron Rodgers' one twenty-two point five, from twenty eleven. With four games left.",
  (None,{"k":"bars","kick":"SINGLE-SEASON PASSER RATING","items":[["RODGERS 2011",122.5,0],["PURDY 2026",120.3,1]],"tag":"4 GAMES LEFT","src":"SF STANDARD, DEC 13, 2026"}))
p(9,"And DraftKings still has him at minus four fifty to win MVP. Joe Burrow is the only other player under ten to one.",
  (None,{"k":"count","kick":"MVP ODDS · DEC 14, 2026","n":450,"pre":"−","sub":"ONLY OTHER UNDER 10/1: JOE BURROW","src":"SPORTS ILLUSTRATED / DRAFTKINGS"}))
# VERDICT
p(10,"So, back to the question. Was Brock Purdy ever elite, or just the system? Here's our take.",
  (None,{"k":"question","q":"ELITE OR SYSTEM?","chip":"OUR TAKE"}))
p(10,"The system is real. Shanahan's offense helps quarterbacks, and Mac Jones winning in it shows that. Same coach, same playbook, though. Mac Jones posted a ninety-seven point four rating last season. Jimmy Garoppolo's best season in San Francisco was a one-oh-three.",
  (None,{"k":"vs","l":"ELITE","r":"SYSTEM","li":["5–0 AS A ROOKIE STARTER","#1 PASSER RATING 2023","BACK FROM A TORN UCL","17-PT PLAYOFF COMEBACK"],"ri":["McCAFFREY + AIYUK","SHANAHAN'S OFFENSE","2024: 6–9","BACKUP WENT 5–3"]}),
  ("same",{"k":"bars","kick":"SAME COACH, SAME PLAYBOOK · PASSER RATING","items":[["MAC JONES · 2025",97.4,0],["GAROPPOLO · 2022",103.0,0],["PURDY · CAREER",107.3,1]],"at":[2.0,6.4,7.6],"tag":"ALL IN SHANAHAN'S OFFENSE","src":"ESPN · PRO-FOOTBALL-REFERENCE"}))
p(10,"But here's what flips it. No quarterback with at least fifteen hundred attempts has a higher career passer rating. He's at one oh seven point three. His yards per attempt rank second all-time. And he's forty-one and sixteen as a starter.",
  (None,{"k":"bars","kick":"CAREER PASSER RATING · MIN. 1,500 ATT","items":[["PURDY",107.3,1]],"tag":"#1 ALL-TIME","src":"PRO-FOOTBALL-REFERENCE, DEC 15, 2026"}),
  ("his",{"k":"stats","kick":"CAREER · THROUGH DEC 13, 2026","items":[[8.7,"Y/A · #2 EVER","1"],[41,"WINS"],[16,"LOSSES"]],"src":"PRO-FOOTBALL-REFERENCE"}))
p(10,"A system doesn't make you number one all-time. Our verdict: elite. Pick two sixty-two was never irrelevant.",
  (None,{"k":"vs","l":"ELITE","r":"SYSTEM","li":["#1 CAREER RATING (1,500+ ATT)","#2 CAREER YDS / ATT","41–16 AS A STARTER"],"ri":["McCAFFREY + AIYUK","SHANAHAN'S OFFENSE","2024: 6–9","BACKUP WENT 5–3"],"win":"l","keep":1}),
  ("our",{"k":"stamp","txt":"OUR VERDICT: ELITE"}))
p(10,"Next up, the Chargers on Thursday night. So you tell us. Is Brock Purdy elite, or just Shanahan's system? Drop elite or system in the comments. And send this to the friend who still calls him Mister Irrelevant.",
  (None,{"k":"headline","kick":"NEXT · THURSDAY NIGHT","h":"AT LOS ANGELES CHARGERS","sub":"DEC 17, 2026"}),
  ("is",{"k":"debate","a":"ELITE","b":"SYSTEM"}),
  ("drop",{"k":"stamp","txt":"COMMENT: ELITE OR SYSTEM"}),
  ("mister",{"k":"stamp","txt":"MR. RELEVANT"}))
p(10,"Follow for more.",(None,{"k":"end"}))
def first(sub):
    return next(i for i,x in enumerate(P) if x["t"].startswith(sub))
# midpoint scoreboard right after the rookie season (before "And then it all fell apart")
mid=[P.pop(first("So let's check")) ]; mid.append(P.pop(first("The case for system")))
k=first("And then it all fell apart"); P[k:k]=mid
# verdict opens before the record chase so the answer gets the last 60-90 s
rate=P.pop(first("This season, his passer rating is")); odds=P.pop(first("And DraftKings still"))
rate["ch"]=10; odds["ch"]=10
k=first("A system doesn't"); P[k:k]=[rate,odds]
# chapter 8 in order: Dallas (Nov 15) before the Atlanta/ankle/Giants clip
pass
S={"brand":"BENCHWARMER","date":"2026-12-16","slot":"long","pillar":"PLAYERS",
 "title":"Pick 262 to MVP Favorite: Is Brock Purdy Elite or Just the System? | From Birth to the NFL",
 "hook":"Pick two hundred sixty-two. The very last name called in the 2022 NFL draft. Four years later, Brock Purdy is the betting favorite to win MVP.",
 "paras":P,"lines":[x["t"] for x in P],"narration":" ".join(x["t"] for x in P)}
json.dump(S,open('/home/runner/bwlong/script_draft.json','w'),indent=1)
print(len(P),'clips',len(S['narration'].split()),'words')
