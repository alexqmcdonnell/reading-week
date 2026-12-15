import * as T from '../vendor/three.module.js'
import {Yard,PI,TAU,sin,cos,abs,max,min,distance,smooth,blend,V,colours as C} from './kit.js'
export const lures=[
 {name:'Copper bug',ink:C.orange,range:1.74,drag:.258},
 {name:'Cloudberry',ink:C.honey,range:2.15,drag:.341},
 {name:'Blue flash',ink:0x499be0,range:1.53,drag:.159}
]

function goggleKit(){
 const a=new Yard()
 for(const side of [-1,1]){
   a.at(.063*side,0,-.158,[0,-.292*side,0],()=>{
     a.oval(0,0,0,.068,.057,.028,C.night,14)
     a.oval(0,0,-.013,.065,.054,.026,C.orange,14)
     a.oval(0,0,-.026,.058,.046,.021,C.sea,14)
     a.oval(-.007,.015,-.045,.026,.008,.003,C.foam,7)
   })
   a.pipe([[side*.109,0,-.122],[side*.161,.004,-.024],[side*.196,.012,.054],[side*.15,.013,.137],[0,.011,.189]],.011,C.night,6)
   a.box(.185*side,.009,.021,.017,.034,.038,C.honey)
 }
 a.box(0,0,-.171,.039,.016,.022,C.orange)
 const mask=a.mesh('Borrowed swim goggles')
 mask.visible=false
 return mask
}
function goodie(kind,i){
 const a=new Yard()
 if(kind==='timetable'){
   a.box(0,0,0,.283,.164,.013,C.ivory,.009,14)
   for(const s of [-1,1])a.box(0,.061*s,-.009,.274,.019,.007,C.blue)
   a.box(.071,0,-.011,.009,.143,.007,C.red)
   a.stud(-.066,.002,-.014,.046,C.honey)
   a.stud(.104,.013,-.014,.011,C.oak)
 }else if(kind==='fishgear'){
   a.oval(0,.005,0,.082,.054,.052,lures[i].ink,14)
   a.rail([-.054,0,0],[-.167,.019,0],.022,C.ivory,7,.057,true)
   a.stud(.037,.016,-.042,.013,C.night)
   a.stud(.037,.016,.042,.013,C.night)
   a.at(.089,0,0,[PI/2,0,0],()=>a.collar(0,0,0,.019,.006,C.gold,8))
 }else{
   a.rail([-.471,-.14,0],[.344,.086,0],.016,C.pine,8)
   a.rail([.361,.056,0],[.336,.123,0],.018,C.light,8)
   a.at(-.442,-.141,0,[0,0,.308],()=>{
     a.oval(0,0,0,.161,.061,.011,C.rust,12)
     a.box(-.027,0,0,.027,.119,.039,C.ivory)
   })
 }
 return a.mesh('Loan counter')
}

export function clubhouse(g,boats,getFerry){
 const {player:p,world:w,profile:pr}=g
 const head=g.hero?.bones?.[1]
 let mask
 const desired=new Set(['swim','fishgear','paddle','timetable'])
 const motions=new Map()
 let grab=null
 function take(b,s,i=0){
   g.sound(s.kind==='timetable'?'stamp':'borrow',s.x,s.z,.83)
   p.gesture='hands';p.gestureEnd=g.time+1.2
   const key=s.kind+i
   let obj=motions.get(key)
   if(!obj){
     obj=goodie(s.kind,i);motions.set(key,obj)
     g.scene.add(obj)
   }
   if(grab)grab.obj.visible=false
   const a=s.target||{x:s.x,y:p.y+1,z:s.z}
   obj.visible=true
   grab={obj,at:g.time,from:V(a.x,a.y,a.z)}
 }
 function service(b,s){
   let label,icon,run,secondary
   if(s.kind==='swim'){
     const on=pr.gear.goggles
     label=on?'Return goggles':'Borrow goggles';icon='wave'
     const cold=b.id==='lifeguard'
     const point=cold?{name:'Cold Plunge Club',x:64,z:340}:{name:'Bathers Beach',x:-315,z:542}
     run=()=>{
       pr.gear.goggles=!on
       g.sound(on?'return':'borrow',p.x,p.z)
       g.fx?.('spark',p.x,p.y+1.65,p.z)
       if(!on)g.notice('Goggles fitted · quicker swimming')
       g.save()
     }
     secondary={label:cold?'Cold plunge':'Beach swim',icon:'map',run:()=>g.navigate(point)}
   }
   if(s.kind==='paddle'){
     const id=b.id==='field'?'field':'boats'
     const boat=boats.boats.find(r=>r.id===id)
     label='Reserve canoe';icon='paddle'
     run=()=>{
       if(boats.reserve(id)){
         take(b,s)
         g.navigate({...boat.home,name:boat.name})
         g.notice(boat.name+' is waiting at the water')
         g.save()
       }
     }
     secondary={label:'Slalom course',icon:'flag',run:()=>g.navigate({x:87.9,z:327,name:'Shore bird slalom'})}
   }
   if(s.kind==='timetable'){
     const ferry=getFerry()
     if(!ferry)return
     const point={x:45,z:325,name:'Tuck lake tour'}
     const when=()=>ferry.boarding?'Boarding · Pier 1':'Next sailing in '+ferry.seconds+' s'
     label='Stamp pass';icon='map'
     run=()=>{
       take(b,s)
       pr.records['tuck:pass']=g.day
       g.notice(when());g.navigate(point);g.save()
     }
     secondary={label:when(),icon:'ship',run:()=>g.navigate(point)}
   }
   if(s.kind==='fishgear'){
     const index=((pr.gear.fly??0)+1)%lures.length
     label=lures[index].name;icon='fish'
     run=()=>{
       take(b,s,index)
       g.friends?.packFly?.()
       pr.gear.fly=index
       g.notice('New lure · '+lures[index].name)
       g.navigate({name:'Skipper School',x:247,z:455})
       g.save()
     }
     secondary={label:'Fishing spot',icon:'map',run:()=>g.navigate({name:'Skipper School',x:247,z:455})}
   }
   if(label)g.offer({id:'lake:'+s.id,x:s.x,y:s.y+1.22,z:s.z,through:true,priority:19,r:2.55,label,icon,run,secondary})
 }
 function offer(){
   if(g.activity||p.mode!=='foot'||!p.grounded)return
   const b=w.indoor(p.x,p.z)
   if(!b?.stations)return
   for(const s of b.stations)if(desired.has(s.kind)&&distance(s,p)<2.6)service(b,s)
 }
 function update(dt){
   p.goggles=!!pr.gear.goggles
   if(p.goggles&&!mask){mask=goggleKit();head?.add(mask)}
   if(mask){
     mask.visible=p.goggles&&!p.diveKit
     if(mask.visible)mask.position.y=blend(mask.position.y,p.mode==='swim'?.117:.213,12,dt)
   }
   if(!grab)return
   const {obj,from,at}=grab
   const t=(g.time-at)/.86
   if(t>1){obj.visible=false;grab=null;return}
   const target=V(p.x+.41*sin(p.yaw),p.y+1.218,p.z-.41*cos(p.yaw))
   obj.position.lerpVectors(from,target,smooth(0,.66,t))
   obj.position.y+=.26*sin(t*PI)
   obj.rotation.set(.73,-p.yaw+TAU*(1-smooth(0,.63,t)),.216,'YXZ')
   obj.scale.setScalar((1-smooth(.68,1,t))*1.225)
 }
 return {update,offer}
}
