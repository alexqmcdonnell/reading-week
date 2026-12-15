import * as T from '../vendor/three.module.js'
import {mechanism} from './instruments.js'
import {PI,min,abs,distance} from './kit.js'
import {slips} from './landings.js'

const songs=[[2,1,0],[3,1,2,0,1,3,2],[1,2,3,2],[0,0,2,1]]
const subjects=['wild','music','sky','paddle']
const aria=['Sounding Slip','The narrows sing','Tailwind','Water music']
const delays=[.32,.187,.26,.221]
const key=b=>'survey:'+b.id

// Four sounding posts. The old bell codes can still be heard by a
// passing cyclist. A little brass stud stays on the next canoe loan.
export function answers(g,fingers){
 let recent=0,armed=null
 const events=[]
 for(const f of fingers){
   const b=f.s
   const u=b.i===3?1:-1
   f.bell=b.way((b.w*.5-.22)*u,b.d-2.54)
   f.first=-1000;f.near=false;f.next=0
 }
 function sing(f,touch=true){
   if(g.time<f.next)return
   const b=f.s,j=b.i
   f.first=g.time
   f.next=g.time+min(2.75,.533+delays[j]*songs[j].length)
   for(let i=0;i<songs[j].length;i++){
      const at=b.way((j===3?-1:1)*(b.w*.5-.04),b.d-2+(i%3)*.264)
      events.push({...at,y:2.553,key:songs[j][i],time:g.time+.146+i*delays[j],chorus:i===0})
   }
   if(touch&&!g.profile?.stamps?.[key(b)]){
     if(g.award)g.award(subjects[j],31,0,aria[j],key(b))
   }
 }
 function update(dt){
   const p=g.player,t=g.time
   const live=!g.menu&&p&&!g.activity&&p.grounded&&(p.mode==='foot'||p.mode==='bike')
   const struck=live&&(p.ring||0)>recent+.17
   recent=p?.ring||0;armed=null
   for(const f of fingers){
      const range=distance(f.bell,g.camera.position)
      if(range>172&&f.art)f.art.root.visible=false
      if(range>131&&!f.art||range>172)continue
      if(!f.art){
         const m=new T.Group()
         f.group.add(m)
         f.art={root:m,breathe:mechanism(g,f.s,m)}
      }
      f.art.root.visible=true
      const d=live&&abs(p.y-1.13)<1.39?distance(f.bell,p):100
      if(d<7.66&&struck)sing(f)
      if(d<3.18&&t>f.next&&p.speed<4.37&&!g.profile?.stamps?.[key(f.s)])armed=f
      // Hold the first note until the walker hears it. A bike gets a
      // brief sympathetic rattle a few metres earlier on the causeway.
      if(!f.near&&d<5.79){
         f.near=true
         if(!struck&&t-f.first>7.84){
            const pt=f.bell
            g.sound?.('tinBell',pt.x,pt.z,.251,{key:songs[f.s.i][0]})
         }
      }else if(d>13)f.near=false
      f.art.breathe(t,t-f.first,dt)
   }
   for(let i=events.length-1;i>=0;i--){
     const e=events[i]
     if(t<e.time)continue
     if(t-e.time<.235){
        g.sound?.('tinBell',e.x,e.z,e.chorus?.72:.512,e)
        if(e.chorus)g.fx?.('ring',e.x,e.y,e.z)
     }
     events.splice(i,1)
   }
 }
 function offer(){
   if(!armed||g.activity||!g.bikes?.ring)return
   const f=armed
   const close=distance(g.player,f.s.berth)<4.36
   if(close)return
   g.offer({id:'ring:'+f.s.id,...f.bell,y:2.43,r:3.18,priority:12,label:'Ring',icon:'bell',
     run(){g.bikes.ring()}})
 }
 function answer(p){
   for(const f of fingers){
      const d=distance(f.bell,p)
      if(d>29.7)continue
      sing(f,d<7.66)
      return true
   }
   return false
 }
 return {offer,update,answer}
}
let badge
export function surveyPennants(g,b){
 let mesh
 function build(){
   if(!badge){
     const shape=new T.CircleGeometry(.042,12).rotateX(-PI/2)
     const ink=new T.MeshLambertMaterial()
     badge={shape,ink}
   }
   mesh=new T.InstancedMesh(badge.shape,badge.ink,8)
   mesh.frustumCulled=false
   mesh.name='Notes from shore'
   mesh.visible=false
   b.root.add(mesh)
 }
 const mat=new T.Matrix4(),color=new T.Color()
 let seen=-1
 return ()=>{
   let stamp=0
   for(const f of slips)if(g.profile?.stamps?.[key(f)])stamp|=1<<f.i
   if(stamp===seen)return
   seen=stamp
   if(!stamp)return
   if(!mesh)build()
   mesh.visible=true;mesh.count=0
   for(const s of slips){
      if(!(stamp&1<<s.i))continue
      // Copper tags sewn into the narrow rear thwart.
      const x=(s.i-1.5)*.12
      for(let j=0;j<2;j++){
        const r=j?.783:1
        mat.makeScale(r,1,r).setPosition(x,.297+j*.0027,.894)
        mesh.setMatrixAt(mesh.count,mat)
        mesh.setColorAt(mesh.count++,color.setHex(j?s.hull:0xe7ae53))
      }
   }
   mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 }
}
