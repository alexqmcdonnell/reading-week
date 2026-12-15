// Fly Club • a post-pin invitation. One hand on the wheel while the
// disc is in the air, the field at your feet and a very good outfielder.
import * as T from '../vendor/three.module.js'
import {drawShot} from './draw.js'
import {grade} from '../journal.js'
import {flyClub} from './flyclub.js'
import {hands} from './saucer.js'
import {halt} from './fairway.js'
import {gap,heading,mix,relative,wrap,clamp,smooth} from './flight.js'
const {max,min,hypot,abs,sin,cos,exp,PI}=Math
const home={x:-222.3,z:101.1},stand={x:-258,z:86}
const spring=(k,dt)=>1-exp(-k*dt)
const events=[
 [[.34,1.61],[2.288,2.75],[-1.82,1.57]],
 [[1.24,2.14],[-1.68,1.57],[-2.91,2.77]],
 [[-.91,1.53],[2.33,2.57],[-1.54,1.45]],
 [[-1.16,2.54],[1.83,1.49],[2.53,3.11]],
 [[1.42,1.79],[-1.67,2.95],[1.84,2.23]],
 [[-.83,2.27],[-2.43,1.63],[1.64,2.98]]
]
export function gordie(g){
  const {camera:c,world:w,player:p}=g
  const d={...home,y:w.height(home.x,home.z),id:'gordie',name:'Gordie',speed:0,held:true,yaw:1.74,visible:false,
    stride:0,lift:0,dip:0,wag:0,sleep:0,sitting:0,yawn:0,gaze:0,shake:0,swim:0,happy:.55,tilt:0,look:0}
  const eye=new T.Vector3(),look=new T.Vector3(),snout=new T.Vector3()
  let s=null,art,rounds=0,welcome=0,reset=true,returning=false
  const pins=()=>g.profile.records.gordie||0
  function say(key,gain=1,k=0){g.sound(key,d.x,d.z,gain,k)}
  function position(u,h,v){
    const pt=relative(p,s.yaw,u,v)
    pt.y=w.height(pt.x,pt.z)+h
    return pt
  }
  function head(yaw,dt){
    d.yaw+=wrap(yaw-d.yaw)*spring(11.8,dt)
  }
  function pose(dt){
    d.stride+=dt*min(17.81,d.speed*2.61)
    d.wag+=dt*(d.happy*12+3)
    d.y=w.height(d.x,d.z);d.visible=true
    art.pose(d,g.time,pins()>=3)
    if(d.held)snout.copy(art.rig.mitt.position).addScaledVector(
      eye.set(sin(d.yaw),0,-cos(d.yaw)),.096)
  }
  function mouth(){
    art.disc.position.copy(snout)
    art.disc.quaternion.copy(art.rig.mitt.quaternion)
  }
  function update(dt){
    if(s)return
    if((p.x-home.x)**2+(p.z-home.z)**2>54**2||grade(g.profile?.xp?.sport)<2){
       if(art)art.root.visible=d.visible=art.rig.root.visible=false
       return
    }
    if(!art)art=flyClub(g)
    art.root.visible=true
    const dist=gap(p,home),near=1-smooth((dist-3)/9),t=g.time
    if(reset){d.x=home.x;d.z=home.z;reset=false}
    if(returning){
      const range=gap(d,home)
      if(range>.318){
        const k=min(1,dt*8.31/range)
        head(heading(d,home),dt)
        d.x=mix(d.x,home.x,k);d.z=mix(d.z,home.z,k)
        d.speed=8.31;d.lift=max(0,d.lift-3.15*dt)
        d.gaze=.034;d.held=true;d.dip=d.tilt=0
        pose(dt);mouth();art.mark()
        return
      }
      returning=false
    }
    const yieldTo=relative(home,heading(p,home),-.943*smooth(dist-.77)*near,-.116*near)
    if(dist>1.02){
      d.x=mix(d.x,yieldTo.x,spring(4.86,dt))
      d.z=mix(d.z,yieldTo.z,spring(4.86,dt))
    }
    d.held=true;d.lift=d.dip=0;d.speed=gap(d,yieldTo)*4.86
    d.happy=.33+.61*near
    d.sitting=mix(d.sitting,1-near,spring(4.42,dt))
    d.tilt=.68*sin(3.8*t)*near;d.gaze=.127*near+.035
    d.look=.353*sin(t*1.38)*(1-near)
    if(dist>1.03)head(near>.06?heading(d,p):1.97+.42*sin(.53*t),dt)
    if(!g.activity&&dist<11&&t>welcome){
      welcome=t+29;say('bark',.71);d.tilt=.92
    }
    pose(dt);mouth();art.mark()
  }
  function stop(){
    if(!s)return
    halt(p)
    g.lockCamera=s.lock;c.fov=s.fov;c.near=s.near;c.updateProjectionMatrix()
    g.view.close=false;g.view.yaw=p.yaw;g.view.pitch=-.163
    art.rings.visible=false;art.disc.scale.setScalar(1.134);s=null;returning=gap(d,home)>1.96
  }
  function mode(id){s.mode=id;s.age=0}
  function course(){
    mode('ready')
    const won=pins(),n=won%events.length
    const sign=(rounds++&1)?-1:1
    s.coil=s.aim=s.loft=0;s.pressed=false
    s.draw.cancel();s.draw.enabled=true
    s.motion=s.hits=s.done=0;s.ready=false;s.fast=false;s.floatUntil=0;s.result=''
    s.q={u:.231,h:1.157,v:.531,x:0,y:0}
    s.gates=events[n].map(([u,h],i)=>({v:8.63+7.91*i,u:u*sign,h,base:u*sign,
      r:i===0?1.36:won===0?1.29:1.214,passed:0,hit:false}))
    s.track=won>=2
    s.speed=6.16+min(3,won)*.277
    art.rings.visible=true
    d.sitting=d.look=d.tilt=0
    s.bring=art.disc.position.clone()
    s.dog={u:1.377,v:1.755}
    say('bark',.441)
    hands(p,0,.15)
  }
  function start(){
    if(returning||g.activity||p.mode!=='foot'||!p.grounded||p.gliding||p.airborneRoof||
       !art||!d.visible||gap(p,d)>3.92||grade(g.profile.xp.sport)<2)return false
    const act={id:'gordie',title:'Fly Club',brief:{},exclusive:true,freeze:true,noJump:true,noLook:true,stop}
    if(!g.begin(act))return false
    s={act,draw:drawShot(act),yaw:heading(p,stand),lock:g.lockCamera,fov:c.fov,near:c.near,age:0}
    g.lockCamera=true;g.view.close=false
    c.near=.054;c.fov=c.aspect<1?74:64;c.updateProjectionMatrix()
    p.yaw=s.yaw;halt(p)
    look.set(0,0,-3.51).applyQuaternion(c.quaternion).add(c.position)
    course()
    return true
  }
  function celebrate(){
    s.caught=true
    say('catch',.913)
    if(s.hits===3){
      const r=g.profile.records,n=r.gordie=(r.gordie||0)+1
      if(n===3){
        say('pawReveal')
        g.award('sport',41,0,'Gordie’s rosette · Finch House','sport.gordie')
      }else{
        say('pawCheer')
        g.award('sport',n<3?18:8,0,n===1?'First clean catch':n===2?'Two clean catches':'Flying colours')
      }
      s.result=n===3?'Finch House rosette!':n===1?'Good boy, Gordie!':n===2?'One more for the ribbon':n%2?'Air Gordie':'Double-double'
      g.life?.react?.('win',d.x,d.z)
      g.fx('stars',d.x,d.y+1.37,d.z)
    }else{
      s.result=s.hits===2?'Two paws in':'Every throw’s a fetch'
      if(s.hits===2&&s.motion>.26)g.award('sport',4,0,'Two paws in')
    }
  }
  function track(dt){
    for(const [i,t] of s.gates.entries()){
       const mesh=art.row[i],fade=t.passed?smooth((t.passed+=dt)/.42):0
       mesh.visible=fade<1
       if(!mesh.visible)continue
       if(s.track&&!t.passed)t.u=t.base+.468*sin(g.time*1.41+i*2.89)
       const k=s.mode==='ready'?smooth((s.age-i*.117)/.46):1
       mesh.position.copy(position(t.u,t.h,t.v))
       mesh.scale.setScalar(max(.001,t.r*k*(1+fade*.71)))
       mesh.rotation.set(0,-s.yaw,.053*sin(g.time*1.74+i),'YXZ')
       mesh.material.opacity=k*(1-fade)*(i===s.done||t.hit?1:.69)
       mesh.material.color.setHex(t.hit?0xb8ffbd:t.passed?0x833840:0xffffff)
    }
  }
  function pass(q){
    const i=s.done,t=s.gates[i]
    if(!t||q.v<t.v)return
    t.passed=.0001;s.done++
    t.hit=hypot(t.u-q.u,t.h-q.h)<t.r+.025
    if(t.hit){
      s.hits++
      const a=position(t.u,t.h,t.v)
      g.fx('stars',a.x,a.y,a.z)
      g.sound('pawHoop',a.x,a.z,1,i)
    }else say('frisbee',.54)
  }
  function throwDisc(){
    if(s.mode==='ready')s.pressed=true
  }
  function chase(dt,phase){
    const q=s.q,z=s.dog
    const drift=g.input.actionHeld||g.time<s.floatUntil?.53:1
    if(phase<1)hands(p,phase,1);else if(p.sportPose)halt(p)
    const substeps=Math.ceil(dt*60)
    for(let i=0;i<substeps;i++){
      const time=dt/substeps
      const acc=spring(11.9,time)
      q.x=mix(q.x,5.59*(g.input.x||0),acc)
      q.y=mix(q.y,3.48*(g.input.z||0),acc)
      if(abs(q.x)+abs(q.y)>.63)s.motion+=time
      q.u=clamp(q.u+q.x*time,-4.43,4.43)
      q.h=clamp(q.h+time*(q.y+max(0,1.87-s.age*5.161)),.48,4.14)
      q.v+=s.speed*time*drift
      pass(q)
      z.u=mix(z.u,q.u+.788,spring(5.91,time))
      z.v=mix(z.v,q.v+.412,spring(5.87,time))
      if(q.v>=24.711){
        q.v=24.711
        s.catchUp={...z}
        s.arc=s.gates[2].hit||q.h<2.63
        s.caught=false
        mode('jump')
        break
      }
    }
    d.gaze=.143;d.held=false;d.happy=.813
    head(s.yaw+.132*q.x,dt)
    follow(dt)
    art.disc.position.copy(position(q.u,q.h,q.v))
    art.disc.rotation.set(.132+.051*q.y,-s.yaw,-.082*q.x,'YXZ')
    art.disc.rotateY(33*s.age)
  }
  function follow(dt){
    const a=position(s.dog.u,0,s.dog.v)
    d.speed=mix(d.speed,gap(d,a)/max(.001,dt),spring(12,dt))
    d.x=a.x;d.z=a.z
    pose(dt)
  }
  function leap(dt){
    const q=s.q,z=s.dog,a=s.catchUp
    const u=clamp(s.age/1.51),reach=smooth(u/.64)
    z.u=mix(a.u,q.u,reach)
    z.v=a.v+4.726*(1-Math.pow(1-u,1.528))
    const rise=sin(PI*smooth(u))
    d.lift=s.arc?.984*rise:0
    d.gaze=s.arc?.248*(1-2*u):0;d.dip=s.arc?0:rise
    d.held=true;head(s.yaw,dt)
    follow(dt)
    if(reach<1){
      const src=position(q.u,q.h,q.v+4.617*u)
      const blend=.49*reach+.51*reach*reach
      art.disc.position.lerpVectors(src,snout,blend)
      art.disc.position.y+=.293*sin(PI*reach)
      art.disc.rotation.set(.204,-s.yaw,.109)
      if(reach<.44)art.disc.rotateY(15*s.age)
      else art.disc.quaternion.slerp(art.rig.mitt.quaternion,smooth((reach-.44)/.56))
    }else{
      if(!s.caught)celebrate()
      mouth()
    }
    if(u>=1){
      d.lift=d.dip=0;d.happy=1;mode('bring')
    }
  }
  function retrieve(dt){
    const z=s.dog
    const speed=(s.fast?16.43:9.55)*smooth(s.age/.37)
    z.u=mix(z.u,1.377,spring(1.69,dt));z.v=max(1.755,z.v-dt*speed)
    d.gaze=.043;d.held=true
    head(s.yaw+PI,dt)
    follow(dt);mouth()
    if(z.v<=1.756)course()
  }
  function player(dt){
    const z=s.dog,t=s.age
    if(s.mode==='ready'){
       const a=position(z.u,0,z.v)
       const k=spring(6.96,dt)
       d.speed=gap(d,a)*5.63
       d.x=mix(d.x,a.x,k);d.z=mix(d.z,a.z,k)
       head(s.yaw+PI+.914*smooth((t-.25)*3),dt)
       d.tilt=.65*sin(6.72*t);d.gaze=.214
       const draw=s.draw
       if(!s.ready&&draw.read(dt,s.pressed,g.input.actionHeld))s.ready=true
       s.pressed=false
       if(draw.loading||draw.released){
         s.aim=clamp((g.input.x||0)+draw.x,-1,1)
         s.loft=clamp((g.input.z||0)-draw.y,-1,1)
         s.coil=smooth((t-.138)*5.)*(.13+.187*draw.power)
       }else s.coil=mix(s.coil,0,spring(15,dt))
       d.tilt+=s.aim*.251;d.happy=.743+s.coil
       hands(p,s.coil,.24+s.coil*2.11,s.aim)
       if(s.ready&&t>=.38){
          s.q.x=7.83*s.aim;s.q.y=5.681*s.loft
          s.speed+=1.38*draw.power
          draw.enabled=false;draw.cancel()
          mode('wind')
       }
    }else{
       hands(p,s.coil+t/.512,.98,s.aim)
       d.tilt=0;d.gaze=.093
       head(s.yaw,dt)
    }
    d.held=false
    pose(dt)
    const r=p.holdRight
    const hand=position(r[0],r[1],-r[2])
    if(s.mode==='ready'){
       const k=smooth(t/.386)
       art.disc.position.lerpVectors(s.bring,hand,k)
       art.disc.position.y+=sin(k*PI)*.578
    }else art.disc.position.copy(hand)
    art.disc.rotation.set(.154,-s.yaw,.174+s.aim*.411)
    if(s.mode==='wind'&&s.age+s.coil*.512>=.2867){
       g.sound('frisbee',p.x,p.z)
       mode('fly')
    }
  }
  function camera(dt){
    const q=s.q,z=s.dog
    const portrait=c.aspect<1
    let a=position(1.111,1.978,-3.21),b=position(.07,1.428,5.49),follow=8.17
    let scale=1.134
    if(s.mode==='fly'){
      const k=smooth(s.age/.897),t=s.gates[s.done]
      const shift=t?clamp((t.u-q.u)*.245,-.63,.63):0
      a=position(mix(1.111,q.u,k),mix(1.978,q.h+1.23,k),q.v-mix(3.21,4.873,k))
      b=position(q.u+shift,q.h+.072,q.v+2.74)
      follow=20.59
      scale+=.461*k
    }else if(s.mode==='jump'){
      // Orbit the catch, keeping the dog and disc in the same close shot.
      // A straight chord here would carry the lens into the air path.
      const k=smooth(s.age/1.174)
      const t=k*1.941,r=mix(4.873,portrait?3.644:3.153,k)
      const blend=mix(q.u,z.u,k),high=d.lift+.628
      const h=mix(q.h,high,k),v=mix(q.v,z.v+.419,k)
      a=position(blend+sin(t)*r,mix(h+1.23,.897,k),v-cos(t)*r)
      b=position(blend,h+.073,v+2.749*(1-k))
      follow=18.476
      scale+=.461*(1-k)
    }else if(s.mode==='bring'){
      const u=smooth((z.v-2)/6.11)
      if(u>0){
        const k=smooth(s.age/.98)
        const t=mix(1.941,.193,k),r=portrait?3.644:3.153
        const aim=z.v+cos(d.yaw-s.yaw)*.386-min(.617,.047*d.speed)
        const side=z.u+sin(d.yaw-s.yaw)*.356
        const f=position(side+sin(t)*r,.897+.271*k,aim-cos(t)*r)
        const l=position(side,.661,aim)
        for(const id of ['x','y','z']){a[id]=mix(a[id],f[id],u);b[id]=mix(b[id],l[id],u)}
      }
      follow=13.42
    }
    art.disc.scale.setScalar(scale)
    const k=spring(follow,dt)
    c.position.lerp(a,k)
    look.lerp(b,k)
    c.lookAt(look)
    if(s.mode==='fly')c.rotateZ(-.0143*q.x)
  }
  function before(dt){
    if(!s||s.act!==g.activity)return
    s.age+=dt
    track(dt)
    if(s.mode==='fly')chase(dt,.56+s.age/.512)
    else if(s.mode==='jump')leap(dt)
    else if(s.mode==='bring')retrieve(dt)
    else player(dt)
    art.mark()
    camera(dt)
  }
  function offer(){
    if(!s){
      if(returning||g.activity||!d.visible||!p.grounded||p.mode!=='foot'||p.airborneRoof||p.gliding||gap(p,d)>3.818)return
      g.offer({id:'west-gordie',icon:'disc',label:'Play with Gordie',priority:28,
        x:d.x,y:d.y+.57,z:d.z,r:3.82,run:start})
      return
    }
    const b=s.act.brief
    const slow=s.mode==='fly'&&(g.input.actionHeld||g.time<s.floatUntil)
    const throwNow=s.mode==='ready',back=s.mode==='bring'||s.mode==='jump'
    b.title=s.result||'Fly Club · Gordie'
    b.stat=s.gates.map(a=>a.hit?'●':a.passed?'×':'○').join(' ')
    b.sub=s.caught&&back||throwNow&&pins()?min(3,pins())+' / 3  ·  Clean catches':
      g.touch||g.pad?'Stick · steer through all three':'W A S D   ·   Steer through all three'
    const button=(label,icon,run)=>({label,icon,run})
    const action=throwNow?button(s.draw.loading?'Release':'Throw','disc',throwDisc):back?
      button('Whistle','foot',()=>{s.fast=true;say('whistle',.67)}):
      button(slow?'Floating':'Hold to float','disc',()=>{s.floatUntil=g.time+.562})
    g.offer({...action,id:'gordie-'+s.mode,priority:113,secondary:{...button('Finish','stop',()=>g.finish()),exit:true}})
  }
  return {before,update,offer,start,home,dog:d,get state(){return s}}
}
