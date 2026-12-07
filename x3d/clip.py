"""clip.py scripts/SLUG.txt -> prints every pair of NAMED solid box meshes (mesh.name set in the scene; same name = allowed to touch) that overlap by more than 0.01 ft, sampled every 0.25 s.
A wall with a hole: add invisible named boxes around the hole with userData.proxy = true on the group."""
import re,sys,json
src=open('make.py').read()
# reuse make.py but run the overlap check instead of drawing frames
chk=r'''
        JS="""ts=>{const E=window.E,T3=E.THREE,out={};const v=new T3.Vector3();
        for(const t of ts){window.shot(t);E.scene.updateMatrixWorld(true);const ms=[];E.scene.traverse(o=>{if(!o.isMesh||!o.name)return;let p=o,vis=true;while(p){if(!p.visible&&!(p.userData.proxy))vis=false;p=p.parent}if(vis)ms.push(o)});
         const box=ms.map(m=>{m.geometry.computeBoundingBox();return m.geometry.boundingBox});const wb=ms.map(m=>new T3.Box3().setFromObject(m));
         for(let i=0;i<ms.length;i++)for(let j=0;j<ms.length;j++){if(i==j||ms[i].name==ms[j].name||!wb[i].intersectsBox(wb[j]))continue;
          const inv=ms[j].matrixWorld.clone().invert(),a=box[i],b=box[j];let worst=0;const N=24;
          for(let x=0;x<=N;x++)for(let y=0;y<=N;y++)for(let z=0;z<=6;z++){v.set(a.min.x+(a.max.x-a.min.x)*x/N,a.min.y+(a.max.y-a.min.y)*y/N,a.min.z+(a.max.z-a.min.z)*z/6).applyMatrix4(ms[i].matrixWorld).applyMatrix4(inv);
           const d=Math.min(v.x-b.min.x,b.max.x-v.x,v.y-b.min.y,b.max.y-v.y,v.z-b.min.z,b.max.z-v.z);if(d>worst)worst=d}
          if(worst>.01){const k=[ms[i].name,ms[j].name].sort().join('/');(out[k]=out[k]||[]).push([+t.toFixed(2),+worst.toFixed(3)])}}}
        return out}"""
        ts=[k*.25 for k in range(int(total*4))]
        r=pg.evaluate(JS,ts)
        for k,vv in r.items(): print(k,len(vv),vv[:3],vv[-1])
        print('overlap check done',len(ts),'times',len(r),'pairs'); b.close(); return
'''
src=src.replace("        n = int(total * FPS); vtmp",chk+"        n = int(total * FPS); vtmp",1)
sys.argv=['make.py',sys.argv[1],'x.mp4']
exec(compile(src.replace("os.path.abspath(__file__)","__file__"),'mk','exec'))
