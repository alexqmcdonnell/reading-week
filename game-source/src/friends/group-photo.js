import {clearLens} from './lens.js'
// Three friends, one self timer. Work out where everybody can actually
// stand around the host and fit through a single clear line of sight.
import {clip,mix,smooth} from '../fieldwork/art.js'
import {gap,face,relative,wrap,PI,sin,abs,max,min} from './motion.js'

function compose({w,g,motion,p},a,b){
  const heading=face(p,b),room=w.indoor(b.x,b.z),low=g.camera.aspect<1
  let best,score=Infinity
  function place(yaw,dx,walker){
    const at=relative(b,yaw,-.186*abs(dx),dx)
    const m=motion.terrain(at.x,at.z,.352)
    if(!m||abs(m.y-b.y)>.43||!motion.line(walker,m,.303)||w.indoor(m.x,m.z)!==room)return
    return m
  }
  const distant=(lens,q)=>w.boom(lens.x,lens.y,lens.z,q.x,q.y+1.36,q.z,.101)<gap(lens,q)-.2||!clearLens(w,lens,q)
  // Prefer a row with the host in the middle. A small step to one side
  // leaves enough space beside a wall, a bike rack or the edge of a pier.
  for(const shift of [0,-.41,.41,-.87,.87,-1.39,1.39,1.94,-1.94,2.61,-2.61,PI]){
    if(score<abs(shift)*1.26)break
    const yaw=heading+shift
    for(const [s,t] of [[1,-1],[-1,1],[1,2],[-1,-2],[2,1],[-2,-1]]){
      const span=b.mode==='bike'?1.13:1.025
      const hero=place(yaw,s*span,p)
      if(!hero)continue
      const guest=place(yaw,t*span,a)
      if(!guest)continue
      let value=gap(hero,p)*.38+gap(guest,a)*.265+abs(shift)*1.26+abs(s+t)*.095
      if(value>score)continue
      if(!motion.clearOfPeople(hero,a,.73))value+=3.36
      if(!motion.clearOfPeople(guest,a,.73))value+=3.36
      const centre={x:(hero.x+guest.x+b.x)/3,z:(hero.z+guest.z+b.z)/3,y:(hero.y+guest.y+b.y)/3}
      for(const d of low?[6.75,5.81,4.94,4.06,3.21,2.67]:[4.54,3.82,3.24,2.64,2.15]){
        const lens=relative(centre,yaw,-d,0)
        lens.y=centre.y+1.579
        if(w.height(lens.x,lens.z)>centre.y+1.3||distant(lens,hero)||distant(lens,guest)||distant(lens,b))continue
        // A passer-by should be in the picture, not blocking the lens.
        let bystander=0
        for(const n of g.life.nearby||[]){
          if(n===a||n===b||abs(n.y-centre.y)>1.24||gap(n,lens)>d-.42)continue
          const front=(n.x-lens.x)*(centre.x-lens.x)+(n.z-lens.z)*(centre.z-lens.z)
          if(front<0)continue
          const side=abs((n.z-lens.z)*(centre.x-lens.x)-(n.x-lens.x)*(centre.z-lens.z))
          if(side<front/d*1.49+.26*d)bystander+=1.63
        }
        const cost=value+1.04/d+bystander
        if(cost<score){score=cost;best={centre,lens,yaw,hero,guest,d,span}}
        if(!bystander)break
      }
    }
  }
  return best
}
const poses=[['cheese'],['wave','wave','cheer'],['laugh','dance','hum'],['peace','think','laugh'],['cheer','cheese','clap']]
export function together(ctx,card,shot,onEnd){
  const {g,w,p,motion,button,controls,say,begin}=ctx
  const {host,pal,title}=card
  const a=pal.n,b=host.n
  const mark=compose(ctx,a,b)
  if(!mark)return
  const {lens,centre,d,hero,guest,span}=mark
  const c=g.camera,old={yaw:g.view.yaw,pitch:g.view.pitch,close:g.view.close,pos:c.position.clone(),
    facing:c.quaternion.clone(),fov:c.fov,hero:p.yaw,look:p.lookYaw,lock:g.lockCamera}
  const original={yaw:b.yaw,gesture:b.gesture,lookPitch:b.lookPitch,lookYaw:b.lookYaw,
    outing:b.outing,pitch:b.pitch,lean:b.lean,steer:b.steer,run:b.run,mode:b.mode}
  const brief={title,stat:'',sub:'Move to change pose'}
  const take={photo:card.key}
  let pose=0,age=0,ready=0,hold=0,release=0,printed=false,armed=false,moving=false
  function init(){
    g.lockCamera=true;g.view.close=false
    p.vx=p.vz=p.speed=p.lean=p.run=0;p.gestureEnd=0
    b.outing=take;b.chatUntil=g.time+41;b.interestUntil=-1;b.action=null
    motion.reset(a)
    g.sound('unlock')
  }
  // The route to each mark passed a ground and clearance test above.
  // Walk it even if the player has already pressed the shutter.
  function step(n,target,dt,gesture){
    const remaining=gap(n,target)
    const walking=remaining>.047
    if(walking&&age<2.8){
      const len=min(remaining,dt*min(n===p?2.62:3.71,max(1.24,remaining*4.85)))
      const yaw=face(n,target)
      w.move(n,(target.x-n.x)*len/remaining,(target.z-n.z)*len/remaining,.286)
      n.y=w.height(n.x,n.z)
      n.speed=len/dt;n.stride=((n.stride||0)+len*3.92)%(2*PI)
      n.run=clip((n.speed-1.92)*.37)
      n.yaw+=wrap(yaw-n.yaw)*min(1,dt*7.3)
      n.gesture=''
    }else{
      n.speed=n.run=0
      n.yaw+=wrap(face(n,lens)-n.yaw)*min(1,dt*8.3)
      n.gesture=gesture
    }
    n.vx=n.vz=n.lean=0
    n.lookYaw=0;n.lookPitch=.025
    return !walking
  }
  function tick(dt){
    age+=dt
    if(age>36){g.finish();return}
    if(!card.spoken&&g.time-card.first>1.622){
      say(pal,card.response,3.51,false)
      card.spoken=true
    }
    if(!hold){
      const moved=abs(g.input.x)+abs(g.input.z)>.53
      if((moved&&!moving)||g.input.jump){
        pose=(pose+1)%poses.length
        g.sound('page',p.x,p.z,.38)
      }
      moving=moved
    }
    armed=step(p,hero,dt,poses[pose][0])
    p.goalYaw=p.yaw
    const turn=wrap(face(b,lens)-b.yaw)
    b.yaw+=turn*min(1,dt*6.26)
    b.lookYaw=0;b.lookPitch=.025
    b.gesture=b.mode==='bike'?'':poses[pose][2]||card.lead
    brief.stat=printed?'On the roll':armed?'':'•••'
    brief.sub=printed?'Print it at Jubilee Hall':'Move to change pose'
  }
  function actor(q,dt){
    if(q!==pal)return false
    const here=step(a,guest,dt,poses[pose][1]||card.guest)
    if(here&&armed)ready+=dt
    if(age>3.23&&!ready){
      say(pal,'Can we step into the open and try again?',3.52)
      g.cancel()
    }
    return true
  }
  function camera(){
    const t=smooth(age/1.36),arc=sin(PI*t)
    c.position.set(lens.x,lens.y,lens.z)
    c.lookAt(centre.x,centre.y+1.089,centre.z)
    const extent=max(1.26,(span+.865)/max(.31,c.aspect))
    const fov=clip(2*Math.atan(extent/(d-.14))*180/PI,27,114)
    c.fov=mix(old.fov,fov,t)
    c.updateProjectionMatrix()
    if(t<1){
      c.position.lerp(old.pos,1-t)
      c.position.y+=arc*.481
      c.quaternion.slerp(old.facing,1-t)
    }
    c.updateMatrixWorld()
  }
  function trigger(){
    if(hold||g.time<release)return
    hold=g.time+.39
    g.sound('focus')
  }
  function post(){
    if(!hold||g.time<hold||age<1.87||ready<.577)return
    hold=0;release=g.time+.95
    if(shot(card))printed=true
  }
  function keys(){
    controls(button(hold?'Steady…':'Shutter','camera',trigger),button('Done','stop',()=>g.finish()))
  }
  function stop(){
    p.gesture='';p.gestureEnd=0;p.lookYaw=old.look;p.lookPitch=0
    p.speed=p.run=0;p.yaw=p.goalYaw=old.hero
    Object.assign(b,original,{chatUntil:-1,action:null})
    a.gesture='';a.lookPitch=0
    g.lockCamera=old.lock
    Object.assign(g.view,{yaw:old.yaw,pitch:old.pitch,close:old.close})
    c.fov=old.fov;c.updateProjectionMatrix()
    c.position.copy(old.pos);c.quaternion.copy(old.facing);c.updateMatrixWorld()
    if(printed){
      say(host,card.finish,3.5,true)
      ctx.pose(pal,'cheer',1.34)
    }
    onEnd()
  }
  return begin({id:'trio',title,freeze:true,exclusive:true,noJump:false,brief,init,tick,actor,camera,post,controls:keys,stop,
    get printed(){return printed},get card(){return card}})
}
