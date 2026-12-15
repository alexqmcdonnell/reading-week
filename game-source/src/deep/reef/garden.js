// Deterministic beds. A swimmer crossing the lake never sees a planted grid.
// Broad stones fall in a common strike, plants prefer sheltered east-facing bays.
import {closeToSite} from './sites.js'
import {rng,clamp,smooth} from '../../shore.js'
import {beam,deck} from '../postscript/lines.js'
const {PI,sin,cos,max,min,abs,sqrt,floor}=Math,TWO=PI*2
export const width=12
const reserved=(x,z,r)=>x+r>-270&&x-r<-229&&z+r>609&&z-r<626
function channel(x,z,r){
 const t=clamp(((x+304)*54+(z-546)*68)/(54*54+68*68))
 return (x+304-54*t)**2+(z-546-68*t)**2<(r+5.1)**2
}
function tileWorld(h,forms,R){
 const items=[]
 function put(id,x,y,z,a,sx,sy,sz,dx=0,dz=0){
   const rad=max(sx,sz)*forms[id].radius
   items.push({id,x,y,z,c:cos(a),s:sin(a),sx,sy,sz,dx,dz,rad,hue:.799+.395*R(),
    pad:rad+.827*sy+(id>4?.72:0)})
 }
 function scatter(id,x,z,a,sx,sy,sz,exception=false){
   const y=h(x,z),rad=forms[id].radius*max(sx,sz)
   if(!Number.isFinite(y)||y>-.42-sy*1.15||y< -27.9)return false
   if(!exception&&(id<4&&sy>.28&&closeToSite(x,z,rad)||reserved(x,z,rad)||sy>.359&&channel(x,z,rad)))return false
   if(id>4){
     put(id,x,y-.072,z,a,sx,sy,sz)
     return true
   }
   const q=max(.57,.8*rad)
   const e=h(x+q,z),w=h(x-q,z),n=h(x,z-q),s=h(x,z+q)
   const dx=(e-w)*.5/q,dz=(s-n)*.5/q
   const swing=rad*(abs(dx)+abs(dz))
   if(swing>2||y+sy*1.15+swing>-.31||abs(y-.25*(e+w+n+s))>.36*rad)return false
   put(id,x,y-.061,z,a,sx,sy,sz,dx,dz)
   return true
 }
 return {items,put,scatter}
}
export function tile(h,forms,i,j){
 const X=i*width,Z=j*width
 const R=rng('Icebreaker '+i+'|'+j),{items,scatter}=tileWorld(h,forms,R)
 const x=X+R()*width,z=Z+R()*width
 const strike=1.12+.63*sin(.021*x-.007*z)+.46*cos(.009*x-.05*z)
 const wind=.45+.243*sin(.038*x)+.349*cos(.067*z+.022*x)
 const iron=x>240&&z>65||z>541||x< -411&&z< -172
 // The high lip of the next glacial step breaks up the horizon down the slope.
 if(R()<.228+.24*wind){
   const sx=1.89+2.09*R(),sz=.84+1.13*R(),sy=.87+R()*2.33
   const a=strike+R()*.27
   const id=R()<(iron?.57:.105)?3:2
   scatter(id,x,z,a,sx,sy,sz)
   const n=1+floor(3*R())
   for(let k=0;k<n;k++){
     const v=(k*.41-.52)*sx,u=sz*(.89+.39*R())
     const px=x+cos(a)*v+sin(a)*u,pz=z-sin(a)*v+cos(a)*u,f=.42+.62*R()
     scatter(R()<.51?1:id,px,pz,a+.58*R(),f*1.06,.48*sy,f*.95)
   }
 }
 const stones=floor(2.65+3*wind+R()*3)
 for(let k=0;k<stones;k++){
   const r=.24+.977*R()**1.53,p=X+R()*width,q=Z+R()*width,a=strike+R()-.5
   const l=R()
   scatter(l<.5?0:l<.94?1:3,p,q,a,1.21*r,r*(.48+R()*.41),r*.83)
   for(let u=0;u<3;u++){
     const theta=R()*TWO,s=r*(.18+.5*R())
     scatter(u%2,p+r*cos(theta),q+r*sin(theta),a+.82*R(),s,.81*s,.83*s)
   }
 }
 for(let k=0;k<7;k++){
   const a=R()*TWO,r=.42+R()*.73
   scatter(4,X+R()*width,Z+R()*width,a,r,r,r)
 }
 // The smallest, star-shaped beds cling to deep ledges. Tall ribbon meadows
 // share the sunlit shallows with red-capped milfoil.
 const patches=2+floor(R()*2.73+1.063*wind)
 for(let k=0;k<patches;k++){
   const p=X+width*R(),q=Z+width*R(),D=-h(p,q)
   if(D<.74||D>22||D>13&&R()>.42)continue
   const high=1-smooth(6,17,D)
   const green=R(),id=D>12?7:green<.46?5:green<.71?6:green<.85?7:8
   const height=min(D-.418,(.47+.95*R())*(.51+high)*(id===7?.68:1))
   const n=4+floor(R()*7+high*3)
   for(let u=0;u<n;u++){
     const a=u*2.399+R()*.45,r=.55*sqrt(u)
     const l=height*(.64+R()*.66-.23*u/n)
     const t=R()<.73?id:7,B=t===7?.42+.32*R():.59+.48*R()
     scatter(t,p+r*cos(a),q+.88*r*sin(a),a,B,t===7?min(l,.72):l,B)
   }
 }
 return items
}
// Fronds spilling over the stern rail, and short necklaces of growth along
// the leeward side. Leave the bow bell, mail and nameplate clear.
export function postscript(h,forms){
 const R=rng('Last sailing'),{items,scatter,put}=tileWorld(h,forms,R)
 function lace(x,z,n,reach){
   for(let j=0;j<n;j++){
     const u=x+.43*R()-.215,v=z+.32*R()-.16
     if(abs(v)>beam(u+250)-.098)continue
     const f=.29+.174*R(),sy=reach*(.51+.53*R())
     put(R()<.49?7:5,u,-7.487+deck(u+250,v),618+v,TWO*R(),f,sy,f)
   }
 }
 for(const side of [-1,1]){
   for(let i=0;i<6;i++)lace(-264.96+3.4*R(),side*(.61+.83*R()),4,.53)
   for(let i=0;i<11;i++)lace(-260+9*R(),side*(2.61+.28*R()),4,.41)
 }
 lace(-240.35,-1.69,9,.273)
 for(const side of [-1,1]){
   for(let i=0;i<24;i++){
     const x=-264+13*R(),z=(side===1?621.53:614.3)+.73*(R()-.5)
     const sy=min(3.64,-7.04-h(x,z))*(.46+.56*R())
     if(sy>.41)scatter(R()<.67?5:6,x,z,R()*TWO,.846,sy,.93,true)
   }
 }
 for(let j=0;j<18;j++)scatter(j%2?5:8,-267+.93*cos(2.387*j),619+.75*sin(2.387*j),j,.66,.67+1.28*R(),.74,true)
 lace(-264,.184,6,.412)
 return items
}
