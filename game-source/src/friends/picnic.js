// Maddie's tablecloth. Pick a real clearing in the shade or above the water.
// The mugs, fold-up seats and little honey jar all belong to that hillside.
import * as T from '../vendor/three.module.js'
import {cs as C,group,model,canvas,put,plastic,drop,clip,mix,smooth,tau} from '../fieldwork/art.js'
import {relative,gap,face,wrap,hypot,PI,sin,cos,max,min,abs,exp} from './motion.js'

function choose(ctx,q){
  const {g,p,w,motion}=ctx
  if(p.mode!=='foot'||!p.grounded||w.indoor(p.x,p.z))return
  const front=g.view.yaw
  let best,points=-Infinity
  for(let i=0;i<61;i++){
    const yaw=front+i*2.39
    const r=.42+i*.085
    const center=relative(p,yaw,r,0)
    const y=w.height(center.x,center.z)
    if(y<.12||abs(y-p.y)>.43||w.indoor(center.x,center.z))continue
    center.y=y
    const road=w.path(center.x,center.z)
    if(!motion.line(p,center,.17)||!w.clear(center.x,center.z,1.43,y))continue
    for(const offset of [0,1.55,-1.55,PI]){
      const a=front+offset
      const cam=relative(center,a,-3.91,0)
      if(w.boom(center.x,y+.81,center.z,cam.x,y+2.14,cam.z,.27)<3.9)continue
      const view=relative(center,a,8,0)
      const horizon=w.boom(center.x,y+.89,center.z,view.x,y+1.32,view.z,.28)
      let grade=0,room=true
      for(const u of [-1,0,1])for(const v of [-1,1]){
        const pt=relative(center,a,.76*v,1.18*u)
        const h=w.height(pt.x,pt.z)
        if(h<.1||!w.clear(pt.x,pt.z,.41,h)||!motion.clearOfPeople({...pt,y:h},q.n,.78))room=false
        grade=max(grade,abs(h-y))
      }
      if(!room||grade>.186)continue
      for(const front of [-1.42,-2.31,-3.22]){
        const pt=relative(center,a,front,0)
        if(!w.clear(pt.x,pt.z,.86,w.height(pt.x,pt.z)))room=false
      }
      for(const u of [-1.11,0,1.11]){
        const seat=relative(center,a,-.26,u)
        const dy=1.88
        if(w.boom(seat.x,y+.23,seat.z,cam.x,y+.23+dy,cam.z,.17)<hypot(gap(seat,cam),dy)-.19)room=false
      }
      const value=clip(road*.63,-1,1)*6-abs(offset)*3+clip(horizon*.13)*2-r*1.3-grade*24
      if(!room||grade>.186||value<=points)continue
      points=value;best={...center,yaw:a}
    }
  }
  return best
}
function atSite(w,spot,u,v){
  const {x,z}=relative(spot,spot.yaw,-v,u)
  return {x,y:w.height(x,z),z}
}
function gingham(){
  return canvas(256,256,c=>{
    c.fillStyle='#b52232';c.fillRect(0,0,256,256)
    c.globalAlpha=.76
    for(let angle=0;angle<2;angle++){
      c.fillStyle='#173333';c.fillRect(0,0,96,256)
      c.fillStyle='#1d4743';c.fillRect(16,0,41,256)
      c.fillStyle='#7f2227';c.fillRect(80,0,4,256);c.fillRect(107,0,4,256)
      c.fillStyle='#ffc347';c.fillRect(52,0,4,256);c.fillRect(162,0,3,256)
      c.fillStyle='#f5efcb';c.fillRect(153,0,6,256);c.fillRect(172,0,3,256)
      c.translate(256,0);c.rotate(PI/2)
    }
    c.globalAlpha=.22;c.fillStyle='#270b11'
    for(let i=0;i<127;i++)c.fillRect(i*2,0,1,256)
  })
}
function linen(root,w,spot){
  const map=gingham()
  if(map){
    map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(7,5)
  }
  const plane=new T.PlaneGeometry(2.64,1.93,35,28).rotateX(-PI*.5)
  const pos=plane.attributes.position
  for(let i=0;i<pos.count;i++){
    const u=pos.getX(i),v=pos.getZ(i),a=atSite(w,spot,u,v)
    const ripple=.006*sin(u*13+v*2)+.004*sin(v*26)
    pos.setY(i,a.y-spot.y+.043+ripple)
  }
  plane.computeVertexNormals()
  const mat=plastic(map?0xffffff:C.red,{map,side:T.DoubleSide,roughness:1})
  const fabric=put(root,plane,mat)
  fabric.receiveShadow=true
}
function basket(m){
  for(let j=0;j<7;j++){
    const bend=1+sin(j*.5)*.12
    m.block(0,.011+j*.039,0,.443*bend,.043,.276*bend,j%2?C.birch:0xc38032,.014,12)
  }
  for(const k of [-.13,.13]){
    for(let i=-3;i<=3;i++)m.rod([.06*i,.02,k],[.061*i,.285,k*1.06],.012,0xa35a26,5)
    const strap=[]
    for(let i=0;i<14;i++)strap.push([.19*cos(i*PI/13),.277+.204*sin(i*PI/13),k*.34])
    m.pipe(strap,.016,C.bark,5)
  }
  m.block(0,.28,0,.51,.046,.333,C.birch)
  m.block(0,.276,.175,.068,.086,.022,C.bark)
  m.oval(0,.26,.194,.017,.016,.009,C.gold,7)
}
function jar(m){
  m.rod([0,.012,0],[0,.157,0],.084,0xd67412,12,.087,true)
  m.rod([0,.154,0],[0,.189,0],.087,C.gold,12,.064)
  m.rod([0,.041,0],[0,.133,0],.087,C.paper,13,.089)
  m.rod([0,.187,0],[0,.23,0],.071,C.green,12,.071,true)
  m.oval(0,.083,.088,.021,.014,.008,C.dark,7)
  for(const u of [-.014,.014])m.oval(u,.102,.087,.011,.013,.009,C.brass,6)
}
function mug(m,c){
  m.rod([0,.01,0],[0,.162,0],.082,c,12,.096,true)
  m.rod([0,.157,0],[0,.173,0],.098,C.paper,12,.096,true)
  m.rod([0,.172,0],[0,.176,0],.088,C.bark,12,.083,true)
  m.ring(0,.088,.101,.046,.017,c,12,5)
  m.oval(0,.096,.088,.024,.034,.007,C.paper,7)
}
function spread(ctx,s){
  const {g,w}=ctx
  const table=group(g.scene,s.x,s.y,s.z)
  table.name='Picnic for two'
  table.rotation.y=-s.yaw
  linen(table,w,s)
  const surface=(u,v)=>atSite(w,s,u,v).y-s.y+.066
  const low=surface(0,.17)
  const scene=model(table,m=>{
    m.at(.312,surface(.312,-.565),-.565,[0,.34,0],()=>basket(m))
    // The two fold-up fishing seats make the same drawing read on a rocky beach.
    for(const sign of [-1,1]){
      const u=sign*1.04,v=-.275
      m.at(u,surface(u,v)-.045,v,[0,sign*.636,0],()=>{
        for(const k of [-.22,.22]){
          m.rod([k,.012,-.24],[k,.392,.221],.027,0xc7ced1,6)
          m.rod([k,.012,.24],[k,.392,-.221],.027,0xa6b4bc,6)
          m.rod([k-.013,.218,0],[k+.013,.218,0],.041,C.gold,8)
        }
        m.block(0,.378,0,.51,.076,.516,sign===1?C.red:C.green,.038,10)
        for(const k of [-.204,.204])m.block(k,.39,0,.027,.066,.519,C.paper,.012,6)
      })
      m.at(.57*sign,surface(.57*sign,.31),.31,[0,sign*1.07,0],()=>mug(m,sign===1?C.red:C.green))
      const x=.35*sign
      m.block(x,surface(x,.69),.69,.337,.033,.257,C.paper,.011,6)
      m.rod([x-.123,surface(x,.69)+.024,.65],[x+.093,surface(x,.69)+.024,.65],.019,C.dark,5)
      m.oval(x+.126,surface(x,.69)+.024,.65,.067,.016,.034,0xd7cfc2,7)
    }
    m.rod([-.24,surface(-.24,-.536),-.536],[-.24,surface(-.24,-.536)+.369,-.536],.098,C.red,12,.096,true)
    for(let i=0;i<4;i++)m.rod([-.24,surface(-.24,-.536)+.122+i*.04,-.536],[-.24,surface(-.24,-.536)+.139+i*.04,-.536],.101,C.gold,12)
    m.rod([-.24,surface(-.24,-.536)+.354,-.536],[-.24,surface(-.24,-.536)+.446,-.536],.084,0x939ea4,12,.085,true)
    m.block(0,low,.17,.765,.044,.533,C.birch,.03,12)
    m.block(0,low+.024,.17,.724,.011,.491,0xe8aa67,.004,12)
    for(const k of [-1,1])for(let i=0;i<29;i++){
      const u=i*.091-1.274,v=k*.96
      const h=surface(u,v)-.029
      m.rod([u,h,v],[u+.032*sin(i),h-.013,v+k*.072],.012,i%2?C.green:C.paper,4)
    }
  })
  scene.receiveShadow=true
  const syrup=model(table,jar)
  const jarAt=surface(-.491,-.313)
  const pour=model(table,m=>m.rod([0,0,0],[0,-1,0],.013,0xfa970f,6,.009))
  const shortbread=model(table,m=>{
    for(let j=0;j<7;j++){
      const u=.191*cos(j*tau/7),v=.113*sin(j*tau/7)
      m.rod([u,.007,v],[u,.052,v],.083,0xe1a546,10,.081,true)
      m.rod([u,.052,v],[u,.063,v],.069,j%2?C.paper:0xdd4130,10,.061,true)
      for(let k=0;k<4;k++)m.oval(u+.03*sin(k*1.48),.065,v+.03*cos(k*1.48),.011,.006,.013,j%2?C.red:C.gold,5)
    }
  })
  shortbread.position.set(0,low+.031,.17)
  const apples=Array.from({length:6},(_,i)=>{
    const part=model(table,m=>{
      m.oval(0,.081,0,.098,.078,.043,i%2?0xb8272a:0xf1a323,9)
      m.oval(.012,.093,0,.09,.074,.046,0xffedb5,9)
      m.oval(.054,.084,.047,.009,.021,.004,C.bark,6)
    })
    const glazing=model(part,m=>{
      const path=[]
      for(let j=0;j<14;j++){
        const a=PI*j/13
        path.push([cos(a)*.093,.096+.071*sin(a),.022*sin(j*1.74)])
      }
      m.pipe(path,.012,C.gold,5)
    })
    return {part,glazing}
  })
  const steam=[]
  for(const k of [-1,1]){
    const vapour=new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:0xffefd0,opacity:.32})
    const puff=put(table,new T.SphereGeometry(.05,7,6),vapour,.571*k,.2,.31)
    steam.push({puff,k})
  }
  function update(t,opening,phase,meal){
    const roll=smooth(opening)
    table.scale.set(roll,max(.08,roll),roll)
    const slices=meal==='apples',on=slices?smooth(phase*3):0
    shortbread.scale.setScalar(1-on)
    shortbread.visible=on<.98
    const sweep=clip((phase-.45)*.54),lift=smooth(phase*2)*smooth((2.86-phase)*2)
    const x=mix(-.263,.267,sweep)
    syrup.position.set(mix(-.491,x-.106,lift),mix(jarAt,low+.57,lift),mix(-.313,.18,lift))
    syrup.rotation.z=-lift*1.939
    pour.visible=lift>.86
    pour.position.set(x+.034,low+.473,.18)
    pour.scale.y=.284*lift
    for(let i=0;i<6;i++){
      const {part,glazing}=apples[i]
      const scale=smooth((on-.076*i)*1.77)
      part.visible=scale>0;part.scale.setScalar(scale)
      part.position.set((i-2.5)*.109,low+.033,.172+.023*cos(i*PI))
      part.rotation.y=PI*.45+.24*sin(i)
      glazing.visible=on>.5&&sweep>=i/5
    }
    for(const {puff,k} of steam){
      const u=(t*.51+(k+1)*.29)%1
      puff.material.opacity=.29*sin(PI*u)
      puff.position.x=k*.586+sin(t*3.53+u*4)*.044
      puff.position.y=surface(.57*k,.31)+.21+.31*u
      puff.scale.set(.44+u*.34,1.21+u*.92,.56)
    }
  }
  return {table,update}
}
export function picnic(ctx){
  const {g,w,p,motion,get,guide,action,remember,has,say,pose,begin,button,controls}=ctx
  const q=get('maddie')
  if(!q)return {}
  let active=null,picking=null,last=-9
  const stock=key=>g.pantry?.quantity?.(key)||0
  function arrived(row){
    if(row!==q)return
    g.life.pal?.outing?.(78)
    pose(q,'offer',2.38)
  }
  function place(){
    const site=choose(ctx,q)
    if(!site)return 'Let’s try a flatter bit of grass. Or somewhere above the water.'
    const n=q.n,c=g.camera,old={fov:c.fov,close:g.view.close,yaw:g.view.yaw,pitch:g.view.pitch}
    const a=atSite(w,site,-1.04,-.275),b=atSite(w,site,1.04,-.275)
    const from={x:p.x,y:p.y,z:p.z,yaw:p.yaw},original=c.position.clone(),turn=c.quaternion.clone()
    const dog=g.life.pal?.dog
    let stage,age=0,meal='shortbread',didEat=false,didCook=false,phase=-20,shot=false,feed=false,talk=0
    let sweep=0,elevation=0,lastPhoto=-9,served=false
    const brief={title:'Maddie’s picnic',stat:'',sub:''}
    function init(){
      stage=spread(ctx,site)
      g.lockCamera=true;g.view.close=false
      g.sound('rustle',a.x,a.z,.92)
      g.life.pal?.outing?.(64)
      if(dog){
        const invite=atSite(w,site,.11,-1.26)
        if(w.clear(invite.x,invite.z,.41,invite.y))dog.picnic=invite
      }
      g.grove?.startle?.(site.x,site.z)
      p.vx=p.vz=p.speed=p.lean=p.run=0
      p.gesture='hands';p.gestureEnd=0
      n.gesture='offer';n.mode='foot'
      say(q,'Don’t mind the grass stains. Those are the best places we’ve been.',4.1,false)
    }
    const recipe=()=>stock('apple')&&stock('honey')
    function bake(){
      if(phase>age-1.18||didCook||!recipe())return
      const food=g.pantry
      if(!food.take('apple'))return
      if(!food.take('honey')){food.add('apple',1,true);return}
      if(!food.add('picnic',1,true)){
        food.add('apple',1,true);food.add('honey',1,true)
        return
      }
      phase=age;meal='apples';didCook=true
      g.sound('pour',site.x,site.z,.89)
      say(q,'Save one honey slice for the hill. It’s in your bag.',4.12,false)
    }
    function eat(){
      if(age<phase+1.27)return
      if(didEat){
        const lines=['Steph can ice a whole cake by the time I’ve found the little nozzle.',
          'Mate your socks before you give them to the Exchange. That’s how Tuesday got a job.',
          'My gran once wrote a postcard and hand-delivered it from the kitchen.',
          'The nicest bit of a picnic is when nobody starts packing up.']
        say(q,lines[talk++%lines.length],4.6,false);n.gesture=talk%2?'laugh':'talk';return
      }
      phase=age;didEat=true
      g.sound('chink')
      say(q,'I made one for each of us. I’ll take the lopsided one.',3.77,false)
    }
    function photo(){
      if(age-lastPhoto<2||!didEat)return
      lastPhoto=age;shot=true
      p.gesture='peace';n.gesture='cheese'
    }
    function tick(dt){
      age+=dt
      const t=age-phase,u=smooth(age/.84)
      if(u<1){
        p.x=mix(from.x,a.x,u);p.z=mix(from.z,a.z,u)
        p.y=mix(from.y,a.y,u)+sin(PI*u)*.058
        p.yaw=from.yaw+wrap(site.yaw+2.14-from.yaw)*u
      }else{
        Object.assign(p,a,{yaw:site.yaw+2.14,mode:'seat'})
        if(!didEat&&age>2.6)p.gesture='think'
      }
      if(didEat&&t<1.66&&meal==='shortbread'){
        p.gesture='eat';p.eat=clip(t*.76)
        n.gesture=t<.36?'offer':'eat';n.eat=clip((t-.24)*.74)
        if(t>.43&&!feed){feed=true;g.sound('eat')}
      }else if(didEat){
        p.gesture='sip';n.gesture=age%15>13?'laugh':'sip'
      }
      if(didEat&&t>1.4&&!served){
        served=true
        remember('maddie','plaid')
        if(dog&&gap(dog,site)<5.4)remember('maddie','tuesday')
        g.award('social',43,0,'A place on the blanket','picnic.shared')
      }
      if(shot){
        p.gesture='peace';n.gesture='cheese'
        if(age-lastPhoto>.51&&age>=1.23&&n.mode==='seat'){
          shot=false
          g.photos?.capture({id:'outdoor-picnic',name:'A place on the blanket',pts:27,party:[n.id]})
        }
      }
      if(brief.stat!==''&&didCook)brief.stat=''
      stage.update(g.time,age*1.48,meal==='apples'?t:-22,meal)
    }
    function actor(row,dt){
      if(row!==q)return false
      if(n.mode!=='seat'){
        const stop=motion.march(n,b,dt,{pace:3.42,reach:.15,look:p})
        if(stop||age>1.763){
          Object.assign(n,b,{yaw:site.yaw-2.14,mode:'seat',speed:0})
          n.gesture='offer'
        }
      }
      return true
    }
    function camera(dt){
      const v=g.input,u=smooth(age/1.19)
      sweep=clip(sweep+(v.x||0)*dt*.96+(v.lookX||0),-1.05,1.05)
      elevation=clip(elevation+(v.z||0)*dt*.64-(v.lookY||0),-.54,1.31)
      const mobile=c.aspect<1
      const yaw=site.yaw+sweep
      const height=site.y+1.69+elevation+(mobile?.76:0)
      const reach=mobile?5.5:3.62
      const cam=relative(site,yaw,-reach,0),head=site.y+.626
      const len=w.boom(site.x,head,site.z,cam.x,height,cam.z,.23)
      const k=min(1,(len-.13)/hypot(reach,height-head))
      c.position.set(mix(site.x,cam.x,k),mix(head,height,k),mix(site.z,cam.z,k))
      c.lookAt(site.x,head,site.z)
      c.fov=mix(old.fov,mobile?68:48,u);c.updateProjectionMatrix()
      if(u<1){c.position.lerp(original,1-u);c.quaternion.slerp(turn,1-u)}
    }
    function keys(){
      const share=!didEat?button('Share a cookie','food',eat):
        recipe()&&!didCook?button('Apple + honey','leaf',bake):
        age-lastPhoto>=2?button('Take a photo','camera',photo):button('Talk','talk',eat)
      controls(share,button('Pack up','bag',()=>g.finish()))
    }
    function stop(){
      if(dog)dog.picnic=null
      drop(stage?.table)
      c.fov=old.fov;c.updateProjectionMatrix()
      Object.assign(g.view,{yaw:old.yaw,pitch:old.pitch,close:old.close});g.lockCamera=false
      Object.assign(p,a,{mode:'foot',goalYaw:p.yaw,grounded:true,gesture:'',eat:0})
      Object.assign(n,{mode:'foot',gesture:'',eat:0})
      active=null
    }
    const spec=begin({id:'maddie-picnic',title:'Picnic',freeze:true,noJump:true,brief,init,tick,actor,camera,controls:keys,stop,
      get snack(){return meal},get plate(){return stage?.table}})
    if(spec)active=spec
  }
  function actions(row){
    if(row!==q)return
    const available=p.mode==='foot'&&!w.indoor(p.x,p.z)
    const result=[]
    if(available)result.push(action('Picnic',stock('apple')&&stock('honey')?
      'Bring those apples and honey. I know what to do with them.':'I brought two cookies. Fancy a picnic?',place,'food'))
    if(!stock('apple'))result.push(guide(q,'apple','Find apples','Pick a couple at Pommes Point? I’ll field any that get away.'))
    if(!stock('honey'))result.push(guide(q,'bee','Find honey','Wildflower or pumpkin honey? Let’s try the pumpkin patch.'))
    result.push(guide(q,'butter','Bake cookies','Steph saves us the best icing tips for the shop.'))
    return result
  }
  function actor(row,dt){
    if(row!==q)return
    const a=g.activity,n=q.n
    if(a?.id==='windfall'&&a.fallen){
      if(!picking||picking.status!==2||gap(picking,n)>14)picking=a.fallen(n)
      if(picking&&g.time-last>1.8){
        n.gesture=''
        if(motion.march(n,picking,dt,{pace:4.12,reach:.53,look:p})){
          last=g.time
          a.pass(picking,n)
          pose(q,'hands',.74)
          if(!has('maddie','orchard'))say(q,'Coming your way!',1.69,false)
          picking=null
        }
        return true
      }
    }else picking=null
    if(a?.id?.startsWith('pollinate-')&&a.next&&gap(a.next,p)>3){
      const spot=relative(a.next,face(a.next,p),1.27,.92)
      if(motion.march(n,spot,dt,{pace:3.72,reach:.65,look:a.next}))n.gesture='point'
      else n.gesture=''
      return true
    }
  }
  function before(){
    if(!p.gliding&&!p.airborneRoof&&ctx.current===q&&ctx.is('maddie')&&gap(p,g.life.pal.dog)<7.31)g.life.pal.outing?.(55)
  }
  return {actions,before,actor,arrived,place,get active(){return active}}
}
