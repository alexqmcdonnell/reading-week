// The old window-washers' ladders stop a little way above the lawn.
// Their bells and the knitted ties live on the building across visits.
import {Yard,max,sin,cos,hypot,atan2,round,colours as C} from '../lake/kit.js'
import {stamp} from '../traverse.js'

// Blank side bays. Leave every door and the approach to it clear.
const sides={union:-1,fm:1,harvey:-1,lark:1,till:1,botany:1,geology:-1,aquatic:-1,common:-1,gannet:-1,press:-1}
const ochre=0xec9621,cream=0xffedbb,steel=0x2a5354

function ironwork(a){
  const m=new Yard(),h=a.lip-a.y
  for(const d of [-1,1]){
    const x=d*.413
    m.post(x,.48,0,.054,h+.257,ochre,7)
    m.post(x,.453,0,.069,.284,steel,7)
    m.post(x,.744,0,.056,.095,cream,7)
    m.post(x,h+.074,0,.057,.665,C.spruce,7)
    m.rail([x,h+.712,0],[x,h+.836,-.196],.055,C.spruce)
    m.rail([x,h+.836,-.196],[x,h+.836,-.638],.055,C.spruce)
    m.rail([x,h+.836,-.638],[x,h-.023,-.638],.055,C.spruce)
    for(let i=0;i<4;i++){
      const y=.956+(h-1.71)*i/3
      m.rail([x,y,.01],[x,y,-.649],.047,steel,5)
      m.rail([x,y,-.487],[x,y+.313,-.011],.029,steel,5)
      m.post(x,y-.078,0,.069,.156,C.gold,6)
    }
  }
  for(let i=0;i<a.count;i++){
    const y=a.first+i*a.step
    m.rail([-.413,y,0],[.413,y,0],.036,i%4===0?cream:0xffc249,6)
    if(i%4===0)m.rail([-.176,y,0],[.176,y,0],.038,C.orange,6)
  }
  // Small ochre enamel feathers point up to the bell. Side rails leave
  // the top open for both feet and the player's sightline.
  for(let j=0;j<2;j++)for(const d of [-1,1]){
    const y=a.first+a.step*(1+j)
    m.rail([d*.208,y-.05,.037],[0,y+.103,.037],.036,C.spruce,6)
  }
  m.post(.413,h+.631,0,.046,.77,steel,8)
  m.rail([.413,h+1.376,0],[1.091,h+1.376,0],.048,steel)
  m.rail([.413,h+1.07,0],[.717,h+1.381,0],.022,steel)
  m.stud(.413,h+1.42,0,.072,C.gold)
  return m.mesh('Window wash • ladder',undefined,false)
}

function peal(){
  const m=new Yard()
  m.rail([0,0,0],[0,-.113,0],.017,C.pine)
  m.section(0,0,0,C.honey,[[-.332,0],[-.33,.154],[-.311,.153],[-.249,.111],[-.129,.088],[-.079,.026],[-.079,0]],12)
  m.post(0,-.303,0,.148,.018,C.rust,12)
  m.stud(0,-.347,0,.039,C.coal)
  m.rail([0,-.355,0],[0,-.589,0],.012,C.oak)
  m.box(0,-.619,0,.062,.177,.026,C.red)
  return m.mesh('Weather bell',undefined,false)
}

function favour(){
  const m=new Yard()
  // A team scarf tied with a lark's head under the left handle.
  m.oval(0,0,0,.096,.086,.096,C.red,8)
  for(let k=0;k<2;k++)m.at(.02,0,.06,[.11*k,0,k?.061:-.39],()=>{
    const h=.62-.18*k
    m.box(0,-h/2,0,.146,h,.03,C.red)
    for(let i=0;i<2;i++)m.box(0,.07+i*.063-h,0,.147,.032,.032,cream)
    for(let i=-2;i<=2;i++)m.rail([i*.03,-h,0],[i*.03,-h-.043,0],.009,cream,4)
  })
  return m.mesh('Reading Week • rooftop scarf',undefined,false)
}

export function roosts(g){
  const {world:w,player:p}=g,list=[]
  if(!w.byId||!w.offset||!w.roofY)return {list,update(){},ring(){}}
  const frames=new Map()
  let bell,tie
  for(const [id,side] of Object.entries(sides)){
    const b=w.byId.get(id)
    if(!b?.terrace||!Number.isFinite(b.eaveY))continue
    const [x,z]=w.offset(b,side*(b.w/2+1.187),b.d/2-2)
    const ux=-side*b.cs,uz=side*b.sn,yaw=atan2(ux,-uz)
    const y=w.height(x,z),lip=b.eaveY+(id==='press'?1.17:.985)
    const first=.729,count=max(3,round((lip-y-first)/.324)+1)
    const a={id,x,y,z,yaw,ux,uz,lip,first,count,step:(lip-y-first-.062)/(count-1),
      visited:!!g.profile?.notes?.['weatherBell:'+id],strike:-4}
    list.push(a)
    if(!g.scene)continue
    const key=round((lip-y)*100)
    let frame=frames.get(key)
    if(!frame){
      frame=ironwork(a)
      frames.set(key,frame)
    }
    a.frame=frame=frame.clone()
    frame.position.set(x+ux*.394,y,z+uz*.394)
    frame.rotation.y=-yaw
    a.bell=(bell??=peal()).clone()
    a.tie=(tie??=favour()).clone()
    a.bell.position.set(.928,lip-y+1.376,0)
    a.tie.position.set(-.413,lip-y+.683,0)
    a.tie.visible=a.visited
    frame.add(a.bell,a.tie)
    g.scene.add(frame)
  }
  function ring(a){
    if(g.time-a.strike<2)return
    a.strike=g.time
    const x=a.x+.928*cos(a.yaw)+a.ux*.394,z=a.z+.928*sin(a.yaw)+a.uz*.394
    g.sound?.('roofBell',x,z,.91)
    g.fx?.('ring',x,a.lip+1.026,z)
    if(a.visited)return
    a.visited=true
    if(g.profile?.notes)g.profile.notes['weatherBell:'+a.id]=1
    const n=list.reduce((sum,k)=>sum+Number(k.visited),0)
    if(n===1)stamp(g,'rungs','Above the quad',22,'hike')
    else if(n===4)stamp(g,'peal','Weather bells',38,'hike')
    else if(n===list.length)stamp(g,'carillon','A scarf on every skyline',72,'hike')
    else g.save?.()
  }
  function update(){
    if(!g.scene)return
    for(const a of list){
      const d=hypot(p.x-a.x,p.z-a.z)
      a.frame.visible=d<137
      a.tie.visible=a.visited&&d<74
      a.bell.visible=d<89
      if(d>89)continue
      const t=g.time-a.strike
      const breeze=sin(g.time*2.19+a.z)*(.028+.042*(g.weather?.gust||0))
      a.bell.rotation.z=breeze+(t<2?.81*sin(13.3*t)*Math.exp(-2.16*t):0)
      a.tie.rotation.x=-.016+.581*breeze
    }
  }
  return {list,ring,update}
}
