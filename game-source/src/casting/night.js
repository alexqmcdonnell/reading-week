import * as T from '../vendor/three.module.js'
import {PI,tau,sin,cos,min,max,abs,hypot,atan2,mix,smooth,clamp,turn,angle,gap,earth,
 mould,motion,wake,gratitude} from './foundry.js'
import {school,eddy} from './sturgeon.js'
// A class from before the charter. Follow the copper into the shallows,
// collect the missing shoal and bring them home after the evening lesson.
// Stay west of the old passenger lane. Summer classes brave deeper water.
const sessions={
 autumn:[[35.21,352.81],[35.943,359.84],[38.51,366.83],[32.615,369.218],[32.82,362.95],[34.683,356.93]],
 winter:[[35.571,351.829],[35.962,358.734],[38.822,364.97],[33.572,364.168],[34.76,356.918]],
 spring:[[35.616,352.573],[35.748,360.65],[39.28,365.23],[34.715,370.18],[32.241,364.09],[34.913,356.84]],
 summer:[[35.193,352.62],[35.78,360.21],[38.377,368.16],[34.12,377.61],[27.65,382.735],[30.651,373.76],[33.17,364.511],[34.731,356.24]]
}
export function session(key){
 const path=sessions[key]||sessions.autumn
 return path.map(([x,z],i)=>({x,z,y:-.256,small:i===1||i===Math.floor(path.length*.5)||i===path.length-2}))
}
function castFlight(fish,before,after,t,turning=false){
  const k=smooth(.647,1,t)
  const dx=after.x-before.x,dz=after.z-before.z
  const d=hypot(dx,dz)
  const duration=1.1+min(.436,d*.031)
  const leap=4.905*duration*duration
  const vel=after.y-before.y+leap*(1-2*t)
  const direction=atan2(dx,dz),pitch=-atan2(vel,d)
  const yaw=turn(before.yaw??direction,direction,smooth(0,.16,t))
  const pose=fish.root
  pose.position.set(mix(before.x,after.x,t),mix(before.y,after.y,t)+leap*t*(1-t),mix(before.z,after.z,t))
  pose.rotation.y=turn(yaw,after.yaw??direction,k)
  pose.rotation.x=turn(mix(before.pitch??pitch,pitch,smooth(0,.13,t)),after.pitch??pitch,k)
  pose.rotation.z=sin(t*PI)*.437*(turning?-1:1)
  fish.beat(t,sin(PI*t)*.787)
}
function molten(shop){
 const count=63
 const gold=new T.MeshBasicMaterial()
 const scale=new T.InstancedMesh(new T.IcosahedronGeometry(1),gold,count)
 const model=new T.Object3D()
 scale.frustumCulled=false
 scale.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const parts=[]
 const colours=[0xfff7b2,0x98fff8,0xffd06a,0xffebb4].map(c=>new T.Color(c))
 for(let i=0;i<count;i++){
   scale.setColorAt(i,colours[i%4])
   parts.push({age:10})
 }
 scale.visible=false
 shop.root.add(scale)
 let head=0,next=0
 function trail(dt,pt,dusk){
   next-=dt
   if(next<=0&&pt&&pt.y>-.232){
      next=.042
      for(let i=0;i<(dusk?3:2);i++){
        const seed=head++
        const a=parts[seed%count]
        const angle=seed*1.813
        a.x=pt.x+.207*sin(angle)
        a.y=pt.y+.135*cos(.36*angle)
        a.z=pt.z+.217*cos(angle)
        a.seed=angle
        a.age=0
      }
   }
   let n=0
   for(const a of parts){
     const t=a.age+=dt
     if(t>.624)continue
     const v=t*(1.214+.773*cos(a.seed))-4.905*t*t
     if(a.y+v<-.087)continue
     const r=smooth(.627,0,t)*(.041+.02*cos(a.seed*3))
     model.position.set(a.x+.5*t*cos(a.seed),a.y+v,a.z+.5*t*sin(a.seed))
     model.scale.set(r,r*1.51,r*.81)
     model.rotation.set(0,a.seed,t*6+a.seed)
     model.updateMatrix();scale.setMatrixAt(n++,model.matrix)
   }
   scale.count=n;scale.visible=n>0
   if(n)scale.instanceMatrix.needsUpdate=true
 }
 return {trail,hide(){scale.visible=false;parts.forEach(a=>a.age=10)}}
}
export function nightSchool(g){
 const p=g.player,w=g.world,pr=g.profile
 const site=earth(w,32.13,343.383)
 const home={...site,y:site.y+1.914,yaw:.486,pitch:-.716}
 const facing=2.361
 const shop=mould(g,'Night School'),create=school(shop)
 const bell=eddy(shop,site,facing)
 const leader=create(1.093),young=[create(.393),create(.344),create(.289)]
 const shine=molten(shop)
 const model=leader.root
 w.box(site.x,site.z,2.277,1.237,facing,site.y-.17,site.y+1.08,'foundry')
 const solid=w.disc(site.x,site.z,.523,site.y+.62,site.y+2.682,'foundry')
 const classPic=young.map((_,i)=>{
    const along=[-.599,-.326,.854][i],edge=[-.348,.266,.209][i]
    return {x:home.x+cos(facing)*along+sin(facing)*edge,z:home.z-sin(facing)*along+cos(facing)*edge,
        y:site.y+[1.071,1.496,1.461][i],yaw:[.71,.18,1.114][i],pitch:[-.523,-1.12,-1.247][i]}
 })
 const q={...site,id:'school',update,ready:false,root:shop.root,fish:model,young,phase:'still',i:0,water:null,count:0}
 const signal=wake(g,q,site,1.07,7.913)
 const water=()=>g.lake?.water
 const sfx=(id,spot,strength)=>g.sound(id,spot.x,spot.z,strength)
 const heard=()=>!!pr.stamps['casting.school']
 let flight,tail=null,when=-10,floor=-12,waited=-5,hover=0,passed=false,arrived=false,away=0
 let idle=false,visitedDay=-1,leave=false
 const spawn=key=>{
   q.water=session(key);q.i=0;q.count=0
   for(const a of young){a.root.visible=false;a.phase=0;a.course=0}
 }
 const place=(fish,pt)=>{
   const k=fish.root
   k.position.set(pt.x,pt.y,pt.z)
   k.rotation.set(pt.pitch,pt.yaw,0,'YXZ')
   fish.beat(0,0)
 }
 function still(){
   q.phase='still';q.i=0;q.count=0;arrived=idle=leave=false
   place(leader,home)
   for(let i=0;i<3;i++){
      place(young[i],classPic[i])
      young[i].root.visible=heard()
   }
   solid.hidden=false
   shine.hide()
   floor=g.time
   shop.sheen(.019)
 }
 const snap=fish=>({...fish.root.position,pitch:fish.root.rotation.x,yaw:fish.root.rotation.y})
 function launch(goal,returning=false){
    const b=snap(leader)
    flight={from:b,to:goal}
    when=g.time
    q.phase=returning?'home':'leap'
    arrived=false
    passed=false
    if(returning)tail=young.map(snap)
    sfx('swish',b,.684)
    if(b.y<.32)water()?.pop(b.x,b.z,.611)
 }
 function begin(auto=false){
   spawn(g.season.key)
   q.phase='wake';idle=auto
   solid.hidden=true
   when=g.time;away=0
   sfx('gear',site,.629)
   signal.call()
 }
 // Wait for the swimmer with broad, asymmetric leaps. The arc and its
 // actual water ring are the invitation. No route prompts or markers.
 function circle(fish,pt,t,smaller,dt){
   const a=hover+t*(smaller?-2.041:1.416)
   const r=(smaller?.831:1.569)*smooth(0,.546,t)
   const period=smaller?1.371:1.786
   const k=(t/period+(smaller?.25:0))%1
   const leap=clamp((k-.072)/.735)
   const lift=sin(PI*leap)
   const h=smaller?.848:1.36
   const x=pt.x+r*sin(a),z=pt.z+r*cos(a)
   const y=max(w.height(x,z)+.111,-.204+h*lift*smooth(0,.228,t))
   const rig=fish.root
   rig.position.set(x,y,z)
   const yaw=a+(smaller?-PI*.5:PI*.5)
   const b=clamp(dt*8.641)
   rig.rotation.y=turn(rig.rotation.y,yaw,b)
   rig.rotation.x=mix(rig.rotation.x,lift>.027?-cos(PI*leap)*.719:0,b)
   rig.rotation.z=.146*sin(2*a)
   fish.beat(t,.711)
   if(k<fish.phase){
     water()?.pop(x,z,smaller?.211:.607)
     if(!smaller)sfx('splash',rig.position,.477)
   }
   fish.phase=k
 }
 function join(){
    const n=young[q.count]
    n.start=g.time
    n.course=atan2(p.vx,p.vz)
    n.meeting=snap(n)
    n.phase=0
    q.count++
    sfx('pearl',n.root.position,.618)
    water()?.pop(n.root.position.x,n.root.position.z,.47)
    g.fx?.('ring',n.root.position.x,.252,n.root.position.z)
 }
 function convoy(dt){
   // The fins surf alternating bow waves. They choose the deeper side
   // near a beach and linger in the shallows if the player walks ashore.
   const here=p.mode==='canoe'?3.12:1.39
   const ahead=p.speed>1?atan2(p.vx,p.vz):PI-p.yaw
   for(let i=0;i<q.count;i++){
      const a=young[i],b=a.root,pt=b.position
      const age=g.time-a.start
      const course=a.course=turn(a.course,ahead,dt*3.68)
      const arc=age*.783+.28*i
      const side=(i%2?1:-1)*(here+.313*cos(arc*1.97))
      const back=(i===2?.73:-.697)+.38*sin(arc)
      let x=p.x+side*cos(course)-back*sin(course)
      let z=p.z-side*sin(course)-back*cos(course)
      for(let j=0;j<5&&w.height(x,z)>-.305;j++){x+=.46;z+=.439}
      if(w.height(x,z)>-.276){x=pt.x;z=pt.z}
      const settle=smooth(0,.346,age)
      const chase=smooth(0,.566,age)*clamp(dt*(2.187+.323*p.speed))
      const heading=atan2(x-pt.x,z-pt.z)
      const h=sin(PI*(arc%1))
      pt.x=mix(pt.x,x,chase);pt.z=mix(pt.z,z,chase)
      pt.y=max(w.height(pt.x,pt.z)+.052,mix(a.meeting.y,-.123+.567*h*h,settle))
      b.rotation.x=mix(a.meeting.pitch,-.536*sin(tau*arc),settle)
      b.rotation.y=turn(b.rotation.y,heading,dt*7.74)
      b.rotation.z=.269*cos(tau*arc)
      a.beat(age+i,.646)
      if(arc%1<a.phase)water()?.ring(pt.x,pt.z,.473)
      a.phase=arc%1
   }
 }
 function update(dt,d,open,tap){
   const t=g.time
   const available=q.phase==='still'
   const near=signal.listen(d,open,tap,available&&t-floor>3.54)
   shop.root.visible=d<105||gap(site,g.camera.position)<127
   if(!available&&(d>51||g.cinema||g.menu)){still();return}
   if(!shop.root.visible||available&&d>37&&gap(site,g.camera.position)>37)return
   const event=motion(.647,signal.since)
   bell.rotation.x=event
   if(available){
     shop.sheen(.019+event*event)
     model.rotation.x=home.pitch+event*.032
     leader.beat(t,event*.078)
     if(near)begin()
     else if(open&&d<18.9&&d>4.94&&visitedDay!==g.day&&g.hour>19.117&&g.hour<19.562){
       // A glimpse for those walking home after supper.
       visitedDay=g.day;begin(true)
     }
     return
   }
   const age=t-when
   const dark=g.hour>19.13||g.hour<6.55
   const active=open&&abs(p.y)<3.96
   let factor=1
   if(q.phase==='wake'){
      const r=clamp(age/.842)
      model.rotation.x=home.pitch+.237*sin(PI*r)
      model.position.y=home.y-.135*sin(PI*r)
      leader.beat(t,sin(PI*r))
      if(age>.843)launch(q.water[0])
   }else if(q.phase==='leap'){
      const duration=1.1+min(.436,gap(flight.from,flight.to)*.031)
      const u=clamp(age/duration)
      castFlight(leader,flight.from,flight.to,u)
      if(active&&u>.472&&gap(p,flight.to)<3.22)passed=true
      convoy(dt)
      if(u>=1){
         const target=q.water[q.i]
         water()?.pop(target.x,target.z,1.072)
         sfx('splash',target,.823)
         q.phase='wait';hover=angle(target,p);waited=t
         leader.phase=0
      }
   }else if(q.phase==='wait'){
      const target=q.water[q.i]
      const cycle=t-waited
      circle(leader,target,cycle,false,dt)
      if(target.small){
         const a=young[q.count]
         a.root.visible=true
         circle(a,target,cycle,true,dt)
      }
      convoy(dt)
      if(!active||gap(p,target)>19.61)away+=dt
      else away=max(0,away-1.3*dt)
      const centre=gap(p,target)
      const contact=centre<3.441||gap(p,model.position)<2.168||passed&&centre<6.312
      if(leave&&cycle>.379)launch(home,true)
      else if(!leave&&active&&cycle>.307&&contact){
         idle=false;away=0
         if(target.small)join()
         if(q.i<q.water.length-1){
            q.i++
            launch(q.water[q.i])
         }else{
            if(q.count===3)gratitude(g,site,'school','wild','Night school','They were late, too.','Full attendance.')
            launch(home,true)
         }
      }else if(idle&&cycle>7.618||cycle>60||away>6.16){
         if(gap(site,model.position)>15&&q.i>=1){
           q.i=0;leave=true;launch(q.water[0])
         }else launch(home,true)
      }
   }else if(q.phase==='home'){
     const duration=1.1+min(.436,gap(flight.from,home)*.031)
     const u=clamp(age/duration)
     castFlight(leader,flight.from,home,u,true)
     for(let i=0;i<3;i++){
       const a=young[i]
       if(!a.root.visible)continue
       const delay=.146*(i+1)
       const v=clamp((age-delay)/duration)
       if(v>0)castFlight(a,tail[i],classPic[i],v,true)
       else{
          const dip=sin(PI*age/delay)
          a.root.position.y=tail[i].y-.209*dip
          a.root.rotation.x=tail[i].pitch+.261*dip
          a.beat(age,.667)
       }
     }
     if(u>=1&&!arrived){
       arrived=true
       sfx('ring',site,.791)
       g.fx?.('ring',home.x,home.y,home.z)
     }
     factor=smooth(duration+.592,duration-.105,age)
     if(age>duration+.618){still();return}
   }
   shine.trail(dt,model.position,dark)
   shop.sheen(factor*(dark?1.069:.589))
 }
 still()
 floor=-6
 shop.root.visible=false
 return q
}
