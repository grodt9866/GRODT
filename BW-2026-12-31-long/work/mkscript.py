import json
P=[]
def p(ch,t,*b): P.append({"ch":ch,"t":t,"b":[list(x) for x in b]})
# 0 COLD OPEN: the peak, moving from frame 0; cut right before the result word (raw clip trimmed after "Jefferson")
p(0,"Fourth and eighteen. Down four in Buffalo. Cousins goes deep, a defender has both hands on it, and Jefferson",
  (None,{"k":"play","id":1}))
# plain beginning, no mention of the cut
p(0,"Four years later, Justin Jefferson owns an NFL record. Nine thousand five hundred twenty-two yards in his first seven seasons. But analysts say he's lost a step.",
  (None,{"k":"play","id":8,"tease":1}),
  ("justin",{"k":"chip","txt":"JUSTIN JEFFERSON · FROM BIRTH TO THE NFL","big":1}),
  ("nine",{"k":"count","kick":"NFL RECORD · FIRST 7 SEASONS","n":9522,"sub":"RECEIVING YARDS · PASSED TORRY HOLT","src":"NEWSWEEK · STATMUSE"}),
  ("but",{"k":"bars","kick":"YARDS PER GAME","items":[["2020–2024",96.5,1],["2025–2026",67.4]],"dec":1,"tag":"\"LOST A STEP\"?","src":"CBS SPORTS · WIKIPEDIA"}))
p(0,"This is his whole story. The Peach Bowl. The catch in Buffalo. The slump, and the comeback. Is he still top three?",
  (None,{"k":"play","id":3,"tease":1}),
  ("bowl",{"k":"chip","txt":"2019 · THE PEACH BOWL","big":1}),
  ("catch",{"k":"play","id":5,"tease":1}),
  ("buffalo",{"k":"chip","txt":"2022 · THE CATCH","big":1}),
  ("slump",{"k":"count","kick":"2025 · THE SLUMP","n":2,"sub":"TOUCHDOWN CATCHES · CAREER LOW","src":"WIKIPEDIA"}),
  ("and",{"k":"play","id":7,"tease":1}),
  ("comeback",{"k":"chip","txt":"2026 · THE COMEBACK","big":1}),
  ("top",{"k":"vs","l":"STILL TOP 3","r":"PAST HIS PEAK","li":[],"ri":[]}))
# 1 ST. ROSE
p(1,"Chapter one. Justin Jefferson was born on June sixteenth, nineteen ninety-nine, in St. Rose, Louisiana, just up the Mississippi River from New Orleans.",
  (None,{"k":"chapter","n":1,"name":"ST. ROSE","year":"1999"}),
  ("justin",{"k":"map","pins":["strose","neworleans"],"label":"ST. ROSE, LOUISIANA","chip":"BORN JUNE 16, 1999","zoom":[600,490,3.4],"src":"WIKIPEDIA"}))
p(1,"His dad, John, played college basketball. And Justin was the baby of three brothers. Jordan became LSU's quarterback and started thirty-two games. Rickey played defensive back there.",
  (None,{"k":"headline","kick":"DAD · JOHN JEFFERSON","h":"COLLEGE HOOPS","sub":"NEBRASKA WESTERN · NORTHEAST LOUISIANA","src":"YAHOO · LSU"}),
  ("justin",{"k":"depth","kick":"THE JEFFERSON BROTHERS","labels":["OLDEST","MIDDLE","BABY"],"rows":["JORDAN · LSU QB","RICKEY · LSU DB","JUSTIN"],"src":"VIKINGS.COM"}))
p(1,"So he was always the little brother, chasing the big ones. Jordan had been the quarterback of what the local paper called maybe the greatest team in Destrehan High history. And Justin was the third Jefferson brother to come through.",
  (None,{"k":"map","pins":["strose"],"label":"DESTREHAN, LOUISIANA","chip":"NEXT DOOR TO ST. ROSE","zoom":[600,490,3.6],"src":"WIKIPEDIA"}),
  ("jordan",{"k":"headline","kick":"DESTREHAN · 2007 · QB JORDAN JEFFERSON","h":"\"ARGUABLY THE<br>GREATEST TEAM\"","sub":"IN SCHOOL HISTORY","src":"ST. CHARLES HERALD GUIDE"}),
  ("justin",{"k":"headline","kick":"DESTREHAN HIGH SCHOOL","h":"BROTHER NO. 3","sub":"AFTER JORDAN AND RICKEY","src":"ST. CHARLES HERALD GUIDE"}))
p(1,"He showed up as a freshman at five foot seven, about a hundred fifty-five pounds. He even started out as a quarterback.",
  (None,{"k":"count","kick":"DESTREHAN · FRESHMAN YEAR","n":155,"suf":" LBS","sub":"5 FOOT 7 · A QUARTERBACK","src":"ST. CHARLES HERALD GUIDE"}))
p(1,"By his senior year, he was six three and a receiver, with nine hundred fifty-six yards and nine touchdowns. But the recruiting sites barely noticed. Two hundred forty-seven Sports had him as the three hundred eighth best receiver in the country. Rivals gave him two stars.",
  (None,{"k":"headline","kick":"DESTREHAN · SENIOR YEAR","h":"6 FOOT 3","sub":"NOW A RECEIVER","src":"ST. CHARLES HERALD GUIDE"}),
  ("with",{"k":"stats","kick":"DESTREHAN · SENIOR YEAR","items":[[44,"CATCHES"],[956,"YARDS"],[9,"TD"]],"src":"LSUSPORTS.NET"}),
  ("two",{"k":"count","kick":"247SPORTS · WIDE RECEIVERS","n":308,"pre":"NO. ","sub":"IN THE NATION","src":"WIKIPEDIA"}),
  ("rivals",{"k":"stars","n":2,"sub":"RIVALS · TWO STARS"}))
p(1,"LSU offered him anyway. Then he missed signing day, because he still had academic work to finish. Coach Ed Orgeron held the scholarship for him.",
  (None,{"k":"map","pins":["strose","batonrouge"],"line":["strose","batonrouge"],"label":"BATON ROUGE","chip":"LSU","zoom":[595,490,3.4],"src":"WIKIPEDIA"}),
  ("coach",{"k":"headline","kick":"LSU · ED ORGERON","h":"HELD THE<br>SCHOLARSHIP","sub":"ACADEMICS FIRST · THEN LSU","src":"ST. CHARLES HERALD GUIDE"}))
# 2 LSU
p(2,"Chapter two. LSU. In twenty eighteen, he became a starter, and his quarterback was a transfer from Ohio State named Joe Burrow.",
  (None,{"k":"chapter","n":2,"name":"LSU","year":"2017–2019"}),
  ("his",{"k":"depth","kick":"LSU · 2018","labels":["QB","WR"],"rows":["JOE BURROW · OHIO STATE TRANSFER","JUSTIN JEFFERSON"],"src":"WIKIPEDIA"}))
p(2,"Against Ole Miss, Burrow hit him deep for sixty-five yards. Touchdown. His first in college.",
  (None,{"k":"play","id":2}))
p(2,"He had a hundred eight yards against Georgia, a hundred seventeen against Arkansas, and finished with fifty-four catches for eight hundred seventy-five yards. Good. Not great. Then came twenty nineteen.",
  (None,{"k":"bars","kick":"LSU · 2018 · 100-YARD GAMES","items":[["VS GEORGIA",108],["VS ARKANSAS",117,1]],"dec":0,"src":"WIKIPEDIA"}),
  ("finished",{"k":"stats","kick":"LSU · 2018","items":[[54,"CATCHES"],[875,"YARDS"],[6,"TD"]],"src":"WIKIPEDIA"}))
p(2,"LSU moved him into the slot, the inside receiver spot, and the offense went crazy. Against Texas, he had a hundred sixty-three yards and three touchdowns. And that day, on national TV, he did a little dance from back home in New Orleans. The Griddy. A kid named Allen Davis made it up in twenty seventeen, in a weight room at Landry-Walker High. Jefferson made it famous.",
  (None,{"k":"headline","kick":"LSU · 2019","h":"THE SLOT","sub":"THE INSIDE RECEIVER SPOT","src":"WIKIPEDIA"}),
  ("against",{"k":"stats","kick":"2019 · AT TEXAS","items":[[9,"CATCHES"],[163,"YARDS"],[3,"TD"]],"src":"WIKIPEDIA"}),
  ("griddy",{"k":"headline","kick":"MADE IN NEW ORLEANS · 2017","h":"THE GRIDDY","sub":"ON NATIONAL TV, VS TEXAS","src":"COMPLEX"}))
p(2,"Then the playoff semifinal, the Peach Bowl, against Oklahoma. Burrow finds him again. And again.",
  (None,{"k":"play","id":3}))
p(2,"Fourteen catches, two hundred twenty-seven yards, four touchdowns. All four in the first half. That's a College Football Playoff record.",
  (None,{"k":"stats","kick":"PEACH BOWL · VS OKLAHOMA","items":[[14,"CATCHES"],[227,"YARDS"],[4,"TD · 1ST HALF"]],"src":"WIKIPEDIA"}),
  ("that's",{"k":"stamp","txt":"CFP GAME RECORD"}))
p(2,"Burrow won the Heisman. Then LSU beat Clemson for the national title, forty-two to twenty-five. Jefferson had nine catches for a hundred six yards.",
  (None,{"k":"score","kick":"NATIONAL CHAMPIONSHIP · JAN 13, 2020","a":["LSU",42],"b":["CLEMSON",25],"note":"JEFFERSON: 9 CATCHES · 106 YDS","src":"WIKIPEDIA"}))
p(2,"His final season: a hundred eleven catches, tied for the most in the country. Fifteen hundred forty yards. Eighteen touchdowns.",
  (None,{"k":"stats","kick":"LSU · 2019","items":[[111,"CATCHES"],[1540,"YARDS"],[18,"TD"]],"src":"WIKIPEDIA"}),
  ("tied",{"k":"stamp","txt":"T-1ST IN THE NATION"}))
# 3 DRAFT
p(3,"Chapter three. The draft. April twenty twenty, done from living rooms because of the pandemic. Pick one: his own quarterback, Joe Burrow.",
  (None,{"k":"chapter","n":3,"name":"THE DRAFT","year":"2020"}),
  ("pick",{"k":"draft","stage":1}))
p(3,"Then the receivers started going. Henry Ruggs at twelve. Jerry Jeudy at fifteen. CeeDee Lamb at seventeen. Jalen Reagor at twenty-one.",
  (None,{"k":"draft","stage":2}))
p(3,"And at twenty-two, Minnesota takes Justin Jefferson, with a pick it got for trading away its best receiver, Stefon Diggs. To Buffalo.",
  (None,{"k":"draft","stage":3}),
  ("stefon",{"k":"headline","kick":"WHERE PICK 22 CAME FROM","h":"THE DIGGS TRADE","sub":"MINNESOTA → BUFFALO","src":"WIKIPEDIA"}))
p(3,"At the combine, he ran the forty in four point four three seconds. Even he said it surprised him. So he wasn't just a rookie. He was the guy replacing Stefon Diggs.",
  (None,{"k":"count","kick":"2020 NFL COMBINE · 40-YARD DASH","n":4.43,"dec":2,"suf":" SEC","sub":"FASTER THAN EXPECTED","src":"PRO FOOTBALL TALK"}),
  ("so",{"k":"headline","kick":"MINNESOTA · 2020","h":"REPLACE DIGGS","sub":"NO PRESSURE","src":"WIKIPEDIA"}))
# 4 ROOKIE
p(4,"Chapter four. Rookie year. His first start came in week three, against Tennessee. Seven catches, a hundred seventy-five yards, and his first NFL touchdown, from seventy-one yards out.",
  (None,{"k":"chapter","n":4,"name":"ROOKIE","year":"2020"}),
  ("in",{"k":"play","id":4}))
p(4,"Dalvin Cook ran for a hundred eighty-one that day. They were the first teammates ever with a hundred seventy-five yards rushing and receiving in the same game. And they still lost, thirty-one to thirty.",
  (None,{"k":"count","kick":"WEEK 3 · 2020 · DALVIN COOK","n":181,"sub":"RUSHING YARDS","src":"VIKINGS.COM"}),
  ("they",{"k":"headline","kick":"FIRST TEAMMATES EVER","h":"175+ RUSHING<br>175+ RECEIVING","sub":"COOK + JEFFERSON · SAME GAME","src":"VIKINGS.COM"}),
  ("and",{"k":"score","kick":"WEEK 3 · 2020 · VS TENNESSEE","a":["TITANS",31],"b":["VIKINGS",30],"note":"JEFFERSON: 7 CATCHES · 175 YDS","src":"WIKIPEDIA"}))
p(4,"By week thirteen, against Jacksonville, he passed a thousand yards. In the last game, at Detroit, a thirty-eight yard catch passed Randy Moss's Vikings rookie record. Then a fourteen yarder from Cousins passed Anquan Boldin. Eighty-eight catches, fourteen hundred yards. At the time, the most by a rookie in the Super Bowl era.",
  (None,{"k":"count","kick":"WEEK 13 · VS JACKSONVILLE","n":1000,"sub":"YARDS · AS A ROOKIE","src":"WIKIPEDIA"}),
  ("in",{"k":"headline","kick":"WEEK 17 · 2020 · AT DETROIT","h":"PAST MOSS.<br>PAST BOLDIN.","sub":"VIKINGS 37, LIONS 35","src":"VIKINGS.COM"}),
  ("eighty-eight",{"k":"stats","kick":"2020 · ROOKIE SEASON","items":[[88,"CATCHES"],[1400,"YARDS"],[7,"TD"]],"src":"WIKIPEDIA · VIKINGS.COM"}),
  ("at",{"k":"stamp","txt":"ROOKIE RECORD · AT THE TIME"}))
p(4,"Then in year two, sixteen hundred sixteen yards, just sixteen short of Randy Moss's team record. That's more receiving yards in a player's first two seasons than anyone before him. His hundred ninety-six catches tied Michael Thomas for the most in a player's first two seasons. Two years, two Pro Bowls.",
  (None,{"k":"bars","kick":"JEFFERSON · RECEIVING YARDS","items":[["2020",1400],["2021",1616,1]],"dec":0,"src":"WIKIPEDIA"}),
  ("that's",{"k":"stamp","txt":"MOST EVER · FIRST 2 SEASONS"}),
  ("his",{"k":"count","kick":"CATCHES · FIRST 2 SEASONS","n":196,"sub":"TIED MICHAEL THOMAS","src":"VIKINGS.COM"}),
  ("two",{"k":"headline","kick":"2020 + 2021","h":"2 YEARS<br>2 PRO BOWLS","sub":"","src":"VIKINGS.COM"}))
# 5 THE PEAK
p(5,"Chapter five. The peak. Twenty twenty-two. Week ten, in Buffalo. The Vikings were seven and one. And they were down four, with two minutes left.",
  (None,{"k":"chapter","n":5,"name":"THE PEAK","year":"2022"}),
  ("week",{"k":"score","kick":"WEEK 10 · 2022 · AT BUFFALO · Q4","a":["BILLS",27],"b":["VIKINGS",23],"note":"2:00 LEFT · 4TH & 18","src":"TSN · SI"}))
p(5,"Coach Kevin O'Connell told Cousins, I want to give Justin a chance here. Fourth and eighteen. Cousins throws deep to the right. Bills defensive back Cam Lewis has both hands on it. And Jefferson rips it away with one hand, falling backward, and keeps it off the grass. Thirty-two yards.",
  (None,{"k":"play","id":5}))
p(5,"O'Connell hurried the next snap, to cut the chance of a replay review. Jefferson said later, he only had one hand on it the whole time.",
  (None,{"k":"headline","kick":"VIKINGS COACH KEVIN O'CONNELL","h":"HURRIED THE SNAP","sub":"LESS CHANCE OF A REVIEW","src":"TSN"}),
  ("jefferson",{"k":"quote","q":"I only had one hand on the whole entire time.","who":"JUSTIN JEFFERSON","src":"TSN"}))
p(5,"The drive still stalled at the one yard line. Then Josh Allen fumbled in his own end zone, and the Vikings fell on it for a touchdown. Minnesota won in overtime, thirty-three to thirty. Jefferson had ten catches for a hundred ninety-three yards. The league named it the moment of the year.",
  (None,{"k":"headline","kick":"WEEK 10 · 2022 · BILLS' END ZONE","h":"FUMBLE. TOUCHDOWN.","sub":"VIKINGS RECOVER","src":"TSN · SI"}),
  ("minnesota",{"k":"score","kick":"WEEK 10 · 2022 · FINAL, OT","a":["VIKINGS",33],"b":["BILLS",30],"note":"JEFFERSON: 10 CATCHES · 193 YDS","src":"BLEACHER REPORT"}),
  ("league",{"k":"stamp","txt":"NEXT GEN STATS MOMENT OF THE YEAR"}))
p(5,"A month later at Detroit, he caught eleven balls for two hundred twenty-three yards. A Vikings record for one game, past Sammy White's old mark of two hundred ten.",
  (None,{"k":"count","kick":"WEEK 14 · 2022 · AT DETROIT","n":223,"sub":"YARDS · A VIKINGS RECORD","src":"WIKIPEDIA"}))
p(5,"He finished twenty twenty-two with a hundred twenty-eight catches and eighteen hundred nine yards. Both led the NFL. He was first-team All-Pro, and Offensive Player of the Year. And the next summer, the players voted him number two on the NFL Top 100.",
  (None,{"k":"stats","kick":"2022 · LED THE NFL","items":[[128,"CATCHES"],[1809,"YARDS"],[8,"TD"]],"src":"WIKIPEDIA"}),
  ("he",{"k":"headline","kick":"2022","h":"OFFENSIVE PLAYER<br>OF THE YEAR","sub":"FIRST-TEAM ALL-PRO","src":"WIKIPEDIA"}),
  ("next",{"k":"count","kick":"NFL TOP 100 · 2023 · VOTED BY PLAYERS","n":2,"pre":"NO. ","sub":"","src":"VIKINGS.COM"}))
p(5,"Three seasons in, he had more receiving yards than anyone ever had through three seasons.",
  (None,{"k":"bars","kick":"JEFFERSON · RECEIVING YARDS","items":[["2020",1400],["2021",1616],["2022",1809,1]],"dec":0,"src":"WIKIPEDIA"}))
p(5,"The Vikings went thirteen and four and won the division. Then the Giants came to Minneapolis in the wild card round and won, thirty-one to twenty-four. Jefferson had seven catches for forty-seven yards.",
  (None,{"k":"score","kick":"2022 VIKINGS · NFC NORTH CHAMPS","a":["WINS",13],"b":["LOSSES",4],"note":"BEST RECORD IN THE DIVISION","src":"CBS NEWS"}),
  ("then",{"k":"score","kick":"WILD CARD · JAN 15, 2023","a":["GIANTS",31],"b":["VIKINGS",24],"note":"JEFFERSON: 7 CATCHES · 47 YDS","src":"PFF"}))
# 6 THE MONEY
p(6,"Chapter six. The money. In twenty twenty-three, a hamstring injury in week five put him on injured reserve. He missed seven games, and still had over a thousand yards in ten.",
  (None,{"k":"chapter","n":6,"name":"THE MONEY","year":"2023–2024"}),
  ("he",{"k":"stats","kick":"2023 · ONLY 10 GAMES","items":[[10,"GAMES"],[1074,"YARDS"],[7,"GAMES MISSED"]],"src":"WIKIPEDIA"}))
p(6,"Cousins left for Atlanta that spring. Then in June twenty twenty-four, Minnesota paid Jefferson. Four years, a hundred forty million dollars, a hundred ten million guaranteed. At the time, the highest-paid non-quarterback in the league. His rookie deal had been about thirteen million, total.",
  (None,{"k":"headline","kick":"MARCH 2024","h":"COUSINS LEAVES","sub":"FOR ATLANTA","src":"VIKINGS.COM"}),
  ("then",{"k":"count","kick":"JUNE 2024 · 4 YEARS","n":140,"pre":"$","suf":"M","sub":"$110M GUARANTEED","src":"WIKIPEDIA"}),
  ("at",{"k":"stamp","txt":"HIGHEST-PAID NON-QB · AT THE TIME"}),
  ("his",{"k":"count","kick":"HIS ROOKIE DEAL · 4 YEARS","n":13,"pre":"~$","suf":"M","sub":"TOTAL","src":"WIKIPEDIA"}))
p(6,"He earned it right away. Week two, against San Francisco. From his own three yard line, all the way. A ninety-seven yard touchdown.",
  (None,{"k":"play","id":6}))
p(6,"That year he caught a hundred three passes for fifteen hundred thirty-three yards and ten touchdowns. First-team All-Pro, again. The Vikings went fourteen and three. And then lost the wild card game at the Rams, twenty-seven to nine. Jefferson: five catches, fifty-eight yards.",
  (None,{"k":"stats","kick":"2024","items":[[103,"CATCHES"],[1533,"YARDS"],[10,"TD"]],"src":"WIKIPEDIA"}),
  ("first-team",{"k":"stamp","txt":"FIRST-TEAM ALL-PRO · AGAIN"}),
  ("vikings",{"k":"score","kick":"2024 MINNESOTA VIKINGS","a":["WINS",14],"b":["LOSSES",3],"note":"THEN THE PLAYOFFS","src":"SI"}),
  ("lost",{"k":"score","kick":"WILD CARD · JAN 13, 2025","a":["RAMS",27],"b":["VIKINGS",9],"note":"JEFFERSON: 5 CATCHES · 58 YDS","src":"SI · CBS SPORTS"}))
# 7 THE SLUMP
p(7,"Chapter seven. The slump. Twenty twenty-five. He still got past a thousand yards, ten forty-eight. But he scored just two touchdowns, the fewest of his career.",
  (None,{"k":"chapter","n":7,"name":"THE SLUMP","year":"2025–2026"}),
  ("but",{"k":"count","kick":"2025 · CAREER LOW","n":2,"sub":"TOUCHDOWN CATCHES","src":"WIKIPEDIA"}))
p(7,"From twenty twenty to twenty twenty-four, he averaged ninety-six and a half yards a game. Since then, about sixty-seven.",
  (None,{"k":"bars","kick":"YARDS PER GAME","items":[["2020–2024",96.5,1],["2025–2026",67.4]],"dec":1,"src":"CBS SPORTS · WIKIPEDIA"}))
p(7,"Minnesota kept changing quarterbacks. This year, Kyler Murray. Carson Wentz. He sprained an ankle. And Pro Football Talk analyst Chris Simms said it out loud. He'd lost half a step.",
  (None,{"k":"depth","kick":"MINNESOTA QUARTERBACKS · 2026","labels":["QB","QB"],"rows":["KYLER MURRAY","CARSON WENTZ"],"src":"VIKINGS.COM"}),
  ("and",{"k":"headline","kick":"CHRIS SIMMS · PRO FOOTBALL TALK","h":"HALF A STEP","sub":"THE QUESTION IN 2026","src":"CBS SPORTS"}))
p(7,"Then, in November, the Vikings traded a third-round pick to the Raiders for a familiar face. Kirk Cousins, his quarterback from the Buffalo catch. Minnesota was six and two.",
  (None,{"k":"depth","kick":"MINNESOTA · TRADE DEADLINE 2026","labels":["QB","WR"],"rows":["KIRK COUSINS · BACK FROM THE RAIDERS","JUSTIN JEFFERSON"],"src":"VIKINGS.COM"}),
  ("minnesota",{"k":"score","kick":"VIKINGS AT THE TRADE · NOV 10, 2026","a":["WINS",6],"b":["LOSSES",2],"note":"COST: A 2027 THIRD-ROUND PICK","src":"VIKINGS.COM"}))
# 8 THE RECORD
p(8,"Chapter eight. The record. December sixth, twenty twenty-six, against Carolina. Third and six. Cousins finds him over the middle, and Jefferson takes it sixty-four yards. Touchdown.",
  (None,{"k":"chapter","n":8,"name":"THE RECORD","year":"2026"}),
  ("december",{"k":"play","id":7}))
p(8,"Thirteen catches, a career high. Two hundred nineteen yards, four short of his best. Vikings thirty, Panthers seventeen. He was named NFC Offensive Player of the Week.",
  (None,{"k":"stats","kick":"DEC 6, 2026 · VS CAROLINA","items":[[13,"CATCHES"],[219,"YARDS"],[1,"TD"]],"src":"CBS SPORTS · VIKINGS.COM"}),
  ("vikings",{"k":"score","kick":"DEC 6, 2026 · FINAL","a":["VIKINGS",30],"b":["PANTHERS",17],"note":"COUSINS: 382 PASSING YDS","src":"VIKINGS.COM"}))
p(8,"After that game, he said it was about time he looked like himself. That day he also passed Randy Moss for second in Vikings history in receiving yards. Only Cris Carter has more.",
  (None,{"k":"quote","q":"It was about time that I looked like myself.","who":"JUSTIN JEFFERSON, DEC 6, 2026","src":"VIKINGS.COM"}),
  ("passed",{"k":"headline","kick":"VIKINGS CAREER RECEIVING YARDS","h":"PAST RANDY MOSS","sub":"NOW NO. 2 IN TEAM HISTORY","src":"VIKINGS.COM"}))
p(8,"In his first six games back with Cousins, he had five hundred ninety yards. In the seven before that, three hundred ninety-three.",
  (None,{"k":"bars","kick":"JEFFERSON · RECEIVING YARDS IN 2026","items":[["FIRST 7 GAMES",393],["6 GAMES WITH COUSINS",590,1]],"dec":0,"src":"BLEACHER REPORT"}))
p(8,"Then the day after Christmas, at home against Washington. In the second quarter, an eleven yard catch put him over a thousand yards for the seventh straight season. Only he and Mike Evans have done that in their first seven years. Evans kept it going for eleven. Ja'Marr Chase is next, with six.",
  (None,{"k":"headline","kick":"DEC 26, 2026 · VS WASHINGTON · Q2","h":"11-YARD CATCH","sub":"1,000 YARDS · AGAIN","src":"VIKINGS.COM"}),
  ("only",{"k":"count","kick":"1,000-YARD SEASONS · IN A ROW","n":7,"sub":"ONLY HIM AND MIKE EVANS · FIRST 7 YEARS","src":"NEWSWEEK"}),
  ("evans",{"k":"bars","kick":"STRAIGHT 1,000-YD SEASONS TO START A CAREER","items":[["MIKE EVANS",11],["JUSTIN JEFFERSON",7,1],["JA'MARR CHASE",6]],"dec":0,"src":"NEWSWEEK"}))
p(8,"Then in the third quarter, a seven yard catch.",
  (None,{"k":"play","id":8}))
p(8,"That one passed Torry Holt for the most receiving yards in a player's first seven seasons. He finished the day at nine thousand five hundred twenty-two.",
  (None,{"k":"play","id":9}),
  ("he",{"k":"bars","kick":"MOST YARDS · FIRST 7 SEASONS","items":[["CALVIN JOHNSON",9328],["TORRY HOLT",9487],["JUSTIN JEFFERSON",9522,1]],"dec":0,"src":"NEWSWEEK · STATMUSE"}),
  ("nine",{"k":"stamp","txt":"NFL RECORD"}))
p(8,"Minnesota lost that game, seventeen to ten. Asked about the record, he said it was cool, but a win would be better. The Vikings are ten and five, and still haven't clinched a playoff spot. Next up, the Jets, on Sunday.",
  (None,{"k":"score","kick":"DEC 26, 2026 · FINAL","a":["COMMANDERS",17],"b":["VIKINGS",10],"note":"JEFFERSON: 6 CATCHES · 59 YDS","src":"VIKINGS.COM · NEWSWEEK"}),
  ("asked",{"k":"quote","q":"It's cool. A win would be better.","who":"JUSTIN JEFFERSON, DEC 26, 2026","src":"NEWSWEEK"}))
# 9 VERDICT
p(9,"Chapter nine. The verdict. He's twenty-seven. Six hundred sixty-eight catches, forty-eight touchdowns, in a hundred eight games. The case that he's still a top three receiver. The record. Seven straight thousand yard seasons. Two first-team All-Pros. And two hundred nineteen yards, this month.",
  (None,{"k":"chapter","n":9,"name":"THE VERDICT","year":"STILL TOP 3?"}),
  ("he's",{"k":"play","id":9,"tease":1}),
  ("six",{"k":"stats","kick":"CAREER · THROUGH DEC 26, 2026","items":[[668,"CATCHES"],[9522,"YARDS"],[48,"TD"]],"src":"NEWSWEEK · WIKIPEDIA"}),
  ("case",{"k":"vs","l":"STILL TOP 3","r":"PAST HIS PEAK","li":["NFL RECORD · 9,522","7 STRAIGHT 1,000-YD YEARS","2× FIRST-TEAM ALL-PRO","219 YDS ON DEC 6"],"ri":[],"keepR":0}))
p(9,"The case that his peak is behind him. About sixty-seven yards a game the last two years. Six touchdowns this year. Fifty-nine yards in his last game, a loss. And in two playoff games, no wins and no touchdowns.",
  (None,{"k":"vs","l":"STILL TOP 3","r":"PAST HIS PEAK","li":["NFL RECORD · 9,522","7 STRAIGHT 1,000-YD YEARS","2× FIRST-TEAM ALL-PRO","219 YDS ON DEC 6"],"ri":["~67 YDS A GAME","6 TD IN 2026","0 PLAYOFF WINS"],"keepL":1}))
p(9,"Our take: still top three. When the quarterback play came back, so did he. The slump looks a lot more like Minnesota than like Jefferson.",
  (None,{"k":"vs","l":"STILL TOP 3","r":"PAST HIS PEAK","li":["NFL RECORD · 9,522","7 STRAIGHT 1,000-YD YEARS","2× FIRST-TEAM ALL-PRO","219 YDS ON DEC 6"],"ri":["~67 YDS A GAME","6 TD IN 2026","0 PLAYOFF WINS"],"keep":1,"win":"l","winDelay":0.6}),
  ("when",{"k":"stamp","txt":"HOT TAKE: STILL TOP 3"}))
p(9,"So what do you think? Is Justin Jefferson still a top three receiver? Comment top three, or past it.",
  (None,{"k":"debate","a":"TOP 3","b":"PAST IT"}))
p(9,"Follow for more.",(None,{"k":"end"}))
s={"brand":"BENCHWARMER","date":"2026-12-31","slot":"long","pillar":"HISTORY","name":"Justin Jefferson",
 "title":"Justin Jefferson: Record 9,522 Yards in 7 Seasons. Still a Top 3 WR?",
 "hook":P[0]["t"],
 "paras":P,"lines":[x["t"] for x in P],"narration":" ".join(x["t"] for x in P)}
json.dump(s,open('script_draft.json','w'),indent=1)
print(len(P),'paras',len(s['narration'].split()),'words')
