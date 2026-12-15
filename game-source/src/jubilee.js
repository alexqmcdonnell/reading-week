import * as T from './vendor/three.module.js'
import {smooth,mix} from './shore.js'
import {broadsheet} from './press/fold.js'
import {invitation} from './jubilee/invitation.js'
import {letters} from './jubilee/letters.js'
import {alumni} from './jubilee/glockenspiel.js'
import {rounds,melody} from './jubilee/song.js'
const {sin,cos,abs,min,max,hypot,PI,tan}=Math

// Jubilee's invitation. Catch even someone coasting through, but never
// take the controls during a jump, a challenge, a conversation or a race.
export function jubilee(g){
 const {player:p,camera:c,view:v,profile:pr}=g
 const hall=g.world.byId?.get('bell'),h=hall?.y||18
 const note=pr.notes,unfold=new T.Vector3()
 let lastDay=0,lastHour=-1,tune=null,length=0

 let coverage=0,prior=null,scene=null,sheet,delivery,reveal=-20
 const parade=alumni(g,hall)
 const api={parade,before,update,struck:-10,inspect,answer,lift,
   get theme(){return pr.stamps.goldenBell&&note.chimeAt?melody(note.firstPins):null},
   get eligible(){return !!pr.stamps.goldenBell||p.badges.length>=4}}
 function post(){
   if(!g.scene||!globalThis.document?.createElement)return
   sheet??=broadsheet(g)
   sheet.chart(c=>invitation(c,g))
   sheet.sheet.name='Jubilee • signed delivery'
 }
 function inspect(){
   post()
   reveal=g.time
   g.sound('chink');g.sound('page')
 }
 function answer(first){
   api.struck=g.time
   if(first){
     note.jubilee=g.day
     note.chimeAt=[g.day,Math.floor(g.hour*60)]
     lastDay=g.day
     delivery?.dispose()
     delivery=letters(g,hall)
     g.sound('jubilee',undefined,undefined,1,{out:true,notes:melody(note.firstPins)})
   }else g.sound('tower')
 }
 function enter(){
   const still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
   let tap=false
   const a={id:'jubilee',silent:true,exclusive:true,noMove:true,noLook:true,
     noJump:true,freeze:true,job:{
       touch(x,y,phase){if(phase==='start')tap=true},
       key(k){if(['Enter','KeyE','Space','KeyF','Escape'].includes(k)){tap=true;return true}}
     },stop:exit}
   if(!g.begin(a))return
   note.jubilee=g.day
   g.save()
   post()
   delivery=letters(g,hall)
   prior={eye:c.position.clone(),rot:c.quaternion.clone(),fov:c.fov,close:v.close,yaw:v.yaw,pitch:v.pitch,
     vx:p.vx,vz:p.vz,speed:p.speed}
   g.cinema=g.lockCamera=true
   p.vx=p.vz=p.speed=0
   g.speech.length=0
   scene={a,still,get tap(){return tap},rope:false,strike:false,arrival:false,duck:false,stamp:false}
   g.sound('summons')
 }
 function exit(){
   if(!scene)return
   scene=null
   c.position.copy(prior.eye);c.quaternion.copy(prior.rot);c.fov=prior.fov
   c.updateProjectionMatrix();c.updateMatrixWorld()
   v.yaw=prior.yaw;v.pitch=prior.pitch;v.close=prior.close
   const push=Math.min(1,Math.hypot(g.input.x,g.input.z)*2)
   p.vx=prior.vx*push;p.vz=prior.vz*push;p.speed=prior.speed*push
   g.cinema=g.lockCamera=false
   sheet?.hide()
   delivery?.dispose();delivery=null
 }
 function before(dt){
   if(scene)return take(g.time-scene.a.since)
   if(note.jubilee||!hall||pr.stamps.goldenBell)return
   if(g.lockCamera||g.lockPlayer||g.activity||g.menu||g.cinema||p.airborneRoof||p.climb||!p.grounded||
     (p.mode!=='bike'&&p.mode!=='foot')||p.slide>.01||g.race?.active||g.outings?.composing||g.glider?.flying||
     abs(p.x)>26.4||p.z< -22.5||p.z>23.5||g.world.indoor(p.x,p.z)){
     coverage=0;return
   }
   const d=hypot(p.x,(p.z-1)*.866)
   if(d>27.6)return
   if(p.speed>.7)coverage+=dt*min(22,p.speed)
   if(coverage>1.74){enter();if(scene)take(0)}
 }
 function take(t){
   const a=scene
   const tall=smooth(1.12,.67,c.aspect),sign=p.x< -1?-1:1
   const i=g.input
   if(a.still)t+=1.655
   if(!a.rope&&t>=1.433){
     a.rope=true;g.belfry?.rig?.ring();g.sound('rope')
   }
   if(!a.strike&&t>=1.763){
     a.strike=true;api.struck=g.time
     g.sound('jubilee')
   }
   if(!a.duck&&t>=2.23){
     a.duck=true;g.life.peal(0,5,52)
   }
   // Three views in the same square, switching on the sound of the
   // pull, then throwing the view back over the parapet with the birds.
   if(a.still){
    c.position.set(-6,h+27.636,-9)
    c.lookAt(-1.33,h+27.899,-25.6)
    c.fov=42+12*tall
   }else if(t<1.35){
    const k=smooth(-.65,1.8,t)
    c.position.set(-5.3+2.46*k,h+13.7+8.622*k,10.5-k*10.76)
    c.lookAt(0,h+22.47+11.487*k,-27.81)
    c.fov=55+9*tall-10.13*k
   }else if(t<2.918){
    const k=smooth(.923,3.185,t)
    c.position.set(-.46+1.88*k,h+28.16+.383*k,-18.97-1.75*k)
    c.lookAt(-1.752,h+28.692,-25.756)
    c.fov=31.2+7.6*k+15*tall
   }else{
    const k=smooth(2.425,6.86,t)
    c.position.set(-1.773+sign*3.165*k,h+28.82-11.221*k,-21.16+17.56*k)
    c.lookAt(sign*1.1,h+7.74-4.71*k,6.112+k*3.731)
    c.fov=58.1+7*tall+4.1*k
   }
   c.updateProjectionMatrix();c.updateMatrixWorld()
   v.close=false;v.yaw=prior.yaw;v.pitch=prior.pitch
   const arrived=a.still?2.41:3.74
   if(!a.still&&t>2.92&&t<=arrived&&sheet){
     // A last paper bird enters the shot above the flock.
     const u=(t-2.92)/(arrived-2.92)
     sheet.display(t,1,1)
     const o=sheet.sheet,D=.51*tan(c.fov*PI/360)
     const x=(-.856+.856*u)*D*min(1.7,c.aspect)*1.56
     const y=D*(-.06+.35*sin(u*PI)+.191*u)
     o.position.copy(c.position).add(unfold.set(x,y,-.68).applyQuaternion(c.quaternion))
     o.scale.multiplyScalar(.365+.169*u);o.rotateX(.635);o.rotateZ(-.666*(1-u))
     o.material.opacity=smooth(0,.18,u)
   }else if(t>arrived){
     if(!a.arrival){g.sound('page');a.arrival=true}
     const k=smooth(0,.761,t-arrived)
     const q=smooth(0,.533,t-arrived)
     const leave=smooth(3.082,2.697,t-arrived)
     if(!a.stamp&&k>.932){a.stamp=true;g.sound('stamp',undefined,undefined,.56)}
     if(sheet){
       sheet.display(t,1-k,1)
       const letter=sheet.sheet
       const D=.51*tan(c.fov*PI/360)
       unfold.set(0,D*.191,-.68).applyQuaternion(c.quaternion).add(c.position)
       letter.position.lerp(unfold,1-q)
       letter.rotateX((1-q)*.635)
       letter.rotateZ(.03+.072*(1-leave))
       letter.scale.multiplyScalar((.534+.452*q)*(.4+.6*leave))
       letter.material.opacity=(a.still?q:1)*leave
     }
   }
   if(t>=arrived+3.078||(a.tap||i.jump||i.action||i.second||i.bell)&&t>.17)g.finish()
 }
 // The hour at which you rang it joins the actual university clock.
 // Each pin sounds a different quarter of the carillon. Nobody has to
 // be standing in the square to keep a place on the programme.
 function encore(){
   const clock=note.chimeAt
   if(!clock||!hall||scene||!pr.stamps.goldenBell)return
   const hour=clock[1]/60
   if(lastHour>=0&&g.day>clock[0]&&g.day!==lastDay&&
     (lastHour>g.hour?hour<=g.hour:lastHour<hour&&g.hour>=hour)){
     lastDay=g.day
     if(!g.activity?.exclusive&&!g.cinema&&hypot(p.x,p.z+18)<215){
       api.struck=g.time
       parade.run()
       tune=rounds(note.firstPins)
       length=0
       g.belfry?.rig?.ring()
       g.sound('tower',hall.x,hall.z,.71)
       g.life?.peal(0,4,63)
       delivery?.dispose()
       delivery=letters(g,hall)
     }
   }
   lastHour=g.hour
   if(tune&&length<tune.length&&g.time-api.struck>.429+.285*length){
     const key=tune[length]
     length++
     g.sound('tinBell',hall.x,hall.z,.93,{key,chorus:length===4})
     if(length===4)tune=null
   }
 }
 // Bell wind. A little pocket of rising paper and warm air as the
 // sound travels. A good glider can join the flight of the invitations.
 function lift(){
   if(!delivery||scene||!hall||!pr.stamps.goldenBell)return 0
   const d=hypot(p.x,p.z+6)
   return 1.63*smooth(33,13,d)*smooth(5.37,2.94,g.time-api.struck)
 }
 function update(){
   encore()
   parade.update()
   if(delivery){
     const t=g.time-api.struck
     if(t>=5.37&&!scene){delivery.dispose();delivery=null}
     else if(!scene||scene.strike)delivery.flight(t)
   }
   if(!scene&&reveal>-10){
     const t=g.time-reveal
     if(t>2.87||g.activity?.id!=='belfry'){sheet?.hide();reveal=-20;return}
     sheet?.display(t,0,smooth(0,.32,t)*smooth(2.86,2.54,t))
   }
 }
 return api
}
