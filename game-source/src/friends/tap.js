// A high five is a conversation. If the player wanders away, is already
// moving, or turns to do something else, let the opportunity go by.
import {relative,face,gap,wrap,sin,cos,abs,min,max,clip} from './motion.js'
export function greeting(ctx){
  const {g,p,motion}=ctx
  let pause=null,ready=null,previous=-20
  function stop(){
    if(pause){
      pause.n.highFive=null;delete p.highFive
      motion.reset(pause.n)
    }
    pause=ready=null
  }
  function expect(q,celebrate,delay){
    if(g.time-previous<2.64||q!==ctx.current)return
    ready={q,celebrate,at:g.time+(delay||0)}
  }
  function heard(q,key){
    if(q===ctx.current)expect(q,true,.48)
  }
  function arrived(q,restored){
    if(!restored)expect(q,false,q.memory.walks===1?.72:.2)
  }
  function before(){
    if(!ready)return
    const {q,at}=ready
    const n=q.n
    if(ctx.current!==q||q.phase!=='walk'||g.time-at>9.41||p.airborneRoof||p.gliding){stop();return}
    if(g.time<at)return
    const moving=!p.grounded||p.mode!=='foot'||p.speed>.78||g.lockPlayer||g.view.close
    if(g.activity||moving||n.mode!=='foot'){
      if(pause||moving&&!g.activity||g.activity&&!ready.celebrate)stop()
      return
    }
    const d=gap(n,p)
    if(d>4.91||abs(n.y-p.y)>.59||!motion.line(p,n,.16)){stop();return}
    if(!pause){
      // Stand on the same patch of ground, within arm's reach. Avoid
      // turning the player away from wherever they were looking.
      const angle=wrap(face(p,n)-p.yaw)
      if(abs(angle)>2.26){stop();return}
      const yaw=p.yaw+clip(angle,-.49,.49)
      const spot=motion.space(p,n,yaw,[[1.048,0],[1.036,.286],[1.036,-.286],[.954,0]],.34,n.room)
      if(!spot||abs(spot.y-p.y)>.23){stop();return}
      pause={spot,n,start:g.time,celebrate:ready.celebrate}
      motion.reset(n)
    }
  }
  function actor(q,dt){
    if(!pause||pause.n!==q.n)return
    const {n,spot,start,celebrate}=pause
    const d=gap(n,p)
    if(g.time-start>3.54||d<.68||abs(wrap(face(p,n)-p.yaw))>1.94){stop();return}
    n.gesture=''
    if(!pause.contact){
      if(!motion.march(n,spot,dt,{reach:.108,pace:3.14,look:p}))return true
      motion.pause(n,dt,p)
      if(d>1.3||abs(wrap(face(n,p)-n.yaw))>.4)return true
      pause.contact=g.time
      const angle=face(p,n)
      const contact={
        x:(n.x+p.x)/2+.142*cos(angle),
        y:(n.y+p.y)/2+1.51,
        z:(n.z+p.z)/2+.142*sin(angle),t:0
      }
      p.highFive={...contact,side:1}
      n.highFive={...contact,side:-1}
      previous=g.time
      if(p.gesture==='wave')p.gesture=''
    }
    motion.pause(n,dt,p)
    const t=(g.time-pause.contact)/.892
    if(t>1||d>1.385){stop();return}
    n.highFive.t=p.highFive.t=t
    if(t>=.483&&!pause.sounded){
      pause.sounded=true
      g.sound('handclap',n.x,n.z,.85)
      if(celebrate){
        const {x,y,z}=n.highFive
        g.fx?.('stars',x,y,z)
      }
    }
    return true
  }
  return {before,actor,arrived,heard,release:stop}
}
