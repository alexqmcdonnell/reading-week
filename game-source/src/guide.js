import {approach} from './runup.js'
import {designs} from './pins.js'
import {places} from './plan.js'
import {icon} from './glyph.js'
import {subjects,grade} from './journal.js'
const {sin,cos}=Math
export const $=id=>document.getElementById(id)
export const escape=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))
export function write(el,str){if(el._text!==str){el._text=str;el.textContent=str}}
export function markup(el,html){if(el._html!==html){el._html=html;el.innerHTML=html}}
export const cap=(s,n=36)=>s?.length>n?s.slice(0,n-1)+'…':s
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const clocks=h=>{
 const m=Math.floor(h*60)
 return ((Math.floor(m/60)+11)%12+1)+':'+String(m%60).padStart(2,'0')+(h>=12?' PM':' AM')
}
export const palette={pedal:'#1e7874',paddle:'#276ea1',hike:'#554c88',art:'#a43137',social:'#b24921',kitchen:'#b55431',photo:'#9c3555',sport:'#ba4b28',wild:'#357254',jump:'#4a594a',sky:'#2f4471',music:'#783864'}
export const badge=key=>Object.hasOwn(designs,key)?
 '<i class="enamel minted" aria-hidden="true" style="background-position:'+designs[key]+'"></i>':
 '<i class="enamel" style="background-color:'+(palette[key]||'#246c62')+'">'+icon(subjects[key]?.[1]||key)+'</i>'
export function earned(profile){
 return Object.keys(subjects).filter(k=>grade(profile.xp[k])>1)
}
// One inviting lead per club. These take the player to the equipment,
// never into an activity. Other routes to the same pin remain open.
export const clubs={
 pedal:['archives','At 8, noon, 4 or 8, ring near the library riders and stay with them for 70 m.'],
 paddle:['boats','Borrow a canoe. Just south of the dock, weave through the slalom gates.'],
 hike:['climber','The Belay Hut has a peg loom. Run a rope along every line just once.'],
 art:['chalk','Find the chalk on the quad. Connect all 20 dots and sign your maple leaf.'],
 social:['clover','Ring three times near geese, then lead them on a 15 m parade. Walk slowly.'],
 kitchen:['mugs','Pour a tiny portrait in the foam at Mugs & Co.'],
 photo:['union','Find the photo booth in the Union. Strike a pose and take the picture.'],
 sport:['foul','Shoot for 15 points in 45 seconds. Two good games can earn the pin.'],
 wild:['outcrop','Look for the Rock Club sign. Polish the geode to reveal its crystals.'],
 jump:['slope','Ride the timber ramp downhill, between the yellow flags. Land on two wheels.'],
 sky:['astro','Draw a constellation and put it in the northern sky.'],
 music:['pavilion','Go inside the Bandstand. Finish the duet at the keys.']
}
const outside={
 disc:['disc','sport','Orchard disc golf'],
 rack:['bike','pedal','Borrow a bike'],plaza:['bell','social','The Quiet Ride & geese'],race:['flag','pedal','Bike race'],
 notice:['book','social','Campus paper'],chalk:['art','art','Sidewalk chalk'],ramp:['jump','jump','Jump ramp'],garden:['leaf','wild','Guide the pollinators'],
 canoe:['paddle','paddle','Borrow a canoe'],fish:['fish','wild','Catch and release'],plunge:['wave','paddle','Take a dip'],ferry:['wave','paddle','Ride a ferry'],
 picnic:['food','kitchen','Picnic spot'],ropes:['leaf','wild','Ropes course'],skip:['disc','sport','Skip a stone'],hoops:['ball','sport','Shoot hoops'],
 tennis:['ball','sport','Play tennis'],soccer:['ball','sport','Free kicks'],football:['football','sport','Flag football'],baseball:['ball','sport','Play baseball'],fruit:['leaf','wild','Apple picking'],
 climb:['foot','hike','Climb the ridge'],watch:['leaf','wild','Call the owl'],music:['note','music','Play a tune'],kite:['flag','wild','Fly a kite'],
 chair:['seat','photo','Red chairs']
}
const specials={
 outcrop:['gem','wild','Polish a geode'],
 pub:['disc','sport','Cider & crokinole'],dive:['disc','sport','Cider & crokinole'],
 bell:['bell','sky','Ride the lift & ring the bell'],archives:['book','pedal','Quiet Ride · 8, noon, 4 and 8'],union:['pack','photo','Pins & photo booth'],
 mugs:['cup','kitchen','Coffee shop & deliveries'],fm:['note','music','Student radio'],pavilion:['note','music','Boardwalk Chorus'], 
 stage:['art','art','Shadow theatre'],bike:['bike','pedal','Cycle co-op'],stars:['stars','sky','Night telescope'],astro:['stars','sky','Draw a constellation'],
 boathouse:['paddle','paddle','Canoe dock'],arena:['ball','sport','Floor hockey'],lighthouse:['sun','sky','The old lantern'],
 sleeves:['pack','social','Vintage clothing'],works:['art','art','Student letterpress'],climber:['foot','hike','Peg loom'],prints:['art','art','Silkscreen workshop'],butter:['food','kitchen','The bakery']
}
// Let a visitor find the thing they saw without knowing the campus nickname.
const names={
 bell:'clock tower lift bell tower elevator belfry observation deck',clover:'dean goose parade geese honk',
 bellboard:'newspaper bulletin board photos photography publish daily paper jobs',
 first:'rent rental borrow bicycle loan bike start',archives:'book bikes library card cyclists cycling',
 bike:'bike shop workshop wheel bicycle tires upgrade parts tune up repairs',
 slope:'ramp long jump bike jumping bicycle stunt trick tricks',
 chalk:'draw drawing maple leaf sidewalk',sprint:'bike racing cycling downhill',
 timer:'bike racing cycling downhill',drop:'bike racing cycling downhill',
 outcrop:'rocks stone rock club geology polish geodes',
 mugs:'cafe coffee latte art barista counter shift work job mug',union:'photo booth picture portrait camera pinball',
 sleeves:'clothes clothing outfits shop secondhand scarf scarves knit stitch patch mend jackets sewing',finch:'bed nap sleep residence',
 arena:'rink floor hockey puck goalie',rouge:'Canadian football West Field pass kick rouge flag',net:'soccer goal free kick',foul:'street hoops basket basketball court shots',
 serve:'tennis racquet racket',home:'baseball batting pitcher ballpark',
 boats:'borrow a boat canoe rental paddle paddling slalom',liner:'take the ferry ride boat boarding',
 stage:'theatre theater puppet show loose leaf Fran Wong films jump flipbook cinema movies animation',fm:'radio dj broadcast',pavilion:'band music piano jam duet',
 apple:'orchard apples apple picking',butter:'bakery baked butter tarts job',
 climber:'explore peg loom knot climbing rope',eastern:'tree top ropes course zip line',
 catch:'fishing pier rod catch release',stars:'astronomy stargazing telescope stars constellation',astro:'chart constellation drawing observatory astronomy space plasma lab star club',
 maple:'sugar maple syrup',stone:'stone skipping stones lake',beach:'swim lake beach water'
}
export function addresses(w){
 const records=[],ids=new Map()
 function add(o,isPublic){
   const s=o.stations?.[0]
   const def=specials[o.id]||outside[o.kind]
   const [glyph,skill,info]=def||[s?.icon||'pin',s?.skill||'hike',s?.label||places[o.district]]
   const door=o.portals?.[0]
   const dest=o.id==='slope'?{...approach}:door?{x:door.x+sin(door.yaw)*2.72,z:door.z-cos(door.yaw)*2.72,yaw:door.yaw+Math.PI}:{x:o.x,z:o.z,yaw:o.yaw||0}
   const entry={id:o.id,name:o.name,kind:o.kind,type:isPublic?'spot':'venue',x:o.x,z:o.z,yaw:dest.yaw,glyph,skill,info,area:places[o.district],dest}
   entry.index=[o.name,info,entry.area,names[o.id],subjects[skill]?.[0],skill,o.kind,...o.stations?.map(a=>a.label)||[]].join(' ').toLowerCase()
   records.push(entry);ids.set(o.id,entry)
 }
 for(const b of w.buildings)add(b,false)
 for(const s of w.spots)add(s,true)
 return {records,ids}
}
export function target(mark){
 if(mark.airmail)return mark
 const {id,name,dest,x,z,yaw}=mark
 return {id,name,...(dest||{x,z,yaw})}
}

