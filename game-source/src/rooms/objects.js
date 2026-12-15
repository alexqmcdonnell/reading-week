// The location of a playable object is authored together with the furniture
// that supports it. Both the object and a standing point are in world space.
import {offset,rng} from '../shore.js'
const {sin,cos,atan2,PI,abs}=Math
export const E=PI/2,N=PI,W=-E
const catalogue={
 portrait:['Photo booth','camera','photo'],gears:['Wind the clock','stars','art'],lift:['Ride the lift','arrow','sky'],journal:['Open the ledger','book','social'],
 book:['Borrow a book','book','art'],study:['Study desk','book','art'],coffee:['House coffee','mug','kitchen'],
 tart:['Butter tart','food','kitchen'],barista:['Work a shift','mug','kitchen'],seat:['Take a seat','seat','social'],
 outfit:['Try on a jacket','pack','social'],pinball:['Play pinball','game','sport'],theatre:['On stage','stars','art'],
 print:['Make a print','book','art'],bike:['Workshop','bike','pedal'],record:['Spin a record','note','music'],
 bagel:['Fresh bagel','bagel','kitchen'],copy:['Make a zine','book','art'],kite:['Borrow a kite','stars','sky'],
 cider:['Apple cider','cup','kitchen'],soup:['Soup of the day','mug','kitchen'],experiment:['Run an experiment','stars','wild'],
 plant:['Tend the plants','leaf','wild'],herbarium:['Press a leaf','leaf','wild'],rock:['Identify a rock','pick','hike'],
 telescope:['Look through','stars','sky'],radio:['Tune the set','note','music'],syrup:['Maple taffy','leaf','kitchen'],
 fish:['Smoked lake trout','fish','kitchen'],timetable:['Check departures','map','social'],paddle:['Borrow a paddle','paddle','paddle'],
 swim:['Take a dip','wave','paddle'],flower:['Choose an orchid','leaf','wild'],tank:['Study the fish','fish','wild'],
 bird:['Watch for birds','leaf','wild'],honey:['Wildflower honey','food','kitchen'],paint:['Pick up a brush','pick','art'],
 organ:['Play the keys','note','music'],knots:['Tie a knot','pick','hike'],laundry:['Find a pair','game','social'],
 hockey:['Stick and puck','ball','sport'],camera:['Try the camera','camera','photo'],pie:['Apple pie','food','kitchen'],
 egg:['Collect an egg','pick','kitchen'],carve:['Whittle a spoon','pick','art'],tea:['Steep a tea','mug','kitchen'],
 map:['Trail map','map','hike'],light:['Try the lens','stars','sky'],fishgear:['Borrow a rod','fish','wild'],
 photo:['Open the album','camera','photo'],music:['Play a tune','note','music'],art:['Sketchbook','book','art'],
 food:['Kitchen sampler','food','kitchen'],game:['Play a hand','dice','sport']
}
export const signatures={
 bell:'gears',archives:'book',stage:'theatre',mugs:'coffee',union:'outfit',prints:'print',
 bike:'bike',sleeves:'outfit',discs:'record',bagel:'bagel',fix:'copy',butter:'tart',kite:'kite',pub:'pinball',flock:'book',spoon:'soup',
 finch:'pinball',eden:'study',harvey:'journal',lark:'study',till:'experiment',works:'print',glass:'plant',botany:'herbarium',
 geology:'rock',astro:'telescope',rescue:'radio',tuck:'pinball',maple:'syrup',market:'cider',ferry:'timetable',boathouse:'paddle',
 chippy:'fish',dive:'pinball',lifeguard:'swim',orchid:'flower',aquatic:'tank',pond:'bird',apiary:'honey',gallery:'paint',
 chapel:'organ',rope:'knots',field:'paddle',laundry:'laundry',common:'study',gannet:'journal',nook:'book',wool:'outfit',
 covert:'pinball',owl:'coffee',arena:'hockey',rec:'outfit',dugout:'bagel',press:'camera',mill:'cider',apples:'pie',coops:'egg',
 bush:'syrup',reef:'study',hut:'swim',corral:'carve',stars:'telescope',summit:'tea',ranger:'map',climber:'knots',granite:'rock',
 lighthouse:'light',lightkeeper:'radio',shelter:'bird',runes:'journal',ropes:'knots',retreat:'art',pier:'fishgear'
}
for(const [i,k] of ['photo','music','plant','study','book','art','food','knots','rock','bird','game','journal'].entries())signatures['cottage'+i]=k

export function planRoom(g,b){
 const prop=[],lights=[],slots=[],solid=[],spots=b.stations=[],world=g.world
 const rand=rng('warm-'+b.id)
 const short=b.w*.5,deep=b.d*.5
 const sign=signatures[b.id]
 const plan={g,b,prop,lights,slots,solid,spots,rand,short,deep,sign}
 function at(u,v,rot=0,y=0){
   const [x,z]=offset(b,u,v)
   return {x,y:b.y+y,z,yaw:atan2(-sin(b.rot+rot),cos(b.rot+rot))}
 }
 function put(kind,x,z,r=0,o={}){
   const item={kind,x,z,r,o,index:prop.length}
   prop.push(item)
   return item
 }
 function block(x,z,w,d,r=0,h=1,tag=h<1.18?'soft':'furniture',bottom=0){
   const p=at(x,z)
   solid.push({x,z,w,d,r,h})
   return world.box(p.x,p.z,w,d,b.rot+r,b.y+bottom,b.y+h,tag)
 }
 function glow(x,z,h=2.04,r=3.5,w=1){
   lights.push({x,z,h,r,w})
 }
 function lamp(x,z,h=2.24,r=3.5,type='dome',style={}){
   put('lamp',x,z,0,{h,type,...style})
   glow(x,z,h,r,type==='tiered'?1.18:1)
 }
 function mark(kind,x,z,rot=0,gap=1.38,y=1.08,settings={}){
   const [label,icon,skill]=catalogue[kind]||[kind,'stars','art']
   const count=spots.filter(s=>s.kind===kind).length
   const name=b.id+'-'+kind+(count?'-'+(count+1):'')
   const target=at(x,z,rot,y),pt=at(x+sin(rot)*gap,z+cos(rot)*gap,rot)
   const station={id:name,kind,label,icon,skill,building:b.id,...pt,target,...settings}
   if(kind==='pinball')station.cabinet=at(x,z,rot)
   spots.push(station)
   return station
 }
 function resident(pose,x,z,rot=0,role,settings={}){
   const line={id:b.id+'-inside-'+slots.length,home:b.id,pose,role,interior:true,...at(x,z,rot),...settings}
   slots.push(line)
   return line
 }
 function sit(pose,x,z,rot=0,role){
   resident(pose,x,z,rot,role,{seat:true})
 }
 function bench(x,z,r=0,h=.459){
   // The seated person looks out of the chair, not toward its back.
   const seat=at(x,z,r+PI)
   return mark('seat',x,z,r,.89,h+.16,{seat:{...seat,height:h}})
 }
 function rug(x,z,w,d,r=0,style='woven',o={}){
   put('rug',x,z,r,{w,d,style,...o})
 }
 function plant(x,z,r=0,h=1.5,pot){
   put('fern',x,z,r,{h,pot});block(x,z,.36,.36,r,.46)
 }
 function finish(){
   // Test the floor before freezing a station. A different stool should
   // never steal the space the player needs to work at the same counter.
   const inside=(x,z)=>{
     const dx=x-b.x,dz=z-b.z
     return abs(dx*cos(b.rot)-dz*sin(b.rot))<short-.61&&abs(dx*sin(b.rot)+dz*cos(b.rot))<deep-.61
   }
   for(const s of spots){
     if(world.clear(s.x,s.z,.396,b.y)&&inside(s.x,s.z))continue
     const u=cos(s.yaw),v=sin(s.yaw)
     let best=Infinity,candidate
     for(const dx of [0,.24,-.24,.49,-.49,.71,-.71,1,-1,1.36,-1.36])for(const dz of [.18,.44,-.23,.73,-.48,.94,1.28]){
       const cost=dx*dx+dz*dz
       if(cost>=best)continue
       const x=s.x+dx*u-dz*v,z=s.z+dx*v+dz*u
       if(!inside(x,z)||!world.clear(x,z,.395,b.y))continue
       best=cost;candidate={x,z,yaw:atan2(s.target.x-x,z-s.target.z)}
     }
     if(candidate)Object.assign(s,candidate)
   }
   if(world.lifeSlots)for(const p of slots){
     if(p.seat||world.clear(p.x,p.z,.27,p.y))world.lifeSlots.push(p)
   }
   spots.sort((a,b)=>(b.kind===sign)-(a.kind===sign))
   return plan
 }
 return Object.assign(plan,{at,put,block,glow,lamp,mark,resident,sit,bench,rug,plant,finish})
}
