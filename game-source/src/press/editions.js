// The student union's "take one" drawer. Every invitation in this run
// goes to an actual object. Some, like the flock, get up and walk off.
import {grade,subjects} from '../journal.js'
import {palette,clubs,addresses,target} from '../guide.js'
import {bell} from '../festival/route.js'
const {abs,hypot,round,min,floor}=Math

// Object in the room, name, short instructions, motto for the reverse.
const deck={
 pedal:[null,'Book Bikes','Find the library bikes. Ring alongside to join, then throw the orders.','8 AM  /  NOON  /  4 PM  /  8 PM'],
 art:[null,'The Big Chalk','Find the chalk on the quad. Trace the maple leaf and sign your work.','TWENTY DOTS. ONE LEAF.'],
 photo:['portrait','Picture day','Strike your best pose in the photo booth. Take the picture home.','UNLIMITED RETAKES.'],
 sky:['starPlate','Night sky in ink','Draw a constellation. Give it a name and look north after dark.','A BRIGHT IDEA'],
 social:[null,'Parade marshal','Ring three times near a flock of geese. Lead them 15 m at a walk.','KEEP THE FACULTY TOGETHER'],
 kitchen:['barista','Latte art','Make a new friend out of milk foam at the café.','COCOA WHISKERS INCLUDED.'],
 jump:[null,'The Swoop','On a bike, aim down the wooden ramp. Land on both wheels.','NO TEXTBOOKS IN THE BASKET'],
 wild:[null,'Rock Club','Look for the geodes. Polish one to uncover the crystals inside.','FREE ROCKS. SOME ASSEMBLY.'],
 sport:[null,'Off the glass','Sink fifteen points before the buzzer. Two good games can earn the pin.','SHOOT YOUR SHOT'],
 paddle:[null,'Shore bird slalom','Borrow a canoe. Take on the slalom just south of the docks.','MIND THE BUOYS.'],
 music:['duet','Four hands','Step up to the keys in the Bandstand. Play a duet to the end.','SHEET MUSIC INCLUDED'],
 hike:['knots','Ridge line','Take a turn at the peg loom. Trace every line just once with the rope.','GO ON. GET IN A BIND.'],
 flight:[null,'Loonlight','Ring the bell on Horseshoe Pier. Fly over the college on a paper loon.','NIGHTLY AT NINE  /  ENCORES ON REQUEST']
}
export function edition(g){
 const w=g.world,p=g.player
 const book=addresses(w).ids
 const offers=new Map()
 for(const [key,[item,title,hint,seal]] of Object.entries(deck)){
   const mark=key==='flight'?bell:book.get(clubs[key][0])
   if(!mark)continue
   const station=item&&w.byId.get(mark.id)?.stations?.find(s=>s.kind===item)
   const dest=target(mark)
   if(key==='pedal')Object.assign(dest,{x:-1.8,z:4.2})
   offers.set(key,{key,item,station,title,hint,seal,mark,dest,
     placard:key==='pedal'?'Library Walk':key==='jump'?'Pencil Hill':key==='flight'?'Horseshoe Pier':mark.name,
     club:subjects[key]?.[0]||'Jubilee',icon:subjects[key]?.[1]||'stars',ink:palette[key]||'#295780'})
 }
 const distance=q=>hypot(q.dest.x-p.x,q.dest.z-p.z)
 function nextRide(){
   if(g.life?.ride?.joined||g.life?.ride?.near<95)return 0
   const h=g.hour
   return h<8?8-h:h<12?12-h:h<16?16-h:h<20?20-h:32-h
 }
 function sorted(s){
   const now=g.hour,day=g.day,list=[],pins=p.badges?.length||0
   for(const a of offers.values()){
     const past=grade(g.profile.xp[a.key])>1
     const d=hypot(a.dest.x-s.x,a.dest.z-s.z)
     const first=s.keys?.indexOf(a.key)??-1
     let cost=d*.83+(first<0?51:first*23-62)+((day+list.length*7)%4)*14
     if(a.key==='flight'){
       if(pins<6)continue
       if(!g.profile.stamps['loonlight.landing']||now>=19&&now<=22)cost=-380
       else cost+=185
     }
     if(a.key==='pedal'){
       if(nextRide()>.82)cost+=457
       else if(d<140)cost=-150
     }
     if(a.key==='social'&&(now<6.8||now>=20.6))cost+=490
     if(past)cost+=1000
     list.push({a,cost})
   }
   return list.sort((a,b)=>a.cost-b.cost).map(r=>r.a)
 }
 return {offers,sorted,nextRide,distance}
}

