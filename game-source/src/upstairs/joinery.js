import {oak,walnut,port,spruce,sea,paper,brass,moss,WOOD,LINEN,FLATINK} from '../rooms/studio.js'
import {leaves} from '../rooms/home.js'
const {sin,cos,PI}=Math
const sides=[-1,1]
const amber=0xffd687,flax=0xf3d195
// Each stair receives its own small areas of light in the ordinary room
// lighting pass. A hand-painted swallow marks the way up the runner.
function flightDecoration(s,{stair}){
 for(const k of sides){
   const x=k*stair.w*.5,z=stair.length
   s.halo(x,1.315,z,.832,.271,.223)
   s.spot(x,z,.953,1.165,.209,.053,true)
   s.dust(x,1.521,z+.383,.868,1.661,.789,7)
 }
 const a=stair.length+.647
 const c=s.b.id==='archives'?spruce:port
 s.box(0,.031,a,stair.w*.706,.006,1.216,c,LINEN,'t')
 for(const k of sides)s.box(stair.w*k*.312,.039,a,.058,.007,1.213,brass,FLATINK,'t')
 const h=s.b.loft.rise,g=s.room.plan.g,note=s.b.id==='bell'
 const Z=stair.z
 // An origami swallow is stamped in the arrival mat. A call sends a
 // small answer up the carpet, leaving ordinary navigation unobstructed.
 function feather(q,y,z,k){
   for(const side of sides){
     const A=[0,y,z-.364*k],B=[side*.416*k,y,z+.233*k],C=[side*.058*k,y,z+.102*k]
     q.q(A,B,C,null,side>0?paper:brass,FLATINK,null,.873)
     q.q(C,B,A,null,side>0?paper:brass,FLATINK,null,.873)
   }
 }
 feather(s,.054,a,1)
 for(const [i,n] of [2,9,16,23].entries()){
   const y=h*(n+1)/stair.n,z=(1-(n+.5)/stair.n)*stair.length
   if(note)for(const side of sides){
     const x=side*.745
     s.box(x,y+.026,z,.135,.013,.086,brass,FLATINK,'t',.37)
     s.box(x+.052,y+.026,z-.052,.032,.014,.144,brass,FLATINK,'t',.21)
   }
   s.moving(0,y+.077,z,(m,t)=>{
     const stamps=g.rooms?.gallery?.glow.get(stair)
     const age=t-(stamps?.[i]??-12)
     m.visible=age>=0&&age<.677
     if(!m.visible)return
     m.position.y=y+.064+age*1.24
     m.position.z=Z+z-age*.671
     m.scale.setScalar(.32+.32*sin(PI*age/.677))
     m.rotation.z=sin(t*7+i)*.36
     m.rotation.x=.138
   },q=>feather(q,0,0,1))
 }
}
// A matching pair of small hanging planters at the bay reveals.
function clerestory(s,{c}){
 const high=s.overhead()>4.1
 const h=high?3.672:2.249,H=s.overhead()
 for(const i of sides){
   const z=.298*i
   s.pole([0,H,z],[-.141,h+.014,z],.013,walnut)
 }
 s.box(-.137,h,0,.347,.221,.794,c,WOOD)
 s.box(-.137,h+.099,0,.385,.041,.83,brass)
 leaves(s,-.123,h+.117,0,.398,7,true)
 for(const side of sides){
   const z=side*.182
   for(let j=0;j<4;j++){
     const x=.055+j*.03,y=h-.103*j
     s.q([x,y+.083,z],[x+.107,y-.126,z-side*.05],[x+.047,y-.184,z+side*.037],null,j%2?sea:moss)
   }
 }
}
function trussPost(s,{h,c}){
 s.box(0,h*.5,0,.342,h,.342,c,WOOD)
 // Inset flutes with turned caps and shadows under the capitals.
 for(const [y,w,d,b] of [[.155,.611,.242,walnut],[.373,.508,.204,oak],[.516,.472,.09,brass],[h-1.142,.431,.086,brass],[h-.966,.494,.268,walnut],[h-.811,.541,.063,brass],[h-.491,.614,.611,c]]){
   s.box(0,y,0,w,d,w,b,WOOD)
 }
 for(const x of sides)for(const z of sides){
   s.box(x*.159,h*.5-.26,z*.159,.06,h-1.699,.062,oak,WOOD,'fbrl')
 }
 s.spot(0,0,1,.88,.553)
}
function pierArch(s,{h,w,c}){
 const span=w/2-.153,f=h-1.032
 s.box(0,h-.414,0,w,.756,.343,c,WOOD,'fbu')
 for(const k of sides){
   for(const j of sides){
     const x=k*(span-.178)
     s.pole([x,f,j*.143],[k*(span-.573),f-.319,j*.142],.042,brass)
     s.pole([x,f-.783,j*.143],[k*(span-.573),f-.319,j*.142],.042,brass)
   }
   s.bar(span*k,f-.955,k*(span-1.44),f+.258,0,.193,.252,walnut,WOOD)
   s.box(k*(span-.174),f-.824,0,.428,.187,.398,c,WOOD)
   s.box(k*(span-.174),f-.917,0,.413,.042,.397,brass)
 }
 s.box(0,f+.302,0,w-.054,.078,.391,brass)
 const r=.163
 for(const k of sides){
   const y=h-.393
   for(let j=-3;j<=3;j++){
     const x=j*w*.096
     if(!j)continue
     s.box(x,y,k*.175,.043,.594,.039,oak)
   }
   s.at(0,0,k>0?0:PI,()=>{
     s.round(0,y,.196,r*1.653,0,walnut,16)
     s.round(0,y,.211,r*1.506,r*1.332,brass,16)
     for(let i=0;i<6;i++)s.round(.128*cos(i*PI/3),y+.128*sin(i*PI/3),.214,.058,0,i%2?flax:oak,7)
     s.round(0,y,.216,.068,0,amber,7,FLATINK,.53)
   })
 }
}
function treads(s,{n}){
 for(let i=0;i<n;i++){
   for(const k of sides){
     const x=(i%2?.186:-.186),z=(i-(n-1)/2)*.462
     s.pole([x,.058,z+(.063*k)],[x+.063*k,.058,z-.062],.016,brass,5)
   }
 }
}
export const frameArt={trussPost,pierArch,clerestory,flightDecoration,treads}
