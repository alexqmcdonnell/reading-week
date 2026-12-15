// The diving club's painted timber and hollow copper channel floats.
// On the lake the red field with a diagonal white bar means divers below.
import * as T from '../vendor/three.module.js'
import {Paper,gold,brass,cream,sky,ink,soot,teal,wood,lemon,flame,PI,tau,sin,cos,hypot} from '../festival/cane.js'
const stations=[[-238,618],[-275,591],[419,482],[512,207],[603,-95],[356,-440],[33,-622],[-399,-493],[-614,86]]
const patina=0x297878,lint=0xf1ede1,red=0xe72b1c,shade=0x9d201c
function mould(skin){
 const a=new Paper(skin)
 const lathe=(y,r,h,u,c,e=-.5,n=14)=>a.rod([0,y,0],[0,h,0],r,c,e,n,u)
 lathe(-.4,.08,-.16,.61,ink)
 lathe(-.16,.61,.12,.61,teal)
 lathe(.12,.61,.21,.58,cream,.15)
 lathe(.21,.58,.28,.54,ink)
 lathe(.28,.54,.28,.064,patina)
 lathe(.28,.49,.37,.45,brass)
 lathe(.37,.45,.39,0,wood)
 lathe(.28,.089,2.49,.039,ink)
 lathe(.93,.104,1.65,.104,brass)
 lathe(1.17,.176,1.37,.176,0x4eecbd,2.9)
 for(const y of [1.15,1.34,2.39])lathe(y,.182,y+.046,.182,gold)
 lathe(1.39,.185,1.5,.053,teal)
 for(let i=0;i<16;i++){
    const u=tau*i/16,v=tau*(i+1)/16
    const l=t=>[.503*cos(t),.591,.503*sin(t)]
    a.rod(l(u),l(v),.091,i%4===1?lint:flame,-.225,8)
    if(i%4===0){
      const x=cos(u),z=sin(u)
      a.rod([x*.436,.25,z*.436],[x*.492,.51,z*.492],.021,soot)
      a.bend([[x*.401,.566,z*.401],[x*.411,.682,z*.411],[x*.594,.682,z*.594],[x*.601,.521,z*.601]],.017,brass)
      a.rod([x*.175,1.16,z*.175],[x*.175,1.39,z*.175],.012,ink)
    }
 }
 a.sphere(0,2.49,0,.112,.112,.112,gold,-.7)
 const pt=(u,v)=>[.053+u*.928,2.342-v*.67+.12*u*sin(u*4.33),u*.038+.122*sin(u*6.4+v*.5)]
 for(let j=0;j<12;j++){
    const u=j/12,v=(j+1)/12
    const row=(t,i)=>pt(t,[0,Math.max(.0,t*1.08-.183),Math.min(1.,t*1.08+.11),1][i])
    for(let k=0;k<3;k++)a.quad(row(u,k),row(v,k),row(v,k+1),row(u,k+1),k===1?lint:j===11?shade:red,.13)
 }
 return a.finish('B. U. Divers • 1936')
}
function lens(){
 const tex=document.createElement('canvas');tex.width=tex.height=128
 const c=tex.getContext('2d')
 const glow=c.createRadialGradient(64,64,0,64,64,64)
 glow.addColorStop(0,'#ffffff');glow.addColorStop(.12,'#befff5da')
 glow.addColorStop(.26,'#66ffe19a');glow.addColorStop(.69,'#6dffd113');glow.addColorStop(1,'#58fdc600')
 c.fillStyle=glow;c.fillRect(0,0,128,128)
 const light=new T.CanvasTexture(tex)
 return new T.SpriteMaterial({map:light,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:true})
}
export function buoys(g){
 const {camera:c,player:p}=g
 const group=new T.Group();group.name='The emerald necklace';g.scene.add(group)
 const list=stations.map(([x,z],i)=>({x,y:0,z,i}))
 let skin,base,light,nearest=null
 function update(){
   if(g.menu||g.deep?.active&&g.camera.position.y<0){
     group.visible=false;nearest=null;return
   }
   group.visible=true
   nearest=null
   let min=17
   for(const spot of list){
      const {x,z,i}=spot,d=hypot(x-p.x,z-p.z)
      if(d<min){nearest=spot;min=d}
      const far=hypot(x-c.position.x,z-c.position.z)
      const show=far<253
      if(!spot.mesh&&show){
         base??=mould(g.loonlight.bird.skin)
         light??=lens()
         const m=spot.mesh=base.clone(),s=spot.lens=new T.Sprite(light)
         m.position.set(x,.03,z)
         s.position.set(0,1.253,0);m.add(s);group.add(m)
      }
      if(!spot.mesh)continue
      const m=spot.mesh
      if(!(m.visible=show))continue
      const t=g.time+i*10.3
      m.position.y=.018+.079*sin(1.762*t)+.039*sin(t*4)
      m.rotation.set(.081*sin(1.4*t),.57+.148*sin(.826*t)+.063*sin(5.173*t),.07*sin(2.723*t))
      const pulse=Math.max(0,sin(t*3.65))**16
      const r=(1.44+Math.min(2.6,far*.027))*(1+.81*pulse)*(1.4-.56*g.light)
      spot.lens.scale.setScalar(r)
   }
 }
 return {list,update,get near(){return nearest}}
}
