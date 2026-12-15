import {letters} from './friends/post.js'
import {knock} from './friends/knock.js'
import {yearbook} from './friends/yearbook.js'
import {neighbours} from './friends/neighbours.js'
import {postscript} from './friends/postscript.js'
import {wool} from './friends/knit.js'
import {errands} from './life/errands.js'
import {sidewalk} from './life/sidewalk.js'
import {lamps} from './friends/night.js'
import {rounds} from './friends/rounds.js'
import {stalls} from './friends/stalls.js'
import {greeting} from './friends/tap.js'
import {flies} from './friends/fly.js'
import {assembly} from './friends/assembly.js'
import {exchange} from './friends/exchange.js'
import {picnic} from './friends/picnic.js'
import {darkroom} from './friends/darkroom.js'
import {openCase} from './friends/open-case.js'
import {library} from './friends/library.js'
// Reading Week • The people you meet. The same six residents go off duty
// and come along for the outing. Their friends, books, bells, photographs,
// food and calls are shared with the rest of the island.
import {students} from './friends/roster.js'
import {companionMotion,relative,face,gap,wrap,clip,hypot,sin,cos,min,max,abs} from './friends/motion.js'
import {directory} from './friends/directory.js'

export function friends(g){
  const {world:w,player:p,life:life,profile}=g
  const notes=profile.life??={}
  const book=notes.friends??={}
  const deck=[],byName=new Map(),marks=new Map(),nearby=new Set()
  const spots=Object.fromEntries(w.spots.map(s=>[s.id,s]))
  const motion=companionMotion(g)
  const systems=[],pending=[]
  const stamp=id=>'outings.'+id
  let current=null,resume=notes.along||null
  let recent=null,activity=null
  const get=id=>byName.get(id)
  const first=q=>q.n.name.split(' ')[0]
  const known=q=>!!q?.memory?.met
  for(const info of students){
    const n=life.locals.find(n=>n.id===info.resident)
    if(!n)continue
    const memory=book[info.id]??={}
    memory.events??={}
    if(notes.met?.[n.id]&&!memory.met)memory.met=1
    const home={x:n.x,y:n.y,z:n.z,yaw:n.yaw,pose:n.pose,mode:n.club?'bike':n.mode,role:n.role}
    const q={id:info.id,info,memory,n,home,active:false,phase:'home',until:-10,response:'',start:0,
      asked:-10,askedCount:0,said:-10,called:-10,hints:0,returnTime:0,song:-10}
    deck.push(q);byName.set(info.id,q);marks.set(n,q)
    n.friendID=info.id
  }
  // A first outing can end mid-applause. Resume any unpaid social stamp
  // from its saved memory, without crediting a second visit twice.
  function enqueue(id,delay){
    if(!profile.stamps[stamp(id)]&&!pending.some(item=>item.id===id))pending.push({id,at:g.time+delay})
  }
  for(const q of deck)if(q.memory.last)enqueue(q.id,3.24)
  if(deck.length===students.length&&deck.every(q=>q.memory.last))enqueue('all',5.3)
  function is(id){return current?.id===id&&current.phase==='walk'&&gap(p,current.n)<22}
  function pose(q,gesture,seconds=1.83){
    if(typeof q==='string')q=get(q)
    if(!q)return
    q.response=gesture;q.until=g.time+seconds
    if(q.n.mode!=='bike')q.n.gesture=gesture
  }
  function say(id,text,duration=3.83,animate=true){
    const q=typeof id==='string'?get(id):id
    if(!q||!text||gap(q.n,p)>19)return false
    life.say(q.n,text,duration,true)
    q.said=g.time
    if(animate&&q.until<g.time)pose(q,'talk',min(2.96,duration))
    return true
  }
  function has(id,key){return !!get(id)?.memory.events[key]}
  function remember(id,key){
    const q=get(id)
    if(!q||!q.info.memories[key])return false
    const m=q.memory,novel=!m.events[key]
    if(!m.met)m.met=g.day
    m.events[key]=g.day
    m.last=key;m.when=g.day;m.where={x:Math.round(p.x),z:Math.round(p.z)}
    if(novel){
      enqueue(id,2)
      if(deck.length===students.length&&deck.every(q=>q.memory.last))enqueue('all',4.7)
      g.fx?.('stars',q.n.x,q.n.y+1.42,q.n.z)
      for(const s of systems)s.heard?.(q,key)
    }
    g.save?.()
    return novel
  }
  function rewards(){
    if(!pending.length||g.activity||g.time<pending[0].at||g.receipt?.until>g.time)return
    const {id}=pending.shift()
    if(id==='all')g.award('social',86,15,'A full address book',stamp(id))
    else g.award('social',31,0,'Out with '+first(get(id)),stamp(id))
  }
  function anchor(s){
    if(!s)return
    if(s.w){
      const [u,v]=w.paths.find(path=>path.entry===s.id)?.points?.[1]||[s.x,s.z]
      return {x:u,y:w.height(u,v),z:v,name:s.name,id:s.id}
    }
    return s
  }
  function go(q){
    if(typeof q==='string')q=get(q)
    if(q?.id&&!q.n)q=get(q.id)
    if(!q)return false
    const target=q.n
    const mark={id:'hello-'+q.id,x:target.x,z:target.z,name:target.name,guide:q.id}
    g.navigate(mark)
    // g.navigate keeps a compact marker. Remember which person it follows.
    if(g.nav)g.nav.friend=q.id
    return true
  }
  function followMark(){
    if(!g.nav?.friend)return
    const q=get(g.nav.friend)
    if(!q)return
    g.nav.x=q.n.x;g.nav.z=q.n.z
  }
  function route(id){
    return anchor(spots[id]||w.byId.get(id))
  }
  function point(q,target){
    const site=typeof target==='string'?route(target):target
    if(!site)return
    g.navigate(site)
    if(q){g.signs?.guide?.receive?.(g.nav,q.n);pose(q,'point',2.86);q.look=site;q.lookUntil=g.time+2.86}
  }
  function action(label,line,run,icon='talk'){
    return {label,line,run,icon}
  }
  function guide(q,target,label,line){
    const site=typeof target==='string'?route(target):target
    return site&&action(label,line,()=>point(q,site),'map')
  }
  function favour(q){
    const {info,n}=q
    const label=current&&current!==q?'Invite '+first(q):info.invite
    return action(label,info.offer,()=>invite(q),'heart')
  }
  function goodbye(q){
    return action('See you',q.info.leave,()=>release(q))
  }
  function choose(n,a){
    n.action=a?{kind:'friend',label:a.label,data:a.run,icon:a.icon}:null
  }
  function respond(n,a){
    const q=marks.get(n)
    if(!q||g.activity||typeof a.data!=='function')return
    n.chatUntil=-1
    n.interestUntil=g.time+1.35
    const answer=a.data()
    if(typeof answer==='string')say(q,answer)
    return answer
  }
  function activeOptions(q){
    const list=[]
    for(const s of systems){
      const options=s.actions?.(q)
      if(options)for(const a of options)if(a)list.push(a)
    }
    if(!list.length){
      const place=route(q.info.spot)
      if(place&&gap(p,place)>10)list.push(guide(q,place,'Show me',q.info.hint))
    }
    list.push(goodbye(q))
    return list
  }
  function meet(n,count,line){
    const q=marks.get(n)
    if(!q)return
    const t=g.time,m=q.memory,firstTime=!known(q)
    const again=recent===q&&t-q.asked<5.43
    q.askedCount=again?q.askedCount+1:0;q.asked=t;recent=q
    if(firstTime){m.met=g.day;m.asked=0;cards.handoff(q);g.save?.()}
    if(g.activity||n.action?.data==='return')return
    if(current===q){
      if(q.phase==='call'){arrived(q);return q.info.hello}
      const list=activeOptions(q)
      const a=list[q.askedCount%list.length]
      choose(n,a)
      if(a===list.at(-1)&&list.length>1)return 'Need a bit of time on your own?'
      return a===list.at(-1)?q.info.hint:a.line
    }
    if(!again&&q.id==='aicha'&&life.ride?.pack?.canOffer(n)){
      const invite=favour(q)
      choose(n,invite)
      return 'I can let the others go back without me. Want company?'
    }
    if(!again){
      const group=trios.opportunity(q)
      if(group){choose(n,group);return group.line}
    }
    if(q.phase==='knock')return room.greeting(n)
    if(q.phase==='return'&&q.returnTime>t){n.action=null;return q.info.leave}
    const callback=!again&&(notes.air?.[n.id]||!firstTime&&life.reunion?.chat(n,q)?.line)
    if(q.phase==='visit'){
      const a=favour(q);choose(n,a)
      return callback||q.gathering||a.line
    }
    const everyday=n.canBorrow&&p.mode==='foot'||n.action?.data==='tune'
    if(everyday&&(!again||q.askedCount%3===2)){
      if(callback)return callback
      if((firstTime||again)&&!n.club)return q.info.intro
      // With a bicycle or a guitar the first exchange keeps its ordinary
      // action. Asking again is an invitation to spend the day together.
      if(!again&&n.canBorrow&&p.mode==='foot'&&firstTime)return 'Book Bikes. Borrow a bike or ask again for company!'
      return line
    }
    const a=favour(q)
    choose(n,a)
    if(callback)return callback
    if(again&&q.askedCount%3===2)return q.info.note
    return firstTime&&!n.show?.playing?q.info.intro:a.line
  }
  function prepare(q,phase){
    const {n}=q
    if(!n.outing){
      q.entry={mode:n.mode,pose:n.pose,canBorrow:n.canBorrow,slot:n.slot,homeYaw:n.homeYaw,role:n.role}
    }
    n.outing=q;n.canBorrow=false
    n.chatUntil=-1;n.action=null;n.speed=0;n.ring=0;n.pose=n.gesture=''
    n.interestUntil=-1;n.engageUntil=-1;n.gestureUntil=-1;n.pointUntil=-1
    n.friend=null;n.steer=n.pitch=n.lean=n.lookYaw=0
    q.phase=phase;q.until=-1;q.start=g.time;q.asked=-10;q.gathered=false
    motion.reset(n)
    nearby.add(q)
    return q
  }
  function home(q){
    const {n}=q
    const mode=n.lent?'foot':q.home.mode
    Object.assign(n,q.home,{mode,speed:0,lean:0,steer:0,pitch:0,run:0,vx:0,vz:0,ring:0,
      canBorrow:mode==='bike',gesture:n.lent?'':q.home.pose,pose:n.lent?'':q.home.pose,
      homeYaw:q.entry?.homeYaw,outing:null,action:null,room:w.indoor(q.home.x,q.home.z)})
    if(n.club){
      n.s=n.limit=0
      n.lane=n.targetLane;n.answer=-1
      if(n.lent)n.role='Bike co-op'
    }
    q.phase='home';q.entry=null;q.active=false
    nearby.delete(q);motion.reset(n)
  }
  function arrived(q,restored=false){
    const {n,info}=q
    q.phase='walk';q.active=true
    n.mode=p.mode==='bike'&&!n.lent?'bike':'foot'
    n.speed=min(3,n.speed)
    n.action=null
    const late=q.calling
    q.calling=false
    if(!restored){
      say(q,late?info.hello:info.yes,4.82)
      pose(q,'wave',1.42)
      g.sound('hello',n.x,n.z,.71)
      g.fx?.('stars',n.x,n.y+1.42,n.z)
    }
    q.lastMove=g.time;q.arrived=g.time;q.told=0
    for(const s of systems)s.arrived?.(q,restored)
  }
  function invite(q,source){
    if(typeof q==='string')q=get(q)
    if(!q||activity||g.activity)return false
    if(current===q){release(q);return false}
    if(current)release(current,true)
    if(q.phase==='knock')room.free?.(q)
    const fromPhone=!!source
    if(!known(q))q.memory.met=g.day
    prepare(q,'call')
    current=q
    notes.along=q.id
    if(source!=='resume')q.memory.walks=(q.memory.walks||0)+1
    q.active=true
    const {n}=q
    if(source==='resume'&&p.mode==='canoe'&&g.profile.skiffs?.guest===q.id){
      arrived(q,true)
      return true
    }
    if(source==='resume'){
      const a=motion.space(p,n,g.view.yaw,[[1.13,1.48],[.91,-1.62],[-1.26,1.34],[-1.98,-1.38]])
      if(a){Object.assign(n,a);n.yaw=face(n,p)}
    }
    if(gap(n,p)<4.15&&motion.line(n,p,.125)){
      arrived(q,source==='resume')
    }else{
      q.calling=fromPhone
      q.called=g.time
      if(source&&source!=='resume'){
        const {x,z}=source
        g.bark?.(first(q)+'   “'+q.info.call+'”',x,w.height(x,z)+1.57,z,4.2)
        go(q)
      }
    }
    g.save?.()
    return true
  }
  function release(q=current,quiet=false){
    if(q!==current||!q||activity)return false
    g.lake?.guests?.release?.(q)
    current=null;q.active=false
    delete notes.along
    if(g.nav?.friend===q.id)g.nav=null
    q.phase='return';q.returnTime=g.time+(quiet? .36:2.13)
    q.n.chatUntil=-1;q.n.action=null
    motion.reset(q.n)
    for(const s of systems)s.release?.(q)
    if(!quiet){
      say(q,q.info.leave)
      pose(q,'wave')
    }
    g.save?.()
    return true
  }
  function ring(x,z){
    for(const s of systems)s.chime?.(x,z)
    const q=current
    if(!q||g.time-(q.ringAt||-10)<1.41||gap({x,z},p)>3.4)return
    q.ringAt=g.time
    for(const s of systems)if(s.ring?.(q,x,z))return
    motion.reset(q.n)
    if(q.phase==='call'||gap(q.n,p)>11){
      if(!g.nav||g.nav.friend)go(q)
      g.notice(first(q)+'  ·  '+Math.round(gap(q.n,p))+' m')
      return
    }
    if(q.n.mode==='bike'){
      q.n.ring=.92
      g.sound('bell',q.n.x,q.n.z,.66)
    }else pose(q,'wave',1.42)
  }
  function dial(q,s){
    if(!known(q))return go(q)
    invite(q,s)
  }
  function phoneChoice(q){
    if(current===q)return 'See you'
    return (known(q)?'Call ':'Find ')+first(q)
  }
  function begin(spec){
    if(activity||g.activity)return false
    const custom=spec.stop
    const a=spec
    a.exclusive??=true;a.noJump??=false;a.brief??={}
    a.stop=reason=>{
      if(activity===a)activity=null
      custom?.(reason)
      if(current)motion.reset(current.n)
    }
    if(!g.begin(a))return false
    activity=a;a.init?.()
    return a
  }
  const button=(label,icon,run)=>({label,icon,run})
  function controls(first,second=button('Back','stop',()=>g.cancel())){
    if(!activity||!first)return
    g.offer({id:'outing-'+activity.id,priority:99,...first,secondary:second})
  }
  const ctx={g,p,w,life,go,notes,deck,spots,motion,get,known,first,anchor,route,point,invite,remember,has,pose,say,
    action,guide,begin,button,controls,is,prepare,home,get current(){return current},get activity(){return activity}}
  const phone=directory(g,deck,known,dial,phoneChoice)
  // Hobbies plug into the same walkers, resident conversations and memories.
  const cards=exchange(ctx,phone),fishing=flies(ctx)
  ctx.crowd=assembly(ctx)
  const places=stalls(ctx,phone,fishing),night=lamps(ctx),rhythm=sidewalk(ctx)
  ctx.rhythm=rhythm
  const errandsToday=errands(ctx)
  const saturday=postscript(ctx,cards),trios=neighbours(ctx)
  const room=knock(ctx),mail=letters(ctx,phone)
  const studio=darkroom(ctx),portrait=yearbook(ctx,studio,cards)
  const {canLeave,payAhead,payLine}=errandsToday.tabs
  systems.push(mail,trios,saturday,wool(ctx),library(ctx),cards,picnic(ctx),ctx.crowd,studio,portrait,room,openCase(ctx),fishing,greeting(ctx),places,night,rounds(ctx,places,night),rhythm,errandsToday)
  function companion(q,dt){
    const {n}=q
    const d=gap(n,p)
    if(p.gliding||p.airborneRoof||g.glider?.flying||g.loonlight?.riding){motion.pause(n,dt,p);n.gesture='wave';n.lookPitch=.63;return}
    if(q.phase==='call'){
      const close=d<3.42&&motion.line(n,p,.152)
      if(close){if(g.nav?.friend===q.id)g.nav=null;arrived(q)}
      else{
        n.gesture=''
        const riding=d>6&&!n.lent
        motion.march(n,p,dt,{express:true,bike:riding,pace:riding?11.8:5.42,reach:1.5})
        return
      }
    }
    if(q.phase==='return'){
      n.room=w.indoor(n.x,n.z)
      const d=gap(n,q.home)
      if(g.time<q.returnTime){motion.pause(n,dt);n.gesture=q.until>g.time?q.response:'';return}
      n.gesture=''
      if(d<.36||motion.march(n,q.home,dt,{express:true,bike:d>17||q.home.mode==='bike',pace:d>17?8.39:3.4,reach:.23})){
        home(q);return
      }
      if(g.time>q.returnTime+92&&!n.visible&&gap(p,q.home)>61&&gap(p,n)>42)home(q)
      return
    }
    if(q.phase!=='walk')return
    if(g.lake?.guests?.follow?.(q,dt))return
    if(g.time-q.said>9&&d<5.1&&p.speed<.3&&!g.activity&&!q.told&&q.hints<2){
      q.hints++;q.told=1
      say(q,q.info.hint,4.42)
    }
    let control
    if(activity?.actor)control=activity.actor(q,dt)
    for(const s of systems)if(!control)control=s.actor?.(q,dt)
    if(!control){
      const stationary=motion.follow(n,dt)
      if(stationary&&q.look&&q.lookUntil>g.time)motion.look(n,face(n,q.look),dt)
      n.gesture=n.mode==='bike'?'':q.until>g.time?q.response:n.speed>.36?'':n.speaking>g.time?'talk':
        (g.time+n.phase*2)%21>19?'stretch':'listen'
    }
    n.room=w.indoor(n.x,n.z)
    // In reach, show the local action directly. Talking rotates the other
    // ideas. On a moving bike leave the bell alone.
    if(n.chatUntil<g.time&&q.active){
      if(d>3.43||g.activity||p.mode==='bike'&&p.speed>1.71||!p.grounded)n.action=null
      else if(!n.action||q.choiceMode!==p.mode||g.time>q.recheck){
        choose(n,activeOptions(q)[0])
        q.choiceMode=p.mode;q.recheck=g.time+2.74
      }
    }
  }
  function before(dt){
    if(g.menu||dt<=0)return
    if(resume){
      const q=get(resume)
      resume=null
      if(q&&known(q)&&!g.activity)invite(q,'resume')
    }
    if(phone.active)phone.active.before(dt)
    if(activity)activity.tick?.(dt)
    for(const s of systems)s.before?.(dt)
    for(const q of nearby)companion(q,dt)
    if(activity)activity.camera?.(dt)
    followMark()
  }
  function update(dt){
    if(g.menu)return
    phone.active?.update()
    for(const s of systems)s.update?.(dt)
    activity?.post?.(dt)
    rewards()
  }
  function offer(){
    if(phone.active){phone.active.offer();return}
    if(activity){activity.controls?.();return}
    if(g.activity)return
    for(const s of systems)s.offer?.()
  }
  function afterRide(leader,earned){
    const q=get('aicha')
    if(!q||!leader||g.activity)return false
    const card=!known(q)
    if(card){
      q.memory.met=g.day
      cards.handoff(q,leader)
      g.save?.()
    }
    if(earned&&q.n===leader&&!has('aicha','captain'))remember('aicha','captain')
    if(q.n===leader)say(q,card?'My number. Call anytime, or ask me to ride now.':'That was the scenic route! Want company?',4.24,false)
    else life.say(leader,card?'Aïcha’s number. Ask her about the mobile library.':'You can keep the route. We’ll bring the books.',4.24,true)
    return true
  }
  function contacts(){
    mail.collect()
    return deck.map(q=>({mail:q.mail,id:q.id,name:q.n.name,skill:q.info.skill,place:q.place||q.info.place,icon:q.info.icon,met:known(q),
      active:q===current,desc:q.info.memories[q.memory.last]?.[1]||q.info.note}))
  }
  return {deck,systems,trios,room,mail,letter:mail.open,canLetter:mail.ready,mailbox:mail.closest,graduate:portrait.graduate,portrait,afterRide,saturday,shopping:errandsToday,canLeave,payAhead,payLine,record:rhythm.record,stopRecord:rhythm.stop,fly:fishing.fly,packFly:fishing.packFly,contacts,offer,before,update,respond,meet,invite,release,ring,say,remember,has,is,go,
    available:()=>deck.some(known),dial:phone.dial,get current(){return current},get active(){return activity},get phone(){return phone.active}}
}
