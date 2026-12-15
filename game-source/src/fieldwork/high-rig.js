import * as T from '../vendor/three.module.js'
import {group,canvas,cs as C,clip,mix,smooth,cos,sin,atan2,hypot,exp,PI,min,max} from './art.js'
import {Yard,Boards} from '../lake/kit.js'
import {point,swingAt} from './high-fork.js'
import {highWorks} from './high-works.js'
const red=0xc33327,gold=0xf6b632,ink=0x163c3c,hemp=0xf5d79c,tar=0x422a23
const sides=[-1,1]
function cableBox(base){
  // One dynamic draw for suspension lines, changing with the pulley.
  const g=new T.CylinderGeometry(1,1,1,5,1,true)
  const rods=new T.InstancedMesh(g,new T.MeshLambertMaterial(),24)
  rods.frustumCulled=false
  rods.instanceMatrix.setUsage(T.DynamicDrawUsage)
  base.add(rods)
  const obj=new T.Object3D(),axis=new T.Vector3(0,1,0),dir=axis.clone(),colour=new T.Color()
  let i=0
  function rod(a,b,r,c){
    dir.set(b.x-a.x,b.y-a.y,b.z-a.z)
    obj.position.set((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2)
    obj.scale.set(r,dir.length()+.012,r)
    obj.quaternion.setFromUnitVectors(axis,dir.normalize())
    obj.updateMatrix();rods.setMatrixAt(i,obj.matrix)
    rods.setColorAt(i++,colour.setHex(c))
  }
  function finish(){
    rods.count=i;i=0
    rods.instanceMatrix.needsUpdate=rods.instanceColor.needsUpdate=true
  }
  return {rod,finish}
}

function weave(){
  const map=canvas(96,96,(c,w,h)=>{
    c.fillStyle='#74513a'
    c.fillRect(2,0,14,h);c.fillRect(0,2,w,14)
    c.fillStyle='#fbd491'
    c.fillRect(4,0,9,h);c.fillRect(0,4,w,9)
    c.fillStyle='#b6482f';c.fillRect(0,0,18,18)
  })
  if(map)map.wrapT=map.wrapS=T.RepeatWrapping
  return new T.MeshLambertMaterial({color:0xffebbe,map,alphaTest:.33,side:T.DoubleSide})
}
function net(base,s,cloth){
  const n=22,b=10
  const geo=new T.PlaneGeometry(2.92,s.length-1.036,b,n)
  const pos=geo.attributes.position,uv=geo.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*10,uv.getY(i)*24)
  geo.rotateX(-PI/2)
  const m=new T.Mesh(geo,cloth)
  m.position.set(s.x+s.dx*s.mid,s.net,s.z+s.dz*s.mid)
  m.rotation.y=-s.yaw
  base.add(m)
  let last=-1
  return function update(a){
    const depth=a?.kind==='net'?a.sag||0:0
    if(!last&&!depth)return
    last=depth
    for(let i=0;i<pos.count;i++){
      const d=s.mid-pos.getZ(i),u=pos.getX(i)
      const dip=.13*sin(PI*d/s.length)
      const spring=depth ? .668*depth*exp(-((a.d-d)**2+(a.across-u)**2)*1.1) : 0
      pos.setY(i,-dip-spring)
    }
    pos.needsUpdate=true
  }
}
function bar(){
  const m=new Yard()
  m.rail([-.398,0,0],[.398,0,0],.044,C.cedar,7,.044,true)
  for(const k of sides){
    m.rail([k*.114,0,0],[k*.306,0,0],.048,red,7)
    m.stud(k*.356,.014,0,.073,gold)
    m.rail([k*.32,.025,0],[k*.32,.31,0],.034,ink,6)
  }
  return m.mesh('Swing • hand loom',undefined,false)
}
function cage(color){
  const m=new Yard()
  for(let j=-3;j<=3;j++)m.box(j*.226,-.067,0,.219,.13,1.61,j%2?C.birch:0xbb7746,.011,6)
  for(const d of sides){
    m.box(0,-.197,d*.691,1.64,.189,.173,color)
    for(const f of sides){
      m.post(d*.739,-.27,f*.706,.041,1.277,ink,6)
      m.rail([d*.739,.984,f*.706],[d*.532,2.18,-.057],.023,hemp,5)
      m.post(d*.739,.907,f*.706,.056,.135,gold,6)
    }
    m.rail([d*.739,.454,-.706],[d*.739,.454,.706],.031,hemp,5)
    m.rail([d*.739,.953,-.706],[d*.739,.953,.706],.04,color)
  }
  // The opening faces the sail launch. The rear strap sits low enough
  // for the camera to travel with the frame instead of looking through it.
  m.box(0,.151,.732,1.54,.213,.064,color)
  for(const d of sides)m.box(d*.51,.151,.733,.292,.092,.072,C.paper)
  m.rail([-.666,2.18,-.057],[.666,2.18,-.057],.051,ink)
  m.ring(0,2.286,-.057,.097,.025,gold,12,5)
  return m.mesh('Watch bucket',undefined,false)
}
function wheel(){
  const m=new Yard()
  m.ring(0,0,0,.399,.061,red,20,6)
  for(let i=0;i<8;i++){
    const a=i*PI/4
    m.rail([0,0,0],[cos(a)*.388,0,sin(a)*.388],.023,ink,5)
  }
  m.rail([0,-.164,0],[0,.154,0],.119,gold,8,.105,true)
  return m.mesh('Block wheel',undefined,false)
}
function kite(){
  const m=new Yard()
  m.at(0,0,0,[PI*.5,0,0],()=>{
    for(let j=0;j<8;j++){
      m.ring(0,0,0,.813,.042,j%2?red:C.paper,4,5,j*PI/4,PI/4)
    }
  })
  for(const k of sides)for(let j=0;j<5;j++){
    const h=j*.18
    m.rail([k*(.442+h*.253),-.61-h,-.13*h],[k*(.487+h*.253),-.79-h,-.13*h-.026],.056,j===1?C.paper:red,5)
  }
  for(const k of sides)m.rail([0,.733,0],[k*.264,.964,0],.028,gold,6)
  m.stud(0,.793,0,.081,gold)
  return m.mesh('Bird kite',undefined,false)
}
function chime(){
  const m=new Yard()
  m.section(0,0,0,C.brass,[[-.377,.025],[-.369,.177],[-.328,.174],[-.284,.142],[-.119,.101],[-.046,.068],[-.042,0]],10)
  m.post(0,-.328,0,.17,.036,C.red,10)
  m.stud(0,-.414,0,.047,ink)
  for(let i=0;i<5;i++)m.box(0,-.484-i*.063,i*.02,.093,.078,.029,i%3?red:C.paper)
  return m.mesh('Signal bells',undefined,false)
}
function canopy(base){
  const m=new Yard(),b=new Boards(),root=group(base)
  const gores=[red,0xf1ad32,C.paper,red,red,C.paper,gold,0x9a3629,C.paper,red,red,C.paper,0xffb453,red]
  const shape=(u,v,h=0)=>{
    const turn=(u-.5)*2.014,r=2.61-.093*v
    return [r*sin(turn),-.971+r*cos(turn)+sin(v*PI)*.243+h,-.86+v*1.75]
  }
  const N=gores.length
  for(let i=0;i<N;i++){
    const a=i/N,c=(i+1)/N
    for(let j=0;j<6;j++){
      const z=j/6,y=(j+1)/6
      b.quad(shape(a,z),shape(c,z),shape(c,y),shape(a,y),j===5&&i%3===0?C.paper:gores[i])
    }
    b.quad(shape(a,1),shape(c,1),shape(c,1,-.174),shape(a,1,-.174),i%2?C.paper:ink)
    if(i===0||i===N-1||i===6||i===7||i===3||i===10){
      const s=i<7?-1:1
      const u=i<7?a:c
      for(const v of [.91,.06])m.rail([s*.345,0,-.21],shape(u,v),.011,hemp,5)
    }
  }
  m.rail([-.464,0,-.21],[.464,0,-.21],.024,ink,7)
  for(const s of sides){
    m.stud(.416*s,0,-.21,.041,gold)
    m.rail([.09*s,0,-.21],[.363*s,0,-.21],.029,red,7)
  }
  const cloth=b.mesh('Club colours • repaired sail',new T.MeshStandardMaterial({
    color:0xffffff,side:T.DoubleSide,roughness:.87,vertexColors:true,emissive:0x241304
  }))
  root.add(cloth,m.mesh('Sail • cords',undefined,false))
  root.visible=false
  return root
}

export function highRig(ctx,base,route,plan){
  const {g,p}=ctx,{swings,air,low,high}=plan
  const chimes=highWorks(ctx,base,route,plan)
  const rig=group(base)
  const {rod,finish}=cableBox(rig),cloth=weave()
  const nets=swings.map(s=>net(rig,s,cloth))
  const prototype=bar()
  const bars=swings.map(s=>{
    const m=prototype.clone()
    m.rotation.y=-s.yaw;rig.add(m)
    return m
  })
  const carts=[cage(red),cage(ink)]
  const wheels=[wheel(),wheel()]
  for(let i=0;i<2;i++){
    const w=point(air,.057,high.y+3.415,i*1.824)
    wheels[i].position.copy(w)
    wheels[i].rotation.set(PI*.5,-air.yaw,0,'YXZ')
    carts[i].rotation.y=-air.yaw
    rig.add(carts[i],wheels[i])
  }
  const sail=canopy(rig),kiteFrame=kite()
  const kites=plan.kites.map(pt=>{
    const obj=kiteFrame.clone()
    obj.position.copy(pt)
    rig.add(obj)
    return obj
  })
  const shells=chimes.map(pt=>{
    const obj=chime()
    obj.position.copy(pt)
    rig.add(obj)
    return obj
  })
  let carry=0
  function update(run,time,range,dt,guest){
    rig.visible=range<109
    if(!rig.visible)return
    const a=run?.fork
    for(let i=0;i<2;i++){
      const s=swings[i],on=a?.i===i
      const age=a?.activeSpan===i?run.t-a.released:20
      const f=age>=4?0:exp(-age*1.24)
      const lag=f?f*(a.fallAngle*cos(age*2.8)+a.fallSpeed*.34*sin(age*2.8)-s.start):0
      const hand=(on&&a?.bar)||swingAt(s,s.start+lag+.012*sin(time*2.46+i),.011*sin(time*1.36+i))
      const bar=bars[i]
      bar.position.copy(hand)
      for(const d of sides){
        const x=d*.32
        rod(point(s,s.mid,s.eye,x),{x:hand.x-s.dz*x,y:hand.y,z:hand.z+s.dx*x},.022,hemp)
      }
      nets[i](on?a:null)
    }
    // Descend while the runner continues over the trees. The other
    // bucket and its student always travel the reciprocal distance.
    const height=high.y-low.y
    const requested=a?a.lift:run?0:guest
    carry+=clip(requested-carry,-dt*.483,dt*.483)
    for(let i=0;i<2;i++){
      const c=carts[i],fy=mix(low.y,high.y,i?1-carry:carry)
      const x=i*1.824
      c.position.copy(point(air,0,fy,x))
      wheels[i].rotation.y=-air.yaw
      wheels[i].rotation.z=carry*height/.408
      rod(point(air,.057,fy+2.267,x),point(air,.057,high.y+3.374,x+(i?.381:-.381)),.022,hemp)
      rod(point(air,.049,fy+.16,x-.42),point(air,.049,high.y+3.36,x-.42),.026,hemp)
    }
    rod(point(air,.057,high.y+3.816,0),point(air,.057,high.y+3.816,1.824),.025,hemp)
    for(const [i,pt] of plan.kites.entries()){
      const mark=kites[i]
      const caught=run?.kites&(1<<i)
      mark.visible=!caught
      mark.rotation.set(.113*sin(time*2.416+i),-air.yaw,.16*cos(time*2.47+i),'YXZ')
      if(!caught){
        const anchor=point(air,air.length,air.end.y+1.17,pt.side*1.09)
        rod({x:pt.x,y:pt.y-.742,z:pt.z},anchor,.012,hemp)
      }
    }
    for(const [i,m] of shells.entries()){
      const age=(run?.t||0)-(run?.strike?.[i]??-3)
      const wave=age<2?sin(age*15)*exp(-2.97*age):0
      m.rotation.set(.923*wave,-route[4].yaw,.07*sin(time*1.78+i),'YXZ')
    }
    finish()
    sail.visible=a?.kind==='sail'&&p.knots?.grab>.01
    if(sail.visible){
      const k=p.knots.grab,b=p.lean||0
      sail.scale.set(.087+.913*k,k,k)
      sail.position.set(p.x+air.dz*b*.29,p.y+1.741,p.z-air.dx*b*.29)
      sail.rotation.set(-.123*a.dive,-air.yaw,-b*.764,'YXZ')
    }
  }
  return {update,carts,rig,chimes}
}
