// The Big Knots. Rigged at true scale above the island, with a procession of
// hanging cedar steps, a free-swinging rope bridge and one last wire home.
import * as T from '../vendor/three.module.js'
import {imprint,Sculpt,cs as C,group,model,canvas,flag,plastic,clip,mix,cos,sin,atan2,hypot,abs,exp,PI,min,max} from './art.js'
import {plan} from './high-fork.js'
import {trail} from './knot-plan.js'
import {highRig} from './high-rig.js'
import {club} from './high-club.js'
import {traverse} from './knot-play.js'
import {netFlip} from './rope-poses.js'
const wood=[0xa65837,0xb96b3d,0xc27643,0x9c5130], hemp=0xeac588, tar=0x312833
function frame(ctx,route){
  const {g,w}=ctx
  const base=group(g.scene)
  base.name='The Big Knots • Outdoor club'
  const woodwork=model(base,m=>{
    for(let i=0;i<route.length;i++){
      const leg=route[i],{x,y,z,yaw,dx,dz,length:L}=leg
      if(i===0){
        // Raked stair, tapered cedar spindles and the old striped sign.
        const slope=(leg.end.y-y)/(L-1.34)
        const steps=27
        m.at(x,y,z,[0,-yaw,0],()=>{
          for(let i=0;i<steps;i++){
            const b=(L-1.3)/steps,s=b*(i+.5)
            m.block(0,s*slope-.083,-s,1.74,.183,b*1.05,i%7===0?C.gold:wood[i%4],.009,8,12)
            if(!(i%4)){
              for(const k of [-.815,.815]){
                m.rod([k,s*slope-.38,-s],[k,s*slope+1.02,-s],.049,tar)
                m.rod([k,s*slope-.36,-s],[k,-.18,-s],.068,C.cedar)
              }
            }
          }
          for(const k of [-.81,.81]){
            for(const v of [-.24,.935])m.rod([k,v,0],[k,(L-1.3)*slope+v,1.3-L],v<0?.13:.052,v<0?C.cedar:C.red)
            m.rod([k,-.27,0],[k,3.22,0],.095,C.cedar,8,.095,true)
            m.rod([k,2.07,0],[k,2.27,0],.112,C.gold,8)
          }
          m.block(0,2.68,0,2.34,.85,.12,C.dark,.03)
        })
      }else{
        m.at(x,y,z,null,()=>{
          // A continuous octagonal platform, built around a single spar.
          const low=w.height(x,z)-y-.39
          w.disc(x,z,.305,y+low,y-.24,'knot-spar')
          m.rod([0,low,0],[0,-.16,0],.306,C.cedar,9,.229)
          for(let j=0;j<8;j++){
            const a=j*PI*.25
            const px=1.12*cos(a),pz=1.12*sin(a)
            m.rod([0,-2.18,0],[px,-.18,pz],.087,wood[j%4])
            m.rod([px,-.18,pz],[1.1*cos(a+PI*.25),-.18,1.1*sin(a+PI*.25)],.13,C.bark)
          }
          for(let h=-2.34;h>low;h-=2.4){
            m.rod([0,h,0],[0,h+.17,0],.339,h<low+3?C.green:C.red,10)
            m.rod([0,h+.194,0],[0,h+.264,0],.332,C.gold,10)
          }
          m.rod([0,-.19,0],[0,-.092,0],1.65,C.bark,16,1.65,true)
          for(let j=-5;j<=5;j++){
            const p=j*.296
            m.block(p,-.062,0,.285,.129,2*Math.sqrt(2.714-p*p),wood[(j+13)%4],.009,8,12)
          }
        })
      }
      const end=leg.end
      m.at(x,y,z,[0,-yaw,0],()=>{
        if(i>=1){
          for(let k of [1.24,L-1.24]){
            const from=k<2,dy=from?0:end.y-y,h=i===4?2.56:i===2?3.24:1.35
            for(const u of [-.84,.84]){
              m.rod([u,dy-.24,-k],[u,dy+h,-k],.078,C.cedar,7,.079,true)
              m.rod([u,dy+h-.12,-k],[u,dy+h+.03,-k],.1,C.red,7,.1,true)
              m.rod([u,dy+h-.207,-k],[u,dy+h-.105,-k],.085,C.gold,7)
              if(i===4&&!from){
                const level=w.height(x+dx*k-dz*u,z+dz*k+dx*u)-y
                m.rod([u,level-.14,-k],[u,dy+.23,-k],.089,C.bark)
              }
            }
            if(i===4||i===2){
              m.rod([-.93,h+dy-.21,-k],[.93,h+dy-.21,-k],.08,tar,7)
              m.rod([-.213,h+dy-.21,-k],[.213,h+dy-.21,-k],.095,C.red,7)
            }
          }
          for(const k of [-.145,.195])m.rod([k-.094,.027,-.41],[k+.091,.027,-.64],.034,C.paper,5)
          m.rod([-.053,.029,-.43],[.052,.029,-.56],.033,C.paper,5)
        }
        if(i===2)for(const k of [-.585,.585])
          m.rod([k,3.03,-1.24],[k,3.03+end.y-y,1.24-L],.038,tar,6)
        if(i===4){
          // The trolley runs along the sagging cable. The animation uses
          // this same catenary rather than a straight line between towers.
          const track=[]
          for(let j=0;j<=24;j++){
            const t=j/24
            track.push([0,high(leg,t)-y+2.35,-mix(1.24,L-1.24,t)])
          }
          m.pipe(track,.029,tar,7)
          for(let j=0;j<5;j++)m.block(0,end.y-y-.08,-L+j*.244,1.72,.125,.29,j%2?C.red:C.paper,.023,8)
        }
      })
    }
  })
  woodwork.receiveShadow=true
  const launch=route[0]
  const sign=flag(base,2.3,.79,null,launch.x-launch.dx*.131,launch.y+2.695,launch.z-launch.dz*.131)
  sign.rotation.y=-launch.yaw
  imprint(sign,'big-knots',()=>canvas(800,280,(c,w,h)=>{
    const dark='#103833',chalk='#fff1c5',oak='#f4b338',wax='#a92929'
    c.fillStyle=dark;c.fillRect(0,0,w,h)
    for(let j=1;j<64;j++){
      c.fillStyle=j%2?'#c8e6a20c':'#00000017'
      c.fillRect(1+(113*j)%630,4.24*j,96+62*sin(j),2.41)
    }
    c.lineJoin=c.lineCap='round'
    c.strokeStyle=oak;c.lineWidth=7;c.strokeRect(10,10,w-20,h-20)
    c.setLineDash([3,9]);c.strokeStyle=chalk;c.lineWidth=3;c.strokeRect(23,23,w-46,h-46)
    c.setLineDash([])
    c.fillStyle=wax
    for(const x of [39,761])for(const y of [39,241]){
      c.beginPath();c.arc(x,y,12,0,2*PI);c.fill()
    }
    c.textAlign='center'
    c.fillStyle=oak;c.font='bold 38px Graduate,serif'
    c.fillText('BELLWETHER   ·   1957',400,73,535)
    c.fillStyle=chalk;c.font='bold 112px Graduate,serif'
    c.fillText('BIG KNOTS',400,185,669)
    // A double strand in the manner of the first club patch.
    c.strokeStyle=oak;c.lineWidth=10
    for(const s of [-1,1]){
      c.beginPath();c.moveTo(400+319*s,224);c.lineTo(400+93*s,224)
      c.bezierCurveTo(400+36*s,224,400-16*s,193,400-16*s,224)
      c.bezierCurveTo(400-16*s,255,400+36*s,224,400+93*s,224)
      c.stroke()
      for(let j=0;j<4;j++){
        c.fillStyle=j%2?wax:chalk
        c.fillRect(400+s*(191+31*j)-14,218,26,14)
      }
    }
  }))
  const lift=model(base,m=>{
    for(const i of [-1,1]){
      m.rod([i*.087,0,0],[i*.311,0,0],.034,C.red,7,.033,true)
      m.rod([i*.304,0,0],[i*.35,0,0],.048,C.gold,9,.048,true)
      m.rod([i*.063,0,0],[i*.063,.524,0],.024,tar,6)
    }
    m.rod([-.106,0,0],[.106,0,0],.03,C.gold)
    m.ring(0,.502,0,.095,.026,C.gold,14,6)
  })
  lift.visible=false
  return {base,lift}
}
function high(leg,t){
  return mix(leg.y,leg.end.y,t)-sin(PI*t)*leg.slack
}
function timber(leg,d,time,foot,post){
  const t=clip((d-1.24)/(leg.length-2.48)),u=sin(t*PI)
  const bias=foot<0?0:exp(-((d-foot)**2)*.37)
  const pebble=leg.i===2
  const bump=pebble?.32*sin(1.64*time+post*.9):(.085+.13*bias)*sin(time*1.957+4.3*t)
  const y=high(leg,t)+u*((pebble?.055:.031)*sin(time*2.86+post*.62)-bias*.11)
  const side=bump*u
  const roll=u*((pebble?.086:.11)*sin(time*1.9+(pebble?post*.89:3*t))+.056*bias)
  return {x:leg.x+d*leg.dx-side*leg.dz,y,z:leg.z+d*leg.dz+side*leg.dx,roll}
}
function rig(base,route){
  const joints=[],joint=new T.Object3D()
  const up=new T.Vector3(0,1,0),dir=new T.Vector3()
  const mat=plastic(0xffffff,{vertexColors:true})
  function instances(n,fn){
    const m=new Sculpt()
    fn(m)
    const obj=new T.InstancedMesh(m.finish(),mat,n)
    obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
    obj.boundingSphere=new T.Sphere(new T.Vector3(route[2].x-5,route[2].y,route[2].z-6),30)
    base.add(obj)
    return obj
  }
  const span=route[1],count=span.count
  const plank=instances(count,m=>{
    m.block(0,-.055,0,1.35,.116,(span.length-2.48)/count-.041,C.birch,.008,8,14)
    for(const x of [-.589,.589]){
      m.rod([x,-.096,0],[x,1.028,0],.019,hemp,5)
      m.rod([x,.04,0],[x,.14,0],.038,C.red,6)
      m.rod([x,.972,0],[x,1.061,0],.052,C.gold,6)
    }
  })
  const cords=instances(4*(count+1)+route[2].count*2+2*route[3].count,m=>m.rod([0,0,0],[0,1,0],1,0xffffff,5))
  const logs=instances(route[2].count,m=>{
    m.rod([0,-.225,0],[0,-.062,0],.61,C.cedar,12,.63,true)
    m.rod([0,-.073,0],[0,.001,0],.624,C.birch,12,.61,true)
    m.rod([0,-.31,0],[0,-.164,0],.561,C.red,12,.588)
    m.rod([0,-.025,0],[0,.018,0],.235,C.gold,12,.23,true)
    for(const x of [-.567,.567])m.rod([x,-.135,0],[x,.125,0],.053,C.green,6,.053,true)
  })
  // Crossing on the single high wire, three little flags for your free hand.
  const ribbons=[]
  const sides=[1,-1,1]
  for(const [i,k] of sides.entries()){
    const ribbon=model(base,m=>{
      m.rod([0,-.68,0],[0,.34,0],.022,hemp,6)
      m.ring(0,.08,0,.224,.024,C.gold,14,5)
      for(let j=0;j<6;j++){
        const len=.55-j*.069
        m.block(.012*sin(j*1.6),.31-j*.08,-len*.5,len*.094,.088,len,j%5===0?C.paper:C.red,.003,6)
      }
    })
    ribbon.rotation.y=-route[3].yaw-PI*.5
    ribbons.push({ribbon,t:.235+i*.278,k,found:false})
  }
  let n=0
  const colours=new Map()
  function chain(a,b,r,color){
    const [x,y,z]=a
    dir.set(b[0]-x,b[1]-y,b[2]-z)
    joint.position.set(x,y,z)
    joint.scale.set(r,dir.length()+.022,r)
    joint.quaternion.setFromUnitVectors(up,dir.normalize())
    joint.updateMatrix()
    cords.setMatrixAt(n,joint.matrix)
    if(!colours.has(color))colours.set(color,new T.Color(color))
    cords.setColorAt(n++,colours.get(color))
  }
  for(let i=0;i<count;i++)plank.setColorAt(i,new T.Color(i%9===2?0xffcd89:i%2?0xd3b39f:0xffeed8))
  function tilt(obj,i,pt,yaw){
    joint.scale.setScalar(1);joint.position.set(pt.x,pt.y,pt.z)
    joint.rotation.set(0,-yaw,pt.roll,'YXZ');joint.updateMatrix()
    obj.setMatrixAt(i,joint.matrix)
  }
  function at(leg,pt,w,h=0){return [pt.x-leg.dz*w,pt.y+h+pt.roll*w,pt.z+leg.dx*w]}
  function update(time,index,d,step){
    n=0
    for(let i=1;i<=3;i++){
      const leg=route[i],count=leg.count,foot=index===i?d:-1
      const bars=i===1
      let prev
      if(i!==2){
        const N=bars?count+1:count
        for(let j=0;j<=N;j++){
          const v=bars?clip((j-.5)/count):j/N
          const s=mix(1.24,leg.length-1.24,v)
          const pt=timber(leg,s,time,foot,v*count)
          if(bars&&j&&j<N)tilt(plank,j-1,pt,leg.yaw)
          if(prev){
            if(bars)for(const k of [-.589,.589]){
              chain(at(leg,prev,k,1.033),at(leg,pt,k,1.033),.038,C.red)
              chain(at(leg,prev,k,-.068),at(leg,pt,k,-.068),.043,tar)
            }else{
              chain(at(leg,prev,0,-.041),at(leg,pt,0,-.041),.066,hemp)
              chain(at(leg,prev,0,-.079),at(leg,pt,0,-.079),.041,C.red)
            }
          }
          prev=pt
        }
        if(!bars)for(const r of ribbons){
          const pt=timber(leg,mix(1.24,leg.length-1.24,r.t),time,foot,r.t*count)
          r.ribbon.position.set(...at(leg,pt,r.k*.96,1.28))
          r.ribbon.rotation.z=.16*sin(2.67*time+5*r.t)
          r.ribbon.visible=!r.found
        }
      }else for(let j=1;j<=count;j++){
        const t=j/(count+1),s=mix(1.24,leg.length-1.24,t)
        const pt=timber(leg,s,time,foot,j)
        tilt(logs,j-1,pt,leg.yaw)
        for(const k of [-.568,.568]){
          const hook=[leg.x+leg.dx*s-leg.dz*k,mix(leg.y,leg.end.y,t)+3.03,leg.z+leg.dz*s+leg.dx*k]
          chain(hook,at(leg,pt,k),.025,j%2?hemp:C.red)
        }
      }
    }
    for(const a of [plank,logs,cords])a.instanceMatrix.needsUpdate=true
    cords.count=n
  }
  update(0,-1,-1)
  return {update,ribbons}
}

export function course(ctx){
  const {g,w,p,spots,act,page,offerAt}=ctx
  const site=spots.eastern
  if(!site)return {}
  const route=trail(site,w)
  const {base,lift}=frame(ctx,route)
  const ropes=rig(base,route)
  const launch=route[0],finish=route[4].end
  const siteEnd={...finish,id:'zip-return'}
  const fork=plan(route)
  const gear=highRig(ctx,base,route,fork)
  const crew=club(ctx,base,route,fork,gear)
  const course={route,ropes,base,lift,plan:fork,gear,crew,timber,high,session:null,outside,riding,update,ring:crew.ring}
  const start=()=>{
    if(g.activity||g.lockPlayer||g.lockCamera||!p.grounded)return
    if(p.mode==='bike')g.bikes?.leave?.()
    traverse(ctx,course)
  }
  let elapsed=0,viewed=false
  // Leave the space under the stairs open beyond the first few metres.
  w.box(launch.x+launch.dx*1.84,launch.z+launch.dz*1.84,1.7,2.73,-launch.yaw,site.y-.28,site.y+1.63,'knots-entry')
  page('big-knots','The Big Knots','Cross four towers in the cedars. Come down by wire.','jump')
  page('signal-flags','Semaphore','Reach out for all three ribbons on the high wire.','flag')
  page('club-relay','Pass it on','Pass a handkerchief from the blue jay to the next runner.','flag')
  page('signal-tower','Over the pines','Take the swings at the first tower, then catch the lookout lift.','jump')
  page('sky-loops','Thread the sky','Sail through three kites in one descent.','jump')
  page('wire-chimes','The last three notes','Lean out from the zipline and ring all three bells.','note')
  page('two-turns','Off the spring nets','Hold a jump through both net landings.','jump')
  function update(dt){
    const c=g.camera.position
    const range=hypot(c.x-site.x+13,c.z-site.z-18)
    base.visible=range<219
    if(!base.visible){viewed=false;return}
    const now=course.session?.progress?.()
    if(!now&&viewed&&range>91)return
    elapsed+=dt
    if(!now&&viewed&&elapsed<(range>=40?.126:.043))return
    ropes.update(g.time,now?.fork?-1:now?.i,now?.d,now?.step)
    if(now?.fork)netFlip(g)
    gear.update(now,g.time,range,elapsed,crew.idle())
    crew.update(now,g.time,range,elapsed)
    elapsed=0;viewed=true
  }
  function outside(){
    offerAt(site,act('Treetop course','jump',start),null,22,3.89)
    if(hypot(p.x-site.x,p.z-site.z)>3.89)
      offerAt(siteEnd,act('Climb again','jump',start),null,19,2.38)
  }
  function riding(){
    if(g.bikes?.leave&&p.mount>.67)outside()
  }
  return course
}
