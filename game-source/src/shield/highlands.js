// Original field stations of the Weather Club. The answer to a bell
// travels up the vein; a second, fainter answer comes off the far wall.
import * as T from '../vendor/three.module.js'
import {bridge} from './bridge.js'
import {chalk} from './chalk.js'
import {weather} from './weather.js'
import {pines} from './pines.js'
import {stone} from './stone.js'
import {handholds,pedalHandoff} from './scramble.js'

const {abs,hypot}=Math
const sites={
 redwing:['Redwing Bluff','West Ridge','Two pitches. Lake all the way down.',16,5.7],
 east:['The Echo Cut','Great Split','Both sides answer.',0,4.12],
 cirrus:['Cirrus Point','North Shore','White quartz above the lake.',-11,5.4]
}
function mark(f){
  const [name,area,info,u,d]=sites[f.key],a=f.edge(u)
  const {x,z}=f.toWorld(u,a.v-d)
  const yaw=f.yaw
  return {id:'cliff-'+f.key,name,area,glyph:'foot',x,z,info,type:'spot',skill:'hike',
    keywords:'climb geology cliff shield weather rock hiking summit',dest:{x,z,yaw}}
}
export function highlands(g,U,atlas){
 const forest=pines(g,U,atlas),powder=chalk(g)
 const {faces}=g.world.shield
 const marks=[],answer=[],sounder={value:new T.Vector4(0,0,0,-9)}
 const solids=[]
 for(const f of faces){
   if(sites[f.key])marks.push(mark(f))
   const canopy=[]
   forest.populate(f,canopy)
   solids.push(stone(g,f,{...U,...powder.plate(f),sounder,canopy:{value:canopy}}))
 }
 const vanes=g.college?.art?weather(g,U):null
 const crossing=g.college?.art?bridge(g):null
 const move=handholds(g,faces),park=pedalHandoff(g,faces)
 function before(dt){
   park(dt)
   crossing?.before(dt)
 }
 function ring(){
   crossing?.ring()
   const p=g.player
   let close=false
   for(const f of faces){
     if(!f.nearby(p.x,p.z,31))continue
     const u=f.toU(p.x,p.z)
     if(abs(u)>f.A)continue
     const a=f.edge(u)
     const d=hypot(a.x-p.x,a.z-p.z)
     if(d>27||a.exposure<2.1||p.y>a.top+11)continue
     close=true
     vanes?.strike(f,u,d)
     answer.push({x:a.x,z:a.z,y:a.top,t:.178+d*.036,k:.64-d*.018})
   }
   if(!close)return
   sounder.value.set(p.x,p.y+1.16,p.z,0)
   if(p.climb?.rock)p.climb.pulse=1
 }
 function update(dt=0){
   forest.update()
   powder.update(dt)
   vanes?.update(dt)
   const s=sounder.value
   if(s.w>=0)s.w+=dt*23
   if(s.w>47)s.w=-9
   for(let i=answer.length-1;i>=0;i--){
     const a=answer[i]
     if((a.t-=dt)>0)continue
     g.sound?.('bell',a.x,a.z,a.k)
     g.fx?.('ring',a.x,a.y+.41,a.z)
     answer.splice(i,1)
   }
 }
 return {marks,solids,move,ring,before,update,vanes,lift:vanes?.lift,crossing:crossing?.crossing,guards:crossing?.pair}
}
