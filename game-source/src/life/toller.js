// Tuesday, a Nova Scotia duck tolling retriever. One shared skin with
// individually posed ears, jaw, tongue, eyelids, paws and a feathery tail.
import * as T from '../vendor/three.module.js'
import {Sculpt,skin,vec,abs,atan2,hypot,max,min,sin,cos,PI,mix,clamp} from '../actors/sculpt.js'
const {sqrt,acos}=Math
const rust=0xbb4c21,ginger=0xd46b30,pumpkin=0xdf8042,flax=0xfab965,cream=0xfff5db,white=0xfffdf1,
 maho=0x8c331d,chestnut=0x973926,warm=0xe59951,ink=0x2a1621,black=0x100d13,rose=0xed6a77,
 kilt=0x0b474e,plaid=0x387d8a,red=0xaf1938,gold=0xefad32
const torso=0,neck=1,head=2,jaw=3,ears=4,tip=6,eyes=7,tag=8,tail=9,legs=12
const count=24
const redCoat={rust,ginger,pumpkin,flax,maho,chestnut,warm,kilt,plaid}
const blackCoat={rust:0x192029,ginger:0x282936,pumpkin:0x383647,flax:0xdfc5a4,maho:0x171527,
  chestnut:0x282335,warm:0xf2dfb9,kilt:0xad1824,plaid:0xe68218}
function retriever(varsity){
  const {rust,ginger,pumpkin,flax,maho,chestnut,warm,kilt,plaid}=varsity?blackCoat:redCoat
  const m=new Sculpt()
  const O=(...a)=>m.oval(...a),R=(...a)=>m.rod(...a),B=(...a)=>m.block(...a)
  m.joint(torso)
  O(0,-.007,.004,.145,.156,.343,ginger,17)
  O(0,.061,.002,.139,.121,.352,rust,16)
  O(0,0,-.181,.148,.184,.195,ginger,16)
  O(0,-.03,-.258,.129,.158,.133,cream,12)
  O(0,.014,.214,.142,.15,.176,ginger,15)
  for(const s of [-1,1]){
    for(let k=0;k<5;k++){
      const z=.107-k*.063,y=.072-k*.005
      m.at(s*.121,y-.017,z+.036,[.53,.043*s,.086*s],()=>O(0,0,0,.027,.043,.078,k%2?ginger:rust,8))
    }
    O(.127*s,-.009,-.215,.053,.127,.105,ginger,12)
    for(let j=0;j<3;j++){
      m.at(s*(.092-j*.019),-.048-j*.007,-.339,[.18,0,s*.123],()=>O(0,0,0,.028,.068+j*.016,.044,cream,9))
    }
  }
  if(varsity)O(0,.118,-.163,.139,.068,.074,cream,16)
  m.joint(neck)
  R([0,.028,0],[0,.176,-.104],.128,ginger,16,.103)
  R([0,-.032,-.05],[0,.136,-.157],.09,cream,12,.061)
  for(const s of [-1,1])for(let k=0;k<3;k++){
    m.at(s*.113,.089-k*.038,-.052,[-.51,-s*.077,s*.396],()=>O(0,0,0,.027,.076,.039,k===2?pumpkin:ginger,8))
  }
  // Woven collar, with short brass keeper and dangling municipal tag.
  m.at(0,.107,-.073,[-.54,0,0],()=>{
    R([0,-.026,0],[0,.026,0],.131,kilt,24,.126,true)
    R([0,-.004,0],[0,.007,0],.131,plaid,24,.131,true)
    for(let j=0;j<19;j++){
      const a=j*2*PI/19
      m.at(sin(a)*.128,0,cos(a)*.128,[0,a,0],()=>{
        B(0,0,0,.011,.046,.007,j%3?plaid:gold,.002,8)
      })
    }
    B(0,0,-.131,.044,.043,.015,gold,.003,8)
  })
  m.joint(tag)
  R([0,0,0],[0,-.034,-.006],.006,gold)
  O(0,-.048,-.007,.023,.026,.008,gold,12)
  O(0,-.047,-.012,.016,.018,.005,0xcc7024,10)
  if(varsity){
    for(const s of [-1,1])m.at(s*.006,-.046,-.018,[0,0,-s*.346],()=>B(0,0,0,.004,.024,.003,cream))
  }else{
    B(0,-.045,-.018,.004,.021,.003,cream)
    B(0,-.036,-.018,.017,.004,.003,cream)
  }
  m.joint(head)
  O(0,.026,.005,.125,.122,.124,ginger,20)
  O(0,.06,.01,.117,.096,.127,rust,17)
  O(0,-.016,-.016,.116,.079,.112,pumpkin,16)
  if(varsity)O(0,.119,-.025,.031,.043,.066,white,13)
  O(0,.082,-.076,varsity?.031:.02,.063,.037,cream,11)
  O(0,.052,-.09,.023,.056,.039,cream,12)
  O(0,-.024,-.118,.075,.045,.09,cream,16)
  O(0,.002,-.114,.039,.036,.069,cream,11)
  O(0,-.042,-.148,.073,.028,.062,cream,14)
  O(0,-.068,-.136,.068,.013,.057,ink,12)
  for(const s of [-1,1]){
    O(s*.064,.014,-.069,.046,.068,.036,ginger,13)
    O(s*.065,.072,-.092,.031,.017,.014,warm,11)
    O(s*.049,-.032,-.143,.026,.03,.04,cream,12)
    for(let j=0;j<3;j++)O(s*(.057+j*.006),-.038+j*.007,-.181+j*.014,.0026,.0031,.0026,maho,6)
    R([s*.086,-.012,.024],[s*.158,-.067,.075],.044,pumpkin,8,.001)
    R([s*.089,.009,.024],[s*.161,-.033,.1],.042,ginger,8,.002)
    R([s*.029,.128,.018],[s*.066,.156,.092],.026,rust,9,.001)
  }
  O(0,-.02,-.206,.044,.028,.026,ink,16)
  O(-.009,-.004,-.227,.021,.0048,.004,0x955e57,8)
  O(0,-.029,-.209,.027,.031,.022,ink,12)
  for(const s of [-1,1])O(s*.026,-.024,-.225,.01,.006,.007,black,9)
  m.joint(eyes)
  for(const s of [-1,1]){
    O(s*.067,0,-.103,.023,.029,.014,ink,12)
    O(s*.066,.001,-.111,.019,.021,.012,0x733f20,13)
    O(s*.064,.005,-.118,.015,.017,.01,black,12)
    O(s*.064-.006,.013,-.128,.0059,.0058,.0027,white,8)
    O(s*.064+.007,-.003,-.129,.0025,.0027,.0016,flax,6)
  }
  m.joint(jaw)
  O(0,-.007,-.054,.057,.029,.07,cream,13)
  O(0,.006,-.055,.055,.022,.075,ink,13)
  O(0,.016,-.076,.034,.017,.051,rose,12)
  m.joint(tip)
  O(0,0,-.031,.033,.012,.046,rose,12)
  O(0,.011,-.027,.003,.002,.032,red,8)
  for(let i=0;i<2;i++){
    const s=i*2-1
    m.joint(ears+i)
    m.section(0,0,0,maho,[
      [-.159,0,0,.027,.041*s],[-.145,.014,.031,.027,.039*s],[-.103,.022,.057,.016,.042*s],
      [-.051,.026,.068,.008,.04*s],[-.006,.036,.056,.003,.026*s],[.019,.028,.034,.009,.008*s],
      [.02,0,0,0,0]],12)
    R([s*.046,-.057,-.019],[s*.034,-.169,.064],.019,chestnut,9,.003)
    R([s*.042,-.034,.035],[s*.039,-.151,.089],.022,rust,9,.001)
  }
  for(let i=0;i<3;i++){
    const color=[rust,ginger,cream][i]
    m.joint(tail+i)
    O(0,-.017,.081,.053,.069,.114,color,13)
    for(let j=0;j<3;j++){
      const z=.012+j*.056
      m.at(0,-.048+.008*i,z+.04,[-.61,0,0],()=>O(0,0,0,.041,.083-i*.01,.046,i===2?cream:i?pumpkin:ginger,8))
    }
  }
  for(let i=0;i<4;i++){
    const k=legs+i*3,front=i<2
    m.joint(k)
    const a=front?.219:.222
    R([0,.005,0],[0,-a,0],front?.062:.074,ginger,10,.037)
    O(0,-.053,.011,front?.058:.07,front?.099:.12,front?.071:.099,front?ginger:rust,12)
    for(let q=0;q<2;q++)R([0,-.056-q*.04,.033],[0,-.149-q*.038,.082-q*.016],.034,pumpkin,8,.002)
    O(0,-a,.003,.038,.043,.044,pumpkin,11)
    m.joint(k+1)
    R([0,0,0],[0,-.146,0],.037,pumpkin,9,.03)
    R([0,-.087,0],[0,-.212,0],.035,cream,10,.031)
    O(0,-.105,0,.036,.041,.037,cream,10)
    R([0,-.082,.017],[0,-.181,.048],.022,cream,7,.001)
    m.joint(k+2)
    O(0,.013,0,.043,.043,.046,cream,10)
    O(0,-.006,-.017,.046,.032,.064,cream,11)
    for(let j=-1;j<=1;j++)O(.026*j,-.015,-.067+abs(j)*.007,.018,.021,.021,white,8)
  }
  return skin(m.finish(),count)
}
function mitten(){
  const m=new Sculpt(),wool=0xb12b3c
  m.oval(0,.021,0,.079,.118,.044,wool,14)
  m.oval(-.072,.002,0,.032,.062,.026,wool,10)
  m.rod([0,-.144,0],[0,-.046,0],.063,wool,12,.067,true)
  m.rod([0,-.159,0],[0,-.12,0],.072,cream,14,.07,true)
  m.rod([0,-.099,0],[0,-.083,0],.068,cream,14,.069,true)
  for(let i=0;i<16;i++){
    const a=i*PI*.125
    m.rod([.071*sin(a),-.158,.071*cos(a)],[.069*sin(a),-.119,.069*cos(a)],.004,white,5)
  }
  for(const s of [-1,1])for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    if(!i||!j||i===j||i===-j){
      const x=i*.016,y=.034+j*.016
      const z=s*(.043*sqrt(1-(x/.08)**2-((y-.021)/.117)**2)+.001)
      m.oval(x,y,z,.007,.009,.004,cream,6)
    }
  }
  const {root}=skin(m.finish(),1)
  root.name='One woollen mitten'
  return root
}
export function buildTuesday(g,variant){
  const varsity=variant==='varsity'
  const {root,bones}=retriever(varsity),mitt=varsity?new T.Group():mitten()
  root.name=varsity?'Gordie • Varsity retriever':'Tuesday • Nova Scotia duck tolling retriever'
  root.visible=mitt.visible=false
  g.scene.add(root,mitt)
  function bone(i,x,y,z,a=0,b=0,c=0){
    const limb=bones[i]
    limb.position.set(x,y,z)
    limb.rotation.set(a,b,c,'YXZ')
    return limb
  }
  function child(i,parent,x,y,z,a=0,b=0,c=0){
    const limb=bone(i,x,y,z,a,b,c)
    limb.position.applyQuaternion(parent.quaternion).add(parent.position)
    limb.quaternion.premultiply(parent.quaternion)
    return limb
  }
  const forward=vec(),offset=vec(),target=vec()
  function pose(d,t,shadow){
    root.visible=d.visible
    if(!d.visible)return
    const s=d.stride,walk=clamp(d.speed/1.8),run=clamp((d.speed-2.5)/2.6),sleep=d.sleep,sit=d.sitting
    const a=sleep*.914,sway=sin(s)*walk*(1-run),breath=sin(t*2.1),wet=d.swim
    const jolt=sin(t*38)*d.shake,leap=d.lift,dip=d.dip
    const lift=mix((.416+.004*breath-.096*sit-.05*dip-a*.256+.024*walk*sin(2*s)+.035*run*sin(s-.55)),.028,wet)
    const pitch=.018*breath+.134*run*cos(s)+.423*sit-.263*dip+a*.073+min(1,leap*5)*.18
    root.position.set(d.x,d.y+leap,d.z)
    root.rotation.set(0,-d.yaw,0)
    const body=bone(torso,sway*.014,lift,0,pitch,.064*sway,.077*sway+jolt*.148)
    const n=child(neck,body,0,.054,-.247,d.gaze*.29-1.245*a-.084*sit+.047*walk*cos(s),-d.look*.38,jolt*.22)
    const h=child(head,n,0,.18,-.128,d.gaze*.64+.934*a-.24*sit+.081*breath-.066*walk,-d.look*.58,d.tilt*.32+jolt*.43)
    child(tag,n,0,.041,-.185,.5*sin(s)*walk,-jolt*.48,.38*walk*cos(s)-.43*jolt)
    const yawn=d.yawn
    const mouth=d.held?.38:.06+.23*walk+.41*d.happy+sin(t*8)*.048+.67*yawn
    const m=child(jaw,h,0,-.069,-.057,-mouth*(1-sleep))
    const tongue=child(tip,m,0,.012,-.11,-.58+.12*walk*cos(s))
    tongue.scale.setScalar(d.held||sleep>.4?.001:clamp(.42+mouth))
    child(eyes,h,0,.038,0).scale.y=max(.061,(1-sleep)*clamp(abs(sin(t*.886))*13.8))
    for(let i=0;i<2;i++){
      const sign=2*i-1
      child(ears+i,h,.113*sign,.099,.012,-.22*walk-.16*sin(s)*run,sign*.087,
        sign*(.05+.28*d.happy+.48*run*(.5+.5*sin(s+.7)))-jolt*.83)
    }
    let base=body
    for(let i=0;i<3;i++){
      const wag=sin(d.wag-.29*i)
      const angle=i===0?.585-.76*run+.106*sin(t*3.6)-.82*d.happy-.28*sit:-.271
      base=child(tail+i,base,0,i?0:.039,i?.143:.324,
        mix(angle,i?-.23:.36,sleep)+.07*walk*sin(s-i*.65),
        mix(wag*(i?.21:.43)*(.44+d.happy),.65,sleep),0)
    }
    const c=cos(d.yaw),f=sin(d.yaw)
    for(let i=0;i<4;i++){
      const front=i<2,k=legs+i*3,sign=i%2?1:-1
      const trot=s+(i===0||i===3?0:PI)
      const gallop=s+(front?0:PI)+sign*.4
      const reach=walk*mix(.176*cos(trot),.303*cos(gallop),run)
      const raise=walk*mix(.082*max(0,sin(trot)),.17*max(0,sin(gallop+.22)),run)
      const x0=.107*sign,z0=front?-.226:.222
      const x=x0+.012*sign+.024*sign*sleep
      const flying=clamp(4.3*leap)
      const z=mix(z0+reach+(front?-.03-.278*sleep-.099*sit:.01+.059*sleep-.088*sit),front?-.506+sign*.044:.434+sign*.035,flying)
      const ground=abs(x)+abs(z)>.02&&!wet?
        clamp(g.world.height(d.x+c*x-f*z,d.z+f*x+c*z)-d.y,-.105,.097):0
      const y=mix(.038+raise*(1-flying*.8)+ground*(1-flying)+.271*leap,-.18+.07*sin(trot),wet)
      const hip=offset.set(x0,.009,z0).applyQuaternion(body.quaternion).add(body.position)
      const dz=z-hip.z,dy=hip.y-y
      const a=i<2?.219:.222,b=.212
      const d2=hypot(dz,dy)
      const bend=acos(clamp((a*a+d2*d2-b*b)/(2*a*max(.001,d2)),-1,1))
      const angle=atan2(-dz,dy)+(front?-1:1)*bend
      const knee=bone(k,hip.x,hip.y,hip.z,angle)
      const v=forward.set(0,-a,0).applyQuaternion(knee.quaternion).add(hip)
      const shin=bone(k+1,v.x,v.y,v.z,atan2(v.z-z,v.y-y))
      shin.scale.y=clamp(hypot(z-v.z,y-v.y)/b,.55,1.38)
      bone(k+2,x,y,z,-.31*raise-.9*leap,sign*-.05)
    }
    if(wet<.53)shadow(d.x,d.y,d.z,.81,.344,d.yaw)
    if(d.held){
      target.set(0,-.117,-.17).applyQuaternion(h.quaternion).add(h.position)
      mitt.position.copy(target).applyQuaternion(root.quaternion).add(root.position)
      mitt.rotation.set(.09,.16,.06+.36*sin(t*4))
      mitt.quaternion.premultiply(h.quaternion).premultiply(root.quaternion)
      mitt.scale.setScalar(.91)
    }
  }
  function toy(d,thing,shadow){
    mitt.visible=!!thing.visible
    if(!thing.visible||d.held)return
    const {x,y,z,spin,yaw,air}=thing
    mitt.position.set(x,y,z)
    mitt.rotation.set(PI*.5+spin,yaw,spin*.32,'YXZ')
    mitt.scale.setScalar(1)
    if(!air)shadow(x,y-.057,z,.256,.142,yaw)
  }
  return {root,mitt,pose,toy}
}
