// The note in Jubilee Hall belongs to the student who bought 4:03 on
// the clock. Two current students still keep that minute outside Wren.
// They use their usual bodies on Library Walk, including on the way home.
import {cast} from '../actors/outfits.js'
import {companionMotion,gap,sin,cos,clip,wrap,min} from '../friends/motion.js'
import {bouquet,memento} from './four-art.js'

function ease(t){const a=clip(t);return a*a*(3-2*a)}
const K='local-walk-libraryWalk-0',L='local-walk-libraryWalk-1'

function hand(q,amount,side){
  const {n,scale}=q,a=q.hand
  a[0]=.214*side
  a[1]=1.076+.141*amount+(.021*sin(n.stride)-.051)*clip(n.speed*.4)
  a[2]=-.387-.132*amount
  const c=cos(n.yaw),s=sin(n.yaw)
  q.x=n.x+scale*(a[0]*c-a[2]*s)
  q.z=n.z+scale*(a[0]*s+a[2]*c)
  q.y=n.y+scale*a[1]
}

// Rejoin the closest part of their usual lane. No cut back to a stored
// position at the end of a visit.
function resume(n){
  const path=n.edge.path
  let best=Infinity
  for(const e of path.edges){
    const p=clip((n.x-e.a.x)*e.fx+(n.z-e.a.z)*e.fz,0,e.len)
    const u=n.x-e.a.x-p*e.fx,v=n.z-e.a.z-p*e.fz
    if(u*u+v*v>=best)continue
    best=u*u+v*v;n.edge=e;n.cursor=p
    n.dir=cos(e.yaw-n.yaw)>0?1:-1
    n.line=wrap(e.yaw+(n.dir===1?0:Math.PI))
    n.lateral=(-u*e.fz+v*e.fx)*n.dir
  }
  n.goalX=n.x;n.goalZ=n.z;n.outing=null;n.stopFor=0;n.gesture=n.pose
  n.chatUntil=n.gestureUntil=-1;n.action=null;n.holdRight=n.holdLeft=null
  n.sidestep=n.avoid=n.lookPitch=0;n.active=false;n.run=undefined
}
export function four(g,locals,profile,book,say,open){
  const w=g.world,p=g.player
  const k=locals.find(n=>n.id===K),l=locals.find(n=>n.id===L)
  if(!k?.edge||!l?.edge||k.mode!=='foot'||l.mode!=='foot'||!w.byId?.get('archives'))return
  const motion=companionMotion(g),pinName='social.four'
  const info=profile.four??={}
  const centre={x:-30.96,z:-2.028,y:w.height(-30.96,-2.028)}
  const point=(x,z=centre.z)=>({x,z,y:w.height(x,z)})
  const reader=point(-31.452),visitor=point(-30.468),bend=point(-15.3,-1.24)
  const towards=point(-9.1,-1.32),back=point(-10.04,-2.62),tower=point(0,-25)
  const person=(n,s)=>({n,hand:[s*.214,1.174,-.338,1.36,0,-s*.164],scale:cast(n.seed,false).scale})
  const a=person(k,1),b=person(l,-1)
  k.usualPath=l.usualPath='libraryWalk'
  // Resuming in the few seconds between a call and a handoff must not
  // send the readers back to the other end of campus. This only runs
  // before the first frame. Discard the four coordinates at the meeting.
  if(info.call===g.profile?.days&&Array.isArray(info.steps)){
    for(const [n,i] of [[k,0],[l,2]]){
      const x=info.steps[i]/50,z=info.steps[i+1]/50
      if(!(Math.abs(x)<80&&Math.abs(z)<28)||!w.clear(x,z,.27,w.height(x,z)))continue
      Object.assign(n,point(x,z))
      resume(n)
    }
  }
  let job=null,played=0,flowers=null,pin=null,bloom=-30
  const has=n=>n===k||n===l
  function start(){
    if(k.outing||l.outing||k.aside||l.aside||k.gift&&!k.gift.filled||l.gift&&!l.gift.filled||
      k.chatUntil>g.time||l.chatUntil>g.time)return
    job={at:g.time,day:g.day,meet:-1,heard:info.call===g.day,onWay:false,handed:false}
    for(const n of [k,l]){
      n.outing=job
      n.engageUntil=n.gestureUntil=-1
      n.gesture=''
      n.stopFor=0
      motion.reset(n)
    }
  }
  function end(){
    if(!job)return
    for(const n of [k,l]){
      if(n.outing===job)resume(n)
      else n.holdLeft=n.holdRight=null
      motion.reset(n)
    }
    if(flowers)flowers.visible=false
    played=g.day;job=null
  }
  function close(n,d=8){
    return n.visible&&gap(p,n)<d&&open(p,n)
  }
  function ring(x,z,tower=false){
    if(!job||job.heard||g.menu||g.hour<15.8||job.meet>=0&&g.time-job.meet>5.85)return false
    const near=gap(p,k)<gap(p,l)?k:l
    if(!tower&&(!close(near,10.5)||Math.hypot(x-near.x,z-near.z)>10.5))return false
    job.heard=true;info.call=g.day
    info.steps=[k.x,k.z,l.x,l.z].map(v=>Math.round(v*50))
    if(!tower&&close(near,6.5)&&near.speaking<g.time){
      say(near,job.meet>=0?'You made it!':near===k?'That’s our signal!':'Coming!',1.85,true)
    }
    k.saluteAt=g.time
    g.save?.()
    return true
  }
  function talk(n,line){
    if(!has(n))return line
    if(!job){
      if(info.day&&book.known(n)&&profile.met[n.id]%4===2)return n===k?'Still have that violet?':'Our bell-ringer!'
      return line
    }
    n.action=null
    if(job.meet>=0)return n===k?'Right on time.':'Borrowed a minute.'
    if(job.heard)return n===k?'That’s our signal.':'I heard you!'
    if(g.hour<15.8)return n===k?'I meet Lee at four oh three.':'I folded these for Kofi.'
    n.action={label:'Ring',icon:'bell',kind:'errand',data:()=>g.bikes?.ring()}
    return n===k?'Ring for Lee?':'A ding for Kofi?'
  }
  function keep(){
    if(!job.heard||info.day===g.day)return
    info.day=g.day;delete info.call;delete info.steps
    const giver=close(l,8)?l:close(k,8)?k:null
    if(giver&&!g.activity){
      const line='A violet for the bell-ringer.'
      if(say(giver,line,2.62,true))g.life.signed(giver,line)
    }
    for(const n of [k,l])book.note(n,'petal')
    bloom=g.time
    if(!g.award?.('social',28,0,'Four oh three',pinName))g.save?.()
  }
  function carry(age){
    if(!flowers)flowers=bouquet(g)
    const take=ease((age-1.184)/.38)
    const offer=ease((age-.386)/.77)*(1-ease((age-1.77)/.782))
    hand(a,offer,1);hand(b,offer,-1)
    k.holdRight=age>=.386?a.hand:null
    l.holdLeft=age<1.72?b.hand:null
    flowers.visible=(k.visible||l.visible)&&min(gap(k,p),gap(l,p))<86
    flowers.position.set(b.x+take*(a.x-b.x),b.y+take*(a.y-b.y),b.z+take*(a.z-b.z))
    const sway=.039*sin(g.time*7.44)
    flowers.rotation.set(.168,.16+.5*sin(g.time*1.4),sway+.281*(1-take*2))
    flowers.scale.setScalar(ease((g.time-job.at)/.6)*ease((12.4-age)/1.87))
  }
  function update(dt){
    const t=g.time,h=g.hour,day=g.day
    if(info.day&&g.hero){
      if(!pin)pin=memento(g)
      if(pin){
        const u=clip((t-bloom)/.76)
        pin.scale.setScalar(ease(u*1.72)+.32*sin(Math.PI*u))
      }
    }
    if(!job&&(played===day||info.day===day||h<15.13||h>16.35&&info.call!==day))return
    if(!job)start()
    if(!job||!(dt>0))return
    if(k.outing!==job||l.outing!==job){end();return}
    const age=job.meet<0?-1:t-job.meet
    if(age>=12.4||age<0&&!job.heard&&(h<15.13||h>16.66||t-job.at>126&&!g.menu)){end();return}
    if(age<0){
      // Face the clock, then the approaching student. The earlier signal
      // leaves room to slow down for the last few steps.
      // Entering the island mid-afternoon can put Lee at the far end
      // of Library Walk. Leave a moment for turns and a gentle stop,
      // with Kofi arriving early enough to ask for help.
      const left=(16.05-h)*37.5,trip=gap(l,visitor)
      job.onWay||=h>=(job.heard?15.88:15.934)||day!==job.day||trip>4.48*(left-.85)
      const walk=clip(gap(k,reader)/Math.max(.76,left-5.5),2.06,4.42)
      const run=clip(trip/Math.max(.83,left-1.04),4.85,6.27)
      const waiting=motion.march(k,reader,dt,{pace:walk,reach:.047,look:job.onWay?l:tower,formation:true})
      const there=motion.march(l,job.onWay?visitor:bend,dt,{pace:job.onWay?run:2.89,reach:.047,look:k,formation:true})
      k.gesture=waiting?(job.onWay?'wave':(t-job.at)%4.1<1.21?'think':'listen'):''
      l.gesture=''
      if(waiting&&there&&job.onWay&&(h>=16.05||day!==job.day)&&!g.menu){
        job.meet=t
        if(!g.activity&&close(k,6.2)&&k.speaking<t)say(k,'Right on time.',1.824)
      }
    }else if(age<6.44){
      motion.pause(k,dt,l);motion.pause(l,dt,k)
      k.gesture=age<2.26?'listen':age<3.37?'laugh':'listen'
      l.gesture=age<1.73?'talk':age<3.1?'laugh':'listen'
      if(age>=1.79&&!job.handed){
        job.handed=true
        if(!job.heard&&!g.activity&&close(l,6.2)&&l.speaking<t)say(l,'Borrowed a minute.',2.06)
      }
      if(age>2.37&&job.heard)keep()
    }else{
      // Leave together along the edge of Library Walk.
      motion.march(l,towards,dt,{pace:1.38,formation:true})
      motion.march(k,back,dt,{pace:1.42,formation:true})
      k.gesture=l.gesture=''
    }
    carry(age)
  }
  return {k,l,centre,update,ring,talk,get elapsed(){return job&&job.meet>=0?g.time-job.meet:0},get together(){return !!job&&job.meet>=0&&g.time-job.meet<6.44}}
}
