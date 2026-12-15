// Campus witnesses. The artist has to go away and come back. Only a
// deliberate hello puts someone in the yearbook. Never stop the player.
import * as T from '../vendor/three.module.js'
import {screenings} from './critics/screen.js'

import {scripts,exchange} from './critics/stories.js'
import {distance,open,places,hide,perform,sidestep} from './critics/cast.js'
import {removeCopy} from './critics/copies.js'
const {abs,max,min,sin,cos}=Math
const choices={chalk:['art','wave'],paint:['fish','fish'],wren:['map','map'],steam:['heart','gem']}
const sources={
 chalk:g=>g.profile.notes?.['art-0'],
 paint:g=>g.profile.notes?.['art-1'],
 steam:g=>g.profile.notes?.steam?.[0],
 wren:g=>g.wren?.current?.n?g.wren.current:null
}
function ink(work){
 const line=JSON.stringify(work)
 let h=2166136261
 for(let i=0;i<line.length;i++)h=Math.imul(h^line.charCodeAt(i),16777619)
 return h>>>0
}
function busy(g){
 const p=g.player
 return g.menu||g.activity||g.cinema||g.fly||g.lockCamera||g.lockPlayer||g.view?.reveal||p.climb||p.airborneRoof||
   g.glider?.flying||!p.grounded||p.speed>4.5||p.mode!=='foot'&&p.mode!=='bike'
}
function offFloor(q,p){
 if(abs(q.y-p.y)>1.48)return true
 const b=q.g.world.indoor(p.x,p.z)
 return q.home?b?.id!==q.home.id:!!b
}
function forget(q){
 q.asked=null;q.stage=0;q.thinkUntil=q.replyUntil=q.watchUntil=-1
}
function save(q){
 const notes=q.g.profile.notes
 if(!notes.critics||typeof notes.critics!=='object'||Array.isArray(notes.critics))notes.critics={}
 notes.critics[q.key]=q.record
 q.g.save?.()
}
function finish(q,answered=false){
 q.queued=false
 q.available=q.g.time+17
 q.stage=0
 // Start the next visit with a callback, even if the student spoke today.
 q.record.seen=answered?1:min(9999,q.record.seen+1)
 if(!answered&&q.record.sound===2)q.record.sound=1
}
function edition(q,work,initial){
 const {g,key}=q
 const was=q.awake,room=q.home?.id
 q.source=work
 removeCopy(q);hide(q);forget(q);q.awake=false
 if(key==='steam')work=g.pantry?.gallery?.latest
 if(key==='chalk'||key==='paint'){
   if(!Array.isArray(work)||!work.length||!work.every(pt=>Array.isArray(pt)&&pt.length>=3))work=null
 }
 q.work=work
 if(!work||!places(q,q.i)){q.work=null;q.record=null;return}
 const id=ink(work),prior=g.profile.notes.critics?.[key]
 q.record=prior?.ink===id?{ink:id,seen:min(9999,max(0,prior.seen|0)),answer:[1,2].includes(prior.answer)?prior.answer:0}:
   {ink:id,seen:0,answer:0}
 if(prior?.ink===id&&[1,2].includes(prior.sound))q.record.sound=prior.sound
 q.roll=key==='wren'?(q.record.answer===1?0:q.record.answer===2?Math.PI/2:Math.PI):0
 q.awake=initial||!!was&&room===q.home?.id||distance(q,g.player)>14
 q.queued=initial||distance(q,g.player)>14
 q.available=g.time+(initial?1.17:.5);q.next=0
 q.cheer=q.photo=q.foldTime=-11;q.grinUntil=-11;q.display=0
}

// The question must be readable before a visit counts. A wall, a floor,
// another conversation or a fast pass buys them more thinking time.
function inFrame(q,n){
 const v=q.eye.set(n.x,n.y+2.14,n.z).project(q.g.camera)
 return abs(v.x)<.954&&abs(v.y)<.896&&abs(v.z)<1
}
function quiet(g,friend=null){
 return !g.life.bubbles.some(b=>b.actor!==friend&&b.until>g.time+.08)&&!g.speech.some(b=>b.until>g.time+.08)
}
function eavesdrop(q){
 const {g,students:[a,b]}=q,t=g.time,p=g.player
 if(!q.queued||q.asked||t<q.available||t<q.next||!quiet(g,q.stage===2?a:null)||p.speed>3.96)return
 if(!inFrame(q,q.stage===2?b:a)||!open(g,a,p)||!open(g,b,p))return
 if(!q.stage){
   const length=g.radio?.murmur?.(b,'Hmm…',1.36,false)
   q.stage=1;q.next=t+max(.91,(length||0)+.09)
   q.thinkUntil=q.next+1.9
   if(length)b.speaking=t+length
 }else if(q.stage===1){
   q.lines=exchange(g,q)
   if(!g.life.say(a,q.lines[0],2.33))return
   q.stage=2;q.next=t+2.135
   q.replyUntil=t+4.99
 }else if(g.life.say(b,q.lines[1],2.68)){
   finish(q);save(q)
 }
}
function present(q,n){
 const g=q.g,p=g.player
 return q.shown&&q.awake&&!busy(g)&&p.mode==='foot'&&!offFloor(q,p)&&distance(n,p)<2.6&&open(g,n,p)
}
function talk(q,n){
 if(!present(q,n))return
 const {g,record,script,students}=q
 const t=g.time
 if(q.asked||q.spoke+.56>t)return
 const k=g.profile.life?.met?.[n.id]||0
 const weekly=script.chats[students.indexOf(n)]
 const ask=!record.answer
 const line=ask?script.question:weekly[k%weekly.length]
 forget(q);q.queued=false
 q.guide=n
 q.spoke=t;q.watchUntil=t+(ask?8:3.2)
 if(ask)q.asked={n,until:q.watchUntil}
 sidestep(q)
 g.life.say(n,line,3.61,true)
 g.life.signed(n,line)
 g.profile.life.met[n.id]=min(999,k+1)
 g.player.gesture='wave';g.player.gestureEnd=t+1.09
 g.save?.()
}
function answer(q,n,which){
 if(!present(q,n)||q.asked?.n!==n||q.asked.until<q.g.time)return
 const {g,record,key}=q
 record.answer=which+1
 q.spoke=q.cheer=q.foldTime=g.time
 q.watchUntil=g.time+4.36;q.grinUntil=g.time+1.33
 q.asked=null
 g.life.say(n,q.script.reply[which],2.8,true)
 g.life.remember(n,'field',q.script.memory[which])
 g.player.gesture=which?'hands':'point';g.player.gestureEnd=g.time+1.02
 g.sound(key==='chalk'?'stamp':'page',n.x,n.z,.66)
 removeCopy(q)
 finish(q,true);save(q)
}
function offerAt(q){
 const {g,asked}=q,p=g.player
 if(asked){
   const {n}=asked
   if(!present(q,n))return
   const option=i=>({icon:choices[q.key][i],label:q.script.choices[i],run:()=>answer(q,n,i)})
   g.offer({id:'verdict-'+q.key,priority:22,x:n.x,z:n.z,y:n.y+1.39,r:2.62,...option(0),secondary:option(1)})
   return
 }
 for(const n of q.students){
   const d=distance(n,p)
   if(d>2.54||!open(g,n,p))continue
   const ahead=((n.x-p.x)*sin(g.view.yaw)-(n.z-p.z)*cos(g.view.yaw))/max(.12,d)
   if(ahead<-.31&&d>.95)continue
   const close=d<1.68&&ahead>.6
   const guide=q.guide===n&&q.record.answer&&g.time-q.spoke<8&&g.critics.screen&&g.nav?.id!==g.critics.screen.hall.id
   g.offer({id:'talk'+n.id,label:n.name.split(' ')[0],x:n.x,y:n.y+1.5,z:n.z,r:2.55,
    icon:'talk',priority:close?12:8,run:()=>talk(q,n),
    secondary:guide?{icon:'plane',label:'See film',run:()=>{if(present(q,n))g.critics.screen.invite(n)}}:null})
 }
}

export function critics(g){
 const pairs=Object.entries(scripts).map(([key,script],i)=>({key,script,i,g,
   students:[],eye:new T.Vector3(),grip:new T.Vector3(),incline:new T.Euler(),
   next:-1,stage:0,lastTap:-1,spoke:-12,poseTime:-1,shown:false}))
 for(const q of pairs){
    const work=sources[q.key](g)
    if(work)edition(q,work,true)
 }
 const screen=screenings(g,pairs)
 function update(dt){
   const p=g.player,t=g.time
   for(const q of pairs){
     const work=sources[q.key](g)
     if(work!==q.source)edition(q,work,false)
     if(!q.work)continue
     const d=distance(q,p)
     const home=d<13&&!offFloor(q,p)
     if(!home&&(d>12.5||abs(p.y-q.y)>2.9||q.home&&d>5)){
       if(!q.queued||q.stage||q.asked)forget(q)
       q.awake=q.queued=true
     }
     if(!q.awake)continue
     const cut=q.home?23:42
     const visible=!g.activity?.worklight&&(d<cut||distance(q,g.camera.position)<cut)
     if(!visible){
       if(q.shown)hide(q)
       continue
     }
     perform(q,dt)
     if(busy(g)||!home||d>8.2){
       if(q.asked||q.stage)forget(q)
       continue
     }
     if(q.asked&&(t>q.asked.until||!present(q,q.asked.n)))forget(q)
     const bell=g.bellTap
     if(bell&&bell.time>q.lastTap&&t-bell.time<.145&&d<5.9&&t-q.photo>6&&open(g,q.students[1],p)){
       q.lastTap=bell.time
       q.photo=t;q.watchUntil=t+2.85
       if(!q.asked&&!q.stage&&!q.queued&&quiet(g))g.life.say(q.students[0],q.script.bell,2.3)
     }
     if(d<7.27)eavesdrop(q)
   }
   screen?.update(dt)
 }
 function offer(){
   if(busy(g)||g.player.mode!=='foot')return
   screen?.offer()
   for(const q of pairs){
     if(q.shown&&distance(q,g.player)<3.7&&!offFloor(q,g.player))offerAt(q)
   }
 }
 return {update,offer,pairs,screen}
}
