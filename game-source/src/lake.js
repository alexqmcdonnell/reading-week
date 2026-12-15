// Bellwether Marine Club • the lake belongs to everybody.
import {piers} from './lake/piers.js'
import {surface} from './lake/surface.js'
import {canoes,patrol} from './lake/boats.js'
import {waterClubs} from './lake/regatta.js'
import {clubhouse} from './lake/clubhouse.js'
import {angling} from './lake/angling.js'
import {ferry} from './lake/ferry.js'
import {skipping} from './lake/stones.js'
import {picnic} from './lake/picnic.js'
import {beaches} from './lake/beach.js'
import {fleet} from './lake/fleet.js'
import {sailing} from './lake/sailing.js'
import {guests} from './lake/guests.js'
import {signals} from './lake/signals.js'
import {choir} from './lake/choir.js'
import {charts} from './lake/chart.js'
// Each sheltered beach is hundreds of metres from the quad. Keep
// its chairs, beach balls and stone game as a single persistent set,
// making them on the first approach or an explicit request for a site.
function approach(g,points,range,build){
 let set
 function get(){return set??=build()}
 function before(dt){
   if(!set){
     const o=g.camera.position,p=g.player
     for(const s of points){
       if((o.x-s.x)**2+(o.z-s.z)**2<range*range||(p.x-s.x)**2+(p.z-s.z)**2<35**2){get();break}
     }
   }
   set?.before?.(dt)
 }
 return {get,before,update(dt){set?.update?.(dt)},offer(){set?.offer?.()}}
}
export function lake(g){
 const docks=piers(g),water=surface(g),boats=canoes(g,water)
 const canvas=sailing(g,water),pair=guests(g,boats,water)
 const outposts=signals(g,boats,water),chart=charts(g,outposts.sites)
 const crew=patrol(g,water,boats)
 const clubs=approach(g,[{x:79,z:357}],284,()=>waterClubs(g,boats,water))
 const launch=ferry(g,water)
 const sails=fleet(g,water),notes=choir(g,water)
 const indoor=clubhouse(g,boats,()=>launch)
 const fishing=angling(g,water,boats)
 const strands=g.world.spots.filter(a=>a.kind==='skip')
 const beach=approach(g,strands,146,()=>skipping(g,water))
 const lunch=picnic(g)
 const summer=approach(g,strands,194,()=>beaches(g,water))
 const systems=[docks,boats,crew,clubs,launch,indoor,fishing,beach,lunch,summer,sails,canvas,pair,outposts,chart,notes,water]
 return {
   boats,sailors:crew.sailors,docks,fishing,lunch,sails,
   get clubs(){return clubs.get()},get summer(){return summer.get()},get beach(){return beach.get()},
   ferry:launch,water,sailing:canvas,guests:pair,signals:outposts,chart,notes,
   before(dt){for(const s of systems)s.before?.(dt)},
   update(dt){for(const s of systems)s.update?.(dt)},
   offer(){for(const s of systems)s.offer?.()}
 }
}
