import * as T from '../vendor/three.module.js'
import {TAU,PI,sin,cos,abs,min,max,atan2,hypot,distance,mix,smooth,clamp,bearing,damp,angle} from '../fauna/parts.js'
export {TAU,PI,sin,cos,abs,min,max,atan2,hypot,distance,mix,smooth,clamp,bearing,damp,angle}
export const here={x:202.36,z:4.98}
export const lawn={x:215,z:6}
export const silent=()=>0
export function year(g){
 return max(1,1+Math.floor(((g.day||1)-4)/8))
}
// A player who only borrowed a pouch can still fly their earlier sheet.
export function pattern(book){
 return book.rows?.lines?.length>=4?book.rows:book.silk
}
export function frame(g){
 const s=g.scene
 const root=new T.Group()
 root.name='East Meadow · Milkweed Club'
 s.add(root)
 return root
}
// The crew's path curls back into view from the studio trail. The
// stationary landmarks are kept out of the planted part of the lawn.
export function circuit(t,out){
 out.x=212.24+7.71*sin(t)+2.48*sin(2*t)
 out.z=4.911+7.22*cos(t)-.81*cos(2*t)
 return out
}
export function soft(w,x,z,nectar){
 if(x<201.25||x>231.8||z< -12.6||z>23.73)return false
 if((x-here.x)**2+(z-here.z)**2<1.85)return false
 if(w.path(x,z)<.449||w.surface(x,z)!=='grass'||w.indoor(x,z))return false
 const y=w.height(x,z)
 if(!w.clear(x,z,.471,y,1.82))return false
 // The naturalist societies borrow open grass, never the wild flowers
 // on which the resident butterflies already depend.
 return !nectar?.(x,z,.428,silent)
}
export function near(ctx){
 const n=ctx.crew.people
 const p=ctx.p
 if(!ctx.open||ctx.g.menu||ctx.g.activity||p.mode!=='foot'&&p.mode!=='bike'||!p.grounded||p.airborneRoof)return false
 if(p.speed>(p.mode==='bike'?13.1:8.61)||abs(p.y-ctx.height)>2.36)return false
 if(distance(p,n[2])<1.49&&p.speed<4.617)return true
 if(ctx.w.path(p.x,p.z)<.217)return false
 return distance(p,here)<2.611||distance(p,n[0])<2.266||distance(p,n[1])<1.761
}
export function grip(out,rig,p,side=1){
 const actual=rig?.root.position
 if(actual&&Math.abs(actual.x-p.x)+Math.abs(actual.z-p.z)<1.31&&rig.bones?.[15]){
   out.set(0,-.048,-.045)
   rig.bones[side>0?15:9].localToWorld(out)
 }else{
   const a=p.yaw||0
   out.set(p.x+.357*side*cos(a)+.361*sin(a),p.y+1.26,p.z+.357*side*sin(a)-.361*cos(a))
 }
 return out
}
export function earn(ctx,flag,skill,xp,title){
 const {g,book}=ctx
 const stamp='meadow.'+flag
 const used=g.profile.stamps?.[stamp]
 if(book[flag]===ctx.year)return false
 book[flag]=ctx.year
 g.award?.(skill,used?Math.round(xp*.46):xp,0,title,used?undefined:stamp)
 return true
}
