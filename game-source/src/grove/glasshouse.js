// The Glasshouse keeps a living transcript. Each of the twelve tutors
// chose a plant. The student who made the nameplates left the names off.
import {subjects,grade} from '../journal.js'
import {rng,clamp} from '../shore.js'
import {colours as C} from '../commons/workshop.js'
const {sin,cos,PI,min,max,abs}=Math
const media={
 pedal:[6,4,8],paddle:[7,18,4],hike:[19,22,16],art:[21,5,6],
 social:[10,4,21],kitchen:[11,6,2],photo:[20,4,6],sport:[17,6,4],
 wild:[8,16,4],jump:[18,21,20],sky:[5,21,19],music:[17,22,5]
}
const oldGold=0xcf9335,green=0x467160,leaf=0x6ea238,cream=0xffedbd,
 kiln=0xb46135,earth=0x452a24,wax=0xe2b751,red=0xad4527,iron=0x374b4a
// Inlaid pictograms. Match the silhouettes in the satchel.
function label(v,key,x){
 const y=.352,z=.371
 const point=(u,h)=>[x+u*.0142,y-h*.0142,z]
 function line(...p){
  let a=point(p[0],p[1])
  for(let i=2;i<p.length;i+=2){
   const b=point(p[i],p[i+1]),d=b[0]-a[0],e=b[1]-a[1]
   const n=.014/Math.sqrt(d*d+e*e)
   const q=(p,i,j)=>[p[0]+n*(i*e+j*d),p[1]+n*(-i*d+j*e),p[2]]
   v.q(q(a,1,-.49),q(b,1,.49),q(b,-1,.49),q(a,-1,-.49),cream)
   a=b
  }
 }
 const circle=(x,y,r,n=9)=>{
   const p=[]
   for(let i=0;i<=n;i++)p.push(x+r*cos(i*PI*2/n),y+r*sin(i*PI*2/n))
   line(...p)
 }
 switch(key){
   case 'pedal':
    circle(-7,5,4);circle(7,5,4)
    line(-7,5,-2,-3,4,-3,7,5);line(-7,5,0,5,-3,-6,-6,-6)
    line(0,5,4,-3,3,-7,6,-7);break
   case 'paddle':line(-9,9,-7,4,-4,4,4,-4,4,-7,9,-9,7,-4,4,-4)
    line(-4,4,-4,7,-9,9);line(-8,-8,8,8);break
   case 'hike':line(-9,6,-9,-5,-6,-4,-3,-8,1,-2,9,2,9,6,-9,6);line(-8,3,8,3);break
   case 'art':line(-9,1,-8,-5,-3,-9,4,-9,9,-4,9,2,6,3,2,2,2,7,-1,9,-7,6,-9,1)
    circle(-4,-2,.94,5);circle(1,-5,.94,5);circle(5,-2,.94,5);break
   case 'social':line(-9,-8,9,-8,9,4,0,4,-7,9,-6,4,-9,4,-9,-8)
    for(let i=-1;i<2;i++)line(4*i,-2,4*i+.7,-2);break
   case 'kitchen':line(-8,-6,5,-6,5,2,2,5,-5,5,-8,2,-8,-6)
    line(5,-4,9,-4,9,0,5,1);line(-9,9,6,9);break
   case 'photo':line(-9,-5,-4,-5,-2,-8,2,-8,4,-5,9,-5,9,7,-9,7,-9,-5)
    circle(0,1,3.76);break
   case 'sport':circle(0,0,9,13);line(-9,0,9,0);line(0,-9,0,9)
    for(const d of [-1,1])line(d*6,-6,d*4,0,d*6,6);break
   case 'wild':line(-8,7,-7,-1,-5,-5,1,-7,9,-7,8,-1,6,4,-1,7,-8,7);line(-8,7,4,-3);break
   case 'jump':line(-10,8,-5,8);line(4,8,9,8);line(-8,4,-6,-2,-2,-7,2,-7,5,-3,7,1);circle(-1,-7,2);break
   case 'sky':for(let i=0;i<4;i++){
    const a=i*PI/2,pt=(t,r)=>[r*cos(t),r*sin(t)]
    line(...pt(a-.785,3.5),...pt(a,10),...pt(a+.785,3.5))
   }break
   case 'music':line(-3,5,-3,-5,7,-8,7,3);circle(-6,6,2.9);circle(4,4,2.9);break
 }
}
export function seminar(ctx,b){
 const {w,v}=ctx
 const crops=[]
 const R=rng('convocation')
 const keys=Object.keys(media)
 for(const side of [-1,1]){
  const [x,z]=w.offset(b,8.639*side,b.d*.5+.933)
  w.box(x,z,7.725,.595,b.rot,b.y-.116,b.y+.615,'soft')
  v.at(x,b.y,z,-b.rot,79,5.3,'Glasshouse · the class of this year')
  // Pier timber. The lost ochre stripe crosses two replacement boards.
  for(const d of [-1,1]){
   v.box(0,.321,d*.258,7.662,.31,.064,d===1?oldGold:C.oak,0,0,0,-1)
   v.box(0,.321,d*.298,7.68,.046,.019,wax)
  }
  v.box(0,.527,0,7.789,.104,.687,C.oak,0,0,0,-1)
  for(const x0 of [-3.6,-1.2,1.2,3.6]){
   v.box(x0,.194,0,.108,.583,.611,iron)
   ctx.shade(x+x0,z,.74)
  }
  for(let i=0;i<6;i++){
   const j=i+(side<0?0:6),x0=(i-2.5)*1.25,key=keys[j]
   if(!subjects[key])continue
   const col=[red,kiln,0x537c72,kiln,red,0x537c72][i]
   v.turn(x0,.58,0,[[0,.241],[.334,.316],[.335,.349],[.415,.346]],col,9)
   v.post(x0,.948,0,.042,.311,.311,earth,9)
   v.box(x0,.352,.329,.416,.354,.065,j%2?green:C.spruce)
   const [X,Z]=v.world(x0,0),y=b.y+.982
   // First leaves are always there. They're easier to spot between the
   // taller plants whose subjects someone has already tried.
   for(const d of [-1,1])v.q([x0,.988,0],[x0+d*.112,1.124,-.049],
     [x0+d*.172,1.173,.047],[x0+d*.09,1.07,.102],d>0?leaf:green)
   const sprays=[]
   for(let j=0;j<4;j++){
     const k=media[key][min(j,2)],h=j===0?1.05:.61+R()*.18
     const d=j?.145:.017,a=j*2.399
     sprays.push(X+d*cos(a),y,Z+d*sin(a),k,1.37,cos(a)*.636,sin(a)*.636,h)
   }
   const bed={x:X,y,z:Z,id:b.id,length:.772,key,sprays:new Float32Array(sprays),scale:0}
   w.borders.push(bed);crops.push(bed)
  }
  v.limit(32)
  for(let i=0;i<6;i++){
    const key=keys[i+(side<0?0:6)]
    label(v,key,(i-2.5)*1.25)
  }
 }
 // A pair of thin bowed canes spring from the old urns. Each course
 // tried adds a short climbing vine. The two halves meet overhead when
 // all twelve are in leaf. No second progress record to keep in sync.
 const z=b.z+b.d*.5+.992
 const arbour=[]
 v.at(b.x,b.y,z,0,64,5.17,'Glasshouse · two bent canes')
 for(const d of [-1,1]){
   const curve=t=>[d*3.52*cos(t),1.012+3.111*sin(t),.017]
   for(let i=0;i<12;i++){
     const sprays=[]
     for(let j=0;j<2;j++){
       const t=(i+j*.5)*PI/24
       const a=curve(t),c=curve(t+PI/48)
       v.beam(a,c,.043,.057,C.spruce)
       const [X,Z]=v.world(a[0],a[2]),angle=t*5+d
       const k=j?i>=10?17:i%3===1?6:21:8
       sprays.push(X,b.y+a[1]-.161,Z,k,1.34,.644*cos(angle),.644*sin(angle),j?.715:.612)
     }
     const vine={x:sprays[0],y:sprays[1],z,length:.8,key:'vine',scale:0,
       step:i+1,sprays:new Float32Array(sprays)}
     w.borders.push(vine);arbour.push(vine)
   }
 }
 w.seminar={x:b.x,z,crops,arbour,at:-1}
}
// XP lives in the ordinary journal. Looking at this planting never
// writes another record or duplicates the player's earned progress.
export function tend(g){
 const bed=g.world.seminar
 if(!bed)return false
 const eye=g.camera.position
 if(abs(eye.x-bed.x)>82||abs(eye.z-bed.z)>73)return false
 const now=g.time||0,dt=now-bed.at
 bed.at=now
 let dirty=false,active=0
 for(const crop of bed.crops){
   const xp=g.profile?.xp?.[crop.key]||0
   if(xp>0)active++
   const target=xp<=0?0:min(1.23,.331+.144*grade(xp)+.061*clamp(xp/50))
   if(crop.scale===target)continue
   const growth=dt>.96||dt<0?target:min(target,crop.scale+dt*.691)
   if(growth!==crop.scale){crop.scale=growth;dirty=true}
 }
 for(const vine of bed.arbour){
   const target=active>=vine.step?1:0
   if(vine.scale===target)continue
   vine.scale=dt>.96||dt<0?target:min(target,vine.scale+dt*.84)
   dirty=true
 }
 return dirty
}
