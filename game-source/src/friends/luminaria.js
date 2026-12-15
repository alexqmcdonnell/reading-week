// A pocket interpretation of the engineering students' loon. Warm paper
// shades, the little bronze rings of a borrowed fishing pole, cotton line.
import * as T from '../vendor/three.module.js'
import {limbs} from '../actors/outfits.js'
import {cs as C,group,model,line,canvas,flag,put,paper,clip,mix,PI,tau,smooth,exp} from '../fieldwork/art.js'
import {gap,sin,cos,face,relative,max,min} from './motion.js'
const tones=[0xff7f4c,0xf1b729,0x78dbb0,0xe0698a,0x58d5ed,0xdba3fa,0xfbd84c]
const cream=0xfff2ae,wood=0x642e29,light=0xffd44e
const temp=new T.Vector3()
let halo
function emit(){
 return paper(0xffffff,{vertexColors:true,toneMapped:false,fog:false})
}
function body(root,ink){
 const mesh=model(root,m=>{
   m.oval(0,0,.018,.239,.215,.378,cream,10,7)
   m.oval(0,.051,.078,.237,.18,.349,ink,11,7)
   m.rod([0,.082,-.202],[0,.314,-.273],.139,0x323136,7,.114)
   m.rod([0,.205,-.239],[0,.254,-.255],.139,cream,8,.123)
   m.oval(0,.317,-.294,.159,.141,.167,0x272736,9,6)
   m.rod([0,.309,-.387],[0,.331,-.648],.065,light,7,.009,true)
   for(const s of [-1,1]){
     m.oval(.136*s,.345,-.336,.028,.047,.046,0xff6429,7)
     m.oval(.154*s,.352,-.346,.016,.022,.022,cream,7)
     m.rod([.104*s,.023,.22],[.136*s,.26,.491],.096,wood,5,.018)
   }
   for(let i=-3;i<=3;i++){
     const a=i*.402
     const x=.231*sin(a),h=.208*cos(a)
     m.pipe([[0,-.21,-.063],[x*.82,-h,-.102],[x,-h,.03],[x*.87,-h,.132],[0,-.121,.322]],.008,ink,4)
   }
   m.rod([0,-.248,0],[0,-.177,0],.081,wood,8,.091,true)
   m.rod([0,-.22,0],[0,-.204,0],.092,light,8,.088)
   m.at(0,-.267,0,[0,PI/2,0],()=>m.ring(0,0,0,.032,.008,wood,8,4))
 },emit())
 return mesh
}
function wing(root,side,tone){
 const m=model(root,m=>{
    for(let j=0;j<6;j++){
      const x=side*(.431-j*.034),z=-.12+.084*j
      m.rod([0,.013,z],[x,.09+.041*cos(.7*j),z+.272],.083,j%2?0xffebb4:tone,5,.007,true)
      m.oval(x*.46,.104,z+.112,.022,.024,.023,wood,5)
    }
 },emit())
 m.position.set(.123*side,.069,0)
 return m
}
function corona(root,colour){
 if(!halo){
   halo=canvas(96,96,c=>{
     const g=c.createRadialGradient(48,48,0,48,48,48)
     for(const [r,a] of [[0,.87],[.18,.43],[.42,.16],[1,0]])g.addColorStop(r,'rgba(255,255,248,'+a+')')
     c.fillStyle=g;c.fillRect(0,0,96,96)
   })
   if(halo)halo.userData.kept=true
 }
 if(!halo)return
 const s=new T.Sprite(new T.SpriteMaterial({color:colour,map:halo,transparent:true,
   blending:T.AdditiveBlending,depthWrite:false,opacity:.81,toneMapped:false}))
 s.scale.set(2.95,2.23,1);s.position.y=.021
 root.add(s)
 return s
}
export function lantern(g,index){
 const root=group(g.scene),pose=group(root),tone=tones[index],mesh=body(pose,tone)
 root.name='Alumni lantern '+(index+1)
 const wings=[wing(pose,-1,tone),wing(pose,1,tone)]
 const glow=corona(pose,tone)
 const cord=line(root,11,0xe6c891)
 const vector=new T.Vector3()
 function hide(){root.visible=false}
 function show(n,t,beat,angle,flying,lift,stage){
   const actor=n===g.player?g.hero:n.actor
   if(!actor||n!==g.player&&actor.resident!==n){hide();return}
   root.visible=true
   const anchor=actor.bones[limbs[1].hand]
   if(anchor)anchor.getWorldPosition(temp)
   else temp.set(n.x,n.y+1.32,n.z)
   const phase=1.531*index+t*.83
   const a=n.yaw+1.03+.142*sin(phase)
   const hover=relative(n,a,.612+.051*cos(t*.87+index),0)
   const u=clip(flying)
   const height=n.y+2.228+.138*sin(phase)+.142*beat
   const point=pose.position
   point.set(hover.x,height,hover.z)
   if(u>0){
      const r=3.532+.731*sin(angle*2)
      const target=g.loonlight
      const near=stage&&target?.active&&gap(stage,target)<34
      const spark=near?smooth((lift-.525)*2.9):0
      const x=stage.x+cos(angle)*r,z=stage.z+sin(angle)*r
      point.lerp(vector.set(near?mix(x,target.x,spark*.34):x,
        stage.y+3.692+lift*5.38+.422*cos(angle*2+lift),near?mix(z,target.z,spark*.34):z),u)
   }
   const roll=.057*sin(phase*2.4)+.246*u
   pose.rotation.set(.054*sin(phase)-.096*beat,-(n.yaw+.751+.121*sin(phase))*(1-u)+u*(angle+.61),roll,'YXZ')
   const flap=sin(t*(2.31+3.4*u)+index*.7)
   wings[0].rotation.z=-.212-.292*flap;wings[1].rotation.z=.212+.292*flap
   const size=.642+.068*beat+.385*u
   pose.scale.setScalar(size)
   if(glow)glow.material.opacity=.79+.123*sin(phase)
   cord.part.visible=u<.77
   if(cord.part.visible){
     cord.show(k=>[mix(temp.x,point.x,k)+.043*sin(k*PI)*cos(phase),mix(temp.y,point.y-.171,k)-.068*sin(k*PI),
       mix(temp.z,point.z,k)+.03*sin(k*PI)])
   }
 }
 hide()
 return {root,hide,show}
}
