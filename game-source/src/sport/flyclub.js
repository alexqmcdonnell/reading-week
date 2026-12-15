// The Fly Club's pawprints. Brass rims and a little untucked satin.
// A young campus society, or an especially good excuse for fetch?
import * as T from '../vendor/three.module.js'
import {Sculpt} from '../actors/sculpt.js'
import {buildTuesday} from '../life/toller.js'
import {mould} from './saucer.js'
const {PI,sin,cos}=Math
const red=0xd52c27,navy=0x193131,mint=0x19ab9e,cream=0xfffdde,amber=0xffb010
function rosette(d,x,y,z,k){
   d.at(x,y,z,[0,PI/2,0],()=>{
     d.ring(0,0,0,.908*k,.094*k,amber,26)
     d.oval(0,0,0,.103*k,.862*k,.862*k,red,16,8)
     for(const a of [-1,1]){
       d.oval(-.099*k,-.222*k,.182*k*a,.065*k,.236*k,.254*k,cream,8,4)
       d.oval(-.106*k,.342*k,.148*k*a,.052*k,.173*k,.117*k,cream,8,4)
       d.oval(-.101*k,.132*k,.433*k*a,.052*k,.172*k,.119*k,cream,8,4)
     }
   })
   for(const a of [-1,1]){
      d.at(x+a*.421*k,y-.994*k,z-.22*k,[0,0,a*.35],()=>{
        d.block(0,0,0,.58*k,1.024*k,.138*k,navy,k*.01,6)
        d.block(0,-.334*k,.077*k,.581*k,.095*k,.027*k,amber,k*.01,6)
      })
   }
}
function hoops(){
   const d=new Sculpt()
   d.at(0,0,0,[0,PI/2,0],()=>{
     d.ring(0,0,0,1,.049,amber,64)
     d.ring(0,0,0,1.081,.0194,navy,64,5)
     for(let j=0;j<12;j++)d.ring(0,0,0,1,.053,cream,4,6,PI*j/6,.174)
   })
   rosette(d,0,1.145,.074,.228)
   return d.finish()
}
function marker(){
   const d=new Sculpt()
   d.rod([0,0,0],[0,1.94,0],.046,0x855035,10,.036)
   d.oval(0,1.946,0,.068,.068,.068,amber,10,7)
   d.rod([0,0,0],[0,.24,0],.093,navy,10,.093,true)
   d.rod([0,.22,0],[0,.25,0],.095,amber,10,.095,true)
   for(let i=0;i<13;i++){
     const t=i/13,h=.478-.392*t,dy=.051*sin(t*6)
     d.block(.008+t*.95,1.626+dy,.092*sin(t*8),.085,h,.072,t<.27||t>.364&&t<.50?red:amber,.007,6)
   }
   rosette(d,0,1.10,.133,.287)
   return d.finish()
}
function footprint(){
  const f=new T.Mesh(new T.CircleGeometry(1,21),
    new T.MeshBasicMaterial({color:0x171221,opacity:.305,transparent:true,depthWrite:false}))
  f.rotation.order='YXZ';f.rotation.x=-PI/2
  return f
}
export function flyClub(g){
  const rig=buildTuesday(g,'varsity'),w=g.world
  const root=new T.Group(),rings=new T.Group()
  root.name='West Field • Fly Club'
  root.add(rings)
  g.scene.add(root);rings.visible=false
  const hoop=hoops()
  const row=Array.from({length:3},()=>{
    const hoopMesh=new T.Mesh(hoop,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,transparent:true,depthWrite:true}))
    rings.add(hoopMesh)
    return hoopMesh
  })
  function painted(geom,light){
    const obj=new T.Mesh(geom,new T.MeshLambertMaterial({vertexColors:true,emissive:light}))
    obj.castShadow=true;obj.receiveShadow=true;root.add(obj)
    return obj
  }
  const disc=painted(mould(),0x380907);disc.scale.setScalar(1.134)
  const post=painted(marker(),0x150501)
  post.position.set(-221.884,w.height(-221.884,103.41),103.41)
  post.rotation.y=2.627
  const d=new Sculpt()
  rosette(d,0,0,0,.083)
  const medal=painted(d.finish(),0x291304)
  const shade=footprint(),spot=footprint()
  root.add(shade,spot)
  function pose(d,t,won){
    rig.pose(d,t,(x,y,z,f,w,yaw)=>{
      shade.position.set(x,y+.022,z)
      shade.rotation.y=-yaw;shade.scale.set(w,f,1)
      shade.material.opacity=.34/(1+d.lift)
    })
    medal.visible=won
    if(won){
      // Left collar tab. The bib sits below the corner of the jaw.
      const a=d.yaw,c=cos(a),s=sin(a)
      medal.position.set(d.x+.154*c+s*.332,d.y+d.lift+.474-d.dip*.152-.062*d.sitting,d.z+.154*s-c*.332)
      medal.rotation.set(.16,PI*.688-a,.28*sin(d.stride),'YXZ')
    }
  }
  function mark(){
    const {x,y,z}=disc.position,base=w.height(x,z)
    spot.position.set(x,base+.024,z);spot.scale.set(.167,.165,1)
    spot.material.opacity=.523/(1+(y-base)*.33)
  }
  return {root,rig,rings,row,disc,pose,mark}
}
