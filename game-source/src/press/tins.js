import * as T from '../vendor/three.module.js'
import {box} from './linocut.js'
import {Paper,ink,brass,gold,cream,spruce,wine,wood,orange,sky,lemon,teal} from '../festival/cane.js'
const {cos,sin,hypot,abs,min,floor,PI}=Math
// The same prop that turns in the wind at the loan stand is the guide
// you can take with you. No desk clerk, no office hours.
const wanted=[
 [-3.92,9.82,1.9,21,['art','pedal','sky']],
 [7.32,-13.8,1,-14,['sky','social','art']],
 [-18,35,-15,39,['photo','kitchen','jump']],
 [34,121,37,124,['jump','paddle']],
 [14,-121,7,-117,['wild','hike']],
 [61,287,65,289,['paddle','flight']],
 [-211,-93,-216,-95,['sport','hike']],
 [-302,-283,-301,-278,['hike','sky']],
 [282,228,285,224,['music','paddle']],
 [-231,233,-223,232,['photo','sport','music']],
 [-281,464,-286,460,['paddle','social']],
 [339,66,342,73,['wild','paddle','music']]
]
function tin(skin){
 const m=new Paper(skin)
 function solid(x,y,z,w,h,d,c,e=-.5){
  const at=(i,j,k)=>[x+i*w/2,y+j*h/2,z+k*d/2]
  for(const side of [1,-1]){
    m.quad(at(1,-1,side),at(-1,-1,side),at(-1,1,side),at(1,1,side),c,e)
    m.quad(at(side,-1,1),at(side,-1,-1),at(side,1,-1),at(side,1,1),c,e)
    m.quad(at(-1,side,1),at(-1,side,-1),at(1,side,-1),at(1,side,1),c,e)
  }
 }
 const pole=(y,h,r,c)=>m.rod([0,y,0],[0,y+h,0],r,c,-.52,10)
 pole(-.18,.93,.069,spruce)
 for(const [y,h,r,c] of [[-.06,.15,.194,ink],[.09,.12,.143,teal],[.21,.06,.124,brass],[.63,.1,.12,brass]])pole(y,h,r,c)
 solid(0,1.182,0,.807,.95,.397,ink)
 solid(0,1.19,0,.826,.878,.376,orange)
 solid(0,1.68,0,.895,.081,.52,gold)
 solid(0,1.61,0,.856,.073,.495,ink)
 solid(0,.743,.019,.852,.061,.441,brass)
 for(const y of [1.384,.884])for(const s of [-1,1]){
   for(let j=0;j<4;j++)solid(s*.419,y+j*.034,0,.027,.017,.196,wine)
 }
 // A shallow case of overlapping, differently coloured handbills.
 for(const side of [1,-1]){
   for(let i=-1;i<2;i++)for(let j=0;j<3;j++){
      solid(i*.235,1.588-.047*j,.217*side+.018*side*j,.214,.273,.015,cream,.081)
      solid(i*.235,1.612-.047*j,.226*side+.019*side*j,.195,.136,.004,[sky,orange,gold][j],.12)
   }
   solid(0,1.32,.267*side,.782,.197,.066,teal)
   solid(0,1.408,.267*side,.819,.026,.081,brass)
 }
 pole(1.706,.374,.022,brass)
 pole(1.729,.088,.066,spruce)
 const rig=m.finish('Outings · tin')
 const u=new Paper(skin)
 u.sphere(0,0,0,.08,.062,.081,gold,-.76)
 for(let s of [-1,1]){
    const tip=[0,-.012,-.428]
    u.quad(tip,[s*.349,.13,.302],[s*.078,.045,.222],tip,cream,.23)
    u.quad(tip,[s*.318,.116,.227],[s*.249,.091,.216],tip,orange,.36)
    u.quad(tip,[s*.078,.045,.222],[0,-.136,.293],tip,lemon,.2)
 }
 return {rig,spinner:u.finish('Outings · vane')}
}
export function stands(g){
 const w=g.world,sites=[],claims=g.commons.claims
 function clear(x,z,yaw){
   const h=w.height(x,z)
   if(h<.32||w.path(x,z)<.6||!w.clear(x,z,.722)||w.indoor(x,z))return false
   if(!w.clear(x+sin(yaw)*1.14,z+cos(yaw)*1.14,.43))return false
   if(claims.some(t=>(x-t.x)**2+(z-t.z)**2<(t.r+.65)**2))return false
   if(w.spots.some(t=>(x-t.x)**2+(z-t.z)**2<6.28))return false
   if(w.stations.some(t=>(x-t.x)**2+(z-t.z)**2<7.12))return false
   if(w.seats.some(t=>(x-t.x)**2+(z-t.z)**2<3))return false
   return true
 }
 const c=document.createElement('canvas');c.width=c.height=512
 box(c.getContext('2d'))
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const art=new T.MeshBasicMaterial({map,toneMapped:false})
 const plane=new T.PlaneGeometry(.721,.717)
 const {rig,spinner}=tin(g.loonlight.bird.skin)
 for(const [i,[X,Z,u,v,keys]] of wanted.entries()){
   for(let j=0;j<360;j++){
     const r=.32*Math.sqrt(j),x=X+r*cos(j*2.399963),z=Z+r*sin(j*2.399963)
     const yaw=Math.atan2(u-x,v-z)
     if(!clear(x,z,yaw))continue
     const y=w.height(x,z)
     const root=new T.Group(),pole=rig.clone(),vane=spinner.clone()
     root.position.set(x,y,z);root.rotation.y=yaw
     root.name='Outings · Box '+(i+1)
     g.scene.add(root);root.add(pole,vane)
     vane.position.y=2.064;vane.rotation.y=i
     for(let s of [-1,1]){
        const plaque=new T.Mesh(plane,art)
        plaque.rotation.y=s<0?PI:0;plaque.position.set(0,1.187,.322*s)
        root.add(plaque)
     }
     root.visible=false
     w.disc(x,z,.341,y-.26,y+1.82,'soft')
     sites.push({x,y,z,yaw,i,id:'tin'+i,name:'Outings · Campus guides',keys,root,vane,pole})
     break
   }
 }
 function update(){
    const eye=g.camera.position
    for(const s of sites){
      const d=(eye.x-s.x)**2+(eye.z-s.z)**2
      if(d>73*73){s.root.visible=false;continue}
      s.root.visible=true
      s.pole.castShadow=d<441
      s.vane.rotation.y=1.08-s.yaw+sin(.559*g.time+s.i*2.21)*.66+sin(.827*g.time)*.33
      s.vane.rotation.x=.071*sin(1.17*g.time+s.i*.34)
    }
 }
 return {sites,update}
}

