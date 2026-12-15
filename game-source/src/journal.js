import {forgetRoll} from './darkroom.js'
// Two copies, each with its own checksum. A browser evicting a thumbnail
// or failing a write must not cost a whole term's worth of discoveries.
const prefix='readingweek.bellwether.1.'
const {min,max,floor,round,abs}=Math
export const subjects={
 pedal:['Cycling','bike'],paddle:['Paddling','paddle'],hike:['Exploring','foot'],art:['Studio art','art'],
 social:['Campus life','talk'],kitchen:['Cooking','cup'],photo:['Photography','camera'],sport:['Sport','ball'],
 wild:['Field studies','leaf'],jump:['Tricks','jump'],sky:['Astronomy','stars'],music:['Music','note']
}
const keys=Object.keys(subjects)
export function fresh(){
 return {xp:Object.fromEntries(keys.map(id=>[id,0])),stamps:{},records:{},life:{},orrery:{},atlas:{},outfit:0,gear:{},bag:{},
  discovered:{},days:1,position:null,photos:{},seated:{},notes:{},preferences:{}}
}
export function needed(level){return (level-1)*(35+level*7.5)}
export function grade(total=0){
 let n=1
 while(total>=needed(n+1)&&n<99)n++
 return n
}
function sum(str){
 let a=2166136261
 for(let i=0;i<str.length;i++)a=Math.imul(a^str.charCodeAt(i),16777619)
 return a>>>0
}
// Contact prints only. Five base64 characters carry 30 bits. Two
// 15-bit cells in the range U+4000..U+BFFF store them without surrogates.
// Keep any photographer's label, the JPEG header and the short tail as
// supplied. This never changes the pixels or the journal's JSON format.
const media=[...Array.from({length:14},(_,i)=>'film'+i),'filmFront','custardPortrait','finchPrint','ezraChoice','ezraPinned']
const b64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
const jpeg='data:image/jpeg;base64,',seal='rw15:'
const quota=e=>e?.name==='QuotaExceededError'||e?.name==='NS_ERROR_DOM_QUOTA_REACHED'||e?.message==='quota'
function packPrint(text){
 if(!text||text.length<320||text.length>65536||text.startsWith(seal))return text
 const at=text.indexOf(jpeg)
 if(at<0||at>512||at&&text[at-1]!=='|')return text
 let i=at+jpeg.length
 const body=text.slice(i)
 if(body.length<128||!/^[A-Za-z0-9+/]+={0,2}$/.test(body))return text
 const end=text.endsWith('==')?text.length-2:text.endsWith('=')?text.length-1:text.length
 const words=new Uint16Array(floor((end-i)/5)*2)
 const start=seal+sum(text)+':'+text.slice(0,i)
 for(let j=0;j<words.length;j+=2,i+=5){
   const mid=b64.indexOf(text[i+2])
   words[j]=0x4000+(b64.indexOf(text[i])<<9)+(b64.indexOf(text[i+1])<<3)+(mid>>3)
   words[j+1]=0x4000+((mid&7)<<12)+(b64.indexOf(text[i+3])<<6)+b64.indexOf(text[i+4])
 }
 return start+String.fromCharCode(...words)+text.slice(i)
}
function readPrint(text){
 if(!text?.startsWith(seal))return text
 const colon=text.indexOf(':',seal.length),at=text.indexOf(jpeg,colon)
 if(colon<0||at<0||text.length>65536)return null
 let i=at+jpeg.length
 let data=text.slice(colon+1,i)
 while(i<text.length&&text.charCodeAt(i)>=0x4000){
   const a=text.charCodeAt(i++)-0x4000,b=text.charCodeAt(i++)-0x4000
   if(a>=32768||!(b>=0&&b<32768))return null
   data+=b64[a>>9]+b64[(a>>3)&63]+b64[((a&7)<<3)+(b>>12)]+b64[(b>>6)&63]+b64[b&63]
 }
 data+=text.slice(i)
 return String(sum(data))===text.slice(seal.length,colon)?data:null
}
function unpack(text){
 if(!text||text.length>1400000)return null
 try{
   const at=text.indexOf('.'),s=text.slice(at+1)
   if(String(sum(s))!==text.slice(0,at))return null
   const item=JSON.parse(s),p=item.p
   if(!p||!Number.isSafeInteger(item.rev)||!p.xp||Array.isArray(p.xp))return null
   delete p.cash;delete p.earned
   const init=fresh()
   for(const k in init)if(p[k]===undefined||init[k]&&typeof init[k]==='object'&&(!p[k]||typeof p[k]!=='object'||Array.isArray(p[k])))p[k]=init[k]
   for(const k of keys)if(!Number.isFinite(p.xp[k])||p.xp[k]<0)p.xp[k]=0
   return item
 }catch{return null}
}
export function journal(storage){
 if(typeof storage==='undefined')try{storage=window.localStorage}catch{}
 const writer=Math.random().toString(36).slice(2)+Date.now().toString(36)
 let unreadable=false,verified
 function read(k){try{return storage?.getItem(prefix+k)}catch{unreadable=true;return null}}
 function latest(guard=false){
  unreadable=false
  const x=read(0),y=read(1)
  // Revision checks still read both cells. Skip decoding two full
  // yearbooks only when both strings exactly match the verified pair.
  // Shelving always gets a fresh read of the committed profile.
  if(guard&&!unreadable&&verified&&verified.owner===last&&verified.slots[0]===x&&verified.slots[1]===y)return last
  const a=unpack(x),b=unpack(y)
  const current=a&&(!b||a.rev>b.rev)?a:b
  if(!unreadable)verified={owner:current,slots:[x,y]}
  return current
 }
 const keysFor=(id,index)=>'opt.'+(index?'roll'+index+'.':'')+id
 let exposure=0,pending=null,unverified=0,queued=false
 let last=latest(),conflict=false,turn=0,phase='open',unlock=null
 const temporary=new Map()
 function stale(known){
   if(unreadable||!known)return conflict
   // A read may have failed just after a successful local write.
   if(unverified===known.rev&&known.writer===writer){last=known;unverified=0}
   // A new game after eviction can have a LOWER revision than a sleeping
   // tab. That tab mustn't overwrite the new student on waking.
   if(!last||known.rev!==last.rev||known.writer!==last.writer){
     conflict=true
     unlock?.();unlock=null
   }
   return conflict
 }
 // Only one visible game writes at once on browsers with Web Locks.
 // Hiding the game hands the pen back. The revision check remains in
 // place on resume and for browsers without this optional API.
 function claim(){
   if(phase==='waiting'||unlock||conflict)return
   phase='open'
   if(!storage)return
   const token=++turn
   function open(){
     phase='open'
     if(stale(latest(true)))return false
     // Start or a quick action may have reached us before the lock.
     // Do not depend on the next six-second autosave for this change.
     if(queued&&pending)write(pending)
     return !conflict
   }
   const fallback=()=>{if(turn===token&&!unlock)open()}
   try{
     const locks=globalThis.navigator?.locks
     if(!locks?.request)return
     phase='waiting'
     locks.request(prefix+'writer',{ifAvailable:true},key=>{
       if(turn!==token)return
       if(!key){phase='occupied';return}
       if(!open())return
       return new Promise(done=>{unlock=done})
     }).catch(fallback)
   }catch{fallback()}
 }
 function rest(){
   ++turn;phase='hidden'
   unlock?.();unlock=null
 }
 // If a pre-existing roll fills the store, squeeze only as many old
 // previews as this save needs. Each replacement round-trips to the
 // exact original. On stores charging by UTF-8 byte this may not help.
 // Put those entries back if we cannot fit the save.
 function makeRoom(slot,value){
   const active=latest(true)
   if(!active||unreadable||stale(active))return false
   const copies=verified.slots,changes=[]
   const unchanged=()=>read(0)===copies[0]&&read(1)===copies[1]&&!unreadable
   try{
     for(const roll of [active.roll||0,active.shelf?.roll]){
       if(![0,1,2].includes(roll))continue
       for(const name of media){
         const key=keysFor(name,roll),old=read(key)
         const packed=packPrint(old)
         if(old===packed||readPrint(packed)!==old)continue
         if(!unchanged()||read(key)!==old)return false
         storage.setItem(prefix+key,packed)
         changes.push({key,old,packed})
         if(read(key)!==packed||!unchanged())return false
         try{storage.setItem(slot,value);return true}
         catch(e){if(!quota(e))throw e}
       }
     }
   }catch{}
   for(const {key,old,packed} of changes){
     if(!unchanged())break
     if(read(key)===packed)try{storage.setItem(prefix+key,old)}catch{}
   }
   return false
 }
 function commit(p,roll=last?.roll||0,shelf=last?.shelf,switching=false){
   if(!storage)return 'temporary'
   if(phase==='waiting'||phase==='hidden')return 'waiting'
   if(conflict||phase==='occupied')return 'conflict'
   const known=latest(true)
   if(unreadable)return 'temporary'
   if(stale(known))return 'conflict'
   const rev=(known?.rev||0)+1
   try{
     const raw=JSON.stringify({rev,writer,p,roll,shelf}),value=sum(raw)+'.'+raw
     if(value.length>1400000)return 'temporary'
     const slot=prefix+(rev%2)
     try{storage.setItem(slot,value)}
     catch(e){if(!quota(e)||!makeRoom(slot,value))return 'temporary'}
     if(read(rev%2)!==value){
       if(unreadable&&!switching)unverified=rev
       return 'temporary'
     }
     unverified=0
     last={rev,writer,p,roll,shelf}
     verified.owner=last
     verified.slots[rev%2]=value
     return 'saved'
   }catch{return 'temporary'}
 }
 function write(p){
   const status=commit(p)
   pending=status==='saved'?null:p
   queued=status==='waiting'&&phase==='waiting'
   return status
 }
 function option(id,val){
   const plain=id==='quality'||id==='music'||id==='sound'||id==='rumble'
   const key=keysFor(id,plain?0:last?.roll)
   const image=media.includes(id)
   if(val===undefined){
     const text=temporary.get(id)??read(key)
     if(!image||!text||!storage)return text
     // A suspended copy of the album may outlive an entire film roll.
     if(conflict||stale(latest(true))||unreadable)return null
     return readPrint(text)
   }
   if(storage&&!plain){
     // Never rotate an old frame under a caption that couldn't be saved.
     if(phase!=='open'||stale(latest(true))||unreadable)return false
     if(pending&&write(pending)!=='saved')return false
   }
   const source=String(val)
   try{
     if(!storage){temporary.set(id,source);return true}
     const text=image?packPrint(source):source
     storage.setItem(prefix+key,text)
     if(read(key)!==text)return false
     temporary.delete(id)
     return true
   }catch{return false}
 }
 // Keep the previous game on the shelf. Switching the profile and its
 // camera roll together in one checksummed record means a failed first
 // write can never put an old picture in a new frame, or vice versa.
 function switchGame(reopen){
   if(!storage)return 'session'
   if(phase==='waiting'||phase==='hidden')return 'waiting'
   // Shelving the last successful save would silently lose the latest
   // work when this visit has already reported a failed save.
   if(pending){
     const status=write(pending)
     if(status!=='saved')return status
   }
   let known=latest()
   if(phase==='occupied'||stale(known))return 'conflict'
   if(unreadable)return 'temporary'
   if(!known&&last){
     // Both copies were evicted while we were playing. Re-establish
     // the current game before moving it to the shelf.
     const status=write(last.p)
     if(status!=='saved')return status
     known=latest()
     if(!known||unreadable)return 'temporary'
     if(stale(known))return 'conflict'
   }
   const back=known?.shelf,active=known?.roll||0
   if(reopen&&!back?.p?.xp)return 'missing'
   const shelf=known?.p?.position?{p:known.p,roll:active}:reopen?null:back
   const roll=reopen?back.roll:[0,1,2].find(k=>k!==active&&k!==back?.roll)
   const next=reopen?back.p:fresh()
   // Never recycle a roll referenced by either current game.
   if(!reopen)for(const id of media){
     const key=keysFor(id,roll)
     try{if(read(key)!=null)storage.removeItem(prefix+key)}catch{return 'temporary'}
     if(read(key)!=null||unreadable)return 'temporary'
   }
   const first=commit(next,roll,shelf,true)
   if(first!=='saved')return first
   temporary.clear()
   const second=commit(next,roll,shelf,true)
   // Both copies safely updated. Reclaim only the film of the older,
   // deliberately superseded backup, so the next camera has space.
   if(second==='saved'&&!reopen&&back&&back.roll!==shelf?.roll&&!stale(latest(true))&&!unreadable){
     if(back.p?.photos?.roll?.some(f=>f.negative))forgetRoll(back.roll||0)
     for(const id of media)try{storage.removeItem(prefix+keysFor(id,back.roll))}catch{}
   }
   return second==='conflict'?second:'saved'
 }
 return {load:()=>last?.p||null,write,option,claim,rest,
   get roll(){return last?.roll||0},filmKey:()=>writer+'-'+(++exposure).toString(36),
   previous:()=>last?.shelf?.p||null,reset:()=>switchGame(false),restore:()=>switchGame(true)}
}
function location(p){
 // A centimetre of rounding at the edge of a plank or roof can put
 // the restored actor on the path a dozen metres below it.
 return {x:p.x,z:p.z,yaw:round(p.yaw*1000)/1000}
}
export function progression(g,book){
 const a=g.profile,p=g.player
 let last=0,warned='',inside='',active=false
 function apply(){
  p.crest=a.gear.crest||'bell';p.colours=!!a.stamps['colours.'+p.crest];p.stitch=a.notes.stitch||null;p.hasUmbrella=!!a.gear.umbrella;p.hasLens=!!a.gear.lens;p.book=a.notes.book||null
  p.outfit=a.outfit||0;p.mended=!!a.gear['coat'+p.outfit];p.badges=keys.filter(k=>grade(a.xp[k])>=2)
  // Keep their order. The first four pins are the exact ones that
  // rang this player's bell, even after they learn everything else.
  const previous=Array.isArray(a.notes.firstPins)?a.notes.firstPins.filter(k=>p.badges.includes(k)):[]
  a.notes.firstPins=[...new Set([...previous,...p.badges])].slice(0,4)
  g.mods.speed=1+min(.09,(grade(a.xp.pedal)-1)*.014)
  g.mods.jump=1+min(.18,(grade(a.xp.jump)-1)*.024)
  g.mods.sprint=1+min(.12,(grade(a.xp.hike)-1)*.021)
  g.mods.grip=a.gear.treads?1.14:1
  const water=grade(a.xp.paddle),sky=grade(a.xp.sky)
  g.mods.paddle=1+min(.21,max(0,water-1)*.034)
  g.mods.starlight=sky<3?0:min(.36,.22+.035*(sky-3))
  if(a.gear.spring)g.mods.jump*=1.08
  if(a.gear.hub)g.mods.speed*=1.075
  const read=a.notes?.book
  if(read==="archives")g.mods.speed*=1.06
  if(read==="flock")g.mods.sprint*=1.12
  if(read==="nook")g.mods.jump*=1.1
  if(read==="cottage4")g.mods.grip*=1.18
 }
 // Keep one in-memory footing. Reloading during a jump, climb or glide
 // should put us where we set off, looking the same way, even if that
 // step was several seconds after our last write to storage.
 const footing={}
 function support(){
   const swim=p.mode==='swim'
   if(g.noPosition||!swim&&p.mode!=='foot'&&p.mode!=='bike'){
     footing.mode=null
     return p
   }
   const roof=p.airborneRoof&&p.mode==='foot'&&p.grounded
   if(!swim&&(p.climb||p.grounded===false||!roof&&(p.airborneRoof||g.glider?.flying))){
     // The hands reach a dock before the feet can stand on its boards.
     if(p.pullUp&&footing.mode==='swim')return footing
     // A rider can step straight onto a ladder. The bike is now parked.
     if(p.mode==='foot'&&footing.mode==='bike')footing.mode='foot'
     return footing.mode===p.mode?footing:null
   }
   footing.mode=p.mode;footing.x=p.x;footing.y=p.y;footing.z=p.z
   footing.yaw=p.yaw;footing.roof=roof
   footing.view=g.view.yaw
   // A dive resumes at the surface. Match the pitch used on surfacing.
   footing.pitch=swim&&g.deep?.active?max(-.21,min(.17,g.view.pitch)):g.view.pitch
   return footing
 }
 // Freeze the point of departure for seats, ferries, tower visits and
 // other activities that temporarily take over the actor or the camera.
 function checkpoint(at=null){
  // The shutter writes the picture immediately. Keep the footing from
  // before anyone turned towards the camera until the lens folds away.
  if(!at&&g.activity&&['press-portrait','photos','trio','class-lanterns','maddie-picnic'].includes(g.activity.id))return
  if(at)footing.mode=null
  const q=at||support()
  if(q&&['foot','bike','swim','canoe'].includes(q.mode)&&(!g.noPosition||at)){
   const l=g.loan
   const roof=q===footing&&q.roof
   const view=q===footing?q.view:at?.yaw??g.view.yaw
   const pitch=q===footing?q.pitch:g.view.pitch
   const here={...location(q),mode:q.mode,view:round(view*1000)/1000,pitch:round(pitch*1000)/1000,
     loan:l&&{...location(q.mode==='bike'?q:l),y:l.y,seed:l.seed,owner:l.owner,rack:l.rack,hidden:!!l.hidden}}
   if((q.mode==='foot'||q.mode==='bike')&&Number.isFinite(q.y)){
     const deck=roof?g.glider?.roofAt(q.x,q.z,q.y+.44):g.world.deck?.(q.x,q.z,q.y)
     if(roof){
       if(!Number.isFinite(deck)||abs(deck-q.y)>.45)return
       here.roof=true
     }
     if(Number.isFinite(deck))here.y=round(deck*1000)/1000
     if(here.loan&&q.mode==='bike')here.loan.y=here.y??q.y
   }
   if([q.x,q.z,q.yaw].every(Number.isFinite))a.position=here
  }
 }
 function save(){
  if(!active||g.menu)return false
  checkpoint()
  g.signs?.journey?.write()
  a.days=g.day;a.hour=g.hour
  const reason=book.write(a)
  if(reason==='waiting')return false
  last=g.time
  if(reason==='saved')warned=''
  else if(warned!==reason){
    warned=reason;g.notice(reason==='conflict'?'Close the other game tab and reload to save':'Storage unavailable · changes not saved')
  }
  g.lastSave=reason
  return reason==='saved'
 }
 function award(skill,xp,_reserved,title,stamp){
  if(!(skill in subjects)||stamp&&a.stamps[stamp])return false
  xp=max(0,round(xp))||0
  const start=grade(a.xp[skill])
  a.xp[skill]+=xp
  if(stamp)a.stamps[stamp]=1
  const level=grade(a.xp[skill])
  if(level!==start)apply()
  if(xp)g.receipt={skill,xp,title,level,up:level>start,pin:start===1&&level>1,start:g.time,until:g.time+(level>start?4.1:2.8)}
  if(xp){
   g.sound(level>start?'level':xp>=20?'reward':'stamp')
   g.fx('stars',p.x,p.y+1.23,p.z)
  }
  save()
  return true
 }
 function update(){
   support()
   const b=p.airborneRoof||g.glider?.flying||g.loonlight?.riding||g.orbit?.riding?null:g.world.indoor(p.x,p.z)
   if(inside!==b?.id){
     inside=b?.id
     if(b&&!a.discovered[b.id]&&g.world.outline(b,p.x,p.z)<-.36){
       a.discovered[b.id]=g.day
       g.notice(b.name);g.sound('discover');save()
     }else if(b&&!a.discovered[b.id])inside=''
   }
   if(g.time-last>=6)save()
 }
 function start(){
   active=true;apply();save()
 }
 apply()
 Object.assign(g,{award,save,wardrobe:apply})
 return {update,save,apply,start,checkpoint}
}
