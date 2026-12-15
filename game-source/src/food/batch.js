import {mix,clamp,smooth} from '../shore.js'
import {games,layout,deck} from './batch/routes.js'
import {glazing} from './batch/plates.js'
export {honours} from './batch/plates.js'
import {rolling,launch} from './batch/roll.js'
import {service} from './batch/service.js'
const {min,max,hypot,exp,sin,PI}=Math

// The Culinary Society lent the woodshop their serving trays in 1978.
// The apprentices brought them back with gravity, bells and a fast lane.
export function batch({k,s,mate,round=0,g={},react=()=>{},emit=()=>{}}){
 const spec=games[k],route=layout(k,round)
 const p={...route.start,y:0,vx:0,vy:0,vz:0,travel:0}
 const b={type:'batch',name:spec.name,guest:spec.guest,recipe:k,spec,route,uniform:g.hero?.appearance,
    render:service,act,touch,update,prompt,get surface(){return deck+b.heave+.068},grips:[{},{}],piece:p,
    get focusX(){return p.x},motion:globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches,
    age:0,start:0,finish:0,open:0,bonus:0,caught:0,tx:0,tz:0,roll:0,pitch:0,
    charge:0,bump:-2,toss:-2,exitTime:1.43}
 const glaze=glazing(g,s?.building,mate?.first,b)
 let target=null,mx=0,mz=0,charge=0,hold=false,fanfare=0
 let hopAt=-2,speak=-10,cued=false
 function ring(note,gain=1){
   if(g.sound)g.sound('tinBell',g.player?.x,g.player?.z,gain,{key:note})
   else emit('tinBell',gain)
 }
 function impact(o,v){
   if(o)o.when=b.age
   if(o?.kind==='lid')route.goal.when=b.age
   if(b.age-b.bump<.121)return
   b.bump=b.age
   const id=o?.kind==='spring'?'bounce':o?.kind==='star'||o?.kind==='lid'?'chink':k==='soup'?'pearl':o?'knock':'peg'
   emit(id,min(.698,v*.31))
 }
 function chime(q){
   q.hit=true;q.when=b.age
   glaze?.mark(b.caught+1)
   ring(b.caught++)
   react('grin',b.caught===3?'Ready!':b.caught===1?'Ding!':'')
   if(b.caught===3)b.open=b.age
   speak=b.age
 }
 function star(){
   b.bonus=b.age;glaze?.mark(4)
   ring(3)
   react('ooh','Extra!')
   speak=b.age
 }
 function pot(){
   b.finish=b.age
   hold=false;b.charge=0
   p.fx=p.x;p.fz=p.z;p.fy=p.y
   emit(k==='soup'?'pour':'drop',.7)
 }
 const run=rolling(b,impact,pot,chime,star)
 function touch(x,z,phase){
   if(phase==='cancel'){target=null;return}
   if(phase==='end'){
     // Even a tap entirely between two frames is a little nudge.
     if(target&&b.age-target.since<.148)target.until=max(.596,b.age)+.116
     else target=null
     return
   }
   if(b.finish)return
   if(phase==='start')target={x,z,since:b.age}
   if(target){target.x=x;target.z=z}
 }
 function act(side){
   if(!side&&!b.finish&&!hold&&p.y<=.018&&b.age>.394){
     charge=0;hold=true
   }
 }
 function hop(){
   hold=false
   if(p.y>.018||b.age-hopAt<.216){b.charge=0;return}
   launch(p,b)
   b.charge=0
   b.toss=hopAt=b.age
   emit('swish',.623)
   if(b.age-speak>1.6){react('ooh');speak=b.age}
 }
 function prize(){
   glaze?.burn()
   const seal='batch.'+k
   if(g.profile?.notes){
     const pages=g.profile.notes
     if(b.bonus&&!pages[seal]&&g.pantry?.grant(spec.food)){
        pages[seal]=1
        return {done:true,best:true,after:spec.extra}
     }
   }
   return {done:true,best:!!b.bonus,after:spec.after}
 }
 function update(dt,i={}){
   b.age+=dt
   if(b.done)return
   if(b.finish){
     run(dt,0,0)
     const t=b.age-b.finish,f=smooth(0,.48,t)
     p.x=mix(p.fx,route.goal.x,f);p.z=mix(p.fz,route.goal.z,f)
     p.y=p.fy*(1-f)+sin(f*PI)*.207
     if(!fanfare&&t>.46){fanfare=1;ring(3);react('wink','Order up!')}
     if(t>.784){b.done=true;return prize()}
     return
   }
   if(b.age<.594)return
   const lx=i.lookX||0,lz=-(i.lookY||0)
   mx=clamp(mx*exp(-dt*10)+lx*3.13,-1,1)
   mz=clamp(mz*exp(-dt*10)+lz*3.13,-1,1)
   let x=(i.x||0)+mx,z=-(i.z||0)+mz
   if(target?.until&&b.age>target.until)target=null
   if(target){
     // Tip towards a fingertip or unlocked cursor. The person opposite
     // you levels the tray as you approach, carrying a little momentum.
     x=(target.x-p.x)*6.8-p.vx*.714
     z=(target.z-p.z)*6.8-p.vz*.714
   }
   const force=hypot(x,z)
   if(!b.start){
     if(force<.055&&!hold&&!i.jump)return
     b.start=b.age
   }
   const maxInput=max(1,force)
   if(i.jump&&!hold&&p.y<.017)act(0)
   if(hold){
     charge+=dt
     b.charge=smooth(.08,.511,charge)
     if(!i.actionHeld)hop()
   }
   run(dt,x/maxInput,z/maxInput)
   glaze?.mark()
   if(!cued&&b.age-speak>2.7&&!b.bonus&&hypot(p.x-route.star.x,p.z-route.star.z)<.25){
     react('think','Hop!');cued=true
   }
 }
 function prompt(){
   let sub=''
   if(!b.start||b.caught===0&&b.age-b.start<3.75)sub=g.touch?'Drag to ring the bells':g.pad?'Stick · Ring the bells':'WASD · Ring the bells'
   if(b.caught===3&&!b.finish)sub='Into the pot!'
   return {labels:b.finish?[]:[hold?'Release':'Hop'],icons:['jump'],brief:sub?{sub}:null}
 }
 return b
}
