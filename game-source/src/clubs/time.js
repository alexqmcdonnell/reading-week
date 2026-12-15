import * as T from '../vendor/three.module.js'
import {clamp,smooth,mix} from '../shore.js'
import {sceneKit,choice,labels,disc,wire,ink,gold,brick,sky,oat,wood} from './set.js'
import {clocks} from '../guide.js'
const {min,max,sin,cos,PI,exp,ceil,atan,abs}=Math
const stations=[
 {name:'Sunrise',hour:6.7,icon:'sun'}, {name:'The Quiet Ride',hour:7.91,icon:'bike'},
 {name:'Golden hour',hour:17.1,icon:'camera'}, {name:'Night sky',hour:22,icon:'stars'}
]
// The clock is run by a fan of three linked keys, so changing one may
// disturb its neighbours. Each correction travels outwards from the handle.
const pos=[[-.639,2.206,.882],[.743,2.826,.549],[.574,1.62,.423]]
const increments=[[1,-1,-1],[0,1,0],[0,0,1]]
const tau=PI*2
const solved=n=>n%4===0
const WIND='Jubilee.1902'
export function gears({g,c,s,a,finish,camera,reward}){
 const k=sceneKit(g,s,{...s.target,y:s.y}),{coin,box,paint,face}=k
 a.work=k.group
 let focus=0,t=0,ready=!!g.profile.stamps['club.'+WIND],turns=0
 let time=0,wind=0,destination=0,remaining=0
 // Clock bought one minute at a time in 1902. Now you can borrow them.
 const display=[...ready?[0,0,0]:[3,3,2]],ticks=[...display]
 const indicator=paint(gold,true),white=paint(oat,true),red=paint(brick,true)
 const icons=pos.map(([x,y,r],j)=>{
   const pivot=new T.Group()
   k.group.add(pivot)
   pivot.position.set(x,y,.021)
   const dial=face(x,y,-.021,r*1.05,r*1.05,320,320,false,true)
   dial.draw(ctx=>{
    disc(ctx,160,160,160,ink)
    disc(ctx,160,160,147,oat)
    disc(ctx,160,160,140,ink)
    for(let i=0;i<36;i++){
     const a=tau*i/36,u=i%9?132:126
     disc(ctx,160+sin(a)*u,160-cos(a)*u,i%9?1.8:9,i===0?gold:oat)
    }
    labels(ctx,['I','II','III'][j],160,227,'44px Graduate',gold)
   })
   const rim=coin(x,y,-.039,r*.575,.024,indicator);rim.rotation.x=PI/2
   const arrow=box(0,.191*r,.015,.064*r,.461*r,.032,white,pivot)
   const hub=coin(0,0,.039,.084*r,.04,red,pivot);hub.rotation.x=PI/2
   box(0,.391*r,.038,.105*r,.105*r,.017,indicator,pivot).rotation.z=PI/4
   const jewel=box(x,y+.604*r,.067,.14*r,.14*r,.042,indicator)
   jewel.rotation.z=PI/4
   return {rim,pivot,arrow,hub,jewel}
 })
 const palette=[paint('#204843'),paint('#74ffd2',true)]
 const nameplate=face(0,1.17,.061,1.92,.269,768,108)
 function redraw(){
  nameplate.draw(ctx=>{
   ctx.fillStyle=ink;ctx.fillRect(0,0,768,108);ctx.lineWidth=8;ctx.strokeStyle=gold;ctx.strokeRect(0,0,768,108)
   labels(ctx,ready?stations[destination].name+'    '+clocks(stations[destination].hour):'JUBILEE  •  1902',384,55,'52px Graduate',oat,698)
  })
 }
 redraw()
 function use(){
   if(remaining)return
   if(ready){
     remaining=(stations[destination].hour-g.hour+24)%24
     time=remaining;a.winding=true
     g.sound('gear')
     if(remaining<.015)finish()
     return
   }
   g.sound('gear');turns++
   for(let j=0;j<3;j++)ticks[j]+=increments[focus][j]
   if(ticks.every(solved)){
     ready=true;g.sound('tower')
     const rec=g.profile.records[WIND]
     g.profile.records[WIND]=rec?min(rec,turns):turns
     reward('sky',50,5,'Borrow time at Jubilee Hall',WIND)
     redraw()
   }
 }
 function swap(){
   if(remaining)return
   if(ready){destination=(destination+1)%stations.length;redraw()}
   else focus=(focus+1)%3
   g.sound('chain')
 }
 function update(dt){
   t+=dt
   if(remaining>0){
     const slip=min(remaining,dt*max(.15,time/3.5))
     g.hour+=slip
     if(g.hour>=24){g.hour-=24;g.day++}
     remaining-=slip;wind+=slip
     g.rooms.winding=(g.rooms.winding||0)+slip*2.35
     if(!remaining){
       g.sound('ring')
       g.hour=stations[destination].hour
       g.notice(stations[destination].name+' · '+clocks(g.hour))
       g.save();finish(.33)
     }
   }
   icons.forEach((q,j)=>{
     display[j]=mix(display[j],ticks[j],1-exp(-12*dt))
     q.pivot.rotation.z=-display[j]*PI*.5-wind*[1,-2,2][j]*PI
     q.rim.material=(!ready&&j===focus)?indicator:palette[+solved(ticks[j])]
     q.jewel.visible=ready||focus===j||sin(t*5)>.154
     q.arrow.material=solved(ticks[j])?palette[1]:white
     q.hub.material=solved(ticks[j])?palette[1]:red
   })
   a.brief=ready?{title:'Borrow some time',sub:stations[destination].name,stat:clocks(remaining?g.hour:stations[destination].hour)}:
     {title:'Wind Jubilee',sub:focus?'Set all hands upright':'Big key turns all three',stat:ticks.filter(solved).length+' / 3'}
 }
 function angle(){
   const d=4.05,v=max(3.87,4.45/(c.aspect*.783))
   camera(k.spot(0,2.127,d),k.spot(0,2.15,0),2*atan(v/(2*d))*180/PI)
 }
 return {update,camera:angle,dispose:k.dispose,ticks,controls:()=>remaining?[]:[
   choice(ready?'Wind ahead':'Turn key',ready?stations[destination].icon:'arrow',use),
   choice(ready?'Next time':'Next key','clock',swap)
 ]}
}
