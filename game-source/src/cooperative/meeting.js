import * as T from '../vendor/three.module.js'
import {uncover} from '../worklight.js'
import {clamp,mix,smooth} from '../shore.js'
import {resetMotion} from '../motion.js'
import {tilt,names,destination,place} from './load.js'
const {abs,max,min,atan,PI}=Math
const say=(g,n,text)=>{
 if(!n)return
 if(!g.life.say(n,text,1.78,true))g.radio?.murmur?.(n,text,1,true)
}
export function meeting(g,desk,dispatch){
 const c=g.camera,v=g.view,p=g.player,{station:s,host:n,board,tool}=desk
 const contact=n?.name?.split(' ')[0]||'a friend'
 const count=board.cargo.length
 const reduce=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
 const q={id:'fair-share',station:s,exclusive:true,freeze:true,tabletop:true,noMove:true,noJump:true,noLook:true,
   cursor:0,selected:-1,assist:null,drag:null,repeat:0,age:0,cheer:0,sending:false}
 if(g.activity||g.lockCamera||p.mode!=='foot'||!p.grounded||!g.begin(q))return null
 const prop=tool.base,eye=new T.PerspectiveCamera()
 const former={from:c.position.clone(),rotation:c.quaternion.clone(),fov:c.fov,close:v.close,yaw:v.yaw,pitch:v.pitch,
   facing:p.yaw,position:g.noPosition}
 g.lockCamera=true;g.noPosition=true
 resetMotion(g)
 p.yaw=p.goalYaw=s.yaw
 p.speed=p.vx=p.vy=p.vz=0
 prop.updateWorldMatrix(true,true)
 const centre=prop.localToWorld(new T.Vector3(0,1.16,.017))
 const cameraPoint=prop.localToWorld(new T.Vector3(0,1.674,2.746))
 eye.position.copy(cameraPoint);eye.lookAt(centre)
 const direction=new T.Vector3(0,0,1).transformDirection(prop.matrixWorld)
 const plane=new T.Plane().setFromNormalAndCoplanarPoint(direction,centre)
 const picker=new T.Raycaster(),screen=new T.Vector2(),spot=new T.Vector3()
 const updateView=()=>{
   const portrait=c.aspect<=1
   // The sign sits closer to the eye than the beam. On squat tablets
   // bank a little space between its lower edge and the note at .63H.
   // On landscape phones leave the home indicator below the sign.
   const cover=portrait?min(.614,.908*c.aspect):min(1.037,.47*c.aspect)
   const goal=portrait?min(.373,.611-.435*cover):min(.512,.901-.447*cover)
   const activeFov=360*atan(1.211/cover/eye.position.distanceTo(centre))/PI
   let u=smooth(0,.456,q.age)
   if(q.cheer>1.57&&q.flight&&q.flight.show){
     v.close=true
     q.flight.show(c,q.cheer-1.57)
     q.worklight=null
     return
   }
   if(q.cheer>1.48)u=1-smooth(1.48,2,q.cheer)
   c.position.lerpVectors(former.from,eye.position,u)
   c.quaternion.slerpQuaternions(former.rotation,eye.quaternion,u)
   c.fov=mix(former.fov,activeFov,u)
   c.setViewOffset(c.aspect,1,0,(.5-goal)*u,c.aspect,1)
   c.updateProjectionMatrix();c.updateMatrixWorld()
   v.close=u>.53||former.close;v.yaw=former.yaw;v.pitch=former.pitch
   uncover(g,prop,portrait?.724:1.624,u)
 }
 const greeting=desk.id==='market'?'Even steven. That’s the deal.':desk.key==='book'?'A light read at each end.':'Wool for pie. It works on paper.'
 say(g,n,greeting)
 if(n)g.life.signed(n,greeting)
 function select(i){
   if(i===q.selected)i=-1
   q.selected=i;q.assist=null
   g.sound(i<0?'table':'basket')
 }
 function draft(){
   g.profile.records['fair.'+desk.id]=board.draft()
   g.save()
 }
 function commit(i){
   if(q.done||g.activity!==q)return
   const j=q.selected
   if(j===-1||j===i){select(i);return}
   q.selected=-1;q.assist=q.drag=null
   if(!board.swap(i,j)){
     g.sound('table');return
   }
   q.cursor=i;tool.exchange(j,i)
   g.sound('stamp')
   q.bump=.361
   if(tilt(board.cargo)!==0){
     draft()
     return
   }
   q.done=true
   q.sending=true;q.cheer=.001
   const perfect=board.moves===board.par&&!board.asked
   const shipment=dispatch(perfect)
   if(!reduce)q.flight=shipment
   q.brief={title:place(destination(desk.id)).replace(/^the /,'The '),stat:'✓',sub:perfect?'First class':'Off we go'}
 }
 function help(){
   if(q.done||q!==g.activity)return
   if(q.selected!==-1){select(-1);return}
   const next=board.next()
   if(!next?.cost)return
   q.cursor=next.pick
   select(next.pick)
   q.assist=next
   board.asked=true;draft()
   if(n)g.radio?.murmur?.(n,'This pair.',1,true)
 }
 function prompt(){
   if(q.done){
     g.offer({id:'cargo-end',label:'Done',priority:111,icon:'accept',run:()=>g.finish()})
     return
   }
   const text=q.selected===-1?'Lift':q.selected===q.cursor?'Set down':'Swap'
   q.brief={sub:q.assist?'Swap with green':count===4?'Swap baskets to balance':'More pull at the ends'}
   g.offer({id:'cargo-play',label:text,icon:'pack',priority:111,run:()=>commit(q.cursor),
     secondary:q.selected===-1?{label:'Ask '+contact,icon:'talk',run:help}:null})
 }
 function hit(x,y,any=false){
   screen.set(x*2-1,1-y*2);picker.setFromCamera(screen,c)
   if(!picker.ray.intersectPlane(plane,spot))return
   prop.worldToLocal(spot)
   if(!any&&(abs(spot.x)>1.25||spot.y<.855||spot.y>1.73))return
   const X=clamp(spot.x,-1.056,1.056)
   return {slot:tool.index(X),x:X,y:spot.y}
 }
 function touch(x,y,phase){
   if(q.done||g.activity!==q||q.age<.399)return
   if(phase==='start'){
     const point=hit(x,y)
     if(!point)return
     const first=q.selected<0
     q.cursor=point.slot
     if(first)select(point.slot)
     q.drag={...point,start:point.x,first,held:false}
     return
   }
   const drag=q.drag
   if(!drag)return
   const point=hit(x,y,true)
   if(phase==='cancel'||!point){
     if(drag.first)q.selected=-1
     q.drag=null;return
   }
   drag.x=point.x;drag.y=point.y;q.cursor=point.slot
   if(abs(drag.x-drag.start)>.082)drag.held=true
   if(phase==='move')return
   q.drag=null
   if(!drag.first||q.cursor!==q.selected)commit(q.cursor)
 }
 function key(code){
   if(q.done||g.activity!==q)return false
   const i=/^Digit[1-6]$/.test(code)?Number(code.slice(-1))-1:-1
   if(i<0||i>=count)return false
   q.cursor=i;commit(i)
   return true
 }
 function before(dt){
   q.age+=dt
   if(q.bump>0){q.bump-=dt;if(q.bump<=0)g.sound('table')}
   if(q.done){
     const now=q.cheer+=dt
     if(!q.applauded&&now>.399){
       q.applauded=true
       g.sound('chink');g.fx('stars',centre.x,centre.y+.117,centre.z)
       if(n)g.radio?.murmur?.(n,'Beauty!',1,true)
     }
     if(now>=(q.flight?.show?4.01:2)){g.finish();return}
   }else if(!q.drag){
     const a=g.input.x
     if(abs(a)<.46)q.repeat=0
     else if((q.repeat-=dt)<=0){
       q.cursor=(q.cursor+(a>0?1:count-1))%count
       q.repeat=.238
       g.sound('page')
     }
   }
   updateView()
 }
 function stop(){
   g.noPosition=former.position;g.lockCamera=false
   v.yaw=former.yaw;v.pitch=former.pitch;v.close=former.close
   p.yaw=p.goalYaw=former.facing
   c.position.copy(former.from);c.quaternion.copy(former.rotation)
   c.fov=former.fov;c.clearViewOffset()
   c.updateProjectionMatrix();c.updateMatrixWorld()
   if(n&&q.done)say(g,n,'Next stop, '+place(destination(desk.id))+'.')
   desk.active=null
 }
 Object.assign(q,{offer:prompt,before,stop,job:{mouse:true,touch,key},board})
 desk.active=q
 return q
}
