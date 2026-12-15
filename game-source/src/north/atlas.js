import * as T from '../vendor/three.module.js'
import {circles,direction,skyMatrix} from './catalog.js'
import {glass} from './view.js'
const {cos,sin,max}=Math
const count=n=>n.toString(2).split('1').length-1
export function atlas(g,sky,b,activity){
 const route=b.id==='astro'?[0,2,1,3]:[1,3,0,2]
 let q=0,index=0,chart,marks=0,full=0,target=-1,focused=-1,lens,done=false
 const profile=g.profile
 const records=profile.records.skyCharts??={}
 const slot=id=>'north-'+circles[id].id
 const known=id=>!!profile.stamps[slot(id)]
 const sense=new T.Vector3(),near=new T.Vector3()
 function select(){
  index=route[q]
  chart=circles[index]
  full=(1<<chart.stars.length)-1
  marks=(records[chart.id]|0)&full
  if(known(index)||marks===full)marks=0
  done=false
  let first=chart.stars.findIndex((s,j)=>!(marks&(1<<j)))
  focus(first<0?0:first)
 }
 function focus(n){
  const aim=sky.at(index,n,sense)
  if(lens)lens.aim(aim)
  else{
   const {yaw,pitch}=direction(aim)
   lens=glass(g,{x:b.x,y:b.y+(b.id==='stars'?19.41:17.69),z:b.z,yaw,pitch,low:.019,high:1.562,fov:43,rate:.628})
  }
 }
 function before(dt){
  skyMatrix(g,sky.matrix)
  lens.move(dt)
  let best=-9
  focused=target=-1
  for(let j=0;j<chart.stars.length;j++){
   if(marks&(1<<j))continue
   const dir=sky.at(index,j,sense)
   const dot=dir.dot(lens.forward)
   if(dot>best){best=dot;target=j;near.copy(dir)}
  }
  if(best>cos(.043))focused=target
  lens.pointer(focused<0&&target!==-1?near:null)
  sky.marker(index,focused,marks)
  activity.brief={title:chart.name,stat:count(marks)+' / '+chart.stars.length}
 }
 function mark(){
  if(done){
   q=(q+1)%route.length
   select();g.sound('page')
   return
  }
  if(focused<0){
   // Tap when lost to recover the field, leaving the final adjustment
   // to the player. This works even when the telescope crosses zenith.
   if(target>=0){
    const separation=Math.acos(Math.min(1,Math.max(-1,near.dot(lens.forward))))
    if(separation>.128){
     const k=.093/separation,u=max(.000001,sin(separation))
     const n=sense.copy(near).multiplyScalar(sin(separation*(1-k))/u)
     n.addScaledVector(lens.forward,sin(k*separation)/u).normalize()
     lens.aim(n)
    }
    g.sound('focus')
   }
   return
  }
  const j=focused
  marks|=(1<<j)
  records[chart.id]=marks
  const name=chart.stars[j][0]
  if(marks===full){
   done=true
   if(!g.award('sky',54,7,chart.title,slot(index)))g.sound('discover')
   if(g.day)profile.records.lastSkyDay=g.day
  }else{
   g.sound('ivory'+(j%4+1))
   if(name==='Polaris')g.notice('True north',1.44)
  }
  g.save()
  before(0)
 }
 function offer(){
  const label=done?'Next figure':focused>=0?chart.stars[focused][0]:'Find a star'
  g.offer({id:'trace-star',priority:99,label,icon:done?'arrow':focused>=0?'stars':'camera',run:mark,
   secondary:{label:'Step back',icon:'foot',run:g.finish}})
 }
 function stop(){
  sky.marker(-1,-1,0);lens.end()
 }
 const first=route.findIndex(id=>!known(id))
 if(first>=0)q=first
 skyMatrix(g,sky.matrix)
 select()
 before(0)
 return {before,offer,stop,get index(){return index},get bits(){return marks},get lens(){return lens}}
}
