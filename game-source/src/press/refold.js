import {Quaternion,Vector3,Euler} from '../vendor/three.module.js'
import {smooth,mix} from '../shore.js'
import {pack} from '../actors/outfits.js'
const {PI,min,max,abs,sin,cos,tan}=Math
const spread=t=>smooth(.09,.46,t)*(1-smooth(.984,1.381,t))

// A folded page caught in the leather flap of the satchel. When the
// camera settles, the breeze catches the corner and we get a brief look
// at the address. Heading off straight away is a good answer too.
export function refold(g,paper,stowed=false){
 const c=g.camera,p=g.player,s=paper.sheet
 const start=new Vector3(),drift=new Vector3()
 const face=new Quaternion(),turn=new Quaternion(),rot=new Euler()
 const still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
 let age=0,release=-1,began=0
 paper.airborne()
 paper.hide()
 function tuck(wind=0){
   const bone=g.hero?.bones?.[pack]
   if(bone&&g.hero.root.visible&&bone.scale.x>.05&&p.mode!=='swim'){
     bone.localToWorld(start.set(.124,.137+wind*.126,.123+wind*.072))
     bone.getWorldQuaternion(face)
   }else{
     start.set(p.x+.28*cos(p.yaw),p.y+1.34,p.z+.28*sin(p.yaw))
     face.setFromEuler(rot.set(0,-p.yaw,0))
   }
   face.multiply(turn.setFromEuler(rot.set(.33+.48*wind,-.14,-.52-.17*wind)))
   s.position.copy(start)
   s.quaternion.copy(face)
   s.scale.setScalar(g.view.close?.026:.297)
   s.visible=!g.view.close
 }
 function approach(left){
   tuck((still?0:.38)*smooth(.52,0,left))
 }
 function ready(dt){
   // Rejoin after a race without covering the finish or turning the
   // camera. Wait with the rider until the finish photograph is done.
   if(stowed){
     if(g.race?.photo)return false
     tuck()
     return true
   }
   const a=g.input
   if(g.activity?.tabletop||g.activity?.exclusive||g.cinema){
     if(!age)tuck()
     return true
   }
   const busy=still||g.lockCamera||g.activity||g.view.close||g.glider?.flying||p.speed>.56||
     a.action||a.jump||a.second||a.bell||a.camera||a.use||a.call||
     abs(a.x)+abs(a.z)>.11||abs(a.lookX)+abs(a.lookY)>.001
   if(!age&&busy){tuck();return true}
   if(busy&&release<0){release=age;began=spread(age)}
   age+=dt
   const rise=smooth(.01,.566,age)
   const open=release<0?spread(age):began*(1-smooth(0,.159,age-release))
   if(release>=0&&age>=release+.16||age>=1.39)return true
   if(age>=.156&&age-dt<.156&&release<0)g.sound('page',p.x,p.z,.34)
   tuck(.38+.62*sin(PI*rise))
   const d=min(1.14,max(.41,start.distanceTo(c.position)*.64))
   const plane=2*d*tan(c.fov*PI/360)
   const size=min(plane*.46,plane*c.aspect*.72)
   const side=mix(.057,.161,smooth(.57,1.36,c.aspect))
   drift.set(min(plane*.264,plane*c.aspect*side),plane*.161,-d)
   drift.applyQuaternion(c.quaternion).add(c.position)
   s.position.lerp(drift,rise)
   s.position.y+=sin(PI*rise)*min(.233,plane*.142)
   const pitch=-.122-.987*(1-open),roll=-.107+.037*sin(age*7)
   face.copy(c.quaternion).multiply(turn.setFromEuler(rot.set(pitch,.038,roll,'ZXY')))
   s.quaternion.slerp(face,rise)
   s.scale.setScalar(mix(.297,size*(.49+.51*open),rise))
   paper.fold(1-open)
   return false
 }
 return {approach,ready}
}
