// Pennant regatta. A collapsible sailing rig lives with every loan canoe.
// Catch a reach on the lake, then feather down to a paddle in the shallows.
import {sin,cos,max,min,abs,hypot,blend,smooth,clamp,mix} from './kit.js'
import {burgee} from './burgee.js'

export function sailing(g,effects){
 const {player:p,world:w}=g
 let fraction=0,next=0,off=0,holding=false,hoisted=false,canvas=null,spray=0,breeze=0
 function sound(id,k){g.sound?.(id,p.x,p.z,k)}
 function reset(){
    fraction=0;hoisted=holding=false
    p.sail=p.sheet=p.tack=0
 }
 function trim(q,dt){
    const held=q.held&&!g.activity&&!p.angling&&q.z>-.37&&q.brake<.58
    if(!held&&!fraction){
       if(holding||hoisted)reset()
       return 0
    }
    const east=sin(p.yaw),south=-cos(p.yaw)
    // A gust has the direction of the leaves and the laundry. Steer
    // across the wind for top speed. A beam reach still works both ways.
    const wx=g.wind?.x??.76,wz=g.wind?.z??.32,len=max(.16,hypot(wx,wz))
    const forward=(wx*east+wz*south)/len,lateral=(wz*east-wx*south)/len
    const gust=g.weather?.gust||0
    const reach=smooth(.15,.97,abs(lateral))
    const following=smooth(-.83,.87,forward)
    const k=clamp(.43*reach+.33*following+.34*len+.24*gust)
    let catchWind=held
    if(held){
       // Probe a boat length beyond the bow. The free hull can always
       // turn in place or reverse away from a sloping landing.
       const lead=2.42+smooth(5,15,p.speed)*3.14
       if(w.height(p.x+lead*east,p.z+lead*south)>-.21||
          w.height(p.x+east*1.47,p.z+south*1.47)>-.105)catchWind=false
    }
    if(catchWind)holding=true
    else if(!held)holding=false
    fraction=clamp(fraction+(catchWind?dt/.696:-dt/.408))
    p.sail=smooth(0,1,fraction)
    if(!hoisted&&p.sail>.052){
       hoisted=true
       if(next<g.time){sound('hoist',.84);next=g.time+.86}
    }
    if(hoisted&&p.sail<.071&&!catchWind){
       hoisted=false
       if(off<g.time){sound('reef',.77);off=g.time+.66}
    }
    p.sheet=blend(p.sheet||0,catchWind?k:0,5.97,dt)
    p.tack=blend(p.tack||0,lateral*p.sail,4.29,dt)
    breeze=k
    return p.sail
 }
 function power(q,speed){
    const sheet=p.sheet
    const pace=max(0,q.z)*(q.sprint?1.76:1.13)
    const target=7.9+5.81*sheet+pace+.29*(q.boost-1)
    return clamp((target-speed)*2.73,-7.4,7.79)+.14*speed
 }
 function before(){
   if(p.mode!=='canoe'||g.activity){
      if(fraction>0&&g.activity?.id==='fish')sound('reef',.36)
      reset()
   }
 }
 function update(dt){
   if(p.mode!=='canoe'||p.sail<.001){
      if(canvas)canvas.hide()
      return
   }
   canvas??=burgee(g)
   canvas.update(dt)
   if(p.speed<4.7||p.sail<.29)return
   const spraySize=smooth(4.7,15,p.speed)
   const wake=.29+.59*spraySize
   if(p.paddle<.25)effects.wash(p,.481,.94,1.77,wake)
   if(spray>g.time)return
   const side=sin(g.time*34.31)>0?1:-1
   const x=p.x+cos(p.yaw)*.356*side+sin(p.yaw)*1.432
   const z=p.z+sin(p.yaw)*.356*side-cos(p.yaw)*1.432
   effects.pop(x,z,.146+.27*spraySize,-p.yaw+side*.94)
   spray=g.time+.158-.086*spraySize
 }
 reset()
 return {trim,power,before,update,reset,get open(){return !!hoisted},get wind(){return breeze}}
}
