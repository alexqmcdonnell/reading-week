// Guest appearances. Invite real passers-by, preserving the stretch of path
// and exact direction each will take when the photo or the music is over.
import {gap,face,sin,cos,hypot,min,max,clip,abs,exp,wrap} from './motion.js'
export function assembly(ctx){
  const {g,w,p,motion}=ctx
  const cast=new Map()
  function people(token){
    return Array.from(cast.values()).filter(o=>o.token===token)
  }
  const free=n=>!!(n.edge||n.jive||n.show?.people?.includes(n))
  function ask(token,n,target,gaze,gesture='cheer',speed=3.81){
    if(!n||!target||n.outing||n.onBoard||n.friendID||n.mode!=='foot'||!free(n)||n.lent||n.chatUntil>g.time)return
    const home={x:n.x,y:n.y,z:n.z,yaw:n.yaw,pose:n.pose,room:n.room}
    const item={n,token,home,target,gaze,gesture,here:false,speed,start:g.time,leave:0}
    n.outing=item;n.gesture='wave';n.action=null;n.chatUntil=-1;n.pose='';n.stopFor=0
    motion.reset(n)
    cast.set(n,item)
    return item
  }
  function nearest(center,radius=9,limit=10,room=null){
    const result=[]
    for(const n of g.life.nearby||[]){
      if(!free(n)||n.mode!=='foot'||n.lent||n.outing||n.chatUntil>g.time||
         gap(n,center)>radius||abs(n.y-center.y)>2||w.indoor(n.x,n.z)!==room)continue
      if(!motion.line(n,center,.084))continue
      result.push(n)
    }
    return result.sort((a,b)=>gap(a,center)-gap(b,center)).slice(0,limit)
  }
  function send(item){
    item.token=null;item.leave=g.time
    item.n.gesture='wave';item.here=false
    motion.reset(item.n)
  }
  function clear(token){
    for(const o of cast.values())if(o.token===token)send(o)
  }
  function restore(item){
    const {n,home}=item
    Object.assign(n,home,{speed:0,outing:null,run:0,vx:0,vz:0,lean:0,lookYaw:0,lookPitch:0,
      gesture:home.pose,gestureUntil:-1,interestUntil:-1,engageUntil:-1,jumpAside:-1,
      steer:0,pitch:0,stopFor:.18,active:true,lag:0,action:null})
    cast.delete(n);motion.reset(n)
  }
  function before(dt){
    for(const o of cast.values()){
      const {n,home,token,target,gaze}=o
      if(!token){
        n.gesture=g.time-o.leave<.94?'wave':''
        if(gap(n,home)<.32||motion.march(n,home,dt,{pace:3.71,reach:.264,express:true})){
          restore(o)
        }else if(g.time>o.leave+22&&!n.visible&&gap(p,home)>42)restore(o)
        continue
      }
      n.room=w.indoor(n.x,n.z)
      if(o.here&&gap(n,target)>.44)o.here=false
      if(!o.here){
        n.gesture=g.time-o.start<.68?'wave':''
        o.here=motion.march(n,target,dt,{pace:o.speed,reach:.171,look:gaze,express:true})
        if(!o.here&&g.time-o.start>26)send(o)
      }
      if(o.here){
        motion.pause(n,dt,gaze)
        const choose=typeof o.gesture==='function'?o.gesture(o):o.gesture
        const phi=(g.time-o.start)*.45+n.phase
        n.gesture=choose||'listen'
        n.lookPitch=(n.lookPitch||0)+((o.pitch||0)-(n.lookPitch||0))*(1-exp(-dt*6))
        n.lookYaw=clip(wrap(face(n,gaze)-n.yaw)+sin(phi)*.12,-.619,.619)
      }
    }
  }
  return {ask,clear,people,nearest,before,send}
}
