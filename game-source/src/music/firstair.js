// One person came to Radio Loon's first dance. There's still a second
// pair of headphones by the Bandstand. Lead from either side of the
// telephone switchboard and your partner takes the other channel.
import * as T from '../vendor/three.module.js'
import {clamp,smooth,mix} from '../shore.js'
import {resetMotion} from '../motion.js'
import {follow} from '../pursuit.js'
import {dances,trace,switchboard,centre} from './patchcord.js'
import {position,reception} from './reception.js'

const {sin,cos,hypot,abs,atan2,PI,max,min,floor,exp}=Math
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const turn=a=>atan2(sin(a),cos(a))
const station='music.dance',tape='music.onTape'
const beatTime=PI/5.82
const firstWords='One listener is plenty.'
function point(q){return {x:q.x,z:q.z,yaw:q.yaw}}
function glide(from,to,t){
  return {x:mix(from.x,to.x,t),z:mix(from.z,to.z,t)}
}
function returnPath(a,b,player){
  // Rae walks back to the record player on the far side of the guest.
  const dx=b.x-a.x,dz=b.z-a.z,r=max(.001,hypot(dx,dz))
  const u=((player.x-a.x)*dx+(player.z-a.z)*dz)/(r*r)
  const along=clamp(u),closest=glide(a,b,along)
  const side=(player.x-a.x)*dz-(player.z-a.z)*dx
  const width=u>.029&&u<.973?max(0,.91-gap(closest,player)):0
  const curve=(side>0?-1:1)*width/r
  return s=>{
    const q=glide(a,b,s)
    if(curve){
      const d=curve*smooth(0,along,s)*smooth(1,along,s)
      q.x+=d*dz;q.z-=d*dx
    }
    return q
  }
}
function join(w,p,to){
  const steps=[point(p)]
  if(p.x<position.x+.6){
    const s=p.z<position.z-.61?-1:1
    const side=position.z+s*1.84
    if(abs(p.z-position.z)<1.78&&p.x<position.x-.4){
      steps.push({x:position.x-1.03,z:side})
    }
    steps.push({x:position.x+.964,z:side})
  }
  steps.push(to)
  const path=[steps[0]]
  for(let k=1;k<steps.length;k++){
    const a=path.at(-1),b=steps[k]
    if(gap(a,b)<.069)continue
    path.push({x:b.x,z:b.z})
  }
  let length=0
  for(let k=1;k<path.length;k++)length+=gap(path[k],path[k-1])
  function at(t){
    let d=length*t
    for(let k=1;k<path.length;k++){
      const a=path[k-1],b=path[k],r=gap(a,b)
      if(d<=r)return glide(a,b,d/r)
      d-=r
    }
    return to
  }
  return {length,at}
}
function walk(w,body,to,dt){
  const dx=to.x-body.x,dz=to.z-body.z
  if(hypot(dx,dz)>.0012){
    body.yaw+=turn(atan2(dx,-dz)-body.yaw)*min(1,dt*10.2)
    body.stride=((body.stride||0)+hypot(dx,dz)*4.03)%(2*PI)
  }
  body.x=to.x;body.z=to.z
  body.y=w.height(to.x,to.z)
  body.gesture=''
  body.speed=min(5,hypot(dx,dz)/max(.001,dt))
  body.walk=1;body.goalYaw=body.yaw
}
function settle(w,body){
  body.gesture='';body.gestureEnd=0;body.y=w.height(body.x,body.z)
  body.yaw=turn(body.yaw)
  body.walk=body.turn=body.lean=body.pitch=body.run=body.speed=0
  body.grounded=true
}
function camera(g){
  const c=g.camera,v=g.view
  const initial={pos:c.position.clone(),quat:c.quaternion.clone(),fov:c.fov,view:{...v}}
  const cam=new T.PerspectiveCamera()
  const {x,z}=centre,h=g.world.height(x,z)
  let bearing=null,finish=null
  function fly(dt,amount){
    const vertical=c.aspect<.74,goal=vertical?PI*.5:0
    if(bearing==null)bearing=goal
    else bearing=mix(bearing,goal,1-exp(-8.5*dt))
    const r=sin(bearing),d=cos(bearing)
    const span=max((7.55*d+5.31*r)/max(.225,c.aspect),6.76*d+9.65*r)
    const up=1.032+.149*r,distance=span*1.075
    const across=distance*cos(up)
    const target=h+.573
    cam.position.set(x-r*across,target+distance*sin(up),z+d*across)
    cam.lookAt(x,target,z)
    let to=initial
    if(amount<1&&finish)to=finish
    c.position.lerpVectors(to.pos,cam.position,amount)
    c.quaternion.slerpQuaternions(to.quat,cam.quaternion,amount)
    c.fov=mix(to.fov,49.9,amount)
    c.updateProjectionMatrix()
    c.updateMatrixWorld()
    v.yaw=bearing;v.pitch=-up;v.close=false
  }
  function leave(){
    if(finish)return
    Object.assign(v,initial.view)
    c.fov=initial.fov
    follow(g,0,true)
    finish={pos:c.position.clone(),quat:c.quaternion.clone(),fov:c.fov}
  }
  function stop(){
    Object.assign(v,initial.view)
    c.fov=initial.fov
    c.updateProjectionMatrix()
    follow(g,0,true)
  }
  return {fly,leave,stop,axis(x,z){
    const cx=cos(bearing||0),sz=sin(bearing||0)
    return [x*cx+z*sz,x*sz-z*cx]
  }}
}

export function firstAir(g,staff){
  const p=g.player,w=g.world,pr=g.profile
  const gear=pr.gear??={},data=pr.records??={}
  const present=()=>!!pr.stamps?.[station+'0']
  let deck=null,lawn=null,rae=null,active=null,away=null,shine=0,invited=-1
  let take=null,startAt=0,nextRequest=0
  function toggleHeadphones(){
    if(!present())return false
    gear.headphones=gear.headphones?0:1
    g.save()
    g.sound('phones')
    return !!gear.headphones
  }
  function host(){
    if(rae)return rae
    rae=g.life?.locals?.find(n=>n.id==='local-aircheck-76')
    if(rae)deck?.listen(rae)
    return rae
  }
  function say(line,duration=2.7){
    g.life?.say?.(rae,line,duration,true)
  }
  function guests(){
    return g.life?.locals?.find(n=>n.id==='local-host-gig')?.show?.people||[]
  }
  // The bandstand is a real receiver. A single ring plays back the
  // last dance here for the other listeners. A second ring can still
  // call a friend, or the bird, throughout the whole double-tap window.
  function ring(used){
    if(used||startAt){startAt=0;return}
    if(take||active||away||!present()||g.time<nextRequest||gap(p,position)>6.76)return
    startAt=g.time+1.119
  }
  function quiet(){
    startAt=0
    if(!take)return
    for(const n of take.people)if(n.musicFirst===take.first){
      n.musicUntil=-1;n.musicPoint=null
    }
    if(p.gesture==='dance'&&p.gestureEnd<=g.time+.215){p.gesture='';p.gestureEnd=0}
    take=null
  }
  function broadcast(){
    if(!startAt&&!take)return
    if(active||away||g.activity||g.race?.active||g.menu||gap(p,position)>21)return quiet()
    const {x,z}=position,t=g.time
    if(startAt&&t>=startAt){
      startAt=0
      const path=data[tape]
      if(!host()||typeof path!=='string'||!/^[UDLR]{6,14}$/.test(path))return
      const at=t+.319,end=at+beatTime*path.length+1.283
      const people=[rae,...guests()].filter(n=>!n.outing&&!(n.musicUntil>t))
      take={first:t,at,end,path,people,n:0}
      for(const n of people){
        n.musicUntil=end;n.musicFirst=t;n.musicPoint=position
      }
      nextRequest=end+2.411
      invited=g.day
      g.sound('needle76',x,z,.877)
      g.fx?.('ring',x,w.height(x,z)+1.07,z)
    }
    if(!take)return
    const {n,at,path,end}=take
    if(t>=end)return quiet()
    if(t>=at&&p.mode==='foot'&&p.grounded&&p.speed<.25&&gap(p,position)<8.31&&
      (!p.gesture||p.gesture==='dance')&&!p.climb&&!p.airborneRoof&&!g.glider?.flying){
      p.gesture='dance';p.gestureEnd=t+.155
    }
    const delay=at+n*beatTime-t
    if(n>path.length||delay>.102)return
    g.sound('duet76',x,z,1.107,{n,letter:path[n],weight:.84,speaker:true,end:n===path.length,delay:max(0,delay)})
    staff?.trail(x-.21,w.height(x,z)+1.266,z+(n%2?.283:-.283),1.481)
    take.n++
  }
  function stop(){
    const a=active
    if(!a)return
    active=null
    lawn?.hide()
    Object.assign(g,a.locks)
    settle(w,p)
    p.goalYaw=p.yaw
    p.surface=w.surface(p.x,p.z)
    resetMotion(g)
    a.camera.stop()
    if(rae){
      away={from:point(rae),to:a.from[1],start:g.time,outing:a.outing}
      away.duration=clamp(gap(rae,away.to)/2.87,.37,3.8)
      away.at=returnPath(away.from,away.to,p)
      rae.speaking=0
    }
  }
  function start(){
    if(active||away||g.activity||p.mode!=='foot'||!p.grounded||!host()||rae.outing)return false
    const count=Number.isSafeInteger(data[station])&&data[station]>0?min(data[station],1e5):0
    const index=count%dances.length
    const score=trace(w,index),from=[point(p),point(rae)]
    const paths=score.cursor.world.map((q,i)=>join(w,from[i],q))
    const length=max(...paths.map(j=>j.length))
    if(!g.begin({id:'duet76',exclusive:true,noLook:true,noJump:true,freeze:true,
      title:score.title,stop,job:{touch}}))return false
    quiet()
    const {lockCamera,lockPlayer,noPosition}=g
    active={score,count,age:0,intro:max(1.32,length/4.37),from,paths,body:[p,rae],
      locks:{lockCamera,lockPlayer,noPosition},camera:camera(g),outro:0,turn:null,
      queued:null,beat:-1,stage:'intro',outgoing:false,outing:rae.outing,
      until:0,hold:false,nextStep:0,lastInput:0}
    g.lockCamera=g.lockPlayer=g.noPosition=true
    g.view.close=false
    rae.outing=true;rae.chatUntil=-1;rae.interestUntil=-1
    for(const q of [p,rae]){
      q.vx=q.vy=q.vz=q.speed=0;q.gesture=''
    }
    lawn??=switchboard(g)
    g.sound('needle76')
    say(count?'Other channel ready!':firstWords)
    g.life?.signed?.(rae,count?'Other channel ready!':firstWords)
    return true
  }
  function complete(a){
    a.stage='finale';a.outro=a.age
    const {score}=a,first=!present()
    if(first)gear.headphones=1
    data[station]=a.count+1;data[tape]=score.record()
    g.life?.remember?.(rae,'foxtrot')
    if(!g.award('music',first?62:34,0,first?'Radio Loon headphones':score.title,station+score.index))g.save()
    g.sound('duet76',undefined,undefined,1,{end:true})
    say(first?'Keep yours. I’ll keep mine.':'Same time next week?',2.837)
    const point={x:centre.x,z:centre.z}
    // The little audience outside Sound Check hears it too.
    for(const n of guests()){
      n.musicUntil=g.time+6.36;n.musicFirst=g.time;n.musicPoint=point
    }
  }
  function input(a){
    if(a.stage!=='play')return
    const {x,z}=g.input
    if(hypot(x,z)<.34){
      a.hold=false
      return
    }
    const [u,v]=a.camera.axis(x,z)
    const dir=abs(u)>abs(v)?(u>0?'R':'L'):(v>0?'D':'U')
    if(a.hold===dir&&a.age<a.nextStep)return
    const link=a.score.pick(u,v)
    if(link&&!(a.hold===dir&&link.edge.used)){
      a.hold=dir;a.queued=link
      a.nextStep=a.age+beatTime*.87
      a.until=a.age+beatTime
    }
  }
  function touch(x,y,kind){
    const a=active
    if(!a||a.stage!=='play'||kind==='end')return
    const link=lawn.touch(a.score,x,y)
    if(!link||kind==='move'&&link.edge.used)return
    a.queued=link;a.until=a.age+beatTime
  }
  function depart(a,link){
    const {score}=a,back=link.edge.used,q=score.cursor
    if(!q.links.includes(link))return
    if(back?!score.undo():!score.take(link))return
    const duration=beatTime*.942
    a.lastInput=a.age
    a.turn={from:q,to:score.cursor,edge:link.edge,t:0,at:a.age,duration,back,
      spin:!back&&(score.cursor.links.length===4||score.done)}
    g.sound('step76',undefined,undefined,1,{back,du:link.du,dv:link.dv})
  }
  function dance(a){
    const {score}=a
    let motion=a.turn
    if(motion&&a.age>motion.at+motion.duration){
      score.cursor.at=g.time
      a.turn=motion=null
      if(score.done)complete(a)
    }
    input(a)
    if(!motion&&a.stage==='play'&&a.queued){
      if(a.age<=a.until)depart(a,a.queued)
      a.queued=null;motion=a.turn
    }
    const u=motion?clamp((a.age-motion.at)/motion.duration):0
    const wave=sin(PI*u),s=smooth(0,1,u),last=a.stage==='finale'
    if(motion)motion.t=s
    for(let i=0;i<2;i++){
      const q=a.body[i],d=i?-1:1
      const b=score.cursor.world[i]
      const start=motion?.from.world[i]||b
      q.x=mix(start.x,b.x,s)+wave*(b.z-start.z)*d*.168
      q.z=mix(start.z,b.z,s)-wave*(b.x-start.x)*d*.168
      q.y=w.height(q.x,q.z)+wave*(motion?.spin?.213:.098)
      const spin=motion?.spin?2*PI*s:wave*(motion?.back?-.548:.41)
      const facing=d*(PI*.5+.267+.182*sin(a.age*3.17)+spin)
      q.yaw=facing;q.goalYaw=q.yaw
      q.gesture=last&&i===1&&a.age-a.outro>.937?'clap':'dance'
      q.gestureEnd=g.time+.24;q.speed=q.walk=0
    }
    if(last){
      const age=a.age-a.outro
      if(age>1.61&&!a.outgoing){a.outgoing=true;a.camera.leave()}
      if(age>2.697){g.finish();return false}
    }
    return true
  }
  function before(dt){
    broadcast()
    if(away){
      const u=(g.time-away.start)/away.duration
      walk(w,rae,away.at(smooth(0,1,u)),dt)
      if(u>=1){
        settle(w,rae)
        rae.outing=away.outing;rae.yaw=away.to.yaw;away=null
      }
    }
    const a=active
    if(!a)return
    a.age+=dt
    const {score}=a
    if(a.stage==='intro'){
      const u=clamp(a.age/a.intro)
      for(let i=0;i<2;i++){
        const path=a.paths[i]
        walk(w,a.body[i],path.at(smooth(0,1,u)),dt)
      }
      if(u>=1){
        a.stage='play';a.lastInput=a.age
        say(a.count?'Your lead.':'I’ll mirror you. Light each cord once.',3.61)
      }
    }else if(!dance(a))return
    const ending=a.stage==='finale',final=a.age-a.outro
    const lens=ending?smooth(2.69,1.63,final):smooth(.05,a.intro,a.age)
    a.camera.fly(dt,lens)
    const board=ending?smooth(1.896,.926,final):smooth(.24,a.intro-.124,a.age)
    const beat=(a.age-.36)/beatTime
    lawn.draw(score,board,a.turn,beat)
    const k=floor(beat+.148)
    if(!ending&&k>=0&&k!==a.beat){
      a.beat=k
      const weight=score.history.length/score.edges.length
      g.sound('duet76',undefined,undefined,1,{n:k,weight,delay:max(0,(k-beat)*beatTime)})
    }
  }
  function update(dt){
    if(!g.scene||!g.camera?.position)return
    if(!deck&&(gear.headphones||gap(g.camera.position,position)<64)){
      deck=reception(g);host()
    }
    if(!deck)return
    const a=active
    shine=a?smooth(.049,.68,a.age)*(a.outgoing?smooth(2.62,1.72,a.age-a.outro):1):max(0,shine-2.6*dt)
    deck.update(shine,dt,!!take)
    if(a||away||p.mode!=='foot'||g.menu||g.activity||p.speed>2.8||invited===g.day||
      gap(p,position)>4.17||!host()||!rae.visible||rae.chatUntil>g.time)return
    invited=g.day
    g.life?.say?.(rae,present()?'Ring for a replay?':'Spare headphones!',2.27)
  }
  function offer(){
    if(active){
      const a=active
      if(a.stage==='play'&&!a.turn&&a.score.history.length&&!a.score.unused().length){
        g.offer({id:'dance-undo',label:'Step back',icon:'foot',priority:86,run:()=>{
          const last=a.score.history.at(-1)
          if(a.turn||!last)return
          depart(a,a.score.cursor.links.find(q=>q.edge===last.link.edge))
        }})
      }
      return
    }
    if(!deck||g.activity||away||p.mode!=='foot'||!p.grounded||p.speed>3.58||
      gap(p,position)>3.01||!host()||rae.outing)return
    g.offer({id:'aircheck-76',label:present()?'Dance with Rae':'Share headphones',icon:'note',
      ...position,r:3.03,priority:13,run:start})
  }
  return {before,update,offer,ring,toggleHeadphones,get performance(){return active},get onAir(){return !!take}}
}
