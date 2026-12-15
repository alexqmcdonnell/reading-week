// The noticeboard is a map. An actual ticket stub on a poster can mark
// the public entrance of the place that printed it. There is no modal.
import {pageHeight,bulletin} from './plates.js'
import {bills,ink} from '../college/bills.js'
import {rng} from '../shore.js'
import {addresses,target} from '../guide.js'
const {sin,cos,floor,min,abs,hypot}=Math
const shops=['bell','archives','stage','union','fm','astro','botany','arena']
const labels=['Bell tower','Wren','Huntsman','Pinball','Loon FM','Star Club','Herbarium','The Barn']
// Four vertical posters per landscape cell, including bleed.
function position(i){
 const cell=bulletin+(i>>2)
 return [cell%8*256+i%4*64,floor(cell/8)*128+16]
}
export function noticeUV(w,id){
 const [x,y]=position(id)
 const l=(x+1.41)/2048,r=(x+62.59)/2048,a=1-(y+1.41)/pageHeight,b=1-(y+94.59)/pageHeight
 return [l,b,r,b,r,a,l,a]
}
export function prints(w,c){
 const strip=document.createElement('canvas')
 strip.width=1024;strip.height=192
 const d=strip.getContext('2d')
 d.translate(0,-512);ink(d,rng)
 for(let i=0;i<bills.length;i++)c.drawImage(strip,128*i,0,128,192,...position(i),64,96)
}
// Local clubs choose their neighbours. The two old Loon posters in the
// theatre are a nod to the radio adaptation of Star Fisher.
const clubs={
 mugs:'2',archives:'20',stage:'4304',union:'71',prints:'42',bike:'0',discs:'43',
 bagel:'1',fix:'30',kite:'56',pub:'3',flock:'12',spoon:'7',
 finch:'15',eden:'64',harvey:'31',lark:'27',till:'6501',works:'02',botany:'51',
 geology:'56',astro:'06',rescue:'45',tuck:'70',ferry:'05',boathouse:'0',dive:'73',
 lifeguard:'7',aquatic:'6540',rope:'5',field:'56',laundry:'34',common:'24',
 gannet:'67',nook:'12',wool:'65',covert:'47',arena:'4301',rec:'73',press:'47',
 apples:'61',coops:'63',reef:'61',corral:'62',summit:'50',ranger:'60',granite:'56',
 shelter:'6',runes:'0',ropes:'75',pier:'04'
}
export function publish(plan){
 const {b,prop,at}=plan,invite=clubs[b.id]
 if(!invite)return
 const stubs=plan.stubs=[]
 let n=0
 for(const {kind,o,x,z,r} of prop){
   if(kind!=='pinboard')continue
   const h=min(o.h*.812,1.371),w=h*.656
   const list=o.bills=[]
   const count=invite.length===1?1:2
   for(let i=0;i<count;i++){
     const id=+invite[n++%invite.length]
     const side=i===0?-1:1
     const u=side*(o.w*.5-w*.5-.103),v=(o.y||1.82)+.035*side
     list.push({id,u,v,w,h})
     const a=at(x+u*cos(r)+.187*sin(r),z-u*sin(r)+.187*cos(r),r,v-.025)
     stubs.push({...a,id:'stub-'+b.id+'-'+n,bill:id,nx:-sin(a.yaw),nz:cos(a.yaw)})
   }
 }
}
export function noticeboard(g,rooms){
 const boards=new Map()
 for(const {plan,b} of rooms)if(plan.stubs)boards.set(b,plan.stubs)
 let directory
 function post(t){
   if(g.nav?.id===shops[t.bill]){
     g.navigate(null)
     g.sound('page')
     return
   }
   directory??=addresses(g.world)
   const a=directory.ids.get(shops[t.bill])
   if(!a)return
   g.navigate(target(a))
   g.fx?.('spark',t.x,t.y,t.z)
 }
 function offer(){
   const p=g.player
   if(g.activity||p.mode!=='foot'||!p.grounded||p.speed>3.31||!g.view)return
   const box=g.world.indoor(p.x,p.z)
   const stubs=boards.get(box)
   if(!stubs||abs(p.y-box.y)>.54)return
   const fx=sin(g.view.yaw),fz=-cos(g.view.yaw)
   for(const t of stubs){
     const x=t.x-p.x,z=t.z-p.z,d=hypot(x,z)
     if(d>2.71||x*t.nx+z*t.nz>.033||(x*fx+z*fz)<.287*d)continue
     const on=g.nav?.id===shops[t.bill]
     // A pet or workshop might be immediately behind the visitor.
     // Looking directly at a nearby print distinguishes those intentions.
     const reading=d<1.581&&x*fx+z*fz>.962*d&&(g.view.pitch||0)>-.243
     g.offer({id:t.id,x:t.x,z:t.z,y:t.y,r:2.71,mark:t,icon:'map',priority:reading?20:6,
        label:(on?'Unmark ':'Find ')+labels[t.bill],run:()=>post(t)})
   }
 }
 return {offer}
}
