import * as T from '../../vendor/three.module.js'
import {sin,cos} from '../walks.js'

// A pocket-sized copy of the player's actual Wren edition. Before the
// press opens, the fresher has a close crop of the streets around Jubilee.
function ink(c,g){
 if(g.wren?.print?.(c))return
 c.fillStyle='#ffeec7';c.fillRect(0,0,384,288)
 c.save()
 c.translate(192,144)
 c.scale(1.44,1.44)
 c.strokeStyle='#d9a783'
 for(let i=-15;i<=15;i++){
   c.beginPath();c.moveTo(i*10,-103);c.lineTo(i*10,103)
   c.moveTo(-145,i*10);c.lineTo(145,i*10);c.stroke()
 }
 c.strokeStyle='#417071'
 for(const r of g.world.paths){
   if(r.entry)continue
   c.lineWidth=r.width*.58
   c.beginPath()
   for(const [x,z] of r.points)c.lineTo(x,z)
   c.stroke()
 }
 c.fillStyle='#21444a'
 for(const b of g.world.buildings){
   if(Math.abs(b.x)<138&&Math.abs(b.z)<107)c.fillRect(b.x-b.w*.37,b.z-b.d*.37,b.w*.74,b.d*.74)
 }
 c.lineWidth=3.8;c.strokeStyle='#d83030'
 c.beginPath();c.ellipse(0,-38,24,16,.14,0,6.29);c.stroke()
 c.restore()
 c.strokeStyle='#21444a';c.lineWidth=5;c.strokeRect(7,7,370,274)
}

export function creases(g,n){
 let paper,edition=-1
 const left=[0,0,0,-.52,0,-.3],right=[0,0,0,-.52,0,.3]
 function make(){
   const a=document.createElement('canvas')
   a.width=384;a.height=288
   const map=new T.CanvasTexture(a)
   map.colorSpace=T.SRGBColorSpace
   const cloth=new T.MeshLambertMaterial({side:T.DoubleSide,map})
   paper=new T.Mesh(new T.PlaneGeometry(.55,.406,8,1),cloth)
   paper.name='Mika • First week'
   paper.frustumCulled=false
   g.scene.add(paper)
 }
 function hold(open,ask=0){
   if(!n.visible||n.lent||open<=0||n.distance>24){if(paper)paper.visible=false;return}
   if(!paper)make()
   const next=g.wren?.current?.n||0
   if(edition!==next){
     edition=next
     const map=paper.material.map
     ink(map.image.getContext('2d'),g)
     map.needsUpdate=true
   }
   const t=g.time+n.phase
   const unfurl=.124+.876*open,width=.546*unfurl
   const y=1.021+.147*open+.023*cos(t*2.3)-.103*ask
   const reach=.154+.227*open+.021*sin(t*2.4)
   const a=n.yaw+sin(t*1.83)*.092-.258*ask
   const roll=.13*sin(t*2.14)-.18*ask
   const vertices=paper.geometry.attributes.position
   for(let i=0;i<18;i++){
     const j=i%9,zig=j%2===1
     vertices.setXYZ(i,(j/8-.5)*width,(i<9?1:-1)*.196*(.324+.676*open),
       (zig?1:-1)*(.037-.024*open))
   }
   vertices.needsUpdate=true
   paper.visible=true
   paper.position.set(n.x+sin(n.yaw)*reach,n.y+y,n.z-cos(n.yaw)*reach)
   paper.rotation.set(-.732+.063*sin(t*2.8),-a,roll,'YXZ')
   const twist=sin(a-n.yaw)
   for(const s of [-1,1]){
     const palm=s===1?right:left
     palm[0]=-.34+width*.455*s
     palm[1]=y+width*.455*s*roll
     palm[2]=-reach+width*.455*s*twist
   }
   if(ask){
     // Free the right hand just long enough to catch the brass lever.
     right[0]+=(.196-right[0])*ask
     right[1]+=(1.137-.052*n.ring-right[1])*ask
     right[2]+=(-.467-right[2])*ask
   }
   n.holdRight=right;n.holdLeft=left
   n.lookPitch=-.358*open+.416*ask
 }
 function dispose(){
   if(!paper)return
   paper.removeFromParent()
   paper.geometry.dispose()
   paper.material.map.dispose()
   paper.material.dispose()
   paper=null;edition=-1
 }
 return {hold,dispose}
}
