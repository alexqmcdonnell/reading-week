import * as T from '../vendor/three.module.js'
import {Sculpt,PI,tau,sin,cos,min,max,hypot,group,plaque,touchBell,
 coal,pine,salt,foam,gilt,glow,ochre,brown,ivory,granite,shade} from './foundry.js'
// Acipenser fulvescens. Long blunt rostrum, four tactile barbels, high
// bony scutes, the upper lobe of the tail longer than the lower. The
// polish follows the five rows visitors can reach with their fingers.
function back(a){
 const bones=[
  [-.828,.061,.084,.014],[-.643,.093,.137,.012],[-.417,.147,.185,.01],
  [-.135,.206,.228,0],[.061,.235,.239,-.006],[.25,.229,.241,-.013],
  [.452,.218,.223,-.017],[.568,.201,.201,-.023],[.711,.172,.16,-.024],
  [.856,.142,.119,-.037],[1.039,.093,.066,-.046],[1.176,.042,.032,-.052],[1.204,.001,.011,-.051]]
 const n=18
 const sections=Array.from({length:n},(_,i)=>({x:cos(tau*i/n),y:sin(tau*i/n)}))
 const base=a.v.length/3
 for(let j=0;j<bones.length;j++){
   const [z,w,h,dy]=bones[j]
   const lo=bones[max(0,j-1)],hi=bones[min(bones.length-1,j+1)]
   for(let i=0;i<n;i++){
     const t=sections[i],x=t.x*w,y=t.y*h
     const dx=t.x*h,dh=t.y*w
     const dz=-(dx*(hi[1]-lo[1])*t.x+dh*((hi[2]-lo[2])*t.y+hi[3]-lo[3]))/(hi[0]-lo[0])
     const r=hypot(dx,dh,dz)
     const tone=t.y<-.81?ivory:t.y<-.442?foam:t.y<-.29?ochre:t.y<0?salt:t.y<.87?pine:coal
     a.pt(x,y+dy,z,dx/r,dh/r,dz/r,tone)
     if(!j)continue
     const k=base+j*n+i,l=base+j*n+(i+1)%n
     a.index.push(k-n,l-n,k,l-n,l,k)
   }
 }
 function plate(x,y,z,size){
    a.at(x,y,z,[.146,0,0],()=>{
      a.section(0,0,0,ochre,[[0,.058*size,.078*size],[.024*size,.053*size,.072*size],
        [.036*size,.021*size,.037*size,-.022*size,0,1,gilt],[.078*size,.004,.004,-.053*size,0,1,glow]],4)
    })
 }
 for(let i=0;i<8;i++){
   const [z,w,h,dy]=bones[i]
   if(i>1)plate(0,dy+h-.017,z,w*5)
   for(const s of [-1,1]){
     a.at(s*w*.82,dy+h*.392,z,[0,0,-s*1.07],()=>plate(0,0,0,w*3.79))
     a.oval(s*w*.792,dy-h*.598,z,.024,.029,w*.218,gilt,7)
     if(i>1){
       a.oval(s*w,dy+.008,z-.045,.016,.013,.053,foam,6)
       a.oval(s*w*.732,dy+.152,z+.069,.011,.023,.041,ochre,6)
     }
   }
 }
}
function fin(a,points,colour,rim){
 const n=a.v.length/3
 for(let i=0;i<points.length;i++){
  a.pt(...points[i],1,0,0,i%2?colour:rim)
  if(i>1)a.index.push(n,n+i-1,n+i)
 }
 for(let i=1;i<points.length;i++){
   a.rod(points[i-1],points[i],.019,rim,6,.014)
   if(i>1)a.rod(points[0],points[i],.009,ochre,5,.007)
 }
}
function template(shop){
 const root=new T.Group()
 const a=new Sculpt()
 back(a)
 for(const s of [-1,1]){
   a.oval(s*.198,-.008,.493,.037,.147,.152,salt,11)
   a.pipe([[s*.209,.078,.538],[s*.247,-.008,.473],[s*.229,-.104,.506]],.013,gilt)
   a.oval(s*.149,.027,.768,.042,.046,.054,gilt,14)
   a.oval(s*.172,.031,.769,.027,.033,.038,coal,10)
   a.oval(s*.195,.042,.789,.008,.012,.012,glow,9)
   a.oval(s*.097,.015,.991,.011,.013,.019,brown,8)
   a.pipe([[s*.068,-.091,1.095],[s*.102,-.108,1.011],[s*.113,-.122,.909]],.009,gilt)
   // Two toothed pectoral fins.
   a.at(s*.171,-.105,.418,[0,0,-s*1.103],()=>{
     fin(a,[[0,0,.035],[0,.262,-.191],[0,.361,-.414],[0,.261,-.358],[0,.151,-.341],[0,.066,-.257]],salt,gilt)
   })
   a.at(s*.074,-.118,-.356,[0,0,-s*2.241],()=>{
     fin(a,[[0,0,.035],[0,.091,.002],[0,.162,-.154],[0,.031,-.116]],pine,foam)
   })
 }
 a.oval(0,-.167,.734,.111,.021,.062,gilt,11)
 a.oval(0,-.18,.739,.078,.014,.037,brown,10)
 for(const s of [-.099,-.033,.033,.099]){
   a.pipe([[s,-.131,.924],[s*1.174,-.213,.913],[s*1.126,-.231,.869],[s,-.251,.836]],.009,ochre)
   a.oval(s,-.251,.836,.014,.012,.014,glow,7)
 }
 fin(a,[[0,.119,-.641],[0,.201,-.472],[0,.367,-.636],[0,.394,-.739],[0,.246,-.746],[0,.154,-.857],[0,.101,-.863]],pine,gilt)
 fin(a,[[0,-.101,-.645],[0,-.16,-.522],[0,-.213,-.649],[0,-.227,-.718],[0,-.081,-.789]],salt,gilt)
 shop.mesh(root,a)
 const waist=group(root,0,.016,-.759)
 const b=new Sculpt()
 b.oval(0,.009,-.153,.073,.109,.293,pine,13)
 for(let i=0;i<4;i++)b.oval(0,.106,-i*.076,.02,.023,.049,gilt)
 shop.mesh(waist,b)
 const tail=group(waist,0,.006,-.238)
 const c=new Sculpt()
 fin(c,[[0,0,.137],[0,.106,-.027],[0,.211,-.112],[0,.317,-.222],
  [0,.387,-.447],[0,.347,-.427],[0,.245,-.349],[0,.089,-.269],[0,.014,-.258]],salt,gilt)
 fin(c,[[0,0,.117],[0,-.103,-.085],[0,-.233,-.291],
  [0,-.244,-.392],[0,-.14,-.348],[0,-.051,-.276],[0,.026,-.256]],pine,gilt)
 shop.mesh(tail,c)
 return root
}
export function school(shop){
 const form=template(shop)
 return (size=1)=>{
   const root=form.clone()
   shop.root.add(root)
   const bend=root.children[1],tail=bend.children[1]
   root.rotation.order='YXZ'
   root.scale.setScalar(size)
   const beat=(t,k=1)=>{
     bend.rotation.y=k*.38*sin(t*13.62)
     tail.rotation.y=k*.55*sin(t*13.62-1.14)
   }
   return {root,beat}
 }
}
export function eddy(shop,site,orientation){
 const root=group(shop.root,site.x,site.y,site.z,orientation)
 const a=new Sculpt()
 a.block(0,.028,0,2.399,.226,1.306,granite,.058,18,4)
 a.block(0,.276,0,2.174,.336,1.132,shade,.049,16,4)
 a.block(0,.468,0,2.203,.057,1.137,gilt,.026,14,4)
 a.block(0,.54,0,2.263,.114,1.176,pine,.041,16,4)
 for(let i=0;i<5;i++)a.block(.934-.17*i,.26,.486,.019,.218,.143,ochre,.008,6)
 shop.mesh(root,a,shop.base)
 plaque(root,-.263,.267,.589,.998,'Night school','1871','wild')
 // The curling wake was cast from a row of discarded steam pipes.
 const f=new Sculpt()
 const curl=(x,y,z,r,count,side,colour)=>{
   const arc=[]
   for(let i=0;i<=count;i++){
     const u=i/count,radius=r*(1-u*.71),angle=-1.42+u*1.977*PI
     arc.push([x+side*radius*cos(angle),y+radius*sin(angle),z-.119*u])
   }
   f.pipe(arc,.031+r*.046,colour,7)
   f.oval(...arc.at(-1),.05,.05,.05,glow)
 }
 for(let i=0;i<6;i++){
  const s=(i-2.5)/2.5
  const x=-.487*s
  f.pipe([[x-.33,.533,.401*s],[x-.225,.665,.274*s],[x+.141,.819,.194*s],
     [x+.416,.966,.121*s],[x+.582,1.133,.114*s]],.061,i%2?salt:pine,8)
  f.oval(x-.247,.602,.306*s,.182,.073,.132,foam,8)
 }
 curl(.423,.913,.211,.397,19,1,foam)
 curl(-.432,.857,.28,.326,18,-1,salt)
 curl(.777,.689,.257,.179,14,1,gilt)
 for(let i=0;i<5;i++)f.oval(.235+i*.138,.813+.291*sin(i*PI/4),.196,.034,.039,.038,foam)
 f.pipe([[.934,.531,.358],[.934,.953,.358],[.934,.953,.61]],.027,gilt)
 shop.mesh(root,f)
 return touchBell(shop,root,.934,.953,.613)
}
