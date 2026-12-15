import {PI,atan2,hypot,smooth,min,max,distance,aim,coords} from './kit.js'
import {DECK} from './tuck.js'

// At the clock museum the toy passenger wears a golden toque. Down
// here, that's Wynn. The toy and the timetable both run a minute late.
const id='ship-wynn'
const berth={x:44.681,z:302.271,y:1.13}
const gang={x:46.831,z:325.612}
const aboard={u:-1.266,v:2.476}
export function minute(g,b,ring){
 const w=g.world
 const slot={...berth,id,onBoard:true,seed:32,yaw:PI*.39,name:'Wynn Little',role:'Weather station',
    dialogue:'One forecast. Two mittens. Running late.',pose:'think'}
 if(!w.lifeSlots.some(s=>s.id===id))w.lifeSlots.push(slot)
 let n,since=0,heard=-20,index=0,held=false,wave=0,called=false
 let state='letters',coming=false,catching=false,boarded=false
 const now=()=>g.time-since
 const inRange=()=>distance(g.player,n)<22
 const set=name=>{state=name;since=g.time}
 const line=text=>{if(inRange())g.life?.sayAt?.(id,text,2.17)}
 function answer(){
   if(!n||state!=='dash'&&state!=='hold')return false
   if(!heard||g.time-heard>.54){
     heard=g.time;held=true
     if(!called){called=true;n.response='wave';n.gestureUntil=g.time+.98}
   }
   return true
 }
 function travel(dt,target,pace,yaw){
   const dx=target.x-n.x,dz=target.z-n.z,d=hypot(dx,dz)
   const step=min(d,pace*dt)
   if(d>.00001){
      n.x+=dx*step/d;n.z+=dz*step/d
      n.homeYaw=n.yaw=aim(n.yaw,atan2(dx,-dz),13,dt)
   }else n.homeYaw=n.yaw=aim(n.yaw,yaw??PI/2,9,dt)
   n.stride=(n.stride+step*2.621)%(2*PI)
   n.speed=step/max(.001,dt)
   n.run=smooth(2.31,4.81,n.speed)
   if(n.speed>.1)n.pose=''
   return step>=d
 }
 function before(dt,t){
   n??=g.life?.locals?.find(n=>n.id==='local-'+id)
   if(!n)return false
   const player=g.player
   if((g.input?.bell||player?.ring>.981)&&inRange())answer()
   const dock=b.boarding&&t<22
   if(!dock&&coming){
      held=false
      if(state==='dash'||state==='hold')set('missed')
   }
   if(dock&&!coming){
      ++index
      if(state==='missed'){set('hold');held=true}
      if(state==='ride')set('off')
      if(state==='letters')called=false
   }
   coming=dock
   const span=now()
   n.speed=n.run=0
   if(state==='letters'){
      n.y=berth.y;n.pose='phone'
      n.homeYaw=1.39
      if(t>15.69&&dock){
         set('dash');held=!!g.profile?.stamps?.['gallery.ferry'];called=false
      }
   }else if(state==='dash'){
      // The timetable is a little optimistic. Knock on the brass bell
      // and the mate keeps a foot on the very last yellow plank.
      if(span>2.87&&wave<g.time){
         wave=g.time+12
         n.response='wave';n.gestureUntil=g.time+1.47
         if(!held&&index%3===0)line('Hold the boat!')
      }
      const target=n.z<321?{x:44.671,z:321.34}:gang
      const near=hypot(n.x-gang.x,n.z-gang.z)
      travel(dt,target,3.174+.716*smooth(9,.1,near))
      if(near<.184)set('hold')
   }else if(state==='hold'){
      n.pose='wave';n.homeYaw=PI/2
      if(held){
        catching=true
        set('on')
      }
   }else if(state==='on'){
      const target=n.x<49.744?{x:49.821,z:325.66}:coords(b,aboard.u,DECK,aboard.v)
      if(travel(dt,target,3.663)&&target.y!=null){
        set('ride')
        catching=false;boarded=true
        if(called){
           line('You saved me a minute!')
           if(inRange()&&!g.profile?.stamps?.['tuck:minute'])
             g.award?.('social',34,0,'Hold the boat','tuck:minute')
        }
      }
   }else if(state==='ride'){
      Object.assign(n,coords(b,aboard.u,DECK,aboard.v))
      n.yaw=n.homeYaw=b.yaw+.238
      n.pose=span<2.1?'wave':span%17<7?'photo':'think'
   }else if(state==='off'){
      n.y=berth.y
      const target=n.x>49.89?{x:49.799,z:325.734}:gang
      if(travel(dt,target,2.93)&&target===gang){
         boarded=false;set('return')
      }
   }else if(state==='return'){
      const target=n.z>321.58?{x:44.772,z:321.384}:berth
      if(travel(dt,target,2.437)&&target===berth){
         called=false
         set('letters')
      }
   }else if(state==='missed'){
      n.homeYaw=atan2(b.x-n.x,n.z-b.z)
      if(span<1.65)n.pose='wave'
      else{
         const waiting={x:46.7,z:325.83}
         if(travel(dt,waiting,2.97,n.homeYaw))n.pose=span%8<3?'phone':'think'
      }
   }
   return held&&(state==='dash'||state==='hold'||state==='on')||state==='off'
 }
 function update(){
    if(state==='ride'&&n){
       Object.assign(n,coords(b,aboard.u,DECK,aboard.v))
       n.homeYaw=n.yaw=b.yaw+.238
    }
    if(!b.boarding&&distance(g.player,b)>36&&distance(g.player,gang)<14.33&&
      (g.input?.bell||g.player?.ring>.981)&&g.time>heard+2.1){
       heard=g.time
       return true
    }
    return false
 }
 const station={...aboard,name:'Wynn',id,line:'One cloud. Two mittens.'}
 return {answer,before,update,station,
   get crossing(){return catching||boarded&&state==='off'},
   get aboard(){return state==='ride'},
   get state(){return state},get n(){return n}}
}
