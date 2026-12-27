import json
P=[]
def p(ch,t,*b): P.append({"ch":ch,"t":t,"b":[list(x) for x in b]})
# 0 COLD OPEN: peak first, false cut before the result word (raw clip trimmed after "he's")
p(0,"Nineteen ninety-seven. Barry Sanders just became the third man ever to run for two thousand. Next play. Second and eight. Handoff, and he's",
  (None,{"k":"play","id":1}))
# plain beginning, no mention of the cut
p(0,"Barry Sanders, Detroit Lions running back. Ten seasons, ten Pro Bowls. Then, at thirty-one, he quit by fax, fourteen hundred fifty-seven yards short of Walter Payton's record.",
  (None,{"k":"title","name":"BARRY SANDERS","sub":"FROM BIRTH TO THE NFL"}),
  ("ten",{"k":"stats","kick":"DETROIT LIONS · 1989–1998","items":[[10,"SEASONS"],[10,"PRO BOWLS"],[15269,"RUSH YDS"]],"src":"PROFOOTBALLHOF.COM"}),
  ("then",{"k":"headline","kick":"JULY 1999 · AGE 31","h":"HE QUIT. BY FAX.","sub":"TO THE WICHITA EAGLE","src":"WIKIPEDIA · CBS NEWS"}),
  ("fourteen",{"k":"bars","kick":"NFL CAREER RUSHING RECORD · 1999","items":[["WALTER PAYTON",16726],["BARRY SANDERS",15269,1]],"dec":0,"tag":"1,457 YARDS SHORT","src":"PROFOOTBALLHOF.COM"}))
p(0,"This is the whole story, from Wichita to that fax. The Heisman season, the two thousand yard year, the last game. And at the end, we settle it. Greatest exit in football, or the biggest what-if?",
  (None,{"k":"map","pins":["wichita"],"label":"WICHITA, KANSAS","chip":"WHERE IT STARTS","zoom":[466,319,2.6],"src":"WIKIPEDIA"}),
  ("heisman",{"k":"play","id":2,"tease":1}),
  ("season",{"k":"chip","txt":"1988 · THE HEISMAN SEASON","big":1}),
  ("the",{"k":"play","id":6,"tease":1}),
  ("thousand",{"k":"chip","txt":"1997 · 2,053 YARDS","big":1}),
  ("last",{"k":"play","id":7,"tease":1}),
  ("game",{"k":"chip","txt":"1998 · THE LAST GAME","big":1}),
  ("end",{"k":"vs","l":"GREATEST EXIT","r":"BIGGEST WHAT-IF","li":[],"ri":[]}))
# 1 BORN
p(1,"Chapter one. Barry Sanders was born on July sixteenth, nineteen sixty-eight, in Wichita, Kansas.",
  (None,{"k":"chapter","n":1,"name":"WICHITA","year":"1968"}),
  ("barry",{"k":"map","pins":["wichita"],"label":"WICHITA, KANSAS","chip":"BORN JULY 16, 1968","zoom":[466,319,3.0],"src":"WIKIPEDIA"}))
p(1,"He was the seventh of eleven kids. His dad, William, was an Oklahoma Sooners fan.",
  (None,{"k":"count","kick":"THE SANDERS FAMILY","n":11,"sub":"KIDS · BARRY WAS NO. 7","src":"WIKIPEDIA"}),
  ("his",{"k":"headline","kick":"DAD · WILLIAM SANDERS","h":"A SOONERS FAN","sub":"REMEMBER THAT","src":"ESPN"}))
p(1,"In high school, at Wichita North, Barry rode his bike three miles each way to summer weightlifting.",
  (None,{"k":"fieldyds","kick":"WICHITA NORTH · SUMMER LIFTING","n":3,"suf":" MILES","sub":"EACH WAY · ON A BIKE","src":"ESPN"}))
p(1,"And as a senior, he wasn't even the running back. He opened the year at wingback, and scored four touchdowns in the opener anyway.",
  (None,{"k":"depth","kick":"WICHITA NORTH · SENIOR YEAR","labels":["RB","WB"],"rows":["SOMEBODY ELSE","BARRY SANDERS"],"src":"ESPN"}),
  ("scored",{"k":"count","kick":"THE OPENER · AT WINGBACK","n":4,"sub":"TOUCHDOWNS","src":"ESPN"}))
p(1,"A few games later, they finally gave him the ball. In his first start at running back, he ran for two hundred seventy-four yards.",
  (None,{"k":"count","kick":"FIRST START AT RUNNING BACK","n":274,"sub":"RUSHING YARDS · 4 TD","src":"WIKIPEDIA"}))
p(1,"Over his last seven games, he ran for fourteen hundred seventeen yards. More than ten yards a carry.",
  (None,{"k":"stats","kick":"SENIOR YEAR · 7 GAMES","items":[[1417,"RUSH YDS"],[10.2,"PER CARRY",1],[17,"TOUCHDOWNS"]],"src":"WIKIPEDIA"}))
p(1,"And the big schools didn't care. Only Iowa State and Tulsa really came after him.",
  (None,{"k":"headline","kick":"RECRUITING · 1986","h":"ONLY IOWA STATE<br>AND TULSA CHASED HIM","sub":"OKLAHOMA AND NEBRASKA PASSED","src":"ESPN"}))
p(1,"Then an Oklahoma State assistant got a tip from an old coaching buddy in Wichita. When their assistant came to the house, Barry's dad, the Sooners fan, wouldn't shake his hand at first. Barry went anyway.",
  (None,{"k":"map","pins":["wichita","stillwater"],"line":["wichita","stillwater"],"label":"STILLWATER, OKLAHOMA","chip":"OKLAHOMA STATE","zoom":[468,338,3.0],"src":"ESPN"}),
  ("barry's",{"k":"headline","kick":"THE RECRUITING VISIT","h":"NO HANDSHAKE","sub":"DAD WAS A SOONERS FAN","src":"ESPN"}))
# 2 OKLAHOMA STATE
p(2,"Chapter two. Oklahoma State. And there was a problem. The starting running back was Thurman Thomas, another future Hall of Famer.",
  (None,{"k":"chapter","n":2,"name":"OKLAHOMA STATE","year":"1986–1988"}),
  ("there",{"k":"depth","kick":"OKLAHOMA STATE · RUNNING BACKS","labels":["RB1","RB2"],"rows":["THURMAN THOMAS · FUTURE HALL OF FAMER","BARRY SANDERS · EVERY THIRD SERIES"],"src":"ESPN"}))
p(2,"So for two years, Barry waited. He got about every third series, and he returned kicks. In nineteen eighty-seven, he led the whole country in kickoff return average.",
  (None,{"k":"stats","kick":"BARRY'S FIRST TWO YEARS","items":[[325,"1986 YDS"],[603,"1987 YDS"],[11,"RUSH TD"]],"src":"WIKIPEDIA"}),
  ("in",{"k":"count","kick":"1987 · NO. 1 IN THE NATION","n":31.6,"dec":1,"sub":"YARDS PER KICKOFF RETURN","src":"WIKIPEDIA"}))
p(2,"In nineteen eighty-seven at Nebraska, Oklahoma State lost thirty-five to nothing. Thomas ran for seven yards. Barry came in late and ran for sixty.",
  (None,{"k":"bars","kick":"1987 · AT NEBRASKA · LOST 35–0","items":[["THURMAN THOMAS",7],["BARRY SANDERS",60,1]],"dec":0,"src":"ESPN"}))
p(2,"Then Thomas left for the NFL. Nineteen eighty-eight, first game. Barry takes the opening kickoff, and goes a hundred and one yards. Touchdown.",
  (None,{"k":"play","id":3}))
p(2,"He ran for a hundred seventy-eight yards that day, too. And then it got silly.",
  (None,{"k":"count","kick":"1988 OPENER · VS MIAMI (OHIO)","n":178,"sub":"RUSH YDS · + A KICK RETURN TD","src":"ESPN"}))
p(2,"He never ran for fewer than a hundred fifty-four yards in a game all season.",
  (None,{"k":"count","kick":"1988 · HIS WORST GAME","n":154,"sub":"RUSHING YARDS · VS MISSOURI","src":"ESPN"}))
p(2,"Three hundred four against Tulsa. Three hundred twenty at Kansas State. Three hundred twelve against Kansas.",
  (None,{"k":"bars","kick":"1988 · RUSHING YARDS IN ONE GAME","items":[["VS TULSA",304,1],["AT KANSAS STATE",320,1],["VS KANSAS",312,1]],"atw":["three","three","three"],"dec":0,"src":"ESPN"}))
p(2,"At Nebraska, he ran for a hundred eighty-nine yards and four touchdowns. Oklahoma State scored forty-two points, the most any Tom Osborne team ever gave up. They still lost, sixty-three to forty-two.",
  (None,{"k":"stats","kick":"1988 · AT NEBRASKA","items":[[189,"BARRY YDS"],[4,"BARRY TD"],[42,"OSU POINTS"]],"src":"ESPN"}),
  ("they",{"k":"score","kick":"1988 · AT NEBRASKA","a":["NEBRASKA",63],"b":["OKLAHOMA ST",42],"note":"MOST EVER ALLOWED BY AN OSBORNE TEAM","src":"ESPN"}))
p(2,"Against Oklahoma, his dad's team, he made a defender miss and went sixty-seven yards for a touchdown.",
  (None,{"k":"play","id":2}))
p(2,"Oklahoma State still lost, thirty-one to twenty-eight. A potential winning touchdown pass got dropped with forty-three seconds left.",
  (None,{"k":"score","kick":"1988 · OKLAHOMA AT OKLAHOMA STATE","a":["OKLAHOMA",31],"b":["OKLAHOMA ST",28],"note":"BARRY: 215 YDS · 2 TD","src":"ESPN · WIKIPEDIA"}))
p(2,"The last regular season game was in Tokyo, Japan, against Texas Tech. Barry ran for three hundred thirty-two yards, and broke Marcus Allen's NCAA record for rushing yards in a season.",
  (None,{"k":"count","kick":"VS TEXAS TECH · TOKYO, JAPAN","n":332,"sub":"RUSHING YARDS","src":"ESPN"}),
  ("broke",{"k":"headline","kick":"NCAA RECORD","h":"BETTER THAN<br>MARCUS ALLEN","sub":"MOST RUSHING YARDS IN A SEASON","src":"ESPN"}))
p(2,"Final count: two thousand six hundred twenty-eight yards, and thirty-seven touchdowns. Four games over three hundred.",
  (None,{"k":"stats","kick":"1988 · OFFICIAL NCAA SEASON","items":[[2628,"RUSH YDS"],[37,"RUSH TD"],[4,"300-YD GAMES"]],"src":"WIKIPEDIA · ESPN"}))
p(2,"He won the Heisman Trophy with five hundred fifty-nine first-place votes. Second place got seventy.",
  (None,{"k":"bars","kick":"1988 HEISMAN · FIRST-PLACE VOTES","items":[["BARRY SANDERS",559,1],["RODNEY PEETE",70],["TROY AIKMAN",31]],"dec":0,"src":"WIKIPEDIA · ESPN"}))
p(2,"Then in the Holiday Bowl, against Wyoming, he added two hundred twenty-two yards and five touchdowns. In three quarters.",
  (None,{"k":"score","kick":"HOLIDAY BOWL · DEC 30, 1988","a":["OKLAHOMA ST",62],"b":["WYOMING",14],"note":"BARRY: 222 YDS · 5 TD · 3 QUARTERS","src":"WIKIPEDIA · ESPN"}))
# 3 DRAFT
p(2,"Oklahoma State finished ten and two, eleventh in the country. And Barry was a unanimous All-American.",
  (None,{"k":"score","kick":"1988 OKLAHOMA STATE","a":["WINS",10],"b":["LOSSES",2],"note":"NO. 11 IN THE AP POLL","src":"WIKIPEDIA"}),
  ("barry",{"k":"stamp","txt":"UNANIMOUS ALL-AMERICAN"}))
p(3,"Chapter three. The draft. Oklahoma State was put on NCAA probation, so Barry left school a year early.",
  (None,{"k":"chapter","n":3,"name":"THE DRAFT","year":"1989"}),
  ("oklahoma",{"k":"headline","kick":"JANUARY 1989","h":"OKLAHOMA STATE:<br>PROBATION","sub":"BARRY TURNS PRO AS A JUNIOR","src":"WIKIPEDIA"}))
p(3,"April, nineteen eighty-nine. Dallas takes Troy Aikman first. Green Bay takes Tony Mandarich second. And with the third pick, Detroit takes Barry Sanders.",
  (None,{"k":"draft","stage":1}))
p(3,"Right after him came Derrick Thomas, and Deion Sanders. Four future Hall of Famers in the first five picks.",
  (None,{"k":"draft","stage":2}))
p(3,"Then he held out all summer. He signed two days before the first game.",
  (None,{"k":"headline","kick":"SEPTEMBER 8, 1989","h":"SIGNED","sub":"TWO DAYS BEFORE THE OPENER","src":"WIKIPEDIA"}))
# 4 ROOKIE
p(4,"Chapter four. Rookie year. Week one, against the Phoenix Cardinals. His first NFL carry goes for eighteen yards.",
  (None,{"k":"chapter","n":4,"name":"ROOKIE","year":"1989"}),
  ("week",{"k":"play","id":4}))
p(4,"He only got nine carries that day, for seventy-one yards and a touchdown. The Lions started two and nine.",
  (None,{"k":"stats","kick":"NFL DEBUT · VS PHOENIX","items":[[9,"CARRIES"],[71,"YARDS"],[1,"TD"]],"src":"WIKIPEDIA"}),
  ("lions",{"k":"score","kick":"1989 LIONS · AFTER 11 GAMES","a":["WINS",2],"b":["LOSSES",9],"note":"THEN THEY WON THE LAST FIVE","src":"WIKIPEDIA"}))
p(4,"Later that year, at Green Bay, he carried it thirty times for a hundred eighty-four yards.",
  (None,{"k":"count","kick":"1989 · AT GREEN BAY","n":184,"sub":"YARDS ON 30 CARRIES","src":"WIKIPEDIA"}))
p(4,"Then they won their last five. Barry finished with fourteen hundred seventy yards. That was ten yards short of the rushing title.",
  (None,{"k":"bars","kick":"1989 · NFL RUSHING LEADERS","items":[["CHRISTIAN OKOYE",1480],["BARRY SANDERS",1470,1]],"dec":0,"src":"WIKIPEDIA"}))
p(4,"He was Rookie of the Year anyway. And the next season, he won that rushing title, with thirteen hundred four yards.",
  (None,{"k":"headline","kick":"1989","h":"ROOKIE OF<br>THE YEAR","sub":"DETROIT LIONS · NO. 20","src":"WIKIPEDIA"}),
  ("next",{"k":"count","kick":"1990 · NO. 1 IN THE NFL","n":1304,"sub":"RUSHING YARDS","src":"PROFOOTBALLHOF.COM"}))
# 5 THE PEAK YEARS
p(5,"Chapter five. The Lions. In nineteen ninety-one, Detroit went twelve and four, and won the division.",
  (None,{"k":"chapter","n":5,"name":"THE LIONS","year":"1990–1996"}),
  ("in",{"k":"score","kick":"1991 DETROIT LIONS","a":["WINS",12],"b":["LOSSES",4],"note":"NFC CENTRAL CHAMPIONS","src":"WIKIPEDIA"}))
p(5,"In the playoffs, they crushed Dallas. Fourth quarter, Barry takes it forty-seven yards. Touchdown.",
  (None,{"k":"play","id":5}))
p(5,"Thirty-eight to six. It's the only playoff win of his career. A week later, Washington beat them forty-one to ten.",
  (None,{"k":"score","kick":"DIVISIONAL ROUND · JAN 5, 1992","a":["LIONS",38],"b":["COWBOYS",6],"note":"HIS ONLY PLAYOFF WIN","src":"WIKIPEDIA"}),
  ("week",{"k":"score","kick":"NFC CHAMPIONSHIP · JAN 12, 1992","a":["WASHINGTON",41],"b":["LIONS",10],"note":"BARRY: 11 CARRIES · 44 YDS","src":"WIKIPEDIA"}))
p(5,"He also lost the ninety-one rushing title by fifteen yards. Emmitt Smith had fifteen sixty-three. Barry had fifteen forty-eight.",
  (None,{"k":"bars","kick":"1991 · NFL RUSHING LEADERS","items":[["EMMITT SMITH",1563],["BARRY SANDERS",1548,1]],"at":[0,0.1],"dec":0,"src":"WIKIPEDIA"}))
p(5,"In ninety-three he played only eleven games, and the Lions still won the division. Then they lost a wild card game to Green Bay, twenty-eight to twenty-four.",
  (None,{"k":"score","kick":"WILD CARD · 1993 SEASON","a":["PACKERS",28],"b":["LIONS",24],"note":"BARRY PLAYED 11 GAMES THAT YEAR","src":"WIKIPEDIA"}))
p(5,"Barry was the whole show. In nineteen ninety-four, against New England, he spun past two defenders on a thirty-nine yard touchdown.",
  (None,{"k":"play","id":8}))
p(5,"That year he ran for eighteen hundred eighty-three yards, the most in the NFL. Two hundred thirty-seven of them came in one game, against Tampa Bay. A Lions record.",
  (None,{"k":"count","kick":"1994 · NO. 1 IN THE NFL","n":1883,"sub":"RUSHING YARDS","src":"PROFOOTBALLHOF.COM"}),
  ("two",{"k":"count","kick":"NOV 13, 1994 · VS TAMPA BAY","n":237,"sub":"YARDS · A LIONS RECORD","src":"WIKIPEDIA"}))
p(5,"He was named Offensive Player of the Year for that season.",
  (None,{"k":"headline","kick":"1994","h":"OFFENSIVE PLAYER<br>OF THE YEAR","sub":"1,883 RUSHING YARDS","src":"WIKIPEDIA"}))
p(5,"Then in the playoffs, at Green Bay, the Packers held him to minus one yard. The Lions lost, sixteen to twelve.",
  (None,{"k":"count","kick":"WILD CARD · AT GREEN BAY","n":-1,"sub":"RUSHING YARDS","src":"WIKIPEDIA"}),
  ("lions",{"k":"score","kick":"WILD CARD · 1994 SEASON","a":["PACKERS",16],"b":["LIONS",12],"note":"AT GREEN BAY","src":"WIKIPEDIA"}))
p(5,"Fifteen hundred yards in ninety-five. Fifteen fifty-three, and another rushing title, in ninety-six. Every season, a thousand yards and a Pro Bowl.",
  (None,{"k":"bars","kick":"BARRY SANDERS · RUSHING YARDS","items":[["1990",1304],["1991",1548],["1992",1352],["1993",1115],["1994",1883,1],["1995",1500],["1996",1553,1]],"at":[0,0,0,0,0,0,0],"dec":0,"src":"PROFOOTBALLHOF.COM"}))
# 6 1997
p(5,"From ninety-four to ninety-seven he ran for fifteen hundred yards or more four years in a row. No other back has done that. And in the playoffs? In ninety-five, they lost at Philadelphia, fifty-eight to thirty-seven.",
  (None,{"k":"count","kick":"1994–1997 · ONLY BACK TO DO IT","n":4,"sub":"STRAIGHT 1,500-YARD SEASONS","src":"PROFOOTBALLHOF.COM"}),
  ("in",{"k":"score","kick":"WILD CARD · 1995 SEASON","a":["EAGLES",58],"b":["LIONS",37],"note":"AT PHILADELPHIA","src":"WIKIPEDIA"}))
p(6,"Chapter six. Nineteen ninety-seven. And it started badly. Thirty-three yards in the opener. Twenty in week two.",
  (None,{"k":"chapter","n":6,"name":"2,053","year":"1997"}),
  ("thirty-three",{"k":"bars","kick":"1997 · FIRST TWO GAMES","items":[["WEEK 1",33],["WEEK 2",20]],"dec":0,"src":"DETROITLIONS.COM"}))
p(6,"Then he ran for over a hundred yards in fourteen straight games. That's an NFL record.",
  (None,{"k":"count","kick":"1997 · NFL RECORD","n":14,"sub":"STRAIGHT 100-YARD GAMES","src":"DETROITLIONS.COM"}))
p(6,"Two hundred fifteen against Tampa Bay. Two hundred sixteen against Indianapolis. And three runs of eighty yards or more in one season. No running back had ever done that.",
  (None,{"k":"bars","kick":"1997 · HIS BIGGEST GAMES","items":[["VS TAMPA BAY",215,1],["VS INDIANAPOLIS",216,1]],"atw":["two","two"],"dec":0,"src":"DETROITLIONS.COM"}),
  ("three",{"k":"count","kick":"1997 · A FIRST FOR A RUNNING BACK","n":3,"sub":"RUNS OF 80+ YARDS","src":"WIKIPEDIA"}))
p(6,"Last game, against the Jets. He needs one hundred thirty-one yards for two thousand. After twelve carries, he has twenty-three.",
  (None,{"k":"headline","kick":"DEC 21, 1997 · VS JETS","h":"NEEDS 131","sub":"FOR 2,000 YARDS","src":"DETROITLIONS.COM"}),
  ("after",{"k":"count","kick":"FIRST 12 CARRIES","n":23,"sub":"YARDS","src":"DETROITLIONS.COM"}))
p(6,"Then a forty-seven yard run, on the last play of the third quarter. Then he gets to two thousand, on a two yard run, with about two minutes left.",
  (None,{"k":"count","kick":"LAST PLAY OF THE 3RD QUARTER","n":47,"sub":"YARD RUN","src":"DETROITLIONS.COM"}),
  ("he",{"k":"fieldyds","kick":"4TH QUARTER · ABOUT 2 MINUTES LEFT","n":2000,"sub":"SEASON RUSHING YARDS","src":"ESPN"}))
p(6,"Next play. Second and eight, from his own forty-four. Handoff to Sanders, and he's gone. Fifty-three yards, down to the Jets' three.",
  (None,{"k":"play","id":6}))
p(6,"By the end of the fourth quarter alone, he had run for a hundred fourteen yards on ten carries, including the fifteen yard touchdown that put the Lions up.",
  (None,{"k":"stats","kick":"VS JETS · 4TH QUARTER ONLY","items":[[114,"YARDS"],[10,"CARRIES"],[15,"YD TD RUN"]],"src":"DETROITLIONS.COM"}))
p(6,"Two thousand fifty-three yards. In nineteen ninety-seven, only the third man ever to run for two thousand in a season.",
  (None,{"k":"count","kick":"1997 · RUSHING YARDS","n":2053,"sub":"THIRD EVER TO RUN FOR 2,000 · IN 1997","src":"PROFOOTBALLHOF.COM · WIKIPEDIA"}))
p(6,"Barry said it was thrilling, exciting, and kind of humbling. And Eric Dickerson told him, welcome to the club.",
  (None,{"k":"quote","q":"Thrilling, exciting, kind of humbling.","who":"BARRY SANDERS, DEC 21, 1997","src":"ESPN"}))
p(6,"Then the Lions just knelt on it three times. Thirteen to ten, and a playoff spot.",
  (None,{"k":"score","kick":"DEC 21, 1997 · FINAL","a":["LIONS",13],"b":["JETS",10],"note":"BARRY: 23 CARRIES · 184 YDS","src":"ESPN · DETROITLIONS.COM"}))
p(6,"His linemen carried him off on their shoulders. And tackle Ray Roberts said of that fifty-three yarder, it was the most non-Barry run ever.",
  (None,{"k":"quote","q":"The most non-Barry run ever.","who":"RAY ROBERTS, LIONS OFFENSIVE TACKLE","src":"ESPN"}))
p(6,"He shared the MVP with Brett Favre. Then the Lions lost in the first round of the playoffs again, at Tampa Bay.",
  (None,{"k":"headline","kick":"1997 NFL MVP","h":"SHARED WITH<br>BRETT FAVRE","sub":"LOST THE WILD CARD AT TAMPA BAY, 20–10","src":"PROFOOTBALLHOF.COM · WIKIPEDIA"}))
# 7 THE EXIT
p(7,"Chapter seven. The exit. In ninety-eight, Barry ran for fourteen hundred ninety-one yards. The Lions went five and eleven.",
  (None,{"k":"chapter","n":7,"name":"THE EXIT","year":"1998–1999"}),
  ("in",{"k":"score","kick":"1998 DETROIT LIONS","a":["WINS",5],"b":["LOSSES",11],"note":"BARRY: 1,491 RUSHING YARDS","src":"PROFOOTBALLHOF.COM · WIKIPEDIA"}))
p(7,"His last game was at Baltimore, on December twenty-seventh, nineteen ninety-eight. Twenty-eight years ago today. His last three carries went for minus two, minus five, and minus one.",
  (None,{"k":"headline","kick":"DEC 27, 1998 · AT BALTIMORE","h":"THE LAST GAME","sub":"28 YEARS AGO TODAY","src":"YAHOO SPORTS"}),
  ("his",{"k":"play","id":7}))
p(7,"He later said he cried on the sideline that day, because he knew it was over.",
  (None,{"k":"headline","kick":"RAVENS 19 · LIONS 10","h":"HE KNEW","sub":"19 CARRIES · 41 YARDS","src":"ESPN · YAHOO SPORTS"}))
p(7,"The Lions had gone five and eleven in two of his last three seasons.",
  (None,{"k":"stats","kick":"LIONS WINS · HIS LAST 3 SEASONS","items":[[5,"1996"],[9,"1997"],[5,"1998"]],"src":"WIKIPEDIA"}))
p(7,"In late July, nineteen ninety-nine, the day before training camp, he faxed a statement to his hometown paper, the Wichita Eagle. He was retiring. He was thirty-one.",
  (None,{"k":"map","pins":["wichita","detroit"],"line":["detroit","wichita"],"label":"THE WICHITA EAGLE","chip":"RETIRED BY FAX · JULY 1999","zoom":[590,260,1.6],"src":"WIKIPEDIA"}))
p(7,"When a reporter found him at home, he said it plainly. That is it. I am done. His statement didn't blame anyone. He said he didn't want to take shots at people as he left.",
  (None,{"k":"quote","q":"That is it. I am done.","who":"BARRY SANDERS, 1999","src":"CBS NEWS"}),
  ("his",{"k":"headline","kick":"THE STATEMENT","h":"NO SHOTS","sub":"HE BLAMED NO ONE · THEN","src":"ESPN"}))
p(7,"He was fourteen hundred fifty-seven yards behind Walter Payton's career record. That is less than he averaged in a season.",
  (None,{"k":"bars","kick":"NFL CAREER RUSHING RECORD · 1999","items":[["WALTER PAYTON",16726],["BARRY SANDERS",15269,1]],"dec":0,"tag":"1,457 YARDS SHORT","src":"PROFOOTBALLHOF.COM"}),
  ("less",{"k":"count","kick":"BARRY'S AVERAGE SEASON","n":1527,"sub":"15,269 YARDS ÷ 10 SEASONS","src":"PROFOOTBALLHOF.COM"}))
p(7,"Why? In his book, he wrote that the front office letting good players go, and not caring about winning, slammed him harder than any linebacker ever hit him.",
  (None,{"k":"quote","q":"Slammed me harder than any linebacker had ever hit me in my entire career.","who":"BARRY SANDERS, \"NOW YOU SEE HIM\" (2003)","src":"ESPN"}))
# 8 NOW
p(8,"Chapter eight. After. He went into the Pro Football Hall of Fame in two thousand four. The Lions retired number twenty.",
  (None,{"k":"chapter","n":8,"name":"AFTER","year":"2004–TODAY"}),
  ("he",{"k":"headline","kick":"CLASS OF 2004","h":"HALL OF FAME","sub":"LIONS RETIRE NO. 20","src":"PROFOOTBALLHOF.COM · WIKIPEDIA"}))
p(8,"In twenty seventeen, he came back to the Lions as a team ambassador. And in twenty twenty-three, they put up a bronze statue of him outside Ford Field.",
  (None,{"k":"headline","kick":"FORD FIELD · 2023","h":"THE STATUE","sub":"TEAM AMBASSADOR SINCE 2017","src":"WIKIPEDIA"}))
p(8,"Final numbers: fifteen thousand two hundred sixty-nine yards. Ninety-nine rushing touchdowns. Five yards a carry. A thousand yards in all ten seasons, the first running back ever to do that.",
  (None,{"k":"stats","kick":"BARRY SANDERS · CAREER","items":[[15269,"RUSH YDS"],[99,"RUSH TD"],[5.0,"PER CARRY",1]],"src":"PROFOOTBALLHOF.COM"}),
  ("a",{"k":"count","kick":"FIRST RB EVER","n":10,"sub":"1,000-YARD SEASONS IN 10 SEASONS","src":"PROFOOTBALLHOF.COM"}))
p(8,"In twenty thirteen, fans voted him onto the cover of Madden. And in twenty twenty-three, a documentary about his walk-away came out, called Bye Bye Barry.",
  (None,{"k":"headline","kick":"2013","h":"MADDEN COVER","sub":"VOTED IN BY FANS","src":"WIKIPEDIA"}),
  ("and",{"k":"headline","kick":"PRIME VIDEO · 2023","h":"BYE BYE BARRY","sub":"THE DOCUMENTARY","src":"WIKIPEDIA"}))
p(8,"His two thousand fifty-three is still fourth on the all-time list, behind Eric Dickerson, Adrian Peterson, and Jamal Lewis.",
  (None,{"k":"bars","kick":"MOST RUSHING YARDS IN A SEASON","items":[["ERIC DICKERSON · 1984",2105],["ADRIAN PETERSON · 2012",2097],["JAMAL LEWIS · 2003",2066],["BARRY SANDERS · 1997",2053,1]],"dec":0,"src":"WIKIPEDIA"}))
# 9 VERDICT
p(8,"And this month, Jahmyr Gibbs became only the second Lion ever with two thousand yards from scrimmage in a season. The other one is Barry.",
  (None,{"k":"headline","kick":"DECEMBER 2026","h":"2,000 FROM SCRIMMAGE","sub":"LIONS EVER: BARRY SANDERS · JAHMYR GIBBS","src":"BLEACHER REPORT"}))
p(9,"Chapter nine. The verdict. The case for the greatest exit: ten seasons, ten Pro Bowls, a thousand yards in all ten seasons. Four rushing titles. He left healthy, and on top.",
  (None,{"k":"chapter","n":9,"name":"THE VERDICT","year":"EXIT OR WHAT-IF?"}),
  ("the",{"k":"vs","l":"GREATEST EXIT","r":"BIGGEST WHAT-IF","li":["10 SEASONS","10 PRO BOWLS","10 × 1,000 YARDS","4 RUSHING TITLES"],"ri":[],"keepR":0}))
p(9,"Walter Payton piled up his sixteen thousand seven hundred twenty-six over thirteen seasons. Barry played ten.",
  (None,{"k":"bars","kick":"SEASONS PLAYED","items":[["WALTER PAYTON",13],["BARRY SANDERS",10,1]],"dec":0,"src":"PROFOOTBALLHOF.COM"}))
p(9,"The case for the what-if: one playoff win. Fourteen hundred fifty-seven yards from the record. And a year and a half after a two thousand yard season.",
  (None,{"k":"vs","l":"GREATEST EXIT","r":"BIGGEST WHAT-IF","li":["10 SEASONS","10 PRO BOWLS","10 × 1,000 YARDS","4 RUSHING TITLES"],"ri":["1 PLAYOFF WIN","1,457 YDS SHORT","18 MONTHS AFTER 2,053"],"keepL":1}))
p(9,"Our take: greatest exit. He didn't need Payton's record to be the best runner most of us have ever seen.",
  (None,{"k":"vs","l":"GREATEST EXIT","r":"BIGGEST WHAT-IF","li":["10 SEASONS","10 PRO BOWLS","10 × 1,000 YARDS","4 RUSHING TITLES"],"ri":["1 PLAYOFF WIN","1,457 YDS SHORT","18 MONTHS AFTER 2,053"],"keep":1,"win":"l","winDelay":0.6}),
  ("he",{"k":"stamp","txt":"OUR TAKE: GREATEST EXIT"}))
p(9,"So, was Barry right to walk away? Comment exit, or what-if.",
  (None,{"k":"debate","a":"EXIT","b":"WHAT-IF"}))
p(9,"Follow for more.",(None,{"k":"end"}))
s={"brand":"BENCHWARMER","date":"2026-12-27","slot":"long","pillar":"HISTORY","name":"Barry Sanders",
 "title":"Barry Sanders: 1,457 Yards From the Record, He Quit. Greatest Exit or Biggest What-If?",
 "hook":"Fourth quarter, 1997. Barry Sanders already has 2,000 yards this season. Second and eight... handoff to Sanders, and he's",
 "paras":P,"lines":[x["t"] for x in P],"narration":" ".join(x["t"] for x in P)}
json.dump(s,open('script_draft.json','w'),indent=1)
print(len(P),'paras',len(s['narration'].split()),'words')
