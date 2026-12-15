// Handmade football, number bibs and pull-away flags. The bib moves
// with the actor's jacket. Nothing here alters a resident's usual kit.
import * as T from '../vendor/three.module.js'
import {Sculpt} from '../actors/sculpt.js'
import {clamp} from './fields.js'
const {PI,sin,cos}=Math
const fir=0x113f2f,buckskin=0xdfbd86,rust=0x932b20,letter=0xffedcb
export function pigskin(a){
 // The seams run lengthwise, on a meridian. Long axis is local Z.
 const radii=[.094,.092,.087,.078,.065,.049,.029,.012,.002]
 a.at(0,0,0,[PI*.5,0,0],()=>{
   const shape=[]
   for(let j=-8;j<=8;j++)shape.push([.019*j,radii[Math.abs(j)]])
   a.section(0,0,0,0x9e421e,shape,16)
   for(const s of [-1,1]){
      const y=s*.091
      a.section(0,0,0,letter,[[y-.01,.055+s*.009],[y+.01,.055-s*.009]],16)
   }
   for(let i=0;i<4;i++){
     const t=PI*.5*i,p=[]
     for(const [h,r] of shape)p.push([sin(t)*r,h,cos(t)*r])
     a.pipe(p,.00123,0x562814,4)
   }
   a.rod([0,-.051,.087],[0,.051,.087],.0072,letter,7,.0072,true)
   for(let i=0;i<8;i++){
     const h=.0136*i-.0476,r=.097-h*h*3.8
     a.rod([-.0211,h,r],[.0211,h,r],.0042,letter,6)
   }
 })
}
export function strip(a,red=false){
 // Two stitched pennants lie over the waistband. On a sprint the hem
 // curls up and follows the hip instead of cutting through the legs.
 a.section(0,0,0,red?0xf74916:0xffbb17,[[-.411,.031,.004,.071,.041],[-.38,.046,.005,.055,.044],
    [-.276,.052,.005,.021,.04],[-.132,.051,.007,.037,.023],[-.05,.05,.008,.008,.006],[.033,.05,.011]],6,5)
 for(let i=0;i<2;i++)a.block(.044,-.352+i*.029,.05-i*.01,.093,.014,.016,letter,.002,6)
 a.block(0,.018,.005,.099,.073,.024,red?0xa41a0e:0xe88816,.002,8)
}
const join=[119,36,93,109,46,107,123,37,127,111]
const shapeCache=new Map()
let weave=null
function shirt(home,number){
 const a=new Sculpt(),dye=home?fir:rust,piping=home?buckskin:letter
 const knit=(rows,c)=>a.section(0,0,0,c,rows,12,3.72)
 knit([[.024,.219,.155],[.093,.227,.158],[.16,.213,.157],[.291,.214,.165],
    [.392,.228,.158],[.431,.222,.146],[.462,.197,.129],[.482,.158,.12],[.497,.103,.089]],dye)
 knit([[.028,.221,.159],[.062,.23,.162]],home?0x092b25:0x5a2024)
 knit([[.06,.23,.163],[.079,.231,.163]],piping)
 knit([[.419,.229,.157],[.442,.217,.147]],piping)
 knit([[.469,.198,.13],[.489,.141,.122]],piping)
 // Stitched player numbers. The reverse face reads the same.
 for(const d of [-1,1]){
   a.at(0,.251,.167*d,[0,d>0?0:PI,0],()=>{
     for(let j=0;j<=1;j++){
        const mask=join[j?number%10:Math.floor(number/10)]
        for(let i=0;i<7;i++)if(mask&(1<<i)){
           const flat=i%3===0
           const y=flat?(3-i)*.022:i<3?.033:-.033
           const x=(j-.5)*.122+(flat?0:i%3===1?-.039:.039)
           const w=flat?.092:.022,h=flat?.023:.072
           a.block(x,y,.001,w,h,.004,letter,.001,6)
        }
     }
     a.block(0,-.117,0,.081,.009,.008,piping,.001,6)
   })
 }
 return a.finish()
}
export function number(rig,q){
 if(rig.practiceShirt)return
 const digit=q.number
 let shape=shapeCache.get(digit)
 if(!shape){shape=shirt(q.home,digit);shapeCache.set(digit,shape)}
 const m=new T.Mesh(shape,weave??=new T.MeshLambertMaterial({vertexColors:true,emissive:0x14110c}))
 m.name='West Field · No. '+digit
 m.scale.x=rig.appearance.width
 m.castShadow=m.receiveShadow=true
 rig.bones[0].add(m);rig.practiceShirt=m
}
export function athlete(q,home,num){
 q.home=home;q.uniform=number;q.number=num
 return q
}
const position=[0,0,.037],rotation=[0,0,0]
export function belt(kit,q,side=0){
 if(q.hidden)return
 const speed=clamp(q.run*.151)
 const t=q.stride+q.seed
 for(let s=-1;s<=1;s+=2){
   if(s===side)continue
   const rip=speed*.069*sin(t*2.12+s)
   const key=s===1?(q.east??=q.number+'e'):(q.west??=q.number+'w')
   position[0]=s*.233;position[1]=.956-.131*(q.duck||0)
   rotation[0]=-(.282+.784*speed+rip);rotation[1]=s*1.116;rotation[2]=s*(.093+rip)
   const part=kit.gear(q,q.home===false?'awayStrip':'pennant',key,position,rotation)
   if(s<0)part.scale.x*=-1
 }
}
export function carry(q,b,grip,forward=0){
 const x=grip[0],y=grip[1],z=grip[2]-forward,c=cos(q.angle),s=sin(q.angle)
 const k=q.scale||1
 b.u=q.u+(x*c-z*s)*k;b.v=q.v-(x*s+z*c)*k;b.h=q.h+y*k
 b.du=b.dh=b.dv=0;b.angle=-.561;b.heading=q.angle+.24;b.pitch=-.19
}
