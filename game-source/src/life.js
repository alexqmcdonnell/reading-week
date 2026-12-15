import {welcome} from './life/welcome.js'
import {passing} from './life/passing.js'
import {rolling} from './life/rolling.js'
import {welcomeIn} from './life/welcome-in.js'
import {hearing} from './life/hearing.js'
import {four as appointment} from './life/four.js'
import {anticipate,stepAside} from './life/courtesy.js'
import {names} from './life/names.js'
import {sideTalk} from './life/aside.js'
import {signatures} from './life/signatures.js'
import {reunion as album} from './life/reunion.js'
import {graduation} from './life/graduation.js'
import {rumour} from './life/rumour.js'
import {story,reported} from './life/common-room.js'
// Reading Week • People, events and the Senate.
import {neighbourhood} from './life/people.js'
import {walk,avoid,wrap,hypot,atan2,min,max,sin,cos,abs,clamp} from './life/walks.js'
import {apology,voice,leadFor,tipLine} from './life/voices.js'
import {senate} from './life/flock.js'
import {company} from './life/company.js'
import {quietRide} from './life/quiet.js'
import {tuesday} from './life/tuesday.js'
const period=hour=>hour<5.65?'night':hour<10.7?'dawn':hour<16.8?'noon':hour<20.5?'dusk':'night'
const short=n=>n.name.split(' ')[0]
function gap(a,b){return hypot(a.x-b.x,a.z-b.z)}
function face(a,b){return atan2(b.x-a.x,a.z-b.z)}
const calls={
  race:['Go on, make that corner!','Save some legs for the hill!','You’ve got a good line!'],
  win:['Did somebody get that on film?!','Oh, that was tidy.','A new one for the paper!'],
  fish:['Hold it up!','It looked twice as big from here.','Better than my old boot.'],
  photo:['My other side is quite nice too.','Send that to The Daily Loon!','Wait, I blinked.'],
  jump:['That counts as a flight credit.','Nice little bit of air!','I felt that in my knees.'],
  score:['Beauty!','Right in the sweet spot!','Have a go at that again!'],
  splash:['Braver than me!','Ooh, that’s good for circulation!','I’ll mind your towel!'],
  borrow:['That colour’s very you.','Get a bell on that thing!','Have a good ride!']
}
const greets=['I hear ya!','Nice bell!','Love that little ding.','Right on pitch.']
const starRooms=new Set(['astro','stars','summit','lighthouse','lightkeeper','runes','shelter'])
const nightTalk=[
 'North Head gets green curtains just before midnight. The sky kind.',
 'October meteors? Grab a toque, look north after supper.',
 'Try North Head just after eleven. The whole horizon dances.',
 'Take a picture of the sky at eleven. Ezra can get you in it too.'
]
const atLaundry=[
 'Tuesday’s usually on the bakery steps. Know the way?',
 'Missing a mitten? Ask the dog at Golden Crust.',
 'Tuesday’s the one by the bakery with a tail. Try a toss.',
 'The bakery has a mitten retriever. Very specific breed.'
]
export function life(g){
  const w=g.world
  const {locals,programmes,refresh}=neighbourhood(g)
  const agents=company(g)
  const bubbles=[],close=[]
  const profile=g.profile?(g.profile.life??={}):{}
  const met=profile.met??={}
  const book=signatures(g,profile),reunion=album(g,profile,open)
  let lastNoise=-10,blockAmbient=0,lastBell=-10,lastClap=-10,nextWhoosh=0
  let ringUsedAt=-10,lastFamiliar=-10,double=null
  let lastGuitar=-1,replyAt=-9,reply=null,frame=0,mostRecent=null
  const say=(actor,text,duration=3.5,manual=false)=>{
    if(!actor||!text||typeof text!=='string')return
    if(!manual&&(g.time<blockAmbient||g.menu||actor.speaking>g.time))return false
    if(manual)blockAmbient=g.time+2.4
    const i=bubbles.findIndex(b=>b.actor===actor)
    if(i!==-1)bubbles.splice(i,1)
    if(bubbles.length>=3)bubbles.shift()
    const now=g.time
    bubbles.push({actor,text,until:now+duration,start:now})
    if(actor.mode==='goose'||actor.mode==='dog')return
    const voiced=g.radio?.murmur?.(actor,text,duration,manual)
    actor.speaking=now+(voiced||min(duration-.14,.83+text.length*.041))
    actor.interestUntil=max(actor.interestUntil,now+duration)
    if((!actor.gesture||actor.pose==='talk')&&!(actor.pointUntil>now))gesture(actor,'talk',min(duration,2.7))
    return true
  }
  const nameBook=names(g,profile,say)
  // A spill. Too fast into too tight a turn and the bike goes one way and
  // you go the other. The nearest passer-by runs over to check on you,
  // and that's how you meet. With nobody about, you just get back up.
  let spill=null
  function bail(){
    const p=g.player
    if(spill||p.mode!=='bike')return false
    const yaw=p.yaw,speed=p.speed
    g.dismount?.(p)
    if(g.loan){g.loan.lean=(p.lean||0)<0?-1.38:1.38;g.loan.speed=0}
    p.vx=sin(yaw)*min(5,speed*.45);p.vz=-cos(yaw)*min(5,speed*.45);p.speed=hypot(p.vx,p.vz)
    p.landHold=9;p.touchdown=1
    g.sound('skid',p.x,p.z,.9);g.sound('land',p.x,p.z,1)
    let helper=null,best=22
    for(const n of locals){
      if(n.mode!=='foot'||n.outing||n.club||n.room||n.friendID||!n.visible||n.chatUntil>g.time||abs(n.y-p.y)>2.5)continue
      const d=gap(n,p)
      if(d<best&&open(p,n)){best=d;helper=n}
    }
    spill={t:g.time,helper,home:helper&&{x:helper.x,z:helper.z,yaw:helper.yaw},phase:helper?'run':'up'}
    if(helper){helper.outing={kind:'spill'};helper.interestUntil=g.time+20}
    return true
  }
  function spilled(dt){
    if(!spill)return
    const p=g.player,s=spill,n=s.helper,t=g.time-s.t
    if(t<1.2)p.touchdown=max(p.touchdown,1-t*.5)
    if(s.phase==='up'){
      if(t>1.6){p.landHold=0;spill=null}
      return
    }
    const step=(x,z,v)=>{
      const dx=x-n.x,dz=z-n.z,d=hypot(dx,dz)
      if(d<.05){n.speed=0;return true}
      const ds=min(d,v*dt)
      n.x+=dx/d*ds;n.z+=dz/d*ds;n.y=w.height(n.x,n.z)
      n.yaw=atan2(dx,-dz);n.speed=v;n.stride=(n.stride||0)+ds*4.2
      return d<=ds+.01
    }
    if(s.phase==='run'){
      const a=atan2(n.x-p.x,p.z-n.z)
      if(step(p.x+sin(a)*1.1,p.z-cos(a)*1.1,4.3)||t>7){
        s.phase='talk';s.at=g.time
        n.yaw=atan2(p.x-n.x,n.z-p.z);n.speed=0
        say(n,['Whoa! Are you okay?','Oof! You alright?','That was a big one! You okay?'][n.index%3],2.4,true)
        gesture(n,'offer',2)
      }
    }else if(s.phase==='talk'){
      const k=g.time-s.at
      if(k>1.6&&!s.up){s.up=true;p.landHold=0;n.chatUntil=g.time+6}
      if(k>2.4&&!s.met){
        s.met=true
        if(!nameBook.meet(n,(n.role&&n.role!=='student'?n.role+' · ':'')+'Picked you up after a spill','Nothing broken? Good.'))
          say(n,'Easy on those corners, '+(nameBook.you||'friend')+'!',2.6,true)
      }
      if(k>7&&!g.typing)s.phase='back'
    }else if(s.phase==='back'){
      if(step(s.home.x,s.home.z,1.4)||g.time-s.at>20){
        n.yaw=s.home.yaw;n.speed=0;n.outing=null;spill=null
      }
    }
  }
  const overtake=passing(g,open)
  const hello=rolling(g,book,open)
  // Let an accepted invitation clear the view of a drawing, pitch or
  // the next speaker. Its signature is already safe in the yearbook.
  function answered(n){
    const line=bubbles.find(b=>b.actor===n)
    if(line)line.until=min(line.until,g.time+.18)
    n.speaking=min(n.speaking,g.time+.18)
  }
  const join=welcomeIn(g,book,open,answered)
  const callsInView=hearing(g)
  const overhear=sideTalk(g,close,bubbles,say,open)
  const four=appointment(g,locals,profile,book,say,open)
  const legend=rumour(g,say)
  const ceremony=graduation(g,say)
  const flock=senate(g,(a,line,t)=>say(a,line,t,true),f=>{
    const p=g.player
    for(const n of close)if(gap(p,n)<13&&n.mode==='foot'&&!n.pose)gesture(n,'cheer',2.5)
    ceremony.launch(f.leader,false)
    say(f.leader,'HONK!',2.35,true)
    g.sound('clap',p.x,p.z,.65)
  }),geese=flock.birds
  function gesture(n,pose,duration){
    n.response=pose
    n.responseAt=g.time
    n.gestureUntil=g.time+duration
  }
  const ride=quietRide(g,locals,say,Object.assign((n,where,open)=>nameBook.meet(n,where,open),{known:n=>nameBook.introduced(n)}))
  const descend=welcome(g,locals,profile,book)
  const pal=tuesday(g,say,profile),dogs=[pal.dog]
  const cast=new Map()
  let indexed=0
  function person(id){
    for(;indexed<locals.length;indexed++){
      const n=locals[indexed]
      cast.set(n.id,n)
      if(n.building&&(!cast.has(n.building.id)||n.slot?.staff))cast.set(n.building.id,n)
    }
    return cast.get(id)||cast.get('local-host-'+id)||cast.get('local-'+id)
  }
  function sayAt(id,text,duration=3.75){
    const n=person(id)
    if(!n||!text)return false
    n.chatUntil=g.time+duration
    say(n,text,duration,true)
    return true
  }
  function dedication(id,text){
    const n=person(id)
    if(!n)return null
    const notes=profile.air??={}
    notes[n.id]=String(text||'I heard your dedication. Thanks for the tune!').slice(0,130)
    g.save?.()
    return n
  }
  function walkLoan(n){
    n.beforeLoan??={role:n.role,stroll:n.stroll}
    n.mode='foot';n.canBorrow=false;n.action=null;n.speed=0;n.pitch=n.steer=n.lean=0
    n.passUntil=-1;n.sweep=n.sweepRate=0
    n.pose=n.gesture='';n.stroll=1.35;n.role='Bike co-op';n.lent=true
  }
  function restoreBike(n){
    n.mode='bike';n.canBorrow=true;n.action=null;n.lent=false
    n.pose=n.gesture='';n.stroll=n.beforeLoan?.stroll||5.4;n.role=n.beforeLoan?.role||'Bike co-op'
    n.beforeLoan=null
    if(n.id===profile.loan)delete profile.loan
  }
  const keeper=person(g.loan?.owner||profile.loan)
  if(keeper?.canBorrow)walkLoan(keeper)
  function nearLoan(n){
    const loan=g.loan
    return n.lent&&loan?.owner===n.id&&gap(n,g.player.mode==='bike'?g.player:loan)<4.2
  }
  function takeBack(n){
    if(!nearLoan(n)||typeof g.returnBike!=='function'||g.returnBike(n)===false){
      say(n,'Bring it round. I’ve got the handlebars.',2.97,true)
      return ''
    }
    restoreBike(n)
    n.chatUntil=g.time+1.3;n.ring=1
    g.sound('bell',n.x,n.z,.63)
    const line='Thanks! I was getting dangerously fond of walking.'
    say(n,line,3.64,true)
    delete profile.loan
    profile.returned=n.id
    book.note(n,'returned')
    const elapsed=g.time-(n.loanedAt??g.time)
    if(elapsed>8||n.loanedAt==null){
      if(!g.profile?.stamps?.returned)g.award?.('social',35,0,'Right Where You Left It','returned')
    }
    g.save?.()
    return line
  }
  let request=null
  function requestTune(show,guest){
    const song=show.id==='clover'?'gig':'clover'
    const learned=profile['heard-'+song]
    show.request=g.time+12
    show.applause=g.time+4.48
    request=show;show.melody=learned?song:show.id;show.chords=0
    g.requestSong=show.melody
    const n=show.host
    show.invited=guest===n?null:guest
    show.asked=met[guest.id]
    if(show.invited){
      answered(guest)
      guest.saluteAt=g.time
    }
    n.chatUntil=g.time+1.4
    n.gestureUntil=-1
    const line=learned?song==='clover'?'Nell’s tune! Goes like this…':'Amir’s song? I know the chords.':'One, two… this one’s for you.'
    say(n,line,2.9,true)
    hear(n,'jam')
    return line
  }
  function heard(show){
    if(show!==request||show.request<=g.time||++show.chords!==3)return
    profile.request=show.id
    book.note(show.host,'song')
    const asker=show.invited||show.host
    if(show.invited){
      book.note(show.invited,'welcome','song')
      show.invited.saluteAt=g.time
      show.invited=null
    }
    const own='heard-'+show.id
    if(show.melody===show.id){
      profile[own]=true
      const reply=show.id==='clover'?'Amir on the Big Lawn taught me the bridge.':'Nell in the quad knows this one too.'
      if(say(show.host,reply,3.5)&&mostRecent===asker&&show.asked===met[asker.id])
        join.bridge(asker)
    }else{
      const line=show.id==='clover'?'Played this at our first gig.':'That’s home, that is.'
      say(show.host,line,3.3)
      if(!g.profile?.stamps?.airplay)g.award?.('music',55,0,'Campus Radio','airplay')
      show.applause=g.time+2
    }
    g.save?.()
  }
  function open(a,b){
    if(abs(a.y-b.y)>1.85)return false
    const h=b.mode==='goose'?.63:b.mode==='dog'?.58:b.mode==='seat'?1.23:1.54
    const d=hypot(a.x-b.x,a.y+1.42-b.y-h,a.z-b.z)
    if(!w.boom)return true
    return w.boom(a.x,a.y+1.42,a.z,b.x,b.y+h,b.z,.025)>=d-.11
  }
  function peal(x=0,z=6,radius=45){
    if(four&&hypot(four.centre.x-x,four.centre.z-z)<radius)four.ring(x,z,true)
    for(const n of locals){
      if(n.room||hypot(n.x-x,n.z-z)>radius||n.chatUntil>g.time)continue
      n.pealUntil=g.time+3.22+n.phase*.51
      n.tower=w.byId?.get('bell')||{x,z:z-30}
      if(n.edge&&!n.canBorrow)n.stopFor=1.39
      if(n.mode==='foot'&&!n.pose)gesture(n,n.index%2?'wave':'point',2.77)
    }
    return flock.peal(x,z,radius)
  }
  function near(){
    const p=g.player
    if(!p||p.gliding||p.airborneRoof||g.loonlight?.riding)return null
    const yaw=g.view?.yaw??p.yaw,fx=sin(yaw),fz=-cos(yaw)
    let best=null,cost=Infinity
    for(const list of [close,geese,dogs]){
      for(const n of list){
        const a=n.x-p.x,b=n.z-p.z,d=a*a+b*b
        if(n.onBoard&&n.mode==='canoe'||d>11.56||!n.visible||n.lift>.81||n.flock?.flight)continue
        const distance=Math.sqrt(d)
        const cosAngle=(a*fx+b*fz)/max(.1,distance)
        if(distance>1.57&&cosAngle<.1)continue
        const priority=distance+(1-cosAngle)*1.19-(n===mostRecent&&n.action?2:reunion.chosen(n)?1.66:0)-(n.dean?.26:n.mode==='dog'?1.1:0)
        if(priority>cost||!open(p,n))continue
        best=n;cost=priority
      }
    }
    return best
  }
  function hear(n,event,record,distance=13){
    for(const m of close){
      if(m===n||gap(n,m)>distance||abs(n.y-m.y)>2.6||!open(n,m))continue
      m.gossip={event,time:g.time,subject:short(n),record}
    }
  }
  function signed(n,line){
    if(!n?.id||(!n.visiting&&!locals.includes(n)))return false
    const first=!book.known(n)
    if(!met[n.id])met[n.id]=1
    const fresh=book.sign(n,line,first)
    const bubble=bubbles.find(b=>b.actor===n)
    if(fresh&&bubble)bubble.signed=true
    if(!first&&n.visiting&&line)reunion.visitor(n)
    return fresh
  }
  function borrow(n){
    if(!n?.canBorrow||n.mode!=='bike'||gap(n,g.player)>4||!open(g.player,n))return false
    walkLoan(n)
    n.loanedAt=g.time
    n.chatUntil=g.time+1.96
    n.stepDir=1.14;n.jumpAside=g.time+1.33;n.turnBack=g.time+2
    n.lent=true
    profile.loan=n.id
    gesture(n,'wave',2)
    const line=['Bring it back whenever, eh?','Enjoy the downhill!','I’ll catch up eventually.'][n.index%3]
    say(n,line,2.8,true)
    if(!book.known(n))signed(n,line)
    book.note(n,'bike')
    hear(n,'bike',null,14)
    return true
  }
  function talk(n,choice){
    if(!n||gap(g.player,n)>4.05||!open(g.player,n))return ''
    mostRecent=n
    if(n.mode==='dog')return pal.talk(choice)
    if(n.mode==='goose'){
      n.chatUntil=g.time+6.2
      return ceremony.speak(n,choice)??flock.talk(n,choice)
    }
    n.chatUntil=g.time+5.45
    n.interestUntil=n.chatUntil
    n.inviting=null
    if(n.response==='point'){n.pointUntil=-1;n.gestureUntil=-1}
    if(choice&&n.action){
      const action=n.action
      n.action=null
      if(action.kind==='errand')return action.data?.()
      if(action.kind==='friend')return g.friends?.respond?.(n,action)
      if(action.kind==='borrow')return action
      if(action.kind==='lead'){
        if(action.fromSong&&n.show?.host)answered(n.show.host)
        n.suggest=action.data
        book.note(n,'map',action.data.name)
        n.pointUntil=g.time+3.5
        gesture(n,'point',3.4)
        say(n,join.where(action.data)||tipLine(action.data)||'Right over there.',3.75,true)
        return action
      }
      if(action.kind==='internal'){
        if(action.data==='return')return takeBack(n)
        if(action.data==='tune'&&join.tune(n))return requestTune(n.show,n)
      }
    }
    const stranger=!book.known(n)
    const count=met[n.id]=max(0,min(9999,(Number(met[n.id])||0)+1))
    const venue=n.building?.id
    const needsMitten=!g.profile?.stamps?.mitten
    const mittenGuide=needsMitten&&venue==='butter'&&g.profile?.stamps?.fetch
    const findDog=needsMitten&&(venue==='laundry'||venue==='butter'&&count===2)
    const sky=(starRooms.has(venue)||n.role==='Astronomy')&&count>1&&(g.north?.sky?.aurora||count%4===2)
    const rumour=!sky&&!mittenGuide&&!findDog&&legend.route(n,count)
    const hint=count===1?n.hint:null
    const tip=rumour?rumour.tip:sky?w.spots.find(s=>s.id==='keeper'):mittenGuide?{...pal.sock,id:'sock-help',name:'Sock Exchange'}:
      findDog||hint==='tuesday-window'?{...pal.home,id:'tuesday-window',name:'Golden Crust'}:
      venue==='archives'&&count===2||hint==='wren-departure'?{x:-21,z:-4,id:'wren-departure',name:'Wren Library'}:
      hint==='chippy'?w.byId?.get('chippy'):
      leadFor(n,w.spots,count)
    const owner=n.lent||profile.loan===n.id
    const gossip=n.gossip&&g.time-n.gossip.time<94?
      n.gossip.event==='bike'?'Was that '+n.gossip.subject+'’s bike? They finally took a walk.':
      n.gossip.event==='jam'?'I heard your request. Should’ve brought my fiddle.':null:null
    const hall=n.show||n.slot?.landmark
    const news=story(n,count,g.profile),returning=!news&&book.recall(n)
    let line=news||returning||voice(n,count,period(g.hour),owner,hall?null:tip,gossip)
    if(rumour)line=rumour.text
    if(n.club)line=ride.chat(n,count)
    if(sky)line=g.north?.sky?.aurora?'See that green? Look north. It’s dancing right now!':nightTalk[(n.index+(count>>2))%nightTalk.length]
    // Give a friend of the bakery a direct route to the other mitten.
    if(mittenGuide)line='The Sock Exchange has a mitten to match Tuesday’s. Want to walk there?'
    else if(findDog&&!rumour){
      const i=n.id==='local-shopper-laundry'?3:n.id.startsWith('local-laundry-inside-')?Number(n.id.at(-1)):0
      line=atLaundry[(i+count-1)%atLaundry.length]
    }
    if(count===1&&n.slot?.dialogue&&!n.intro&&!mittenGuide&&!findDog)line=n.slot.dialogue
    const dedicated=profile.air?.[n.id]
    if(dedicated)line=dedicated
    if(n.canBorrow&&g.player.mode==='foot')n.action={kind:'borrow',label:'Borrow',data:n.seed}
    else if(nearLoan(n))n.action={kind:'internal',label:'Return',data:'return'}
    else if(n.show?.host===n&&n.show.playing)n.action=join.tune(n)
    else{
      // A plane is an answer to a real question. A favourite subject or
      // idle remark on its own is not a reason to send someone away.
      const mentioned=tip&&(rumour?line===rumour.text:sky||mittenGuide||findDog||
        line===tipLine(tip)||hint===tip.id&&n.intro===line||
        tip.id==='wren-departure'&&news&&line===news&&news.startsWith('Library bikes'))
      if(mentioned&&line===tipLine(tip))line=join.where(tip)||line
      n.action=mentioned?{label:mittenGuide?'Sock Exchange':'Show me',kind:'lead',data:tip}:null
    }
    const ordinary=line
    if(g.friends?.saturday?.talk)line=g.friends.saturday.talk(n,count,line)??line
    const shopping=n.errand||n.gift
    if(shopping)line=g.friends?.shopping?.talk(n,count,line)??line
    if(g.friends?.meet)line=g.friends.meet(n,count,line)??line
    if(four&&!shopping)line=four.talk(n,line)
    if(venue==='astro'&&!shopping&&!rumour&&!sky)line=g.orbit?.lead?.(n,count,line)??line
    if(n.id==='local-huntsman-ink')line=g.kine?.talk?.(n,count,line)??line
    if(n.id==='local-co-op-73'&&!owner&&!shopping&&!rumour&&!dedicated&&line===ordinary)line=g.footprints?.reply?.(n)??line
    let replay=false
    if(!stranger&&!n.friendID&&!shopping&&!rumour&&!sky&&!mittenGuide&&!findDog&&!dedicated&&
       line===ordinary&&n.action?.kind!=='errand'&&n.action?.kind!=='friend'&&n.action?.data!=='return'){
      const reply=reunion.chat(n)
      if(reply){
        line=reply.line
        replay=reply.key==='welcome'
        if(!n.action||n.action.kind==='lead')n.action=reply.lead||null
      }
    }
    if(!n.action&&(replay||line===ordinary)&&!dedicated&&!rumour&&!shopping&&!sky&&!mittenGuide&&!findDog&&
       !n.club&&!n.canBorrow&&!owner&&!g.activity)line=join.before(n,line,count,returning||replay)
    const named=!shopping&&!rumour&&!dedicated&&!sky&&!mittenGuide&&!findDog&&!owner&&
      (!n.action||n.action.kind==='lead')&&nameBook.turn(n,count)
    if(named){line=named;if(n.action?.kind==='lead')n.action=null}
    lastNoise=g.time
    if(!n.gesture&&!(n.pointUntil>g.time))gesture(n,'talk',2.54)
    const spoken=say(n,line,min(5.47,2.5+(line?.length||0)*.039),true)
    if(spoken&&book.sign(n,line,stranger))bubbles.at(-1).signed=true
    if(spoken&&reported(n,line,g.profile))g.save?.()
    // If an errand, invitation or stage call took precedence, the
    // listener is still owed this message the next time we meet.
    if(spoken&&dedicated&&line===dedicated){
      delete profile.air[n.id]
      if(n.action?.kind==='lead')n.action=null
      g.save?.()
    }
    if(spoken)g.kit?.recognise?.(n)
    return line
  }
  function react(event,x=g.player.x,z=g.player.z,data){
    if(event==='encore'){
      g.friends?.record?.(x,z,data||'Lake Effect',12)
      return 1
    }
    const text=calls[event]
    let witness=null,count=0,best=23
    for(const n of close){
      const d=hypot(x-n.x,z-n.z)
      if(d>=15||n.chatUntil>g.time||!open(g.player,n))continue
      if(event==='photo'&&n.pose==='play')continue
      n.interestUntil=g.time+2.18
      if(!n.pose&&n.mode!=='bike')gesture(n,event==='photo'||event==='borrow'?'wave':'cheer',1.85)
      if(d<best&&d<8.52&&n.visible&&!n.outing&&n.speaking<g.time&&n.engageUntil<g.time){witness=n;best=d}
      count++
    }
    if(witness&&text&&g.time-lastClap>(event==='borrow'?15:6)&&!bubbles.length){
      const n=witness
      lastClap=g.time
      say(n,text[n.index%text.length],2.7)
      if(count>=2&&event!=='photo'&&event!=='borrow')g.sound('clap',n.x,n.z,.63)
    }
    return count
  }
  function sidestep(n,p,secs){
    if(!n.edge||n.aside||n.passUntil>g.time)return
    const pal=(n.x-p.x)*cos(n.yaw)+(n.z-p.z)*sin(n.yaw)
    const sign=abs(pal)<.22?1:pal>0?1:-1
    const step=n.mode==='bike'?hello.room(n):1.12
    if(step<.115)return
    n.stepDir=sign*step
    n.jumpAside=g.time+secs
    n.interestUntil=g.time+secs+.29
  }
  function ring(x=g.player.x,z=g.player.z){
    const p=g.player,now=g.time
    if(now-lastBell<(p.mode==='foot'?.17:.35))return
    const repeat=now-lastBell<=1.10
    lastBell=now
    flock.ring(x,z)
    ride.ring(x,z)
    pal.ring(x,z)
    g.fieldwork?.ring(x,z)
    g.grove?.startle?.(x,z)
    g.friends?.ring?.(x,z)
    const signal=four?.ring(x,z)
    if(signal)ringUsedAt=now
    let nearest=17,answer=null,shout=null,familiar=null,choice=Infinity
    for(const n of close){
      const d=hypot(n.x-x,n.z-z)
      if(d>14.5||!open(p,n))continue
      n.interestUntil=now+1.36
      const front=sin(p.yaw)*(n.x-x)-cos(p.yaw)*(n.z-z)
      const side=cos(p.yaw)*(n.x-x)+sin(p.yaw)*(n.z-z)
      if(d<6.35&&n.visible&&!n.outing&&front>-.05&&abs(side)<max(.76,front*.81)&&book.known(n)){
        const priority=d+abs(side)*1.72
        if(priority<choice){choice=priority;familiar=n}
      }
      if(n.mode==='bike'&&p.mode==='bike'&&front>-.35&&abs(side)<2.62&&d<12.2)sidestep(n,p,1.22)
      if(n.mode==='bike'&&d<nearest&&now-n.lastRing>6.3){
        nearest=d;answer=n
      }else if(n.mode==='foot'&&!n.pose&&now-n.lastWave>8.4&&d<9.6){
        n.lastWave=now
        if(n.index%3!==0)gesture(n,'wave',1.63)
        if(!shout&&front>0&&d<4.75&&n.visible&&!n.outing&&n.speaking<now&&!book.known(n))shout=n
      }
    }
    if(signal){double=null;return}
    const visit=reunion.ring(x,z)
    if(visit){
      ringUsedAt=now;double=null
      if(visit.mode==='bike'){visit.lastRing=now;replyAt=now+.31;reply=visit}
      return
    }
    if(repeat&&familiar&&double===familiar){
      // The second note belongs to one familiar person at the centre of
      // the greeting. The bicycle finder yields to this small exchange.
      ringUsedAt=now;double=null
      familiar.saluteAt=now
      familiar.interestUntil=now+1.57
      if(familiar.mode==='bike'){
        familiar.lastRing=now;replyAt=now+.31;reply=familiar
      }
      if(!profile.encounters[familiar.id]?.notes?.rhythm){
        book.note(familiar,'rhythm')
        g.save?.()
      }
      return
    }
    double=familiar
    if(answer){
      answer.lastRing=now;replyAt=now+.31;reply=answer
    }else if(shout&&!familiar&&!bubbles.length&&now-lastNoise>12){
      lastNoise=now
      say(shout,greets[shout.index%greets.length],2.02)
    }
  }
  function noticePlayer(n,p,d){
    const now=g.time
    if(n.chatUntil>0&&(n.chatUntil<now||d>5.3)){
      n.chatUntil=-1
      n.action=null
      n.inviting=null
    }
    if(n.outing||abs(n.y-p.y)>1.8||p.airborneRoof||p.gliding)return
    const vx=p.vx||0,vz=p.vz||0,dx=n.x-p.x,dz=n.z-p.z
    const speed=hypot(vx,vz),bike=p.mode==='bike'&&p.grounded!==false
    // Walkers hold their line on paths and in public spaces. Ring and they
    // step aside with a thank-you; come up fast and close and they jump.
    if(bike&&n.mode==='foot'&&!n.aside){
      const rang=now-lastBell<2.4,fast=speed>5.4&&d<3.6
      if((rang||fast)&&anticipate(g,n,p,d,speed,open)&&!fast&&n.visible&&n.chatUntil<now&&
          now-n.bump>9&&!bubbles.length&&(n.index+Math.floor(now))%4!==0){
        const thanks=['Thanks!','Cheers!','Oh, thank you!','Merci!','Thanks for the bell!','All yours!','Go for it!']
        if(say(n,thanks[(n.index+Math.floor(now*3))%thanks.length],1.7)){n.bump=now;n.aside&&(n.aside.bark=true)}
      }
    }
    // Otherwise the player's own body slides around them.
    if(n.mode==='foot'&&n.visible&&!n.room&&d<.62&&d>.001&&p.grounded!==false&&!g.activity){
      const push=(.62-d)/d
      p.x-=dx*push;p.z-=dz*push
    }
    if(d>11)return
    const crossing=speed>.23?(dx*vx+dz*vz)/speed:0
    const side=speed>.23?abs(dx*vz-dz*vx)/speed:d
    const closePass=crossing>-.18&&crossing<speed*.8+.69&&side<1.18
    if(!n.aside&&n.edge&&n.mode==='bike'&&n.chatUntil<now&&
        (d<.97||speed>1.13&&closePass)&&now>n.jumpAside-.48&&open(p,n))sidestep(n,p,.83)
    const moved=n.aside&&!n.aside.back&&n.aside.shift*n.aside.progress>.17
    // A rider pulling away from their own overtake has already signalled.
    const meeting=n.mode==='bike'&&closePass&&(!n.rollingTap||side<.75)&&now>n.passUntil&&now-n.warned>3&&
      (vx-n.speed*sin(n.yaw))*dx+(vz+n.speed*cos(n.yaw))*dz>.72*d
    if(bike&&speed>3.85&&d<2.91&&crossing>-.31&&
      (moved&&side<1.57||meeting)&&
      n.visible&&!n.aside?.bark&&n.chatUntil<now&&n.engageUntil<now&&
      now-n.bump>23&&now-lastNoise>8.3&&!bubbles.length&&!g.activity&&open(p,n)){
      const line=apology(n,{bike,speed,distance:d,moved,known:book.known(n),
        wet:g.weather?.rain>.23,season:g.season?.key,ring:now-lastBell<1.43,day:g.day})
      if(line&&say(n,line,2.12)){
        n.bump=now;lastNoise=now
        if(n.aside)n.aside.bark=true
        if(n.mode==='bike')g.sound('bell',n.x,n.z,.59)
      }
    }
    if(d<5.63&&speed<3.9&&n.visible&&!n.aside&&!n.outing&&n.mode!=='bike'&&
        now-lastFamiliar>18&&now-n.lastWave>41&&n.chatUntil<now&&n.speaking<now&&n.engageUntil<now&&
        book.known(n)&&dx*sin(p.yaw)-dz*cos(p.yaw)>.68*d&&open(p,n)){
      n.interestUntil=now+1.26;n.saluteAt=now;n.lastWave=now
      lastFamiliar=now
      if(!bubbles.length)say(n,nameBook.familiar(n),1.9)
    }
    if(d<3.2&&n.chatUntil<now){
      n.interestUntil=now+.56
      // Polite riders will slow down so there is time to ask.
      if(n.canBorrow&&speed<1.4&&now>n.passUntil+.63&&now>(n.lastOffer??-6)+5.2){
        const forward=dx*sin(g.view?.yaw??p.yaw)-dz*cos(g.view?.yaw??p.yaw)
        if(forward>.23&&open(p,n)){
          n.lastOffer=now;n.stopFor=max(n.stopFor,1.65)
        }
      }
    }
    if(n.mode==='foot'&&n.speed>.75&&d<5.4&&now>nextWhoosh){
      const cadence=sin(n.stride)
      if(cadence>.96){
        nextWhoosh=now+.31
        g.sound('npcstep',n.x,n.z,.26)
      }
    }
  }
  function acting(n,t,p,dt,hour){
    if(n.outing)return
    let gesture=n.pose
    if(n.edge&&n.stopFor>.12&&n.speed<.45&&n.mode!=='bike')gesture=n.dwell||'think'
    if(n.slot&&!n.edge){
      // A show has a visible beginning and end, with a quiet spell
      // between sets. Night and daytime change everyone's activity.
      const local=t+n.phase*1.43
      const night=hour<5.25||hour>23.4
      if(n.show?.playing){
        const playing=(!night||n.show.request>t)&&!n.show.host.outing&&!(n.show.host.pauseMusic>t)
        if(n.show.host===n&&n.show.playing)gesture=playing?'play':'sip'
        else if(!playing)gesture='phone'
        else if(t<n.show.applause&&n.show.host!==n&&t+2.1>n.show.applause)gesture='cheer'
      }else if(n.pose==='garden'&&night)gesture='phone'
      else if(n.pose==='photo'&&local%9<2.35)gesture='think'
      else if(n.pose==='cheer'&&local%18>4)gesture='hands'
      else if(n.pose==='talk'&&local%6.9>3.18)gesture='think'
      else if(n.pose==='sip'&&local%32>26)gesture='phone'
      else if(n.pose==='hands'&&hour>=11.6&&hour<=13.4)gesture='sip'
      if(n.pose==='read'&&Math.floor(local/13)!==n.bookPage){
        const time=Math.floor(local/13)
        if(n.bookPage!==undefined&&gap(n,p)<3.7)g.sound('page',n.x,n.z,.32)
        n.bookPage=time
      }
    }
    if(n.gestureUntil>t&&!(n.responseAt>t)&&n.mode!=='bike'&&(!n.pose||n.response==='point'||n.response==='wave'||n.pose==='talk')){
      gesture=n.response
    }
    n.gesture=n.mode==='bike'?'':gesture
    n.ring=max(0,n.ring-dt*2.8)
    let gaze=n.edge?.13*sin(n.phase+t*.71):.22*sin(n.phase+t*.74)
    let target=n.homeYaw
    if(n.musicUntil>t&&n.chatUntil<t&&!(n.speaking>t)&&n.mode!=='bike'){
      const d=Math.floor((t-n.musicFirst)/1.61)+n.index
      n.gesture=n.mode==='seat'?d%2?'hum':'clap':d%4===2?'clap':'dance'
      target=face(n,n.musicPoint);gaze=wrap(target-n.yaw)
    }
    const watching=n.pealUntil>t&&n.chatUntil<t
    const loon=g.loonlight?.active&&legend.above(n,t,p)
    const lights=g.north?.sky?.aurora&&n.z<-150&&n.slot&&!n.room&&n.chatUntil<t
    if(n.lookPitch||watching||loon||lights){
      n.lookPitch+=((watching?.49:loon?.709:lights?.39:0)-n.lookPitch)*(1-Math.exp(-dt*4.5))
      if(abs(n.lookPitch)<.0001)n.lookPitch=0
    }
    if(watching){
      target=face(n,n.tower)
      gaze=wrap(target-n.yaw)
      if(n.mode==='foot'&&!n.edge)n.yaw+=clamp(wrap(target-n.yaw),-dt*3,dt*3)
    }else if(loon){
      target=face(n,loon)
      gaze=wrap(target-n.yaw)
    }else if(lights){
      target=0;gaze=wrap(-n.yaw)
    }else if(n.engageUntil>t&&n.chatUntil<t&&n.friend){
      target=face(n,n.friend)
      gaze=wrap(target-n.yaw)
    }else if(n.pointUntil>t&&!(n.responseAt>t)){
      gaze=wrap(face(n,n.suggest)-n.yaw)
      target=face(n,n.suggest)
    }else if(n.interestUntil>t||n.chatUntil>t){
      target=face(n,p)
      gaze=wrap(target-n.yaw)
    }
    if(!n.edge&&!n.aside&&n.mode!=='seat'&&n.slot&&target!=null&&(!n.pose||!['play','fish','read'].includes(gesture))){
      n.yaw=wrap(n.yaw+clamp(wrap(target-n.yaw),-dt*2.93,dt*2.93))
    }
    const limit=n.mode==='bike'?.41:.84
    n.lookYaw+=(clamp(gaze,-limit,limit)-n.lookYaw)*(1-Math.exp(-dt*8.1))
  }
  function ambient(t,p){
    if(request&&request.request<t){
      g.requestSong=null
      request=null
    }
    if(reply&&t>=replyAt){
      if(gap(reply,p)<28&&reply.mode==='bike'){
        g.sound('bell',reply.x,reply.z,.62)
        reply.ring=1
      }
      reply=null
    }
    const beat=Math.floor(t/1.5)
    if(beat!==lastGuitar&&g.activity?.id!=='boardwalk'&&g.activity?.id!=='open-case'){
      lastGuitar=beat
      for(const show of programmes){
        const h=show.host
        if(abs(h.y-p.y)>5||h.outing||h.pauseMusic>t||!show.playing||!h.visible||h.gesture!=='play'||gap(h,p)>22)continue
        if((w.insidePlayer?w.insidePlayer(p):w.indoor(p.x,p.z))!==w.indoor(h.x,h.z))continue
        g.requestSong=show.request>t?show.melody:null
        g.sound('guitar',h.x,h.z,show.request>t?.87:.64)
        heard(show)
        if(beat%16===15||show.request>t&&beat%4===3)show.applause=t+2
        if(beat%16===0||show.request>t&&beat%4===0)g.sound('clap',h.x,h.z,.38)
        break
      }
    }
    overhear(t,p,period(g.hour),t>blockAmbient&&t-lastNoise>4.5)
  }
  // Everybody keeps their own route. The two shoulders of a block
  // overlap by more than a rider can travel in a refresh interval.
  // A cut or a teleport refreshes both player and camera immediately.
  const neighbours=[],outer=Array.from({length:16},()=>[])
  let eyeX=0,eyeZ=0,focusX=0,focusZ=0,roster=-1,bandwidth=0,elapsed=0,due=0
  function refreshList(px,pz,ex,ez,range){
    if(roster===locals.length&&range===bandwidth&&elapsed<due&&
       (px-focusX)**2+(pz-focusZ)**2<32&&(ex-eyeX)**2+(ez-eyeZ)**2<32)return
    eyeX=ex;eyeZ=ez;focusX=px;focusZ=pz;roster=locals.length
    bandwidth=range;due=elapsed+.391
    neighbours.length=0
    for(let i=0;i<16;i++)outer[i].length=0
    const horizon=(range+14)**2
    for(let i=0;i<roster;i++){
      const n=locals[i],x=n.x,z=n.z
      if(n.lent||n.outing||n.club||n.friendID||n.onBoard||n.aside||
        (px-x)**2+(pz-z)**2<3510||(ex-x)**2+(ez-z)**2<(n.room?2730:horizon)){
        neighbours.push(n)
      }else{
        n.visible=false;n.active=false
        if(n.edge)outer[n.index&15].push(n)
      }
    }
  }
  // Search the personal-space neighbourhood, rather than comparing
  // each local rider with every person across the plaza. The 32 by 32
  // rolling grid spans 112 m, wider than the 90 m working diameter.
  const lanes=new Int16Array(1024),links=new Int16Array(2048)
  function makeRoom(dt){
    lanes.fill(-1)
    for(let i=close.length-1;i>=0;i--){
      const n=close[i],k=(Math.floor(n.x/3.5)&31)*32+(Math.floor(n.z/3.5)&31)
      links[i]=lanes[k];lanes[k]=i
    }
    for(let i=0;i<close.length;i++){
      const n=close[i]
      if(!n.edge||n.outing)continue
      const x=n.x,z=n.z,a=Math.floor(x/3.5),b=Math.floor(z/3.5)
      for(let u=a-1;u<=a+1;u++)for(let v=b-1;v<=b+1;v++){
        for(let j=lanes[(u&31)*32+(v&31)];j>=0;j=links[j]){
           const m=close[j]
           if(j!==i&&abs(m.x-x)<3.45&&abs(m.z-z)<3.45)avoid(n,m,dt)
        }
      }
    }
  }
  function update(dt){
    const p=g.player,t=g.time,hour=g.hour
    const eye=g.camera?.position||p
    const band=period(hour),rain=g.weather?.rain||0
    frame++
    refresh()
    four?.update(dt)
    descend(dt,close)
    ride.update(dt,close)
    spilled(dt)
    close.length=0
    const tableHost=g.activity?.tableHost
    agents.begin(eye)
    const range=g.quality===0?82:g.quality===2?161:121
    const limit=range*range
    const px=p.x,pz=p.z,ex=eye.x,ez=eye.z
    elapsed+=dt
    refreshList(px,pz,ex,ez,range)
    const distant=outer[(-frame)&15]
    for(let j=0;j<distant.length;j++){
      const n=distant[j]
      if(n.outing)continue
      walk(n,g,elapsed-n.walkAt,false,band)
      n.walkAt=elapsed
    }
    for(let i=0;i<neighbours.length;i++){
      const n=neighbours[i]
      const x=n.x,z=n.z,dx=px-x,dz=pz-z,d2=dx*dx+dz*dz
      const near=d2<2048
      const a=ex-x,b=ez-z,r2=a*a+b*b
      const candidate=r2<=limit&&(!n.room||r2<=1145)&&n!==tableHost
      const watched=n.visible||r2<220||d2<189||n.chatUntil>0||n.interestUntil>t
      const mobile=n.edge&&!n.outing
      if(n.lent&&!n.outing&&g.loan&&g.loan.owner!==n.id&&!n.visible&&d2>1369&&t-(n.loanedAt||0)>9)restoreBike(n)
      // Unseen walkers keep going on their regular route. Split their
      // work across frames and account for every metre when they rejoin.
      if(!candidate&&!near&&!n.aside){
        n.visible=false
        if(mobile){
          if(((n.index+frame)&15)===0){walk(n,g,elapsed-n.walkAt,false,band);n.walkAt=elapsed}
          n.active=false
        }
        continue
      }
      n.now=t
      if(mobile&&!n.active){
        n.y=w.height(x,z)
        n.walkAt=elapsed-dt;n.lag=0;n.active=true
      }
      if(near){
        if(d2<(p.mode==='bike'?625:121)||n.chatUntil>0)noticePlayer(n,p,Math.sqrt(d2))
        close.push(n)
      }
      if(n.aside&&stepAside(g,n)){
        n.walkAt=elapsed
      }else if(mobile){
        if(watched||((n.index+frame)&3)===0){
          walk(n,g,min(elapsed-n.walkAt,.195),true,band)
          n.walkAt=elapsed
        }
      }
      // Only the on-screen cast needs a frame-rate pose. Nearby people
      // keep their full expressiveness even when the camera spins.
      n.poseLag+=dt
      if(d2<189||r2<220||n.chatUntil>0||n.interestUntil>t||
        (n.visible?n.poseLag>=(r2>1600?.058:.031):((n.index+frame)&7)===0)){
        const sub=min(n.poseLag,.218)
        n.poseLag=0
        acting(n,t,p,sub,hour)
        if(n.umbrella||rain>.15){
          const eligible=n.mode==='foot'&&(n.edge||n.outing)&&!n.room&&
            (!n.gesture||n.gesture==='think'||n.gesture==='listen')&&
            rain>.15+.21*((n.index>>>7)%37)/36
          n.umbrella=clamp(n.umbrella+(eligible?1:-1)*sub*2,0,1)
        }
      }
      if(!candidate)n.visible=false
      else if(mobile&&(x!==n.x||z!==n.z)){
        const rx=n.x-ex,rz=n.z-ez
        agents.consider(n,rx,rz,rx*rx+rz*rz,(n.x-px)**2+(n.z-pz)**2)
      }else agents.consider(n,-a,-b,r2,d2)
    }
    if(close.length>1)makeRoom(dt)
    if(overtake(close,t,p,lastBell,!bubbles.some(b=>b.actor.speaking>t)))lastNoise=t
    hello.update(dt,close)
    for(const n of geese)if(n.chatUntil<t||gap(n,p)>5)n.action=null
    flock.update(dt,eye,agents.shadow,close,agents.inView)
    ceremony.update()
    pal.update(dt,eye,agents.shadow,agents.inView)
    agents.draw(dt)
    agents.warm?.offer(dt,locals,eye)
    ride.kits(t)
    if(g.nav?.id?.startsWith?.('hello-local-')){
      const n=person(g.nav.id.slice(6))
      if(n){g.nav.x=n.x;g.nav.y=n.y;g.nav.z=n.z}
    }
    reunion.update(dt)
    ambient(t,p)
    callsInView(close,geese)
    for(let i=bubbles.length-1;i>=0;i--){
      const b=bubbles[i]
      if(b.until<t||!b.actor.visible||gap(p,b.actor)>19)bubbles.splice(i,1)
    }
  }
  return {bail,offer:()=>ride.offer?.(),get autopilot(){return ride.autopilot},visitors:[],reunion,update,ring,four,join,alongside:hello.alongside,get ringUsedAt(){return ringUsedAt},known:book.known,say,signed,remember:book.note,graduation:ceremony,nearby:close,locals,geese,rookery:flock.rookery,near,talk,borrow,react,bubbles,slots:w.lifeSlots,dedication,sayAt,peal,ride,pal,dogs}
}
