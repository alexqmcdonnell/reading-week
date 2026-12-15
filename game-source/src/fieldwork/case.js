// A portable field case raised over the worktop. Its scale fits a phone
// in either orientation. The room stays alive behind it and keeps its light.
import * as T from '../vendor/three.module.js'
import {cs as C,group,put,model,drop,cutout,maple,plastic,paper,canvas,flag,hex,clip,mix,smooth,PI,tau,sin,cos,exp,abs,max,min,atan2,hypot} from './art.js'

export function paint(parent,x,y,w,h,draw,z=.047){
  const width=Math.round(clip(w*108,82,1200)),height=Math.round(clip(h*108,50,1040))
  const map=canvas(width,height,c=>{
    c.scale(width/w,height/h);c.translate(w/2,h/2);c.scale(1,-1)
    draw(c)
  })
  if(!map)return
  const plate=flag(parent,w,h,map,x,y,z)
  plate.material.transparent=false;plate.material.alphaTest=.36
  return plate
}
export function script(c,s,x,y,size,tone=C.paper,face='900',font='serif',width=9){
  c.save()
  c.translate(x,y);c.scale(.008,-.008)
  c.font=face+' '+Math.round(size*125)+'px '+font
  c.fillStyle=hex(tone);c.textBaseline='middle';c.textAlign='center'
  c.fillText(s,0,0,width*125)
  c.restore()
}
export function circle(parent,x,y,z,r,colour,inner=0){
  return put(parent,inner?new T.RingGeometry(inner,r,36):new T.CircleGeometry(r,36),paper(colour),x,y,z)
}
export function mark(parent,colour=C.gold,size=1){
  return put(parent,cutout([[-.41,.117],[-.127,-.12],[.38,.459],[.53,.334],[-.12,-.442],[-.552,-.06]],size),paper(colour))
}
export function stamp(parent,x,y,z,size=1){
  const seal=group(parent,x,y,z)
  circle(seal,0,0,0,.44,C.gold)
  circle(seal,0,0,.019,.39,C.red,.36)
  put(seal,cutout(maple,.317),paper(C.plum),0,0,.039)
  seal.scale.setScalar(size)
  return seal
}
export function dial(x=0,y=0){
  let horizontal=0,vertical=0,repeat=0
  return function step(dt,u,v){
    const side=abs(u)>abs(v)
    const a=abs(u)>.38&&side?Math.sign(u):0,b=abs(v)>.38&&!side?Math.sign(v):0
    repeat-=dt
    if(!a&&!b){horizontal=vertical=0;return null}
    if(horizontal===a&&vertical===b&&repeat>0)return null
    repeat=horizontal===a&&vertical===b?.156:.342
    horizontal=a;vertical=b
    return [a,b]
  }
}

export function study(ctx,spec,style,init){
  const {g,p,act,controls,prize,collect}=ctx
  if(g.activity)return
  const root=group(g.scene)
  const {title,tone=C.green,base=C.paper,ink=C.ink,rim=C.cedar}=style
  root.name='Field case • '+title
  model(root,m=>{
    m.block(0,0,-.149,10.716,7.829,.29,rim,.126,18)
    m.block(0,0,-.031,10.46,7.61,.103,base,.062,18)
    for(const side of [-1,1])for(const sign of [-1,1]){
      m.block(4.976*side,3.702*sign,.022,.686,.189,.113,C.brass,.035)
      m.block(5.185*side,3.456*sign,.025,.193,.573,.119,C.brass,.035)
      m.oval(5.121*side,3.637*sign,.081,.065,.065,.035,C.bark,9)
    }
  },paper(0xffffff,{vertexColors:true}))
  const rand=g.rng(9972)
  paint(root,0,0,10.31,7.53,c=>{
    c.fillStyle=hex(base);c.fillRect(-5.3,-3.91,10.61,7.82)
    c.globalAlpha=.143
    for(let j=0;j<4100;j++){
      c.fillStyle=j%2?'#fff8dd':'#683914'
      c.fillRect(rand()*10.4-5.2,rand()*7.8-3.9,rand()*.063+.01,.013)
    }
    c.globalAlpha=1
    c.strokeStyle=hex(ink);c.lineWidth=.026
    c.strokeRect(-4.973,-3.578,9.946,7.156)
    c.fillStyle=hex(tone);c.fillRect(-4.96,2.726,9.92,.84)
    c.fillStyle=hex(C.gold);c.fillRect(-4.96,2.67,9.92,.053)
    script(c,title,0,3.131,.502,C.white,'italic 900','serif',6.6)
    script(c,'B  •  C',-4.071,3.128,.256,C.gold,'900','sans-serif')
    script(c,style.no||'1908',4.09,3.118,.251,C.paper,'bold','sans-serif')
    style.design?.(c)
  })
  const camera=g.camera,origin=camera.position.clone(),orientation=camera.quaternion.clone(),initial=camera.fov
  const target=spec.target||spec
  const yaw=hypot(target.x-p.x,target.z-p.z)<.4?spec.yaw||p.yaw:atan2(target.x-p.x,p.z-target.z)
  const attitude=new T.Quaternion().setFromEuler(new T.Euler(-.182,-yaw,0,'YXZ'))
  const eye=new T.Vector3(p.x,p.y+1.574,p.z)
  let age=0,wobble=0,won=-1,finishMark=null
  const brief={title,stat:'',sub:style.hint||''}
  function win(label=title,id=spec.id,skill='wild',points=56,coins=6){
    if(won>=0)return
    won=age
    collect(id)
    if(!prize(id,label,skill,points,coins,8))g.sound('success')
    brief.stat='✓';brief.sub=label
    finishMark=stamp(root,4.11,2.66,1.16)
    g.life?.react('score',p.x,p.z)
  }
  function miss(){
    wobble=.106;g.sound('drop',p.x,p.z,.45)
  }
  function sound(id='chink',v=.59){g.sound(id,p.x,p.z,v)}
  const next=dial()
  const test=init({root,brief,win,sound,miss,rng:g.rng('case.'+spec.id),get age(){return age}})
  const task=ctx.begin({id:spec.id,title,brief,board:test,
    tick(dt){
      age+=dt;wobble*=exp(-dt*7)
      if(won>=0){
        const k=age-won
        finishMark.scale.setScalar(1.39+exp(-k*12)*1.22*cos(k*23))
        finishMark.rotation.z=.29*cos(k*13)*exp(-k*3)
        if(k>1.82){ctx.done();return}
      }
      const input=g.input
      if(won<0&&age>.3){
        const u=input.x||0,v=input.z||0
        const direction=next(dt,u,v)
        if(direction)test.select?.(...direction)
        test.step?.(dt,u,v,age)
      }
      test.animate?.(dt,age)
    },
    controls(){
      if(won>=0){controls(act('Close','accept',ctx.done));return}
      controls(act(test.verb||style.verb||'Use',test.icon||style.icon||spec.icon,()=>{
        if(age>.266)test.use?.()
      }),test.second||ctx.cancel)
    },
    camera(){
      const t=smooth(age/.34)
      camera.position.lerpVectors(origin,eye,t)
      camera.quaternion.copy(orientation).slerp(attitude,t)
      camera.fov=mix(initial,57.8,t)
      camera.updateProjectionMatrix();camera.updateMatrixWorld()
      const distance=.521
      const height=2*Math.tan(camera.fov*PI/360)*distance
      const width=height*camera.aspect
      const size=min(height*.799/7.91,width*.937/10.82)
      root.rotation.set(0,0,0)
      root.quaternion.copy(camera.quaternion)
      root.position.set(0,height*(camera.aspect<.83?.076:.012)-height*.22*(1-t),-distance)
        .applyQuaternion(camera.quaternion).add(camera.position)
      root.rotateX(-.061+.008*sin(age*1.6));root.rotateZ(.0036*cos(age*1.1)+wobble*sin(age*61))
      root.scale.setScalar(size*max(.001,smooth(age/.425)))
    },
    dispose(){drop(root)}
  })
  if(!task)drop(root)
  else g.sound('open')
  return task
}
