// Someone in the park office has drawn a moose on the trail map.
// Spend time in the clearing and the same sketch makes it into yours.
import * as T from '../vendor/three.module.js'
export const den={x:-182,z:-259}
export function silhouette(c,x,y,size,colour='#783222'){
 c.save();c.translate(x,y);c.scale(size/100,size/100)
 c.fillStyle=colour;c.strokeStyle=colour;c.lineJoin='round';c.lineCap='round'
 function run(k,...a){
  c.beginPath()
  for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1])
  if(k){c.lineWidth=k;c.stroke()}
  else{c.closePath();c.fill()}
 }
 // The nose, the bell, and four very long legs in a single pen stroke.
 run(0,-39,-6,-28,-9,-12,-18,-6,-15,4,-15,16,-21,19,-17,
     31,-16,45,-5,45,2,39,6,28,0,25,1,21,0,20,5,16,8,14,0,15,-4,
     8,1,4,12,-7,15,-22,12,-33,13,-40,5,-41,0,-46,3,-44,-4)
 run(4,-35,8,-38,23,-38,37,-34,38)
 run(3,-25,10,-29,20,-22,35,-18,35)
 run(4,2,8,0,19,1,38,5,38)
 run(3,-6,10,-11,22,-13,36,-9,37)
 run(3,3,38,8,39)
 run(4,21,-16,31,-23,43,-26,47,-37)
 run(5,22,-17,12,-24,3,-25,-7,-37)
 run(0,0,-36,9,-27,9,-39,16,-27,23,-32,14,-21,4,-22,-3,-27)
 run(3,5,-27,1,-39)
 run(0,33,-24,37,-35,39,-27,44,-32,41,-23)
 run(3,32,-24,30,-35)
 run(5,12,-15,4,-23)
 c.globalCompositeOperation='destination-out'
 c.beginPath();c.arc(28,-10,2.06,0,2*Math.PI);c.fill()
 c.restore()
 return true
}
export function sketch(c,x,y,size,colour){
 // Draw on a transparent scrap before knocking out the dot of the eye.
 // That keeps the contours of the map underneath the print intact.
 if(!stamp||tone!==colour){
   stamp??=document.createElement('canvas')
   stamp.width=160;stamp.height=160;tone=colour
   silhouette(stamp.getContext('2d'),80,80,154,colour)
 }
 c.drawImage(stamp,x-size*.5,y-size*.5,size,size)
 return true
}
let stamp,tone
export function ranger(g){
 const notes=g.profile?.notes
 let m=null,material=null
 function trace(c,x,y,size,colour){
   return !!notes?.mooseMap&&sketch(c,x,y,size,colour)
 }
 function found(n){
   if(!notes||notes.mooseMap)return
   notes.mooseMap=true
   n.nod=.37;n.rang=2.739
   g.sound?.('sketch',n.x,n.z,.68)
   g.award?.('wild',52,0,'The moose on the map','trail.moose')
 }
 function update(eye){
   const b=g.world.byId?.get?.('ranger')
   if(!b||!b.stations)return
   const close=Math.abs(eye.x-b.x)+Math.abs(eye.z-b.z)<22
   if(!m&&close){
     const site=b.stations.find(s=>s.kind==='map')
     if(!site||!site.target||typeof document==='undefined')return
     const ink=document.createElement('canvas')
     ink.width=ink.height=160
     const c=ink.getContext('2d')
     c.fillStyle='#ffebae'
     c.translate(80,80);c.rotate(-.083);c.fillRect(-63,-56,126,118)
     c.fillStyle='#ef803c';c.fillRect(-22,-65,47,17)
     c.rotate(.083);c.translate(-80,-80)
     sketch(c,80,87,116)
     const tex=new T.CanvasTexture(ink)
     tex.colorSpace=T.SRGBColorSpace
     material=new T.MeshLambertMaterial({map:tex,alphaTest:.35})
     m=new T.Mesh(new T.PlaneGeometry(.424,.424),material)
     m.name='It was Chris who drew the moose'
     const t=site.target
     m.position.set(t.x+(.088*den.x+87-128)*3.217/256,t.y+.034-.088*den.z*1.66/128,t.z+.067)
     g.scene.add(m)
   }
   if(m)m.visible=close
 }
 return {trace,sketch:found,get traced(){return !!notes?.mooseMap},update}
}
