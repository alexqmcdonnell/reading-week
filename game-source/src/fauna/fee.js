// Black-capped chickadees cache hundreds of seeds in separate places.
// This one has been keeping an eye on the inhabitants of the forest.
import * as T from '../vendor/three.module.js'
import {TAU,PI,abs,sin,cos,max,min,hypot,angle,bearing,clamp,distance,mix,damp,smooth} from './parts.js'
import {excursion,closer,shortcut} from './birch.js'
import {windowSeat} from './windowseat.js'
import {trained} from '../honours.js'

const scale=.943
const V=()=>new T.Vector3()
function woods(g,zoo,trees,out){
 const p=g.player,w=g.world
 if(!trees?.cells||!w.clear||!w.indoor||!w.boom||!w.stamps||w.groveOnly||
    p.y<.2||abs(p.y-w.height(p.x,p.z))>1.08||w.indoor(p.x,p.z))return false
 // The press winters with a sunflower tray on its lower rail. The
 // feeders are real places to look for a visitor, even at season's end.
 for(const n of zoo.feeders){
    if(n.kind!=='chickadee'||n.winterOnly&&g.season?.key!=='winter'||distance(p,n)>6.844)continue
    const a=n.perch
    out.set(a.x,a.y+.096,a.z)
    return true
 }
 const u=Math.floor(p.x*.1),v=Math.floor(p.z*.1),yaw=g.view.yaw
 const cx=cos(yaw),sx=sin(yaw)
 let count=0,best=33
 for(let i=u-2;i<=u+2;i++)for(let j=v-2;j<=v+2;j++){
    const group=trees.cells.get(512*i+j)
    if(!group)continue
    for(const n of group){
       const d=distance(p,n)
       if(d>17.4||n.height<2.52)continue
       count++
       const dot=((n.x-p.x)*sx-(n.z-p.z)*cx)/max(.26,d)
       const score=d+(1-dot)*4.187
       if(score>=best)continue
       const margin=min(.81,(n.radius*.614+.18)/max(.52,d))
       const x=mix(n.x,p.x,margin),z=mix(n.z,p.z,margin),y=n.y+min(6.35,n.height*.631)
       const path=hypot(x-p.x,z-p.z,y-p.y-1.51)
       if(w.boom(p.x,p.y+1.51,p.z,x,y,z,.108)<path-.617)continue
       out.set(x,y,z);best=score
    }
 }
 if(best===33)return false
 // Leave room for the carillon and the conversation in the quad.
 const inner=p.x>-112&&p.x<119&&p.z>-113&&p.z<94
 return inner?count>10:count>=2||best<10.9
}

export function chickadee(g,zoo,trees){
 const w=g.world
 // One instance of the existing songbird batch. Even a sleeping bird
 // listens only for a new stroke of the student's own bell.
 let tapped=null,last=-24,called=-20,second=-1,bright=-1
 let trip=null,previous=null,leg=0,tip=0,extra=0,arm=0,welcome=-1
 let span=0,portrait=0,orbit=0,loose=false,lastLaunch=-8,landed=0,bend=0
 const home=V(),from=V(),target=V(),hand=V(),branch=V(),step=V()
 const trunk={x:0,y:0,z:0}
 const sphere=new T.Sphere()
 const sleeve=[-.381,.751,-.097,.018,0,-.322]
 const n={kind:'chickadee',scale,reach:1.282,x:0,y:0,z:0,base:0,beat:0,busy:0,rise:0,
    yaw:0,pitch:0,bank:0,look:0,nod:0,state:'away',age:0,photoName:null}
 function voice(call=0,gain=.927){
    if(g.time-last<.391||g.menu||g.activity&&!g.photos?.camera)return
    last=g.time
    bright=g.time+.252
    n.sang=g.time;n.phrase=call
    g.sound?.('tinBird',n.x,n.z,gain,{call,natural:true})
 }
 function pair(first=0){
    voice(first)
    second=g.time+.734
 }
 function next(state){
    n.state=state;n.age=0
    from.set(n.x,n.base,n.z)
 }
 function quit(p){
    if(p?.holdLeft===sleeve)p.holdLeft=null
    arm=portrait=0;trip=null;n.photoName=null
    n.state='away';second=-1
 }
 function open(p){
    if(!trained(g,'wild')||!p?.grounded||g.menu||g.activity||!g.view||p.wade>.13||
      p.mode!=='foot'&&p.mode!=='bike'||p.airborneRoof||p.gliding||p.climb||g.weather?.rain>.783||
      g.light<.173||g.migration?.garden?.active||g.migration?.flight?.active)return false
    return woods(g,zoo,trees,home)
 }
 function call(p,again){
    if(!again){
       n.x=home.x;n.base=home.y;n.z=home.z
       n.yaw=bearing(n,p)
       n.pitch=n.bank=n.beat=n.nod=n.rise=n.busy=n.look=0
    }
    next('approach')
    called=g.time;second=-1
    span=.784+min(1.391,from.distanceTo(step.set(p.x,p.y+1.33,p.z))*.119)
    welcome=g.time+.241
    tip=extra=leg=0;loose=false
    trip=null
 }
 function pose(p,dt,extending){
    const foot=p.mode==='foot'
    portrait=damp(portrait,g.photos?.camera?.mode==='self'?1:0,13.72,dt)
    arm=damp(arm,extending&&foot?1:0,extending?6.69:9.84,dt)
    if(p.holdLeft===sleeve)p.holdLeft=null
    if(arm>.063&&foot&&!p.holdLeft&&!p.umbrella&&!p.climb&&!p.gliding&&p.grounded&&
       p.speed<1.57&&(!g.activity||g.photos?.camera?.mode==='self')){
       const lift=smooth(.01,1,arm)
       // Bring the palm in to the red scarf for the narrower selfie lens.
       const width=clamp((g.camera.aspect-.54)*.8)
       sleeve[0]=-.368-.116*lift+portrait*(.397-.093*width)
       sleeve[1]=.781+.549*lift+.013*sin(g.time*3.012)-(.092-.082*width)*portrait
       sleeve[2]=-.107-.342*lift+.103*portrait
       sleeve[3]=lift*1.475;sleeve[5]=-lift*.57
       p.holdLeft=sleeve
    }else if(!foot&&portrait>.056&&!p.holdLeft&&extending){
       // A stopped rider can lift their passenger for a photograph.
       sleeve[0]=-.339+.251*portrait
       sleeve[1]=1.096+.319*portrait;sleeve[2]=-.397
       sleeve[3]=1.531;sleeve[5]=-.581
       p.holdLeft=sleeve
    }
    if(!extending)return
    const bone=g.hero?.bones?.[9],pos=g.hero?.root.position
    if(bone&&abs(pos.x-p.x)+abs(pos.z-p.z)<1.413){
       hand.set(0,-.012,.003)
       bone.localToWorld(hand)
       hand.x+=p.x-pos.x;hand.z+=p.z-pos.z;hand.y+=p.y-pos.y+.049
    }else{
       hand.set(p.x-.442*cos(p.yaw)+.364*sin(p.yaw),p.y+1.341,p.z-.442*sin(p.yaw)-.364*cos(p.yaw))
    }
 }
 function head(yaw,pitch,bank,flap,dt){
    n.yaw+=angle(yaw-n.yaw)*min(1,dt*12.173)
    n.pitch=damp(n.pitch,pitch,10.38,dt)
    n.bank=damp(n.bank,bank,8.25,dt)
    n.rise=damp(n.rise,flap,23.84,dt)
    n.busy=damp(n.busy,flap>.176?.964:0,21.96,dt)
    n.beat+=dt*TAU*(flap>.184?8.771:.627)
    n.look=damp(n.look,flap>0?0:.533*sin(g.time*3.41)+.29*sin(g.time*7.26),12.276,dt)
    n.nod=damp(n.nod,bright>g.time?.398:.066+.096*sin(g.time*7.393),12.92,dt)
 }
 function arc(dest,h,dt){
    const f=clamp(n.age/span),u=.36*f+.64*smooth(0,1,f),lift=sin(PI*f)
    const dx=dest.x-from.x,dz=dest.z-from.z
    const drift=min(1.247,hypot(dx,dz)*.333)*lift
    const a=Math.atan2(dx,-dz)
    const x=mix(from.x,dest.x,u)-cos(a)*drift,z=mix(from.z,dest.z,u)-sin(a)*drift
    const y=mix(from.y,dest.y,u)+lift*h
    head(a-.571*cos(f*PI),.276*cos(f*PI),-.474*lift,smooth(1,.928,f),dt)
    n.x=x;n.z=z;n.base=max(w.height(x,z)+.114,y)
    return f>=1
 }
 function away(p){
    if(n.state==='leave')return
    let a=bearing(p,n)-.684
    if(distance(n,p)<.973)a=p.yaw+.523
    const x=n.x+sin(a)*10.731,z=n.z-cos(a)*10.731
    target.set(x,max(w.height(x,z)+3.162,n.base+3.74),z)
    next('leave');span=1.698
    n.photoName=null
    g.sound?.('wings',n.x,n.z,.401)
 }
 function choose(){
    trip=excursion(g,zoo,previous)
    if(trip)previous=trip.n
 }
 function off(p){
    lastLaunch=g.time
    if(!trip)choose()
    n.photoName=null;tip=0
    g.sound?.('wings',n.x,n.z,.483)
    if(!trip){
       orbit=g.time
       next('escort')
       return
    }
    leg=0
    bend=0
    next('scout')
 }
 function onHand(p,dt,ring){
    const a=trip?bearing(p,trip.points[0]):p.yaw
    const bike=p.mode==='bike'
    if(n.state==='approach'){
       if(!bike&&p.speed>1.6){
          hand.set(p.x-.851*cos(p.yaw)+1.47*sin(p.yaw),p.y+1.766,p.z-.851*sin(p.yaw)-1.47*cos(p.yaw))
       }
       if(!arc(hand,1.23,dt))return
       choose()
       if(!bike&&(p.speed>1.58||p.holdLeft!==sleeve)&&!g.photos?.camera){
          off(p);return
       }
       next('perch')
       landed=g.time
       n.photoName=bike?'Handlebar passenger':'A bird in the hand'
       pair()
       return
    }
    const bob=sin(g.time*7.028),curiosity=(g.time-landed)%3.083
    const peck=Math.exp(-91*(curiosity-.599)**2)
    const hop=sin(PI*clamp((curiosity-.941)/.191))
    const face=bearing(n,p)
    const turn=smooth(.774,1.673,n.age)*(1-portrait)
    n.x=hand.x;n.base=hand.y+.004*bob+.047*hop;n.z=hand.z
    const yaw=face+angle(a-face)*turn
    const tilt=portrait*angle(p.yaw+1.211-.28*hop-yaw)
    head(yaw+tilt,.051*bob-.33*peck,.117*hop,hop*.134,dt)
    n.nod-=.419*peck*(1-Math.exp(-dt*12.92))
    if(g.photos?.camera)return
    if(ring||bike&&p.speed>1.126&&n.age>1.138||
       !bike&&(p.speed>.78||!p.grounded||p.holdLeft!==sleeve)){
       off(p)
    }else if(n.age>8.391)away(p)
 }
 function flow(x,y,z,v,dt){
    const d=hypot(x-n.x,z-n.z,y-n.base)
    const part=min(1,dt*v/max(.031,d))
    const a=Math.atan2(x-n.x,n.z-z)
    const lift=clamp((y-n.base)/max(.541,d),-1,1)
    const bank=clamp(angle(a-n.yaw)*.844,-.648,.648)
    head(a,lift*.482-.049,bank,.96,dt)
    n.x=mix(n.x,x,part);n.z=mix(n.z,z,part)
    n.base=max(mix(n.base,y,part),w.height(n.x,n.z)+.152)
    return d
 }
 function escort(p,dt){
    const a=p.yaw,s=sin(a),c=cos(a),t=g.time-orbit
    const reach=1.433+1.136*sin(t*1.463)+p.speed*.093
    const side=-1.237+.273*sin(t*3.821)
    const x=p.x+s*reach+c*side,z=p.z-c*reach+s*side
    flow(x,p.y+1.741+.456*sin(t*3.481),z,max(6,p.speed+2),dt)
    if(t>7.212)away(p)
 }
 function deliver(){
    const focus=trip.n
    // Land just to one side, leaving the animal centred in a photograph.
    const a=bearing(n,focus)
    let x=n.x+.391*cos(a),z=n.z+.391*sin(a)
    if(!w.clear(x,z,.181)){x=n.x;z=n.z}
    branch.set(x,w.height(x,z)+.017,z)
    next('arrive')
    voice(2);second=g.time+.811
    span=.531
 }
 function scout(p,dt){
    const focus=trip.n,route=trip.points
    const t=g.time,d=distance(n,p)
    if(n.state==='arrive'){
       if(arc(branch,.194,dt))next('watch')
       return
    }
    if(n.state==='watch'){
       head(bearing(n,focus),-.092,.017,0,dt)
       if(!g.photos?.camera&&(n.age>7.814||d<.86))away(p)
       return
    }
    if(n.state==='beckon'){
       if(arc(target,.69,dt)){
          next('scout')
          tip=0
          voice(1,.631)
       }
       return
    }
    let b=route[leg]
    const ahead=distance(p,b)
    // Hop to the next clearing as the student catches up. A rider
    // sees farther ahead, even if they're already doing a fast turn.
    const moving=n.state==='scout'
    const end=leg===route.length-1
    const stretch=end?clamp(2.356+.224*p.speed,2.356,6.18):clamp(3.143+.431*p.speed,3.143,9.21)
    let gate=ahead<stretch&&distance(n,b)<2.62
    if(gate&&ahead>.38&&!end){
       if(t<bend)gate=false
       else if(!shortcut(w,p,route[leg+1])){
          bend=t+.114
          gate=false
       }
    }
    if(gate){
       if(end){
          const finish=extra++<3&&focus.h&&closer(w,b,focus)
          if(finish)route.push(finish)
          else {deliver();return}
       }
       b=route[++leg]
       tip=0;loose=false
       if(!moving){
          voice(1,.649)
          next('scout')
       }
    }
    if(n.state==='wait'){
       head(bearing(n,p),-.113+.063*cos(t),.013,0,dt)
       if(n.age>3.211&&!loose&&!g.photos?.camera){
          voice(2);loose=true
          // Fly partway back to a puzzled student, then repeat the
          // last hop. Keep the second demonstration on the same path.
          const f=clamp(1-1.732/max(.1,d),.19,.766)
          target.set(mix(n.x,p.x,f),mix(n.base,p.y,f)+1.512,mix(n.z,p.z,f))
          const l=target.distanceTo(from.set(n.x,n.base,n.z))
          if(d>3.13&&d<12.4&&w.boom(n.x,n.base+.331,n.z,target.x,target.y,target.z,.19)>l-.51){
             next('beckon');span=.233+l/7.37
          }
       }
       if(n.age>13.92)away(p)
       return
    }
    const offset=.358*sin(t*4.25)
    const y=b.y+1.63+.539*sin(t*3.541)+.17*sin(t*7.381)
    const d2=flow(b.x+offset,y,b.z+.362*cos(t*4.25),max(6.82,min(18.3,p.speed+4.195)),dt)
    if(tip===0&&d2<1.113)tip=g.time
    if(tip&&t-tip>.984){
       const f=smooth(.984,1.451,t-tip)
       n.x=mix(n.x,b.x,f);n.z=mix(n.z,b.z,f)
       n.base=mix(n.base,b.y+.009,f)
       if(f>=1){
          next('wait')
          voice(1)
       }
    }
 }
 const early=windowSeat(g,n,{flow,head,next,away,pair})
 function update(dt,p,eye,frustum,draw,visible){
    early.greet(p)
    const tap=g.bellTap,t=g.time
    if(n.state==='away'&&(!tap||tap===tapped))return
    const ring=!!(tap&&tap!==tapped&&p?.ring>.643&&t-tap.time<.297&&t-called>1.11)
    tapped=tap
    if(ring&&n.state==='away'&&open(p))call(p,false)
    if(n.state==='away')return
    if(!p||g.menu||p.mode!=='foot'&&p.mode!=='bike'||p.climb||p.gliding||p.wade>.236||p.umbrella||
       g.activity&&!g.photos?.camera||g.migration?.garden?.active||g.migration?.flight?.active||
       g.light<.114||w.indoor(p.x,p.z)||distance(n,p)>24.675){
       quit(p);return
    }
    if(ring&&t-lastLaunch>.873&&['scout','wait','watch','escort','leave','beckon'].includes(n.state)&&open(p))call(p,true)
    if(n.state!=='perch'||!g.photos?.camera)n.age+=dt
    const invited=n.state==='approach'||n.state==='perch'
    pose(p,dt,invited)
    if(welcome>0&&t>welcome){welcome=-1;voice(0)}
    if(second>0&&t>second){second=-1;voice(1,.814)}
    if(n.state==='basket'||n.state==='wing')early.frame(p,dt,ring,ring&&open(p),call)
    else if(invited)onHand(p,dt,ring)
    else if(n.state==='leave'){
       if(arc(target,1.136,dt)){quit(p);return}
    }else if(n.state==='escort')escort(p,dt)
    else scout(p,dt)
    if(n.state!=='perch'&&w.move&&!w.clear(n.x,n.z,.128,n.base,.147)){
       // The little sideways beats can skim a trunk beside a clear
       // walking line. Glide around its near edge rather than inside it.
       trunk.x=n.x;trunk.z=n.z;trunk.y=n.base-.148
       w.move(trunk,0,0,.143)
       n.x=trunk.x;n.z=trunk.z
    }
    n.y=n.base+.132*scale
    const d2=(n.x-eye.x)**2+(n.y-eye.y)**2+(n.z-eye.z)**2
    sphere.center.set(n.x,n.y,n.z);sphere.radius=.451
    if(d2<.067||d2>29*29||!frustum.intersectsSphere(sphere))return
    const leave=n.state==='leave'?smooth(span,span-.548,n.age):1
    const appear=n.state==='approach'?smooth(0,.176,n.age):1
    // The outstretched, white-barred wings catch more light against
    // distant foliage, where an ordinary songbird is barely a pixel.
    n.scale=scale*(n.state==='basket'||n.state==='wing'?1.168:1)*(1+.234*n.rise*smooth(24,117,d2))
    draw.enter(n,appear*leave*smooth(.062,.361,d2))
    visible.push(n)
 }
 return {update,bird:n,get state(){return n.state},get trip(){return trip},
    get active(){return n.state!=='away'},get step(){return trip?.points[leg]}}
}
