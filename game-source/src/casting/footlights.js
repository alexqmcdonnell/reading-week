import * as T from '../vendor/three.module.js'
import {Sculpt,PI,sin,cos,abs,group,clamp,smooth,
 pine,foam,gilt,ochre,glow,coal,rust,ivory,shade,granite,plaque,touchBell} from './foundry.js'

function steps(a,theta,r0,r1,y,h,tone){
 const n=5
 const arc=(u,r,k)=>[sin(theta+u)*r,k,cos(theta+u)*r]
 for(let j=0;j<n;j++){
   const u=(j/n-.5)*.271,v=((j+1)/n-.5)*.271,b=a.v.length/3
   for(const [f,d] of [[u,r0],[v,r0],[u,r1],[v,r1]])a.pt(...arc(f,d,y+h),0,1,0,tone)
   a.index.push(b,b+2,b+1,b+2,b+3,b+1)
 }
 for(const r of [r0,r1])for(let j=0;j<n;j++)
 a.rod(arc((j/n-.5)*.271,r,y+h-.012),arc(((j+1)/n-.5)*.271,r,y+h-.012),.024,ochre,6)
 for(const s of [-1,1])a.rod(arc(s*.136,r0,y+h-.012),arc(s*.136,r1,y+h-.012),.027,ochre,6)
}
// Each key is a real brass inlay between the path and the back door.
// Two tap shoes and the glass eye one can strike with either heel.
function key(shop,stage,i,angle){
 const a=new Sculpt()
 const dark=i%2===1
 const tint=dark?pine:0xcd9e5d
 steps(a,angle,1.407,4.416,-.069,.148,tint)
 const toe=group(stage)
 a.at(0,0,0,[0,angle,0],()=>{
   for(const s of [-1,1]){
    const ink=dark?gilt:coal
    a.at(s*.112,.091,3.582+s*.139,[0,s*.339,0],()=>{
      a.oval(0,.004,-.063,.087,.018,.155,ink,11,5,2.38)
      a.block(0,0,.131,.139,.031,.096,ink,.012,8,5.31)
    })
    a.rod([s*.215,.092,1.773],[s*.492,.092,4.022],.015,dark?gilt:pine)
    a.oval(s*.268,.097,2.712,.029,.014,.029,ochre)
   }
   a.rod([0,.081,2.72],[0,.104,2.72],.169,coal,14,.151,true)
   a.rod([0,.084,1.661],[0,.106,1.661],.096,dark?gilt:pine,14,.081,true)
   a.rod([0,.089,3.092],[0,.099,3.092],.031,dark?gilt:pine,9,.027,true)
 })
 const mat=shop.base.clone()
 mat.emissive=new T.Color(0xea7413)
 mat.emissiveIntensity=0
 shop.mesh(toe,a,mat)
 const b=new Sculpt()
 b.oval(0,.117,2.72,.127,.039,.127,ivory,13,5)
 b.rod([-.36,.101,4.184],[.36,.101,4.184],.018,glow)
 // The opal glass comes through a row of punched slots. One at
 // stage left to seven on the right. The organist added these.
 for(let j=0;j<=i;j++){
   const x=(j-.5*i)*.108
   b.rod([x,.091,1.934],[x*1.095,.091,2.124],.016,glow,6)
 }
 const bulb=shop.mesh(toe,b,new T.MeshBasicMaterial({color:0xffd283}))
 bulb.rotation.y=angle
 return {toe,bulb,mat}
}
export function footlights(shop,stage){
 const a=new Sculpt()
 a.block(0,.036,0,3.23,.224,2.01,granite,.074,22,3.9)
 a.block(0,.226,0,3,.18,1.84,shade,.054,20,3.81)
 a.block(0,.391,0,2.906,.242,1.779,pine,.037,20,3.79)
 a.block(0,.528,0,3.01,.064,1.857,ochre,.028,18,3.81)
 a.block(0,.569,0,2.976,.046,1.794,0x7c2c28,.019,21,3.7)
 a.block(0,.62,0,2.944,.068,1.773,coal,.022,21,3.8)
 for(const s of [-1,1]){
   // Staggered nickel organ pipes frame the old stage door.
   for(let j=0;j<4;j++){
     const x=s*(.92+.151*j),y=2.424-.314*j
     const z=-.613+.107*j
     a.rod([x,.639,z],[x,y,z],.084,j%2?pine:0x8d542d,11,.084,true)
     a.rod([x,y-.071,z],[x,y+.034,z],.097,gilt,12,.099,true)
     a.rod([x,.607,z],[x,.813,z],.099,gilt,11,.086,true)
     a.oval(x,y-.286,z+.081,.048,.11,.013,coal,10)
     a.oval(x,y+.044,z,.057,.073,.057,foam,9)
     a.rod([x,.817,z+.083],[x,y-.421,z+.083],.012,glow)
   }
   a.block(.981*s,.366,.795,.501,.055,.083,gilt,.023,10,4)
   for(let j=0;j<3;j++){
     a.rod([s*(.791+.169*j),.283,.867-j*.047],
       [s*(.791+.169*j),.494,.867-j*.047],.012,ochre)
   }
 }
 const mat=new T.MeshBasicMaterial({color:0xffce5c})
 const bead=new T.SphereGeometry(.071,9,7)
 const lamp=new T.InstancedMesh(bead,mat,7)
 const poses=new T.Object3D()
 for(let i=0;i<7;i++){
   const x=(i-3)*.276,z=.823-.105*((i-3)/3)**2
   a.rod([x,.631,z+.028],[x,.693,z-.002],.09,rust,10,.09,true)
   a.rod([x,.688,z-.002],[x,.709,z-.011],.089,gilt,10,.086,true)
   poses.position.set(x,.726,z-.018);poses.updateMatrix()
   lamp.setMatrixAt(i,poses.matrix)
   lamp.setColorAt(i,new T.Color(0x514232))
 }
 const lip=group(stage)
 shop.mesh(lip,a,shop.base)
 shop.shadow(lip,0,.667,0,.37,.227)
 // One feathered pool from the old limelight, baked on the boards.
 const glass=document.createElement('canvas')
 glass.width=glass.height=128
 const c=glass.getContext('2d'),pool=c.createRadialGradient(64,64,0,64,64,63)
 pool.addColorStop(0,'#ffd478dd');pool.addColorStop(.677,'#ff93164e')
 pool.addColorStop(.871,'#e247092e');pool.addColorStop(1,'#fa3c0800')
 c.fillStyle=pool;c.fillRect(0,0,128,128)
 const map=new T.CanvasTexture(glass)
 map.colorSpace=T.SRGBColorSpace
 const flood=new T.Mesh(new T.PlaneGeometry(2.317,1.58),
  new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 flood.position.y=.662;flood.rotation.x=-PI*.5
 lip.add(flood)
 lip.add(lamp)
 plaque(lip,0,.353,.918,.964,'Seven encores','1936','music')
 const b=new Sculpt()
 b.pipe([[1.227,.611,.333],[1.227,1.153,.333],[1.227,1.153,.604]],.022,ochre,7)
 b.oval(1.227,1.151,.603,.043,.05,.043,gilt)
 shop.mesh(lip,b)
 const bell=touchBell(shop,lip,1.227,1.148,.604)
 const keys=[],angles=[]
 for(let i=0;i<7;i++){
    const th=(i-3)*.292
    keys.push(key(shop,stage,i,th));angles.push(th)
 }
 function at(i,r=3.46){
   const a=angles[i]+stage.rotation.y
   return {x:stage.position.x+r*sin(a),z:stage.position.z+r*cos(a)}
 }
 const dark=new T.Color(0x514232),warm=new T.Color(0xffba36),lit=new T.Color(0xffef91),paint=new T.Color()
 function glowAt(t,d,performing,count,emphasis,pulse,last,finished){
   const drift=performing?0:smooth(13,4,d)
   const night=shop.evening
   flood.material.opacity=.119+night*.208+(performing?.251:0)+pulse*.216+finished*.216
   for(let i=0;i<7;i++){
     const here=keys[i]
     const tap=smooth(.485,.022,t-last[i])
     const glow=finished>.01?finished:i<count||i===emphasis?1:0
     const glint=drift*smooth(.19,0,abs(((t*.35-i*.068+7)%1)-.28))
     here.toe.position.y=-.019-.04*tap
     here.mat.color.setScalar(1+night*.784)
     here.mat.emissiveIntensity=.019*night+.57*tap+.113*glint+.155*finished
     here.bulb.material.color.copy(warm).lerp(lit,tap).multiplyScalar(.14+.241*night+.35*glint+.646*tap+.646*finished)
     paint.copy(dark).lerp(lit,clamp(.045+.061*night+.75*glow+.31*pulse+.16*glint))
     lamp.setColorAt(i,paint)
   }
   lamp.instanceColor.needsUpdate=true
 }
 return {at,glowAt,bell}
}
