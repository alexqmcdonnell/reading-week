// Three outdoor hides share their real feeders with their indoor scope.
// The little cast visits whether anyone happens to be at the eyepiece.
import * as T from '../vendor/three.module.js'
import {cs as C,group,put,model,drop,paper,clip,mix,tau,PI,sin,cos,exp,smooth,hypot,abs,min,max,atan2,canvas} from './art.js'
import {songbird,plumage} from './songbird.js'
const wrap=a=>atan2(sin(a),cos(a))
const hides={pond:[0,3,5],cottage9:[1,6,7],shelter:[2,4,8]}
function place(g,b){
  const w=g.world,yaw=-b.rot
  const a=sin(yaw),h=cos(yaw)
  const ex=b.x+a*(b.d*.5+1.508),ez=b.z-h*(b.d*.5+1.508)
  const ey=max(b.y,w.height(ex,ez))+1.728
  function pin(i){
    const angle=(i-1)*.379
    let best=Infinity,choice
    for(const dist of [4.53,4.989,5.76,6.71,3.89,7.85])for(const shift of [0,.058,-.05,.119,-.121]){
      const u=yaw+angle+shift
      const x=ex+dist*sin(u),z=ez-dist*cos(u),y=w.height(x,z)
      let cost=abs(shift)*3.41+abs(dist-5.73)*.3
      if(!w.clear(x,z,.489,y))cost+=4
      if(w.indoor(x,z)||w.path(x,z)<.56||y<.27)cost+=18
      const top=max(y+1.297,ey+[.384,-.432,.193][i])
      const gap=hypot(x-ex,z-ez,top+.124-ey)
      if(w.boom(ex,ey,ez,x,top+.124,z,.11)<gap-.06)cost+=45
      if(cost<best){best=cost;choice={x,y,z,top,angle:u,cost}}
    }
    return choice
  }
  return {x:ex,y:ey,z:ez,yaw,id:b.id,twigs:[pin(0),pin(1),pin(2)]}
}
function landscape(root,p){
  model(root,m=>{
    p.twigs.forEach(({x,y,z,top,angle:a},i)=>{
      const h=top-y
      m.at(x,y,z,[0,-a,0],()=>{
        const ux=i===0?.55:-.461
        m.rod([ux,-.21,-.163],[ux*.79,h+.549,-.12],.075,C.cedar,9,.05)
        m.rod([ux*.83,h-.43,-.12],[ux*.05,h-.029,0],.046,C.cedar,8,.025)
        m.rod([-.627,h-.038,0],[.675,h-.038,0],.037,C.bark,9,.037,true)
        if(i===1){
          for(let j=0;j<9;j++)m.oval(-.31+j*.052,h-.026,-.1,.017,.013,.019,C.gold,6)
          m.block(0,h-.119,-.063,.863,.074,.41,C.red)
          m.block(0,h-.061,.132,.862,.071,.034,C.cedar)
          m.block(0,h+.594,-.17,.843,.032,.475,C.green)
          for(const k of [-1,1])m.at(k*.242,h+.66,-.184,[0,0,-k*.262],()=>m.block(0,0,0,.493,.053,.512,C.red))
          m.rod([.391,h-.06,-.24],[.39,h+.658,-.221],.025,C.birch,6)
        }else{
          const tx=ux*.841
          for(let j=0;j<3;j++){
            const ty=h+.401-j*.26
            m.rod([tx,ty,-.108],[tx+.411,ty+.135,-.23],.019,C.bark,6,.011)
            for(let l=0;l<5;l++){
              const v=tx+l*.091+.042
              m.at(v,ty+.026*l+.031,-.124-l*.025,[0,0,l%2===0?.527:-.367],()=>{
                m.oval(0,0,0,.095,.038,.05,j%2?C.orange:0x699344,7)
              })
              if(l%2)m.oval(v,ty-.039+.031*l,-.103-l*.025,.031,.032,.044,C.red,7)
            }
          }
        }
        for(let j=0;j<7;j++){
          const u=ux+.147*cos(j*1.03)
          m.rod([ux,.036,.046],[u,.342+.219*sin(j*.81),.061*sin(j*1.362)],.023,0x628037,5,.006)
        }
      })
    })
  })
}
function speciesAt(g,b,cast){
  const point=place(g,b)
  const site={x:point.x,y:point.y-1.67,z:point.z,id:b.id+'-outside'}
  const root=group(g.scene)
  root.name='Songbirds • '+b.name
  landscape(root,point)
  const birds=cast.map((id,i)=>{
    const p=point.twigs[i],bird=songbird(root,id,i)
    bird.root.position.set(p.x,p.top,p.z)
    return Object.assign(bird,{base:p,alert:-5,takeoff:-10,dart:-10})
  })
  function ring(x,z){
    if(hypot(x-site.x,z-site.z)>21)return
    for(const bird of birds)bird.alert=g.time+.661+.153*bird.n
    g.sound('bird',site.x,site.z,.65)
  }
  function update(t,active){
    const d=hypot(point.x-g.camera.position.x,point.z-g.camera.position.z)
    if(!(root.visible=d<68||active))return
    for(const bird of birds){
      if(!(bird.root.visible=d<40||active))continue
      const i=bird.n,base=bird.base,wave=t*.739+i*2.415
      const distance=hypot(g.player.x-base.x,g.player.z-base.z)
      if(!active&&distance<2.33&&g.player.speed>2.44&&t-bird.takeoff>9.4){
        bird.takeoff=t;g.sound('wings',base.x,base.z,.42)
      }
      if((t+i*5.698)%10.07<.06&&t-bird.dart>3)bird.dart=t
      const turn=clip((t-bird.takeoff)/3.066)
      const air=sin(turn*PI)
      const quick=clip((t-bird.dart)*3.95)
      const hop=sin(quick*PI)
      const side=.121*sin(t*.88+bird.species)+.062*sin(t*1.76)
      const dx=side+1.428*sin(turn*tau),depth=-air*.733
      bird.root.position.set(base.x+cos(point.yaw)*dx-sin(point.yaw)*depth,
        base.top+air*2.286+.045*hop,base.z+sin(point.yaw)*dx+cos(point.yaw)*depth)
      const coo=bird.alert>t||sin(wave)> .89
      const look=coo?.33:.981
      bird.root.rotation.y=-point.yaw+PI+look*(i%2===0?1:-1)+air*1.322+.271*sin(wave)
      bird.pose(t,min(1,air*6+hop*.591),coo)
    }
  }
  return {point,site,birds,ring,update}
}
function reticle(parent){
  // One hand-painted optical reticle, sized to the shorter screen edge.
  const map=canvas(512,512,c=>{
    c.translate(256,256)
    const ring=(r,width,colour)=>{
      c.strokeStyle=colour;c.lineWidth=width;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
    }
    const edge=c.createRadialGradient(0,0,146,0,0,254)
    edge.addColorStop(0,'#10243300');edge.addColorStop(.864,'#10243343');edge.addColorStop(1,'#102433cb')
    c.fillStyle=edge;c.fillRect(-256,-256,512,512)
    ring(189,2,'#142325bd');ring(193,2,'#f9ecc86a')
    ring(65,3,'#10263999');ring(68,2,'#fffceda3')
    for(let j=0;j<48;j++){
      const length=j%6?6:18
      c.fillStyle='#fffcdaac';c.fillRect(0,188-length,1.5,length);c.rotate(tau/48)
    }
    for(let i=0;i<4;i++){
      c.fillStyle='#142631df';c.fillRect(-2,58,4,21)
      c.fillStyle='#fff5bd';c.fillRect(-1.3,60,2.6,16)
      c.rotate(PI/2)
    }
  })
  const part=put(parent,new T.PlaneGeometry(1,1),paper(0xffffff,{map,transparent:true,opacity:map?1:0,depthTest:false,depthWrite:false,fog:false}))
  part.renderOrder=911
  const hint=put(parent,new T.CircleGeometry(.023,3),paper(C.gold,{depthTest:false,depthWrite:false,fog:false}))
  hint.renderOrder=912
  const lock=put(parent,new T.RingGeometry(.125,.133,42),paper(C.gold,{depthTest:false,depthWrite:false,fog:false}))
  lock.renderOrder=913
  return {part,hint,lock}
}
function lens(ctx,s,h){
  const {p,g,controls,act,prize,done,begin}=ctx
  const {point,birds}=h,c=g.camera,seen=new Set()
  const decor=group(g.scene),glass=reticle(decor)
  let age=0,flash=-8,win=-1,last=-8
  let yaw=point.yaw,pitch=atan2(birds[1].base.top+.12-point.y,5.45)
  let target=null,still=null,error=1,span=.06
  function direction(n){
    const {x,y,z}=n.root.position
    const dx=x-point.x,dz=z-point.z
    const b=atan2(y+n.size*.84-point.y,hypot(dx,dz))
    const a=atan2(dx,-dz)
    return {a,b}
  }
  function snap(){
    if(!target||win>=0){
      last=age-2;h.ring(point.x,point.z)
      return
    }
    g.sound('camera')
    flash=age
    if(seen.has(target.id))return
    target.alert=g.time+1.274
    seen.add(target.id)
    ctx.collect(target.id)
    game.brief.sub=target.name
    game.brief.stat=seen.size+' / '+birds.length
    last=age
    if(seen.size===birds.length){
      win=age;prize(s.id,'Life list','wild',57,8,7)
      g.life?.react('photo')
    }
  }
  function tick(dt){
    age+=dt
    if(win>0&&age-win>1.483){done();return}
    span=.042+clip(.77-c.aspect)*.053
    yaw=point.yaw+clip(wrap(yaw-point.yaw)+(g.input.x||0)*dt*.468+clip(g.input.lookX||0,-.12,.12)*.5,-.681,.681)
    pitch=clip(pitch+(g.input.z||0)*dt*.421+.5*clip(g.input.lookY||0,-.12,.12),-.314,.474)
    let distance=1e6,moment=null
    for(const bird of birds){
      const {a,b}=direction(bird)
      const e=hypot(wrap(a-yaw),b-pitch)
      if(e<distance){distance=e;moment=bird}
    }
    target=distance<span?moment:null
    error=distance
    still=null
    let best=Infinity
    for(const bird of birds){
      if(seen.has(bird.id))continue
      const {a,b}=direction(bird)
      const dx=wrap(a-yaw),dy=b-pitch
      const metric=hypot(dx,dy)
      if(metric>=best)continue
      best=metric;still={dx,dy}
    }
    if(age-flash>1.83){
      if(target?.name&&seen.has(target.id))game.brief.sub=target.name
      else game.brief.sub=target?'Hold still, little one…':'Pan to another perch'
    }
  }
  function camera(){
    c.position.set(point.x,point.y,point.z)
    c.rotation.set(pitch,-yaw,0,'YXZ')
    c.fov=mix(26,14,clip((c.aspect-.38)*1.99))+4*(1-smooth(age/.42))
    c.updateProjectionMatrix();c.updateMatrixWorld()
    const scale=.341*Math.tan(c.fov*PI/360)*2*min(c.aspect,1)
    decor.scale.setScalar(scale)
    decor.quaternion.copy(c.quaternion)
    decor.position.set(0,0,-.341).applyQuaternion(c.quaternion).add(c.position)
    glass.lock.visible=!!target
    glass.lock.material.color.setHex(seen.has(target?.id)?C.mint:C.gold)
    glass.lock.scale.setScalar(1+.174*exp(-11*(age-flash)))
    const show=still&&age-last>.58&&(!target||seen.has(target.id))
    glass.hint.visible=!!show
    if(show){
      const a=atan2(still.dy,still.dx)
      glass.hint.rotation.z=a
      glass.hint.position.set(.294*cos(a),.294*sin(a),.007)
    }
  }
  const game=begin({id:s.id,title:'Birdwatching',brief:{stat:'0 / 3',title:'Birdwatching',sub:'Look for three visitors'},
    controls(){controls(act(win>=0?'Close':target?'Record bird':'Birdcall',win>=0?'accept':target?'camera':'note',win>=0?done:snap))},
    get scope(){return {target,yaw,pitch,error,seen}},
    dial:()=>({target,yaw,pitch,error,seen,direction}),
    tick,camera,dispose(){drop(decor)}})
  if(!game){drop(decor);return}
  g.sound('bird',p.x,p.z,.697)
}
export function watching(ctx){
  const {g,w,p,act,offerAt}=ctx
  const places=new Map()
  for(const [id,cast] of Object.entries(hides)){
    const b=w.byId.get(id)
    if(!b)continue
    const place=speciesAt(g,b,cast)
    places.set(id,place)
    for(const bird of place.birds)ctx.page(bird.id,bird.name,'Recorded from '+b.name+'.','camera')
  }
  function start(h){
    const station={id:'observe-'+h.site.id}
    return act('Birdwatch','camera',()=>lens(ctx,station,h))
  }
  return {
    places,
    inside(s,b){const h=places.get(b.id);if(h&&s.kind==='bird')offerAt(s,start(h))},
    outside(){for(const h of places.values())if(hypot(p.x-h.site.x,p.z-h.site.z)<3.13)offerAt(h.site,start(h),null,11,3.17)},
    ring(x,z){for(const h of places.values())h.ring(x,z)},
    update(){for(const h of places.values())h.update(g.time,g.activity?.id==='observe-'+h.site.id)}
  }
}
