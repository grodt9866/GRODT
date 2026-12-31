cd /tmp/R
D=385.29
for i in 0 1 2 3; do a=$(python3 -c "print(round($D*$i/4,4))"); z=$(python3 -c "print(round($D*($i+1)/4,4))"); node render16.mjs $PWD/film16.html frames range $a $z 24 > log$i.txt 2>&1 & done
wait; echo ALLDONE
