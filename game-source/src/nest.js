// Residence. A view into twelve miniature theatres on your own wall.
// Everything is assembled in the same coordinates as the front quad.
import * as T from './vendor/three.module.js'
import {follow} from './pursuit.js'
import {subjects,grade} from './journal.js'
import {smooth,mix,clamp} from './shore.js'
import {cabinet} from './nest/cabinet.js'
import {desk} from './nest/desk.js'
import {enamel} from './nest/skin.js'
import {room} from './nest/room.js'
import {travel,arts,field} from './nest/makers.js'

const {PI,min,max,abs,round,sin,cos,exp,hypot,tan}=Math
const make={sky:arts,photo:arts,music:arts,art:arts,pedal:travel,jump:travel,hike:travel,paddle:travel,wild:field,sport:field,kitchen:field,social:field}
const vec=()=>new T.Vector3()
export function nest(g,book){
 const {player:p,view:v,camera:c,world:w,profile:pr}=g
 const b=w.byId.get('finch')
 const home={x:b.x+10.939,z:b.z-3.452,y:b.y,yaw:PI-.041,pitch:-.018,id:'nest',name:'My room'}
 const near=()=>!p.airborneRoof&&w.indoor(p.x,p.z)?.id===b.id
 const within=()=>p.x>b.x+6.91&&p.x<b.x+15.12&&p.z<b.z+.11&&p.z>b.z-8.59&&near()
 const bed=room(g,b)
 const point=vec(),look=vec(),real=vec()
 const eye=vec(),quat=new T.Quaternion()
 const wand=new T.Object3D()
 let skin,deskTop,shelf,q,anim=-2,held=0,until=-1,seen=-1,cool=-.1
 function furnish(){
    if(deskTop)return
    skin=enamel(g,b)
    deskTop=desk(g,b,skin,book)
    shelf=cabinet(g,b,skin,make)
 }
 function next(dx=1){
    if(!q)return
    if(q.wall){
       shelf.choose(shelf.pick.i+dx)
       g.sound('select')
    }else deskTop.flip(dx)
    q.mark=g.time
    ui()
 }
 function tap(){
   if(!q||g.time<q.start+.269)return
   if(q.wall){
      const s=shelf.pick
      if(s.model){shelf.turn();q.mark=g.time}
      else{
         const k=s.k
         g.finish()
         g.outings?.open(p,k)
      }
   }else if(deskTop.count>1){
     deskTop.keep()
   }else{
     g.finish()
     g.photos.aim()
   }
 }
 function ui(){
    if(!q)return
    const cue=g.touch?'Browse with the stick':g.pad?'Left stick to browse':'WASD to browse'
    const action=q.act
    if(q.wall){
       const s=shelf.pick,name=subjects[s.k][0],total=pr.xp[s.k]||0
       action.brief={title:s.model?s.name:name,stat:s.model?name:'Invitation',sub:cue}
    }else{
       action.brief={title:deskTop.pick.title,stat:deskTop.count>1?(deskTop.index+1)+' / '+deskTop.count:'',sub:deskTop.count>1?'Choose a favourite print':'Bring a photograph home.'}
    }
 }
 function start(wall){
    if(q||g.activity||p.mode!=='foot'||!p.grounded||!within()||g.time<cool)return
    const act={id:wall?'keepsakes':'studyPrints',exclusive:true,freeze:true,noLook:true,noJump:true,tabletop:true,stop}
    if(!g.begin(act))return
    furnish()
    const point={pitch:v.pitch,yaw:v.yaw,close:v.close,fov:c.fov}
    q={act,wall,start:g.time,mark:g.time,point}
    held=0;until=g.time+.314
    eye.copy(c.position);quat.copy(c.quaternion)
    p.speed=p.vx=p.vy=p.vz=0
    g.lockPlayer=g.lockCamera=true
    if(wall)shelf.enter()
    else deskTop.enter()
    ui()
 }
 function stop(){
    if(!q)return
    const o=q.point
    if(q.wall)shelf.close()
    else deskTop.close()
    q=null;cool=g.time+.22
    g.lockCamera=g.lockPlayer=false
    v.yaw=o.yaw;v.pitch=o.pitch;v.close=o.close
    c.fov=o.fov;c.updateProjectionMatrix()
    follow(g,0,true)
 }
 function adjust(dt){
    if(!q)return
    const t=g.time-q.start
    const i=g.input
    const move=max(abs(i.x),abs(i.z))<.51?0:abs(i.x)>=abs(i.z)||!q.wall?(i.x<0?-1:1):(i.z>0?-4:4)
    if(move&&g.time>until){
       next(move)
       until=g.time+(held===move?.246:.411)
       held=move
    }else if(!move){held=0;until=0}
    const tall=c.aspect<.86
    const ease=smooth(.04,.624,t)
    const fov=tall?48:37
    const scale=tan(fov*PI/360)
    if(q.wall){
       const s=shelf.pick
       const targetZ=b.z+.11-.28
       let span=max(1.342,1.245/c.aspect)
       const height=b.y+.17+s.y+.302
       const view=height-(tall?.082*span:0)
       const x=b.x+11-s.x
       const d=min(5.3,.5*span/scale)
       point.set(x,view,targetZ)
       look.set(x+sin(.37*t)*.043,view+.072,targetZ-d)
    }else{
       const span=max(1.18,1.045/c.aspect),z=b.z-3.354
       const cy=b.y+1.188-(tall?.079*span:0)
       point.set(b.x+14.251,cy,z)
       look.set(b.x+14.251-min(4.8,span*.5/scale),cy+.34,z-.043)
    }
    const k=t<.45?1:1-exp(-dt*11.93)
    wand.position.lerp(look,k)
    real.lerp(point,k)
    wand.lookAt(real);wand.rotateY(PI)
    c.position.lerpVectors(eye,wand.position,ease)
    c.quaternion.slerpQuaternions(quat,wand.quaternion,ease)
    c.fov=mix(q.point.fov,fov,ease)
    c.updateProjectionMatrix();c.updateMatrixWorld()
    v.close=ease>.13
 }
 function before(dt){
    bed.before?.(dt)
    if(q)adjust(dt)
 }
 function update(dt){
    bed.update?.(dt)
    const x=p.x-home.x,z=p.z-home.z
    const inRoom=abs(x)<5.4&&abs(z)<5.73&&within()
    const show=!!q||hypot(c.position.x-home.x,c.position.z-home.z)<33&&abs(c.position.y-home.y)<10
    if(inRoom||show)furnish()
    if(shelf){
       shelf.root.visible=deskTop.root.visible=show
       if(show&&(inRoom||g.time-anim>.112)){anim=g.time;shelf.update(dt);deskTop.update(dt)}
    }
    if(inRoom&&seen<0&&p.grounded){
       seen=g.time;pr.notes.finch=1
       if(!g.activity)g.notice('Your room · Finch House')
       g.save()
    }
 }
 function offer(){
    bed.offer?.()
    if(q){
       const found=q.wall?!!shelf.pick.model:deskTop.count>1
       const label=q.wall?(found?'Wind it up':'See outing'):(found?'Frame this':'Take a photo')
       const icon=q.wall?(found?'clock':'letter'):(found?'accept':'camera')
       const secondary=q.wall||deskTop.count>1?{icon:'arrow',label:'Next',run:()=>next(1)}:null
       g.offer({id:q.act.id,priority:128,label,icon,run:tap,secondary});return
    }
    if(g.activity||!p.grounded||p.mode!=='foot'||g.time<cool||abs(p.x-home.x)>5.79||abs(p.z-home.z)>6.03||!within())return
    g.offer({id:'shelf',x:b.x+11,y:b.y+1.342,z:b.z-.829,icon:'trophy',label:'Keepsakes',through:true,r:2.69,priority:17,run:()=>start(true)})
    g.offer({id:'desk',x:b.x+13.675,y:b.y+1.151,z:b.z-3.354,icon:'camera',label:'Frame a photo',through:true,r:2.14,priority:16,run:()=>start(false)})
 }
 return {home,b,bed,get shelf(){return shelf},get desk(){return deskTop},before,update,offer,get active(){return !!q}}
}
