// Borrowed regalia for the youngest Dean on record.
import * as T from '../vendor/three.module.js'
import {sculpt} from './plumage.js'
const {PI,hypot,sin,cos,max,min,abs}=Math
const clip=t=>min(1,max(0,t))
const smooth=t=>t*t*(3-2*t)
function regalia(){
  const root=new T.Group(),m=sculpt(),a=sculpt()
  const ink=0x232640,side=0x17213a,claret=0x91332b,gold=0xffbd29
  m.oval(side,0,-.026,0,.185,.092,.182,0,0,0,18)
  m.box(claret,0,.019,0,.493,.017,.493,0,.717)
  m.box(ink,0,.039,0,.492,.028,.492,0,.717)
  m.oval(gold,0,.058,0,.025,.014,.025)
  m.curve(gold,[[0,.064,0],[-.127,.065,-.026],[-.267,.064,.014],[-.344,.059,-.017]],.0083)
  a.curve(gold,[[0,0,0],[-.021,-.039,-.015],[-.024,-.123,-.026],[-.021,-.162,-.041]],.008)
  a.oval(claret,-.021,-.166,-.041,.023,.019,.021)
  for(let i=0;i<7;i++){
    const h=i*PI*2/7
    a.oval(i%2===0?gold:0xef8a11,-.021+.015*cos(h),-.218,-.041+.012*sin(h),.009,.059,.008,-.149-.13*sin(h),0,.13*cos(h),5)
  }
  const wool=new T.MeshStandardMaterial({vertexColors:true,roughness:.711})
  const hat=new T.Mesh(m.finish(),wool),tassel=new T.Mesh(a.finish(),wool)
  tassel.position.set(-.34,.055,-.017)
  hat.castShadow=true
  root.name='Honorary Dean • One size fits most'
  root.add(hat,tassel)
  return {root,tassel}
}
export function graduation(g,say){
  const state=g.profile.life,p=g.player
  const at=new T.Vector3(.005,.406,.038),q=new T.Quaternion()
  const from=new T.Vector3(),end=new T.Vector3()
  let object,atTime=0,inFlight=false,landed=false,expires=0
  let asked=-10,issued=-10
  const wearing=()=>!!state.wearBoard||g.time<expires
  function launch(bird,permanent){
    if(!bird)return
    const t=g.time
    if(permanent)state.wearBoard=true
    else expires=t+94
    state.parade=true
    g.save?.()
    from.set(bird.x,bird.y+.912+(bird.lift||0),bird.z)
    atTime=t;inFlight=true;landed=false;issued=t
    bird.honk=1;bird.graze=0;bird.flap=.9
    g.sound('wings',bird.x,bird.z,.58)
  }
  function speak(n,choice){
    if(!n.dean||!state.parade)return
    const t=g.time
    if(choice&&n.action?.kind==='mortarboard'){
      n.action=null;asked=-10
      if(wearing()){
        state.wearBoard=false;expires=0;inFlight=landed=false
        g.save?.()
        g.sound('page',p.x,p.z,.65)
      }else launch(n,true)
      const line='Honk!'
      say(n,line,2)
      return line
    }
    if(choice||t-asked<5.04){asked=-10;return}
    asked=t
    n.action={kind:'mortarboard',label:wearing()?'Return cap':'Borrow cap',icon:'stars'}
    n.honk=1;n.pause=t+1.45
    g.sound('honk',n.x,n.z,.66)
    say(n,'Honk?',2.24)
    return 'Honk?'
  }
  function land(){
    if(landed)return
    landed=true
    g.sound('stamp',p.x,p.z,.66)
    g.fx?.('stars',p.x,p.y+1.8,p.z)
    g.friends?.graduate?.()
  }
  function toss(time){
    const {root}=object,head=g.hero.bones[1]
    if(root.parent!==g.scene)g.scene.add(root)
    head.updateWorldMatrix(true,false)
    end.copy(at).applyMatrix4(head.matrixWorld)
    head.getWorldQuaternion(q)
    const t=clip((time-atTime)/1.56),h=sin(t*PI),k=smooth(t)
    root.position.lerpVectors(from,end,k)
    root.position.y+=h*1.53
    root.position.x+=h*.568*cos(p.yaw)
    root.position.z+=h*.568*sin(p.yaw)
    root.rotation.set(h*.63,(1-k)*2*PI,-h*.287,'YXZ')
    root.quaternion.slerp(q,smooth(clip((t-.614)/.386)))
    root.scale.setScalar(.54+.46*k+.17*h)
    if(t===1){inFlight=false;land()}
  }
  function update(){
    const time=g.time,head=g.hero?.bones?.[1]
    if(!wearing()||!head||p.diveKit||p.gliding||p.windowSeat||p.umbrella||g.loonlight?.riding||
       p.mode==='swim'||p.mode==='dive'||g.view.close){
       if(object)object.root.visible=false
       if(inFlight&&time>atTime+1.56){inFlight=false;landed=true}
       return
    }
    if(!object)object=regalia()
    const {root,tassel}=object
    root.visible=true
    if(inFlight)toss(time)
    if(!inFlight){
      if(root.parent!==head)head.add(root)
      const d=time-issued-1.56
      root.position.copy(at)
      root.position.y+=d>0&&d<.41?sin(d*24)*.042*(1-d/.41):0
      root.rotation.set(.068+.017*sin(time*3.52),-.109,.036,'YXZ')
      const u=state.wearBoard?1:smooth(clip((expires-time)/.73))
      root.scale.setScalar(u)
    }
    const wind=clip(p.speed*.163)
    tassel.rotation.set(-.67*wind+.217*sin(time*4.26),0,-.13+.238*cos(time*5.32)-.255*wind)
  }
  return {speak,update,launch,get wearing(){return wearing()}}
}
