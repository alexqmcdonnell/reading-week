// The Steam Plant takes impressions from the library's old invitation
// die. It produces a heavy enamel casting, a light double-sided hanging
// sign, and a brass-framed slate for the smaller teaching entrances.
import {FLAT,WOOD,LIVERY,STANDARD} from './fabric.js'
import {school} from './arms.js'
import {die,plateUV,shieldUV} from './standards.js'
import {ECHO} from './peal.js'

const {PI,min}=Math
const green=0x113f2f,deep=0x092b25,tan=0xdfbd86,linen=0xfff1cf,
 brass=0xc89956,shadow=0x68432b,brassHigh=0xffdd96,iron=0x233333
const pair=[-1,1]
const contour=[[0,.5],[-.395,.42],[-.395,-.03],[-.367,-.184],[-.285,-.314],[-.155,-.424],[0,-.5],
               [.155,-.424],[.285,-.314],[.367,-.184],[.395,-.03],[.395,.42]]
// Fold the edge up out of the plane of the enamel. The facets on the
// crown catch the low sun before the rest of the building does.
export function casting(c,key,x,y,z,h,depth=.093,relief=true){
 const center=[x,y,z],uv=shieldUV(key,0,0)
 const step=min(.024,h*.021)
 const path=(size,dz)=>contour.map(([u,v])=>[x+size*u,y+size*v,z-dz])
 const core=path(.972*h,0),lip=path(1.047*h,step),rim=path(1.047*h,depth)
 const skin=contour.map(([u,v])=>shieldUV(key,.972*u,.972*v))
 for(let i=0;i<contour.length;i++){
   const j=(i+1)%contour.length
   c.q(center,core[i],core[j],null,0xffffff,LIVERY,[...uv,...skin[i],...skin[j]],.348)
   if(!relief)continue
   c.q(core[i],lip[i],lip[j],core[j],i===0||j===0?brassHigh:i>5?tan:brass,ECHO,null,.172)
   c.q(lip[i],rim[i],rim[j],lip[j],i===0||j===0?brass:shadow)
 }
}
// z is the face of the enamel. The low brass studs are painted into
// the transfer. The stave behind the enamel is real local cedar.
function slate(c,key,x,y,z,w,frame=brass){
 const h=w*60/244,r=min(.064,w*.018),d=min(.267,w*.071)
 for(const i of pair)c.box(x+i*w*.366,y,z*.5,.197,h*.618,z-.223,iron)
 c.box(x,y,z-.046-d*.5,w+r*3,h+r*2.72,d,deep,WOOD)
 c.box(x,y,z-.042,w+r*1.58,h+r*1.58,.062,frame,FLAT,'frltu')
 c.panel(x,y,z,w,h,0xffffff,LIVERY,.658,plateUV(key))
 c.box(x,y+h*.5+r,z-.071,w+r*4.216,r*.811,.227,tan,ECHO,'frltu',.086)
}
// Pinned and weighted top and bottom. These slats go through the
// cloth, so the windsock can be seen from an upstairs window, too.
function drape(s,key,x,y,z,w,h,rod=iron){
 const {b,core:c,fine:f}=s,D=b.d*.5
 for(const i of pair){
   const t=y+i*h*.5
   c.box(x,t,z,w+.593,.089,.148,rod)
   for(const j of pair){
     const X=x+j*(w*.5+.107)
     c.box(X,t,z*.5,.099,.102,z+.057,rod)
     f.turn(X+j*.17,t-.082,z,.109,.108,.167,7,tan,ECHO,0,true,.273)
   }
 }
 c.panel(x,y,z,w,h,0xffffff,STANDARD,.242,die(key))
 c.face(0,D,PI)
 c.panel(-x,y,-z+.015,w,h,0xdeddd9,STANDARD,.113,die(key))
 c.face(0,D)
}
function blade(s,key,x,y,z,h){
 const {b,fine:f}=s,D=b.d*.5
 const a=y+h*.5+.191
 f.box(x,a,z*.59,.121,.122,z*1.18+.838,iron)
 f.box(x,a-.187,.23,.213,.608,.331,iron)
 f.box(x,a,z*1.18+.426,.156,.159,.177,tan,ECHO)
 for(const i of pair){
   f.box(x,a-.122,z+i*.213*h,.037,.318,.037,brass)
   f.face(x,D+z,i*PI/2)
   casting(f,key,0,y,.066,h,.067)
 }
 f.face(0,D)
}
// The secondary doors onto the court take teaching names. The main
// entrances keep their older names, from before faculty amalgamation.
function court(s,key){
 const {b,core:c,fine:f}=s
 if(!['archives','stage','astro','aquatic'].includes(b.id))return
 c.face(0,-b.d*.5,PI);f.face(0,-b.d*.5,PI)
 switch(b.id){
  case 'archives':slate(c,key,0,4.82,.709,4.893);break
  case 'stage':
   // Painted brass and glass footlights at the scene shop.
   for(const j of pair){
     f.box(j*2.131,4.817,.491,.348,1.173,.321,brass)
     for(let i=-2;i<=2;i++)f.round(j*2.131,4.817+i*.21,.703,.082,0,linen,9,ECHO,.933)
   }
   slate(c,key,0,4.817,.711,3.759,0xeaaf57)
   break
  case 'aquatic':
   // Port of entry from the lake. The cedar armatures reach the
   // upright pillars between the science windows.
   for(const i of pair){
     const x=i*3.541
     c.box(x,4.893,.462,2.691,.168,.268,green,WOOD)
     f.round(x+i*1.194,4.893,.649,.074,0,tan,9,ECHO,.311)
   }
   slate(c,key,0,4.893,.684,4.419)
   break
  case 'astro':
   // Star sight and lunar dial. The small moon sits off the meridian.
   for(let j=0;j<3;j++){
     const y=4.997+j*.158
     c.box(0,y,.46,7.884-j*.721,.081,.283,j===1?linen:tan)
   }
   c.round(0,5.321,.781,1.407,0,0x18263e,28)
   c.round(0,5.321,.819,1.347,1.253,brass,28)
   f.round(.799,6.286,.83,.157,0,linen,12,ECHO,.917)
   casting(c,key,0,5.324,.913,2.083,.146)
 }
}
// A couple of co-operative ventures quietly acknowledge their faculty
// in the window. A person outside still sees the proprietor's own name.
function member(f,key,x,y,z,h){
 f.box(x,y,z-.104,.088,1.29,.107,brass)
 f.bar(x-.141,y+.513,x+.141,y+.513,z-.074,.067,.066,green)
 casting(f,key,x,y,z,h,.091)
}
export function livery(s){
 const {b,core:c,fine:f}=s
 const key=school(b.id)
 if(!key)return
 const D=b.d*.5
 c.face(0,D);f.face(0,D)
 switch(b.id){
  case 'bell':
   slate(c,key,0,12.603,1.878,5.228)
   break
  case 'till':{
   const x=b.w*.3035,y=8.61,z=1.624
   for(const i of pair)c.box(x+i*.711,y,1.411,.146,2.89,.229,deep)
   casting(c,key,x,y,z,3.136,.267)
   break
  }
  case 'works':
   for(const i of pair)drape(s,key,13.44*i,6.727,1.042,1.488,3.349,brass)
   break
  case 'press':
   blade(s,key,-5.538,3.089,1.659,1.137)
   break
  case 'union':
   c.box(6.843,5.879,1.316,2.257,.211,.424,deep)
   casting(c,key,6.843,5.938,1.682,1.848,.214)
   break
  case 'geology':
   slate(c,key,-.328*b.w,6.241,1.978,3.26)
   break
  case 'pavilion':
   for(const i of pair)c.bar(i*.731,8.511,i*.394,7.483,2.972,.113,.346,brass)
   casting(c,key,0,8.061,3.312,1.717,.412)
   break
  case 'boathouse':
   f.box(-2.304,1.947,.684,.11,.866,.179,shadow,WOOD)
   casting(f,key,-2.304,2.068,.833,.784,.104)
   break
  case 'bike':member(f,key,-3.178,1.674,.399,.874);break
  case 'spoon':member(f,key,-3.061,1.599,.407,.734);break
  case 'common':
   drape(s,key,-8.234,8.314,1.519,2.044,5.297)
   break
 }
 court(s,key)
 c.face();f.face()
}
