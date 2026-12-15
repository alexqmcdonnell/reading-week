import * as T from '../vendor/three.module.js'
import {clamp,smooth,mix} from '../shore.js'
import {sceneKit,choice,ink,gold,brick,sky,oat,wood} from './set.js'
const {min,max,atan,exp,PI,sin,cos,abs}=Math
// The figure slides and wings all belong to the actual theatre. Between shows
// the stagehands run their own little loop, including the curtain calls.
export function theatre({g,c,a,s,camera,reward,finish}){
 const k=sceneKit(g,s,{...s.target,y:s.y}),r=g.rooms.show
 const {box,round,paint}=k
 const shine=paint('#fff8bf',true),brass=paint('#ffc128',true)
 a.flippers=true
 Object.assign(r,{open:0,boat:.49,moon:0,bird:0})
 const line=new T.Group()
 k.group.add(line)
 const star=new T.Shape()
 for(let n=0;n<=10;n++){
   const h=PI*.5+PI*n/5,u=n%2?.093:.241
   star[n?'lineTo':'moveTo'](cos(h)*u,sin(h)*u)
 }
 const flat=k.keep(new T.ShapeGeometry(star))
 const spangle=k.mesh(flat,brass,0,0,0,line)
 const highlight=k.mesh(flat,shine,0,0,.012,line)
 highlight.scale.setScalar(.6)
 const tail=[]
 for(let j=0;j<4;j++)tail.push(round(0,0,-.51,.045,.043,.028,j%2?shine:brass))
 const spots=[.17,.81,.43,.91,.25,.64,.07,.77,.34,.94,.5]
 const lamps=[]
 for(let i=0;i<5;i++){
   const h=(i-2)*.508
   box(h,.158,.05,.378,.184,.204,wood)
   lamps.push(round(h,.221,.14,.154,.147,.134,ink))
 }
 const wake=box(.03,.855,-.631,1.23,.043,.069,brass)
 const wing=paint('#fffaf0',true)
 const curtain=()=>{r.open=null;k.dispose()}
 let t=0,j=0,v=0,timer=0,hit=0,dir=0,push=0,drop=false,done=0,released=.1,last=0
 function update(dt){
   t+=dt;timer+=dt;push-=dt
   r.open=smooth(0,1.08,t)
   const wish=g.input.x||+!!g.input.secondHeld-+!!g.input.actionHeld||(push>0?dir:0)
   v+=((wish||0)*.699-v)*(1-exp(-11.4*dt))
   r.boat=clamp(r.boat+v*dt)
   r.moon=mix(r.moon,hit/5,1-exp(-3.6*dt))
   wake.position.x=-3.5+r.boat*7
   wake.position.y=.877+.048*sin(g.time*3.36)
   if(done){
     line.visible=wake.visible=false
     r.bird=clamp(r.bird+dt*.44);r.boat=clamp(r.boat+dt*.265)
     for(const el of tail)el.visible=false
     return
   }
   const next=spots[j],end=1-next
   if(!drop){
     const u=smooth(0,j===0?1.72:.77,timer)
     r.bird=mix(last,end,u)
     if(u>.999){drop=true;timer=0;released=1.844+.433*sin(r.bird*PI)}
   }
   const h=drop?released-1.144*timer*timer:1.837+.434*sin(PI*r.bird)+.052*sin(g.time*4.91)
   line.position.set(3.5-7*r.bird,h,-.5)
   line.rotation.z=sin(t*4.7)*.233+timer*(drop?2.612:.31)
   line.visible=!drop||timer<1.08
   wake.material=abs(next-r.boat)<.121?wing:brass
   tail.forEach((o,i)=>{
    o.visible=line.visible&&drop
    o.position.set(line.position.x+.063*sin(t*12+i*2),h+.23+i*.102,-.532)
    o.scale.setScalar(.042-i*.008)
   })
   if(drop&&h<.922){
     const got=abs(next-r.boat)<.121
     if(got){
       lamps[hit++].material=brass;g.sound('ivory'+(hit%4+1))
       const pt=k.spot(line.position.x,1,-.22)
       g.fx('stars',pt.x,pt.y,pt.z)
     }else g.sound('sink')
     j++;last=r.bird;drop=false;timer=0
     if(hit>=5){
        done=t;g.sound('clap')
        const best=g.profile.records.starBoat
        if(!best||best>j)g.profile.records.starBoat=j
        reward('art',61,7,j===5?'A perfect opening night':'The Star Fisher · curtain call',null,j===5?26:14)
        finish(2.98)
     }else if(j===spots.length){
        done=t;g.notice('A nice rehearsal, eh?');finish(1.52)
     }
   }
   a.brief={title:'The Star Fisher',sub:'Catch stars in the boat',stat:hit+' / 5'}
 }
 function steer(x){dir=x;push=.147}
 return {state:r,update,controls(){return [choice('Port','arrow',()=>steer(-1)),choice('Starboard','arrow',()=>steer(1))]},
  camera(){
   const d=c.aspect<1?10.74:8.16
   const v=max(5.75,10.11/(c.aspect*(c.aspect<1?.83:.857)))
   camera(k.spot(0,2.56,d),k.spot(0,1.52,-.73),2*atan(v/(2*(d+.55)))*180/PI)
  },dispose:curtain}
}
