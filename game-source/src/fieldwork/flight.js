// The Big Lawn flies kites like a fall regatta. A run draws the line taut,
// then the player steers through gusts carrying torn-off maple leaves.
import * as T from '../vendor/three.module.js'
import {imprint,cs as C,group,put,model,drop,line,cutout,maple,plastic,paper,canvas,hex,clip,mix,smooth,PI,tau,sin,cos,exp,abs,max,min,atan2,hypot} from './art.js'

const designs=[
  ['North Light',C.red,C.paper,C.green,C.gold],
  ['Superior',C.ink,C.mint,C.paper,C.orange],
  ['Marigold',C.green,C.gold,C.plum,C.white]
]
function sailPattern(spec){
  return canvas(512,640,c=>{
    const [name,a,b,k,s]=spec
    const path=(colour,...coords)=>{
      c.beginPath()
      coords.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
      c.closePath();c.fillStyle=hex(colour);c.fill()
    }
    c.fillStyle=hex(a);c.fillRect(0,0,512,640)
    path(b,[0,0],[256,0],[256,226],[0,226])
    path(b,[256,226],[512,226],[512,640],[256,640])
    for(let i=0;i<3;i++){
      const y=245+i*61
      path(i===1?s:k,[0,y],[256,y+154],[512,y],[512,y+30],[256,y+182],[0,y+30])
    }
    c.strokeStyle=hex(k);c.lineWidth=29
    c.beginPath();c.moveTo(256,0);c.lineTo(512,226);c.lineTo(256,640);c.lineTo(0,226);c.closePath();c.stroke()
    c.strokeStyle=hex(s);c.lineWidth=6;c.setLineDash([6,8]);c.stroke()
    c.fillStyle=hex(k);c.beginPath();c.arc(256,218,128,0,tau);c.fill()
    c.fillStyle=hex(s);c.beginPath();c.arc(256,218,103,0,tau);c.fill()
    c.fillStyle=hex(C.ink);c.beginPath();c.ellipse(256,247,89,27,-.06,0,tau);c.fill()
    c.beginPath();c.arc(301,187,28,0,tau);c.fill()
    path(C.ink,[288,178],[302,170],[333,176],[370,163],[320,201],[326,238],[272,247],[288,190])
    c.fillStyle=hex(C.paper);c.beginPath();c.arc(314,183,5,0,tau);c.fill()
    c.fillStyle=hex(C.paper)
    for(let j=0;j<5;j++)c.fillRect(211+j*13,238-(j%2)*7,8,9)
    c.fillRect(278,215,41,6)
    c.fillStyle=hex(k);c.font='bold 22px serif';c.textAlign='center';c.fillText('B • C',256,373)
    for(let y=0;y<640;y+=4){
      c.fillStyle='rgba(255,255,255,.067)';c.fillRect(0,y,512,1)
    }
  })
}
function diamond(root,spec,light=true){
  const body=group(root),geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute([0,1.42,0,1.19,.41,-.02,0,-1.52,0,-1.19,.41,-.02,0,.41,.198],3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute([.5,1,1,.647,.5,0,0,.647,.5,.647],2))
  geometry.setIndex([0,3,4,4,3,2,4,2,1,0,4,1]);geometry.computeVertexNormals()
  const face=put(body,geometry,light?paper(0xffffff):plastic(0xffffff,{side:T.DoubleSide}))
  imprint(face,'kite:'+spec[0],()=>sailPattern(spec))
  model(body,m=>{
    for(const [x,y] of [[0,1.45],[0,-1.55],[1.22,.41],[-1.22,.41]]){
      m.rod([0,.41,.216],[x,y,.021],.016,C.cedar,5,.014,true)
      m.oval(x,y,.024,.037,.035,.037,spec[4],7)
    }
    for(const [x,y] of [[-.8,.41],[.8,.41],[0,-.88]])
      m.rod([x,y,.096],[0,.09,.543],.007,C.paper,5)
    m.oval(0,.09,.543,.044,.057,.04,spec[3])
  })
  return body
}

function basket(ctx,site){
  const {g,w}=ctx
  const root=group(g.scene)
  const yaw=site.yaw||0
  let x=site.x,z=site.z
  for(let i=0;i<8;i++){
    const a=yaw+i*2.39
    const u=x+2.2*cos(a),v=z+2.2*sin(a)
    if(!w.clear(u,v,1.1)||w.indoor(u,v)||w.path(u,v)<.64||w.height(u,v)<.6)continue
    x=u;z=v;break
  }
  const y=w.height(x,z)
  root.position.set(x,y,z)
  root.rotation.y=-yaw
  root.name='Field Studies • Kite share at '+site.name
  const kite=diamond(root,designs[site.edition||0],false)
  kite.scale.setScalar(.535);kite.position.set(-.32,.96,-.09);kite.rotation.set(-.28,0,.225)
  model(root,m=>{
    m.rod([.581,-.22,0],[.581,3.034,0],.049,C.cedar,8,.041)
    m.oval(.581,3.05,0,.074,.093,.074,C.brass)
    for(const z of [-.21,.21])for(let i=0;i<3;i++)m.block(0,.081+i*.12,z,1.26,.111,.049,C.birch,.009)
    for(const x of [-.56,.56])m.block(x,.172,0,.095,.377,.452,C.cedar,.011)
    for(let i=0;i<5;i++){
      const x=-.05+i*.113
      m.rod([x,.343,.054],[x,.771,.061],.049,designs[i%3][1],10,.046,true)
      m.rod([x,.661,.061],[x,.719,.061],.052,C.paper,8)
    }
    for(let i=0;i<9;i++){
      m.rod([.581,2.92-.093*i,.002],[.581,2.837-.093*i,.002],.052,i%2?C.paper:C.red,8)
    }
  })
  const windsock=group(root,.58,2.81,0)
  model(windsock,m=>{
    for(let j=0;j<5;j++){
      const p=j*.194
      m.rod([p,0,0],[p+.195,0,0],.183-.021*j,j%2?C.paper:C.red,12,.162-.021*j)
    }
    m.rod([.96,.035,.002],[1.32,.013,.002],.04,C.orange,5,.007)
  })
  root.visible=false
  return ()=>{
    const c=g.camera.position
    if(!(root.visible=(c.x-x)**2+(c.z-z)**2<102**2))return
    windsock.rotation.y=.6*sin(g.time*.62+z)+site.yaw
    windsock.rotation.z=.085*cos(g.time*4.18+x)+.17
  }
}
function gusts(parent){
  const root=group(parent)
  const front=put(root,cutout(maple,.93),paper(C.gold),0,0,.07)
  put(root,cutout(maple,1.04),paper(C.red))
  const vein=line(root,4,C.copper)
  vein.show(t=>[.03*sin(t*5),mix(.48,-.59,t),.092])
  const swirls=[0,1,2].map(i=>{
    const arc=line(root,23,i%2?C.gold:C.white)
    arc.show(t=>[1.57*sin(t*3.82+i*2.02),1.25*cos(t*3.82+i*2.02),.018*t])
    return arc.part
  })
  return {root,swirls,front}
}
const palettes=[C.red,C.gold,C.paper,C.green,C.paper,C.red]
function flyer(g,site,edition){
  const root=group(g.scene)
  const wing=diamond(root,designs[edition])
  const wire=line(root,28,C.paper)
  const ribbon=line(root,32,C.red)
  const tails=[]
  for(let i=0;i<16;i++){
    const m=i%3===0?put(root,cutout(maple,.224),paper(C.gold)):
      put(root,new T.OctahedronGeometry(.182),paper(palettes[i%palettes.length]))
    if(i%3)m.scale.set(1.37,.48,.46)
    tails.push(m)
  }
  return {root,wing,wire,ribbon,tails,target:gusts(root)}
}
function flightDirection(ctx,site){
  const {p,w}=ctx
  let best=-Infinity,yaw=0
  const inland=atan2(p.x,-p.z)
  for(let i=0;i<16;i++){
    const a=inland+tau*i/16
    let score=1.8*cos(a-inland)
    for(const angle of [a-.36,a,a+.36]){
      const x=p.x+sin(angle)*23,z=p.z-cos(angle)*23
      const d=w.boom(p.x,p.y+1.67,p.z,x,p.y+8,z,.41)
      score+=min(23,d)
      if(w.height(x,z)>p.y+4.1)score-=6
    }
    if(score>best){best=score;yaw=a}
  }
  return yaw
}
export function flight(ctx){
  const {g,p,w,spots,book,offerAt,act,begin,done,controls,collect,prize}=ctx
  const locations=['bowl','beach','sunset']
  const launches=locations.map((id,i)=>({...spots[id],edition:i,yaw:spots[id]?.yaw||0}))
  for(const s of launches.slice(1)){
    const inward=atan2(-s.x,-s.z)
    for(let i=0;i<18;i++){
      const a=inward+i*2.4
      const x=s.x+10.4*sin(a),z=s.z+10.4*cos(a),y=w.height(x,z)
      if(y<.34||w.path(x,z)<.5||w.indoor(x,z)||!w.clear(x,z,1.8))continue
      Object.assign(s,{x,y,z})
      break
    }
  }
  const baskets=launches.map(s=>basket(ctx,s))
  const maxLeaves=4
  const anchors=[[.61,.21],[-.63,.73],[.38,.86],[-.74,.28],[.19,.39],[.69,.63],[-.15,.91]]
  for(const s of launches)ctx.page('kite-'+s.id,s.name+' • Gale club','Catch four maple leaves on the kite tail.','flag')
  function launch(site){
    if(g.activity)return
    const yaw=flightDirection(ctx,site)
    const edition=book.kite??site.edition
    const {root,wing,wire,ribbon,tails,target}=flyer(g,site,edition)
    const c=g.camera
    root.name='Field Studies • '+designs[edition][0]
    root.position.set(p.x,p.y+1.49,p.z);root.rotation.y=-yaw
    const x0=p.x,z0=p.z
    const c0=c.position.clone(),q0=c.quaternion.clone(),f0=c.fov
    let x=0,y=8,vx=0,vy=0,score=0,burst=-10,change=0,won=false,pull=-9,age=0
    let origin=0
    const targetScreen=new T.Vector3(),q=new T.Quaternion()
    const prompt=()=>score<maxLeaves?'Catch the golden leaves':'A perfect flight'
    function move(t,dt){
      const aspect=c.aspect
      const width=clip(aspect*15,5.35,12.4)
      const wx=mix(5,9,t),wy=mix(3.8,6.9,t)
      const tx=(g.input.x||0)*wx,ty=(g.input.z||0)*wy
      const response=1-exp(-dt*5.9)
      if(!won){
        vx+=((tx+sin(age*2.89)*.54)*t-vx)*response
        vy+=((ty+cos(age*2.22)*.36)*t-vy)*response
        x=clip(x+vx*dt,-width,width)
        y=clip(y+vy*dt,3,18.5)
      }else{vx*=1-response;vy*=1-response}
      const tug=sin(PI*clip((age-pull)*1.26))
      const u=x*t+sin(age*1.62)*.315*t
      const v=(y+.26*sin(age*2.1)+tug*1.16)*t
      const span=mix(2.92,19.26,t)
      wing.position.set(u,v,-span)
      wing.rotation.set(-.255+.025*vy,.021*vx,-.082*vx+.09*sin(age*1.91))
      wing.scale.setScalar(mix(.54,1.16,t))
      const [a,b]=anchors[(score+site.edition+origin)%anchors.length]
      const gx=width*clip(a+.075*sin(age*1.9),-.94,.94)
      const gy=3.1+15.2*b+.48*sin(age*1.33)
      const goal=target.root
      goal.position.set(gx,gy,-19.41)
      const incoming=smooth((age-change)/.37)
      goal.scale.setScalar(max(.001,incoming))
      goal.visible=!won&&t>.84
      goal.rotation.z=.21*sin(age*2.84)
      for(let j=0;j<3;j++)target.swirls[j].rotation.z=age*(1.33+j*.11)
      if(!won&&t>.97&&incoming>.9&&hypot(gx-u,gy-v)<1.66+.34*tug){
        burst=change=age;score++
        g.sound('rustle');g.sound('catch',p.x,p.z,.64)
        g.fx?.('stars',p.x,p.y+1.85,p.z)
        if(score>=maxLeaves){
          won=true
          goal.visible=false
          const key='kite-'+site.id
          collect(key);prize(key,'Windfall at '+site.name,'wild',58,8,10)
          g.life?.react('win')
        }
      }
      const hand=[.21,-.28,-.54]
      wire.show(k=>[mix(hand[0],u,k)+.11*sin(age+5*k)*sin(PI*k),mix(hand[1],v,k)-.82*sin(PI*k),mix(hand[2],-span+.5,k)])
      const tip=new T.Vector3(0,-1.52,0).multiplyScalar(wing.scale.y).applyQuaternion(wing.quaternion).add(wing.position)
      function tail(k){
        const wobble=sin(k*6.43-age*4.12)*k
        return [tip.x+k*(-.25*vx+.44*sin(age))+.61*wobble,
          tip.y-k*mix(1.8,5.55,t)+.26*wobble,tip.z+(.64+sin(age*2+k*5))*k]
      }
      ribbon.show(tail)
      for(let i=0;i<tails.length;i++){
        const m=tails[i]
        if(i%3===0){
          m.visible=i<score*3
          m.scale.setScalar(1.4+(i===(score-1)*3?.6*exp((burst-age)*4):0))
        }
        m.position.set(...tail((i+1)/16))
        m.rotation.set(.15*cos(age+i),.34*sin(i*1.6),.81*sin(age*4.72-i*.69))
      }
    }
    function pump(){if(age-pull>.72){pull=age;g.sound('sweep',p.x,p.z,.4)}}
    function camera(){
      const enter=smooth(age/.76)
      const pitch=mix(.42,.535,clip((y-5)/10)),h=yaw+clip(x*.011+target.root.position.x*.008,-.226,.226)
      q.setFromEuler(new T.Euler(pitch,-h,0,'YXZ'))
      targetScreen.set(x0,p.y+1.598,z0)
      c.position.lerpVectors(c0,targetScreen,enter)
      c.quaternion.copy(q0).slerp(q,enter)
      c.fov=mix(f0,mix(75,61,clip(c.aspect-.44)),enter);c.updateProjectionMatrix()
      c.updateMatrixWorld()
    }
    function tick(dt){
      age+=dt
      if(hypot(p.x-x0,p.z-z0)>2.5){ctx.leave();return}
      move(smooth(age/1.56),dt)
      if(won&&age-burst>2.84){done();return}
      game.brief.stat=score+' / '+maxLeaves
      game.brief.sub=prompt()
    }
    const game=begin({id:'kite',title:'Gale Club',camera,tick,brief:{title:'Gale Club',sub:prompt(),stat:'0 / 4'},
      controls(){controls(won?act('Reel in','flag',done):act('Tug','arrow',pump),act('Land','stop',ctx.leave))},
      dispose(){drop(root)}})
    if(!game){drop(root);return}
    g.sound('toss')
  }
  function loan(){
    book.kite=book.kite==null?0:(book.kite+1)%designs.length
    g.navigate(spots.bowl)
    g.notice(designs[book.kite][0]+'  ·  Fly at the Big Lawn')
    g.sound('borrow')
    g.save?.()
  }
  return {launches,launch,
    inside(s){
      if(s.kind!=='kite')return
      offerAt(s,act(book.kite==null?'Borrow kite':'Swap kite','flag',loan),act('Big Lawn','map',()=>g.navigate(spots.bowl)))
    },
    outside(){
      for(const s of launches)if(hypot(p.x-s.x,p.z-s.z)<5.95)
        offerAt(s,act('Fly a kite','flag',()=>launch(s)),null,s.id==='bowl'?14:9,6)
    },
    update(){for(const draw of baskets)draw()}
  }
}
