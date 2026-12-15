// West Field rec league. Joining is a local action. No room swaps,
// separate physics scene or menu transitions are needed for a match.
import {gordie} from './sport/gordie.js'
import {grounds} from './sport/fields.js'
import {venue} from './sport/venue.js'
import {practice} from './sport/practice.js'
import {equipment} from './sport/equipment.js'
import {league,playerPool} from './sport/league.js'
import {hoops} from './sport/hoops.js'
import {tennis} from './sport/tennis.js'
import {hockey} from './sport/hockey.js'
import {soccer} from './sport/soccer.js'
import {football} from './sport/football.js'
import {orchardClub} from './sport/orchardClub.js'
import {discGolf} from './sport/disc.js'
import {diamond} from './sport/diamond.js'
const events={hoops,tennis,hockey,soccer,football,baseball:diamond}
const labels={hoops:'Street hoops',tennis:'Play tennis',hockey:'Floor hockey',soccer:'Free kicks',
 football:'Flag football',baseball:'Play ball'}
export function sport(g){
 const fields=grounds(g),park=venue(g,fields)
 const players=playerPool(g),kit=equipment(g)
 kit.begin(null)
 const warmup=practice(g,fields,players,kit,park)
 const course=discGolf(g,park),mascot=gordie(g)
 const orchard=orchardClub(g,course,park)
 let current=null
 function start(id){
   if(g.activity||!events[id]||g.player.mode!=='foot')return false
   warmup.stop()
   const match=league(g,fields[id],kit,park,players,quit)
   current=match
   if(!match.enter(events[id])){current=null;return false}
   // A player joining from the field has arrived, even if the printed
   // invitation points at the sideline table. Keep unrelated detours.
   if(g.nav?.id===fields[id].kiosk)g.nav=null
   return true
 }
 function quit(kind,id){
   if(kind==='stop'){current=null;return}
   if(!current)return
   g.finish()
   if(kind==='again')start(id)
 }
 function before(dt){current?.tick(dt);course.before(dt);mascot.before(dt)}
 function update(dt){
   park.update();course.update()
   if(current)warmup.nextCourt(current.ctx.f,dt)
   else warmup.update(dt)
   mascot.update(dt);orchard.update(dt)
 }
 function offer(){
   if(current){current.offer();return}
   course.offer();mascot.offer();orchard.offer()
   const p=g.player
   if(g.activity||!p.grounded||p.mode!=='foot'||p.airborneRoof||p.gliding)return
   const room=g.world.insidePlayer?g.world.insidePlayer(p):g.world.indoor(p.x,p.z)
   for(const [id,f] of Object.entries(fields)){
     if(!events[id])continue
     const inside=f.inside(p.x,p.z)
     if(id==='hockey'?room?.id!=='arena':!!room)continue
     const join=()=>start(id)
     const onCourt={id:'west-'+id,label:labels[id],icon:f.icon,run:join,secondary:warmup.talk(id)}
     if(inside)g.offer({...onCourt,priority:id==='football'?17:14})
     for(const t of f.spots){
       if(!t||(p.x-t.x)**2+(p.z-t.z)**2>5.461**2)continue
       const marker=t.target||f.club||t
       // The tennis kiosk and points on the map refer to the same court.
       const r=Math.hypot(p.x-marker.x,p.z-marker.z)
       if(r<4.13)g.offer({...onCourt,x:marker.x,y:marker.y,z:marker.z,r:4.16,through:true,priority:19})
       else g.offer({...onCourt,priority:16})
     }
     if(f.club&&(f.club.x-p.x)**2+(f.club.z-p.z)**2<3.67**2){
       const a=f.club
       g.offer({...onCourt,x:a.x,y:a.y,z:a.z,r:3.71,priority:19,through:true})
     }
   }
 }
 return {before,update,offer,start,fields,warmup,course,mascot,orchard,get match(){return current?.ctx||null}}
}
