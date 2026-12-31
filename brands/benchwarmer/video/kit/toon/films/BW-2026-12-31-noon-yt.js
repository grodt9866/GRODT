FILMS.bradyyt=(()=>{const B=FILMS.brady.shots,fn=i=>B[i][2],bg=i=>B[i][1];
return{dur:44.15,caps:[[0,'PASSED ON *198 TIMES*'],[4.15,'SO *WHO IS HE?*'],[5.39,'BEFORE THE NFL'],[6.65,'A *BASEBALL* TEAM'],[7.6,'DRAFTED HIM'],[8.5,'THE *MONTREAL EXPOS*'],[9.75,'IN *1995*'],[12.0,'AT THE COMBINE'],[13.0,'HE RAN THE FORTY'],[13.8,'IN OVER *5 SECONDS*'],[16.0,'AT *43*'],[16.9,'HE WINS A *SUPER BOWL*'],[18.55,'BUT HE WASN\'T'],[19.4,'DONE UNTIL *45*'],[21.64,'AND ONCE'],[22.3,'IN A *SUPER BOWL*'],[23.6,'HIS TEAM WAS DOWN'],[24.3,'*28 TO 3*'],[25.4,'THEY WON'],[26.2,'IN *OVERTIME*'],[27.95,'*7 SUPER BOWL WINS*'],[29.6,'MORE THAN *ANY TEAM*'],[31.45,'THE *BIGGEST*'],[32.2,'*DRAFT STEAL EVER*'],[33.85,"AND IT'S *NOT CLOSE*"],[35.42,'*GOT HIM YET?*'],[36.45,' '],[38.77,'*TOM BRADY*'],[40.05,'SEND THIS TO'],[40.45,'A *FALCONS FAN*'],[41.75,' ']],shots:[
 // 0 draft room: the pick counter runs past him, 1 to 198
 [0,()=>BG.locker({dark:.35}),t=>{const n=Math.max(1,Math.min(198,Math.round(198*P(t,0,3.2,'power1.in')))),fl=S(t*9);return{cam:cam(t,1.2,1.05,4.5),w:shadow(700,1720,190)+sil(pl({...BR,x:700,y:1720-384*1.2+Math.abs(fl)*6,s:1.2,hr:-8+fl*4,mood:'sad',L:[-110,215],R:[110,215],eL:[-190,170],eR:[190,170]})),u:NUM.strip(t+.3,{n:198,cols:22,label:'PICKS, NOT HIM',dur:3.4})}}],
 [5.39,bg(1),fn(1)],
 [12.0,bg(2),t=>fn(2)(t-.2)],
 [16.0,bg(4),fn(4)],
 [18.55,bg(5),fn(5)],
 [21.64,bg(6),t=>fn(6)(t-.01)],
 [27.81,bg(7),t=>fn(7)(t+.0)],
 // take: the front office, a big card
 [31.45,()=>BG.office(),t=>{const k=P(t,.3,1.0,'back.out(1.6)');return{cam:cam(t,1.15,1.04,3.9),w:shadow(700,1740,190)+sil(pl({...BR,x:700,y:1740-384*1.2-Math.abs(S(t*4))*14,s:1.2,mood:'smug',L:[-170,-20],R:[170,-20],eL:[-215,95],eR:[215,95]})),u:NUM.table(t,{at:.15,rh:104,vf:'#ffd12e',title:'THE STEAL',rows:[['DRAFT PICK','199',.1],['SUPER BOWLS PLAYED','10',.9],['SUPER BOWL MVPs','5',1.7]]})}}],
 [35.42,bg(8),t=>{const r=fn(8)(t);return{...r,u:t<1.07?NUM.tiles(t,{at:.02,items:[['198','PASSED','#fff',-.3],['18','ROUND','#fff',-.24],['31','IN A ROW','#fff',-.18],['7','RINGS','#ffd12e',-.12]]}):r.u}}],
 [38.77,bg(9),fn(9)]]}})();
