import json
P=[]
def p(ch,t,*b): P.append({"ch":ch,"t":t,"b":[list(x) for x in b]})
# 0 COLD OPEN
p(0,"Brady's Patriots lost twice to a five hundred quarterback. Third and five, a minute fifteen left in the Super Bowl. Eli Manning slips out of a collapsing pocket, and throws it deep. David Tyree catches it against his helmet.",
  (None,{"k":"play","id":10}),
  (None,{"k":"chip","txt":"BEAT BRADY TWICE · 117-117 AS A STARTER","big":1}),
  ("third",{"k":"chip","txt":"SUPER BOWL XLII · FEB 3, 2008"}),
  ("helmet",{"k":"chip","txt":"THE HELMET CATCH"}))
p(0,"Four plays later, the Giants win. And eighteen and oh is gone.",
  (None,{"k":"score","kick":"SUPER BOWL XLII · FINAL","a":["GIANTS",17],"b":["PATRIOTS",14],"note":"GLENDALE, ARIZONA · FEB 3, 2008","src":"NFL.COM"}),
  ("eighteen",{"k":"stamp","txt":"18-0 → 18-1"}))
p(0,"Is Eli Manning a Hall of Famer? Or was he a coin flip quarterback with two great nights?",
  (None,{"k":"question","q":"HALL OF FAMER,<br>OR TWO GREAT NIGHTS?"}))
p(0,"Eli Manning was the MVP of both of those Super Bowls. He also threw two hundred forty-four interceptions. And his record as a starter? A hundred seventeen wins, a hundred seventeen losses.",
  (None,{"k":"count","kick":"ELI MANNING · SUPER BOWL MVP","n":2,"sub":"XLII + XLVI","src":"NFL.COM"}),
  ("he",{"k":"count","kick":"CAREER INTERCEPTIONS","n":244,"sub":"16 SEASONS · ALL WITH THE GIANTS","src":"GIANTS.COM"}),
  ("record",{"k":"score","kick":"RECORD AS A STARTER","a":["WINS",117],"b":["LOSSES",117],"note":"REGULAR SEASON · 2004–2019","src":"GIANTS.COM"}))
p(0,"Hall of Fame voters have already passed on him twice. And in the next few days, the list gets cut again.",
  (None,{"k":"headline","kick":"HALL OF FAME · CLASS OF 2027","h":"25 LEFT. 13 NEXT.","sub":"ELI IS STILL IN","src":"PROFOOTBALLHOF.COM"}))
p(0,"Stay to the end for our answer.",
  (None,{"k":"vs","l":"HALL OF FAMER","r":"TWO GREAT NIGHTS","li":[],"ri":[]}),
  ("stay",{"k":"stamp","txt":"ANSWER AT THE END"}))
p(0,"This is Eli Manning. From birth to the NFL.",
  (None,{"k":"title","name":"ELI MANNING","sub":"FROM BIRTH TO THE NFL"}))
# 1 BORN
p(1,"Chapter one. Elisha Nelson Manning was born on January third, nineteen eighty-one, in New Orleans.",
  (None,{"k":"chapter","n":1,"name":"BORN","year":"1981"}),
  ("elisha",{"k":"map","pins":["neworleans"],"label":"NEW ORLEANS, LOUISIANA","chip":"BORN JAN 3, 1981","zoom":[609,498,3.0],"src":"ESPN"}))
p(1,"He was the youngest of three boys. His dad, Archie, was the quarterback of the New Orleans Saints.",
  (None,{"k":"ranks","kick":"THE MANNING BROTHERS","items":["COOPER","PEYTON","ELI · THE YOUNGEST"],"src":"EBSCO RESEARCH STARTERS"}),
  ("his",{"k":"headline","kick":"DAD · ARCHIE MANNING","h":"SAINTS QUARTERBACK","sub":"NEW ORLEANS · 1971–1982","src":"SAINTS HALL OF FAME"}))
p(1,"His big brother, Peyton, was the first pick of the nineteen ninety-eight draft. So Eli grew up as the little brother. Of everybody.",
  (None,{"k":"headline","kick":"BROTHER · PEYTON MANNING","h":"NO. 1 PICK · 1998","sub":"INDIANAPOLIS COLTS","src":"PROFOOTBALLHOF.COM"}),
  ("little",{"k":"stamp","txt":"THE LITTLE BROTHER"}))
p(1,"Peyton is already in the Hall of Fame. He got in on his first try, in twenty twenty-one. Eli is still waiting.",
  (None,{"k":"headline","kick":"PEYTON MANNING · CLASS OF 2021","h":"HALL OF FAME · FIRST BALLOT","sub":"ELI: STILL WAITING","src":"PROFOOTBALLHOF.COM · YAHOO SPORTS"}))
p(1,"He played high school football at Isidore Newman, in New Orleans.",
  (None,{"k":"map","pins":["neworleans"],"label":"ISIDORE NEWMAN SCHOOL","chip":"NEW ORLEANS","zoom":[609,498,4.0],"src":"EBSCO RESEARCH STARTERS"}))
p(1,"He left with the school record for career passing yards. More than seven thousand.",
  (None,{"k":"fieldyds","kick":"ISIDORE NEWMAN · SCHOOL RECORD","n":7000,"suf":"+","sub":"CAREER PASSING YARDS","src":"SPORTS ILLUSTRATED"}))
p(1,"That yardage record stood for more than twenty years, until his nephew, Arch Manning, broke it.",
  (None,{"k":"headline","kick":"2022","h":"ARCH BREAKS IT","sub":"ELI'S NEPHEW","src":"SPORTS ILLUSTRATED"}))
p(1,"And for college, he picked his dad's school. Ole Miss.",
  (None,{"k":"map","pins":["neworleans","oxford"],"line":["neworleans","oxford"],"label":"OXFORD, MISSISSIPPI","chip":"OLE MISS","zoom":[611,446,2.4],"src":"MISSISSIPPI ENCYCLOPEDIA"}))
# 2 OLE MISS
p(2,"Chapter two. Ole Miss. In two thousand one, his first year as the starter, he threw for nearly three thousand yards and thirty-one touchdowns.",
  (None,{"k":"chapter","n":2,"name":"OLE MISS","year":"2000–2003"}),
  ("in",{"k":"stats","kick":"OLE MISS · 2001","items":[[2948,"PASS YDS"],[31,"PASS TD"],[9,"INT"]],"src":"SPORTS-REFERENCE"}))
p(2,"That year, against Arkansas, he threw six touchdowns. And still lost, fifty-eight to fifty-six. In seven overtimes.",
  (None,{"k":"count","kick":"ARKANSAS AT OLE MISS · 2001","n":6,"sub":"TOUCHDOWN PASSES","src":"OLEMISSSPORTS.COM"}),
  ("still",{"k":"score","kick":"FINAL · 7 OVERTIMES","a":["ARKANSAS",58],"b":["OLE MISS",56],"note":"OXFORD, MISS. · NOV 3, 2001","src":"ESPN"}))
p(2,"The next year, he led Ole Miss to a bowl win over Nebraska. Twenty-seven to twenty-three, in the Independence Bowl.",
  (None,{"k":"score","kick":"2002 INDEPENDENCE BOWL","a":["OLE MISS",27],"b":["NEBRASKA",23],"note":"DEC 27, 2002","src":"ESPN"}))
p(2,"In two thousand three, his senior year, Ole Miss went ten and three, and beat Oklahoma State in the Cotton Bowl.",
  (None,{"k":"headline","kick":"OLE MISS · 2003","h":"10–3","sub":"HIS SENIOR SEASON","src":"OLEMISSSPORTS.COM"}),
  ("beat",{"k":"score","kick":"2004 COTTON BOWL","a":["OLE MISS",31],"b":["OKLAHOMA ST",28],"note":"ELI: 2 TD PASSES + 1 TD RUN","src":"OLEMISSSPORTS.COM"}))
p(2,"His first touchdown that day: first and ten from the Oklahoma State sixteen. Eli fires it across the middle to Tremaine Turner. Touchdown.",
  (None,{"k":"play","id":5}))
p(2,"He won the Maxwell Award, as the best player in college football. And he finished third for the Heisman.",
  (None,{"k":"headline","kick":"2003 · MAXWELL AWARD","h":"COLLEGE FOOTBALL'S BEST","sub":"+ JOHNNY UNITAS GOLDEN ARM","src":"OLEMISSSPORTS.COM"}),
  ("third",{"k":"ranks","nums":True,"kick":"2003 HEISMAN TROPHY","items":["JASON WHITE · OKLAHOMA","LARRY FITZGERALD · PITT","ELI MANNING · OLE MISS"],"src":"HEISMAN.COM"}))
p(2,"He left Ole Miss with more than ten thousand passing yards. And everybody knew where he'd go in the draft. First.",
  (None,{"k":"stats","kick":"OLE MISS · CAREER","items":[[10119,"PASS YDS"],[81,"PASS TD"]],"src":"OLEMISSSPORTS.COM"}),
  ("first",{"k":"stamp","txt":"NO. 1 PICK?"}))
# 3 THE DRAFT
p(3,"Chapter three. The draft. There was one problem. The team with the first pick was San Diego. And Eli did not want to play there.",
  (None,{"k":"chapter","n":3,"name":"THE DRAFT","year":"APRIL 24, 2004"}),
  ("san",{"k":"map","pins":["oxford","sandiego"],"line":["oxford","sandiego"],"label":"SAN DIEGO CHARGERS","chip":"OWNED THE NO. 1 PICK","zoom":[350,390,1.3],"src":"CBS SPORTSLINE"}))
p(3,"His camp told the Chargers, if you pick him, he'll sit out the season and go back into the next draft.",
  (None,{"k":"headline","kick":"BEFORE THE DRAFT","h":"HE'D SIT OUT","sub":"THE MESSAGE TO SAN DIEGO, PER CBS","src":"CBS SPORTSLINE"}))
p(3,"San Diego took him first anyway.",
  (None,{"k":"ranks","nums":True,"kick":"2004 NFL DRAFT · ROUND 1","items":["ELI MANNING · SAN DIEGO","ROBERT GALLERY · OAKLAND","LARRY FITZGERALD · ARIZONA","PHILIP RIVERS · NY GIANTS"],"src":"ESPN"}))
p(3,"Later that day, the trade. The Giants sent the fourth pick, Philip Rivers, plus three more draft picks to San Diego. And Eli was a Giant.",
  (None,{"k":"headline","kick":"THE TRADE · GIANTS SEND SAN DIEGO","h":"RIVERS + 3 PICKS","sub":"2004 3RD · 2005 1ST · 2005 5TH","src":"CBS SPORTSLINE"}),
  ("picks",{"k":"map","pins":["sandiego","eastrutherford"],"line":["sandiego","eastrutherford"],"label":"NEW YORK GIANTS","chip":"EAST RUTHERFORD, N.J.","zoom":[480,300,1.0],"src":"CBS SPORTSLINE"}))
p(3,"San Diego used one of those picks on pass rusher Shawne Merriman. And Rivers became a star. So the Giants needed Eli to be great.",
  (None,{"k":"headline","kick":"THE OTHER SIDE OF THE TRADE","h":"RIVERS + MERRIMAN","sub":"MERRIMAN: THE 2005 FIRST-ROUND PICK","src":"SPORTS ILLUSTRATED"}))
# 4 EARLY YEARS
p(4,"Chapter four. He wasn't great. Not at first. The Giants opened his rookie season with Kurt Warner at quarterback.",
  (None,{"k":"chapter","n":4,"name":"ROOKIE","year":"2004–2006"}),
  ("giants",{"k":"depth","kick":"GIANTS QB · WEEK 1, 2004","rows":["KURT WARNER","ELI MANNING"],"src":"ESPN"}))
p(4,"Eli came off the bench in week one, and went three for nine.",
  (None,{"k":"stats","kick":"WEEK 1, 2004 · ELI OFF THE BENCH","items":[[3,"COMPLETIONS"],[9,"ATTEMPTS"],[66,"PASS YDS"]],"src":"ESPN"}))
p(4,"He made his first start in November of his rookie year, against Atlanta.",
  (None,{"k":"headline","kick":"NOV 21, 2004 · VS ATLANTA","h":"FIRST START","sub":"GIANTS STADIUM","src":"GIANTS.COM"}))
p(4,"As a rookie starter, he won one game and lost six. Six touchdowns. Nine interceptions.",
  (None,{"k":"score","kick":"2004 · ELI AS A STARTER","a":["WINS",1],"b":["LOSSES",6],"note":"6 TD · 9 INT","src":"ESPN"}))
p(4,"In two thousand five, his first full season as the starter, the Giants went eleven and five.",
  (None,{"k":"headline","kick":"2005 GIANTS","h":"11–5","sub":"ELI'S FIRST FULL SEASON","src":"ESPN"}))
p(4,"That October, Denver led by thirteen early in the fourth quarter. Then Eli brought them back. Third and goal from the two. Ten seconds on the clock. Amani Toomer, cutting across the end zone. Touchdown.",
  (None,{"k":"play","id":6}))
p(4,"Giants twenty-four, Broncos twenty-three.",
  (None,{"k":"score","kick":"OCT 23, 2005 · GIANTS STADIUM","a":["GIANTS",24],"b":["BRONCOS",23],"note":"TD WITH 5 SECONDS LEFT","src":"NFL.COM · UPI"}))
p(4,"But his first playoff game, that season, was a twenty-three to nothing loss to Carolina. He threw three interceptions.",
  (None,{"k":"score","kick":"2005 WILD CARD · JAN 8, 2006","a":["PANTHERS",23],"b":["GIANTS",0],"note":"ELI: 3 INTERCEPTIONS","src":"ESPN"}))
p(4,"Through all of it, he started every single week. That streak would not end for thirteen years.",
  (None,{"k":"count","kick":"CONSECUTIVE STARTS · BEGAN NOV 21, 2004","n":210,"sub":"IN A ROW · REGULAR SEASON","src":"GIANTS.COM"}))
# 5 SUPER BOWL XLII
p(5,"Chapter five. Twenty oh seven. The Giants went ten and six, and got in as a wild card.",
  (None,{"k":"chapter","n":5,"name":"THE RUN","year":"2007"}),
  ("giants",{"k":"headline","kick":"2007 GIANTS","h":"10–6 · WILD CARD","sub":"EVERY PLAYOFF GAME ON THE ROAD","src":"PROFOOTBALLHOF.COM · ESPN"}))
p(5,"They beat Tampa Bay on the road. They won at Dallas. Then they won at Green Bay, in overtime, in the cold.",
  (None,{"k":"ranks","kick":"2007 PLAYOFFS · ALL ON THE ROAD","items":["WON AT TAMPA BAY · 24–14","WON AT DALLAS · 21–17","WON AT GREEN BAY · 23–20 OT"],"src":"ESPN"}))
p(5,"At Dallas, he completed twelve of eighteen passes, with two touchdowns and no interceptions.",
  (None,{"k":"stats","kick":"2007 DIVISIONAL · AT DALLAS · ELI","items":[[12,"COMPLETIONS"],[18,"ATTEMPTS"],[2,"PASS TD"]],"src":"ESPN"}),
  ("no",{"k":"stamp","txt":"0 INTERCEPTIONS"}))
p(5,"Which set up the Super Bowl against New England. The Patriots were eighteen and oh.",
  (None,{"k":"count","kick":"NEW ENGLAND · 2007","n":18,"sub":"WINS · ZERO LOSSES","suf":"-0","src":"NFL.COM"}))
p(5,"With under three minutes left, Randy Moss scored, and New England led fourteen to ten. The Giants got the ball at their own seventeen.",
  (None,{"k":"score","kick":"SUPER BOWL XLII · Q4 · 2:42 LEFT","a":["PATRIOTS",14],"b":["GIANTS",10],"note":"GIANTS BALL AT THEIR OWN 17","src":"NFL.COM"}))
p(5,"They needed eighty-three yards, with two minutes and thirty-nine seconds to go.",
  (None,{"k":"count","kick":"SUPER BOWL XLII · THE FINAL DRIVE","n":83,"sub":"YARDS TO GO · 2:39 LEFT","src":"NFL.COM"}))
p(5,"Then, on third and five, the escape. And the Helmet Catch. Thirty-two yards.",
  (None,{"k":"play","id":1}))
p(5,"Four plays later, Eli found Plaxico Burress. Thirteen yards. Touchdown, with thirty-five seconds left.",
  (None,{"k":"play","id":2}))
p(5,"Giants seventeen, Patriots fourteen. Eli was the Super Bowl MVP.",
  (None,{"k":"stats","kick":"SUPER BOWL XLII · ELI MANNING · MVP","items":[[255,"PASS YDS"],[2,"PASS TD"],[1,"INT"]],"src":"PRO-FOOTBALL-REFERENCE"}))
# 6 SUPER BOWL XLVI
p(6,"Chapter six. The peak. The next year, the Giants went twelve and four. Then they lost their first playoff game, at home, to Philadelphia.",
  (None,{"k":"chapter","n":6,"name":"THE PEAK","year":"2008–2011"}),
  ("next",{"k":"headline","kick":"2008 GIANTS","h":"12–4","sub":"ELI: 3,238 YDS · 21 TD · 10 INT","src":"NFL.COM · ESPN"}),
  ("lost",{"k":"score","kick":"2008 DIVISIONAL · JAN 11, 2009","a":["EAGLES",23],"b":["GIANTS",11],"note":"AT GIANTS STADIUM","src":"ESPN"}))
p(6,"In two thousand nine, they went eight and eight. In two thousand ten, ten and six, and no playoffs either year. Eli threw for over four thousand yards both times.",
  (None,{"k":"bars","kick":"GIANTS WINS · REGULAR SEASON","items":[["2008 · PLAYOFFS",12,1],["2009 · NO PLAYOFFS",8],["2010 · NO PLAYOFFS",10]],"dec":0,"src":"ESPN"}),
  ("eli",{"k":"stats","kick":"ELI MANNING · PASSING YARDS","items":[[4021,"2009"],[4002,"2010"]],"src":"NFL.COM"}))
p(6,"Then came twenty eleven. Arguably his best season. Four thousand, nine hundred thirty-three passing yards, a Giants record.",
  (None,{"k":"count","kick":"2011 · GIANTS FRANCHISE RECORD","n":4933,"sub":"PASSING YARDS","src":"PROFOOTBALLHOF.COM"}))
p(6,"And fifteen touchdown passes in fourth quarters. At the time, an NFL record.",
  (None,{"k":"bars","kick":"MOST 4TH-QUARTER TD PASSES · ONE SEASON","items":[["ELI MANNING · 2011",15,1],["PEYTON MANNING · 2002",14],["JOHNNY UNITAS · 1959",14]],"dec":0,"tag":"NFL RECORD AT THE TIME","src":"GIANTS.COM"}))
p(6,"The Giants went just nine and seven. And again, they got hot. And again, the Super Bowl was against New England.",
  (None,{"k":"headline","kick":"2011 GIANTS","h":"9–7","sub":"THEN A SUPER BOWL REMATCH","src":"PROFOOTBALLHOF.COM"}))
p(6,"They beat Atlanta at home. They won at Green Bay, against the fifteen and one Packers. And they won at San Francisco, in overtime.",
  (None,{"k":"ranks","kick":"2011 PLAYOFFS","items":["BEAT ATLANTA · 24–2","WON AT GREEN BAY · 37–20","WON AT SAN FRANCISCO · 20–17 OT"],"src":"ESPN"}))
p(6,"Down seventeen to fifteen, late in the fourth quarter, the Giants were backed up at their own twelve. First play of the drive. Eli drops it right over Mario Manningham's shoulder, on the sideline. Thirty-eight yards.",
  (None,{"k":"play","id":3}))
p(6,"The drive ended with Ahmad Bradshaw scoring from six yards out, with fifty-seven seconds left.",
  (None,{"k":"play","id":4}))
p(6,"Giants twenty-one, Patriots seventeen. Eli completed thirty of forty passes, for two hundred ninety-six yards. No interceptions. And his second Super Bowl MVP.",
  (None,{"k":"score","kick":"SUPER BOWL XLVI · FINAL","a":["GIANTS",21],"b":["PATRIOTS",17],"note":"INDIANAPOLIS · FEB 5, 2012","src":"NFL.COM"}),
  ("thirty",{"k":"stats","kick":"SUPER BOWL XLVI · ELI MANNING","items":[[30,"COMPLETIONS"],[296,"PASS YDS"],[0,"INT"]],"src":"NFL.COM"}),
  ("second",{"k":"stamp","txt":"2× SUPER BOWL MVP"}))
p(6,"He also completed his first nine passes of that game. No quarterback had ever done that in a Super Bowl.",
  (None,{"k":"count","kick":"SUPER BOWL XLVI · TO START THE GAME","n":9,"sub":"STRAIGHT COMPLETIONS · A SUPER BOWL FIRST","src":"NFL.COM"}))
# 7 THE INTERCEPTIONS
p(6,"So, halfway through his story, here's the case for Hall of Famer. Two title runs. Two MVPs. And a franchise record season. But that's only half of Eli Manning.",
  (None,{"k":"vs","l":"HALL OF FAMER","r":"TWO GREAT NIGHTS","li":["2 SUPER BOWL TITLES","2 SUPER BOWL MVPS","4,933 YDS · GIANTS RECORD"],"ri":[]}),
  ("only",{"k":"stamp","txt":"HALFTIME SCORE"}))
p(7,"Chapter seven. The other Eli. Here's where the case gets harder.",
  (None,{"k":"chapter","n":7,"name":"THE OTHER ELI","year":"2010–2017"}))
p(7,"In twenty ten, he threw twenty-five interceptions. In twenty thirteen, twenty-seven.",
  (None,{"k":"bars","kick":"ELI MANNING · INTERCEPTIONS","items":[["2010",25],["2013",27,1]],"dec":0,"src":"NFL.COM"}))
p(7,"Both times, the most of any quarterback.",
  (None,{"k":"stamp","txt":"MOST OF ANY QB · TWICE"}))
p(7,"Like this one, against Dallas, in twenty ten. Third and goal from the two. Eli throws it short to the left. Intercepted. And returned a hundred and one yards, the other way.",
  (None,{"k":"play","id":7}))
p(7,"From twenty twelve through twenty fifteen, the Giants missed the playoffs four years in a row. Even in twenty fifteen, when Eli threw a career-best thirty-five touchdowns.",
  (None,{"k":"bars","kick":"GIANTS WINS · NO PLAYOFFS","items":[["2012",9],["2013",7],["2014",6],["2015",6]],"dec":0,"src":"ESPN"}),
  ("even",{"k":"count","kick":"2015 · CAREER HIGH","n":35,"sub":"TOUCHDOWN PASSES","src":"NFL.COM"}))
p(7,"In twenty sixteen, they went eleven and five. And lost the wild card game at Green Bay, thirty-eight to thirteen.",
  (None,{"k":"score","kick":"2016 WILD CARD · JAN 8, 2017","a":["PACKERS",38],"b":["GIANTS",13],"note":"AT GREEN BAY","src":"ESPN"}))
p(7,"He made four Pro Bowls in sixteen seasons. He was never named first-team All-Pro.",
  (None,{"k":"stats","kick":"ELI MANNING · CAREER HONORS","items":[[4,"PRO BOWLS"],[0,"FIRST-TEAM ALL-PROS"],[2,"SUPER BOWL MVPS"]],"src":"NFL.COM · CBS SPORTS"}))
p(7,"Outside of the two title runs, the Giants made the playoffs four other times. They lost every one of those first games.",
  (None,{"k":"score","kick":"ELI'S PLAYOFF RECORD","a":["WINS",8],"b":["LOSSES",4],"note":"ALL 8 WINS: 2007 + 2011","src":"GIANTS.COM"}))
p(7,"And by the end, his record as a starter was exactly even. A hundred seventeen and a hundred seventeen.",
  (None,{"k":"score","kick":"RECORD AS A STARTER","a":["WINS",117],"b":["LOSSES",117],"note":"REGULAR SEASON · 2004–2019","src":"GIANTS.COM"}),
  ("even",{"k":"stamp","txt":"117–117"}))
p(7,"But in that same stretch, he never missed a start. Not one, from twenty oh four into twenty seventeen.",
  (None,{"k":"count","kick":"CONSECUTIVE REGULAR-SEASON STARTS","n":210,"sub":"NOV 21, 2004 – NOV 23, 2017","src":"GIANTS.COM"}))
# 8 THE END
p(7,"Including the playoffs, it was two hundred twenty-two straight starts. And over his career, he was sacked four hundred eleven times.",
  (None,{"k":"stats","kick":"ELI MANNING · DURABILITY","items":[[222,"STRAIGHT STARTS INCL. PLAYOFFS"],[411,"TIMES SACKED"]],"src":"PROFOOTBALLHOF.COM · GIANTS.COM"}))
p(8,"Chapter eight. The end. In late twenty seventeen, the Giants chose Geno Smith over him. The streak ended at two hundred ten.",
  (None,{"k":"chapter","n":8,"name":"THE END","year":"2017–2020"}),
  ("in",{"k":"depth","kick":"GIANTS QB · WEEK 13, 2017","rows":["GENO SMITH","ELI MANNING"],"src":"NFL.COM"}))
p(8,"In twenty nineteen, they drafted Daniel Jones. Two weeks into the season, Jones took over the job.",
  (None,{"k":"headline","kick":"SEPTEMBER 2019","h":"THE JONES ERA","sub":"ROOKIE DANIEL JONES TAKES OVER","src":"PROFOOTBALLHOF.COM"}))
p(8,"He got one last home start, in December twenty nineteen, against Miami. First and goal from the five. Eli to Darius Slayton. Touchdown.",
  (None,{"k":"play","id":8}))
p(8,"The Giants won, thirty-six to twenty. It was the last game he ever played.",
  (None,{"k":"score","kick":"DEC 15, 2019 · ELI'S LAST START","a":["GIANTS",36],"b":["DOLPHINS",20],"note":"ELI: 283 YDS · 2 TD","src":"ESPN"}))
p(8,"Off the field, he was named the Walter Payton NFL Man of the Year, for the two thousand sixteen season.",
  (None,{"k":"headline","kick":"2016 · WALTER PAYTON AWARD","h":"MAN OF THE YEAR","sub":"THE NFL'S TOP OFF-FIELD HONOR","src":"NFL.COM"}))
p(8,"In January twenty twenty, after sixteen seasons, all with the Giants, he retired.",
  (None,{"k":"headline","kick":"JANUARY 2020","h":"ELI RETIRES","sub":"16 SEASONS · ALL WITH THE GIANTS","src":"PROFOOTBALLHOF.COM"}))
p(8,"He finished with fifty-seven thousand and twenty-three passing yards, and three hundred sixty-six touchdowns.",
  (None,{"k":"stats","kick":"ELI MANNING · CAREER","items":[[57023,"PASS YDS"],[366,"PASS TD"],[244,"INT"]],"src":"GIANTS.COM"}))
p(8,"When he retired, both numbers ranked seventh all time.",
  (None,{"k":"stamp","txt":"7TH ALL TIME · YDS + TD"}))
p(8,"He also had fifty-one games with three hundred passing yards.",
  (None,{"k":"count","kick":"ELI MANNING · CAREER","n":51,"sub":"300-YARD PASSING GAMES","src":"GIANTS.COM"}))
p(8,"In twenty twenty-one, the Giants retired his number ten, and put him in their Ring of Honor.",
  (None,{"k":"count","kick":"SEPT 26, 2021 · RETIRED BY THE GIANTS","n":10,"sub":"+ RING OF HONOR","pre":"NO. ","src":"GIANTS.COM"}))
# 9 THE VERDICT
p(9,"Chapter nine. The verdict. So, is Eli Manning a Hall of Famer?",
  (None,{"k":"chapter","n":9,"name":"THE VERDICT","year":"2027 CLASS"}))
p(9,"The case against him is simple. Two hundred forty-four interceptions. A record of one seventeen and one seventeen. No first-team All-Pros.",
  (None,{"k":"vs","l":"HALL OF FAMER","r":"TWO GREAT NIGHTS","li":[],"ri":["244 INTERCEPTIONS","117–117 AS A STARTER","0 FIRST-TEAM ALL-PROS"],"keepL":True}),
  ("no",{"k":"stamp","txt":"NO ALL-PRO TEAMS"}))
p(9,"The case for him? Two Super Bowl wins over New England. Two MVPs. And when he retired, he was seventh all time in yards and touchdowns.",
  (None,{"k":"vs","l":"HALL OF FAMER","r":"TWO GREAT NIGHTS","li":["2 SUPER BOWL WINS","2 SUPER BOWL MVPS","7TH ALL TIME · YDS + TD"],"ri":["244 INTERCEPTIONS","117–117 AS A STARTER","0 FIRST-TEAM ALL-PROS"],"keepR":True}),
  ("seventh",{"k":"stamp","txt":"7TH ALL TIME"}))
p(9,"The voters who say no have a point. Those Giants teams won with defense, too. Michael Strahan, from the first title team, is already in the Hall of Fame.",
  (None,{"k":"headline","kick":"THE CASE AGAINST","h":"GREAT DEFENSES","sub":"MICHAEL STRAHAN · HALL OF FAME 2014","src":"PROFOOTBALLHOF.COM"}),
  ("michael",{"k":"stamp","txt":"STRAHAN: IN CANTON"}))
p(9,"The voters who say yes point to who he beat. Twice, the Patriots had Tom Brady and Bill Belichick. Twice, Eli beat them.",
  (None,{"k":"headline","kick":"THE CASE FOR","h":"BEAT BRADY TWICE","sub":"AND BELICHICK · XLII + XLVI","src":"NFL.COM"}),
  ("eli",{"k":"stamp","txt":"2–0"}))
p(9,"Six quarterbacks have won two or more Super Bowl MVPs. Three are in the Hall of Fame. Two aren't eligible yet. Eli is the only eligible one who isn't in.",
  (None,{"k":"ranks","kick":"2+ SUPER BOWL MVPS · QUARTERBACKS","items":["STARR · BRADSHAW · MONTANA: IN","BRADY: NOT ELIGIBLE YET","MAHOMES: STILL PLAYING","ELI MANNING: ELIGIBLE, NOT IN"],"src":"FOX SPORTS · PROFOOTBALLHOF.COM"}))
p(9,"Here's our take. The Hall of Fame is about the moments that defined the sport. And twice, on the biggest stage, against an eighteen and oh team and against Tom Brady, Eli made the plays.",
  (None,{"k":"play","id":11}),
  ("our",{"k":"chip","txt":"OUR TAKE"}))
p(9,"Our verdict: he's a Hall of Famer. Two great nights were enough, because nobody else could win them.",
  (None,{"k":"vs","l":"HALL OF FAMER","r":"TWO GREAT NIGHTS","li":["2 SUPER BOWL WINS","2 SUPER BOWL MVPS","7TH ALL TIME · YDS + TD"],"ri":["244 INTERCEPTIONS","117–117 AS A STARTER","0 FIRST-TEAM ALL-PROS"],"keep":True,"win":"l","winDelay":0.6}),
  ("verdict",{"k":"stamp","txt":"OUR TAKE: HALL OF FAMER"}))
p(9,"The voters cut the list to thirteen players in the next few days. The class is announced on February thirteenth.",
  (None,{"k":"headline","kick":"HALL OF FAME · CLASS OF 2027","h":"25 → 13 → CLASS","sub":"CLASS ANNOUNCED FEB 13","src":"PROFOOTBALLHOF.COM"}))
p(9,"So what do you think? Comment Canton if he's in. Or not yet, if he isn't.",
  (None,{"k":"debate","a":"CANTON","b":"NOT YET"}))
p(9,"And send this to the Patriots fan who still can't watch the Helmet Catch.",
  (None,{"k":"question","kick":"SHARE IT","q":"SEND THIS TO A PATRIOTS FAN"}))
p(9,"Follow for more.",(None,{"k":"end"}))
S={"brand":"BENCHWARMER","date":"2026-12-24","slot":"long","pillar":"HISTORY","name":"Eli Manning",
 "title":"Eli Manning: Beat Brady Twice, Went 117-117. Hall of Famer?",
 "hook":P[0]["t"],"paras":P,"lines":[x["t"] for x in P],"narration":" ".join(x["t"] for x in P)}
json.dump(S,open('script_draft.json','w'),indent=1)
print(len(P),'paras',len(S['narration'].split()),'words')
