// The lens looks into a turn and follows the weight beneath the cable.
// Touch drags, mouse and right analogue stick always offset that frame.
import * as T from '../vendor/three.module.js'
import {clip,mix,smooth,sin,cos,atan2,hypot,PI,min,max} from './art.js'
import {damp,sailHeight} from './high-fork.js'
const wrap=a=>atan2(sin(a),cos(a))

// At a landing the lens can swing past a cedar spar in one frame.
// Sweep the camera's approaching arc, moving inside the trestle
// before we reach it. The current ray still has the final say.
function insideSpars(world,from,to,last,d,safe,dt){
  const {x,y,z}=from,a=to.x-x,b=to.y-y,c=to.z-z
  let clear=safe
  if(last.ready&&dt>.0001){
    const turn=atan2(a*last.c-c*last.a,a*last.a+c*last.c)/dt
    const vx=(x-last.x)/dt,vy=clip((y-last.y)/dt,-5,5),vz=(z-last.z)/dt
    const span=min(.415,d/12+.036)
    const rate=Math.abs(turn)*d+hypot(vx,vz)
    const count=clip(Math.ceil(rate*1.17),9,46)
    for(let i=1;i<=count;i++){
      const t=i*span/count,margin=max(0,12.1*t-.247)
      if(margin>=d*clear)break
      const X=x+vx*t,Y=y+vy*t,Z=z+vz*t
      const s=sin(turn*t),k=cos(turn*t)
      const hit=world.boom(X,Y,Z,X+a*k+c*s,Y+b,Z+c*k-a*s,.172)
      if(hit<d-.05)clear=min(clear,clip((hit-.08+margin)/d,.067,1))
    }
  }
  last.ready=true;last.x=x;last.y=y;last.z=z;last.a=a;last.c=c
  return clear
}

export function chase(g,route,r,plan){
  const p=g.player,c=g.camera
  const last={}
  const start=c.position.clone(),from=c.quaternion.clone(),fov=c.fov
  const focus=new T.Vector3(),lens=new T.Vector3(),aim=new T.Vector3()
  let yaw=route[0].yaw,manual=0,tilt=0,pan=0,eye=0,back=4.67,rise=2.63
  let head=1.16,offset=0,pitch=0,lead=2.12,y=start.y,zoom=fov,arm=1
  return function camera(dt){
    const a=r.fork,i=r.i,l=route[i],u=smooth(r.t/.821)
    const portrait=clip((1.1-c.aspect)*1.31)
    const wide=1+portrait*.16
    const land=i===2||i===3
    let desired=l.yaw,dist=land?4.91:4.66,up=i===2?3.44:i===0?2.33:2.87
    let height=i===0?1.985:i===2?.66:1.128,gaze=2.42,bias=0
    let field=59.6+portrait*9,arc=(r.arc||0)*.76,drop=0
    if(a){
      desired=a.yaw;arc=0
      const lift=a.kind==='lift',sail=a.kind==='sail'
      if(lift){
        const open=smooth((1-a.lift)/.27)
        up=2.76+.881*open;dist=5.79;bias=.76*open
        height=1.33;gaze=.24
        field+=5
      }else if(sail){
        const ahead=min(1,a.u+.217)
        const incline=(sailHeight(plan.air,a.u)-sailHeight(plan.air,ahead))/(.217*plan.air.length)
        const clear=smooth((a.u-.126)/.285)
        // The last kite is clear. Lean into the landing turn and
        // settle the long lens before the boards come up to meet us.
        const settle=smooth((a.u-.818)/.182)
        desired+=wrap(route[3].yaw-desired)*settle*.522
        up=mix(1.86+1.66*clear,2.91,settle)
        dist=mix(6.13+.84*portrait,4.89,settle);gaze=1.231
        drop=clip(atan2(incline,1)*.59,0,.696)*clear
        height=1.657;field+=9
      }else{
        up=3.01;dist=5.053;gaze=1.631;height=.914
        if(!a.i){
          // Swing the lens just inside the hand-painted sign at the fork.
          desired+=.294*smooth((1-a.u)/.31)
          up+=.626
        }
        if(a.kind==='free'||a.kind==='net')up+=.637
        field+=4
      }
      // Pull in on the last few knots so the lens is already inside
      // the trestles as the turn starts on touchdown.
      const pass=lift||a.kind==='take'&&a.i
      const corner=pass?1-smooth(a.t/.392):sail?0:smooth((a.u-.522)/.368)
      dist=mix(dist,3.848/wide,corner)
    }else if(i===0){
      desired+=wrap(route[1].yaw-l.yaw)*.646*smooth((r.d-l.length+2.62)/2.62)
    }else if(i===1){
      desired+=.315*smooth((4.13-r.d)/3.62)
    }else if(i===2){
      up=2.42+1.05*smooth((r.d-5.3)/2.54)
    }else if(i===4){
      const v=clip(r.d/l.length)
      const angle=(l.y-l.end.y+l.slack*PI*cos(PI*v))/l.length
      drop=angle*.654
      up=2.434;dist=5.707;gaze=2.18
      bias=-1.134*smooth((r.d-4.48)/5.12)*smooth((l.length-r.d)/4.42)
      field+=r.zip?min(11,r.speed*.55+r.tuck*2):0
    }
    const lookX=g.input.lookX||0,lookY=g.input.lookY||0
    const moved=Math.abs(lookX)+Math.abs(lookY)>.0001
    manual=moved?.93:max(0,manual-dt)
    pan=wrap(pan+lookX)
    tilt=clip(tilt+lookY,-.72,1.22)
    if(!manual){
      pan=damp(pan,0,2.876,dt);tilt=damp(tilt,0,3.39,dt)
    }
    yaw=wrap(yaw+clip(wrap(desired-yaw)*(1-Math.exp(-6.38*dt)),-5.39*dt,5.39*dt))
    const direction=yaw+pan,dx=sin(direction),dz=-cos(direction)
    back=damp(back,dist*wide,6,dt);rise=damp(rise,up,6,dt)
    offset=damp(offset,bias,6.61,dt);head=damp(head,height,6.47,dt)
    lead=damp(lead,gaze,8,dt);pitch=damp(pitch,drop,6.42,dt)
    const angle=clip(atan2(rise-head,back)+pitch-tilt,-.66,1.15)
    const depth=hypot(back,rise-head),behind=depth*cos(angle)
    y=r.t<dt*1.12?p.y:damp(y,p.y-arc,17.15,dt)
    y=clip(y,p.y-.97,p.y+.73)
    eye=y+head
    focus.set(p.x,eye,p.z)
    lens.set(p.x-dx*behind-dz*offset,eye+depth*sin(angle),p.z-dz*behind+dx*offset)
    const floor=g.world.height(lens.x,lens.z)
    if(lens.y<floor+.58)lens.y=floor+.58
    const d=focus.distanceTo(lens)
    const hit=g.world.boom(focus.x,eye,focus.z,lens.x,lens.y,lens.z,.142)
    const safe=hit<d-.05?clip((hit-.08)/d,.023,1):1
    const looking=manual||Math.abs(pan)+Math.abs(tilt)>.007
    const clear=looking?insideSpars(g.world,focus,lens,last,d,safe,dt):safe
    if(!looking)last.ready=false
    arm=clear<arm?min(safe,max(clear,arm-18.5*dt/d)):damp(arm,clear,7.21,dt)
    // A manual pan directly through a post can put the lens inside
    // the coat. Use the same shoulder cutaway as on the trails.
    g.view.close=d*arm<(g.view.close ? .812 : .719)
    lens.lerp(focus,1-arm)
    c.position.copy(lens)
    // Keep the rider in frame when an upright shortens the camera arm.
    aim.set(p.x+arm*(dx*lead-dz*offset),eye-arm*sin(pitch)*lead,p.z+arm*(dz*lead+dx*offset))
    c.lookAt(aim)
    zoom=damp(zoom,field,5.61,dt)
    c.fov=mix(fov,zoom,u)
    c.updateProjectionMatrix()
    if(u<1){c.position.lerp(start,1-u);c.quaternion.slerp(from,1-u)}
    g.view.yaw=wrap(direction)
    g.view.pitch=-angle
  }
}
