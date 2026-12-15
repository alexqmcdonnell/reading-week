// The Postscript's oldest visitor. Shiners stream off Bathers Beach.
// Swim with them to meet a lake sturgeon. Catch up and she swims on.
// Rest, and she turns back to check her company is still following.
import * as T from '../../vendor/three.module.js'
import {running} from './run.js'
import {rng,smooth,mix} from '../../shore.js'
import {individual,orient,approach,clamp,distance,wrap} from './drift.js'
const {sin,cos,hypot,atan2,exp,max,min,abs,floor,PI}=Math,tau=PI*2
const route=[
 [-291.7,-1.086,564.5],[-285.36,-1.68,571.27],[-282.61,-2.16,577.73],
 [-277.94,-2.72,583.64],[-275.41,-3.543,590.84],[-270.14,-3.804,595.26],
 [-263.2,-4.13,600.3],[-258.32,-4.96,605.34],[-254.83,-5.433,609.6],
 [-250,-5.247,612.473],[-243.62,-5.626,612.05],[-238.33,-5.418,613.72],
 [-236.143,-5.321,616.822]
]
const letter={x:-238,y:-6.4,z:618}
const skiffs=[
 [419,482,'brook'],[512,207,'perch'],[603,-95,'shiner'],
 [356,-440,'pike'],[33,-622,'cisco'],[-399,-493,'brook'],[-614,86,'perch']
]
// Arc-length samples keep cruise speed independent of control-point
// spacing, and leave the funnel and pilothouse safely off the port side.
function path(){
 const guide=new T.CatmullRomCurve3(route.map(p=>new T.Vector3(...p)))
 const length=guide.getLength(),num=Math.ceil(length*1.574)
 const list=guide.getSpacedPoints(num),step=length/num
 const angles=list.map((q,i)=>{
   const p=list[max(0,i-1)],r=list[min(num,i+1)]
   return atan2(r.x-p.x,p.z-r.z)
 })
 function plot(p,s,side=0,deeper=0){
   const f=clamp(s/step,0,num)
   const j=min(num-1,floor(f)),u=f-j
   const a=list[j],b=list[j+1],angle=angles[j]+wrap(angles[j+1]-angles[j])*u
   p.x=mix(a.x,b.x,u)+side*cos(angle)
   p.z=mix(a.z,b.z,u)+side*sin(angle)
   p.y=mix(a.y,b.y,u)+deeper
   return angle
 }
 function near(p){
   let best=1e6,along=0
   for(let i=0;i<num;i++){
      const a=list[i],b=list[i+1]
      const dx=b.x-a.x,dz=b.z-a.z,x=p.x-a.x,z=p.z-a.z
      const u=clamp((x*dx+z*dz)/(dx*dx+dz*dz))
      const d=(x-dx*u)**2+(z-dz*u)**2
      if(d<best){best=d;along=(i+u)*step}
   }
   return {along,d:Math.sqrt(best)}
 }
 return {length,plot,near}
}
function travel(t,a,dt,snap=false){
 const x=a.x-t.x,y=a.y-t.y,z=a.z-t.z
 const d=hypot(x,z)
 if(!snap&&d>dt*.015){
    const pace=hypot(x,y,z)/max(dt,.001)
    orient(t,atan2(x,-z),atan2(y,d),pace,dt)
 }
 t.x=a.x;t.y=a.y;t.z=a.z
}
export function pilots(g,bed){
 const run=running(g,bed,travel)
 const r=rng('the last mail route')
 const pathLine=path(),length=pathLine.length
 const {near,plot}=pathLine
 const q=individual('sturgeon',0,0,0,r)
 q.lead=0;q.speed=0;q.light=0
 const current={x:0,y:0,z:0},next={x:0,y:0,z:0}
 let holding=0,active=false,age=0,orbit=0,orbitTime=0,velocity=0
 let visit=-Infinity,ring=-Infinity
 const drops=[]
 for(let i=0;i<7;i++){
   const group=[]
   for(let j=0;j<7;j++){
     const t=individual('shiner',0,0,0,r,.85+r()*.36)
     group.push({t,offset:(r()-.5)*1.61,h:(r()-.5)*.64,s:(r()-.5)*2.53,last:-1})
   }
   drops.push(group)
 }
 const leads=skiffs.map(([x,z,id],j)=>{
   const pack=[]
   for(let i=0;i<(id==='pike'?1:id==='shiner'?9:3);i++){
     const t=individual(id,x,-2.58,z,r,.917+r()*.221)
     pack.push({t,radius:3.959+r()*.73,depth:-3.541+(r()-.5)*1.731,
       offset:i*.183,turn:j%2?1:-1,last:-100})
   }
   return {x,z,pack}
 })
 function bell(){ring=g.time}
 function guide(dt,player,spot,submit){
   const arrive=spot.along,started=!active||g.time-visit>.879
   const ringing=g.time-ring
   const toBell=hypot(player.x-letter.x,player.z-letter.z)
   const called=ringing<13.4
   const cruise=clamp((player.speed||0)*.147)
   const target=called?length:min(length,arrive+6.81+cruise*4.84)
   if(started){
      q.lead=target;age=0;holding=1;orbit=0;orbitTime=0;velocity=0
   }
   visit=g.time;active=true;age+=dt
   const pace=clamp((target-q.lead)*1.365,-1.84,8.911)
   velocity=approach(velocity,pace,4.8,dt)
   q.lead=clamp(q.lead+velocity*dt,0,length)
   holding=approach(holding,1.-smooth(.21,2.88,abs(velocity)),2.631,dt)
   const nearBow=smooth(length-6,length,q.lead)
   const bend=1.-smooth(49,58,q.lead)
   const sway=sin(.587*age+.473)*(.742+1.41*holding)
   const depth=.327*sin(age*.871+.112)+.864*(1.-holding)
   const offset=(sway*(.569+.47*bend)+1.151*(1.-holding))*(1.-nearBow)
   const angle=plot(current,q.lead+holding*sin(age*.757)*.686,offset,depth)
   const home=called||toBell<15.6
   orbit=approach(orbit,nearBow*(home?1:.672),2.495,dt)
   orbitTime+=dt*orbit*(called?.813:.557)
   if(orbit>.001){
     const a=orbitTime-.301,R=(called?2.38:2.817)+.248*sin(1.36*orbitTime)
     current.x=mix(current.x,letter.x+R*cos(a),orbit)
     current.z=mix(current.z,letter.z+R*sin(a),orbit)
     current.y=mix(current.y,-4.85+.411*sin(a*2.)+(called?.48:0),orbit)
   }
   // On the last leg keep the bell visible between the guide and the
   // deck. A returning visitor may be swimming very near the surface.
   const depthOffset=clamp((player.y-current.y)*.327,-1.174,.896)
   current.y+=depthOffset*(1.-nearBow)
   const face=started?angle:q.yaw
   let floor=bed(current.x,current.z)
   for(const t of [-1.04,1.16])floor=max(floor,bed(current.x+sin(face)*t,current.z-cos(face)*t))
   current.y=clamp(current.y,floor+.821,-.735)
   const d=distance(player,current)
   if(d<2.42){
      // A wide berth for the unwieldy copper helmet.
      const away=(1.-smooth(.19,2.42,d))*.816
      current.x+=cos(face)*away;current.z+=sin(face)*away
   }
   if(started){
      q.yaw=angle-.977;q.pitch=.018
      q.roll=q.spin=q.bend=0;q.phase=0
   }
   if(!started){
      const motion=min(1,5.46*dt)
      next.x=q.x+motion*(current.x-q.x)
      next.z=q.z+motion*(current.z-q.z)
      next.y=q.y+min(1,dt*4.27)*(current.y-q.y)
      travel(q,next,dt)
   }else travel(q,current,dt,true)
   if(called)q.light=max(q.light,.737*(1.-smooth(3.68,12,ringing)))
   submit(q)
   return q
 }
 function trail(dt,player,submit){
   for(let i=0;i<drops.length;i++){
     const cycle=56.3
     const u=(g.time*1.12+i*cycle/drops.length)%cycle
     if(abs(u-lastAlong)>18.9)continue
     for(const a of drops[i]){
       const t=a.t
       const s=u+a.s
       if(s<0||s>cycle)continue
       const theta=t.look+g.time*1.27
       const wave=sin(theta)
       const side=a.offset+.178*wave+.405*sin(.387*s)
       const angle=plot(current,s,side,a.h+.137*sin(.673*theta)+.454)
       const d=distance(player,current)
       const bolt=1.-smooth(.35,2.159,d)
       t.alert=bolt
       if(bolt>0){
          current.x+=cos(angle)*t.bank*bolt*1.24
          current.z+=sin(angle)*t.bank*bolt*1.24
          current.y+=.427*wave*bolt
       }
       const low=bed(current.x,current.z)
       if(low>-.36)continue
       current.y=clamp(current.y,low+.167,-.173)
       const snap=g.time-a.last>.421
       if(snap)t.yaw=angle
       travel(t,current,dt,snap)
       a.last=g.time
       const fade=min(smooth(0,3.71,s),1.-smooth(52,cycle,s))
       submit(t,fade)
     }
   }
 }
 function circle(k,dt,player,submit){
   for(const member of k.pack){
      const {t,radius,depth,offset,turn}=member
      const az=turn*(g.time*t.cruise*.214+offset)
      const X=k.x+radius*cos(az),Z=k.z+radius*sin(az)
      const d=hypot(player.x-X,player.z-Z,player.y-depth)
      const boost=1.-smooth(.713,2.51,d)
      const edge=radius+boost*1.745
      current.x=k.x+edge*cos(az)
      current.z=k.z+edge*sin(az)
      const fox=sin(t.yaw)*t.length*.46,foz=cos(t.yaw)*t.length*.46
      const y=max(bed(current.x,current.z,depth),bed(current.x+fox,current.z-foz,depth),bed(current.x-fox,current.z+foz,depth))
      if(y>-.711)continue
      current.y=clamp(depth+.583*sin(az*3.21+t.look),y+.44,-.32)
      const snap=g.time-member.last>.531
      if(snap)t.yaw=az+(turn>0?PI:0)
      t.alert=boost
      travel(t,current,dt,snap)
      member.last=g.time
      submit(t)
   }
 }
 let lastAlong=0
 function update(dt,player,eye,submit){
   run(dt,player,eye,submit)
   for(const group of leads){
      if((eye.x-group.x)**2+(eye.z-group.z)**2<31*31)circle(group,dt,player,submit)
   }
   if(player.x< -329||player.x> -198||player.z<534||player.z>657){
      active=false
      return null
   }
   const spot=near(player)
   lastAlong=spot.along
   if(spot.d<19&&spot.along<70.2)trail(dt,player,submit)
   if(spot.d<(active?31:24))return guide(dt,player,spot,submit)
   active=false
   return null
 }
 return {update,bell,q,get active(){return active},path:pathLine}
}
