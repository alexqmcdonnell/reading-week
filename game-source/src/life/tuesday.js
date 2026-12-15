// Tuesday will lend a mitten to anyone willing to throw it back. Follow
// the actual throw and run around obstacles on the same paths as the player.
import {buildTuesday} from './toller.js'
import {sin,cos,PI,hypot,wrap,atan2,min,max,clamp,abs} from './walks.js'
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const toward=(a,b)=>atan2(b.x-a.x,a.z-b.z)
const blend=(a,b,f)=>a+(b-a)*f
function forecourt(w,id,side=0){
  const [p,q]=w.paths.find(r=>r.entry===id).points
  const yaw=atan2(q[0]-p[0],p[1]-q[1])
  for(const forward of [1.45,2.28,3.4,4.7])for(const offset of [side,-side,side*.55,-side*.55,0]){
    const x=p[0]+sin(yaw)*forward+cos(yaw)*offset
    const z=p[1]-cos(yaw)*forward+sin(yaw)*offset
    if(!w.clear(x,z,.69)||w.indoor(x,z))continue
    return {x,z,y:w.height(x,z),yaw}
  }
  return {x:q[0],z:q[1],y:w.height(...q),yaw}
}
export function tuesday(g,say,profile){
  const w=g.world
  const home=forecourt(w,'butter',3.22),sock=forecourt(w,'laundry')
  const d={...home,name:'Tuesday',id:'tuesday',mode:'dog',stride:0,speed:0,visible:false,chatUntil:0,
    phase:'sleep',wag:0,sitting:0,sleep:1,lift:0,swim:0,shake:0,dip:0,happy:0,yawn:0,tilt:0,look:0,gaze:0,held:false}
  const thing={...home,spin:0,air:false,visible:false}
  const trail=[],back=[]
  let toy=null,cast=null,wake=0,nextBark=0,happy=0,stroke=0,shake=0,returnUntil=0
  let waiting=-1,leap=-9,stuck=0,hold=0,wet=false,welcomed=false,picked=false
  function bark(text){
    if(g.time<nextBark)return
    nextBark=g.time+1.04
    if(d.visible)g.sound('bark',d.x,d.z,.61)
    if(text)say(d,text,1.86,true)
  }
  function up(seconds){
    wake=max(wake,g.time+seconds)
    happy=g.time+2.5
    if(d.phase==='sleep')d.phase='alert'
  }
  function note(p){
    const last=trail[trail.length-1]
    if(!last||gap(last,p)>.65)trail.push({x:p.x,z:p.z,y:p.y})
    if(trail.length>202)trail.shift()
  }
  function begin(){
    trail.length=0
    note(g.player)
    if(!back.length)back.push({...home})
  }
  function explore(){
    d.phase='follow'
    returnUntil=g.time+93
    hold=g.time+1.36
    up(100)
    begin()
  }
  function ring(x,z){
    const dist=hypot(x-d.x,z-d.z)
    if(dist>19||w.indoor(x,z)||abs(g.player.y-d.y)>4.5)return
    up(10)
    if(d.phase==='alert'||d.phase==='follow'||d.phase==='home'){
      if(d.phase==='follow'||g.profile?.stamps?.fetch){
        explore()
      }else if(dist<11.4&&!(w.insidePlayer?w.insidePlayer(g.player):w.indoor(g.player.x,g.player.z))&&direct(d,g.player)){
        d.phase='visit';begin()
      }
    }
    bark()
  }
  function direct(a,b){
    const dist=gap(a,b)
    if(w.boom&&w.boom(a.x,max(0,a.y)+.49,a.z,b.x,max(0,b.y)+.49,b.z,.274)<dist-.04)return false
    const n=Math.ceil(dist*.98)
    for(let k=1;k<n;k++){
      const x=blend(a.x,b.x,k/n),z=blend(a.z,b.z,k/n)
      if(w.indoor(x,z)||!w.clear(x,z,.27,max(0,w.height(x,z))))return false
    }
    return true
  }
  function target(){
    const p=g.player
    const yaw=g.view?.yaw??p.yaw
    let best=null,rank=-999
    for(let k=0;k<17;k++){
      const tilt=k*.224*(k%2?-1:1)
      const aim=yaw+tilt
      const fx=sin(aim),fz=-cos(aim)
      for(let j=0;j<5;j++){
        const dist=13.1-j*2.3,score=dist-abs(tilt)*4
        if(score<rank)break
        const x=p.x+fx*dist,z=p.z+fz*dist,y=max(w.height(x,z),0)
        const pos={x,y,z,yaw:aim,dist}
        if(abs(y-d.y)>.43*dist||!w.clear(x,z,.52,y)||w.indoor(x,z)||!direct(d,pos)||!direct(p,pos))continue
        if(gap(pos,d)<3.08)continue
        const mid={x:(p.x+x)*.5,z:(p.z+z)*.5,y:max(p.y,y)+2.17}
        if(!direct(p,mid)||!direct(mid,pos))continue
        best=pos;rank=score
        break
      }
    }
    return best
  }
  function toss(){
    const p=g.player
    const exit=target()
    if(!exit){bark('Ruff?');return ''}
    d.action=null
    d.phase='cast'
    d.held=false
    const t=g.time
    const start={x:p.x+cos(p.yaw)*.26,z:p.z+sin(p.yaw)*.26,y:p.y+1.24}
    const duration=gap(exit,d)/6.36+.41
    cast={start,end:exit,duration,at:t,from:{x:p.x,z:p.z,y:p.y}}
    Object.assign(thing,{...start,air:true,spin:0,yaw:exit.yaw})
    p.gesture='wave';p.gestureEnd=t+.54
    g.sound('toss',p.x,p.z,.78)
    begin()
    up(duration+14)
    return 'Fetch'
  }
  function talk(option){
    const p=g.player,t=g.time
    if(option&&d.action&&p.mode!=='swim'&&p.mode!=='canoe')return toss()
    up(12);stroke=t+1.46
    if(d.phase==='alert'||d.phase==='home'||d.phase==='visit'){
      d.phase='visit';begin()
    }
    if(['visit','follow'].includes(d.phase)&&p.mode!=='swim'&&p.mode!=='canoe'){
      d.action={label:'Fetch',kind:'internal',data:'fetch'}
    }
    hold=t+.87
    d.chatUntil=t+7
    bark(['Rrruff!','Woof!','Arf!'][Math.floor(t*2)%3])
    return ''
  }
  function runHome(){
    d.phase='home';d.action=null;cast=null;wake=g.time+1
    trail.length=0;stuck=0;waiting=-1
  }
  function deliver(){
    explore()
    bark('Woof!')
    if(!g.profile?.stamps?.fetch)g.award?.('wild',45,0,'Tuesday’s Trust','fetch')
    profile.fetch=min(9999,(profile.fetch||0)+1)
    g.save?.()
  }
  function reunion(){
    picked=true
    bark('Arf! Arf!')
    g.sound('catch',d.x,d.z,.72)
    g.award?.('social',55,0,'A Matching Pair','mitten')
    d.held=false;wake=g.time+4
    d.phase='drop';hold=wake
  }
  function pursuit(){
    const p=g.player
    if(d.picnic&&d.phase==='follow')return d.picnic
    const last=trail[trail.length-1]
    if(p.gliding||p.airborneRoof||last&&gap(p,last)>4.4){runHome();return null}
    if((w.insidePlayer?w.insidePlayer(p):w.indoor(p.x,p.z))){
      if(waiting<0)waiting=g.time
      return last
    }
    waiting=-1
    note(p)
    if(gap(d,p)<10&&direct(d,p)){
      if(trail.length>1)trail.splice(0,trail.length-1)
      return p
    }
    while(trail.length>1&&gap(d,trail[0])<.83)trail.shift()
    return trail[0]||p
  }
  function move(to,cap,margin,dt){
    const dist=to?gap(d,to):0
    const turn=to?wrap(toward(d,to)-d.yaw):0
    if(to&&dist>.04){
      const step=dt*(abs(turn)>1.2?9.65:6.92)
      d.yaw+=clamp(turn,-step,step)
    }
    const target=dist-margin
    const speed=max(0,min(cap,Math.sqrt(max(0,21*target))))*clamp(1.54-abs(turn),0,1)
    d.speed+=clamp(speed-d.speed,-dt*17,dt*13.2)
    if(d.speed<.02||target<-.22){d.speed=0;return}
    const x=d.x,z=d.z
    const ds=min(dt*d.speed,max(.01,target))
    w.move(d,sin(d.yaw)*ds,-cos(d.yaw)*ds,.247)
    if(w.indoor(d.x,d.z)){d.x=x;d.z=z}
    const motion=hypot(d.x-x,d.z-z)
    if(d.phase!=='home'&&(!back.length||gap(back[back.length-1],d)>1.02)){
      if(back.length<1900)back.push({x:d.x,z:d.z,y:d.y})
      else runHome()
    }
    if(motion<ds*.28&&target>.53){
      stuck+=dt
      if(stuck>1.21){
        stuck=0
        if(d.phase==='home'&&back.length)back.pop()
        else runHome()
      }
    }else stuck=0
    d.stride+=motion*blend(5.8,2.3,clamp(d.speed/7,0,1))
  }
  function flight(t,dt){
    const {start,end,duration,at}=cast
    const f=clamp((t-at)/duration,0,1)
    const h=sin(PI*f)
    thing.x=blend(start.x,end.x,f);thing.z=blend(start.z,end.z,f)
    thing.y=blend(start.y,end.y+.072,f)+h*min(3.7,duration*1.36)
    thing.spin=f*4*PI
    move(end,7.31,.34,dt)
    if(d.phase!=='cast')return
    if(gap(d,end)<1.84&&f>.65&&leap<at)leap=t
    if(f>.81&&gap(d,thing)<.96&&thing.y<d.y+1.31){
      d.phase='return';d.held=true
      thing.air=false;thing.spin=0
      g.sound('catch',d.x,d.z,.72)
      happy=t+3.7
      if(w.height(end.x,end.z)<-.29)g.sound('splash',d.x,d.z,.43)
    }else if(f===1&&t-at>duration+1.5)runHome()
  }
  function update(dt,eye,shadow,inView){
    const p=g.player,t=g.time
    const dist=gap(p,d)
    const scope=gap(eye,d)
    d.visible=scope<62||dist<12
    if(d.phase==='sleep'&&(!d.visible||dist>12&&inView&&!inView(d,eye))){
      if(toy)toy.root.visible=toy.mitt.visible=false
      return
    }
    if(d.visible&&!toy)toy=buildTuesday(g)
    if(d.action&&(dist>4.7||t>d.chatUntil))d.action=null
    if(dist<5.7&&abs(d.y-p.y)<2.6&&!(w.insidePlayer?w.insidePlayer(p):w.indoor(p.x,p.z))){
      if(d.phase==='sleep'&&!welcomed){
        welcomed=true
        if(t>5)bark()
      }
      up(4.9)
    }else if(dist>22)welcomed=false
    if(d.phase==='cast'){
      if(!(w.insidePlayer?w.insidePlayer(p):w.indoor(p.x,p.z)))note(p)
      flight(t,dt)
    }else if(d.phase==='home'){
      while(back.length&&gap(back[back.length-1],d)<.73)back.pop()
      const next=gap(d,home)<7&&direct(d,home)?home:back[back.length-1]||home
      move(next,5.66,.18,dt)
      if(gap(d,home)<.62){
        d.phase='sleep';d.held=false;d.speed=0;back.length=0;picked=false
      }
    }else if(['visit','follow','return'].includes(d.phase)){
      const next=pursuit(),following=d.phase==='follow',returning=d.phase==='return'
      const margin=next===p?(returning?1.09:following?2.1:1.34):.16
      const limit=returning?6.54:following?max(4.17,min(10.45,p.speed+1.24)):3.68
      move(hold>t?null:next,limit,margin,dt)
      if(returning&&next===p&&dist<1.8)deliver()
      if(following&&d.held&&!picked&&gap(d,sock)<6.8&&dist<8&&!g.profile?.stamps?.mitten)reunion()
      if((following&&returnUntil<t)||(d.phase==='visit'&&(wake<t||dist>15))||dist>63)runHome()
    }else{
      move(null,0,0,dt)
      if(d.phase==='drop'&&t>hold)runHome()
      else if(d.phase==='alert'&&t>wake)d.phase='sleep'
    }
    const y=w.height(d.x,d.z)
    const water=y<-.24
    const ease=1-Math.exp(-dt*7.2)
    d.y=blend(d.y,max(-.06,y),min(1,dt*16))
    d.swim=blend(d.swim,water?1:0,ease)
    if(water&&!wet){
      wet=true
      if(d.visible)g.sound('splash',d.x,d.z,.48)
    }
    if(wet&&y>.24){
      wet=false;shake=t+1.09
      if(d.visible)g.sound('shake',d.x,d.z,.69)
    }
    if(!d.visible&&toy){toy.root.visible=toy.mitt.visible=false}
    if(!d.visible)return
    const down=d.phase==='sleep',still=d.speed<.46
    const head=dist<8&&still&&!down
    const yaw=down?home.yaw:toward(d,p)
    const glance=wrap(yaw-d.yaw)
    if(still&&(head||down))d.yaw+=clamp(glance,-dt*3,dt*3)
    d.sleep=blend(d.sleep,down?1:0,ease*.56)
    d.sitting=blend(d.sitting,!down&&still&&d.phase!=='cast'&&!water?1:0,ease*.7)
    d.shake=clamp((shake-t)*2,0,1)
    d.dip=blend(d.dip,stroke>t&&!water?.84:0,ease)
    d.wag+=dt*(5.75+d.happy*5.13)
    d.happy=blend(d.happy,happy>t?1:down?0:.26,ease)
    d.look=blend(d.look,head?clamp(glance,-.72,.72):.08*sin(t*2),ease)
    d.gaze=blend(d.gaze,head?clamp(atan2(p.y+1.3-d.y-.63,dist),-.3,.6):-.08,ease)
    d.tilt=blend(d.tilt,head?sin(t*1.72):0,ease)
    d.yawn=max(0,cos(t*.47))**36*(still&&!d.held&&!down?1:0)
    d.lift=max(0,sin(PI*clamp((t-leap)/.61,0,1)))*.35
    if(d.phase!=='cast'){
      const x=d.x+sin(d.yaw+.24)*.59,z=d.z-cos(d.yaw+.24)*.59
      thing.x=x;thing.z=z;thing.y=max(.02,w.height(x,z))+.062
      thing.air=false;thing.spin=0
    }
    thing.visible=d.visible&&(d.held||d.phase==='cast'||!picked&&dist<22&&['sleep','alert','visit'].includes(d.phase)&&d.speed<.5)
    toy.pose(d,t,shadow)
    toy.toy(d,thing,shadow)
  }
  function outing(seconds){
    if(gap(d,g.player)>21||['cast','return','drop'].includes(d.phase))return false
    if(d.phase!=='follow'){
      explore();bark()
    }
    returnUntil=max(returnUntil,g.time+seconds)
    return true
  }
  return {dog:d,home,sock,thing,talk,ring,update,outing}
}
