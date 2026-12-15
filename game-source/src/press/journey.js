// The address goes in the pocket, never a picture, a route, a pointer to
// someone on the path or the state of a game. Let the printers and the
// people who actually live here take care of the rest on the next visit.
import {target} from '../guide.js'
import {offshore} from '../lake/channel.js'
const {abs,hypot}=Math
const ink=(s,n)=>typeof s==='string'&&s.length>0&&s.length<=n&&s.trim()&&!/[<>\u0000-\u001f]/.test(s)
const key=s=>ink(s,72)&&/^[a-z0-9@_.:-]+$/i.test(s)
function address(o){
  const {x,z,y,id,name}=o
  if(!Number.isFinite(x)||!Number.isFinite(z)||hypot(x,z)>=850||!ink(name,86))return
  if(y!=null&&(!Number.isFinite(y)||abs(y)>200))return
  if(id!=null&&!key(id))return
  const q={name,x,z}
  if(id)q.id=id
  if(y!=null)q.y=y
  if(o.upstairs===true)q.upstairs=true
  if(o.offshore===true)q.offshore=true
  if(o.airmail===true){
    if(y==null)return
    q.airmail=true
  }
  if(key(o.stamp))q.stamp=o.stamp
  return q
}
function note(o){
  if(o&&['campfire','skate','monarch'].includes(o.mark)&&ink(o.when,24))return {mark:o.mark,when:o.when}
}
export function journeys(g,guide){
  let last
  const held=new WeakMap()
  function slip(o){
    if(!o||o.racing||o.bike)return
    if(o.outing){
      if(o.outing==='letter'&&key(o.id))return {letter:o.id}
      if(g.outings.offers.has(o.outing))return {card:o.outing}
      return
    }
    const sender=guide.writer(o)
    const by=ink(sender,28)?sender:undefined
    if(typeof o.id==='string'&&o.id.startsWith('hello-')){
      const page=g.life.reunion?.address(o)?.page
      const s={student:o.id.slice(6)}
      if(key(o.friend))s.friend=o.friend
      if(key(page))s.page=page
      if(by)s.by=by
      return s
    }
    // A map tap, including a pin dropped by hand, or a genuine introduction.
    // Delivery deadlines, temporary games and club markers have their own rules.
    if(!o.fromMap&&o!==last&&!by)return
    const place=address(o)
    if(!place)return
    const s={place},seal=note(o.ringNote)
    if(by)s.by=by
    if(seal)s.seal=seal
    if(o.offshore&&(o.lakeInk||o.fromChart))s.chart=1
    return s
  }
  function write(){
    const a=g.profile.notes
    const q=held.get(g.nav)||slip(g.nav)
    if(q)a.journey=q
    else delete a.journey
  }
  function classmate(s){
    if(!key(s.student))return
    const friend=s.friend===s.student&&g.friends?.deck?.find(q=>q.id===s.friend)
    const n=friend?.n||g.life.locals.find(q=>q.id===s.student)||g.life.visitors?.find(q=>q.id===s.student)
    if(!n)return
    if((n.id==='varsity-aurore'||n.id==='varsity-mara')&&g.season?.key!=='winter')return
    // The three hosts are placed on the logs in their first stage tick.
    const at=n.id.startsWith('hearth-')?g.embers?.site||n:n
    const q=address({id:'hello-'+s.student,name:n.name,x:at.x,y:at.y,z:at.z,upstairs:n.slot?.upstairs})
    if(!q)return
    if(friend)q.friend=friend.id
    g.nav=q
    g.life.reunion?.find(n,key(s.page)?s.page:undefined)
    return q
  }
  function place(s){
    if(!s.place)return
    let q=address(s.place)
    if(!q)return
    const id=q.id,marker=g.atlas?.guide?.ids?.get(id)
    if(marker?.enabled&&!marker.enabled())return
    if(id==='currentLoan'){
      if(!g.loan||g.loan.hidden||g.player.mode==='bike')return
      return address({...q,x:g.loan.x,y:g.loan.y,z:g.loan.z})
    }
    if(id==='point'&&offshore(g.world,q.x,q.z)>=130)return
    if(id?.startsWith('embers-')&&g.embers?.site?.id!==id)return
    if(id==='skating'&&g.season?.key!=='winter')return
    if(q.airmail&&!g.glider?.can)return
    // Re-read public addresses in case the foyer moved. A signed slip can
    // instead point to a particular table or an outdoor meeting place.
    if(marker&&!s.by)q=address(target(marker))
    if(!q)return
    if(q.offshore&&s.chart===1)q.fromChart=true
    const seal=note(s.seal)
    if(seal){
      const card=g.profile.life?.callingCard
      if(card&&card.place===id&&card.day!==Math.max(1,g.day-(g.hour<6?1:0)))return
      if(seal.mark==='monarch'&&!['spring','summer'].includes(g.season?.key))return
      q.ringNote=seal
    }
    return q
  }
  function resume(s=g.profile.notes.journey,stowed=false){
    if(!s||typeof s!=='object'||g.nav)return
    if(key(s.card)||key(s.letter)){
      g.outings?.resume(s.card,s.letter,stowed)
      return
    }
    const q=s.student?classmate(s):place(s)
    if(!q)return
    g.nav=last=q
    g.signs.plan()
    guide.resume(q,ink(s.by,28)?s.by:undefined,stowed)
  }
  // Keep one address under the race map. A new destination chosen
  // during the ride, or a deliberate clear, wins even if we quit now.
  // Don't keep a whole canvas, stale itinerary or live person on hold.
  function divert(marker,previous){
    const saved=held.get(previous)||slip(previous)
    if(saved)held.set(marker,saved)
    const temporary=!saved&&previous
    return keepTemporary=>{
      held.delete(marker)
      if(g.nav!==marker)return
      g.nav=null
      if(saved)resume(saved,true)
      else if(keepTemporary&&temporary)g.nav=temporary
    }
  }
  function approach(left){
    if(g.nav?.outing)g.outings.approach(left)
    else guide.approach(left)
  }
  return {write,resume,divert,approach}
}
