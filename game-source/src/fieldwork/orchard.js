// Pommes Point. Bank-shot an apple off a trunk and catch it before the
// first bounce, or follow rolling windfalls downhill at walking pace.
import * as T from '../vendor/three.module.js'
import {canvas,cs as C,group,model,drop,clip,smooth,mix,PI,tau,sin,cos,exp,abs,max,min,atan2,hypot} from './art.js'
import {sign,spotsNear,storage} from './field.js'
const fruit=[['McIntosh',0xe01c26],['Spartan',0xa21c36],['Golden',0xf4ad16]]
function apple(m,x,y,z,tone,r=.118){
  m.oval(x,y,z,r,r*1.055,r,tone,9)
  m.oval(x-r*.32,y+r*.44,z-r*.25,r*.581,r*.68,r*.54,tone,8)
  m.oval(x+r*.23,y+r*.37,z+r*.12,r*.722,r*.726,r*.71,tone,8)
  m.rod([x,y+r*.78,z],[x+r*.28,y+r*1.445,z],r*.096,C.cedar,5,r*.055)
  m.oval(x+r*.622,y+r*1.317,z,r*.551,r*.153,r*.28,0x79a323,6)
  m.oval(x+r*.262,y+r*.26,z+r*.924,r*.154,r*.235,r*.061,0xffce84,6)
}
function basket(parent){
  return model(parent,m=>{
    for(let i=0;i<14;i++){
      const a=tau*i/14
      m.rod([.195*sin(a),-.131,.195*cos(a)],[.235*sin(a),.153,.235*cos(a)],.046,i%2?C.birch:0xd77c3c,6,.055)
    }
    for(const h of [-.098,.058,.137]){
      const r=.261+h*.166
      m.rod([0,h,0],[0,h+.031,0],r,h<0?C.cedar:C.red,16)
    }
    m.rod([0,-.129,0],[0,-.11,0],.211,C.cedar,15,.216,true)
    let old=[0,0,0]
    for(let j=0;j<=12;j++){
      const a=j*PI/12
      const v=[0,.116+.27*sin(a),.233*cos(a)]
      if(j)m.rod(old,v,.024,C.birch,6)
      old=v
    }
  })
}
// Per-tree stippled shadows hug the sloping meadow. Ground colour at the
// outer two rows stays transparent so there is never a skirt over a rise.
function shadeTreeBases(w,root,site,trees){
  const pos=[],colour=[],index=[]
  function shade(x,z,rx,rz,n,base,strength){
    const side=n+1,first=pos.length/3
    for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
      const a=2*i/n-1,b=2*j/n-1,r=a*a+b*b
      const tx=x+rx*a,tz=z+rz*b
      const fall=clip(1-r),dapple=.79+.13*sin(tx*4+tz*7)+.08*cos(tz*11-tx*2)
      const opacity=strength*fall*fall*dapple+base*exp(-33*r)
      pos.push(tx-site.x,w.height(tx,tz)-site.y+.028,tz-site.z)
      colour.push(.044,.017,.031,min(.79,opacity))
      if(!i||!j)continue
      const k=first+j*side+i
      index.push(k-side-1,k-1,k,k-side-1,k,k-side)
    }
  }
  for(const p of trees)shade(p.x,p.z,2.63,2.29,16,.51,.49)
  shade(site.x-.094,site.z+1.21,1.63,.689,12,.18,.73)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colour,4))
  geo.setIndex(index)
  const patch=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetUnits:-1,polygonOffsetFactor:-1}))
  root.add(patch)
}
const crowns=[
 [0x7c9a40,0x87932e,0xd39228,0x73752d,0xb89a27,0xc77f26],
 [0x917e29,0xbf8221,0xe09c3c,0x777329,0xd19c29,0xbb6320],
 [0x579135,0x879f38,0xb9a938,0x61942c,0xbcb339,0x99ab47]
]
function windfall(ctx,site,trees){
  const {g,w}=ctx
  const rnd=g.rng(2003),root=group(g.scene,site.x,site.y,site.z)
  root.name='The Great Windfall'
  shadeTreeBases(w,root,site,trees)
  const pile=[],twigs=[]
  const scenery=model(root,m=>{
    for(const [i,n] of trees.entries()){
      const x=n.x-site.x,z=n.z-site.z,y=n.y-site.y
      const angle=atan2(-x,-z)
      n.index=i
      n.fruit=[]
      n.type=i%3
      n.direction=angle
      m.at(x,y,z,[0,angle,0],()=>{
        m.rod([0,-.28,0],[-.044,.92,.02],.182,C.bark,8,.137)
        for(let j=0;j<7;j++)m.rod([0,.135,0],[.47*cos(j*.9),-.033,.47*sin(j*.9)],.103,C.bark,6,.037)
        m.oval(0,-.065,0,.646,.163,.697,0x734924,11,4)
        for(let j=0;j<9;j++)m.oval(.47*cos(j*.78),.068,.41*sin(j*.78),.106,.018,.062,j%2?0xcd8926:0x788623,6,3)
        m.rod([-.044,.91,.02],[.073,2.84,-.26],.141,C.cedar,8,.062)
        for(let k=0;k<6;k++){
          const u=k*tau/6+i*.77
          const l=1.16+rnd()*.478
          const a=cos(u)*l,b=sin(u)*l,h=2.16+rnd()*.82
          const fork=[a*.58,h-.82,b*.57]
          m.rod([0,.91+rnd()*.4,0],fork,.079,C.cedar,6,.052)
          m.rod(fork,[a,h,b],.054,C.bark,6,.022)
          m.rod(fork,[a*.73,h+.23,b*.76],.039,C.cedar,5,.012)
          for(let q=0;q<7;q++){
            const r=.38+rnd()*.317
            const u=a+rnd()*.819-.49,v=b+rnd()*.855-.44,w=h+rnd()*.694
            const tone=crowns[n.type][(rnd()*6)|0]
            m.oval(u,w,v,r*.72,r*.59,r*.71,tone,7,4)
            if(q%2===1)m.oval(u-.15,w-.32,v-.17,.19,.151,.24,0x55732c,5,3)
          }
          m.rod([a,h+.13,b],[a,h-.265,b],.024,C.cedar,5,.012)
          const sx=a*cos(angle)+b*sin(angle),sz=-a*sin(angle)+b*cos(angle)
          twigs.push([x+sx,y+h+.25,z+sz,n.type])
          if(k%2===0||k===3){
            const p={x:n.x+sx,y:n.y+h-.31,z:n.z+sz,tree:n,angle:n.direction-u,status:0}
            n.fruit.push(p);pile.push(p)
          }else{
            apple(m,a,h-.3,b,fruit[n.type][1])
            apple(m,a-.23,h-.226,b+.308,fruit[n.type][1],.108)
          }
        }
        twigs.push([x,y+3.31,z,n.type],[x+.164,y+3.62,z+.16,n.type])
        m.oval(-.18,3.17,-.13,1.13,.854,1.13,crowns[n.type][1],7,4)
        m.oval(.16,3.66,.07,.77,.58,.79,crowns[n.type][4],7,4)
        m.block(0,1.025,.204,.817,.34,.052,C.bark)
        m.rod([0,.91,.117],[0,1.08,.117],.041,C.copper)
      })
      const tag=sign(root,fruit[n.type][0],'Pommes Point',x+.239*sin(angle),y+1.025,z+.239*cos(angle),angle,C.green,.457)
      if(tag)n.sign=tag
    }
    for(let i=0;i<3;i++){
      const a=i===1?.39:-.28
      m.at(-.779+i*.726,i===1?.489:.182,1.153,[0,a,0],()=>{
        for(const s of [-1,1]){
          for(let j=0;j<3;j++)m.block(0,j*.111-.065,.237*s,.709,.087,.044,j===1?C.red:C.birch)
          m.block(.332*s,.032,0,.046,.289,.52,C.cedar)
        }
        for(let j=0;j<8;j++)apple(m,(j%4)*.141-.2,.168,Math.floor(j/4)*.172-.076,fruit[i][1],.086)
      })
    }
  })
  scenery.receiveShadow=true
  const leafMap=canvas(128,128,c=>{
    for(let i=0;i<35;i++){
      c.save()
      c.translate(15+rnd()*98,15+rnd()*98)
      c.rotate(rnd()*6.28)
      c.fillStyle=['#deecac','#dae6bb','#ecfff1','#b3cb86','#f4ffe6'][i%5]
      c.beginPath()
      c.moveTo(0,-15);c.bezierCurveTo(11,2,8,9,0,14);c.bezierCurveTo(-8,9,-9,2,0,-15);c.fill()
      c.restore()
    }
  })
  let leaves=null
  if(leafMap){
    leaves=new T.InstancedMesh(new T.PlaneGeometry(1.11,1.136),new T.MeshLambertMaterial({map:leafMap,alphaTest:.42,side:T.DoubleSide}),twigs.length*24)
    const temp=new T.Object3D()
    for(const [x,y,z,tone] of twigs)for(let j=0;j<24;j++){
      const a=j*2.4
      const h=rnd()*1.47-.57,r=.714-.275*h*h
      temp.position.set(x+cos(a)*r,y+h,z+sin(a)*r)
      temp.rotation.set(-.63+rnd()*.933,PI*.5-a,rnd()*5.5,'YXZ')
      temp.scale.setScalar(.69+rnd()*.617);temp.updateMatrix()
      const i=leaves.userData.used||0
      leaves.setMatrixAt(i,temp.matrix)
      leaves.setColorAt(i,new T.Color(crowns[tone][(j+(h>.25?1:0))%6]).multiplyScalar(1.24+h*.35))
      leaves.userData.used=i+1
    }
    root.add(leaves)
  }
  pile.forEach(n=>{
    const obj=model(root,m=>apple(m,0,0,0,fruit[n.tree.type][1],.147))
    n.ox=n.x;n.oy=n.y;n.oz=n.z;n.body=obj
    obj.position.set(n.x-site.x,n.y-site.y,n.z-site.z)
    return obj
  })
  return {root,pile,leaves}
}

export function orchard(ctx){
  const {g,p,w,spots,act,offerAt,controls,begin,prize,collect,done}=ctx
  const site=spots.apple
  const offsets=[[-2.95,-2.3],[2.42,-3.18],[-6.17,1.04],[-1.12,-6.82],[5.74,-.2],[-6.92,-4.5],[-10.1,.81],[6.6,-6.42],[-10.14,-9.13],[-14.34,-5.08],[11.63,-5.24]]
  const trees=spotsNear(ctx,site,offsets,1.065,.59).slice(0,7)
  for(let j=0;trees.length<4&&j<20;j++){
    const x=site.x+4.87*cos(2.39*j),z=site.z+4.87*sin(2.39*j)
    if(!w.clear(x,z,.59)||w.indoor(x,z)||trees.some(n=>hypot(n.x-x,n.z-z)<3.1))continue
    trees.push({x,z,y:w.height(x,z)})
  }
  for(const t of trees)w.disc(t.x,t.z,.151,t.y-.15,t.y+1.95,'windfall')
  const {root,pile,leaves}=windfall(ctx,site,trees),c=g.camera
  const distance=s=>hypot(s.x-p.x,s.z-p.z)
  const nearby=()=>trees.filter(t=>!t.empty).sort((a,b)=>distance(a)-distance(b))[0]
  for(const [i,[name]] of fruit.entries())ctx.page('apple-'+i,name,'An old orchard variety from Pommes Point.','food')
  const needed=6
  const rnd=g.rng(1936)
  let live=false,fresh=0
  function restore(){
    for(const n of trees)n.empty=false
    for(const a of pile){
      a.status=0;a.x=a.ox;a.y=a.oy;a.z=a.oz
      a.body.visible=true
      a.body.position.set(a.x-site.x,a.y-site.y,a.z-site.z)
      a.body.rotation.set(0,0,0)
    }
  }
  function start(){
    if(g.activity||!trees.length)return
    const load=group(g.scene)
    basket(load)
    const stock=[]
    for(let i=0;i<needed;i++){
      const m=model(load,a=>apple(a,0,0,0,fruit[i%3][1],.082))
      m.position.set(.119*cos(i*tau/5),i===5?.184:.036+.046*(i%2),.117*sin(i*tau/5))
      m.visible=false;stock.push(m)
    }
    const shadows=group(root)
    let total=0,caught=0,fling=-5,won=false,receipt=0
    function shake(tree){
      if(!tree||tree.empty||distance(tree)>4.28||g.time-fling<.67)return
      tree.empty=true;fling=g.time
      g.sound('rustle',tree.x,tree.z,1);g.grove?.rustle(tree.x,tree.z,.96)
      p.gesture='wave';p.gestureEnd=g.time+.71
      for(const [i,a] of tree.fruit.entries()){
        a.status=1;a.release=g.time+.12*i
        const dir=atan2(p.x-a.x,p.z-a.z)+(rnd()-.5)*1.134
        const v=1.04+rnd()*1.98
        a.vx=sin(dir)*v;a.vz=cos(dir)*v;a.vy=rnd()*.61
        a.damp=0
        a.shadow=model(shadows,m=>m.oval(0,0,0,.193,.011,.193,0x392211,7))
      }
    }
    function gather(a){
      if(total>=needed)return
      stock[total++].visible=true
      if(!a.damp)caught++
      collect('apple-'+a.tree.type)
      a.status=3;a.body.visible=false;a.shadow.visible=false
      g.sound('catch',a.x,a.z,.67)
      if(total===needed){
        won=true;receipt=g.time
        g.life?.react('win')
        storage(g,'apple',2)
        if(g.friends?.is('maddie'))g.friends.remember('maddie','orchard')
        prize('harvest',caught>2?'Fly Ball':'Apple Haul','wild',58,10,11)
      }
    }
    function tick(dt){
      if(distance(site)>33||p.mode!=='foot'){ctx.leave();return}
      if(won&&g.time-receipt>1.27){done();return}
      load.position.set(p.x+.36*cos(p.yaw)+.093*sin(p.yaw),p.y+1+.028*sin(p.stride),p.z+.36*sin(p.yaw)-.093*cos(p.yaw))
      load.rotation.set(0,-p.yaw,-.09*sin(p.stride))
      for(const a of pile){
        if(a.status===0||a.status===3||g.time<a.release)continue
          if(a.status===1){
          if(w.move(a,a.vx*dt,a.vz*dt,.101)){a.vx*=-.54;a.vz*=-.54}
          a.y+=(a.vy-=dt*9.81)*dt
          const floor=w.height(a.x,a.z)
          if(a.y<floor+.122){
            a.y=floor+.122
            a.damp++
            if(a.damp===1)g.sound('drop',a.x,a.z,.38)
            a.vy*=-.42;a.vx*=.784;a.vz*=.784
            if(a.damp>3)a.status=2
          }
          a.body.rotation.z-=(a.vx*dt)*5.78
          a.body.rotation.x+=(a.vz*dt)*5.78
          a.body.position.set(a.x-site.x,a.y-site.y,a.z-site.z)
          a.shadow.position.set(a.x-site.x,floor-site.y+.018,a.z-site.z)
        }
        if(!won&&distance(a)<1.04&&a.y-p.y<1.362&&a.y-p.y>-.64)gather(a)
      }
      play.brief.stat=total+' / '+needed
      play.brief.sub=won?'Two apples for the road':total?'Scoop up windfalls':'Shake a bough, fill the basket'
    }
    function post(){
      const hand=g.hero?.bones?.[9]
      if(!hand)return
      hand.getWorldPosition(load.position)
      load.position.x-=cos(p.yaw)*.076;load.position.z-=sin(p.yaw)*.076;load.position.y-=.352
    }
    function fallen(person){
      let best,d=9.72
      for(const a of pile){
        if(a.status!==2||distance(a)<1.38)continue
        const h=hypot(person.x-a.x,person.z-a.z)
        if(h<d){d=h;best=a}
      }
      return best
    }
    function pass(a,person){
      if(a.status!==2||won||hypot(a.x-person.x,a.z-person.z)>1.41)return
      // Underarm pass from your partner. The same simulated apple can
      // bounce, roll down the hill, or land straight in the player's basket.
      const t=clip(distance(a)*.144,.48,1.11)
      a.status=1;a.release=g.time
      a.y=person.y+.89;a.damp=0
      a.vy=(p.y+.89-a.y)/t+4.905*t
      a.vx=(p.x-a.x)/t;a.vz=(p.z-a.z)/t
      g.sound('toss',person.x,person.z,.71)
    }
    const play=begin({post,fallen,pass,id:'windfall',title:site.name,brief:{title:site.name,stat:'0 / 6'},tick,freeze:false,noJump:false,
      controls(){
        const next=nearby()
        const close=next&&distance(next)<4.2
        const primary=won?act('Pack up','accept',done):close?act('Shake tree','leaf',()=>shake(next)):
          act(next?'Next tree':'Find fruit','arrow',()=>{
            const a=next||pile.find(q=>q.status===2)
            if(a){g.fx?.('stars',a.x,a.y+.4,a.z);g.sound('rustle',a.x,a.z,.8)}
          })
        controls(primary)
      },dispose(){
        drop(load);drop(shadows);live=false;restore()
      }})
    if(!play){drop(load);drop(shadows);return}
    live=true;restore()
    const n=nearby()
    shake(n)
  }
  function outside(){
    if(!trees.length||distance(site)>24)return
    const n=nearby()
    const goal=distance(site)<4.1?site:n
    offerAt(goal,act('Pick apples','food',start),null,18,4.32)
  }
  function update(){
    const d=hypot(c.position.x-site.x,c.position.z-site.z)
    if(!(root.visible=d<126))return
    if(leaves)leaves.visible=d<84
    for(const a of pile)if(a.status===0)a.body.visible=d<39
    for(const t of trees)if(t.sign)t.sign.visible=d<32
  }
  return {outside,update,start,trees,pile}
}
