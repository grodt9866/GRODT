// Chef Knife LONG: 7 air fryer mistakes. Cartoon, cutaway air fryer, no faces, no hands.
import {S,cam,THREE,W,H,D,M,box,add,std,cv,rnd,key,puffs} from './tbase.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {cl,ss,lp,out,tx,tag,shoot,run,g} from './tover.js';
const V3=THREE.Vector3,F=x=>x-Math.floor(x),PI=Math.PI;
S.environmentIntensity=.42;key.position.set(-5,11,9);key.color.set('#fff6e6');key.intensity=2.1;key.target.position.set(0,1,0);key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-9,right:9,top:9,bottom:-7});key.shadow.camera.updateProjectionMatrix();
const CL=new THREE.Plane(new V3(0,0,-1),0);
const srgb=t=>{t.colorSpace=THREE.SRGBColorSpace;return t};
