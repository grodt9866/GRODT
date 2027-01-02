cd /home/claude/saw/three
CAPS=tshort.caps.json PAGE=tshort node rend.mjs tfs range 0 237 1 & CAPS=tshort.caps.json PAGE=tshort node rend.mjs tfs range 237 474 1 & wait
CAPS=tlong.caps.json PAGE=tlong node rend.mjs tfl range 0 627 1 & CAPS=tlong.caps.json PAGE=tlong node rend.mjs tfl range 627 1254 1 & wait
echo ALLDONE
