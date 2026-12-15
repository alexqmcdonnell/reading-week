// Walk beside a friend, in the world. Long journeys use the same trails as
// the player map. At arm's length a breadcrumb history, shoulder room and a
// short floor search let two people take a shortcut or share a narrow door.
import {trailNet} from '../directions.js'
export const {hypot,sin,cos,abs,atan2,PI,exp,min,max}=Math
export const clip=(v,a=0,b=1)=>v>a?v>b?b:v:a
export const wrap=a=>atan2(sin(a),cos(a))
export const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const face=(a,b)=>atan2(b.x-a.x,a.z-b.z)
export function relative(p,yaw,front,side){
  return {x:p.x+sin(yaw)*front+cos(yaw)*side,z:p.z-cos(yaw)*front+sin(yaw)*side}
}
const lean=(a,b,k,dt)=>a+(b-a)*(1-exp(-k*dt))
const directions=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,-1],[-1,1],[1,-1]]
export function companionMotion(g){
  const {world:w,player:p}=g
  let network
  const states=new WeakMap()
  function state(n){
    if(!states.has(n))states.set(n,{trail:[],length:0,at:0,wait:0,blocked:0,side:n.seed%2?1:-1})
    return states.get(n)
  }
  function reset(n){states.delete(n)}
  function terrain(x,z,r=.31){
    const y=w.height(x,z)
    return y>-.095&&w.clear(x,z,r,y)?{x,y,z}:null
  }
  function line(a,b,r=.268){
    const h=a.y??w.height(a.x,a.z),u=b.y??w.height(b.x,b.z)
    const d=gap(a,b)
    if(u<-.1||abs(h-u)>.78+d*.84)return false
    if(w.boom(a.x,h+.72,a.z,b.x,u+.72,b.z,r)<hypot(d,h-u)-.06)return false
    for(let j=1;j<d-.22;j+=1.18){
      const x=a.x+(b.x-a.x)*j/d,z=a.z+(b.z-a.z)*j/d
      if(w.height(x,z)<-.14)return false
    }
    return true
  }
  function route(a,b){
    network??=g.signs?.routes?.()||trailNet(w)
    return network.run(a,b).slice(1).map(([x,z])=>({x,z,y:w.height(x,z)}))
  }
  // A bounded patch of the floor, searched only after a real obstruction.
  // Furniture is present here, unlike on the map. Running a line out of the
  // patch to the target lets us get around a chair without taking a detour.
  function detour(a,b){
    const step=.53,budget=188,open=[],scanned=new Map()
    const backoff=1/step
    let best=null
    function tryNode(parent,i,j){
      const key=i*8192+j
      if(scanned.has(key))return
      const x=a.x+step*i,z=a.z+step*j
      const pt=terrain(x,z,.27)
      if(!pt){scanned.set(key,-1);return}
      if(parent&&(abs(parent.y-pt.y)>.56||!line(parent,pt,.243)))return
      const paid=parent?parent.paid+hypot(i-parent.i,j-parent.j):0
      const left=gap(pt,b)*backoff
      const node={i,j,x,z,y:pt.y,paid,left,cost:paid+1.22*left,parent}
      open.push(node);scanned.set(key,paid)
    }
    tryNode(null,0,0)
    for(let pass=0;pass<budget&&open.length;pass++){
      let k=0
      for(let i=1;i<open.length;i++)if(open[i].cost<open[k].cost)k=i
      const here=open[k];open[k]=open[open.length-1];open.pop()
      if(!best||here.left<best.left)best=here
      if(here.left<1.12||here.paid>0&&line(here,b)){best=here;break}
      for(const [i,j] of directions)tryNode(here,here.i+i,here.j+j)
    }
    if(!best?.parent)return []
    const chain=[]
    while(best?.parent){chain.push(best);best=best.parent}
    return chain.reverse()
  }
  function clearOfPeople(pt,n,range=.78){
    for(const other of g.life.nearby||[]){
      if(other===n||abs(other.x-pt.x)>1.43||abs(other.z-pt.z)>1.43)continue
      if(gap(pt,other)<range+(other.mode==='bike'?.31:0)&&abs(pt.y-other.y)<1.7)return false
    }
    return true
  }
  function space(center,n,yaw,offsets,r=.35,indoors){
    for(const [forward,side] of offsets){
      const raw=relative(center,yaw,forward,side)
      const q=terrain(raw.x,raw.z,r)
      if(!q||!clearOfPeople(q,n)||gap(q,p)<.83||abs(q.y-(center.y??q.y))>.96)continue
      if(indoors!==undefined&&w.indoor(q.x,q.z)!==indoors)continue
      if(line(center,q,.176))return q
    }
  }
  function look(n,yaw,dt,rate=5.4){
    const turn=clip(wrap(yaw-n.yaw),-dt*rate,dt*rate)
    n.yaw=wrap(n.yaw+turn)
    return turn
  }
  function pedal(n,dt,dist,dy,omega,moving){
    const ride=n.mode==='bike'
    const freq=ride?6:9
    n.pitch=lean(n.pitch||0,ride?atan2(dy,max(.08,dist)):0,freq,dt)
    n.steer=lean(n.steer||0,ride&&moving?clip(.19*omega,-.43,.43):0,freq,dt)
    n.lean=lean(n.lean||0,clip(omega*(ride?.118:.041),-.32,.32),freq,dt)
    if(ride){
      n.pedal=(n.pedal+dist*.918)%(PI*2)
      n.wheel=(n.wheel+dist/.344)%(PI*2)
      n.run=0
    }else{
      n.stride=(n.stride+dist*(n.speed>3?3.38:4.21))%(PI*2)
      n.run=lean(n.run||0,clip((n.speed-1.79)*.28),9,dt)
    }
    n.ring=max(0,n.ring-dt*2.8)
  }
  function pause(n,dt,target=p){
    n.speed=lean(n.speed,0,14,dt)
    if(n.speed<.03)n.speed=0
    n.vx=n.vz=0
    if(target&&gap(n,target)>.1){
      const yaw=face(n,target)
      if(n.mode==='foot')look(n,yaw,dt,3.38)
      n.lookYaw=lean(n.lookYaw,clip(wrap(yaw-n.yaw),-.77,.77),8,dt)
    }
    pedal(n,dt,0,0,0,false)
  }
  // Follow the charted path between distant districts. Outside the view and
  // beyond earshot we advance the rider on that same path in larger steps.
  function march(n,goal,dt,config={}){
    if(!goal||dt<=0)return false
    const s=state(n),d=gap(n,goal),time=g.time
    const personal=gap(n,p)
    const r=config.radius??.27
    const near=config.reach??.24
    if(d<near){
      pause(n,dt,config.look??goal)
      s.path=s.detour=null;s.blocked=0
      return true
    }
    let point=goal
    if(d>18||d>8&&!line(n,goal,.2)){
      const drift=s.goal?gap(s.goal,goal):Infinity
      if(!s.path||time>s.nextRoute&&drift>9||drift>64){
        s.path=route(n,goal);s.goal={x:goal.x,z:goal.z}
        s.nextRoute=time+1.72;s.detour=null
      }
      while(s.path.length&&gap(n,s.path[0])<.58)s.path.shift()
      if(s.path.length>1&&gap(n,s.path[1])<9&&line(n,s.path[1],r))s.path.shift()
      if(s.path.length)point=s.path[0]
    }else s.path=null
    const fast=config.express&&!n.visible&&personal>43&&gap(n,g.camera.position)>43
    const bike=config.bike&&!n.lent&&!w.indoor(n.x,n.z)
    const pace=config.pace??(bike?8.6:4.9)
    n.mode=bike?'bike':'foot'
    if(fast){
      const q=gap(n,point)
      const h=min(q,max(14,min(128,(personal-38)*.77))*dt)/max(.0001,q)
      const x=n.x+(point.x-n.x)*h,z=n.z+(point.z-n.z)*h
      n.yaw=face(n,point);n.x=x;n.z=z;n.y=w.height(x,z)
      n.speed=pace;n.pitch=n.lean=n.steer=0
      s.detour=null;s.blocked=0
      return false
    }
    if(config.express&&!s.checked&&!w.clear(n.x,n.z,r,n.y)){
      // On the border of the far simulation, emerge on a walkable shoulder.
      for(let k=1;k<30;k++){
        const tx=n.x+.13*k*cos(k*2.4),tz=n.z+.13*k*sin(k*2.4),at=terrain(tx,tz,r)
        if(at&&!w.indoor(tx,tz)){Object.assign(n,at);break}
      }
    }
    s.checked=true
    if(s.detour){
      while(s.detour.length&&gap(n,s.detour[0])<.29)s.detour.shift()
      if(!s.detour.length||gap(s.previous,point)>3.8||line(n,point,r))s.detour=null
    }
    if(!s.detour&&time>=s.wait&&(s.blocked>.15||!line(n,point,r*.95))){
      s.detour=detour(n,point)
      s.previous={x:point.x,z:point.z}
      s.wait=time+.35+s.detour.length*.031
    }
    if(s.detour?.length){
      for(let i=min(6,s.detour.length-1);i>0;i--){
        if(!line(n,s.detour[i],r))continue
        s.detour.splice(0,i);break
      }
      point=s.detour[0]
    }
    const goalYaw=face(n,point)
    const yaw=look(n,goalYaw,dt,bike?4.16:7.31)
    const targetSpeed=min(pace,max(.41,(d-near*.6)*(bike?3.18:4.61)))
    const turnControl=clip(1-.27*abs(wrap(goalYaw-n.yaw)),.37,1)
    n.speed=lean(n.speed,targetSpeed*turnControl,bike?6.16:9.6,dt)
    const h=min(n.speed*dt,gap(n,point)),directX=sin(goalYaw),directZ=-cos(goalYaw)
    let u=directX*h,v=directZ*h
    if(d>1.14&&!s.detour?.length&&personal<40){
      let bend=0
      for(const other of [p,...(g.life.nearby||[])]){
        if(other===n||config.formation&&other===p||abs(n.x-other.x)>2.48||abs(n.z-other.z)>2.48||abs(n.y-other.y)>1.53)continue
        const dx=other.x-n.x,dz=other.z-n.z,front=dx*directX+dz*directZ
        if(front<-.18||front>1.76)continue
        const side=dz*directX-dx*directZ
        const room=bike||other.mode==='bike'?1.21:.88
        if(abs(side)>=room)continue
        bend+=(side>.01?-1:1)*(room-abs(side))*clip(1-front*.44,.18,1)
      }
      if(bend){
        const dx=u-directZ*h*clip(bend,-.88,.88),dz=v+directX*h*clip(bend,-.88,.88)
        if(terrain(n.x+dx*2,n.z+dz*2,r)){u=dx;v=dz}
      }
    }
    const {x,y,z}=n
    w.move(n,u,v,r)
    n.y=w.height(n.x,n.z)
    if(n.y<-.18||abs(n.y-y)>.85){n.x=x;n.z=z;n.y=y}
    const moved=hypot(n.x-x,n.z-z)
    n.vx=(n.x-x)/dt;n.vz=(n.z-z)/dt
    pedal(n,dt,moved,n.y-y,yaw/dt,true)
    n.lookYaw=lean(n.lookYaw,clip(wrap(goalYaw-n.yaw),-.49,.49),7.8,dt)
    if(moved<h*.19&&h>.008)s.blocked+=dt
    else s.blocked=max(0,s.blocked-dt*1.6)
    if(s.blocked>.82){
      if(s.path?.length>1)s.path.shift()
      s.detour=null;s.blocked=.06;s.wait=time-.01
    }
    return false
  }
  function note(s){
    const trail=s.trail,tail=trail[trail.length-1]
    const moved=tail?gap(p,tail):0
    if(tail&&moved<.38)return
    if(moved>7.5){trail.length=0;s.at=s.length}
    const y=w.height(p.x,p.z)
    if(y<-.09||!w.clear(p.x,p.z,.24,y))return
    s.length+=moved
    trail.push({x:p.x,z:p.z,y,s:s.length})
    if(trail.length>227)trail.shift()
  }
  function follow(n,dt,opts={}){
    const s=state(n),d=gap(n,p),ride=p.mode==='bike'&&!n.lent
    const room=(w.insidePlayer?w.insidePlayer(p):w.indoor(p.x,p.z))
    const moving=p.speed>.69&&(p.mode==='foot'||ride)
    const transit=p.gliding||p.airborneRoof||p.mode==='swim'||p.mode==='canoe'||p.y-w.height(p.x,p.z)>2.36
    if(!transit)note(s)
    const t=g.time
    let next=null
    const trail=s.trail
    if(opts.goal)next=opts.goal
    else if(!transit&&d<10.5&&line(n,p,.218)&&(!room||w.indoor(n.x,n.z)===room)){
      if(moving){
        const head=Math.hypot(p.vx||0,p.vz||0)>.45?atan2(p.vx,-p.vz):p.yaw
        const together=ride&&g.life?.alongside?.(n)
        const wide=together?.wide??(ride?1.599:1.13)
        const off=opts.side??s.side
        const back=together?.lead??(ride?-.51:-.873)
        const candidate=relative(p,head,back,off*wide)
        const pt=terrain(candidate.x,candidate.z,.36)
        if(pt&&line(n,pt,.29)&&line(p,pt,.27)&&w.indoor(pt.x,pt.z)===room&&clearOfPeople(pt,n,.55))next=pt
        s.anchor=null
      }else{
        if(!s.anchor||gap(s.anchor,p)>2.83||gap(s.anchor,p)<.94||s.room!==room||
           t>s.lock&&abs(wrap(g.view.yaw-s.heading))>2.48){
          const k=s.side,u=opts.yaw??g.view.yaw
          const spots=[[1.05,k*1.47],[1.05,-k*1.47],[1.69,k*1.03],[.23,k*1.56],[.36,-k*1.59],[-.75,-k*1.38],[-.44,k*1.52]]
          s.anchor=space(p,n,u,spots,.34,room)
          if(!s.anchor&&d>1.02&&d<2.64)s.anchor={x:n.x,z:n.z,y:n.y}
          s.lock=t+3.5;s.heading=g.view.yaw;s.room=room
        }
        next=s.anchor
      }
    }
    if(!next&&trail.length){
      // The follower can shorten a corner only if their body fits.
      const r=ride?1.87:1.23
      const allowed=s.length-r
      for(let i=trail.length-1,count=0;i>=0&&count<14;i--){
        const pt=trail[i]
        if(pt.s<s.at-.78)break
        if(pt.s>allowed||gap(n,pt)>11)continue
        count++
        if(!line(n,pt,.268))continue
        s.at=pt.s;next=pt;break
      }
    }
    if(!next){
      if(transit){pause(n,dt,p);return}
      next=p
    }
    const closing=next===p
    const pace=opts.pace??(ride?clip(p.speed+d*.91,4.1,17.4):clip(p.speed+d*.82,2.22,8.79))
    const rest=march(n,next,dt,{bike:ride||d>32,pace,direct:opts.direct,express:true,
      reach:opts.reach??(closing?1.15:moving?.11:.27),look:opts.look||p})
    if(rest){
      n.mode=ride?'bike':'foot'
      n.lookPitch=lean(n.lookPitch||0,clip(atan2(p.y-n.y,max(.5,d)),-.48,.62),7,dt)
    }else n.lookPitch=lean(n.lookPitch||0,0,8,dt)
    return rest
  }
  return {state,reset,route,march,pause,follow,terrain,line,space,clearOfPeople,look}
}
