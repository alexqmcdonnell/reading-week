// A folding table, green metal book truck, fishing workbench and three
// borrowed crates. Every person leaves a different thing in their own hands.
import * as T from '../vendor/three.module.js'
import {cs as C,group,flag,canvas,model,paper,drop,put,clip,hex,mix,smooth,tau} from '../fieldwork/art.js'
import {sin,cos,PI,exp,abs,max,min,gap} from './motion.js'
import {dress,makeFly} from './streamer.js'

function sign(root,s,bottom=.51,width=1.174){
 const map=canvas(592,170,(c,w,h)=>{
   c.fillStyle='#fff3c8';c.fillRect(0,0,w,h)
   c.lineWidth=7;c.strokeStyle=s.q.info.colour
   c.strokeRect(7,7,w-14,h-14)
   c.textAlign='center'
   c.fillStyle=s.q.info.colour
   c.font='75px Alfa,Georgia,serif';c.fillText(s.title,w/2,86,w-52)
   c.font='43px Yellowtail,Georgia,serif';c.fillText(s.q.n.name,w/2,143,w-70)
   for(const x of [34,w-34])for(const y of [32,h-32]){
      c.beginPath();c.arc(x,y,7,0,tau);c.fill()
   }
 })
 if(map)flag(root,width,width*170/592,map,0,bottom,.411)
}
function table(m,c=C.green){
  for(let side of [-1,1])for(let d of [-1,1]){
    const x=side*.517,z=d*.256
    m.rod([x,-.19,z],[x,.75,z],.043,c,7,.046)
  }
  for(let i=0;i<4;i++)m.block(0,.753,.19*i-.285,1.41,.087,.182,i%2?C.birch:0xb87540,.019,8)
  for(let d of [-1,1]){
    m.block(0,.517,.354*d,1.302,.385,.09,c,.018,9)
    m.block(0,.332,.358*d,1.325,.039,.095,C.brass)
  }
  m.block(0,.211,0,1.195,.083,.681,c)
}
function wheels(m,d=.26){
 for(let u of [-1,1])for(let s of [-1,1])m.at(.57*u,.107,s*d,[0,0,0],()=>{
    m.ring(0,0,0,.086,.033,C.dark,14,6)
    m.rod([-.049,0,0],[.049,0,0],.061,C.brass,7,.061,true)
 })
}
function stack(m,x,y,z,ink){
 m.block(x,y,z,.201,.255,.097,C.paper,.012,8)
 m.block(x-.104,y,z,.019,.272,.104,ink,.004,8)
 m.block(x+.104,y,z,.019,.272,.104,ink,.004,8)
 m.block(x,y,z+.053,.219,.27,.017,ink,.003,8)
 m.block(x,y+.044,z+.064,.136,.057,.011,C.gold,.002,8)
}
function books(root,s){
 const cloth=[C.red,C.green,C.sea,C.bark]
 model(root,m=>{
   wheels(m)
   for(let u of [-1,1]){
     m.block(.678*u,.664,0,.052,1.087,.711,C.green)
     m.pipe([[.678*u,1.122,-.21],[.678*u,1.394,-.21],[.678*u,1.394,.21],[.678*u,1.122,.21]],.027,C.brass,6)
   }
   for(let r=0;r<3;r++){
     const h=.199+r*.394
     m.block(0,h,0,1.382,.081,.722,C.green)
     m.block(0,h+.146,-.352,1.318,.263,.047,C.green)
     m.block(0,h+.046,.363,1.382,.085,.031,C.birch)
     for(let i=0;i<13;i++){
       const x=i*.087-.54,H=.207+.106*(.5+.5*sin(i*14.73+r*2.213))
       const c=cloth[(i*3+r)%4]
       m.block(x,h+.048+H*.5,.196,.078,H,.246,c,.011,8)
       m.block(x,h+.027+H,.189,.057,.038,.201,C.paper,.004,8)
       m.block(x,h+.122,.321,.047,.035,.01,C.gold,.002,8)
     }
   }
   m.block(0,.639,.39,1.244,.346,.029,C.green,.008,8)
 })
 sign(root,s,.652)
 const item=model(root,m=>stack(m,0,0,0,C.red))
 item.rotation.z=.187
 item.rotation.y=-.283
 return t=>{item.position.set(-.25,1.198+.24*sin(clip((t-(s.given||-8))/1.06)*PI),-.122)}
}
function picnic(root,s){
 const reds=[0x851d3b,0xd34843,0xba2630,C.white]
 model(root,m=>{
    table(m,C.red)
    for(let u=0;u<15;u++)for(let j=0;j<9;j++){
      const x=.098*(u-7),z=.092*(j-4)
      m.block(x,.803,z,.098,.011,.092,reds[(j%2)*2+u%2],.002,4)
    }
    for(let side of [-1,1])m.at(side*.442,.814,.119,[0,0,0],()=>{
      m.rod([0,0,0],[0,.157,0],.084,C.paper,12,.082,true)
      m.rod([0,.128,0],[0,.159,0],.073,C.bark,12,.073,true)
      m.at(.079,.071,0,[0,PI/2,0],()=>m.ring(0,0,0,.054,.012,C.paper,10,5))
    })
    const x=-.083,z=-.211
    for(let j=0;j<6;j++)m.block(x,.834+.041*j,z,.547+j*.009,.038,.282+j*.009,j%2?C.birch:C.cedar,.031,12)
    m.pipe([[x-.236,.986,z],[x-.23,1.24,z],[x-.16,1.34,z],[x+.16,1.34,z],[x+.23,1.24,z],[x+.236,.986,z]],.024,C.cedar,7)
    for(let j=0;j<5;j++){
      const a=[-.282+.107*j,1.114+.035*sin(j*7),-.22+.084*cos(j*4)]
      m.oval(...a,.078,.074,.074,j===3?0x9aba39:C.red,9)
      m.rod(a,[a[0]-.031,a[1]+.102,a[2]],.008,C.bark,5)
    }
    m.rod([.478,.806,-.178],[.478,1.173,-.178],.096,C.green,12,.091,true)
    m.rod([.478,1.159,-.178],[.478,1.248,-.178],.095,C.paper,12,.085,true)
    m.rod([.001,.81,.168],[.001,.85,.168],.173,C.paper,12,.201,true)
 })
 sign(root,s)
 const pie=model(root,m=>{
   for(let i=-1;i<2;i++){
     m.at(i*.086,.875,.165,[0,.22*i,0],()=>{
       m.rod([0,0,0],[0,.047,0],.062,C.copper,9,.075,true)
       m.rod([0,.047,0],[0,.053,0],.061,C.bark,9,.064,true)
       m.oval(.013,.057,.007,.021,.012,.016,C.paper,6)
     })
   }
 })
 return t=>{pie.visible=s.q.memory.basket!==s.g.day}
}
function tackle(root,s){
 model(root,m=>{
   table(m,C.sea)
   m.block(0,.848,0,1.17,.103,.649,C.sea)
   m.block(0,.928,0,1.122,.071,.622,C.gold)
   m.block(0,.936,.042,.526,.145,.444,C.paper)
   m.at(0,1.225,-.238,[-.183,0,0],()=>{
     m.block(0,0,0,1.172,.694,.088,C.sea)
     m.block(0,0,.045,1.11,.619,.031,C.dark)
     for(let side of [-1,1])m.block(.41*side,-.307,.065,.147,.057,.053,C.brass)
   })
   for(let i=0;i<6;i++){
     const x=i%2===0?.397:-.397,z=i%3*.178-.142
     m.rod([x,.954,z],[x,1.142,z],.081,C.cedar,10,.082,true)
     m.rod([x,.991,z],[x,1.108,z],.071,[C.mint,C.red,C.paper,C.green,C.sea,C.gold][i],10,.071,true)
   }
   m.block(.004,1.023,.004,.326,.043,.211,C.dark,.031,8)
 })
 sign(root,s)
 let stamp='',sample
 return t=>{
   const picks=s.q.memory.tied||[1,2,2],ink=picks.join('')
   if(ink!==stamp&&makeFly(picks)){
     stamp=ink
     drop(sample)
     sample=model(root,m=>dress(m,picks))
     sample.scale.setScalar(.192)
     sample.position.set(.006,1.214,-.079)
   }
   if(sample)sample.rotation.x=-.14+.102*sin(1.7*t)
 }
}
function record(root,s){
 model(root,m=>{
   table(m,C.plum)
   m.block(-.203,.88,.015,.824,.162,.674,C.plum,.037,10)
   m.block(-.203,.962,.015,.795,.036,.643,C.cedar)
   m.block(-.201,.886,.359,.226,.031,.022,C.brass)
   for(let i=0;i<2;i++)m.block(-.201+.191*i,.878,.359,.034,.072,.016,C.brass)
   m.pipe([[.447,.802,-.078],[.447,1.297,-.078],[.416,1.333,-.12],[.382,1.368,-.113]],.044,C.brass,8)
   const cone=[.343,1.616,.242]
   m.at(.393,1.371,-.082,[-.569,0,0],()=>{
     m.at(0,0,0,[PI/2,0,0],()=>m.section(0,0,0,C.gold,[
       [0,.059],[.196,.13],[.307,.241],[.399,.382],[.426,.397],
       [.417,.373],[.291,.211],[.186,.107],[.09,.068]
     ],21))
     m.rod([0,0,.084],[0,0,.097],.078,C.bark,14,.085,true)
     for(let i=0;i<7;i++){
       const a=tau*i/7
       m.rod([.091*cos(a),.091*sin(a),.15],[.224*cos(a),.224*sin(a),.347],.009,C.copper,5)
     }
     m.at(0,0,.42,[0,PI/2,0],()=>m.ring(0,0,0,.396,.016,C.brass,26,5))
   })
   m.pipe([[.167,.93,-.133],[.167,1.098,-.133],[-.033,1.123,-.054],[-.046,1.03,.036]],.017,C.brass,7)
 })
 sign(root,s)
 const disc=model(root,m=>{
   m.rod([0,0,0],[0,.031,0],.317,C.ink,24,.317,true)
   m.rod([0,.031,0],[0,.037,0],.118,C.red,18,.121,true)
   m.rod([0,.037,0],[0,.055,0],.021,C.gold,7,.021,true)
   m.block(0,.04,.068,.073,.006,.036,C.paper,.002,7)
 })
 disc.position.set(-.203,.991,.015)
 return (t,dt)=>{disc.rotation.y-=dt*(s.play>t?6.71:.272)}
}
function spoke(root,s){
 model(root,m=>{
   table(m,C.green)
   for(let side of [-1,1]){
     m.rod([.616*side,.787,.023],[.616*side,1.421,.034],.037,C.green,7)
     m.rod([.619*side,1.41,.023],[0,1.41,-.052],.038,C.green,7)
   }
   m.rod([0,1.406,-.041],[0,1.406,.176],.084,C.brass,10,.053,true)
   for(let i=0;i<6;i++)m.block(-.543+i*.218,.85,.286,.192,.07,.135,i%2?C.ink:C.birch)
 })
 sign(root,s)
 const wheel=model(root,m=>{
   m.at(0,0,0,[0,PI/2,0],()=>{
     m.ring(0,0,0,.509,.054,C.ink,32,6)
     m.ring(.044,0,0,.49,.021,C.gold,32,6)
   })
   for(let i=0;i<20;i++){
     const a=i*tau/20,x=cos(a),y=sin(a)
     m.rod([0,0,0],[x*.491,y*.491,0],.009,C.paper,4)
     if(i%4===0){
       m.oval(x*.365,y*.365,.049,.092,.091,.063,i%3===0?C.red:C.brass,10)
       m.oval(x*.365,y*.365,.121,.024,.024,.011,C.ink,7)
     }
   }
 })
 wheel.position.set(0,1.41,.111)
 return (t,dt)=>{wheel.rotation.z-=dt*(.179+clip((s.play-t)*.34)*5.647)}
}
function pictures(root,s){
 model(root,m=>{
   for(let side of [-1,1]){
     m.block(.931*side,.901,.054,.082,2.169,.071,C.green)
     m.oval(.931*side,1.996,.054,.081,.081,.081,C.gold,8)
   }
   m.block(0,.611,.351,1.934,.476,.087,C.green)
   m.block(0,.831,.193,1.934,.107,.412,C.cedar)
   for(let i=-1;i<2;i++){
     const x=.543*i
     m.rod([x-.111,1.712+.047*i*i,.13],[x+.104,1.712+.047*i*i,.13],.017,C.red,6)
     m.block(x,1.744+.047*i*i,.176,.049,.168,.034,C.birch)
     m.oval(x,1.717+.047*i*i,.206,.028,.028,.014,C.brass)
   }
   m.pipe([[-.933,1.86,.103],[0,1.702,.103],[.933,1.86,.103]],.01,C.ink,7)
 })
 sign(root,s,.622,1.384)
 s.clips=[]
 for(let i=-1;i<=1;i++){
   const item=group(root,.543*i,1.724+.047*i*i,.128)
   s.clips.push(item)
 }
 s.prints?.()
 return t=>{
   for(let i=0;i<3;i++){
     const age=t-(s.featuredAt??-12)
     const flutter=i===1&&age<1.9?Math.exp(-age*3.5)*sin(age*18):0
     s.clips[i].rotation.z=.031*sin(t*2.24+i)+.043*cos(4.121*i)+flutter*.224
     s.clips[i].rotation.x=-.119-.081*sin(t*2.851+2*i)-flutter*.483
   }
 }
}
export function build(g,s){
 const root=group(g.scene,s.x,s.y,s.z)
 root.rotation.y=-s.yaw
 root.name=s.title+' · '+s.q.n.name
 const work={nell:record,pete:tackle,maddie:picnic,aicha:books,ezra:pictures,amir:spoke}
 const step=work[s.q.id](root,s)
 const shade=canvas(128,128,c=>{
   const soft=c.createRadialGradient(64,64,7,64,64,64)
   soft.addColorStop(0,'#23190f8a');soft.addColorStop(.61,'#2f180c60');soft.addColorStop(1,'#22181000')
   c.fillStyle=soft;c.fillRect(0,0,128,128)
 })
 if(shade){
   const a=flag(root,2.414,1.729,shade,0,.049,0)
   a.material.alphaTest=.01;a.material.depthWrite=false
   a.rotation.x=-PI/2
 }
 root.traverse(part=>{
   if(!part.isMesh||part.material.isMeshBasicMaterial)return
   part.castShadow=true;part.receiveShadow=true
 })
 return {root,step}
}
