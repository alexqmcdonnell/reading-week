import {hardware} from './brass.js'
import {colours} from './current.js'
import {clamp,smooth} from '../shore.js'
const {abs,max,min,hypot,sin,exp}=Math

// Built into the rock rather than on separate stages. The paired
// instruments face one another across the cut, half a chord apart.
const log={
  // along crest, offset, pole height, club colours, tuning
  redwing:[19.8,2.46,4.47,0xd0341e,67],
  mantle:[13.1,2.74,5.72,0xea4f29,74],
  east:[-3.18,2.49,4.68,0x168b78,69],
  west:[-3.71,2.63,4.12,0xc85626,62],
  cirrus:[-13.83,2.42,5.19,0x21677f,71],
  pencil:[6.87,2.4,2.63,0xc7991c,66]
}
function mast(g,f,U){
 const [u,b,H,ink,note]=log[f.key]
 const {x,z}=f.toWorld(u,f.edge(u).v+b)
 const y=g.world.height(x,z)
 const stamp='shield.'+f.key
 const t={f,u,x,y,z,H,ink,note,stamp,
   up:g.profile?.stamps?.[stamp]?1:0,flow:0,turn:0,age:0}
 t.prop=hardware(g,t)
 t.flags=colours(g,t,U)
 g.world.disc?.(x,z,.16,y-.34,y+max(H,2.1),'weather')
 return t
}
export function weather(g,U){
 const stations=g.world.shield.faces.map(f=>mast(g,f,U))
 let wake=0,climbing=0
 const active=[]
 function strike(f,u,d){
   const t=stations.find(t=>t.f===f)
   if(!t)return
   const span=hypot(d,t.u-u)
   if(span>24)return
   const delay=.168+span*.043
   active.push({t,delay})
   wake=13
 }
 function sound(t){
   const {x,y,z,H,note}=t
   const pan=t.f.key==='east'||t.f.key==='west'
   if(pan){
     const offsets=t.f.key==='east'?[2,5]:[7,12]
     for(let j=0;j<2;j++){
       g.sound?.('windNote',x,z,.77,{note:note+offsets[j],delay:.121+j*.136,stress:!j})
     }
   }
   g.sound?.(pan?'windNote':'roofBell',x,z,.91,{note,delay:.01,stress:true})
   g.fx?.('ring',x,y+H-.56,z)
   t.flow=1;t.age=0
 }
 function update(dt){
   if(wake>0){
      wake=max(0,wake-dt)
      for(let i=active.length-1;i>=0;i--){
        const a=active[i]
        if((a.delay-=dt)>0)continue
        sound(a.t)
        active.splice(i,1)
      }
   }
   const eye=g.camera.position
   for(const t of stations){
      if(t.flow>0){
        t.age+=dt
        t.flow=1-smooth(6.7,11.1,t.age)
      }
      const d=(eye.x-t.x)**2+(eye.y-t.y)**2+(eye.z-t.z)**2
      const show=d<(231+(g.quality??1)*111)**2
      const {body,spin}=t.prop
      body.visible=show
      const done=g.profile?.stamps?.[t.stamp]?1:0
      t.up+=(done-t.up)*(1-exp(-4.71*dt))
      t.flags.update(show,t.up,t.flow)
      if(spin){
        spin.visible=show
        if(show){
          const gust=(g.weather?.gust||0)+.37*sin(t.y+g.time*1.6)
          t.turn+=dt*(.683+1.19*gust+4.9*t.flow+t.up*.673)
          spin.rotation.y=t.f.key==='mantle'?sin(t.turn)*.46+t.flow*6.28:-t.turn
        }
      }
   }
   // A curl above the vane brings a new route within reach. Count time
   // actually rising, never a passing descent through the same air.
   if(g.player?.gliding&&g.player.vy>.76&&lift(g.player)>.48){
      climbing+=dt
      const stamp='shield.airs'
      if(climbing>.671&&!g.profile?.stamps?.[stamp])g.award?.('sky',39,0,'Fair wind',stamp)
   }else climbing=0
 }
 function lift(p){
   if(wake<=0)return 0
   let gain=0
   for(const t of stations){
      if(!t.flow)continue
      const h=p.y-t.y
      if(h< -3.21||h>22)continue
      const dx=p.x-t.x+5.21*t.f.s,dz=p.z-t.z-5.21*t.f.c
      const side=1-smooth(5.1,12.1,hypot(dx,dz))
      gain=max(gain,side*t.flow*smooth(-3.21,-.38,h)*(1-smooth(10.8,22,h)))
   }
   return clamp(gain)
 }
 return {update,lift,strike,stations}
}
