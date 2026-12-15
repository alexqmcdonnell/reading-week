import * as T from '../vendor/three.module.js'
import {model,group,canvas,put} from '../fieldwork/art.js'
import {maple} from '../playbook/ink.js'
const {PI,sin,cos,floor,abs}=Math
const ink=0x172636,bright=0xffec9b,cream=0xfff1c7,metal=0xf4ae36,edge=0x873921
const green=0x15483e,teal=0x247460,red=0xb22b26,deep=0x531623
const spindle=(m,x,y,z,d,r,col,n=10)=>m.rod([x,y,z],[x,y,z+d],r,col,n,r,true)
function casework(m){
  // The cabinet started out as a chocolate machine. Third year machine
  // design students fitted the axle from the theatre's old bicycle.
  const foot=(w,h,y,col,d=.74)=>m.block(0,y,0,w,h,d,col,.026)
  foot(1.21,.35,.081,ink)
  foot(1.15,.11,.238,metal)
  foot(1.08,.16,.29,edge)
  foot(.962,.587,.65,green,.682)
  foot(1.06,.059,.794,teal)
  foot(1.165,.069,.849,metal)
  for(let j=-2;j<=2;j++)m.block(.17*j,.556,.335,.039,.272,.031,teal,.008)
  const centre=1.466
  m.block(0,centre,0,1.71,1.168,.748,deep,.042)
  foot(1.814,.072,.944,red,.793)
  foot(1.799,.061,.966,metal,.826)
  m.block(0,centre,.356,1.573,.982,.163,metal,.041)
  m.block(0,centre,.401,1.521,.938,.084,ink,.026)
  for(const side of [-1,1]){
    for(const i of [-1,1]){
      const z=.337*i
      m.rod([.819*side,.967,z],[.819*side,1.986,z],.049,red,10,.052,true)
      for(let y of [1.021,1.064,1.868,1.931])m.rod([.819*side,y,z],[.819*side,y+.036,z],.063,y===1.064?edge:metal,11,.063,true)
    }
    for(let j=0;j<11;j++)spindle(m,side*.82,1.154+j*.066,.378,.026,.018,bright,7)
    // Rows of cards around the flywheel in each cutaway side.
    m.rod([side*.848,1.455,0],[side*.871,1.455,0],.311,ink,24,.311,true)
    for(let j=0;j<27;j++){
      m.at(side*.881,1.455,0,[2*PI*j/27,0,0],()=>m.block(0,.212,0,.031,.189,.019,j===7?red:j%5?cream:metal,0))
    }
    m.rod([side*.873,1.455,0],[side*.902,1.455,0],.124,metal,16,.119,true)
    m.rod([side*.895,1.455,0],[side*.93,1.455,0],.057,deep,8,.053,true)
  }
  // Double row of illuminated bulbs, stepped oak crown.
  foot(1.83,.078,2.005,red,.809)
  foot(1.89,.053,2.056,metal,.85)
  foot(1.246,.249,2.202,ink,.39)
  foot(1.366,.051,2.32,deep,.433)
  foot(1.212,.048,2.359,metal,.295)
  for(const side of [-1,1]){
    m.oval(side*.74,2.133,0,.129,.127,.119,metal,11)
    m.oval(side*.74,2.137,.012,.103,.126,.127,bright,9)
    for(let i=1;i<12;i++){
      for(let y of [1.996,.939])spindle(m,.077*side*i,y,.401,.03,.018,bright,7)
    }
  }
  spindle(m,0,.568,.361,.067,.171,deep,21)
  spindle(m,0,.568,.423,.026,.157,metal,21)
  spindle(m,0,.568,.434,.033,.13,ink,21)
  for(let j=0;j<6;j++)spindle(m,.09*cos(j*PI/3),.568+.09*sin(j*PI/3),.463,.017,.017,bright,8)
}
function crank(m){
  spindle(m,0,0,0,.071,.047,metal,12)
  m.block(.125,0,.044,.245,.057,.041,metal,.015)
  spindle(m,.252,0,.025,.056,.042,metal)
  spindle(m,.252,0,.055,.217,.023,ink)
  spindle(m,.252,0,.088,.147,.034,red)
  spindle(m,.252,0,.22,.045,.038,edge)
  spindle(m,.252,0,.259,.016,.029,bright)
}
function plaque(c,w,h){
 c.fillStyle='#68202b';c.fillRect(0,0,w,h)
 c.strokeStyle='#f8be57'
 c.lineWidth=3;c.strokeRect(4,4,w-8,h-8)
 c.fillStyle='#ffebae';c.textBaseline='middle';c.textAlign='center'
 c.font='81px Yellowtail, serif'
 c.fillText('Loose Leaf',w/2,55,389)
 for(const s of [-1,1])maple(c,w/2+s*245,56,2.14,s*.47,'#ffcf74')
}
// All components share the pose of the actual cabinet. Kick it back into
// motion any time with a bell. Cards are switched on the pawl, not by blend.
export function cabinet(g,spot,show){
 const root=group(g.scene,spot.x,spot.y,spot.z)
 root.visible=false
 root.rotation.y=-PI/2;root.name='The Huntsman • Loose Leaf'
 const pedestal=model(root,casework)
 const wheel=model(root,crank)
 wheel.position.set(0,.568,.459)
 const plaqueMap=canvas(608,110,plaque)
 put(root,new T.PlaneGeometry(1.158,.209),new T.MeshBasicMaterial({map:plaqueMap}),0,2.198,.202)
 const sheet=canvas(640,388,()=>{})
 sheet.anisotropy=1;sheet.generateMipmaps=false;sheet.minFilter=T.LinearFilter
 const picture=put(root,new T.PlaneGeometry(1.451,.881),new T.MeshBasicMaterial({map:sheet}),0,1.464,.452)
 const ctx=sheet.image.getContext('2d')
 const turn=put(root,new T.PlaneGeometry(1.427,.115),new T.MeshBasicMaterial({color:0xffe6b3}),0,1.88,.459)
 let last='',page=-1
 function update(key,t,focus){
   root.visible=true
   wheel.rotation.z=-t*4*PI
   const f=floor(t*36),k=(f%36+36)%36,adv=t*36-f
   if(key!==last||f!==page){
     last=key;page=f
     ctx.save();ctx.scale(2,2);show(ctx,key,k/36,320,194);ctx.restore()
     sheet.needsUpdate=true
   }
   turn.visible=focus&&adv<.35&&adv>.05
   if(turn.visible)turn.scale.y=.18+.22*sin(adv*3.1416/.35)
   pedestal.castShadow=focus
 }
 return {root,picture,wheel,update}
}
