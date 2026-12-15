// Guide a school of young yellow perch into cover. Each fish swims
// independently. Neighbours can draw others around the basalt ledges.
import * as T from '../vendor/three.module.js'
import {cs as C,group,put,model,paper,plastic,clip,mix,smooth,PI,tau,sin,cos,exp,abs,max,min,atan2,hypot,sqrt} from './art.js'
import {study,paint,script,circle} from './case.js'
function perch(parent,s,i){
  const root=group(parent)
  const scale=.87+.17*sin(i*17)
  const body=model(root,m=>{
    m.oval(0,0,0,.398,.176,.132,i%2?0xc2c949:0xffb73a,10)
    m.oval(-.024,.064,.029,.31,.128,.113,0x80923c,8)
    m.oval(.035,-.067,.033,.331,.111,.085,C.gold,8)
    m.oval(.082,-.126,.029,.233,.046,.064,C.paper,7)
    m.oval(.242,.04,.11,.059,.058,.04,C.ink)
    m.oval(.253,.063,.149,.019,.02,.009,C.white)
    for(let j=-2;j<=1;j++){
      const u=j*.116
      m.rod([u,.156,.113],[u+.019,-.061,.132],.026,0x3a451d,6,.015)
    }
    m.rod([-.063,.083,0],[-.157,.265,0],.081,0x536936,6,.036)
    m.oval(-.067,-.153,.066,.073,.047,.037,0xdd5820,7)
  })
  const fan=model(root,m=>{
    for(const sign of [-1,1])
      m.rod([-.32,0,0],[-.508,.117*sign,.013],.041,0xf68723,6,.061,true)
  })
  root.scale.setScalar(scale)
  return {root,body,fan,x:-3.22+.52*cos(i*2.54),y:1.36-(i%5)*.76,vx:0,vy:0,i,home:false}
}
export function nursery(ctx,s){
  return study(ctx,s,{title:'A little school',tone:0x0a3544,base:0x0d6277,ink:0xb6e7cd,no:'FISH',
    hint:'Guide five perch to the reeds',verb:'Toss crumbs',icon:'fish'},({root,win,brief,sound,rng})=>{
    const rocks=[[-.51,.16,.721],[1.33,-1.987,.47],[1.786,1.588,.67]]
    paint(root,0,-.417,9.82,5.903,c=>{
      const o=c.createLinearGradient(0,-3,0,3)
      o.addColorStop(0,'#0c3a41');o.addColorStop(1,'#338490')
      c.fillStyle=o;c.fillRect(-5,-3,10,6)
      c.globalAlpha=.087;c.lineWidth=.053;c.strokeStyle='white'
      for(let i=0;i<9;i++){
        c.beginPath()
        for(let j=0;j<42;j++){
          const x=j*.256-5
          const y=1.13+i*.253+.149*sin(3*x+1.2*i)
          if(j)c.lineTo(x,y);else c.moveTo(x,y)
        }
        c.stroke()
      }
    },.084)
    model(root,m=>{
      for(let i=0;i<29;i++){
        const x=rng()*9.57-4.78
        m.oval(x,-3.193+rng()*.209,.135,rng()*.244+.077,.145,.131,i%3===0?0xb9ac79:0x6c775b,7)
      }
      for(const [x,y,r] of rocks){
        m.oval(x,y,.202,r,r*.947,.327,C.green,8)
        m.oval(x-.031,y+.092,.281,r*.83,r*.728,.316,0x558d85,7)
        m.oval(x,y+.182,.497,r*.63,r*.391,.13,0x86ada0,6)
      }
      for(let i=0;i<13;i++){
        const x=3.68+rng()*.973,h=rng()*4.103-.94
        const a=[x,-3.184,.172],b=[x-.11,-1.994,.18],u=[x+.073,h,.23]
        m.rod(a,b,.068,0x78a43b,5)
        m.rod(b,u,.067,i%2?0xb5c949:0x78a43b,6,.024)
        m.rod(b,[x-.29,h-.8,.234],.067,0x9eb849,6,.009)
      }
    })
    const school=Array.from({length:8},(_,i)=>perch(root,s,i))
    const ring=circle(root,-2.88,-.315,.741,.435,C.paper,.393)
    const feed=group(root)
    model(feed,m=>{
      for(let i=0;i<7;i++){
        const a=tau*i/7,r=.164+.12*sin(a*5)
        m.oval(r*cos(a),r*sin(a),.02,.033,.035,.045,i%2?C.white:C.birch,6)
      }
    })
    const bubbles=Array.from({length:10},(_,i)=>circle(root,0,0,.491,.061,C.mint,.046))
    let x=-2.826,y=-.416,called=-10,age=0,n=0
    brief.stat='0 / 5'
    function press(){
      if(age-called<1.23)return
      called=age;sound('splash',.51)
    }
    function updateFish(f,dt,t){
      const ax=x-f.x,ay=y-f.y,d=hypot(ax,ay),pulse=t-called<2.33
      let fx=0,fy=0
      if(f.home){
        fx=3.683+.56*sin(t+f.i)-f.x
        fy=.2+sin(t*.85+f.i*1.54)*1.911-f.y
      }else{
        for(const o of school){
          if(o===f||o.home)continue
          const u=o.x-f.x,v=o.y-f.y,r=u*u+v*v
          if(r>2.16)continue
          const k=r<.36?-.29/max(.04,r):.136
          fx+=u*k+.092*o.vx;fy+=v*k+.092*o.vy
        }
        const pull=d<3.9||pulse?clip((d-.401)*1.57,-.32,pulse?3.61:2.26):.18
        fx+=pull*ax/max(.04,d)
        fy+=pull*ay/max(.04,d)
        // Slide toward the open water around each stone.
        for(const [u,v,r] of rocks){
          const a=f.x-u,b=f.y-v,k=hypot(a,b)
          if(k>r+.73)continue
          const bump=(r+.73-k)*1.31
          fy+=bump*(b<0?-1:1)
        }
      }
      const ease=1-exp(-dt*5.21)
      f.vx=mix(f.vx,fx+.217*cos(t*2.73+f.i),ease);f.vy=mix(f.vy,fy+.194*sin(t*3.63+f.i),ease)
      f.x+=dt*f.vx;f.y+=dt*f.vy
      for(const [u,v,r] of rocks){
        const a=f.x-u,b=f.y-v,d=hypot(a,b)
        if(d<r+.18){f.x=u+a*(r+.18)/max(d,.001);f.y=v+b*(r+.18)/max(d,.001)}
      }
      f.x=clip(f.x,-4.28,4.362);f.y=clip(f.y,-2.869,2.038)
      if(!f.home&&f.x>3.063&&n<5){
        f.home=true;n++
        brief.stat=n+' / 5'
        if(n===5){
          win('Into the reeds',s.id,'wild',56,7)
          if(ctx.g.friends?.is('pete'))ctx.g.friends.remember('pete','hatch')
        }
        else sound('chink',.44)
      }
      f.root.position.set(f.x,f.y,.581+f.i*.013)
      f.root.rotation.z=atan2(f.vy*.8,f.vx)
      f.root.scale.y=(f.vx<0?-1:1)*f.root.scale.x
      f.root.rotation.order='ZXY'
      f.fan.rotation.z=.141*sin(t*17.2+f.i)
    }
    return {school,get x(){return x},get y(){return y},use:press,
      step(dt,u,v,t){
        x=clip(x+u*dt*3.558,-4.461,4.36)
        y=clip(y+v*dt*3.558,-2.872,1.991)
        age=t
      },
      animate(dt,t){
        for(const f of school)updateFish(f,dt,t)
        ring.position.set(x,y,1.09)
        const bloom=t-called
        ring.scale.setScalar(1+sin(t*6.4)*.083+1.27*exp(-bloom*1.8))
        feed.position.copy(ring.position);feed.rotation.z=t*1.412
        for(const [i,b] of bubbles.entries()){
          const h=((t*.67+i*1.72)%5.49)
          b.position.set(-4.24+i*.893+.095*sin(t*1.751+i),-3.139+h,.274)
        }
      }
    }
  })
}
