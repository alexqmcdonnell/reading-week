// In the signal relay the first runner is usually a blue jay. The old
// handkerchief goes around again. The club hangs one square for each run.
import * as T from '../vendor/three.module.js'
import {actor} from '../actors.js'
import {Yard} from '../lake/kit.js'
import {songbird} from './songbird.js'
import {point,damp} from './high-fork.js'
import {patch} from './high-works.js'
import {group,canvas,flag,cs as C,clip,mix,smooth,sin,cos,atan2,hypot,abs,PI,min,max} from './art.js'
const seasons=['autumn','winter','spring','summer']
const dyed=[0xb82b26,0x256592,0xd85272,0x169278]
const clock=n=>n?(n/1000).toFixed(1)+'s':'—'
function slate(base,gate){
  // Times stay by the ladder. The view over the trees stays clear.
  const m=new Yard(),h=point(gate,1.04,gate.y,2.118)
  const head=group(base,h.x,h.y,h.z)
  head.rotation.y=-gate.yaw+.226
  for(const k of [-1,1]){
    m.post(k*.628,-.28,0,.06,2.14,C.cedar,7)
    m.stud(k*.628,1.882,0,.081,C.gold)
  }
  m.box(0,1.119,0,1.548,1.117,.112,0xbf7a42)
  m.box(0,.576,.099,1.613,.093,.264,C.cedar)
  m.rail([.34,.654,.122],[.533,.654,.195],.023,C.paper,6)
  m.box(-.428,.653,.143,.254,.093,.142,C.bark)
  head.add(m.mesh('Relay • chalk box',undefined,false))
  const map=canvas(448,326,()=>{})
  if(!map)return ()=>{}
  const screen=flag(head,1.455,1.028,map,0,1.143,.062)
  screen.material.color.setHex(0xfff5df)
  const paint=map.image.getContext('2d')
  return function redraw(records={}){
    const c=paint
    c.fillStyle='#103832';c.fillRect(0,0,448,326)
    c.textAlign='center'
    c.fillStyle='#f5e8c6';c.font='bold 39px Graduate,serif'
    c.fillText('CLUB  •  1957',224,61)
    c.lineWidth=4;c.strokeStyle='#b0cfad'
    c.beginPath();c.moveTo(26,86);c.lineTo(415,86);c.stroke()
    for(let i=0;i<2;i++){
      const y=i?251:145
      c.save();c.translate(101,y)
      c.lineCap='round';c.lineWidth=8
      c.strokeStyle=c.fillStyle=i?'#f9b633':'#c1f5cb'
      c.beginPath()
      if(i){
        c.moveTo(-53,3);c.bezierCurveTo(-48,-43,48,-43,53,3);c.closePath();c.fill()
        c.beginPath();c.moveTo(-41,3);c.lineTo(0,34);c.lineTo(41,3)
      }else{
        for(const n of [-42,-16,16,42]){
          c.moveTo(n,-27);c.lineTo(n,28)
        }
        for(const h of [-18,17]){c.moveTo(-57,h);c.lineTo(57,h)}
      }
      c.stroke();c.restore()
      c.font='italic bold 61px Yellowtail,serif'
      c.fillText(clock(records[i?'field.signal-run':'field.big-knots']),295,y+19,214)
    }
    map.needsUpdate=true
  }
}
function student(base,seed){
  const rig=actor(seed)
  const body={x:0,y:0,z:0,seed,mode:'foot',grounded:true,yaw:0,speed:0,stride:0,distance:12}
  base.add(rig.root)
  return {body,rig}
}
export function club(ctx,base,route,plan,gear){
  const {g,p,book}=ctx,{air,low,high}=plan
  const gate=route[0],wire=route[4],draw=slate(base,gate)
  const shelf=book.relay??={runs:0,flags:[]}
  draw(g.profile.records)
  const shed=group(base)
  const mesh=patch(),bird=songbird(shed,2,57),signal=mesh.clone()
  const from=new T.Vector3()
  const mate=student(shed,26),catcher=student(shed,17)
  const end=point(wire,wire.length+.138,wire.end.y,1.286)
  end.y=g.world.height(end.x,end.z)
  catcher.rig.root.name='Relay • next runner'
  mate.rig.root.name='Lookout • watch partner'
  bird.root.name='Signal relay • first runner'
  bird.root.scale.multiplyScalar(1.38)
  shed.add(signal)
  const hang=group(base)
  const cloth=dyed.map(t=>patch(t))
  const start=point(gate,.145,gate.y+3.186,.654)
  const wing=bird.root.position
  wing.copy(start)
  const now=new T.Vector3(),tip=new T.Vector3(),last=new T.Vector3()
  let returned=-8,flash=-8,chirp=-8,raised=0,mentioned=false
  function colours(){
    hang.clear()
    for(const [i,k] of shelf.flags.entries()){
      const strip=cloth[k]?.clone()
      if(!strip)continue
      const f=(i+.5)/10
      strip.position.copy(point(wire,wire.length+.84,wire.end.y+3.41-.37*sin(PI*f),4.42*(f-.5)))
      strip.rotation.y=-wire.yaw
      strip.scale.setScalar(1.21)
      hang.add(strip)
    }
  }
  colours()
  function finish(r){
    if(r.hanky){
      from.copy(signal.position)
      const k=max(0,seasons.indexOf(g.season?.key))
      shelf.flags.push(k)
      if(shelf.flags.length>10)shelf.flags.shift()
      shelf.runs++
      returned=g.time
      colours()
    }
    draw(g.profile.records)
  }
  function ring(x,z){
    if(hypot(gate.x-x,gate.z-z)>14||g.time-chirp<2.5)return
    chirp=g.time;flash=g.time
    g.sound?.('bird',wing.x,wing.z,.94)
  }
  function idle(){
    return .5-.5*cos(g.time*.235)
  }
  function update(r,t,range,dt){
    shed.visible=range<80
    if(!shed.visible)return
    for(let i=0;i<hang.children.length;i++)hang.children[i].rotation.x=.214*sin(t*3.81-i*.51)+.14
    const received=t-returned
    const relay=r?.fork,seal=r?.hanky
    // The crew member in the descending bucket waves first.
    const m=mate.body,a=gear.carts[1].position
    m.x=a.x;m.y=a.y;m.z=a.z;m.yaw=air.yaw-PI/2
    m.distance=hypot(p.x-m.x,p.y-m.y,p.z-m.z)
    const close=relay?.kind==='lift'&&abs(relay.lift-.5)<.14
    m.gesture=close?'wave':sin(t*.811)>.42?'read':'point'
    const tap=(p.y+m.y)*.5+1.524
    m.highFive=close?{x:low.x-air.dz*.924,y:tap,z:low.z+air.dx*.924,
      side:1,t:clip(.5+(relay.lift-.5)*4.27)}:null
    mate.rig.update(m,dt,t)
    const c=catcher.body
    const arrival=r?.i===4&&r.d>wire.length-8
    const busy=received<2.46
    c.x=end.x;c.y=end.y;c.z=end.z
    c.distance=hypot(p.x-c.x,p.y-c.y,p.z-c.z)
    c.yaw=arrival||busy?atan2(p.x-c.x,c.z-p.z):wire.yaw+PI+.133*sin(t)
    c.gesture=arrival?'wave':busy?'cheer':c.distance<5?'talk':sin(.97*t)>.65?'read':'hands'
    catcher.rig.update(c,dt,t)
    if(!mentioned&&r?.i===1&&r.d<1.71&&!relay&&r.t-r.entered>1.486){
      mentioned=true
      if(!shelf.runs)ring(gate.x,gate.z)
    }
    if(!r)mentioned=false
    let pt=start
    if(!r&&(t-flash<4.73||sin(t*.41)>.647)){
      const u=t-flash<4.73?clip((t-flash)/4.73):clip((sin(t*.41)-.647)/.353)
      const k=sin(PI*u)
      pt=point(gate,.145+4.93*k,gate.y+3.186+1.61*k,.654+1.58*sin(2*PI*u))
    }else if(relay){
      if(relay.kind==='lift'){
        const giving=smooth((relay.lift-.108)/.156)*(1-smooth((relay.lift-.279)/.104))
        pt=point(air,mix(1.95,.148,giving),p.y+mix(2.81,1.492,giving),mix(-1.383,.224,giving))
      }else if(relay.kind==='sail')pt=point(air,relay.dist+2,p.y+1.91,1.66)
      else{
        const s=plan.swings[relay.i]
        pt=point(s,(.43+.57*relay.u)*s.length,s.y+2.54,-.882)
      }
    }else if(r){
      const l=route[r.i]
      if(r.i===0||r.i===1&&r.d<1.8){
        const f=r.i?1:smooth(r.d/l.length)
        pt=point(gate,.19+(gate.length-.46)*f,gate.y+2.937+3.582*f,.72+f*.66)
      }else{
        const close=r.passed!=null?1-smooth((r.t-r.passed)/.471):0
        pt=point(l,r.d+mix(2.35,.126,close),p.y+mix(1.911,1.42,close),mix(-1.43,.32,close))
      }
    }
    const rest=pt===start
    now.copy(pt)
    if(!rest)now.y+=.133*sin(t*6.14)
    const flight=now.distanceTo(wing)
    wing.lerp(now,min(1,13.4*dt/max(.031,flight),1-Math.exp(-dt*9.1)))
    bird.root.rotation.y=rest&&flight<.064?PI-gate.yaw:atan2(wing.x-now.x,wing.z-now.z)
    bird.pose(t,rest&&flight<.064?0:1,t-chirp<.7)
    // Carry the actual square at the beak or the free wrist. Interpolate
    // the handoff briefly, then let the student's wrist lead the fabric.
    raised=damp(raised,seal?1:0,14,dt)
    const pass=received<1.91
    const newest=hang.children.at(-1)
    if(newest)newest.visible=!pass
    signal.visible=!!r||!busy||pass
    tip.set(0,.16,-.161).applyQuaternion(bird.root.quaternion).add(wing)
    if(raised>.015&&g.hero?.bones?.[15]){
      g.hero.bones[15].getWorldPosition(last)
      tip.lerp(last,raised)
    }
    if(pass&&newest){
      catcher.rig.bones[15].getWorldPosition(last)
      tip.copy(from).lerp(last,smooth(received/.346))
      const toss=smooth((received-.92)/.99)
      tip.lerp(newest.position,toss)
      tip.y+=.228*sin(PI*clip(received/.346))+.776*sin(PI*toss)
    }
    signal.position.copy(tip)
    signal.rotation.set(.26*sin(t*9)+.127,pass?-wire.yaw:seal?-p.yaw:bird.root.rotation.y,.21*sin(t*4.94),'YXZ')
    signal.scale.setScalar(pass?1.198:seal?1.072:.727)
  }
  return {idle,update,finish,ring}
}
