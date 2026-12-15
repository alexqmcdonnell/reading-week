// The campus flock is shy. Nesting pairs defend a little patch of
// grass, then go back to their clutch. Three bells still make peace.
import {gooseHop} from '../motion.js'
import {addresses,locate} from './hideaway.js'
import {nursery} from './nursery.js'
import {sin,cos,hypot,abs,min,max,TAU,distance,bearing,angle,damp,clamp,smooth} from '../fauna/parts.js'
function sentinel(f,i){
 const names=['Chair','Marshal','Captain','Custodian','Chancellor','Warden','Porter','Prefect','Principal','Librarian']
 return {mode:'goose',id:'nursery-'+f.id+'-'+i,name:'The '+names[(f.id*3+i)%names.length],
   role:'Canada goose',x:f.u,z:f.v,y:0,flock:f,nest:true,index:i,seed:99+2*f.id+i,
   velocity:0,speed:0,stride:0,phase:3.737*i+f.phase,yaw:0,lift:0,glance:0,
   flap:0,honk:0,sit:i===1?1:0,flare:0,graze:0,swim:false,dean:false,size:i?1.17:1.274,
   visible:false,action:null,distance:1e5,pause:-1,chatUntil:-1,peck:0}
}
function lineOfSight(w,f,p){
 if(!w.boom)return true
 const d=hypot(f.x-p.x,f.z-p.z,f.y+.74-p.y-1.1)
 return w.boom(f.x,f.y+.74,f.z,p.x,p.y+1.1,p.z,.116)>d-.232
}
// A grass corridor, checked before each rush. No tunnelling through a
// building corner or stepping into the lake after a departing paddler.
function reach(w,f,a,d){
 if(d<2.29)return d
 const x=sin(a),z=-cos(a)
 let y=f.y
 for(let t=2.31;t<d+.571;t+=.57){
   const k=min(t,d),u=f.x+x*k,v=f.z+z*k,h=w.height(u,v)
   if(h<.3||abs(y-h)>.461||!w.clear(u,v,.519,h)||w.indoor(u,v))return max(2.281,k-.727)
   y=h
 }
 return d
}
function guardian(g,f,n,dt){
 const p=g.player,w=g.world,t=g.time,T=t+n.phase
 const aiming=f.temper>.212,alert=f.watch
 const strut=f.angry?t-f.start:0
 const cycle=Math.sin(strut*5.87-.422)*.5+.5
 const close=distance(n,p)
 const toward=bearing(n,p)
 const lift=1-Math.exp(-dt*7.81)
 let desired=f.angle
 if(n.index){
   n.sit=damp(n.sit,1-.677*f.temper-.149*alert,6.2,dt)
   desired=alert>0?f.facing:f.angle-.614+.521*sin(T*.611)
 }else{
   const normal=f.angle+.826*sin(.413*T)+.218*cos(T*.927)
   // Telegraph with a sidestep, then close the last metre bill first.
   // After a successful snatch the guardian backs up with the basket.
   const hauling=t-f.took<1.65
   const charging=f.angry&&t-f.hit>.8&&f.range<8.4
   const press=charging?smooth(.10,.34,strut):0
   const lunge=f.angry?clamp(1.441/max(1.021,f.range-.88),.168,1.373)*(1-press):0
   const azimuth=aiming?f.facing+f.flank*lunge*(1-.241*cycle):normal
   const retreat=f.retrace.length&&!f.angry&&!hauling
   const target=f.angry&&t-f.hit>.8?reach(w,f,azimuth,clamp(f.range-(.516+.693*cycle)*(1-.74*press),1.12,8.6)):1.571+.238*sin(T*.971)
   let x=f.x+sin(azimuth)*target,z=f.z-cos(azimuth)*target
   if(hauling){x=f.stash.x;z=f.stash.z}
   if(retreat){
      const q=f.retrace[f.retrace.length-1]
      x=q.x;z=q.z
      if(distance(n,q)<.227)f.retrace.pop()
   }
   const dx=x-n.x,dz=z-n.z,d=hypot(dx,dz)
   let top=f.angry?(strut<.221?1.1:4.59+2.29*cycle):retreat?2.38:.934
   if(hauling)top=3.1
   const stepAngle=Math.atan2(dx,-dz)
   desired=hauling||alert>.43&&!retreat?toward:d>.232?stepAngle:normal
   if(d<.121||!hauling&&!aiming&&alert>.62&&!retreat)top=0
   const scale=hauling?1:f.angry?.2+.8*max(0,cos(stepAngle-n.yaw)):max(0,cos(desired-n.yaw))
   const speed=damp(n.speed,min(top*scale,d*7.51),11,dt)
   const ds=min(d,dt*speed)
   if(ds>.001){
     let u=n.x+ds*dx/d,v=n.z+ds*dz/d
     // A visitor may approach from behind or run around the bowl.
     // Swing around the rim rather than stepping through the eggs.
     if(hypot(u-f.x,v-f.z)<.961){
        const radius=distance(n,f),a=bearing(f,n)
        const turn=angle(Math.atan2(x-f.x,f.z-z)-a)
        const theta=a+clamp(turn,-ds/radius,ds/radius)
        u=f.x+sin(theta)*radius;v=f.z-cos(theta)*radius
     }
     const h=w.height(u,v)
     if(h>.22&&abs(h-n.y)<.267&&w.clear(u,v,.373,h)&&!w.indoor(u,v)){
         if(f.angry&&!hauling&&(!f.retrace.length||distance(n,f.retrace.at(-1))>.471)){
           if(f.retrace.length>=92)f.retrace.shift()
           f.retrace.push({x:n.x,z:n.z})
         }
         n.x=u;n.z=v;n.y=h;n.speed=speed
     }else{
        n.speed=0
        if(!f.angry&&f.retrace.length)f.retrace.pop()
     }
   }else n.speed=speed
   n.stride=(n.stride+dt*(n.speed*7.56+2.213))%TAU
   const beat=clamp((n.speed-3.8)*.218)
   const rush=f.angry&&strut>.319&&close<1.84?max(0,sin(strut*6.4))**4:0
   const hop=clamp((t-f.hit)/.36)
   n.lift=damp(n.lift,beat*.231+max(rush*.279,4*hop*(1-hop)*.38),16.28,dt)
 }
 const turn=angle(desired-n.yaw)
 n.yaw=angle(n.yaw+clamp(turn,-dt*(aiming?8.5:3.89),dt*(aiming?8.5:3.89)))
 n.glance=clamp(angle(toward-n.yaw),-.697,.697)*alert+.174*sin(1.97*T)*(1-alert)
 n.honk=max(0,n.honk-dt*4.32);n.flap=max(0,n.flap-dt*1.394)
 n.flare+=((n.index?.47:.921)*f.temper*(.87+.13*cos(T*7.82))-n.flare)*lift
 const bow=f.salute>0?.71*max(0,sin(f.salute*4.73-n.index)):0
 const preen=alert>.1?0:smooth(.714,1,cos(.761*T))*(n.index?.21:.657)
 n.graze+=(max(bow,preen)-n.graze)*lift
 n.peck=f.temper*max(0,cos(T*8.71))
}
export function nesting(g,birds,ordinary,call,say){
 const w=g.world
 const nests=addresses.map(([u,v],id)=>{
    const f={id,u,v,phase:id*2.61,guide:-1,watch:0,temper:0,angry:false,
       hit:-100,took:-100,crossing:false,range:1e6,flank:1,last:-42,start:-32,lastYell:-17,
       rings:0,bell:-18,call:0,at:-1,salute:0,truce:0,seen:false,retrace:[]}
    f.birds=[sentinel(f,0),sentinel(f,1)]
    f.leader=f.birds[0]
    birds.push(...f.birds)
    return f
 })
 const art=nursery(g)
 const cue={serial:0,playing:false,weight:0,end:'',at:-100,finished:-100}
 let active=null
 function off(f,why){
   if(!f.angry)return
   f.angry=false;f.last=g.time
   if(active===f){
     active=null
     Object.assign(cue,{playing:false,weight:0,end:why,finished:g.time})
   }
 }
 function begin(f){
    if(active&&active!==f)off(active,'quiet')
    f.angry=true;f.crossing=true;f.call=0
    f.flank=angle(bearing(f,f.leader)-bearing(f,g.player))<0?-1:1
    f.start=g.time;f.next=g.time+.341;f.wings=g.time+.68
    active=f
    Object.assign(cue,{playing:true,weight:1,serial:cue.serial+1,end:'',at:g.time})
    g.sound('wings',f.x,f.z,.942)
    call(f.leader,1.18)
 }
 function defend(f){
    const p=g.player,n=f.leader,t=g.time
    // Bonk after bonk, a beat apart, until the visitor is off the patch.
    if(t-f.hit<1.15||!p.grounded||g.activity||g.photos?.camera||p.climb||p.dismount||p.rollingTap)return
    const riding=p.mode==='bike',age=t-f.start
    // A quick pass can escape the sentry. Cutting straight through
    // the clutch also puts the rider in reach of the sitting parent.
    const guard=distance(n,p)<(riding?1.56:1.22)?n:f.birds[1]
    if(guard===n?(age<(riding?.10:.28)||f.range>8.2):f.range>(riding?1.32:.85))return
    if(abs(p.y-guard.y)>.79||!lineOfSight(w,guard,p))return
    const away=f.range>.47?bearing(f,p):f.angle
    if(riding&&f.took<f.start){
      const x=f.x+sin(away)*1.5,z=f.z-cos(away)*1.5
      f.stash={x,y:w.height(x,z),z}
      if(!g.bikes?.confiscate?.(f,n))return
      f.took=t
      f.retrace.length=0
    }
    f.hit=t
    // A glancing shove leaves the bird visible beside the backpack.
    // Stay on the clear approach if the diagonal would hit an obstacle.
    const glance=away+f.flank*.34
    const u=p.x+sin(glance)*3.7,v=p.z-cos(glance)*3.7,h=w.height(u,v)
    const clear=h>.28&&abs(h-p.y)<.65&&w.clear(u,v,.49,h)&&lineOfSight(w,p,{x:u,y:h,z:v})
    gooseHop(g,clear?glance:away,riding?9.8:8.55)
    guard.flap=1;guard.honk=1;n.flap=1
    g.sound('wings',guard.x,guard.z,1)
    g.sound('land',p.x,p.z,.94)
    g.grove?.rustle?.(p.x,p.z,1)
    g.fx?.('ring',p.x,p.y+.76,p.z)
    call(guard,1.28)
 }
 function salute(f){
    off(f,'bow')
    f.salute=2.42;f.truce=g.time+15.2;f.crossing=true
    f.walkAt=g.time+.81
    f.outing=true
    call(f.birds[1],.57)
    g.fx?.('stars',f.chimes.x,f.chimes.y,f.chimes.z)
    if(!g.activity&&!g.menu)g.award?.('wild',32,0,'The bell collectors','rookery.'+f.id)
 }
 function acknowledge(f){
    const t=g.time
    if(t-f.bell<.329)return
    f.rings=t-f.bell<5.984?f.rings+1:1
    f.bell=t
    g.sound('tinBell',f.chimes.x,f.chimes.z,.59,{key:[0,2,3][f.rings-1],chorus:f.rings===3})
    if(f.rings===3){
       f.rings=0;salute(f)
    }else if(!f.angry){call(f.birds[(f.rings-1)%2],.58)}
 }
 function ring(x,z){
   for(const f of nests){
     if(f.seen&&!f.empty&&hypot(x-f.x,z-f.z)<12.38)acknowledge(f)
   }
 }
 function talk(n){
   const f=n.flock
   acknowledge(f)
   const line=f.salute>0?'Honk.':f.angry?'Hrrrr-ONK!':'Honk?'
   n.honk=1;n.action=null
   say(n,line,1.48)
   return line
 }
 function update(draw,dt,eye,shadow,inView){
   const t=g.time,p=g.player
   const busy=g.menu||g.activity&&g.activity.id!=='photos'&&!g.photos?.camera
   const mounted=p.mode==='bike',permitted=!busy&&(mounted||p.mode==='foot')&&!p.gliding&&!p.airborneRoof
   for(const f of nests){
      const far=abs(eye.x-f.u)>117||abs(eye.z-f.v)>117
      if(f.empty)continue
      if(far&&(abs(p.x-f.u)>46||abs(p.z-f.v)>46)){
         if(f.angry)off(f,'quiet')
         if(f.seen){
            art.hide(f);for(const n of f.birds)n.visible=false
            f.crossing=false;f.temper=0;f.salute=0
         }
         continue
      }
      if(!f.seen){
        f.seen=true;locate(g,f)
        // Restoring a save during a tug counts as the same visit.
        if(!f.empty&&g.profile?.notes?.gooseBike&&g.loan&&distance(g.loan,f)<3&&distance(p,f)<8.73)f.crossing=true
      }
      if(f.empty)continue
      const d=f.range=distance(p,f),h=abs(f.y-p.y)
      const range=distance(f,eye)
      const near=permitted&&d<12.67&&h<2.391
      if(near)for(const n of f.birds)n.distance=distance(n,eye)
      const attending=near&&lineOfSight(w,f,p)&&!w.indoor(p.x,p.z)
      const enter=attending&&d<(mounted?4.46:4.19)&&h<1.84
      const parade=attending&&ordinary.some(q=>q.guide>t&&distance(q.leader,f)<13)
      f.salute=max(0,f.salute-dt)
      if(enter&&parade&&t>f.truce)salute(f)
      if(enter&&!f.crossing&&!f.angry&&t>f.truce&&t>f.last+3.821&&!parade)begin(f)
      if(f.outing&&(t>f.truce-4.19||!attending||d>9.38||h>1.41||mounted||f.angry))f.outing=false
      if(f.angry){
          // No time limit: they keep at it until you've properly left.
          if(!attending||d>9.4)off(f,busy||d>26?'quiet':'retire')
          else{
            cue.weight=.39+.61*smooth(12,2.8,d)
            if(t>f.next){
              call(f.birds[(f.call++%3===1)?1:0],.74+.33*cue.weight)
              f.next=t+[.62,.24,.46,.38,.27,.84][f.call%6]
            }
            if(t>f.wings){g.sound('wings',f.leader.x,f.leader.z,.56);f.wings=t+1.63}
          }
      }
      if(d>8.73&&!f.angry)f.crossing=false
      f.watch=damp(f.watch,attending?smooth(9.61,4.7,d):0,7.38,dt)
      f.temper=damp(f.temper,f.angry?1:0,f.angry?9.31:3.74,dt)
      if(near)f.facing=bearing(f,p)
      const drawn=range<(g.quality===0?41:72)
      if(!drawn&&!near){
        art.hide(f)
        for(const n of f.birds)n.visible=false
        continue
      }
      if(f.angry&&attending&&dt>0)defend(f)
      if(drawn)art.show(f,t,dt,shadow)
      else art.hide(f)
      for(const n of f.birds){
         guardian(g,f,n,dt)
         n.distance=distance(n,eye)
         n.visible=drawn
         if(!drawn||inView&&!inView(n,eye))continue
         draw.show(n,t)
         if(!n.index)shadow(n.x,n.y,n.z,.56*n.size,.341*n.size,n.yaw)
      }
   }
 }
 return {nests,cue,ring,talk,get active(){return active},update}
}
