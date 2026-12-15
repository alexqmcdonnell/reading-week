import {action} from '../clubs/set.js'
import {castBells} from './weights.js'
import {mailRun} from './flight.js'
import {lantern} from './encore.js'
import {lend,ferryTrip} from './minute.js'
const {hypot,abs}=Math
const activities={carillon:castBells,atlas:mailRun,shadowPlay:lantern}
const strikes=[2,9,16,23]
export function galleryPlay(g,galleries){
 const booths=new Map(),hosts=new Map()
 for(const {b,plan} of galleries){
   booths.set(b.id,plan.spots.filter(s=>activities[s.kind]||s.kind==='lastFerry'))
   for(const slot of plan.slots)hosts.set(slot.name,slot)
 }
 function line(name,text){
   const slot=hosts.get(name)
   if(slot)slot.dialogue=text
 }
 const w=g.world,notes=[]
 const glow=new Map()
 let lastRing=0,lastStep=null,after=-10,tuned=false,record=false
 const state={impulses:[-30,-30,-30,-30],ring:-30,ferry:-30,page:-30,curtain:-30,offer,update,glow}
 function sound(place,key,volume){
   state.impulses[key]=g.time
   g.sound?.('tinBell',place.x,place.z,volume,{key,chorus:true})
 }
 function answer(b){
   const now=g.time,id=b.id
   if(id==='bell'){
     state.ring=now+.163
     notes.length=0
     const melody=tuned?[3,1,0,2]:[1]
     for(let j=0;j<melody.length;j++)notes.push({at:now+.317+j*.219,key:melody[j]})
   }else if(id==='archives'){
     state.page=now
     g.sound?.('page',b.x,b.z,.68)
   }else if(id==='stage'){
     state.curtain=now
     g.sound?.('clap',b.x,b.z,.51)
   }
   for(const f of b.loft.stairs){
     const lamps=glow.get(f)||[]
     for(let i=0;i<4;i++)lamps[i]=now+.08+.223*i
     glow.set(f,lamps)
   }
 }
 function update(){
   if(g.menu||!g.player)return
   const p=g.player,now=g.time
   const pressed=(p.ring||0)>lastRing+.17
   lastRing=p.ring||0
   if(g.activity||!p.grounded||p.mode!=='foot'&&p.mode!=='bike')return
   const b=w.indoor(p.x,p.z)
   if(!b?.loft||p.y>=b.y+b.loft.top){lastStep=null;notes.length=0;return}
   const count=g.profile?.notes?.foundry||0
   if(!tuned&&count){
     tuned=true
     line('Dylan McKay','You can play both staircases.')
   }
   if(!record&&g.chimes?.friends){
     line('Nora Snow','Outside, ring twice. She’ll find a bike.')
     record=true
   }
   if(pressed)answer(b)
   if(b.id!=='bell')return
   while(notes.length&&now>=notes[0].at){
     const note=notes.shift()
     if(now-note.at<.204)sound(b,note.key,.466)
   }
   // Landing a foot on a marked tread answers the player's call. A long
   // jump can skip a note. The opposite flight plays the answering line.
   if(!tuned&&now-state.ring>9)return
   const x=p.x-b.x,z=p.z-b.z
   let id=null
   for(const f of b.loft.stairs){
     if(abs(f.x-x)>f.w/2||z<f.z||z>f.v)continue
     const foot=(f.v-z)*f.n/f.length
     const i=strikes.findIndex(n=>foot>=n-.42&&foot<n+1.682)
     if(i<0)continue
     id=i+(f.x>0?4:0)
     if(id===lastStep||now<after)break
     after=now+.137
     sound(p,f.x>0?i:3-i,.373)
     const lamps=glow.get(f)||[]
     lamps[i]=now
     glow.set(f,lamps)
   }
   lastStep=id
 }
 function offer(){
   const p=g.player
   if(!p||g.activity||p.mode!=='foot'||!p.grounded||p.speed>5.42)return
   const b=w.indoor(p.x,p.z),all=b&&booths.get(b.id)
   if(!all||abs(p.y-b.loft.y)>.22)return
   for(const s of all){
     const boat=s.kind==='lastFerry'
     if(boat&&g.time-state.ferry<ferryTrip||hypot(p.x-s.x,p.z-s.z)>2.23)continue
     g.offer({id:s.id,x:s.x,z:s.z,y:s.y+1.121,mark:s.target,r:2.25,priority:18,label:s.label,icon:s.icon,
       run(){if(boat)lend(g,s);else action(g,s,activities[s.kind])}})
   }
 }
 return state
}
