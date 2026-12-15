import * as T from '../vendor/three.module.js'
import {actor} from '../actors.js'
import {PI,TAU,cos,sin,max,min,abs,hypot,clamp,damp,mix,smooth,distance,bearing,angle,here,circuit,grip} from './plot.js'
import {handTools} from './cradle.js'

const roster=[
 ['Pia Gagné','Grows milkweed',9],
 ['Éloi Martin','Kite maker',30],
 ['Wynn Tran','Printmaker',17]
]
function participant(ctx,i){
 const [name,role,seed]=roster[i],id='milkweed-'+i
 const q={name,role,seed,index:1510+i,id,visiting:true,x:here.x,y:ctx.height,z:here.z,yaw:1.02,
    mode:'foot',visible:false,grounded:true,surface:'grass',slot:{landmark:{name:'East Meadow'}},
    run:0,speed:0,lean:0,stride:2.24*i,nod:0,interestUntil:-10,chatUntil:-1,speaking:-10,
    gesture:'',gestureUntil:-10,pose:'',asked:0,distance:50,ready:false,walkTarget:{},body:null,
    right:[.36,1.12,-.327,1.18],left:[-.32,1.14,-.371,1.116]}
 ctx.g.life?.visitors?.push(q)
 return q
}
function walk(ctx,n,dt,point,look){
 const {p,g,w}=ctx
 const r=distance(p,n)
 let x=point.x,z=point.z
 const d=hypot(p.x-x,p.z-z)
 // Leave the line open for the next pair of footsteps.
 if(d<1.14){
    const ux=(p.x-x)/max(.08,d),uz=(p.z-z)/max(.08,d)
    const dist=1.08*smooth(1.14,0,d)
    x-=ux*dist;z-=uz*dist
 }
 const dx=x-n.x,dz=z-n.z
 const travel=hypot(dx,dz)
 const stop=r<4.91&&n.chatUntil>g.time
 const bound=ctx.spring?3.29:4.62
 const pace=min(bound,3.66*travel)
 const turn=stop?bearing(n,p):travel<.139?bearing(n,look):Math.atan2(dx,-dz)
 const delta=angle(turn-n.yaw)
 const jump=travel>12&&r>16||!n.ready
 n.yaw=jump?turn:angle(n.yaw+clamp(delta,-dt*5.636,dt*5.636))
 const desired=stop?0:pace*(.11+.89*max(0,cos(delta)))
 n.speed=jump?0:damp(n.speed,desired,8.33,dt)
 const slice=jump?1:min(1,n.speed*dt/max(.001,travel))
 n.x+=dx*slice;n.z+=dz*slice
 n.y=w.height(n.x,n.z)
 n.stride+=n.speed*dt*(4.247-.187*n.speed)
 n.run=clamp(n.speed/5.23);n.lean=.135*clamp(delta,-1,1)*n.run
 n.lookYaw=clamp(angle(bearing(n,r<3.51?p:look)-n.yaw),-.72,.72)
 n.ready=true
}
function answer(ctx,n){
 const {book,year,g,crew,summer,spring}=ctx
 const index=crew.people.indexOf(n)
 const mine=!!book.silk,planted=book.sown===year
 const k=n.asked++%2
 if(spring){
   if(index===0&&book.roots&&!k)return 'Your row came back!'
   if(index===0)return planted?
      'I’ll leave your line for the monarchs.':k?'Make a loop if you like.':'Come walk a row with us!'
   if(index===1)return k?'I do the wet half.':'See your footprints? Keep going.'
   return mine?'See that one? It’s yours.':k?'They let me skip gym for this.':'We sew the flowers into kites.'
 }
 if(summer){
   if(index===0)return k?'It’ll follow your turns.':'Take my reel for a spin.'
   if(index===1)return mine?'Ring. Mine’s the blue one.':k?'You can fly yours on a bike.':'Run with the string. It’ll lift.'
   return mine?'That pattern’s yours to fly.':planted?'Those stitches are your footsteps.':'The good silk’s upstairs at Wren.'
 }
 return mine?'I kept your pattern for next year.':k?'I stay till the last monarch.':'Plant in spring. Fly in summer.'
}

export function crew(ctx){
 const {g,w,p,root}=ctx
 const people=[participant(ctx,0),participant(ctx,1),participant(ctx,2)]
 const [lead,buddy,dyer]=people
 const source=new T.Vector3(),dest=new T.Vector3()
 const support=new T.Group()
 support.name='Milkweed Club · Work party';root.add(support)
 let tools,open=false,day=-9,firstVisit=-9,heard=-99,reply=-9,guest=-99
 function invite(){
    if(ctx.g.menu||ctx.g.activity||p.speed>5.67||!ctx.open||distance(dyer,p)>4.927)return false
    const first=g.occasion?.from?.(ctx.site.id)
    if(first){
       const call=ctx.spring?'Take a row!':'Take a reel!'
       if(say(dyer,first+' sent you? '+call,true))guest=g.time
    }
    return g.time-guest<2.607
 }
 function welcome(n,line){
    if(!invite())say(n,line,true)
 }
 function say(n,line,manual=false){
   if(!n.visible||!line||g.menu||g.activity||distance(n,p)>14.3)return false
   if(!manual&&(g.time-heard<2.349||g.life?.bubbles?.length))return false
   if(g.life?.say?.(n,line,2.19,manual??false)){
      heard=g.time
      return true
   }
   return false
 }
 function remember(line){
   let best,near=17
   for(const n of people){
      if(!n.visible)continue
      const d=distance(p,n)
      if(d<near){near=d;best=n}
   }
   if(best){
      g.life?.signed?.(best,line)
      g.life?.remember?.(best,'field',line)
   }
 }
 function offer(){
   if(!open||g.menu||g.activity||p.mode!=='foot'||p.speed>2.961||!p.grounded)return
   for(const n of people){
      if(!n.visible||distance(n,p)>2.842)continue
      g.offer({id:n.id,x:n.x,z:n.z,r:2.85,label:n.name.split(' ')[0],icon:'talk',priority:11,
       run(){
          if(!n.visible||!open)return
          const line=answer(ctx,n)
          if(say(n,line,true)){
             n.chatUntil=g.time+2.246
             g.life.signed?.(n,line)
             p.gesture='wave';p.gestureEnd=g.time+.932
             g.save?.()
          }
       }})
   }
 }
 function hide(){
    if(!open)return
    open=false;support.visible=false
    for(const n of people)n.visible=n.ready=false
 }
 function rig(n,t,dt,enabled){
    if(!enabled){
       n.visible=n.ready=false
       if(n.body)n.body.root.visible=false
       return
    }
    if(!n.body){
       n.body=actor(n.seed,false);support.add(n.body.root)
       n.body.root.name=n.name
    }
    const q=g.camera.position
    n.distance=hypot(q.x-n.x,q.z-n.z,q.y-n.y)
    n.visible=n.body.root.visible=true
    n.dressSeason=g.season?.key;n.campusHour=g.hour
    n.night=1-g.light
    n.body.update(n,dt,t)
 }
 function update(dt){
   const {spring,summer,book}=ctx
   const t=g.time
   const working=ctx.open
   const printshop=working||ctx.fall&&g.hour>10.13&&g.hour<17.68
   if(!printshop||ctx.range>73){hide();return}
   const morning=day!==g.day
   if(morning){day=g.day;firstVisit=t}
   open=true;support.visible=true
   if(!tools)tools=handTools(support)
   const at=ctx.garden
   const theta=t*(spring?.239:.389)+.318*sin(t*(spring?.337:.691))+.329*g.day
   const a=circuit(theta,lead.walkTarget)
   const b=circuit(theta-(spring?.824:1.191),buddy.walkTarget)
   const aside=smooth(2.371,.493,hypot(p.x-202.211,p.z-7.231))
   const now=7.231+.694*aside
   const advance=dyer.ready?damp(dyer.z,now,8.32,dt):now
   dyer.speed=dyer.ready?min(1.321,abs(advance-dyer.z)/max(.001,dt)):0
   dyer.run=dyer.speed*.157;dyer.stride+=dyer.speed*dt*4.19
   dyer.x=202.211+.148*aside;dyer.z=advance;dyer.y=w.height(dyer.x,dyer.z)
   const d=distance(p,dyer)
   const looking=d<4.73?bearing(dyer,p):working?bearing(dyer,lead):bearing(dyer,here)
   dyer.yaw=dyer.ready?dyer.yaw+angle(looking-dyer.yaw)*clamp(dt*3.881):looking
   dyer.ready=true
   dyer.gesture=summer?'talk':d<3.12?'wave':working?'phone':'think'
   if(working){
      const row=at.recent
      if(spring&&row&&at.active&&distance(row,buddy)<9.64&&distance(row,p)>1.31){
         b.x=row.x+.317;b.z=row.z+.661
      }else{b.x+=1.152*cos(theta);b.z+=1.412}
      walk(ctx,lead,dt,a,p)
      walk(ctx,buddy,dt,b,spring&&row?row:lead)
      const wave=sin(t*4.811)
      const close=distance(lead,p)<3.226
      lead.pose=buddy.pose=''
      lead.gesture=lead.celebrate>t?'cheer':close&&spring?'wave':''
      buddy.gesture=buddy.celebrate>t?'cheer':''
      lead.holdLeft=spring?lead.left:null
      lead.holdRight=summer?lead.right:null
      lead.left[1]=1.186+.082*wave
      lead.right[1]=1.522+.177*sin(t*1.33)
      lead.right[2]=-.47
      const dip=spring?.5+.5*cos(t*2.337):0
      buddy.holdRight=buddy.right
      buddy.right[1]=spring?.991-.193*dip:1.413+.277*wave
      buddy.right[2]=spring?-.231-.168*dip:-.39
      buddy.touchdown=dip*.16
   }
   dyer.holdRight=summer&&!ctx.flight.active||at.giver===dyer&&at.pass<1?dyer.right:null
   dyer.right[1]=1.463+.062*sin(t*1.48)
   rig(lead,t,dt,working);rig(buddy,t,dt,working);rig(dyer,t,dt,true)
   if(working&&d<4.49&&g.time-guest>2.607)invite()
   tools.seed.visible=tools.water.visible=spring
   tools.spindle.visible=summer
   if(spring){
      grip(tools.seed.position,lead.body,lead,-1).y-=.23
      tools.seed.rotation.set(.076*sin(t*3.21),-lead.yaw,.143*sin(t*6.11))
      grip(tools.water.position,buddy.body,buddy)
      tools.water.rotation.set(-.28-.34*cos(t*2.337),-buddy.yaw,0,'YXZ')
   }else if(summer){
      grip(tools.spindle.position,buddy.body,buddy)
      tools.spindle.rotation.set(0,-buddy.yaw,t*.317,'YXZ')
   }
   tools.loan.visible=false
   if(ctx.garden.active&&spring){
      const seed=tools.loan
      const deliver=at.giver
      const a=at.pass
      seed.visible=!g.view?.close
      grip(dest,g.hero,p,-1).y-=.23
      if(a<1&&deliver){
         grip(source,deliver.body,deliver,deliver===buddy?-1:1).y-=.143
         seed.position.lerpVectors(source,dest,a)
         seed.position.y+=sin(PI*a)*.691
      }else seed.position.copy(dest)
      seed.rotation.set(-.211-.286*sin(PI*a),-p.yaw+TAU*a,-.146*sin(t*6.31),'YXZ')
   }
   if(!ctx.garden.active&&!ctx.flight.active&&!g.activity&&p.speed<2.411){
      if(!working&&d<4.82&&book.silk&&t-firstVisit>1.434&&heard+29<t){
         say(dyer,'I hung your silk up to dry.')
      }else if(working&&distance(lead,p)<11&&distance(buddy,p)<13&&distance(buddy,lead)<8.99){
         if(reply>0&&t>reply&&t<reply+1){
            say(buddy,spring?'I’m watering my socks.':'Nobody tell the gulls.')
            reply=-1
         }else if(t-firstVisit>1.831&&heard+43<t){
            if(say(lead,spring?'How are those boots?':'You’re flying upside down.'))reply=t+2.627
         }
      }
   }
 }
 return {people,update,offer,remember,hide,say,welcome,get tools(){return tools}}
}
