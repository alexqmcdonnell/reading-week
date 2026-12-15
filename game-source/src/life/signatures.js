import {inscription,invitation} from './inscriptions.js'

// A signature belongs to one resident, never a borrowed actor or a role.
// Store only what happened. No clock or map position to invent for older saves.
function nearby(w,n){
  const room=w.indoor(n.x,n.z)
  if(room)return (n.y>room.y+2?'Upstairs at ':'')+room.name
  let best=Infinity,place
  for(const list of [w.spots,w.buildings]){
    for(const b of list){
      if(!b.name)continue
      const d=(n.x-b.x)**2+(n.z-b.z)**2
      if(d<best){best=d;place=b}
    }
  }
  return place?(best>64?'Near ':'')+place.name:'Bellwether Island'
}

export function haunt(w,n,q){
  if(q?.place||q?.info?.place)return q.place||q.info.place
  if(n.club)return 'Wren Library'
  if(n.homeRoad)return nearby(w,{x:n.homeX,z:n.homeZ})
  if(n.slot?.landmark?.name)return n.slot.landmark.name
  if(n.building)return (n.y>n.building.y+2?'Upstairs at ':'')+n.building.name
  return nearby(w,n)
}

const greetings=[
  'Oh, hey! Kept an eye out for you.',
  'There you are. The island’s getting smaller.',
  'I know that scarf! Found any good shortcuts?',
  'You again! Starting to feel like home, eh?',
  'Good to see you. Been taking the long way?',
  'Look who it is! You’ve got excellent timing.',
  'That’s a face I know. You settling in?',
  'Fancy running into you. Tea weather, isn’t it?',
  'Oh, hi again! You know more people here than I do.',
  'Good to see you! I’ll have to teach you our wave.',
  'Saw a goose in a hurry and thought of you. In a good way.',
  'Hey, you made it back. I’m glad.'
]

// One byte tells the printmaker when and where to draw the sitter.
// Old portraits without this field retain their original paper.
function impression(g,n){
  const season=({autumn:0,winter:1,spring:2,summer:3})[g.season?.key]??0
  const h=g.hour
  const light=h>=20.46||h<5.57?3:h<9.55?1:h>16.82?2:0
  const wet=g.weather?.rain>.27
  const nightSky=light===3&&!wet&&g.north?.sky?.aurora&&n.z<-150
  const place=g.world.indoor(n.x,n.z)||n.slot?.interior?0:
    g.world.shore?.(n.x,n.z)<21?2:Math.abs(n.x)<78&&Math.abs(n.z)<52?1:3
  return 1+season+4*light+16*wet+32*place+128*!!nightSky
}

export function signatures(g,life){
  if(!life.encounters||typeof life.encounters!=='object'||Array.isArray(life.encounters))life.encounters={}
  const records=life.encounters
  const day=()=>Math.max(1,Math.floor(g.day||1))
  function known(n){
    return !!(life.met[n.id]||records[n.id]?.name||n.friendID&&life.friends?.[n.friendID]?.met)
  }
  function entry(n){
    let e=records[n.id]
    if(!e||typeof e!=='object'||Array.isArray(e)){
      e=records[n.id]={name:n.name,seed:n.seed,role:n.beforeLoan?.role||n.role}
    }
    return e
  }
  function sign(n,line,first){
    const e=entry(n)
    const fresh=first&&!e.seen
    if(!e.seen){
      // Preserve the original line in ink, even if the script changes later.
      e.quote=String(line||'').slice(0,170)
      e.place=nearby(g.world,n)
      e.paper=impression(g,n)
      if(fresh)e.day=day()
      else e.recorded=day()
    }
    if(e.seen!==day()){
      e.seen=day()
      life.ink=(Number.isSafeInteger(life.ink)?life.ink:0)+1
      e.order=life.ink
      g.save?.()
    }
    return fresh
  }
  // Marginalia are short notes keyed by things we did together. Keep one
  // per kind. History is bounded even after a term of borrowed bicycles.
  function note(n,kind,detail=''){
    if(!known(n))return
    const e=entry(n),m=e.notes??={}
    if(!m[kind]||m[kind][1]!==detail)m[kind]=[day(),detail]
  }
  function recall(n){
    const e=records[n.id],today=day()
    if(!e?.seen||e.seen>=today||n.friendID||n.errand||n.gift||n.lent||n.club)return
    // Personal replies live in reunion.js. No one is obliged to be
    // back the very next day to hear the end of the story.
    if(n.canBorrow&&(n.index+today)%4===0&&g.player.mode==='foot')return 'Hey, it’s you! Want a turn on the bike?'
    return greetings[(n.index+today)%greetings.length]
  }
  return {sign,note,recall,known}
}

const captions={
 portrait:'Sat for my camera.',
 welcome:'Made room for me.',
 field:'Field partners.',
 foxtrot:'Two headphones. Our first dance.',
 petal:'Four oh three · A folded violet',
 bike:'Lent me a bicycle.',returned:'I brought the bicycle back.',
 song:'Played my request.',rhythm:'Our hello takes two rings.',
 seam:'We worked at the same bench.',colours:'We wear the same colours.',
 maps:'Our island, set in type.',supper:'We worked a shift together.',
 snack:'We shared a snack.',gift:'I saved a treat at the counter.',
 pass:'Passed a treat along.',map:'Drew me directions.'
}
export function memories(record,q,id){
  const events=[]
  for(const [key,value] of Object.entries(record?.notes||{})){
    if(!Array.isArray(value)||!Object.hasOwn(captions,key))continue
    const [day,detail,replied]=value
    const title=key==='portrait'?(detail==='together'?'Both in the frame.':'A portrait for the yearbook.'):
      key==='welcome'?(invitation(detail)?.[0]||captions.welcome):
      detail&&(key==='supper'||key==='field'||key==='seam'||key==='colours')?detail:detail&&key==='map'?'Showed me the way to '+detail:
      detail&&key==='gift'?'I saved a treat at '+detail:
      detail&&key==='snack'?'Shared a snack from '+detail:
      detail&&key==='pass'?'Passed a treat along to '+detail:captions[key]
    const reply=replied&&inscription(id,record,key,detail)
    events.push({key,title,day,quote:reply?.line,art:reply?.art})
  }
  if(q){
    for(const [key,day] of Object.entries(q.memory.events||{})){
      const m=q.info.memories[key]
      if(!Array.isArray(m))continue
      const art=q.memory.margins?.[key]&&inscription(id,record,'@'+key,'',q)?.art
      events.push({day,title:m[0],quote:m[1],key:'@'+key,art})
    }
  }
  return events.reverse().sort((a,b)=>b.day-a.day)
}
