import {clamp,mix} from '../../shore.js'
import {signature} from '../../actors/embroidery.js'
import {crema} from './crema.js'
import {features,shapes} from './cocoa.js'
import {service,cupX,cupZ,radius,surface} from './service.js'
import {savePrint} from './wall.js'
const {max,min,hypot,sin,cos}=Math

function requested(g,venue,round,song){
 const notes=g.profile.notes
 if(song&&(!notes?.steamPip||round%11===8))return 8
 const menu=venue==='owl'?[3,7,2,1,6,0,5,4]:venue==='market'?[6,1,0,4,5,2,7,3]:[0,1,2,3,4,5,6,7]
 const last=notes?.steam?.[0]?.id
 const index=round%menu.length
 return last===menu[index]?menu[(index+2)%menu.length]:menu[index]
}

// Press in one spot to let the milk fan out, pull through it to curl the
// edges. You can keep pouring even after the person across from you has
// drawn their cocoa faces. Each new pause gets a fresh interpretation.
export function steam({g,s,round,mate,react,emit}){
 const venue=s.building
 const song=g.profile.records?.['music.birds']
 const chorus=typeof song==='string'&&/^[0-3]{4}$/.test(song)?song:null
 const order=requested(g,venue,round,chorus)
 const shape=shapes[order],cup=crema()
 const scarf=signature(g.profile?.notes?.stitch)||'cranberry'
 const tip={x:0,z:0},truffles=shape.dots.map(([x,z])=>({x,z,at:-1}))
 const b={type:'steam',name:'Latte art',guest:'Your foam, my cocoa?',focusX:0,
   prompt,act,update,touch,render:service,surface,cup,truffles,tip,shape,venue,
   age:0,stir:-10,tap:-10,cold:g.season?.winter||0,decorated:-1,faces:[],direct:false,down:false,
   ink:false,done:false,handle:null,served:-1,exitTime:2.32}
 let milkX=0,milkZ=0,tank=0,cue=-10,seen=false,stars=0,last=-5,hello=false,beat=0,strike=false
 function aim(u,v){
   const d=max(1,hypot(u,v)/.899)
   tip.x=u/d;tip.z=v/d
   b.focusX=tip.x*.69+cupX;b.stir=b.age
 }
 function check(x,z,u,v,dt=0){
   let event=false
   for(const d of truffles){
     if(d.at>=0)continue
     const dx=u-x,dz=v-z
     const t=clamp(((d.x-x)*dx+(d.z-z)*dz)/max(1e-8,dx*dx+dz*dz))
     const a=d.x-mix(x,u,t),c=d.z-mix(z,v,t),gap=hypot(a,c)
     // An easy first round. Afterwards skim the floating sugar stars
     // with the jet. A nearby stream nudges them along a curved wake.
     if(gap>.193&&(round>0||cup.milk(d.x,d.z)<.314)){
       if(round&&gap<.72&&dt>0){
         const drift=(.72-gap)*dt/gap
         d.x+=drift*(a*.411-c*.294)
         d.z+=drift*(c*.411+a*.294)
         const reach=max(1,hypot(d.x,d.z)/.79)
         d.x/=reach;d.z/=reach
       }
       continue
     }
     event=true;d.at=b.age;stars++
     // Pip remembers the order in which you rang the four bells.
     if(shape.id==='pip')g.sound?.('tinBell',s.x,s.z,.77,{key:+song[stars-1],chorus:true})
   }
   if(!event)return
   if(stars===truffles.length){
     b.scarf=scarf;b.best=true
     if(shape.id!=='pip')emit('pearl',.99)
     react('ooh',truffles.length===3?'All three!':'Beauty!')
   }else if(b.age-last>.19){
     last=b.age
     if(shape.id!=='pip')emit('pearl',.68)
     react(stars>1?'grin':'nod')
   }
 }
 function begin(direct){
   if(b.down||b.done||b.handle)return
   b.down=true;b.direct=direct;b.stir=b.age;b.ink=false
   milkX=tip.x;milkZ=tip.z;tank=0
   cup.deposit(milkX,milkZ)
   check(milkX,milkZ,milkX,milkZ)
   if(b.age-cue>.66){emit('pour',.73);cue=b.age}
 }
 function pour(dt,flush=false){
   tank+=dt
   const tick=1/36
   if(!flush&&tank+1e-6<tick)return
   while(tank+1e-6>=tick||flush){
     const q=tank<=tick+1e-6?1:tick/tank
     const dx=mix(milkX,tip.x,q),dz=mix(milkZ,tip.z,q)
     const use=min(tank,tick)
     cup.pour(milkX,milkZ,dx,dz,use)
     check(milkX,milkZ,dx,dz,use)
     milkX=dx;milkZ=dz
     tank-=use
     if(q===1)break
   }
   if(b.age-cue>1.63){emit('pour',.43);cue=b.age}
 }
 function release(){
   if(!b.down)return
   pour(0,true)
   b.down=false;b.direct=false;b.stir=b.age
   b.faces=features(cup,shape)
   b.decorated=b.age
 }
 // An enamel cup is a tiny bell, if you have a spoon.
 function tap(){
   if(b.down||b.handle||b.age-b.tap<.292)return
   b.tap=b.age;strike=true
 }
 function touch(x,z,phase){
   if(b.done)return
   if(phase==='end'||phase==='cancel'){
     if(b.direct)release()
     if(b.handle){
       const hand=b.handle;b.handle=null
       if(hand.progress>.53&&phase==='end')return act(1)
     }
     return
   }
   if(phase==='start'){
     if(b.down)return
     if(x<-.697&&x>-.993&&z>.035&&z<.725)return tap()
     if(cup.rev&&x>.553&&x<.992&&z>-.091&&z<.392){
       b.handle={x,z,progress:0}
       emit('chink',.49)
       return
     }
     if(hypot(x-cupX,z-cupZ)>radius+.117)return
     aim((x-cupX)/radius,(z-cupZ)/radius)
     begin(true)
   }else if(b.direct)aim((x-cupX)/radius,(z-cupZ)/radius)
   else if(b.handle)b.handle.progress=clamp((b.handle.z-z)/.514)
 }
 function act(side){
   if(b.done||b.age<.377)return
   if(!side){begin(false);return}
   if(!cup.rev)return
   release()
   b.done=true;b.served=b.age
   if(!b.ink){b.decorated=b.age-.195;b.ink=true}
   b.print=savePrint(g,cup,b.faces,order,mate,b.scarf)
   b.print.where=venue
   if(shape.id==='pip'){
     g.profile.notes.steamPip=true
     g.sound?.('tinBird',s.x,s.z,.62,{call:2})
   }
   react('wink',b.best?'For the wall!':'Ta-da!')
   return {done:true,best:b.best,after:shape.quote,sound:'camera'}
 }
 function update(dt,input={}){
   b.age+=dt
   if(b.age<.38||b.done)return
   if(input.bell)tap()
   if(strike&&b.age-b.tap>.115){
     strike=false
     const key=+(chorus||'0213')[beat++%4]
     g.sound?.('tinBell',s.x,s.z,.69,{key})
     if(beat%4===0)react('wink')
   }
   if(round&&b.down){
     const twist=min(.09,dt)*.247,u=cos(twist),v=sin(twist)
     for(const d of truffles)if(d.at<0){
       const x=d.x
       d.x=d.x*u-d.z*v;d.z=d.z*u+x*v
     }
   }
   if(!b.direct){
     const dx=(input.x||0)*dt*1.94+(input.lookX||0)*2.23
     const dz=-(input.z||0)*dt*1.94-(input.lookY||0)*2.23
     if(hypot(dx,dz)>.00001)aim(tip.x+dx,tip.z+dz)
     if(b.down&&!input.actionHeld)release()
   }
   if(b.down){pour(dt);return}
   if(!hello&&b.age>1.05&&!cup.rev){
     hello=true;react('think',shape.name+'?')
   }
   if(b.decorated>=0&&!b.ink&&b.age-b.decorated>.29){
     b.ink=true
     emit('sweep',.44)
     if(!seen&&!b.best){
       seen=true;react('grin','My turn!')
     }
   }
 }
 function prompt(){
   if(b.handle)return {labels:[]}
   const teach=!cup.rev
   return {labels:['Pour',teach?null:'Serve'],icons:['drop','cup'],
     brief:teach?{title:g.touch?'Draw in the cup':'Hold to pour',sub:'',stat:''}:null}
 }
 return b
}
