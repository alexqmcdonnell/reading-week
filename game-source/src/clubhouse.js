import {study} from './clubs/study.js'
import {laundry,game} from './clubs/boards.js'
import {record,music} from './clubs/keys.js'
import {art,artists,paint} from './clubs/chalk.js'
import {prints,print,copy} from './clubs/press.js'
import {journal,book,lostMinutes} from './clubs/pages.js'
import {gears} from './clubs/time.js'
import {theatre} from './clubs/show.js'
import {action,choice} from './clubs/set.js'
import {pinball} from './clubs/pinball.js'
const {abs,hypot}=Math
const studios={study,laundry,game,record,music,organ:music,paint,art,chalk:paint,print,copy,journal,book,gears,theatre,pinball}
const signs={chalk:'Draw in chalk',theatre:'Work the puppet stage',pinball:'Play pinball'}
export function clubhouse(g){
 const {world:w,player:p}=g
 const marks=lostMinutes(g),exhibits=prints(g),visual=artists(g)
 let advance=0
 function overtime(){
   if(!g.profile.notes.overtime||advance)return
   const h=g.hour,end=h<6.6?6.72:h<18.02?18.19:30.72
   advance=(end-h)/4.6;g.sound('gear')
 }
 const launch=(s,i=0)=>action(g,s,studios[s.kind],i)
 function offer(){
   if(g.activity){
    if(g.activity.id.startsWith('club-'))g.activity.controls?.()
    return
   }
   if(p.mode!=='foot'||!p.grounded||p.speed>6)return
   const room=w.indoor(p.x,p.z)
   if(!room)exhibits.offer(action)
   if(!room)for(const m of marks)m.offer()
   const any=room?.stations||(room?[]:w.stations)
   if(!any)return
   for(const s of any){
    if(!studios[s.kind]||abs(p.x-s.x)>3||abs(p.z-s.z)>3)continue
    const d=hypot(s.x-p.x,s.z-p.z)
    if(d>2.62)continue
    const label=s.id==='dean'?'Dress the Dean':s.kind==='study'?({archives:'Repair the type',eden:'Light up Eden',common:'Syrup pipes',reef:'The long skate',cottage3:'Paper frog',lark:'Star chart'}[s.building]||'Study'):signs[s.kind]||s.label||s.name
    const o={id:s.id,x:s.x,y:s.y+1.17,z:s.z,r:2.64,through:s.id==='dean',priority:15+3*Math.max(0,1-d),label,icon:s.icon||'stars',mark:s.target,run:()=>launch(s)}
    g.offer(o)
   }
 }
 function before(dt){
   exhibits.before()
   if(advance){
    if(g.fastTime||g.activity)advance=0
    else {
      const skip=Math.min(dt*4.6,advance)
      g.hour+=4.6*skip
      if(g.hour>=24){g.hour-=24;g.day++}
      advance-=skip
      if(!advance){g.sound('ring');g.save()}
    }
   }
   if(g.activity?.id?.startsWith('club-'))g.activity.run?.(dt)
 }
 return {before,offer,launch,marks,overtime,art:visual,refresh:exhibits.refresh,exhibits,update(){visual.update();for(const q of marks)q.update()}}
}
