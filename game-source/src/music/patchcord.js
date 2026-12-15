// The old telephone exchange had two patch leads. Each dance repeats a
// stroke in the other channel. The circuits are playable at any tempo.
import * as T from '../vendor/three.module.js'
import {Template} from '../actors/sculpt.js'
import {clamp,smooth,mix} from '../shore.js'
const {sin,cos,PI,abs,atan2,max,min,hypot}=Math
export const centre={x:294.63,z:229.81}
export const steps={
  U:[0,-1],R:[1,0],D:[0,1],L:[-1,0]
}
export const dances=[
  ['The pick-up','RUULDR'],
  ['Two figure eights','ULDRRDLU'],
  ['Conference call','RUULDRRU'],
  ['On the line','RURUULDLDRUR'],
  ['Night shift','URRDLUURULLDRU']
]
const side=(k,v)=>k?-v:v
const step=1.142
export function trace(w,index){
  const [title,route]=dances[index]
  const graph=new Map(),dots=[],edges=[],history=[]
  function point(x,z){
    const key=x+' '+z
    if(graph.has(key))return graph.get(key)
    const q={x,z,links:[],at:-10,world:[]}
    graph.set(key,q)
    dots.push(q)
    return q
  }
  let cursor=point(0,0)
  for(const k of route){
    const [du,dv]=steps[k]
    const next=point(cursor.x+du,cursor.z+dv)
    const id=edges.length
    const edge={id,a:cursor,b:next,used:false}
    edges.push(edge)
    cursor.links.push({to:next,edge,du,dv})
    next.links.push({to:cursor,edge,du:-du,dv:-dv})
    cursor=next
  }
  const xmid=(max(...dots.map(d=>d.x))+min(...dots.map(d=>d.x)))*.5
  const zmid=(max(...dots.map(d=>d.z))+min(...dots.map(d=>d.z)))*.5
  for(const d of dots){
    for(let i=0;i<2;i++){
      const x=centre.x+side(i,-1.841+(d.x-xmid)*step),z=centre.z+(d.z-zmid)*step
      d.world.push(new T.Vector3(x,w.height(x,z),z))
    }
  }
  cursor=dots[0]
  const unused=()=>cursor.links.filter(q=>!q.edge.used)
  function take(link){
    if(!cursor.links.includes(link)||link.edge.used)return false
    link.edge.used=true
    history.push({from:cursor,to:link.to,link})
    cursor=link.to
    return true
  }
  function undo(){
    const back=history.pop()
    if(!back)return false
    back.link.edge.used=false
    cursor=back.from
    return true
  }
  function pick(u,v){
    let best=.51,move
    for(const q of cursor.links){
      const along=q.du*u+q.dv*v
      if(along>best&&(!q.edge.used||history.at(-1)?.link.edge===q.edge)){
        best=along;move=q
      }
    }
    return move
  }
  function record(){
    return history.map(({link:{du,dv}})=>du>0?'R':du<0?'L':dv>0?'D':'U').join('')
  }
  return {title,index,dots,edges,history,unused,take,undo,pick,record,
    get cursor(){return cursor},get done(){return history.length===edges.length}}
}

function socket(){
  const a=new Template(0,false)
  a.section(0,0,0,0x271925,[[-.072,.15],[.005,.201],[.015,.202],[.025,.186],[.028,.145],[.038,.141]],16)
  a.section(0,0,0,0xffbb5a,[[.023,.189],[.031,.186],[.032,.144]],16)
  return a.finish()
}
const amber=0xffa710,ivory=0xffedb3,tea=0x995636,green=0x117b6c,sky=0x68ffe6
const n=new T.Vector3(),at=new T.Vector3(),up=new T.Vector3(0,1,0)
export function switchboard(g){
  const root=new T.Group(),temp=new T.Object3D()
  const lit=new T.MeshBasicMaterial(),black=new T.MeshBasicMaterial({vertexColors:true})
  root.name='The switchboard • patch leads for two'
  root.visible=false;g.scene.add(root)
  function stock(geometry,material=lit,capacity=48){
    for(const key of ['skinIndex','skinWeight','uv'])geometry.deleteAttribute(key)
    const obj=new T.InstancedMesh(geometry,material,capacity)
    obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
    obj.frustumCulled=false
    obj.count=0
    root.add(obj)
    return obj
  }
  const bases=stock(socket(),black)
  const beads=stock(new T.SphereGeometry(1,10,5),lit,148)
  const leads=stock(new T.CylinderGeometry(1,1,1,8),lit,70)
  const lights=new T.Color()
  function dot(q,h,r,y,color,mesh=beads){
    temp.rotation.set(0,0,0)
    temp.position.copy(q);temp.position.y+=y
    temp.scale.set(r,h,r)
    stamp(mesh,color)
  }
  function stamp(mesh,tint){
    temp.updateMatrix()
    mesh.setMatrixAt(mesh.count,temp.matrix)
    if(tint!=null)mesh.setColorAt(mesh.count,lights.setHex(tint))
    mesh.count++
  }
  function line(a,b,tint,r,y){
    temp.position.lerpVectors(a,b,.5);temp.position.y+=y
    n.subVectors(b,a)
    temp.scale.set(r,n.length(),r)
    temp.quaternion.setFromUnitVectors(up,n.normalize())
    stamp(leads,tint)
  }
  function draw(trace,fade,motion,beat){
    root.visible=fade>.006
    if(!root.visible)return
    for(const obj of root.children)obj.count=0
    const cursor=trace.cursor,pulse=.5+.5*cos(beat*PI)
    const idle=!motion&&!trace.done
    // Paired signal wires. Untrodden leads have a narrow outline,
    // illuminated leads fill with the colour of their own headphones.
    for(let i=0;i<2;i++){
      const full=i?sky:0xff9f21,dull=i?green:tea
      for(const edge of trace.edges){
        const a=edge.a.world[i],b=edge.b.world[i]
        line(a,b,0x211822,.065*fade,.027)
        if(motion?.edge===edge){
          // Carry the signal underneath their foot as they step. Going
          // backwards unpicks it from the end they just came from.
          const start=motion.from.world[i],stop=motion.to.world[i]
          const anchor=motion.back?stop:start
          at.lerpVectors(start,stop,motion.t)
          if(at.distanceToSquared(anchor)>.002)line(anchor,at,full,.049*fade,.079)
          dot(at,.061*fade,.087*fade,.114,ivory)
          continue
        }
        if(edge.used)line(a,b,full,.049*fade,.079)
        const hint=idle&&!edge.used&&(edge.a===cursor||edge.b===cursor)
        if(hint||!edge.used){
          const reverse=cursor===edge.b
          for(let k=0;k<3;k++){
            const unit=.21+.29*k+(hint?.18*((beat*.5)%1):0)
            at.lerpVectors(a,b,reverse?1-unit:unit)
            dot(at,.033*fade,fade*(hint?.061:.043),.092,hint?ivory:0xd3ae7a)
          }
        }
      }
      for(const d of trace.dots){
        const q=d.world[i],under=d===cursor
        const next=idle&&cursor.links.some(e=>e.to===d&&!e.edge.used)
        const covered=d.links.every(e=>e.edge.used)
        const ease=clamp(1-(g.time-d.at)*1.94)
        const scale=fade*(1+.329*ease+(next||under?.061+.126*pulse:0))
        dot(q,fade,scale,.016,null,bases)
        const tint=under||next?ivory:covered?full:dull
        dot(q,.049*fade,.145*scale,.037,tint)
        if(under||next||covered)dot(q,.02*fade,.063*scale,.082,under?full:ivory)
      }
    }
    for(const o of root.children){
      o.instanceMatrix.needsUpdate=true
      if(o.instanceColor)o.instanceColor.needsUpdate=true
    }
  }
  // Touch at either partner's feet. Mirrored contacts write the same
  // stroke. A drag can trace several steps without an extra finger lift.
  function touch(trace,x,y){
    let nearest=.106,link
    const c=g.camera
    // Compare against both occupied pads as well. Otherwise a finger
    // resting on a dancer in portrait play can advance by itself.
    for(const p of trace.cursor.world){
      at.copy(p);at.y+=.089;at.project(c)
      nearest=min(nearest,hypot((x-.5-at.x*.5)*c.aspect,y-.5+at.y*.5))
    }
    for(const q of trace.cursor.links){
      if(q.edge.used&&q.edge!==trace.history.at(-1)?.link.edge)continue
      for(const p of q.to.world){
        at.copy(p);at.y+=.089;at.project(c)
        const dx=(x-.5-at.x*.5)*c.aspect,dy=y-.5+at.y*.5
        const dist=hypot(dx,dy)
        if(dist<nearest){nearest=dist;link=q}
      }
    }
    return link
  }
  return {draw,touch,hide(){root.visible=false}}
}
