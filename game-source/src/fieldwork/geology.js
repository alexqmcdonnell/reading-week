// Every specimen owns a local rotation. Turning a vein away actually
// hides it behind the basalt. The gold pin stays on the rim like a compass.
import * as T from '../vendor/three.module.js'
import {cs as C,group,put,model,plastic,paper,clip,mix,tau,PI,sin,cos,smooth,hypot,abs,min,max} from './art.js'
import {study,paint,script,circle} from './case.js'
import {sign} from './field.js'
import {workbench,lightTable} from '../fauna/workbench.js'
import {cue} from '../fauna/keepers.js'
const stones={
  geology:['Amethyst',0x61339c,0xd2aaff,0x493744,0xd7ced0],
  granite:['Smoky quartz',0x6f473b,0xfbd6aa,0x775c55,0xefd0b5],
  cottage8:['Lake agate',0xa92e25,0xffbb91,0x815648,0xf7e4b3],
  outcrop:['Green fluorite',0x16866d,0xbaf9d3,0x315152,0xd7e1c5]
}
function cutGeode(ctx,s){
  const mineral=stones[s.building||s.id]||stones.geology
  const [name,tint,bright,rind,edge]=mineral
  const bronze=0xd0a26a
  const tone=0x445b5e,crew=workbench(ctx,s,tone)
  return study(ctx,s,{title:'Inside the Shield',no:'ROCKS',rim:0x4d3933,base:0x1e3445,tone,ink:bronze,design:crew.card,
    verb:'Polish',icon:'pick',hint:'Turn the gold fleck to the centre'},({root,sound,brief,win,miss,rng})=>{
    const pivot=group(root,0,-.445,.09)
    const stone=group(pivot)
    const face=[],crystals=[]
    const vectors=[[.43,.31,.851],[-.87,.37,.28],[.51,-.77,-.38]]
    const radius=1.932
    const rock=put(stone,new T.IcosahedronGeometry(radius,2),plastic(rind,{flatShading:true,roughness:.75}))
    const speckle=model(stone,m=>{
      for(let i=0;i<145;i++){
        const a=rng()*tau,b=(rng()-.5)*PI
        const x=cos(a)*cos(b)*1.91,y=sin(b)*1.91,z=sin(a)*cos(b)*1.91
        m.oval(x,y,z,.039+rng()*.061,.064,.057,i%4?edge:C.ink,5,3)
      }
      for(let i=0;i<34;i++){
        const a=i*tau/34
        m.oval(cos(a)*1.883,sin(a*2)*.36,sin(a)*1.883,.154,.134,.164,edge,6,3)
      }
    })
    const lamp=lightTable(pivot,crew)
    const circleOuter=circle(pivot,0,0,.033,2.734,bronze,2.704)
    const target=circle(pivot,0,0,2.25,.687,C.paper,.649)
    paint(root,0,0,9.88,5.26,c=>{
      for(let i=0;i<2;i++){
        const x=(i?1:-1)*3.76
        script(c,i?'ROLL':'TURN',x,-.341,.283,bronze,'900','sans-serif')
        script(c,i?'↑   ↓':'←    →',x,-.811,.416,C.paper,'bold','sans-serif')
      }
    },.08)
    for(let i=0;i<3;i++){
      const gem=group(stone)
      const base=new T.Vector3(...vectors[i]).normalize()
      gem.position.copy(base).multiplyScalar(1.943)
      gem.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),base)
      const piece=model(gem,m=>{
        for(let j=0;j<5;j++){
          m.at((rng()-.51)*.46,(rng()-.5)*.3,.053,[0,0,rng()*tau],()=>{
            m.oval(0,0,0,.239,.156,.133,j%2?C.gold:0xf1ba29,6,3)
          })
        }
      },paper(0xffffff,{vertexColors:true}))
      const ring=circle(gem,0,0,.112,.409,C.paper,.372)
      face.push({gem,ring,piece,base})
    }
    const prize=group(pivot)
    prize.visible=false
    model(prize,m=>{
      m.oval(0,0,.16,1.928,1.78,.633,rind,14)
      m.oval(0,0,.34,1.783,1.655,.632,edge,18)
      m.oval(0,0,.47,1.527,1.419,.507,tint,17)
      if(s.building==='cottage8'){
        // A water-worn slice. The red bands follow a wandering centre.
        const strata=[edge,tint,rind,bright,edge,bright,tint,rind,edge,tint,bright]
        for(let i=0;i<strata.length;i++){
          const r=(strata.length-i)/strata.length
          m.oval(.157*cos(i*.814),.06*sin(i*1.34),.941+i*.043,r*1.381,r*1.265,.097,strata[i],27,5,2.411)
        }
        return
      }
      for(let i=0;i<38;i++){
        const a=i*2.414,r=1.385*min(1,.25+i/30)
        const x=r*cos(a),y=r*sin(a),z=.804-.25*r
        const h=.647+rng()*.47
        const colour=new T.Color(tint).lerp(new T.Color(bright),rng()*.414)
        const axis=[x*.27,y*.29,h]
        const tip=[x+axis[0],y+axis[1],z+h]
        if(s.id==='outcrop'){
          // Fluorite is cubic. Quartz and amethyst form six-sided prisms.
          const width=.421+rng()*.273
          m.at(x,y,z+h*.45,[.379*sin(i),.381*cos(i),.451*i],()=>{
            m.block(0,0,0,width,width,width,colour,.054,8,6)
            if(i%2)m.block(.083,.114,.26,width*.534,width*.534,width*.534,i%5?0x63d3ad:bright,.037,8,6)
          })
        }else{
          m.rod([x,y,z],tip,.223,colour,6,.184)
          m.rod(tip,[tip[0]+axis[0]*.23,tip[1]+axis[1]*.23,tip[2]+.264],.184,bright,6,0)
        }
      }
    },plastic(0xffffff,{vertexColors:true,roughness:.29,metalness:.13,flatShading:true}))
    const label=paint(prize,0,-2.432,4.9,.652,c=>script(c,name,0,0,.384,bright,'italic bold'),.61)
    const spin=new T.Quaternion(),aim=new T.Vector3(),turn=new T.Vector3()
    let active=0,ok=false,finish=-1
    function current(){
      for(let i=0;i<3;i++)face[i].gem.visible=active===i
      brief.stat=active+' / 3'
    }
    current()
    return {aim,get aligned(){return ok},get index(){return active},
      step(dt,u,v,t){
        const r=hypot(u,v)
        if(r>.005){
          spin.setFromAxisAngle(turn.set(-v/r,u/r,0),dt*min(1,r)*1.861)
          stone.quaternion.premultiply(spin).normalize()
        }
        const f=face[active]
        aim.copy(f.base).applyQuaternion(stone.quaternion)
        ok=aim.z>.944
        lamp.focus(aim,dt,t,ok)
        f.ring.scale.setScalar(1+.17*cos(4.3*t))
        target.material.color.setHex(ok?0x9dff84:0xfff9ea)
      },
      animate(dt,t){
        if(active===3){
          stone.scale.setScalar(max(.001,stone.scale.x*(1-dt*11)))
          prize.visible=true
          prize.scale.setScalar(mix(prize.scale.x,1,clip(dt*8)))
          prize.rotation.y=.33*sin(t*3.44)
        }
      },
      use(){
        if(!ok){miss();return}
        active++;ok=false;sound('chink',.86);current()
        if(active===3){
          lamp.off();target.visible=false
          prize.scale.setScalar(.045)
          crew.finish('Held the lamp while I polished '+name.toLowerCase()+'.')
          win(name,s.id,'wild',54,6)
        }
      }
    }
  })
}
// The mineral garden presents the same four samples as the cutting
// tables. Keep the books and boards low so the path beyond stays in view.
function specimen(m,name,bed,salt,record){
  const [,tint,bright,rind,edge]=stones[name]
  const seam=.187+.076*cos(salt*3.63)
  m.at(0,0,0,[0,.447*salt,0],()=>{
    m.section(0,0,0,bed,[[-.21,.526,.411],[seam-.026,.543,.447,-.016,.011],
      [seam,.526,.432,-.016,.018,1,edge],[seam+.018,.539,.439,-.019,.012,1,rind],
      [.338,.493,.413,-.018,-.051],[.523,.418,.358,.041,-.041,1,bed],
      [.571,.391,.307,.042,.021],[.581,0,0]],7+salt%2,2.81)
    for(let j=0;j<7;j++){
      const a=2.37*j+salt,r=.401+.147*(1+sin(a)),h=.089+r*.193*abs(cos(j))
      m.oval(r*cos(a),.024,r*sin(a),h,h*.836,h*.716,j%3?rind:bed,5,3)
    }
  })
  record.start=m.v.length
  m.at(0,.548,.129,[.572,.057,salt*.034],()=>{
    const lake=name==='cottage8'
    const bands=lake?[rind,edge,tint,edge,bright,tint,edge,rind,tint,bright]:[rind,edge,tint]
    bands.forEach((col,j)=>{
      const t=1-j/bands.length
      m.oval(.016*sin(j),.017*j,.009*cos(j*4),t*.424,.064,t*.33,col,lake?14:10,4,2.4)
    })
    if(lake)return
    for(let j=0;j<14;j++){
      const a=2.394*j+salt,t=Math.sqrt(j/14),x=.274*cos(a)*t,z=.211*sin(a)*t
      const h=.197+.098*sin(j*2.774+salt)+.071*(1-t)
      m.at(x,.078,z,[.353*z,.319*j,-x*1.67],()=>{
        if(name==='outcrop'){
          const w=.127+.057*(1-t)
          m.block(0,.21*h,0,w,w,w,j%3?tint:bright,.012,8,6)
          m.block(.016,.339*h,.032,w*.66,w*.67,w*.64,j%3?0x65d1ad:0x168b89,.012,8,6)
        }else m.section(0,0,0,tint,[[-.081,.066,.067],[.018,.069,.062],
          [.73*h,.061,.064,0,0,1,j%4?tint:edge],[h,0,0,.011,-.019,1,bright]],6)
      })
    }
  })
  record.end=m.v.length
  m.at(.024,.184,.527,[-.431,0,.044],()=>{
    m.block(0,0,0,.258,.137,.036,0x264c45)
    m.block(0,0,.019,.241,.122,.011,C.brass)
    for(let j=0;j<salt;j++)m.oval(.041*(j-(salt-1)*.5),0,.026,.013,.012,.007,C.ink,6,3)
  })
}
export function geology(ctx){
  const {offerAt,act,g,w,p,spots}=ctx
  const site=spots.outcrop
  const exhibit=group(g.scene,site.x,site.y,site.z)
  exhibit.name='The Specimen Garden'
  const specimens=[
   ['cottage8',-2.479,-.081,.516,0xb06736],
   ['geology',-2.674,-2.736,.432,0x60414b],
   ['outcrop',1.214,-2.064,-.319,0x375354],
   ['granite',2.347,-.297,-.716,0x845731]
  ]
  const records=[]
  // Room for a lab partner against the north bed. Leave the public
  // side of the table clear, especially the four approach lanes.
  const volunteer={id:'rock-club',name:'Nia Pascal',seed:29,role:'Rock club',pose:'talk',
    landmark:site,yaw:-1.77,x:site.x+1.217,z:site.z-.713,
    dialogue:'You turn the stone. I’ll hold the lamp.'}
  const x0=-1.348,z0=-1.494,yaw=.141,tilt=-.763
  const h=w.height(site.x+x0,site.z+z0)-site.y
  const garden=model(exhibit,m=>{
    for(const [i,[name,x,z,a,col]] of specimens.entries()){
      const y=w.height(site.x+x,site.z+z)-site.y
      const rock=name==='outcrop'?site:w.byId.get(name)?.stations?.find(s=>s.kind==='rock')
      const sample={x:site.x+x,y,z:site.z+z,name,rock,raw:false}
      records.push(sample)
      m.at(x,y,z,[0,a,0],()=>specimen(m,name,col,i+1,sample))
      w.disc(site.x+x,site.z+z,.481,site.y+y-.126,site.y+y+.821,'geode')
    }
    m.at(x0,h,z0,[0,yaw,0],()=>{
      for(const x of [-.551,.551]){
        m.block(x,.281,0,.146,.926,.135,C.cedar)
        m.block(x,.073,0,.187,.217,.188,C.green)
      }
      m.at(0,.737,0,[tilt,0,0],()=>{
        m.block(0,0,0,1.718,.729,.109,C.green,.025)
        for(const i of [-1,1])for(const j of [-1,1])
          m.oval(i*.806,j*.321,.061,.021,.021,.013,C.brass,7,3)
      })
    })
  },plastic(0xffffff,{vertexColors:true,roughness:.523,flatShading:true}))
  garden.receiveShadow=garden.castShadow=true
  w.box(site.x+x0,site.z+z0,1.611,.461,yaw,site.y+h-.083,site.y+h+1.013,'garden')
  if(w.lifeSlots&&w.clear(volunteer.x,volunteer.z,.388)&&!w.lifeSlots.some(s=>s.id===volunteer.id))
    w.lifeSlots.push(volunteer)
  const card=sign(exhibit,'Rock Club','Tillman • Fieldwork',x0+.046*sin(yaw),h+.783,z0+.046*cos(yaw),0,C.green,1)
  card.rotation.set(tilt,yaw,0,'YXZ')
  function start(s){return act(s===site?'Polish fluorite':'Polish a geode','pick',()=>cutGeode(ctx,s))}
  // A tray of dull chips becomes a permanent display as its owner
  // works at the club's four tables. The whole exhibit stays one mesh.
  const {position,color}=garden.geometry.attributes
  function finish(n){
    if(!n.rock)return
    const raw=!ctx.entries[n.rock.id]
    if(raw===n.raw)return
    n.raw=raw
    for(let i=n.start;i<n.end;i+=3){
      const j=i+1,y=n.y+.531
      position.array[j]=y+(position.array[j]-y)*(raw?.45:1/.45)
      for(let k=i;k<=i+2;k++)color.array[k]=raw?color.array[k]*.531+1246:
       clip((color.array[k]-1246)/.531,0,65535)
    }
    position.needsUpdate=color.needsUpdate=true
  }
  function mapSample(){
    let best=1.714,choose=null
    for(const q of records){
      if(!q.rock||q.rock===site||ctx.entries[q.rock.id])continue
      const d=hypot(q.x-p.x,q.z-p.z)
      if(d<best){choose=q;best=d}
    }
    if(!choose)return
    const {x,y,z,id}=choose.rock,name=stones[choose.name][0]
    return act('Find '+name.toLowerCase(),'map',()=>g.navigate({x,y,z,id,name}))
  }
  for(const [key,[name]] of Object.entries(stones)){
    const location=key==='outcrop'?site.name:w.byId.get(key)?.name||'Rock Club'
    ctx.page(key==='outcrop'?key:key+'-rock',name,'Collected at '+location+'.','pick')
  }
  let keeper,lean=0
  return {
    outside(){
      if(hypot(site.x-p.x,site.z-p.z)>4.71)return
      const route=mapSample()
      offerAt(site,start(site),route,16,route?4.71:3.26)
    },
    inside(s){if(s.kind==='rock')offerAt(s,start(s))},
    update(){
      exhibit.visible=hypot(g.camera.position.x-site.x,g.camera.position.z-site.z)<82
      if(exhibit.visible)for(const s of records)finish(s)
      if(!exhibit.visible||g.activity||!g.life?.locals||g.time<lean)return
      keeper??=g.life.locals.find(n=>n.slot===volunteer)
      lean=g.time+3.44
      if(!keeper||keeper.speaking>g.time)return
      const n=records[Math.floor(g.time/3.44)%records.length]
      cue(g,keeper,n,n.raw?'point':'think',1.831)
    }
  }
}
