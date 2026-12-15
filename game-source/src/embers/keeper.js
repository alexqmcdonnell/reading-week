// 1878. The first week the new light at North Head drew only moths.
// Sometimes one of the volunteers still escorts you home.
import * as T from '../vendor/three.module.js'
import {trim} from './rings.js'
import {Sculpt,put,group,sin,cos,min,clip,mix,smooth,exp} from '../fieldwork/art.js'

function build(g){
 const m=new Sculpt(),head=0xffe88c,copper=0xb85319,pearl=0xfffae6
 for(const s of [-1,1]){
   m.oval(s*.071,0,-.033,.066,.004,.059,copper,9,3)
   m.at(.069*s,0,-.044,[0,s*.372,0],()=>{
     m.section(0,0,0,0xffc043,[[-.0035,0,0],[0,.065,.051],[.0041,0,0]],9)
   })
   m.oval(.051*s,0,.039,.044,.003,.051,0xff951d,8,3)
   m.oval(.048*s,.002,.033,.014,.004,.018,0x962b24,7,3)
   m.oval(.089*s,.004,-.049,.018,.004,.016,0x8e441c,8,3)
   m.oval(.088*s,.006,-.049,.011,.004,.01,pearl,7,3)
   m.rod([.018*s,.006,-.006],[.069*s,.008,-.084],.0024,0xffefb8,4)
   m.rod([.013*s,.005,.013],[.079*s,.003,.053],.002,0xffc14e,4)
   m.pipe([[.047*s,0,.051],[.082*s,-.006,.103],[.074*s,-.002,.142,.002]],.008,head,4)
   m.rod([.005*s,.01,-.032],[.021*s,.024,-.078],.002,pearl,5)
 }
 m.oval(0,0,0,.016,.016,.063,head)
 m.oval(0,.006,-.029,.02,.022,.023,pearl)
 const root=group(g.scene),phase={value:0}
 root.name='Night volunteer'
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
   s.uniforms.fold=phase
   s.vertexShader='uniform float fold;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float h=fold*smoothstep(.008,.024,abs(position.x));
     transformed.x*=cos(h);
     transformed.y+=abs(position.x)*sin(h);
   `)
 }
 mat.customProgramCacheKey=()=> 'keeper1'
 const wings=put(root,trim(m.finish()),mat)
 wings.name='Night volunteer'
 const glow=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec2 p;
    void main(){
      p=position.xy*2.;
      vec4 mv=modelViewMatrix*vec4(0.,0.,0.,1.);
      mv.xy+=position.xy*length(modelMatrix[0].xyz);
      gl_Position=projectionMatrix*mv;
    }`,
  fragmentShader:`varying vec2 p;
    void main(){
      float q=max(0.,1.-length(p));
      gl_FragColor=vec4(1.,.51,.067,.347*q*q*q);
      #include <colorspace_fragment>
    }`})
 const halo=put(root,new T.PlaneGeometry(.836,.836),glow)
 halo.renderOrder=9
 return {root,wings,phase,halo,mat}
}

export function keeper(g){
 const p=g.player,aim=new T.Vector3(),origin=aim.clone()
 let moth,until=-1,born=-3,call=-5,level=0,lastBell=-4,s,perfect=false,nest=0
 let choir,chorus=-50,stage=null,lights=0
 const glance=new T.Vector3(),body=new T.Object3D()
 function seasons(){
   let length=44
   lights=0
   for(const value of Object.values(g.profile.notes.embers?.recipes||{})){
     length+=value===2?13:8
     if(value)lights++
   }
   return length
 }
 function begin(at){
   if(g.time-chorus<12)return
   stage=at;chorus=g.time
 }
 // A very even roast brings in the night shift. Each of the places
 // visited sends another little light to join the round. Once they've
 // visited all four, a bell by any live fire calls them back.
 function round(t){
   const age=t-chorus
   if(age>8.69||!stage||!stage.base.visible){
     if(choir)choir.visible=false
     return
   }
   if(!choir){
     choir=new T.InstancedMesh(moth.wings.geometry,moth.mat,6)
     choir.frustumCulled=false;choir.name='The night shift'
     g.scene.add(choir)
     const colours=[0xf6a970,0xffedb4,0xf8c6ff,0xcdfafd,0xee9277,0xfffcda]
     for(let i=0;i<6;i++)choir.setColorAt(i,new T.Color(colours[i]))
   }
   choir.visible=true;choir.count=min(6,2+lights)
   for(let i=0;i<choir.count;i++){
     const u=clip((age-i*.189-.11)/7.636)
     const swell=sin(u*Math.PI)
     const a=i*2.4+u*11.54
     const r=.381+swell*(1.281+.314*cos(i*38.73+u*8.168))
     const h=.734+swell*(.576+.351*sin(u*27.12+i*3.64))+.186*cos(a*4.317)+u*u*u*u*3.225
     stage.point(r*sin(a),h,.218+r*cos(a),body.position)
     body.rotation.set(-.297+.238*sin(a*2.17),-a-1.571,.637*cos(a*3.319),'YXZ')
     body.scale.setScalar((.719+.168*sin(i)) * smooth(swell/.318))
     body.updateMatrix()
     choir.setMatrixAt(i,body.matrix)
     if(i===0)glance.copy(body.position)
   }
   choir.instanceMatrix.needsUpdate=true
 }
 function birth(site,from,gold){
   s=site;perfect=gold;born=call=g.time
   until=g.time+seasons()+(gold?23:0)
   if(gold)begin(site)
   origin.copy(from)
   level=0
 }
 function update(dt,night,live,site){
   const tap=g.bellTap,t=g.time
   if(tap&&tap.time>lastBell){
     lastBell=tap.time
     if(night&&g.profile.notes.embers){
       call=t;until=t+seasons()
       if(site&&lights>=4&&(tap.x-site.x)**2+(tap.z-site.z)**2<89)begin(site)
     }
   }
   if(t>until&&level<.001)return
   const age=t-born,song=t-call
   const reach=age<3.761&&s&&live
   const near=live?.linger
   const visible=(night||age<7)&&(!g.activity||reach||near||!g.activity.exclusive)&&
     (reach||p.y>-.2&&!g.world.indoor(p.x,p.z))
   const k=visible?smooth((until-t)/2.175):0
   level=mix(level,k,1-exp(-dt*(k>.1?7:4.4)))
   if(level<.001&&k===0){
     if(moth)moth.root.visible=false
     if(choir)choir.visible=false
     return
   }
   moth??=build(g)
   round(t)
   const {root,phase,halo,mat}=moth
   const fly=!reach&&p.speed>.754,still=p.grounded&&p.mode==='foot'&&p.speed<.227
   nest=mix(nest,still&&!live&&song>5.414?1:0,1-exp(-dt*2.732))
   const a=sin(2.277*t),h=sin(4.873*t)
   if(reach){
     s.point(.715-.198*cos(age*4.814),1.208+.124*a,1.419-.317*sin(age*2.746),aim)
     aim.lerpVectors(origin,aim,smooth(age/.611))
     aim.y+=.368*sin(Math.PI*min(1,age/.611))
   }else if(near){
     const a=.741*t
     live.s.point(.519*sin(a)+.412*cos(a*1.38),1.271+.156*h+.511*nest,.513*cos(a*1.74)+.217,aim)
   }else{
     const yaw=p.yaw,forward=.723+.181*cos(t*2.15)
     const orbit=smooth((1.816-song)/1.071),arc=orbit*6.283
     const dx=sin(yaw+arc),dz=cos(yaw+arc)
     const across=mix(.674+.174*a,.234,nest)
     const gap=mix(forward+.156*fly,-.013,nest)
     const y=p.mode==='bike'?1.56:p.mode==='canoe'?1.18:1.495
     aim.set(p.x+across*dz+gap*dx,p.y+y+.111*h*(1-nest)+.466*orbit,p.z+across*dx-gap*dz)
   }
   const rapid=age<2.146||song<.16||root.position.distanceToSquared(aim)>25
   root.position.lerp(aim,rapid?1:1-exp(-dt*(fly?13.833:6.0)))
   root.visible=true
   root.rotation.set(.315+.228*a+nest*.91,-p.yaw+.68*a,.351*cos(t*3.58),'YXZ')
   const size=(.871+.041*h-.229*nest)*level
   root.scale.setScalar(size*(reach?1.146:1))
   phase.value=.261+sin(t*29.717+2.71*h)*(.972-.717*nest)
   halo.scale.setScalar(1+.091*a+.323*perfect)
   mat.color.setRGB(1,mix(.864,1,perfect),mix(.72,1,perfect))
 }
 function light(x,y,z,out){
   if(level<.001||!moth)return
   const a=moth.root.position
   const d=(x-a.x)**2+(y+1.2-a.y)**2+(z-a.z)**2
   if(d>9)return
   const u=level*(.773+.11*sin(g.time*3.677))*(1-smooth(d/9))
   if(u>out.amount){out.x=a.x;out.y=a.y;out.z=a.z;out.amount=u}
 }
 return {birth,update,light,get glance(){return choir?.visible&&g.time-chorus>1&&g.time-chorus<7?glance:null}}
}
