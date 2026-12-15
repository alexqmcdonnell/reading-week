import {oak,pine,walnut,ink,port,spruce,sea,cream,paper,copper,brass,steel,tile,honey,navy,WOOD,LINEN,FLATINK,tau} from '../rooms/studio.js'
import {table,cup,banker,openBook} from '../rooms/home.js'
import {points,modelArt} from './model.js'
const {PI,sin,cos,max,atan2,floor}=Math
const sides=[-1,1],bone=0xffe6c5,lake=0x397e94
function plane(s,k){
 function triangle(a,b,c,colour){
   s.q(a,b,c,null,colour,FLATINK,null,.275)
   s.q(c,b,a,null,colour,FLATINK,null,.275)
 }
 for(const side of sides){
   const tip=[0,0,-k*.736],edge=[side*k*.537,.026,k*.366]
   const hinge=[side*k*.076,-k*.032,k*.256],tail=[0,-k*.211,k*.465]
   triangle(tip,edge,hinge,side<0?cream:paper)
   triangle(tip,hinge,tail,side<0?steel:tile)
   triangle([tip[0],tip[1]+.01,tip[2]],[side*k*.341,.033,k*.22],[side*k*.375,.033,k*.198],port)
 }
}
function paperFlight(s){
 const g=s.room.plan.g,w=g.world,pos=points(w)
 const baseX=s.x,baseZ=s.z,cs=s.c,sn=s.s
 const route=()=>g.profile?.notes?.wrenRoute
 // Every completed puzzle changes the glider's route, even on return.
 s.moving(0,2.186,0,(m,t,a)=>{
   if(g.activity?.station?.kind==='atlas'){m.visible=false;return}
   const age=t-(g.rooms?.gallery?.page??-31),swoop=max(0,1-age/3.363)
   const order=route(),clock=t*.573+tau*(1-swoop)
   let u,v,du,dv
   if(order?.length===pos.length&&order.every(j=>pos[j])){
     const j=floor(clock),q=clock-j,n=order.length
     const l=pos[order[j%n]],r=pos[order[(j+1)%n]]
     u=l.x+(r.x-l.x)*q;v=l.z+(r.z-l.z)*q;du=r.x-l.x;dv=r.z-l.z
   }else{
     u=sin(clock)*1.911;v=cos(clock)*1.461
     du=cos(clock)*1.911;dv=-sin(clock)*1.461
   }
   m.position.x=baseX+u*cs+v*sn
   m.position.z=baseZ-u*sn+v*cs
   m.position.y=2.101+.218*sin(clock*2)+.782*sin(PI*swoop)
   m.rotation.order='YXZ'
   m.rotation.y=a+atan2(-du,-dv)
   m.rotation.z=.336*sin(t*1.183)
 },q=>plane(q,.549))
 for(const k of sides){
   s.pole([k*1.347,s.overhead(),0],[k*1.347,3.754,0],.012,ink)
   s.at(k*1.347,0,k*PI*.5,()=>{
     s.moving(0,3.751,0,(m,t)=>{m.visible=g.activity?.station?.kind!=='atlas';m.rotation.z=.158*sin(t*.51+k)},q=>plane(q,1.492))
   })
 }
}
function compass(s){
 const h=3.118,H=s.overhead(),r=1.83
 s.turn(0,h,0,.068,.063,H-h,9,brass)
 s.turn(0,h,0,.321,.175,.202,9,copper)
 for(let i=0;i<40;i++){
   const a=i*tau/40,b=(i+1)*tau/40
   const pt=(t,d,y)=>[d*sin(t),h+y,d*cos(t)]
   const col=i%5?brass:cream
   s.q(pt(a,r,0),pt(b,r,0),pt(b,r,.181),pt(a,r,.181),col)
   s.q(pt(a,r,.181),pt(b,r,.181),pt(b,r-.251,.181),pt(a,r-.251,.181),i%2?navy:sea)
   s.q(pt(a,r-.251,0),pt(b,r-.251,0),pt(b,r,0),pt(a,r,0),i%2?spruce:sea)
   if(i%5)continue
   const A=pt(a,.28,0),B=pt(a,1.769,0),C=pt(a+.514,.612,0),D=pt(a-.514,.612,0)
   s.q(A,C,B,null,paper);s.q(B,C,A,null,cream)
   s.q(A,D,B,null,brass);s.q(B,D,A,null,honey)
   s.pole(pt(a,r-.071,.181),pt(a,.07,1.371),.016,walnut)
 }
 const game=s.room.plan.g
 s.moving(0,h+.265,0,(m,t,a)=>{
   const nav=game.nav,o=game.player
   m.rotation.y=nav?-s.b.rot+atan2(o.x-nav.x,o.z-nav.z):-s.b.rot
 },q=>{
   const x=[-.175,0,0],y=[.175,0,0],f=[0,0,-1.689],b=[0,0,1.343]
   q.q(x,y,f,null,port);q.q(y,x,f,null,port)
   q.q(x,y,b,null,cream);q.q(y,x,b,null,cream)
 })
}
function drawBoard(s){
 table(s,{w:3.423,d:1.311,h:.822,c:walnut})
 s.box(0,1.313,-.363,2.832,1.213,.091,oak,WOOD)
 s.picture(0,1.341,-.289,2.516,1.093,'atlas',brass,.224)
 s.box(0,.832,.028,2.751,.027,.981,cream,LINEN,'t')
 for(let j=0;j<13;j++)s.box((j-6)*.163,.854,.112,.014,.009,.82,0xb0c1be,FLATINK,'t')
 for(const k of sides)s.box(k*.879,.867,.097,.063,.022,.866,oak)
 cup(s,1.487,.822,.276,port,true)
 banker(s,-1.482,.823,-.164)
 openBook(s,-.384,.847,.12,1.24)
}
// Space for a real map in the public studio. The workbench includes
// carved scale divisions, brass end pins and the illustrator’s afternoon tea.
function draught(s){
 table(s,{w:3.64,d:1.736,h:.877,c:oak})
 s.box(0,.894,0,3.537,.034,1.645,spruce,LINEN)
 s.box(0,.917,0,2.747,.031,1.498,walnut,WOOD)
 s.box(0,.932,0,2.671,.023,1.423,brass)
 s.box(0,.943,0,2.602,.006,1.341,paper,LINEN,'t',.18)
 s.box(0,.934,.774,2.738,.029,.089,pine,WOOD)
 for(let i=-30;i<=30;i++)s.box(i*.044,.953,.771,.008,.006,i%5?.033:.066,ink,FLATINK,'t')
 for(const k of sides){
   for(const r of sides)s.turn(k*1.333,.931,.696*r,.018,.016,.041,7,copper)
 }
 banker(s,-1.559,.918,-.508)
 cup(s,1.539,.921,.471,cream,true)
 s.turn(1.54,.913,-.506,.124,.135,.216,8,navy)
 for(let j=0;j<7;j++){
   const a=j*tau/7,x=1.54+.058*cos(a),z=-.506+.058*sin(a)
   const Y=1.258+.173*s.rnd()
   s.pole([x,1.104,z],[x+.071*cos(a),Y,z+.071*sin(a)],.014,[brass,port,sea,ink][j%4],5)
 }
 for(let j=0;j<2;j++){
   const x=-1.585+j*.132
   s.pole([x,.97,-.148],[x,.97,.674],.063,j?cream:tile,9)
   s.pole([x,.97,.186],[x,.97,.271],.067,j?port:copper,9)
 }
 s.spot(.412,.174,1.274,.81,.147,.952,true)
 s.dust(.172,1.173,.001,2.96,.718,1.442,9)
}
export const mapArt={...modelArt,paperFlight,compass,drawBoard,draught}
