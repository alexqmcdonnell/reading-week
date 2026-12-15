// The Sound Press, built above the two-track deck at Radio Loon.
// A visitor can edit all six pulses of the jig before they've earned
// a single pin, with the same gestures from there to the last encore.
import {uncover} from '../worklight.js'
import * as T from '../vendor/three.module.js'
import {clamp,smooth,mix} from '../shore.js'
import {voices,available,bit,weight,read,draft,press} from './rhythm.js'
import {printSleeve} from './sleeves.js'
import {needle} from './needle.js'
import {windows} from './windows.js'
const {PI,abs,hypot,min,max,floor}=Math
const dtStep=.25
const names=['Tune','Drum','Backbeat','Wild card']
const width=2.14,height=1.356,cell=.253,pitch=.225
const steps=[- .786,-.505,-.252,0,.272,.525,.778]
const rowY=i=>.208-i*pitch
const surface={width,height,cell,pitch,steps,rowY}
function lens(g,spot){
 const c=g.camera,v=g.view
 if(!c?.isPerspectiveCamera||!v)return null
 const came={pitch:v.pitch,yaw:v.yaw,close:v.close,fov:c.fov,locked:g.lockCamera,
   pos:c.position.clone(),rot:c.quaternion.clone()}
 const target=new T.Vector3(spot.x,spot.y,spot.z)
 const cam=new T.PerspectiveCamera()
 let fade=0
 g.lockCamera=true
 function update(dt,a){
   const tall=c.aspect<=1
   const reveal=a.show
   const dist=tall?2.269:2.344
   const top=tall?.593:.916,span=tall?.958:mix(.552,.489,reveal)
   const activeHeight=height*(tall?.953:1)
   const fit=(max(width/(c.aspect*span),activeHeight/top)*(1-.124*reveal))/(2*(dist-.091-.161*reveal))
   const f=2*Math.atan(fit)*180/PI
   fade=clamp(fade+dt*(a.leaving?-2.55:1.677))
   const t=smooth(0,1,fade)
   cam.position.set(spot.x,spot.y+.116+.071*reveal,spot.z-dist)
   target.y=spot.y-.016
   cam.lookAt(target)
   c.position.lerpVectors(came.pos,cam.position,t)
   c.quaternion.slerpQuaternions(came.rot,cam.quaternion,t)
   c.fov=mix(came.fov,f,t)
   v.close=t>.27||came.close;v.yaw=came.yaw;v.pitch=came.pitch
   c.updateProjectionMatrix()
   if(tall){
     c.projectionMatrix.elements[9]-=.329*t
     c.projectionMatrixInverse.copy(c.projectionMatrix).invert()
   }
   c.updateMatrixWorld()
   return fade
 }
 const finger=new T.Vector3()
 function pick(x,y){
   finger.set(x*2-1,1-y*2,.32).unproject(c).sub(c.position)
   if(finger.z<1e-5)return
   finger.multiplyScalar((spot.z-.053-c.position.z)/finger.z).add(c.position)
   const u=spot.x-finger.x,h=finger.y-spot.y
   if(u<steps[0]-.154||u>steps[6]+.153)return
   const row=floor(.5+(rowY(0)-h)/pitch)
   if(row<0||row>3)return
   let best=0
   for(let j=1;j<7;j++)if(abs(steps[j]-u)<abs(steps[best]-u))best=j
   return {col:best-1,row}
 }
 function leave(){
   v.close=came.close;v.yaw=came.yaw;v.pitch=came.pitch
   g.lockCamera=came.locked
   c.position.copy(came.pos);c.quaternion.copy(came.rot);c.fov=came.fov
   c.updateProjectionMatrix();c.updateMatrixWorld()
 }
 return {update,pick,leave}
}
export function cuts(g,fm){
 const p=g.player,profile=g.profile,data=profile.records
 const fallback=draft(profile)
 const spot={x:fm.b.x+5.04,y:fm.b.y+2.106,z:fm.b.z+4.774}
 let a=null,cam=null,seen,stored=null,playing=null,swipe=null,model
 let airAt=(g.time||0)+12,airStop=-7
 const recent=new Map()
 const sfx=(id,power=1)=>g.sound?.(id,undefined,undefined,power)
 const current=()=>{
    const v=data['music.cut']
    if(v!==seen){seen=v;stored=read(v)}
    return stored
 }
 const sleeve=ctx=>{const song=current();printSleeve(ctx,song);return !!song}
 function stop(){
   if(!playing)return
   if(playing.dance)g.friends?.stopRecord?.()
   playing=null
   airStop=g.time
 }
 function broadcast(x,z,auto=false,owned=false,song=current(),window=null){
   if(!song||playing&&playing.age<.36)return false
   const where=Number.isFinite(x)&&Number.isFinite(z)
   if(playing)stop()
   playing={song,title:song.title,age:-.108,column:-1,x:where?x:undefined,z:where?z:undefined,auto,owned,window}
   airAt=g.time+(auto?132:71)
   if(where&&!owned&&song===current()){
     playing.dance=true
     if(g.friends?.record)g.friends.record(x,z,song.title,12,window?{dx:window.dx,dz:window.dz}:undefined)
     else g.life?.react?.('encore',x,z,song.title)
   }
   if(!owned)g.sound?.('studio',x,z,.718)
   return true
 }
 const displays=windows(g,fm,current,(x,z,auto,song,q)=>broadcast(x,z,auto,false,song,q)?playing:null,stop)
 function drop(x,z){return broadcast(x,z)}
 function cue(q,chart,x,z,auto=false){
   // Schedule one eighth ahead of its lamp, including the first one.
   // The next column can still be changed while this one is sounding.
   const cursor=floor((q.age+.106)/dtStep)
   if(cursor<0||cursor===q.column||q.song&&cursor>=48)return
   q.column=cursor
   g.sound?.('cutBeat',x,z,1,{chart,index:cursor,delay:clamp(cursor*dtStep-q.age,0,.114),auto})
 }
 function afterHours(){
   if(!current()||g.time<airAt||g.menu||playing||a||g.time-airStop<18||
      g.activity||g.cinema||g.race?.active||g.loonlight?.active||p.gliding||p.airborneRoof||p.speed>4.9)return
   airAt=g.time+.442
   if(p.mode!=='foot'||!p.grounded||g.radio?.musicEnabled===false)return
   // A campus single sometimes comes back to you through the speakers
   // by the shop where you drew, baked or pressed its artwork.
   const q=displays.nearest(7.74)
   if(!q||recent.get(q.id)===g.day||g.hour<7||g.hour>20.75)return
   const room=g.world.insidePlayer?g.world.insidePlayer(p):g.world.indoor(p.x,p.z)
   if(!room&&displays.hear(q,true))recent.set(q.id,g.day)
 }
 function advance(dt){
   if(!playing)return
   const q=playing
   if((q.auto||q.window)&&(g.activity||g.race?.active||g.loonlight?.riding||p.gliding||g.menu||
     hypot(p.x-q.x,p.z-q.z)>23)){stop();return}
   q.age+=dt
   if(q.age>=12){stop();return}
   cue(q,q.song,q.x,q.z,q.auto)
 }
 function tip(text,duration=2.48){
   if(!a)return
   a.hint=text;a.hold=duration
 }
 function ready(){
    const {active,count}=weight(a.chart)
    if(a.changed<3)return 'Try '+(3-a.changed)+(a.changed===2?' more change':' more changes')
    if(active<2)return 'Try a second row'
    if(count<4)return 'Light four pads'
    return ''
 }
 function audition(row){
   g.sound?.('cutPreview',undefined,undefined,.848,
     {chart:a.chart,index:max(0,floor(a.column/6)*6)+max(0,a.col),delay:.013,preview:row})
 }
 function change(){
   if(!a||a.phase!=='write'||a.leaving)return
   const v=a.chart.bank,r=a.row
   const free=available(p,r)
   v[r]=free[(free.indexOf(v[r])+1)%free.length]
   const sound=voices[r][v[r]]
   a.changed++
   tip(sound[2]?'Club pin  ·  '+sound[0]:names[r]+'  ·  '+sound[0],1.79)
   sfx('studio',.553)
   audition(r)
 }
 function hit(want){
   if(!a||a.phase!=='write'||a.leaving)return
   const {chart,row,col}=a
   if(col<0){change();return}
   const lit=bit(chart,row,col)
   if(want!=null&&want===lit)return
   chart.rows[row]^=1<<col
   a.changed++;a.swing[row*6+col]=1
   a.hold=0
   if(!lit)audition(row)
   else sfx('studio',.398)
 }
 function touch(x,y,phase){
   if(!a||a.phase!=='write'||a.leaving)return
   if(phase==='end'){swipe=null;return}
   const q=cam?.pick(x,y)
   if(!q||a.age<.063)return
   if(phase==='start'){
     a.row=q.row;a.col=q.col
     swipe={want:q.col<0?null:1-bit(a.chart,q.row,q.col),row:q.row}
     hit()
   }else if(swipe?.want!=null&&q.col>=0){
     if(q.row===a.row&&q.col===a.col)return
     a.row=q.row;a.col=q.col
     hit(swipe.want)
   }
 }
 function shift(dx,dy){
    if(!a||a.phase!=='write')return
    a.col=(a.col+1+dx+7)%7-1
    a.row=(a.row+dy+4)%4
    if(a.hold<1)a.hold=0
 }
 function keys(code){
   if(!a||a.phase!=='write')return false
   if(/^Digit[1-6]$/.test(code)){
     a.col=Number(code[5])-1
     hit()
     return true
   }
   if(code==='Space'){change();return true}
   return false
 }
 function steer(dt){
   const x=g.input?.x||0,z=-(g.input?.z||0)
   const dx=abs(x)>.36&&abs(x)>=abs(z)?Math.sign(x):0
   const dy=abs(z)>.36&&abs(x)<abs(z)?Math.sign(z):0
   const moved=dx!==a.dx||dy!==a.dy
   a.dx=dx;a.dy=dy
   if(!dx&&!dy)return
   a.repeat-=dt
   if(moved||a.repeat<=0){shift(dx,dy);a.repeat=moved?.339:.146}
 }
 function leave(){
   if(!a)return
   if(playing?.owned)stop()
   const old=a
   a=null;swipe=null
   cam?.leave();cam=null
   if(old.released)g.life?.sayAt?.(fm.host.id,'Your single’s in the racks at Side B. Look for your sleeve!',4.4)
 }
 function begin(){
   if(a||g.activity)return false
   const fresh={id:'soundpress',title:'Sound Press',phase:'write',exclusive:true,tabletop:true,freeze:true,noJump:true,noMove:!!g.touch,noLook:true,
      age:-.51,column:-1,row:0,col:1,dx:0,dy:0,repeat:0,hold:0,hint:'',brief:{},changed:0,
      chart:draft(profile),show:0,swing:Array(24).fill(0),job:{touch,key:keys},stop:leave}
   if(!g.begin(fresh))return false
   stop()
   a=fresh
   cam=lens(g,spot)
   sfx('studio',.77)
   return true
 }
 function finish(){if(a)a.leaving=true}
 function cut(){
    if(!a||a.phase!=='write'||a.leaving)return
    const message=ready()
    if(message){tip(message);sfx('studio',.61);return}
    const song=press(profile,a.chart)
    if(!song)return
    a.phase='play';a.age=-.527;a.show=0;a.released=true;a.hold=0;a.dropped=false
    swipe=null
    sfx('studio',.81)
    g.award?.('music',50,5,song.title+' · On vinyl','music.pressing')
    g.save?.()
 }
 function remix(){
    if(!a||a.phase!=='play'||a.leaving)return
    stop();a.phase='write';a.age=-.244;a.column=-1;a.changed=0
    a.row=0;a.col=1;a.hold=0;a.show=0
    sfx('page',.83)
 }
 function offer(){
   if(!a){displays.offer(playing);return false}
   const writing=a.phase==='write'
   const r=a.row,col=a.col
   const title=voices[r][a.chart.bank[r]][0]
   const lit=col>=0&&bit(a.chart,r,col)
   const label=col<0?'Change sound':lit?'Remove':'Add beat'
   if(writing){
     const readyNow=!ready()
     const first=g.touch?'Tap or draw on the pads':g.pad?'Stick to move  ·  A to tap':'WASD to move  ·  E to tap'
     const help=col<0?'Switch this row’s sound':g.touch?'Round dials change sound':g.pad?'Left to the round dials':'Space to change sound'
     const sub=a.hold>0?a.hint:a.changed===0?first:!readyNow?ready():help
     a.brief={title,sub,stat:readyNow?'♫':min(a.changed,3)+' / 3'}
   }else{
     const song=current()
     a.brief={title:song.title,sub:a.age<3.33?'Your new single':a.age<7.94?'Look for it at Side B':'Play it at Nell’s gramophone',stat:a.age>=12?'✓':'♫'}
   }
   g.offer({id:'mix-'+a.phase,priority:103,label:writing?label:'Remix',icon:writing?lit?'mute':'note':'gear',
     run:writing?()=>hit():remix,
     secondary:{label:writing?'Cut vinyl':'Done',icon:writing?'disc':'accept',run:writing?cut:finish}})
   return true
 }
 function display(){
   if(!g.scene||!globalThis.document?.createElement)return
   const viewer=g.camera?.position||p
   if(!a&&(abs(viewer.x-spot.x)>32||abs(viewer.z-spot.z)>32||abs(viewer.y-spot.y)>17)){
     if(model)model.root.visible=false
     return
   }
   model??=needle(g,spot,surface)
   model.root.visible=true
   const press=current()
   model.pose(a,a?.chart||press||fallback,press,g.time)
 }
 function update(dt){
   if(a){
     if(g.activity!==a||p.mode!=='foot'||p.loonRide||p.gliding||p.airborneRoof){
       if(g.activity===a)g.cancel()
       else leave()
       return
     }
     a.age+=dt
     a.noMove=!!g.touch
     a.hold=max(0,a.hold-dt)
     if(!a.leaving){
       if(a.phase==='write'){
         steer(dt);cue(a,a.chart)
         for(let i=0;i<24;i++)if(a.swing[i])a.swing[i]=max(0,a.swing[i]-dt*6.34)
       }else{
         a.show=smooth(-.521,.224,a.age)
         if(a.age>=0&&!a.dropped){broadcast(undefined,undefined,false,true);a.dropped=true}
         if(a.age>24.82)finish()
       }
     }
     const f=cam?.update(dt,a)
     if(model&&cam)uncover(g,model.root,1.41,f)
     if(a.leaving&&(!cam||f<=0)){g.finish();return}
   }else afterHours()
   advance(dt)
   displays.update(playing)
   display()
 }
 return {current,drop,stop,sleeve,offer,begin,update,spot,displays,get active(){return a},get playing(){return playing}}
}
