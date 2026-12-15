import * as T from '../vendor/three.module.js'
import {inFront} from '../life/viewfinder.js'
import {head as crown} from '../actors/outfits.js'
import {clearLens} from './lens.js'
// Ezra's folding camera. Set up a portrait wherever two people can stand,
// invite nearby students and bring the picture to the actual Loon board.
import {cs as C,group,model,drop,clip,mix,smooth,tau} from '../fieldwork/art.js'
import {gap,face,relative,wrap,PI,sin,cos,min,max,abs,exp,hypot} from './motion.js'
function oldCamera(parent){
  const stand=group(parent)
  stand.name='1936 field camera • The Daily Loon'
  const head=model(stand,m=>{
    m.block(0,.017,0,.345,.296,.126,C.bark,.023)
    m.block(0,.017,.063,.308,.264,.026,C.birch,.009)
    m.block(0,.017,.079,.253,.227,.009,C.ink,.006)
    for(let j=0;j<11;j++){
      m.block(0,.023,-.073-j*.012,.231+j%2*.013,.237+j%2*.013,.013,j%2?0x561321:0x842534,.005,8)
    }
    m.block(0,.023,-.208,.253,.251,.033,C.cedar)
    m.rod([0,.023,-.213],[0,.023,-.308],.087,C.brass,16,.08,true)
    m.rod([0,.023,-.298],[0,.023,-.335],.078,C.dark,16,.073,true)
    m.rod([0,.023,-.334],[0,.023,-.34],.064,0x31475d,16,.061,true)
    m.oval(.018,.043,-.34,.021,.006,.002,C.paper,7)
    m.rod([0,-.227,0],[0,-.122,0],.074,C.gold,8)
    for(const x of [-.166,.166]){
      m.rod([x,-.106,.065],[x,.163,.065],.011,C.gold,6)
      m.rod([x,.144,0],[x,.144,-.072],.029,C.gold,6)
    }
    m.block(0,.193,0,.119,.033,.1,C.bark)
    m.rod([0,.181,.048],[0,.181,.081],.026,C.red,9,.025,true)
    m.pipe([[.162,-.104,0],[.237,-.26,.11],[.27,-.47,.13],[.191,-.62,.21]],.009,C.ink,5)
    m.oval(.18,-.646,.217,.039,.063,.032,C.red,8)
  })
  const legs=model(stand,m=>{
    for(let i=0;i<3;i++){
      const a=i*tau/3,x=.447*cos(a),z=.447*sin(a)
      m.rod([x,-1.501,z],[x*.116,-.182,z*.116],.014,C.cedar,6,.022)
      m.rod([x*.633,-.917,z*.633],[x*.116,-.182,z*.116],.023,C.birch,7,.033)
      m.rod([x*.669,-.962,z*.669],[x*.62,-.893,z*.62],.029,C.gold,6)
      m.rod([x*.493,-.713,z*.493],[0,-.419,0],.009,0x72594a,5)
      m.rod([x,-1.574,z],[x,-1.481,z],.031,C.ink,6,.029,true)
    }
  })
  return {stand,head,legs}
}
const poses=['peace','wave','think','cheese','laugh','dance','cheer']
const gestures=['wave','cheese','cheer','think','laugh','peace']
function patch(ctx){
  const {p,w,g,motion}=ctx
  const room=w.indoor(p.x,p.z)
  const northern=p.z<-150&&!!g.north?.sky?.aurora
  const origin=northern?0:g.view.yaw
  let best,score=-Infinity
  const mobile=g.camera.aspect<1
  for(const f of [0,.34,-.34,.91,-.91,1.54,-1.54,2.17,-2.17,3.12]){
    const yaw=origin+f
    for(const k of [1,-1]){
      const point=relative(p,yaw,.071,1.19*k)
      const seat=motion.terrain(point.x,point.z,.385)
      if(!seat||w.indoor(seat.x,seat.z)!==room||abs(seat.y-p.y)>.34||!motion.line(p,seat))continue
      const centre=relative(p,yaw,.044,.604*k);centre.y=(p.y+seat.y)*.5
      for(const d of [mobile?5.57:4.28,mobile?4.74:3.46,mobile?3.67:2.83,mobile?3.19:2.36]){
        const lens=relative(centre,yaw,-d,0),height=w.height(lens.x,lens.z)
        if(height<-.14||!w.clear(lens.x,lens.z,.159,height)||abs(height-centre.y)>.83)continue
        const y=centre.y+(northern?.868:1.456)
        if(w.boom(lens.x,y,lens.z,p.x,p.y+1.276,p.z,.217)<d-.15)continue
        if(w.boom(lens.x,y,lens.z,seat.x,seat.y+1.276,seat.z,.217)<d-.15)continue
        const eye={...lens,y}
        if(!clearLens(w,eye,p)||!clearLens(w,eye,seat))continue
        const fit=(motion.clearOfPeople(seat,ctx.get('ezra').n)?1:0)-abs(f)*1.99+.397*d
        if(fit>score){best={k,d,northern,seat,yaw,centre,lens:eye,room};score=fit}
        break
      }
    }
  }
  return best
}
export function darkroom(ctx){
  const {p,w,g,life,motion,crowd,get,action,guide,say,pose,remember,has,button,controls,begin}=ctx
  const q=get('ezra')
  if(!q)return {}
  let live=null,lastCover,film=0
  const screen=new T.Vector3()
  function visible(n){
    if(!n?.visible)return false
    const h=n.mode==='goose'?.46:n.mode==='dog'?.52:1.293
    const c=g.camera.position
    screen.set(n.x,n.y+h,n.z).project(g.camera)
    return gap(c,n)<10&&abs(screen.x)<.92&&abs(screen.y)<.87&&screen.z>-.99&&screen.z<1&&
      w.boom(c.x,c.y,c.z,n.x,n.y+h,n.z,.024)>hypot(c.x-n.x,c.y-n.y-h,c.z-n.z)-.2
  }
  function caption(parties,sky){
    const senate=life.geese.some(visible)
    const visitor=life.pal.dog&&visible(life.pal.dog)
    const hall=parties>=2
    if(sky)return ['sky','Green curtains',61]
    if(g.life.graduation?.wearing)return ['cap','Head of the class',47]
    if(senate)return ['dean','Someone brought a goose',38]
    if(visitor)return ['dog','Tuesday’s class photo',36]
    if(hall)return ['class','Class dismissed',41]
    if(parties===1)return ['trio','One more for the fridge',32]
    if(g.weather?.rain>.17)return ['rain','Two under a cloud',32]
    if(g.hour<6||g.hour>20)return ['owl','The night shift',33]
    return ['pair','A class of two',26]
  }
  function photo(){
    if(p.mode!=='foot'||!p.grounded||g.lockCamera)return
    const mark=patch(ctx)
    if(!mark)return 'Bit tight for the tripod. Let’s step into the open.'
    const {seat,centre,k,d,northern}=mark
    const n=q.n,c=g.camera
    const old={yaw:g.view.yaw,pitch:g.view.pitch,close:g.view.close,fov:c.fov,
      pos:c.position.clone(),facing:c.quaternion.clone(),hero:p.yaw,look:p.lookYaw}
    const token={}
    const brief={title:'The Daily Loon',stat:'',sub:'Move to frame   •   Jump to pose'}
    const lens={...mark.lens}
    let kit,age=0,shutter=-4,hold=false,poseIndex=0,angle=0,tilt=0,turned=false,applause=0
    let ready=false,looking=false,captioned=false,done=false,flip=1
    const mobile=c.aspect<1
    const row=[seat,{x:p.x,z:p.z}]
    let last='',crowdCount=0
    function invite(){
      if(mark.room)return
      const slots=[]
      // A narrow crop needs a second row. Place friends in the gaps
      // between shoulders and leave a little room for their elbows.
      const places=mobile?[[1.417,.902],[-1.417,.897],[.01,.965]]:
        [[1.67,.41],[-1.67,.413],[.01,.917],[-2.61,.884],[2.61,.94]]
      for(const [offset,front] of places){
        const candidate=relative(centre,mark.yaw,front,offset)
        const place=motion.terrain(candidate.x,candidate.z,.369)
        if(!place||!motion.line(centre,place,.206)||abs(centre.y-place.y)>.392)continue
        slots.push(place)
      }
      for(const guest of crowd.nearest(centre,16.4,7)){
        const where=slots[0]
        if(!where)break
        const shot=crowd.ask(token,guest,where,lens,()=>gestures[(guest.index+poseIndex)%gestures.length])
        if(shot){shot.pitch=.063;row.push(slots.shift())}
      }
    }
    function init(){
      g.lockCamera=true;g.view.close=false
      p.vx=p.vz=p.speed=p.lean=p.run=0
      n.mode='foot';n.gesture='photo';p.gestureEnd=0
      kit=oldCamera(g.scene)
      invite();g.sound('unlock')
      say(q,northern?'Green lights. Keep your heads low.':crowd.people(token).length?'Everyone in! There’s room for one more.':'Stay there a second. I’ll get us both in.',3.14,false)
    }
    function trigger(){
      if(shutter+.91>age||hold)return
      hold=true;shutter=age
      g.sound('focus')
      if(!ready&&age<1.4)shutter=1.34
    }
    function tick(dt){
      age+=dt
      const input=g.input
      if(input.jump){
        poseIndex=(poseIndex+1)%poses.length
        g.sound('page',p.x,p.z,.48)
      }
      if(input.bell&&age>1.7)life.ring(p.x,p.z)
      if(!hold){
        angle=clip(angle+(input.lookX||0)+dt*(input.x||0)*.692,-.81,.81)
        tilt=clip(tilt+dt*(input.z||0)*.717-(input.lookY||0),-.72,1.05)
      }
      const yaw=mark.yaw+angle
      const arm=relative(centre,yaw,-d,0)
      const targetH=northern?1.811:1.231
      const H=centre.y+(northern?.868:1.442)+tilt
      const reach=w.boom(centre.x,centre.y+1.226,centre.z,arm.x,H,arm.z,.183)
      const limit=clip((reach-.139)/max(.01,hypot(d,H-centre.y-1.226)))
      if(limit>.82||!looking){
        lens.x=mix(centre.x,arm.x,max(.783,limit))
        lens.z=mix(centre.z,arm.z,max(.783,limit))
        lens.y=H;looking=true
      }
      const y=face(p,lens)
      p.yaw=old.hero+wrap(y-old.hero)*smooth(age/1.04)
      p.lookYaw=0
      p.gesture=age<1.16?'':poses[poseIndex]
      const status=crowd.people(token)
      const present=status.filter(o=>o.here).length+2
      brief.stat=last||((present>2?present+' people':'Portrait'))
      if(g.time<applause&&last)brief.sub='Print it at the notice board'
      else brief.sub=last?'Take another or fold up':'Move to frame   •   Jump to pose'
    }
    function camera(dt){
      const intro=smooth(age/1.43),pulse=sin(PI*intro),a=mark.yaw
      const push=c.aspect<1?.463:1.38
      const radius=max(.1,gap(centre,lens))
      c.position.set(lens.x,lens.y,lens.z)
      c.lookAt(centre.x,centre.y+(northern?1.014+radius*.17:1.061),centre.z)
      // Fit the actual row, including friends invited before rotating
      // the screen. Reframe optically instead of shuffling people around.
      const body=c.aspect<.85?clip(42*5.42/radius,43,72):clip(37*4.2/radius,34,69)
      const ux=(centre.x-lens.x)/radius,uz=(centre.z-lens.z)/radius
      let span=0
      for(const who of row){
        const dx=who.x-lens.x,dz=who.z-lens.z
        const across=abs(dx*uz-dz*ux)
        const down=dx*ux+dz*uz
        span=max(span,(across+.361)/max(1.1,down-.135))
      }
      const need=2*Math.atan(span/max(.28,c.aspect))*180/PI
      const zoom=max(body,min(112,need))
      c.fov=mix(old.fov,northern?zoom+9:zoom,intro)
      c.updateProjectionMatrix()
      if(intro<1){
        c.position.lerp(old.pos,1-intro)
        c.position.x+=pulse*push*cos(a)
        c.position.z+=pulse*push*sin(a)
        c.position.y+=.49*pulse
        c.quaternion.slerp(old.facing,1-intro)
      }
      kit.stand.visible=gap(c.position,lens)>.59&&intro<.89
      kit.stand.position.set(lens.x,lens.y,lens.z)
      kit.stand.rotation.y=-a
      kit.legs.scale.y=clip((lens.y-w.height(lens.x,lens.z))/1.53,.48,1.54)
      kit.head.rotation.x=-.06+.034*sin(age*4)
    }
    function actor(row,dt){
      if(row!==q)return false
      if(!ready){
        n.gesture=''
        if(motion.march(n,seat,dt,{pace:3.52,reach:.133,look:lens})||age>1.92){
          if(gap(n,seat)<.59)Object.assign(n,seat)
          ready=true
        }
      }else{
        motion.pause(n,dt,lens)
        n.gesture=gestures[(poseIndex+1)%gestures.length]
        n.lookPitch=northern?.16:.072
      }
      return true
    }
    function post(){
      if(!hold||age-shutter<.37||!ready||age<1.52)return
      hold=false
      c.updateMatrixWorld()
      const guestsHere=crowd.people(token).filter(o=>o.here)
      const present=guestsHere.filter(o=>{
        const person=o.n
        if(!visible(person))return false
        const h=person.actor?.resident===person&&person.actor.bones?.[crown]
        if(h)h.getWorldPosition(screen)
        else screen.set(person.x,person.y+1.54,person.z)
        const blocked=other=>inFront(c.position,screen,other)
        if(blocked(p)||blocked(n)||guestsHere.some(other=>other!==o&&blocked(other.n)))return false
        screen.project(c)
        return abs(screen.x)<.936&&abs(screen.y)<.927&&screen.z>0&&screen.z<1
      })
      const guests=present.length
      if(!visible(n)){
        say(q,'Try turning the camera back my way. I can see my boots but not my head.',3.31,false)
        return
      }
      const sky=g.north?.sky?.aurora&&p.z<-115&&cos(face(lens,centre))>.74
      const [key,name,pts]=caption(guests,sky)
      // One exposure, a copy each for the people already in your book.
      const familiar=present.filter(o=>life.known?.(o.n)).map(o=>o.n.id)
      const previous=last,printed=captioned
      function onFull(){last=previous;captioned=printed;applause=0;film--}
      const kept=g.photos?.capture({id:'ezra-'+key,name,pts,party:[n.id,...familiar],onFull})
      if(kept===false)return
      last=name;applause=g.time+4.4
      film++;captioned=true
      remember('ezra','portrait')
      if(guests>=2)remember('ezra','group')
      if(key==='cap'){
        if(life.geese.some(visible))remember('ezra','dean')
        remember('ezra','cap')
      }
      if(key==='dean')remember('ezra','dean')
      if(sky)remember('ezra','sky')
    }
    function keys(){
      controls(button(hold?'Steady…':'Shutter','camera',trigger),button('Fold up','stop',()=>g.finish()))
    }
    function stop(){
      crowd.clear(token);drop(kit?.stand)
      p.gesture='';p.gestureEnd=0;p.lookYaw=old.look
      p.yaw=p.goalYaw=old.hero
      g.lockCamera=false
      Object.assign(g.view,{yaw:old.yaw,pitch:old.pitch,close:old.close})
      c.fov=old.fov;c.updateProjectionMatrix()
      n.gesture='';n.lookPitch=0
      live=null
      if(captioned){
        say(q,'Excellent! Take it to the notice board at Jubilee Hall.',4.27)
        pose(q,'photo',1.5)
      }
    }
    live=begin({id:'press-portrait',title:'Portrait',freeze:true,exclusive:true,noJump:false,
      brief,init,stop,tick,actor,camera,post,controls:keys,get guests(){return crowd.people(token)},get name(){return last}})
  }
  function actions(row){
    if(row!==q)return
    const list=[]
    if(p.mode==='foot')list.push(action('Group photo','Let’s get a picture of everybody here. I’ve got the tripod.',photo,'camera'))
    if(has('ezra','portrait'))list.push(guide(q,'bellboard','Print the shot','There’s room in The Daily Loon. Want the address?'))
    list.push(guide(q,'keeper','Northern lights','About eleven at night there’s green light over North Head. Picture that.'))
    return list
  }
  function update(){
    const printed=g.profile.photos?.front
    if(printed?.id?.startsWith('ezra-')&&printed!==lastCover){
      lastCover=printed
      if(remember('ezra','byline'))say(q,'We made the front page! Keep that copy for your folks.')
    }
  }
  return {actions,photo,update,get active(){return live},get photos(){return film}}
}
