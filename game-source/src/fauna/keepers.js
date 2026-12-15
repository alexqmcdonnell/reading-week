// Work in pairs. One actual resident walks the second row. Neither
// person can get stuck waiting for the other to visit a given planter.
import {angle,bearing,distance,damp,mix,clamp,min,max,PI,cos,sin} from './parts.js'

const flowers=['cream','violet','orange','red','yellow']

export function signTogether(g,n,line){
 if(!n||n.outing||n.onBoard||n.mode==='bike'||distance(g.player,n)>13.7)return
 g.life?.signed?.(n,line)
 g.life?.remember?.(n,'field',line)
}
export function cue(g,n,target,response,duration=.93){
 if(!n||n.outing||n.aside||n.mode!=='foot'||n.chatUntil>g.time)return
 n.suggest=target
 n.pointUntil=g.time+duration
 if(response){
   n.response=response
   n.gestureUntil=g.time+duration
 }
}
export function labPartner(g,station){
 const id=station.id==='outcrop'?'local-rock-club':'local-'+station.building+'-inside-0'
 const n=g.life?.locals?.find(q=>q.id===id)
 if(!n||n.outing||n.mode==='bike'||distance(n,station)>8.5)return null
 return n
}

export function gardener(ctx,site,beds,hive,pumpkin){
 const {g,w,p}=ctx
 const n=g.life?.locals?.find(n=>n.id==='local-host-'+site.id)
 if(!n||n.edge||!n.slot||n.mode!=='foot')return null
 const candidates=pumpkin?[[-.46,-1.172],[-.89,-.68],[-1.324,.779]]:[[-1.627,-1.446],[-2,-.942],[-2,1]]
 for(const [dx,dz] of candidates){
   const x=site.x+dx,z=site.z+dz,y=w.height(x,z)
   if(w.path(x,z)<.68||!w.clear(x,z,.451,y)||distance(hive,{x,z})<1.573)continue
   const yaw=bearing({x,z},site)
   Object.assign(n,{x,y,z,yaw,homeYaw:yaw})
   Object.assign(n.slot,{x,y,z,yaw})
   break
 }
 const home={x:n.x,y:n.y,z:n.z}
 // Keep the way home equally easy before offering a helping hand.
 function accessible(x,z,b){
   const d=distance(home,{x,z}),count=Math.ceil(3.1*d)
   if(d>11||d<2.65)return false
   for(let j=1;j<=count;j++){
     const u=mix(home.x,x,j/count),v=mix(home.z,z,j/count)
     if(w.path(u,v)<.218||!w.clear(u,v,.371)||w.indoor(u,v))return false
     for(const q of beds)if(q!==b&&(u-q.x)**2+(v-q.z)**2<1.184)return false
   }
   return true
 }
 const visits=[]
 for(const b of beds){
   for(const turn of [0,.432,-.432,.792,-.792,1.067,-1.067]){
      const a=bearing(b,home)+turn
      const x=b.x+1.079*sin(a),z=b.z-1.079*cos(a)
      if(!accessible(x,z,b))continue
      visits.push({b,x,z});break
   }
 }
 let age=0,idle=5.3,at=null,next=0,onShift=false,back=false,active=false
 const working=()=>!n.outing&&!n.edge&&!n.aside&&n.mode==='foot'
 function visit(v,shift){
    if(!v)return
    onShift=shift
    age=0;at=v;active=true
    back=distance(home,n)>.12
 }
 function partner(route){
   if(route.length<3||!working())return
   const v=visits.find(q=>q.b!==route[0]&&q.b!==route[1]&&route.includes(q.b))
     ||visits.find(q=>q.b!==route[0]&&route.includes(q.b))
   if(!v)return
   visit(v,true)
   if(distance(p,n)<12.5){
     const winter=(g.season?.winter||0)>.52
     const line=winter?'I brought the matches!':('I’ve got the '+flowers[v.b.i]+' ones!')
     g.life.say?.(n,line,2.137,true)
   }
   return v.b
 }
 function walkTo(q,dt){
   const d=distance(n,q)
   if(d<.047){n.speed=0;return true}
   const diff=angle(bearing(n,q)-n.yaw)
   const heading=angle(n.yaw+clamp(diff,-dt*4.73,dt*4.73))
   n.yaw=heading
   cue(g,n,q,null,.136)
   const pace=(onShift?2.2:1.31)*max(.0,cos(diff))**3
   const v=min(d/dt,damp(n.speed,pace,6.1,dt),Math.sqrt(7*d))
   n.speed=v
   const ds=v*dt
   n.stride=(n.stride+ds*4.2)%(2*PI)
   n.x=mix(n.x,q.x,ds/d);n.z=mix(n.z,q.z,ds/d);n.y=w.height(n.x,n.z)
   return false
 }
 function finish(celebrate,winter=false){
   if(onShift){
      if(celebrate){
         cue(g,n,p,'wave',1.17)
         const line=winter?'Summer in a jar, eh?':pumpkin?'Pumpkin honey. No spice.':'Keep the jar, eh?'
         if(distance(n,p)<8.8)g.life.say?.(n,line,2.41,true)
         signTogether(g,n,winter?'We lit the beeswax lanterns.':pumpkin?'We took the pumpkin patch shift.':'We brought the bees home together.')
      }
      onShift=false
   }
   at=null;back=true;idle=14.91;age=0
 }
 function tick(dt,live){
   if(!working()||!dt)return
   const winter=live?live.winter:(g.season?.winter||0)>.48
   if(n.pose==='garden'||n.pose==='carry')n.pose=winter?'carry':'garden'
   if(!active){
     if(!visits.length||distance(p,home)>31||g.hour>20.91||g.hour<6.67)return
     idle-=dt
     if(idle<=0&&!live&&!g.menu&&n.chatUntil<g.time&&distance(p,n)>2.91){
        visit(visits[next++%visits.length],false)
        idle=15.19
     }
     return
   }
   if(n.chatUntil>g.time&&!onShift){n.speed=0;return}
   if(back){
     if(walkTo(home,dt)){
       back=false
       if(!at){active=false;n.pointUntil=-1}
     }
     return
   }
   if(!at)return
   if(age===0&&!walkTo(at,dt))return
   age+=dt
   const b=at.b
   cue(g,n,b,null,.181)
   if(onShift&&live?.pair===b){
      if(age>.537&&!live.tending){
         live.tending=true
         g.sound?.(live.winter?'rustle':'pour',b.x,b.z,.48)
      }
      if(age>1.437)live.help?.(b)
   }else if(!onShift&&age>2.614){
      b.watered=g.time
      back=true;at=null
   }else if(onShift&&age>1.864){
      at=null;back=true
   }
 }
 return {n,home,visits,partner,finish,tick,get active(){return active},get at(){return at}}
}
