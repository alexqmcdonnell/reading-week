// Both lines and performers meet at the same local grip points.
import {clamp,mix,sin,cos,PI} from '../actors/sculpt.js'
const hang=kind=>kind==='zip'||kind==='swing'||kind==='sail'
export const ropePose={
  torso(q){
    const p=q.p,k=p.knots
    const kind=k.kind,sway=k.bank||0,pull=k.bend||0
    const load=q.crouch=k.tuck||0
    if(hang(kind)){
      const zip=kind==='zip',sail=kind==='sail'
      q.x=zip?-k.offset*.416:-.19*sway
      q.y=.926+.05*(zip?1:0)-.037*load
      q.z=.035+.096*pull
      q.tilt=-.109+.19*load-.617*pull
      if(sail)q.tilt=-.16-.149*pull
      q.yaw=.108*sway
      q.roll=zip?.448*k.offset:.416*sway
      q.headPitch=sail?-.379:-.093+.243*pull
      q.headRoll=-.226*sway
    }else if(kind==='lift'){
      q.tilt-=.118+.068*sin(pull*2)
      q.roll+=.086-.219*k.hi
      q.x+=.153*k.hi
      q.y-=.036+.029*sin(pull)
      q.yaw+=.406*k.grab
      q.headPitch+=.434-.251*k.hi
      q.headYaw-=.76*k.hi
    }else if(kind==='fly'){
      q.y-=.296*pull
      q.tilt-=.44*pull+.481*(k.fold||0)
      q.headPitch-=.51*(k.fold||0)
      q.roll+=.157*sway
    }
    q.headYaw-=.342*k.reach*k.side
    q.roll-=.143*k.reach*k.side
  },
  feet(q,shoe,s){
    const k=q.p.knots
    if(k.kind==='fly'&&k.fold>0){
      const u=k.fold
      const lead=k.flip>0?(s===1):(s===-1)
      shoe.position.x=mix(shoe.position.x,.169*s,u)
      shoe.position.y=mix(shoe.position.y,lead?.72:.605,u)
      shoe.position.z=mix(shoe.position.z,lead?-.106:.056,u)
      shoe.rotation.x=mix(shoe.rotation.x,-.747,u)
      q.legX=s*.258;q.legY=1.12
      return
    }
    if(!hang(k.kind))return
    const high=k.kind==='sail',tuck=q.crouch
    const pull=k.kind==='swing'?k.bend:0
    const z=(high?.398:-.277)+.137*s+.293*pull
    shoe.position.set(.149*s,.242+.14*tuck+.079*s,z)
    shoe.rotation.x=high?-1.03:-.389-.469*pull
    q.legX=s*.216;q.legY=.137
  },
  hands(q,target,s){
    const k=q.p.knots,t=k.kind
    const grab=clamp(k.grab||0)
    if(t==='fly'&&k.fold>0){
      target.x=mix(target.x,s*.279,k.fold)
      target.y=mix(target.y,1.035,k.fold)
      target.z=mix(target.z,-.389,k.fold)
      q.elbowX=s*1.27;q.elbowY=.303;q.elbowZ=.68
    }else if(hang(t)||t==='reach'&&grab>0){
      const zip=t==='zip',swing=t==='swing'
      const x=s*(zip?.248:swing?.237:.297)-(zip?k.offset:0)
      const y=zip?1.854-.122*k.offset*k.offset:swing?1.792-.054*k.tuck:1.741
      const z=zip?-.102:swing?-.144-.15*sin(k.bend):-.21
      target.x=mix(target.x,x,grab)
      target.y=mix(target.y,y,grab);target.z=mix(target.z,z,grab)
      q.handRoll=mix(q.handRoll,2.732*s,grab)
      q.handPitch=mix(q.handPitch,.16,grab)
      q.elbowX=s*.91;q.elbowY=.06;q.elbowZ=.36
    }else if(t==='lift'){
      const dy=sin(k.bend+(s>0?PI:0)),cross=s>0
      const hi=cross?k.hi:0
      target.x=mix(target.x,cross?-.127:-.386,grab)
      target.y=mix(target.y,1.274+.238*dy,grab)
      target.z=mix(target.z,-.317+.085*dy,grab)
      target.x=mix(target.x,.924,hi)
      target.y=mix(target.y,1.516,hi)
      target.z=mix(target.z,0,hi)
      q.handRoll=mix(q.handRoll,s*(1.69+.27*dy),grab)
      q.elbowX=s*.93;q.elbowY=-1.18;q.elbowZ=.62
    }
    if(k.reach>0&&k.side===s){
      target.x=mix(target.x,(t==='zip'?.569:.856)*s,k.reach)
      target.y=mix(target.y,1.293,k.reach)
      target.z=mix(target.z,-.099,k.reach)
      q.handRoll=mix(q.handRoll,s*1.53,k.reach)
    }
  }
}

// Stage has already evaluated the skeleton. Rotate the whole rig about
// the tucked pelvis so hat, feet, scarf and accessories stay together.
export function netFlip(g){
  const p=g.player,a=p.knots?.flip
  if(!a||!g.hero?.root)return
  const avatar=g.hero.root
  const h=.961*avatar.scale.y
  avatar.rotation.set(a,-p.yaw,0,'YXZ')
  avatar.position.set(p.x+h*sin(a)*sin(p.yaw),p.y+h*(1-cos(a)),p.z-h*sin(a)*cos(p.yaw))
}
