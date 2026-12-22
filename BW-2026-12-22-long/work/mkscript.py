import json
P=[]
def p(ch,t,*b): P.append({"ch":ch,"t":t,"b":[list(x) for x in b]})
# 0 COLD OPEN
p(0,"Only two players have ever done this. The other one has a gold jacket. Thursday night, second and sixteen. The quarterback flips it short. McCaffrey catches it, and he's gone. Fifty yards. Touchdown.",
  (None,{"k":"play","id":1}),
  (None,{"k":"chip","txt":"1 OF 2 EVER · 8,000 RUSH + 6,000 REC"}))
p(0,"By the end of that night, he was just the second player in NFL history with eight thousand rushing yards and six thousand receiving yards.",
  (None,{"k":"stats","kick":"CAREER · THROUGH WEEK 15, 2026","items":[[8415,"RUSH YDS"],[6053,"REC YDS"]],"src":"ESPN"}),
  ("second",{"k":"stamp","txt":"ONLY 2 EVER"}))
p(0,"The other one is Marshall Faulk. Hall of Fame, class of twenty eleven.",
  (None,{"k":"vs","l":"McCAFFREY","r":"M. FAULK","li":["8,415 RUSH YDS","6,053 REC YDS"],"ri":["12,279 RUSH YDS","6,875 REC YDS","HALL OF FAME · 2011"],"src":"ESPN · PRO FOOTBALL HALL OF FAME"}))
p(0,"McCaffrey called it a huge honor. He says he's probably seen every clip of Faulk.",
  (None,{"k":"headline","kick":"ON SPORTSCENTER","h":"“A HUGE HONOR”","sub":"VIA BLEACHER REPORT · DEC 18","src":"BLEACHER REPORT"}))
p(0,"So here's the question. Is Christian McCaffrey already a Hall of Famer? Or does a running back need more than this? Stay to the end for our answer.",
  (None,{"k":"question","q":"ALREADY A HALL OF FAMER?"}),
  ("or",{"k":"vs","l":"HALL OF FAMER","r":"NEEDS MORE","li":[],"ri":[]}),
  ("stay",{"k":"stamp","txt":"ANSWER AT THE END"}))
p(0,"This is Christian McCaffrey. From birth to the NFL.",
  (None,{"k":"title","name":"CHRISTIAN McCAFFREY","sub":"FROM BIRTH TO THE NFL"}))
# 1 BORN
p(1,"Chapter one. Christian Jackson McCaffrey was born on June seventh, nineteen ninety-six, in Denver, Colorado. He grew up just south of there, in Castle Rock.",
  (None,{"k":"chapter","n":1,"name":"BORN","year":"1996"}),
  ("christian",{"k":"map","pins":["denver","castlerock"],"label":"CASTLE ROCK, COLORADO","chip":"BORN JUNE 7, 1996 · DENVER","zoom":[333,270,3.0],"src":"49ERS.COM · GOSTANFORD.COM"}))
p(1,"Football was in the house. His dad, Ed, played thirteen seasons in the NFL. For the Giants, the Forty-Niners, and nine of them with the Denver Broncos.",
  (None,{"k":"count","kick":"DAD · ED McCAFFREY","n":13,"sub":"NFL SEASONS","src":"CHSAA NOW"}),
  ("for",{"k":"ranks","kick":"ED McCAFFREY · HIS NFL TEAMS","items":["NEW YORK GIANTS","SAN FRANCISCO 49ERS","DENVER BRONCOS · 9 SEASONS"],"src":"GOSTANFORD.COM · CHSAA NOW"}))
p(1,"His mom, Lisa, played soccer at Stanford. And his grandfather, Dave Sime, won Olympic silver in the hundred meters, in nineteen sixty.",
  (None,{"k":"headline","kick":"MOM · LISA McCAFFREY","h":"STANFORD SOCCER","sub":"1987–1990","src":"GOSTANFORD.COM"}),
  ("and",{"k":"headline","kick":"GRANDFATHER · DAVE SIME","h":"1960 OLYMPIC SILVER","sub":"100 METERS","src":"GOSTANFORD.COM"}))
p(1,"In nineteen fifty-six, Sime also held the world record in the hundred-yard dash.",
  (None,{"k":"headline","kick":"DAVE SIME · 1956","h":"WORLD-RECORD HOLDER","sub":"100-YARD DASH","src":"GOSTANFORD.COM"}))
p(1,"Christian was the second of four boys. Speed ran in the family.",
  (None,{"k":"ranks","kick":"THE McCAFFREY BROTHERS","items":["MAX","CHRISTIAN","DYLAN","LUKE"],"src":"GOSTANFORD.COM"}))
p(1,"His older brother, Max, went on to play receiver at Duke.",
  (None,{"k":"headline","kick":"BROTHER · MAX McCAFFREY","h":"DUKE RECEIVER","sub":"THE OLDEST OF THE FOUR","src":"GOSTANFORD.COM · DENVER POST"}))
# 2 HIGH SCHOOL
p(2,"In high school, at Valor Christian, in Highlands Ranch, he played running back, receiver, defensive back, and he punted.",
  (None,{"k":"map","pins":["castlerock","highlands"],"label":"HIGHLANDS RANCH, COLORADO","chip":"VALOR CHRISTIAN · 2010–2013","zoom":[333,232,3.0],"src":"GOSTANFORD.COM"}),
  ("he",{"k":"ranks","kick":"VALOR CHRISTIAN · HIS JOBS","items":["RUNNING BACK","RECEIVER","DEFENSIVE BACK","PUNTER"],"src":"GOSTANFORD.COM"}))
p(2,"As a junior, he scored the only touchdown of the state final.",
  (None,{"k":"headline","kick":"DEC 1, 2012 · 5A STATE FINAL","h":"THE ONLY TD","sub":"VALOR CHRISTIAN WINS THE TITLE","src":"DENVER POST (ARCHIVED)"}))
p(2,"As a senior, he ran for one thousand, eight hundred sixty-three yards and twenty-seven touchdowns. And he caught sixteen touchdown passes.",
  (None,{"k":"stats","kick":"SENIOR YEAR · 2013","items":[[1863,"RUSH YDS"],[27,"RUSH TD"],[16,"REC TD"]],"src":"DENVER POST"}))
p(2,"When he left, he owned Colorado's records for career touchdowns, a hundred forty-one, and career points, eight hundred forty-eight.",
  (None,{"k":"stats","kick":"COLORADO STATE RECORDS · CAREER","items":[[141,"TOUCHDOWNS"],[848,"POINTS"]],"src":"GOSTANFORD.COM"}))
p(2,"Valor won four state titles with him, and he was Colorado's Gatorade Player of the Year twice.",
  (None,{"k":"headline","kick":"VALOR CHRISTIAN","h":"4 STATE TITLES","sub":"GATORADE PLAYER OF THE YEAR: 2012 + 2013","src":"GOSTANFORD.COM"}))
p(2,"Before his senior-year playoffs, Valor was forty-seven and six with him. And he ran the hundred meters in ten point nine two seconds.",
  (None,{"k":"stats","kick":"VALOR CHRISTIAN · BEFORE HIS SENIOR PLAYOFFS","items":[[47,"WINS"],[6,"LOSSES"],[10.92,"100 METERS · SEC",2]],"src":"DENVER POST (ARCHIVED)"}))
p(2,"Rivals rated him a four-star. He had offers from Ohio State, Notre Dame, Oregon, and more. On May second, twenty thirteen, he picked Stanford, where both of his parents had played.",
  (None,{"k":"stars","n":4,"sub":"RIVALS · NO. 77 NATIONALLY","src":"RIVALS (ARCHIVED)"}),
  ("on",{"k":"map","pins":["castlerock","stanford"],"line":["castlerock","stanford"],"label":"STANFORD, CALIFORNIA","chip":"COMMITTED MAY 2, 2013","zoom":[200,270,1.3],"src":"DENVER POST (ARCHIVED)"}))
# 3 STANFORD
p(3,"Chapter two. Stanford. And he didn't wait long. His first college touch, against U C Davis, went fifty-two yards for a touchdown.",
  (None,{"k":"chapter","n":2,"name":"STANFORD","year":"2014–2016"}),
  ("his",{"k":"play","id":2}))
p(3,"In twenty fifteen, he ran for two thousand and nineteen yards. He caught passes for six hundred forty-five more. And he had more than a thousand on kick returns.",
  (None,{"k":"stats","kick":"STANFORD · 2015","items":[[2019,"RUSH YDS"],[645,"REC YDS"],[1070,"KICK RET YDS"]],"src":"SPORTS-REFERENCE"}))
p(3,"In October, against UCLA, he ran for two hundred forty-three yards and four touchdowns, and returned a kickoff ninety-six yards.",
  (None,{"k":"stats","kick":"OCT 15, 2015 · VS UCLA","items":[[243,"RUSH YDS"],[4,"RUSH TD"],[96,"YD KICK RETURN"]],"src":"ESPN"}))
p(3,"He also ran for a hundred yards or more in ten straight games, a Stanford record.",
  (None,{"k":"count","kick":"2015 · STANFORD RECORD","n":10,"sub":"STRAIGHT 100-YD RUSHING GAMES","src":"PRO FOOTBALL HALL OF FAME"}))
p(3,"Add it up, and it's three thousand eight hundred sixty-four all-purpose yards. That broke Barry Sanders' college record of three thousand, two hundred fifty.",
  (None,{"k":"bars","kick":"FBS ALL-PURPOSE YARDS · ONE SEASON","items":[["B. SANDERS · 1988",3250,0],["McCAFFREY · 2015",3864,1]],"at":[0.3,0.9],"dec":0,"tag":"NEW NCAA RECORD","src":"GOSTANFORD.COM"}))
p(3,"He finished second in the Heisman voting, behind Derrick Henry.",
  (None,{"k":"score","kick":"2015 HEISMAN TROPHY · POINTS","a":["DERRICK HENRY",1832],"b":["C. McCAFFREY",1539],"note":"","src":"ABC7"}))
p(3,"But the A P named him national Player of the Year. Over Henry. Then he took it out on Iowa.",
  (None,{"k":"count","kick":"2015 AP PLAYER OF THE YEAR · VOTES","n":29,"sub":"OF 60 · HENRY 16 · WATSON 11","src":"GOSTANFORD.COM"}),
  ("over",{"k":"stamp","txt":"AP PLAYER OF THE YEAR"}))
p(3,"Rose Bowl. First play from scrimmage. Hogan finds him, and he outruns everybody. Seventy-five yards. Touchdown.",
  (None,{"k":"play","id":3}))
p(3,"He piled up three hundred sixty-eight all-purpose yards. A Rose Bowl record.",
  (None,{"k":"count","kick":"ROSE BOWL · JAN 1, 2016","n":368,"sub":"ALL-PURPOSE YDS · ROSE BOWL RECORD","src":"SI.COM"}))
p(3,"In twenty sixteen, he ran for two hundred eighty-four yards in the Big Game against Cal, including a ninety-yard touchdown run.",
  (None,{"k":"play","id":4}))
p(3,"That season, he led the nation with two hundred eleven point six all-purpose yards a game.",
  (None,{"k":"count","kick":"2016 · NO. 1 IN THE NATION","n":211.6,"dec":1,"sub":"ALL-PURPOSE YDS PER GAME","src":"GOSTANFORD.COM"}))
p(3,"Then he made a big call. He skipped Stanford's bowl game to get ready for the draft.",
  (None,{"k":"headline","kick":"DEC 19, 2016","h":"SKIPPING THE SUN BOWL","sub":"TO GET READY FOR THE DRAFT","src":"STANFORD DAILY"}))
# 4 DRAFT
p(4,"Chapter three. The twenty seventeen draft. At the combine, he ran the forty in four point four eight.",
  (None,{"k":"chapter","n":3,"name":"THE DRAFT","year":"2017"}),
  ("at",{"k":"play","id":11}))
p(4,"He jumped thirty-seven and a half inches, and ran the three-cone drill in six point five seven seconds.",
  (None,{"k":"stats","kick":"2017 NFL COMBINE","items":[[37.5,"VERTICAL · INCHES",1],[6.57,"3-CONE · SECONDS",2]],"src":"NFL.COM (ARCHIVED)"}))
p(4,"Seven players went before him. Myles Garrett. Mitchell Trubisky. His Stanford teammate, Solomon Thomas. Leonard Fournette. Corey Davis. Jamal Adams. Mike Williams.",
  (None,{"k":"draft","stage":1,"src":"NFL.COM"}))
p(4,"Then, at number eight, Carolina took Christian McCaffrey. Two picks later, Kansas City took Patrick Mahomes.",
  (None,{"k":"draft","stage":2,"src":"NFL.COM"}))
p(4,"No Colorado high school player had gone that high since Tony Boselli, in nineteen ninety-five. And he was the first Valor Christian player ever drafted.",
  (None,{"k":"headline","kick":"PICK 8 · 2017","h":"HIGHEST SINCE BOSELLI","sub":"COLORADO HIGH SCHOOL PLAYERS · NO. 2 IN 1995","src":"CHSAA NOW"}),
  ("and",{"k":"headline","kick":"VALOR CHRISTIAN · 2017","h":"FIRST EVER DRAFTED","sub":"FIRST VALOR CHRISTIAN PLAYER IN THE NFL DRAFT","src":"CHSAA NOW"}))
p(4,"Next stop: Charlotte.",
  (None,{"k":"map","pins":["stanford","charlotte"],"line":["stanford","charlotte"],"label":"CHARLOTTE, N.C.","chip":"PICK 8 · CAROLINA","zoom":[480,300,1.0],"src":"NFL.COM"}))
# 5 CAROLINA
p(5,"In week five of his rookie year, at Detroit, he scored his first NFL touchdown. A six-yard pass from Cam Newton.",
  (None,{"k":"play","id":5}))
p(5,"As a rookie, he caught eighty passes. That was a Panthers rookie record.",
  (None,{"k":"count","kick":"2017 · ROOKIE SEASON","n":80,"sub":"CATCHES · PANTHERS ROOKIE RECORD","src":"PANTHERS.COM"}))
p(5,"He added four hundred thirty-five rushing yards and seven touchdowns. And his one thousand and eighty-six scrimmage yards were another Panthers rookie record. Then came year two.",
  (None,{"k":"stats","kick":"2017 · ROOKIE","items":[[435,"RUSH YDS"],[651,"REC YDS"],[7,"TOTAL TD"]],"src":"PANTHERS.COM"}),
  ("his",{"k":"count","kick":"2017 · ROOKIE","n":1086,"sub":"SCRIMMAGE YDS · PANTHERS ROOKIE RECORD","src":"PANTHERS.COM"}))
# 6 PEAK
p(6,"Chapter four. The peak. In twenty eighteen, he ran for one thousand and ninety-eight yards, and caught a hundred and seven passes. Those hundred and seven catches broke the NFL record for a running back.",
  (None,{"k":"chapter","n":4,"name":"THE PEAK","year":"2018–2019"}),
  ("in",{"k":"stats","kick":"2018 · CAROLINA","items":[[1098,"RUSH YDS"],[107,"CATCHES"]],"src":"ESPN · NFL.COM"}),
  ("those",{"k":"stamp","txt":"RB CATCH RECORD"}))
p(6,"The old mark was Matt Forte's, at a hundred and two.",
  (None,{"k":"bars","kick":"RB CATCHES IN ONE SEASON","items":[["M. FORTE · OLD RECORD",102,0],["McCAFFREY · 2018",107,1]],"at":[0.3,1.6],"dec":0,"tag":"NEW RB RECORD","src":"NFL.COM"}))
p(6,"Then came twenty nineteen. In week five, against Jacksonville, he broke off an eighty-four yard touchdown run.",
  (None,{"k":"play","id":6}))
p(6,"That day, he had two hundred thirty-seven yards from scrimmage. A Panthers record.",
  (None,{"k":"count","kick":"OCT 6, 2019 · VS JACKSONVILLE","n":237,"sub":"SCRIMMAGE YDS · PANTHERS RECORD","src":"PANTHERS.COM"}))
p(6,"By the end of that season, he had one thousand, three hundred eighty-seven rushing yards, and one thousand and five receiving.",
  (None,{"k":"stats","kick":"2019 · CAROLINA","items":[[1387,"RUSH YDS"],[1005,"REC YDS"]],"src":"CBS SPORTS"}))
p(6,"A thousand and a thousand, in one season. Only Roger Craig and Marshall Faulk had done that before him.",
  (None,{"k":"ranks","kick":"1,000 RUSH + 1,000 REC · ONE SEASON","items":["ROGER CRAIG · 1985","MARSHALL FAULK · 1999","CHRISTIAN McCAFFREY · 2019"],"src":"CBS SPORTS"}))
p(6,"He also caught a hundred sixteen passes, a new record for a back. And nineteen touchdowns.",
  (None,{"k":"stats","kick":"2019 · CAROLINA","items":[[116,"CATCHES · RB RECORD"],[19,"TOTAL TD"]],"src":"CBS SPORTS"}))
p(6,"His two thousand, three hundred ninety-two scrimmage yards were the third-most ever in a season, at the time.",
  (None,{"k":"count","kick":"2019 · SCRIMMAGE YARDS","n":2392,"sub":"3RD-MOST EVER IN A SEASON (AT THE TIME)","src":"CBS SPORTS"}))
p(6,"A hundred seventeen yards short of Chris Johnson's record.",
  (None,{"k":"bars","kick":"SCRIMMAGE YARDS · ONE SEASON","items":[["C. JOHNSON · RECORD",2509,0],["McCAFFREY · 2019",2392,1]],"at":[0.3,1.4],"dec":0,"tag":"117 SHORT","src":"CBS SPORTS"}))
p(6,"He became the first Panthers running back ever named first-team All-Pro. And he made his first Pro Bowl. He was twenty-three.",
  (None,{"k":"headline","kick":"2019 · AP ALL-PRO","h":"FIRST-TEAM ALL-PRO","sub":"FIRST PANTHERS RB EVER · FIRST PRO BOWL","src":"PANTHERS.COM"}))
p(6,"So, halfway through, here's the case for Canton. A thousand-and-thousand season. A catch record. First-team All-Pro. The other column is still empty. Not for long.",
  (None,{"k":"vs","l":"HALL OF FAMER","r":"NEEDS MORE","li":["1,000 / 1,000 SEASON","116 CATCHES · RB RECORD","FIRST-TEAM ALL-PRO"],"ri":[],"atw":["thousand-and-thousand","catch","first-team"]}),
  ("other",{"k":"stamp","txt":"HALFWAY: 3–0"}))
# 7 FELL APART
p(7,"Chapter five. And then it all fell apart. In April twenty twenty, Carolina made him the highest-paid running back in football. Four years, sixty-four million dollars.",
  (None,{"k":"chapter","n":5,"name":"IT FELL APART","year":"2020–2021"}),
  ("april",{"k":"count","kick":"APRIL 2020 · 4 YEARS","n":64,"pre":"$","suf":"M","sub":"HIGHEST-PAID RB IN THE NFL","src":"NFL.COM"}))
p(7,"In week two of twenty twenty, at Tampa Bay, he scored on a seven-yard run on fourth down. It was his last carry of the day. A high ankle sprain.",
  (None,{"k":"play","id":12}),
  ("high",{"k":"injury","h":"HIGH ANKLE SPRAIN","sub":"2020 · WEEK 2","src":"NFL.COM"}))
p(7,"Later that year, a thigh injury. In twenty twenty-one, two more trips to injured reserve.",
  (None,{"k":"injury","h":"THIGH","sub":"2020 · OUT THROUGH THE FINALE","src":"PANTHERS.COM"}),
  ("in",{"k":"injury","h":"2 IR STINTS","sub":"2021","src":"PANTHERS.COM"}))
p(7,"Across those two seasons, Carolina played thirty-three games. He missed twenty-three of them.",
  (None,{"k":"count","kick":"2020–21 · OUT OF 33 GAMES","n":23,"sub":"GAMES MISSED","src":"NFL.COM"}))
p(7,"In between, he still became the fastest player ever to three thousand rushing and three thousand receiving yards. Fifty-seven games.",
  (None,{"k":"count","kick":"FASTEST EVER TO 3,000 RUSH + 3,000 REC","n":57,"sub":"GAMES · 2021","src":"PANTHERS.COM"}))
p(7,"On October twentieth, twenty twenty-two, Carolina traded him to San Francisco. For a second, a third, a fourth, and a fifth-round pick.",
  (None,{"k":"map","pins":["charlotte","santaclara"],"line":["charlotte","santaclara"],"label":"SAN FRANCISCO 49ERS","chip":"TRADED · OCT 20, 2022","zoom":[480,300,1.0],"src":"NFL.COM"}),
  ("for",{"k":"headline","kick":"THE PRICE","h":"4 DRAFT PICKS","sub":"2ND · 3RD · 4TH · 5TH ROUND","src":"NFL.COM"}))
p(7,"As a Panther, he averaged a hundred thirteen point six scrimmage yards a game, the most of any NFL player over that span.",
  (None,{"k":"count","kick":"PANTHERS CAREER · 2017–2022","n":113.6,"dec":1,"sub":"SCRIMMAGE YDS PER GAME · NFL #1 IN THAT SPAN","src":"PANTHERS.COM"}))
p(7,"On his way out, he said: I'm forever grateful for all of the people who have helped make these past five and a half years so special for me.",
  (None,{"k":"quote","q":"I'm forever grateful for all of the people…","who":"CHRISTIAN McCAFFREY · VIA NFL.COM","src":"NFL.COM"}),
  ("who",{"k":"quote","q":"…who have helped make these past 5 1/2 years so special for me.","who":"CHRISTIAN McCAFFREY · VIA NFL.COM","src":"NFL.COM"}))
# 8 SAN FRANCISCO
p(8,"Chapter six. San Francisco. Ten days after the trade, at the Rams, he did something nobody had done since LaDainian Tomlinson in two thousand five. He threw a touchdown, caught a touchdown, and ran for a touchdown.",
  (None,{"k":"chapter","n":6,"name":"SAN FRANCISCO","year":"2022–2023"}),
  ("ten",{"k":"headline","kick":"OCT 30, 2022","h":"AT THE RAMS","sub":"10 DAYS AFTER THE TRADE","src":"NFL.COM"}),
  ("nobody",{"k":"headline","kick":"PASS TD + CATCH TD + RUSH TD","h":"FIRST SINCE TOMLINSON","sub":"LADAINIAN TOMLINSON, 2005","src":"NFL.COM"}),
  ("threw",{"k":"ranks","kick":"ONE GAME · THREE WAYS","items":["THREW A TD","CAUGHT A TD","RAN FOR A TD"],"src":"NFL.COM"}))
p(8,"The throw came first. A halfback pass, thirty-four yards to Brandon Aiyuk.",
  (None,{"k":"play","id":7}))
p(8,"In eleven games for the Niners that year, he ran for seven hundred forty-six yards, and caught passes for four hundred sixty-four more.",
  (None,{"k":"stats","kick":"2022 · SAN FRANCISCO","items":[[11,"GAMES"],[746,"RUSH YDS"],[464,"REC YDS"]],"src":"ESPN"}))
p(8,"That season ended in Philadelphia, in the NFC title game. He scored the Niners' only touchdown, on a twenty-three-yard run. They lost, thirty-one to seven.",
  (None,{"k":"map","pins":["santaclara","phila"],"line":["santaclara","phila"],"label":"NFC CHAMPIONSHIP","chip":"AT PHILADELPHIA · JAN 29, 2023","zoom":[480,300,1.0],"src":"ESPN"}),
  ("he",{"k":"headline","kick":"NFC CHAMPIONSHIP · JAN 29, 2023","h":"23-YD TD RUN","sub":"THE NINERS' ONLY TOUCHDOWN","src":"ESPN"}),
  ("they",{"k":"score","kick":"NFC CHAMPIONSHIP · FINAL","a":["EAGLES",31],"b":["49ERS",7],"note":"AT PHILADELPHIA","src":"ESPN"}))
p(8,"In twenty twenty-three, he led the NFL in rushing, with one thousand, four hundred fifty-nine yards. And twenty-one total touchdowns.",
  (None,{"k":"stats","kick":"2023 · SAN FRANCISCO","items":[[1459,"RUSH YDS · NFL #1"],[21,"TOTAL TD"]],"src":"NFL.COM"}))
p(8,"He was a unanimous first-team All-Pro. And counting the playoffs, he scored twenty-six touchdowns, breaking Jerry Rice's team record of twenty-three.",
  (None,{"k":"headline","kick":"2023 · AP ALL-PRO","h":"UNANIMOUS","sub":"FIRST-TEAM RUNNING BACK","src":"49ERS.COM"}),
  ("and",{"k":"bars","kick":"49ERS TDS IN ONE SEASON · INCL. PLAYOFFS","items":[["J. RICE · OLD RECORD",23,0],["McCAFFREY · 2023",26,1]],"at":[0.3,0.9],"dec":0,"tag":"NEW 49ERS RECORD","src":"49ERS.COM · ESPN"}))
p(8,"He scored in seventeen straight games, counting the playoffs. That tied Lenny Moore's NFL record. Number seventeen came on a two-yard run against Cincinnati.",
  (None,{"k":"count","kick":"GAMES IN A ROW WITH A TD · INCL. PLAYOFFS","n":17,"sub":"TIED LENNY MOORE'S NFL RECORD","src":"NFL.COM"}),
  ("number",{"k":"play","id":8}))
p(8,"He was named Offensive Player of the Year. The first Niner to win it since Jerry Rice.",
  (None,{"k":"headline","kick":"2023 · AP AWARD","h":"OFFENSIVE POY","sub":"FIRST 49ER SINCE JERRY RICE, 1993","src":"NFL.COM"}))
# 9 SUPER BOWL
p(9,"Chapter seven. Super Bowl fifty-eight, against Kansas City. In the second quarter, receiver Jauan Jennings threw him a twenty-one-yard touchdown.",
  (None,{"k":"chapter","n":7,"name":"SUPER BOWL","year":"2024–2026"}),
  ("in",{"k":"play","id":9}))
p(9,"He finished with a hundred sixty yards from scrimmage. In overtime, he caught a twenty-four-yard pass to the Kansas City twenty-six. But he had also lost a fumble. And Kansas City won it in overtime, twenty-five to twenty-two.",
  (None,{"k":"stats","kick":"SUPER BOWL LVIII · McCAFFREY","items":[[80,"RUSH YDS"],[80,"REC YDS"],[1,"FUMBLE LOST"]],"src":"ESPN"}),
  ("overtime",{"k":"headline","kick":"SUPER BOWL LVIII · OVERTIME","h":"24-YARD CATCH","sub":"TO THE KANSAS CITY 26","src":"ESPN"}),
  ("lost",{"k":"stamp","txt":"1 FUMBLE LOST"}),
  ("won",{"k":"score","kick":"SUPER BOWL LVIII · FINAL (OT)","a":["CHIEFS",25],"b":["49ERS",22],"note":"LAS VEGAS · FEB 11, 2024","src":"ESPN"}))
p(9,"That summer, he signed an extension that kept him the highest-paid back. Then his Achilles and calf flared up. Then a knee injury in Buffalo. He played four games all year.",
  (None,{"k":"headline","kick":"JUNE 2024 · 2 YEARS","h":"$38M EXTENSION","sub":"STILL THE HIGHEST-PAID RB","src":"ABC7 NEWS"}),
  ("then",{"k":"injury","h":"ACHILLES + CALF","sub":"IR · SEPT 14, 2024","src":"CBS NEWS"}),
  ("he",{"k":"count","kick":"2024 SEASON · KNEE (PCL) AT BUFFALO","n":4,"sub":"GAMES PLAYED","src":"ESPN · CBS SPORTS"}))
# 10 COMEBACK
p(10,"Then came the comeback. In twenty twenty-five, he started all seventeen games. One thousand, two hundred and two rushing yards. A hundred and two catches. Two thousand, one hundred twenty-six from scrimmage.",
  (None,{"k":"headline","kick":"2025","h":"THE COMEBACK","sub":"ALL 17 GAMES","src":"49ERS.COM"}),
  ("one",{"k":"stats","kick":"2025 · ALL 17 GAMES","items":[[1202,"RUSH YDS"],[102,"CATCHES"],[2126,"SCRIMMAGE YDS"]],"src":"49ERS.COM"}))
p(10,"He was named Comeback Player of the Year, and first-team All-Pro again.",
  (None,{"k":"headline","kick":"2025 · AP AWARDS","h":"COMEBACK POY","sub":"+ FIRST-TEAM ALL-PRO","src":"49ERS.COM"}))
p(10,"In the playoffs, he caught two touchdowns in a Wild Card win at Philadelphia. A week later, Seattle beat them, forty-one to six.",
  (None,{"k":"headline","kick":"WILD CARD · AT PHILADELPHIA","h":"2 TD CATCHES","sub":"49ERS 23, EAGLES 19","src":"ESPN"}),
  ("week",{"k":"score","kick":"DIVISIONAL ROUND · AT SEATTLE","a":["SEAHAWKS",41],"b":["49ERS",6],"note":"SEASON OVER","src":"ESPN"}))
p(10,"And this season, through fourteen games, he has seventeen touchdowns. That's third in the NFL. The Niners are thirteen and one.",
  (None,{"k":"stats","kick":"2026 · THROUGH WEEK 15","items":[[826,"RUSH YDS"],[663,"REC YDS"],[17,"TOTAL TD · NFL #3"]],"src":"ESPN"}),
  ("niners",{"k":"stamp","txt":"49ERS: 13–1"}))
p(10,"Which brings us back to Thursday night. A fifty-yard touchdown. And, by the end of the night, a spot in a club with Marshall Faulk.",
  (None,{"k":"play","id":10}))
# 11 VERDICT
p(11,"Chapter eight. The verdict. First, the case for.",
  (None,{"k":"chapter","n":8,"name":"THE VERDICT","year":"FOR + AGAINST"}))
p(11,"He's one of only two players with eight thousand rushing and six thousand receiving yards.",
  (None,{"k":"count","kick":"8,000 RUSH + 6,000 REC YDS","n":2,"sub":"PLAYERS EVER · McCAFFREY + FAULK","src":"YAHOO SPORTS / STATMUSE"}))
p(11,"One of three with a thousand-and-thousand season.",
  (None,{"k":"ranks","kick":"1,000 RUSH + 1,000 REC · ONE SEASON","items":["ROGER CRAIG · 1985","MARSHALL FAULK · 1999","CHRISTIAN McCAFFREY · 2019"],"src":"CBS SPORTS"}))
p(11,"Three times first-team All-Pro. And the twenty twenty-three Offensive Player of the Year.",
  (None,{"k":"headline","kick":"2019 · 2023 · 2025","h":"3 FIRST-TEAM ALL-PROS","sub":"+ 2023 OFFENSIVE PLAYER OF THE YEAR","src":"49ERS.COM · PANTHERS.COM"}))
p(11,"A hundred fourteen point eight scrimmage yards a game. That out-produces Saquon Barkley, at ninety-eight point seven. Derrick Henry, ninety-five. And Alvin Kamara, ninety point three.",
  (None,{"k":"count","kick":"CAREER SCRIMMAGE YDS PER GAME","n":114.8,"dec":1,"sub":"McCAFFREY · THROUGH WEEK 15, 2026","src":"ESPN · OUR MATH"}),
  ("that",{"k":"bars","kick":"CAREER SCRIMMAGE YDS PER GAME · THRU WK 15, 2026","items":[["McCAFFREY",114.8,1],["S. BARKLEY",98.7,0],["D. HENRY",95.0,0],["A. KAMARA",90.3,0]],"at":[0.2,1.2,3.2,4.6],"dec":1,"tag":"","src":"ESPN CAREER TOTALS · OUR MATH"}))
p(11,"Now the case against. Three of his seasons were wrecked by injuries.",
  (None,{"k":"vs","l":"HALL OF FAMER","r":"NEEDS MORE","li":["8,000 / 6,000 CLUB","3 FIRST-TEAM ALL-PROS","2023 OFFENSIVE POY"],"ri":["3 SEASONS WRECKED BY INJURY"],"keepL":True,"src":"ESPN · NFL.COM · 49ERS.COM"}))
p(11,"His eight thousand, four hundred fifteen rushing yards trail Faulk, with over twelve thousand, and Henry, with almost fourteen thousand.",
  (None,{"k":"bars","kick":"CAREER RUSHING YARDS · THRU WK 15, 2026","items":[["McCAFFREY",8415,1],["M. FAULK",12279,0],["D. HENRY",13960,0]],"at":[0.3,2.6,4.6],"dec":0,"tag":"","src":"ESPN · PRO FOOTBALL HALL OF FAME"}))
p(11,"And McCaffrey still has no ring.",
  (None,{"k":"vs","l":"HALL OF FAMER","r":"NEEDS MORE","li":["8,000 / 6,000 CLUB","3 FIRST-TEAM ALL-PROS","2023 OFFENSIVE POY"],"ri":["3 SEASONS WRECKED BY INJURY","8,415 RUSH YDS · BEHIND FAULK","NO RING"],"keep":True,"src":"ESPN · NFL.COM · 49ERS.COM"}),
  ("no",{"k":"stamp","txt":"NO RING"}))
p(11,"So, is he already a Hall of Famer? Our take: yes.",
  (None,{"k":"question","q":"ALREADY A HALL OF FAMER?","kick":"THE VERDICT"}),
  ("our",{"k":"stamp","txt":"OUR TAKE: YES"}))
p(11,"Two major awards. Three first-team All-Pros. And a club whose only other member is in Canton.",
  (None,{"k":"stats","kick":"THE CASE · OUR TAKE","items":[[2,"AP AWARDS"],[3,"1ST-TEAM ALL-PROS"],[2,"IN THE 8K/6K CLUB"]],"src":"49ERS.COM · PANTHERS.COM · YAHOO SPORTS"}))
p(11,"That's a Hall of Fame résumé. A ring would just make it unanimous.",
  (None,{"k":"vs","l":"HALL OF FAMER","r":"NEEDS MORE","li":["8,000 / 6,000 CLUB","3 FIRST-TEAM ALL-PROS","OPOY + COMEBACK POY"],"ri":["3 SEASONS WRECKED BY INJURY","8,415 RUSH YDS · BEHIND FAULK","NO RING YET"],"keep":True,"win":"l","winDelay":0.6}),
  ("ring",{"k":"stamp","txt":"OUR TAKE: HALL OF FAMER"}))
p(11,"So what do you think? Comment Canton if he's in already, or ring if he needs one.",
  (None,{"k":"debate","a":"CANTON","b":"RING"}))
p(11,"And send this to the Niners fan who still calls him injury-prone.",
  (None,{"k":"question","kick":"SHARE IT","q":"SEND THIS TO A NINERS FAN"}))
p(11,"Follow for more.",(None,{"k":"end"}))
S={"brand":"BENCHWARMER","date":"2026-12-22","slot":"long","pillar":"KNOWLEDGE",
 "title":"8,000 Rush, 6,000 Rec Yards: Is McCaffrey a Hall of Famer?",
 "hook":P[0]["t"],"paras":P,"lines":[x["t"] for x in P],"narration":" ".join(x["t"] for x in P)}
json.dump(S,open('script_draft.json','w'),indent=1)
print(len(P),'paras',len(S['narration'].split()),'words')
