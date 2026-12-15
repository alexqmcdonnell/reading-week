// Two people can share the water without fighting over the controls. Pete
// takes the outside lane. The fish, landing net and aiming all stay yours.
import * as T from '../vendor/three.module.js'
import {cs as C,group,model,drop,line,clip,mix,smooth} from '../fieldwork/art.js'
import {makeFly,tie} from './streamer.js'
import {relative,face,gap,sin,cos,abs,PI,max,min} from './motion.js'

function string(g){
  const root=group(g.scene)
  root.name='Pete’s outside line'
  const hook=model(root,m=>{
    m.oval(0,.005,0,.066,.082,.066,C.paper,9)
    m.oval(0,.049,0,.062,.066,.062,0xdb5531,9)
    m.rod([0,.061,0],[0,.176,0],.011,C.ink,6,.008)
    m.rod([0,.134,0],[0,.193,0],.019,C.gold,6,.014)
  })
  const ripples=Array.from({length:2},()=>line(root,19,0xaadadc))
  const strand=line(root,17,0xd9d0b4)
  const tip=new T.Vector3(),end=new T.Vector3()
  function update(n,target,time){
    const body=n.actor
    root.visible=!!(n.visible&&body?.resident===n&&body.prop?.visible)
    if(!root.visible)return
    body.prop.localToWorld(tip.set(.29,.511,-1.55))
    const f=smooth(time/.91)
    end.set(mix(tip.x,target.x,f),mix(tip.y,.056+.025*sin(time*5.4),f)+1.331*sin(f*PI),mix(tip.z,target.z,f))
    hook.position.copy(end)
    hook.rotation.set(.122*cos(5*time),.496*sin(time*2.51),.311*cos(time*4.131))
    strand.show(t=>[mix(tip.x,end.x,t),max(.073,mix(tip.y,end.y,t)+.164*t-sin(t*PI)*.611),mix(tip.z,end.z,t)])
    for(let j=0;j<2;j++){
      const wave=ripples[j],age=(time+.774*j)%1.561
      wave.part.visible=f>.97&&age<1
      if(wave.part.visible){
        const r=.051+age*.533
        wave.show(t=>[end.x+r*cos(t*PI*2),.033-.114*age*age,end.z+r*sin(t*PI*2)])
      }
    }
  }
  return {root,update}
}
export function flies(ctx){
  const {g,w,p,get,action,guide,has,say,remember,motion}=ctx
  const row=get('pete')
  if(!row)return {}
  const memory=row.memory
  let aboard=memory.equipped?makeFly(memory.tied):null
  function equip(v){
    const item=makeFly(v)
    if(!item)return
    memory.tied=[...v];memory.equipped=1
    aboard=item
    g.save?.()
    return item
  }
  function packFly(){
    if(!aboard)return
    aboard=null;delete memory.equipped
    g.save?.()
  }
  const fishTotal=()=>g.profile.records?.['tuck:fish']?.count||0
  const where=()=>gap(p,ctx.spots.catch)<gap(p,ctx.spots.eastFloat)?'catch':'eastFloat'
  let cast=null,lineArt=null,wave=0
  function launch(a){
    const n=row.n
    const side=sin(face(a,n)-a.yaw)>0?1:-1
    const far=g.camera.aspect>.81?1.812:1.231
    const site=motion.space(a,n,a.yaw,[[-.27,far*side],[-.38,-far*side],[-1.122,1.14*side],[-1.122,-1.14*side],[-1.77,.834*side]])
    const lane=site?sin(face(a,site)-a.yaw)>0?1:-1:side
    const end=relative(a,a.yaw,5.85,5.77*lane)
    cast={a,site,end,start:fishTotal(),age:0}
    motion.reset(n)
  }
  function close(){
    if(!cast)return
    const n=row.n
    n.angling=false;n.gesture=''
    if(lineArt)lineArt.root.visible=false
    motion.reset(n)
    const {a,start}=cast
    cast=null
    if(fishTotal()<=start)return
    const place={x:Math.round(a.x),z:Math.round(a.z)}
    if(!memory.bank)memory.bank=place
    else if(gap(memory.bank,place)>67&&!has('pete','chart')){
      memory.second=place
      remember('pete','chart')
      say(row,'Two good spots. Bet it’s the same fish telling the others.')
    }
    if(g.hour>=4.8&&g.hour<=8.55&&memory.breakfast!==g.day){
      memory.breakfast=g.day
      remember('pete','pair')
      g.pantry?.add('sandwich',1,true)
      say(row,'I saved you the other breakfast sandwich. Not a crumb missing.')
      g.sound('page',p.x,p.z,.53)
    }else if(!a.follow||a.follow.id!==4){
      const first=!memory.tip
      memory.tip=(memory.tip||0)+1
      if(first)say(row,'I marked this spot. Want a second? Try the other end of the lake.')
      else if(!has('pete','coaster'))say(row,'White leading edge. Try the orange one further out.')
    }
    g.save?.()
    ctx.pose(row,'cheer',1.63)
  }
  function actor(q,dt){
    if(q!==row)return
    const a=g.activity,n=q.n
    if(a?.id!=='fish'||!a.pete)return
    if(!cast||cast.a!==a)launch(a)
    const c=cast
    n.mode='foot'
    if(!c.site){
      motion.pause(n,dt,c.end)
      n.gesture='think'
      return true
    }
    if(c.age<=0&&!motion.march(n,c.site,dt,{pace:4.28,reach:.12,look:c.end})){
      n.gesture=''
      return true
    }
    motion.pause(n,dt,c.end)
    if(c.age<=0)g.sound('cast',n.x,n.z,.38)
    c.age+=dt
    n.gesture='fish';n.angling=true
    return true
  }
  function update(dt){
    if(!cast)return
    if(g.activity!==cast.a||ctx.current!==row){close();return}
    if(cast.age>0){
      lineArt??=string(g)
      lineArt.update(row.n,cast.end,cast.age)
      if(cast.age>.79&&!cast.splashed){
        cast.splashed=true
        g.sound('splash',cast.end.x,cast.end.z,.32)
      }
    }
  }
  function actions(q){
    if(q!==row)return
    const m=q.memory
    const tray=p.mode==='foot'&&action('Tie a fly','My case has three rows. Bigger and brighter pulls harder.',()=>tie(ctx,q,equip),'fish')
    const last=!aboard&&makeFly(m.tied)
    const again=last&&action('Use '+last.name,'I kept your last one in the top drawer.',()=>{
      equip(m.tied);g.sound('chink',p.x,p.z,.68)
      return 'That’s the one. Try it near a bank, a pier or a boat.'
    },'fish')
    const here=where()
    const next=m.bank&&gap(m.bank,ctx.spots[here])<67||gap(p,ctx.spots[here])<21?here==='catch'?'eastFloat':'catch':here
    return [tray,again,
      guide(q,next,next==='catch'?'Horseshoe Pier':'Skipper School',
        next==='catch'?'There’s a cold channel out past the tip of Horseshoe Pier.':'On the far bank at Skipper School the water’s almost as good.'),
      guide(q,'aquatic','Fisheries Lab',has('pete','hatch')?'I still think they remember us.':'The lab’s got a new school of yellow perch. Want to coax them into the reeds?')]
  }
  return {actions,actor,update,packFly,fly:()=>aboard,tie:desk=>tie(ctx,row,equip,desk)}
}
