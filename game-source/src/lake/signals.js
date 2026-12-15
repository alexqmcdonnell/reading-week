// A signal chest at each of the three rocks. The pennants are kept in a
// copper-lined box in wet weather. Run one up and the club will come.
import * as T from '../vendor/three.module.js'
import {Yard,PI,max,min,abs,sin,cos,mix,smooth,clamp,distance,colours as C} from './kit.js'
import {islands,flag} from './silks.js'

// Mooring tangents follow the actual skerries, not the island coastline.
const moorings=[[-405.96,-165.44,8],[149.4,-552.16,14],[-409.85,521.22,4]]
function station(g,s){
 const root=new T.Group(),base=new Yard(),top=new Yard()
 const f=flag(s.i)
 root.name=s.name+' • Signal chest'
 root.position.set(s.x,s.y,s.z);root.rotation.y=-s.yaw
 const m=s.ink,wood=C.oak
 // Footing straps and galvanized eye bolts.
 for(const x of [-.27,.27])for(const z of [-.23,.22]){
    base.post(x,-.19,z,.052,.806,wood,8)
    base.post(x,.03,z,.067,.109,C.coal)
    base.stud(x,.154,z+.049,.018,C.gold)
 }
 const green=0x38665f
 base.box(0,.193,0,.651,.12,.53,C.coal)
 for(let i=0;i<4;i++)base.box(0,.279+.089*i,0,.75,.086,.582,i===1?C.ivory:m)
 for(let i=0;i<2;i++){
    const z=i?.294:-.294
    for(const x of [-.287,.287]){
      base.box(x,.419,z,.053,.365,.018,C.gold,.004)
      for(let j=0;j<3;j++)base.stud(x,.294+j*.137,z+(i?.011:-.011),.012,C.coal)
    }
 }
 // Club colours in neatly folded piles.
 base.box(0,.569,0,.72,.045,.536,C.tar)
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const ink=[C.ivory,m,i===1?C.honey:green][j]
    base.box((i-1)*.224,.595+j*.018,-.012,.206,.036,.442,ink,.012)
 }
 base.box(0,.49,.304,.139,.16,.02,C.gold)
 base.stud(0,.467,.327,.032,C.tar)
 for(const x of [-.238,.239])base.rail([x-.063,.609,-.289],[x+.063,.609,-.289],.027,C.gold)
 for(let i=0;i<4;i++)top.box(0,.059,.074+i*.148,.79,.106,.141,wood,.01)
 for(const x of [-.287,.287]){
    top.box(x,.113,.294,.056,.024,.598,C.gold,.004)
    for(let j=0;j<4;j++)top.stud(x,.123,.059+j*.157,.011,C.tar)
 }
 top.box(0,.07,.591,.137,.089,.019,C.gold)
 top.box(0,.009,.312,.398,.022,.341,C.ivory,.008)
 for(let j=0;j<4;j++)top.box(0,-.003,.205+j*.061,j===3?.175:.297,.007,.026,j===0?C.red:m,.003)
 // Mast, halliard and brass truck.
 const x=-.455,z=-.333
 base.post(x,-.156,z,.059,3.256,C.light,8,.033)
 base.post(x,.019,z,.094,.253,C.coal)
 base.collar(x,.272,z,.068,.013,C.gold)
 for(let j=0;j<5;j++)base.post(x,2.36+j*.138,z,.04,.137,j%2?C.ivory:m,8)
 base.post(x,3.04,z,.069,.087,C.gold)
 base.stud(x,3.151,z,.082,C.honey)
 base.rail([x-.102,.531,z],[x+.102,.531,z],.028,C.oak)
 base.rail([x,.537,z+.067],[x,3.1,z+.064],.009,C.rope,6)
 base.coil(x,.355,z,.076,4)
 const lid=top.mesh('Copper straps')
 lid.position.set(0,.59,-.299)
 root.add(base.mesh('Survey flagstaff'),lid,f.mesh)
 g.scene.add(root)
 return {root,lid,f}
}
export function signals(g,boats,effects){
 const {world:w,player:p,profile:pr}=g
 const sites=(w.skerries||[]).slice(0,3).map((rock,i)=>{
    const a=islands[i],x=rock.x+a.x,z=rock.z+a.z
    const [u,v,j]=moorings[i]
    return {...a,x,z,rock,y:w.height(x,z)+.035,i,at:{x:u,z:v,yaw:(j+6)*PI/12},next:-20,t:-100}
 })
 const found=s=>!!pr.stamps?.[s.stamp]
 const count=()=>sites.reduce((n,s)=>n+Number(found(s)),0)
 const nearby=s=>boats.boats.find(b=>!b.coming&&distance(b,s.rock)<s.rock.R+6.42)
 function salute(s){
    if(g.activity||distance(p,s)>2.28||p.mode!=='foot'||!p.grounded||p.airborneRoof||g.time<s.next)return
    const fresh=!found(s)
    const available=nearby(s)
    const inbound=!available&&boats.call(s.at)
    if(!fresh&&!inbound)return
    s.t=g.time;s.next=g.time+3.61
    if(inbound)g.sound('whistle',s.x,s.z,.61)
    g.sound('hoist',s.x,s.z,.84)
    p.gesture='wave';p.gestureEnd=g.time+1.38
    if(fresh){
       const n=count()+1
       g.award('paddle',n===3?55:27,0,s.title+'  ·  '+n+' / 3',s.stamp)
       g.fx?.('stars',s.x,s.y+1.25,s.z)
       if(n===1)g.notice?.('Club pennant  ·  flies on every sail',2.76)
    }else g.save?.()
 }
 function offer(){
    if(g.activity||p.mode!=='foot'||!p.grounded||p.airborneRoof)return
    for(const s of sites){
       if(distance(p,s)>2.18||g.time<s.next)continue
       const fresh=!found(s)
       if(fresh||!nearby(s)&&!boats.incoming)
          g.offer({id:'signals:'+s.i,label:fresh?'Hoist':'Call',icon:fresh?'flag':'paddle',
              x:s.x,y:s.y+1.05,z:s.z,r:2.18,priority:28,run:()=>salute(s)})
    }
 }
 function update(){
   const eye=g.camera.position,t=g.time
   for(const s of sites){
      if(distance(eye,s)>127){
         if(s.model)s.model.root.visible=false
         continue
      }
      const {root,lid,f}=s.model??=station(g,s)
      root.visible=true
      const age=t-s.t,used=found(s)
      const lift=used?smooth(.15,1.71,age):0
      const rattle=.011*sin(t*2.617+s.i)
      const rise=smooth(.09,.72,age)*(1-smooth(2.2,3.69,age))
      lid.rotation.x=-1.923*rise
      const phase=used?0:.103*sin(3.29*t+s.i)
      const dip=!used?0:age<2.46?0:.041*sin(t*.528)
      f.mesh.position.set(-.449,1.73+1.252*lift+dip+phase,-.318)
      f.mesh.rotation.set(rattle,2.7+s.yaw*.27+.14*sin(.74*t+s.i),rattle,'YXZ')
      f.mesh.scale.setScalar((used?.89:.668)+.076*sin(PI*lift))
      f.flutter(t,.67+.3*(g.weather?.gust||0))
   }
 }
 return {sites,count,offer,update}
}
