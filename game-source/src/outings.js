import {edition} from './press/editions.js'
import {stands} from './press/tins.js'
import {broadsheet} from './press/fold.js'
import {glide} from './press/flight.js'
import {refold} from './press/refold.js'
import {clamp,smooth} from './shore.js'
const {sin,cos,hypot,abs,max,min,PI}=Math
// A guide should land once the equipment can actually be used. A
// neighbour waving through a doorway does not count as an arrival.
const use={
  sky:'astro-starPlate',kitchen:'mugs-barista',photo:'frame-union-portrait',
  hike:'field-climber-knots',art:'chalk',sport:'west-hoops',wild:'field-outcrop',
  music:'pavilion-duet',paddle:'canoe:boats',jump:'swoop'
}
const near=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export function outings(g){
 const w=g.world,p=g.player,stand=stands(g),deck=edition(g)
 let paper=null,glider=null,reading=null,route=null,draft=null,folding=-1
 let at=0,choice=0,slide=0,cool=-1,track=null,wait=0,pan=null
 const api={...deck,sites:stand.sites,offer,before,update,open,available,fold,flip,clear,stationery,resume,approach,
   get composing(){return !!(reading||draft)},get aiming(){return route&&use[route.q.key]},get hand(){return paper},get key(){return (reading?.[choice]||route?.q)?.key}}
 function available(){
   return !g.activity&&!g.cinema&&!p.airborneRoof&&p.grounded&&(p.mode==='foot'||p.mode==='bike')&&!g.glider?.flying
 }
 function clear(){
   if(g.nav&&(g.nav===route?.nav||g.nav===draft?.prior?.nav))g.nav=null
   glider?.hide();pan=null
   route=reading=draft=null;folding=-1
   if(p.gesture==='hands'||p.gesture==='throw'){p.gesture='';p.gestureEnd=0}
 }
 // Use the same real sheet for cards, invitations and their folded guide.
 // Reading a new one suspends its predecessor. Keep the path (including
 // which doorway we just reached), and a recipe for reprinting the page.
 // There is no second high-resolution canvas or GPU texture to keep live.
 function restore(ticket){
    if(!ticket||ticket!==draft)return false
    const {prior,pose}=ticket
    draft=reading=pan=null;folding=-1
    paper.hide()
    // A new map marker or an explicit clear during reading takes priority.
    if(!prior||g.nav!==prior.nav)return false
    route=prior
    prior.print?.(paper)
    paper.sheet.position.copy(pose.position)
    paper.sheet.quaternion.copy(pose.quaternion)
    paper.sheet.scale.copy(pose.scale)
    prior.waking=null;prior.at=g.time
    glider.begin()
    return true
 }
 function stationery(){
    if(!paper){paper=broadsheet(g);glider=glide(g,paper)}
    const prior=route?.arrival<0&&g.nav===route.nav?route:null
    const {position,quaternion,scale}=paper.sheet
    const pose=prior&&{position:position.clone(),quaternion:quaternion.clone(),scale:scale.clone()}
    glider.hide();route=reading=pan=null;folding=-1
    const ticket={paper,prior,pose,restore:()=>restore(ticket),send(dest,print){
       if(ticket!==draft||!dest||!Number.isFinite(dest.x+dest.z))return false
       draft=null
       const q={title:dest.name||'An invitation',mark:dest,dest,key:'letter'}
       route={q,print,at:g.time,part:0,arrival:-1}
       set(route,dest,0)
       g.signs?.plan()
       glider.begin()
       return true
    }}
    return draft=ticket
 }
 function change(){
    const q=reading[choice]
    const args=[q,deck.distance(q),p.badges?.length||0,choice+1,reading.length]
    draft.print=page=>page.print(...args)
    draft.print(paper)
    g.sound('page')
 }
 function stop(){
   if(reading)restore(draft)
   cool=g.time+.48
   if(p.gesture==='hands'||p.gesture==='throw'){p.gesture='';p.gestureEnd=0}
 }
 function open(s=stand.sites[0],key=null){
   if(!available())return false
   const pile=deck.sorted(s||p)
   const i=key?pile.findIndex(a=>a.key===key):0
   if(i===-1||!pile.length)return false
   if(!g.begin({id:'outings',page:flip,exclusive:true,freeze:true,noLook:true,noMove:true,noJump:true,stop}))return false
   stationery()
   choice=i;reading=pile;at=g.time;slide=0;track=null;wait=0
   if(p.mode==='foot'){p.gesture='hands';p.gestureEnd=g.time+180}
   p.speed=p.vx=p.vz=0
   change()
   return true
 }
 function flip(step=1){
   if(!reading||folding>=0||g.time<wait)return
   choice=(choice+step+reading.length)%reading.length;wait=g.time+.185
   slide=step;change()
 }
 // If the procession is underway, send the sheet after an actual rider.
 // A friend can be elsewhere, or walking after lending you their bicycle.
 function recipient(q){
    if(q.key==='social'){
      const bird=g.life.geese.find(n=>n.dean)
      if(bird&&!bird.flock.flight)return bird
    }
    const ride=g.life.ride
    if(q.key==='pedal'&&(ride?.active||ride?.queued)){
       let nearest=null,d=Infinity
       for(const n of ride.riders){
         if(n.lent||n.outing||!ride.queued&&n.s>=n.limit-.01)continue
         const r=near(n,p)
         if(r<d){nearest=n;d=r}
       }
       if(nearest)return nearest
    }
    return q.dest
 }
 function fold(){
    if(!reading||folding>=0)return
    folding=g.time;slide=0
    const q=reading[choice]
    const a=q.station&&w.indoor(p.x,p.z)?.id===q.mark.id?q.station:recipient(q)
    const path=g.signs.itinerary(p,a)
    let x=a.x,z=a.z
    for(let i=1;i<path.length;i++){
      const [left,top]=path[i]
      if(hypot(left-p.x,top-p.z)>3.73){x=left;z=top;break}
    }
    if(hypot(x-p.x,z-p.z)>.66){
       const diff=Math.atan2(x-p.x,p.z-z)-g.view.yaw
       const yaw=Math.atan2(sin(diff),cos(diff))
       pan={yaw,start:g.view.yaw,pitch:g.view.pitch,duration:.69+abs(yaw)*.125,t:0}
    }
    g.sound('page')
    if(p.mode==='foot')p.gesture='throw'
 }
 function set(a,dest,part){
   const q=a.q
   const nav={x:dest.x,z:dest.z,id:q.mark.id,name:q.title,guide:true,outing:q.key,passDoor:part===1}
   a.part=part;g.nav=a.nav=nav
 }
 function fly(){
   const q=reading[choice]
   const print=draft.print
   reading=draft=null;folding=-1
   g.finish();g.sound('page');g.sound('stamp')
   depart(q,print)
 }
 function depart(q,print,again=false,stowed=false){
   route={q,print,at:g.time,part:0,arrival:-1}
   if(q.key==='pedal'&&!stowed)g.life.ride?.request?.()
   const inside=!p.airborneRoof&&w.indoor(p.x,p.z)
   if(q.station&&q.mark.id===inside?.id)set(route,q.station,2)
   else set(route,recipient(q),0)
   g.signs?.plan()
   if(again)route.waking=refold(g,paper,stowed)
   else glider.begin()
 }
 function resume(key,id,stowed=false){
   if(key&&id)return
   const letter=id&&g.friends?.mail?.reprint(id)
   const q=key?deck.offers.get(key):letter&&{key:'letter',title:letter.goal.name,mark:letter.goal,dest:letter.goal}
   if(!q)return
   const pile=deck.sorted(p),slot=pile.indexOf(q)
   if(!letter&&slot<0)return
   stationery()
   draft=null
   const print=letter?.print||((page)=>page.print(q,deck.distance(q),p.badges?.length||0,slot+1,pile.length))
   print(paper)
   depart(q,print,true,stowed)
 }
 function approach(left){
   route?.waking?.approach(left)
 }
 function aim(dt){
   const v=route,q=v.q
   if(v.arrival<0){
     if(g.nav!==v.nav){route=null;glider.hide();return}
     if(g.loonlight?.riding||g.orbit?.riding){
       // Keep the invitation in the bag for the way back. The sheet
       // might be taking off on its own again from quite a height.
       if(!v.stowed){glider.hide();v.stowed=true}
       return
     }
     if(v.stowed){v.stowed=false;v.waking=refold(g,paper,true)}
     const ride=q.key==='pedal'&&g.life.ride
     if((ride||q.key==='social')&&g.time>=(v.refresh||0)){
       const n=recipient(q)
       if(n!==q.dest&&near(n,v.nav)>1.85){
         v.nav.x=n.x;v.nav.z=n.z
         g.signs?.plan()
       }
       v.refresh=g.time+.28
     }
     const building=q.station&&w.byId.get(q.mark.id)
     const high=g.glider?.flying||p.airborneRoof
     const entered=building&&!high&&w.indoor(p.x,p.z)===building
     if(q.station&&entered&&v.part!==2){
       set(v,q.station,2)
     }else if(q.station&&!high&&near(p,v.nav)<3.19&&v.part===0){
       const door=building?.portals?.[0]
       if(door){
          set(v,{x:door.x-.93*sin(door.yaw),z:door.z+.93*cos(door.yaw)},1)
          if(p.mode==='bike')g.notice(g.touch?'Hop off to follow inside':g.pad?'RB · Hop off to follow inside':'G · Hop off to follow inside',2.61)
       }else set(v,q.station,2)
     }
     if(v.part===1&&near(p,v.nav)<.7)set(v,q.station,2)
     if(v.part!==0&&(high||!entered&&near(p,v.nav)>19))set(v,q.dest,0)
     const gap=near(p,v.nav)
     const action=use[q.key]
     // Keep a moving cyclist moving. Someone arriving on foot can line
     // up with the club bike at the same spot.
     const rolling=q.key==='jump'&&p.mode==='bike'&&p.speed>4
     const close=action&&!rolling?gap<.74||g.lastOffer?.id===action&&gap<3.32:
       gap<(q.key==='flight'?2.35:3.7)
     const found=ride&&(ride.queued>0||ride.active&&!ride.done)?ride.joined:
       (!q.station||v.part===2&&entered)&&close
     if(found&&!high){
        g.nav=null
        v.arrival=g.time
        g.sound('discover')
        const {x,z}=v.nav
        if(!g.activity)g.fx('stars',x,w.height(x,z)+1.66,z)
     }
   }
   if(v.waking){
     if(v.arrival<0&&!v.waking.ready(dt))return
     v.waking=null;v.at=g.time
     glider.begin()
   }
   const end=v.arrival<0?0:g.time-v.arrival
   if(end>1.5){route=null;glider.hide();return}
   glider.fly(dt,v.nav,g.time-v.at,end)
 }
 function before(dt){
   if(!pan)return
   if(!reading&&(!route||route.nav!==g.nav||g.input.x||g.input.z||abs(g.input.lookX||0)+abs(g.input.lookY||0)>.001)){pan=null;return}
   pan.t+=dt
   const h=smooth(.036,pan.duration,pan.t)
   g.view.yaw=pan.start+pan.yaw*h
   g.view.pitch=pan.pitch+(-.118-pan.pitch)*h
   if(pan.t>=pan.duration)pan=null
 }
 function update(dt){
   stand.update()
   if(reading){
     if(g.activity?.id!=='outings'){restore(draft);return}
     const d=g.time-at
     if(folding<0&&abs(g.input.x)>.45){
       if(!track)flip(Math.sign(g.input.x))
       track=true
     }else track=false
     slide*=Math.exp(-18*dt)
     const f=folding<0?0:(g.time-folding)/.724
     paper.display(d,smooth(0,1,f),smooth(0,.37,d+.06),slide)
     if(f>=1)fly()
   }else if(route)aim(dt)
 }
 function offer(){
   if(reading&&g.activity?.id==='outings'){
     if(folding<0)g.offer({priority:99,id:'fold',label:'Fold & fly',icon:'plane',run:fold,
       secondary:{label:'Next card',icon:'book',run:()=>flip()}})
     return
   }
   if(!available()||g.time<cool||p.speed>5.6)return
   for(const s of stand.sites){
     const d=near(p,s)
     if(d<2.86)g.offer({id:s.id,x:s.x,y:s.y+1.275,z:s.z,r:2.84,through:true,
       priority:12,label:'Pick an outing',icon:'plane',run:()=>open(s)})
   }
 }
 return api
}

