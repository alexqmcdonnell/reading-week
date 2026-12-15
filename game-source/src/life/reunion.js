import {memories} from './signatures.js'
import {inscription} from './inscriptions.js'
import {postmark} from './postmark.js'
import {hello} from './welcome/glove.js'

const {hypot,abs,sin,cos,max}=Math
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)

// Find the person whose handwriting is on this particular page. No
// automatic conversation, no permanent follower, no timer for the player.
export function reunion(g,life,open){
 const p=g.player,post=postmark(g),recent=new WeakMap()
 let visit,glove,ribbon
 const free=()=>!g.activity&&!g.menu&&!g.cinema&&!g.lockPlayer&&!p.gliding&&!p.airborneRoof&&
   (p.mode==='foot'||p.mode==='bike')
 function riding(n){
   const ride=g.life?.ride
   return n.club&&(ride?.active||ride?.queued||ride?.leading)
 }
 function bookmark(){
   // Opening the yearbook after a visit reveals the newly illustrated
   // corner, even if it belonged to a much earlier page.
   const tip=ribbon
   ribbon=null
   if(tip&&g.day===tip.day&&g.time-tip.at<95)return tip
 }
 function find(n,key){
   const mark=g.nav
   if(!n||!mark||mark.id!=='hello-'+n.id&&!(n.friendID&&mark.friend===n.friendID))return
   visit={n,key,mark,waited:false,near:gap(n,p)<4}
 }
 function chosen(n){
   if(!n||visit?.n!==n)return false
   return g.nav===visit.mark||!g.nav&&visit.near&&gap(n,p)<8
 }
 function wave(n){
   const t=g.time
   n.saluteAt=t;n.lastWave=t
   if(n.mode!=='bike'||!n.edge||n.outing||n.club||n.holdLeft||n.holdRight||glove||
      n.id==='local-first-week')return
   const arm=(p.x-n.x)*cos(n.yaw)+(p.z-n.z)*sin(n.yaw)>0?1:-1
   const motion=hello(n)
   motion.wave(t,arm)
   glove={motion,n,since:t}
 }
 function update(dt){
   post.update()
   if(glove){
     const {motion,n,since}=glove
     if(g.time-since>1.78||n.outing||n.mode!=='bike'){
       motion.reset()
       glove=null
     }else motion.pose(g.time,dt,p,true)
   }
   if(!visit)return
   const {n,mark}=visit
   if(!chosen(n)){visit=null;return}
   if(g.nav===mark&&Number.isFinite(n.x+n.y+n.z)){
     mark.x=n.x;mark.y=n.y;mark.z=n.z
   }
   if(!free()||!n.visible||n.onBoard||n.outing||n.aside)return
   const d=gap(n,p),t=g.time
   if(d>16){visit.waited=false;visit.near=false;return}
   if(d>(n.mode==='bike'?10.4:7.21)||!open(p,n))return
   if(g.nav&&d<=5.38)visit.near=true
   if(visit.waited||n.chatUntil>t||n.speaking>t||n.engageUntil>t||n.pealUntil>t)return
   // Leave the library peloton, paid-up errands and other people's
   // conversations intact. They can acknowledge you on a later pass.
   if(riding(n)||n.errand||n.gift||n.musicUntil>t||n.jumpAside>t)return
   if(n.edge){
     // Stop at the edge of their own lane. Approaching riders retain
     // ordinary right of way and can still borrow the bike on the spot.
     n.stopFor=max(n.stopFor,6.15)
     n.passUntil=-1
     if(n.mode==='foot'){n.engageUntil=t+3.57;n.friend=p}
   }
   n.interestUntil=t+3.57
   visit.waited=true
   wave(n)
 }
 function lead(key,name){
   // Some replies hand back the address the person originally gave you.
   // Never wire a generic “Show me” to an unrelated new destination.
   if(!name)return
   let site
   if(key==='map'||key==='gift'||key==='snack'){
     site=g.world.spots.find(q=>q.name===name)||g.world.buildings.find(q=>q.name===name)
   }else if(key==='pass'){
     const friend=g.life.locals.find(q=>q.name===name)
     if(friend)site={id:'hello-'+friend.id,name,x:friend.x,y:friend.y,z:friend.z}
   }
   if(site&&gap(site,p)>6)return {label:'Show me',kind:'lead',icon:'map',data:site}
 }
 function chat(n,q){
   const selected=chosen(n)
   const e=life.encounters[n.id]||{},today=max(1,Math.floor(g.day||1))
   if(!free()||n.outing&&!q||n.errand||n.gift||n.onBoard||!q&&riding(n))return
   // A quiet morning or an entire season away both count. Asking twice
   // in the same conversation is always a chance to hear something else.
   const last=recent.get(n)
   recent.set(n,g.time)
   if(!selected&&(e.seen>=today||q?.memory.said===today)&&!(g.time-last>84))return
   const pages=memories(e,q,n.id)
   let key
   if(selected){
     key=visit.key
     visit=null
   }else{
     // A fresh return takes precedence over the original loan. Other
     // stories stay in the book for deliberate visits to those pages.
     const page=pages.find(a=>!a.art&&
       !(a.key==='bike'&&e.notes.returned&&!n.lent)&&
       !(a.key==='returned'&&n.lent)&&
       !(a.key==='gift'&&e.notes.pass)&&
       !(a.key[0]==='@'&&q.memory.said>=a.day&&!q.memory.margins))
     key=page?.key
   }
   if(!key||!selected&&q&&q.memory.when>=today&&key[0]==='@')return
   const page=pages.find(a=>a.key===key)
   if(key==='first'?e.margin||!e.quote:!page)return
   const note=e.notes?.[key],detail=note?.[1]
   if(page?.art){
     // A pencilled-in address still works long after the first visit.
     if(selected&&(!n.action||n.action.kind==='lead')){
       const route=lead(key,detail)
       if(route)return {line:key==='pass'?'I can show you where they are.':'Want the way back?',lead:route}
     }
     return
   }
   const ink=inscription(n.id,e,key,detail,q)
   if(!ink)return
   // One small flag on an existing record. A new version of a memory
   // replaces that tuple, so the old answer cannot attach to a new event.
   if(key==='first')e.margin=1
   else if(key[0]==='@'){
     const margins=q.memory.margins??={}
     margins[key.slice(1)]=1
     q.memory.said=today
   }else note[2]=1
   if(g.time-n.lastWave>1.83)wave(n)
   post.give(n,ink.art)
   ribbon={id:n.id,key,day:g.day,at:g.time}
   g.save?.()
   return {line:ink.line,lead:lead(key,detail),key}
 }
 function visitor(n){
   if(!chosen(n)||!n.visible||gap(n,p)>4.1||!open(p,n))return
   // Visiting teams have their own dialogue. Never interrupt it.
   chat(n)
 }
 function ring(x,z){
   if(!visit||!free()||hypot(x-p.x,z-p.z)>.68)return
   const n=visit.n,d=gap(n,p)
   if(!chosen(n)||!n.visible||n.outing||riding(n)||n.speaking>g.time||d>5.54||!open(p,n))return
   const front=(n.x-x)*sin(p.yaw)-(n.z-z)*cos(p.yaw)
   if(front<.55*d)return
   const q=n.friendID&&g.friends?.deck?.find(q=>q.n===n)
   if(!chat(n,q))return
   n.saluteAt=g.time
   n.interestUntil=g.time+1.68
   return n
 }
 // Identify this one printed page. A memory for a different visit is
 // not a request to keep sending the reader back to the same classmate.
 function address(mark){
   if(visit&&visit.mark===mark)return {student:visit.n,page:visit.key}
 }
 return {find,bookmark,chosen,chat,ring,visitor,update,address}
}
