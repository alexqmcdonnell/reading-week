import * as T from '../vendor/three.module.js'
import {Template} from '../actors/sculpt.js'
import {headphones,wear} from './phones.js'
import {clamp,mix,smooth} from '../shore.js'
const {sin,cos,hypot,PI,max}=Math,tau=2*PI
const ink=0x13273a,pine=0x205b55,scarlet=0xbd3128,mustard=0xe69439,cream=0xffe8ac,
 gold=0xffbf3c,steel=0xa5b3a1,wood=0x96542e,black=0x291b23,lake=0x318588
export const position={x:290.18,z:228.795}
const tableTop=.864
const yaw=-PI*.5
const places=[-.374,.374]
const label={x:0,y:1.435,z:-.343}
export const rae={x:291.53,z:227.546,yaw:-2.004}
export function reserve(w){
  if(!w.lifeSlots||!w.byId?.get('pavilion'))return
  if(w.lifeSlots.some(q=>q.id==='aircheck-76'))return
  const {x,z}=position
  for(const [dx,dz,r,h] of [[0,0,.547,1.688],[.089,1.056,.311,1.022],[.089,-1.056,.311,1.022]]){
    const y=w.height(x+dx,z+dz)
    w.disc?.(x+dx,z+dz,r,y-.12,y+h,'soft')
  }
  w.lifeSlots.push({id:'aircheck-76',name:'Rae Bell',seed:18,role:'Radio archivist',pose:'listen',
    ...rae,dialogue:'Radio Loon asked everyone to dance. One person came.'})
}
function geometry(a){
  const b=a.finish()
  for(const id of ['skinWeight','skinIndex','uv'])b.deleteAttribute(id)
  return b
}
function chair(a,col){
  // Folding canteen chairs. One repaired with the wrong colour slat.
  for(const s of [-1,1]){
    const x=s*.232
    a.pipe([[x,-.087,-.296],[x,.437,.16],[x,.502,.203],[x,.904,.29],[x,.967,.294]],.021,steel,6)
    a.rod([x,.437,-.235],[x,-.067,.271],.021,ink,6)
    a.oval(x,.225,0,.037,.037,.034,mustard,6)
  }
  a.rod([-.225,.127,-.121],[.225,.127,-.121],.018,steel)
  a.block(0,.464,0,.492,.047,.517,col,.017,8)
  for(let k=0;k<3;k++){
    const c=k===1&&col===lake?mustard:col
    a.at(0,.703+k*.102,.233+k*.024,[-.199,0,0],
      ()=>a.block(0,0,0,.553,.093,.051,c,.016,8))
  }
}
function deck(a){
  a.block(0,.069,0,.521,.143,.343,wood,.021,8)
  a.block(0,.124,.006,.489,.046,.322,ink,.015,8)
  a.block(0,.184,-.015,.481,.099,.243,cream,.016,8)
  a.block(0,.163,.122,.489,.057,.093,ink,.012,8)
  for(let k=-2;k<=2;k++)a.block(k*.063,.194,.13,.053,.021,.053,k===-2?scarlet:steel,.007,8)
  for(const s of [-1,1]){
    a.section(s*.12,.221,-.017,black,[[0,.089],[.041,.089],[.042,0]],18)
    a.rod([s*.186,.087,.167],[s*.186,.087,.204],.03,ink,10,.031,true)
    a.rod([s*.186,.093,.202],[s*.186,.107,.202],.005,gold,5)
    a.block(s*.063,.085,.171,.101,.054,.011,black,.007,8)
    a.block(s*.063,.085,.178,.083,.041,.006,cream,.007,8)
    a.rod([s*.068,.07,.183],[s*.051,.101,.183],.002,ink)
  }
  a.rod([-.118,.243,.074],[.112,.243,.074],.006,black)
}
function spools(mat){
  const a=new Template(0,false)
  a.section(0,0,0,gold,[[.03,.096],[.049,.096],[.05,.087]],18)
  a.section(0,0,0,cream,[[.044,.024],[.063,.024],[.065,0]],9)
  for(let j=0;j<3;j++){
    const t=tau*j/3
    a.at(0,.047,0,[0,t,0],()=>{
      a.block(0,0,.049,.028,.007,.067,j?cream:scarlet,.004,5)
    })
  }
  const mesh=new T.InstancedMesh(geometry(a),mat,2)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const pose=new T.Object3D()
  let angle=0
  function wind(dt){
    angle+=dt
    for(let i=0;i<2;i++){
      pose.position.set(i?.12:-.12,tableTop+.22,-.078)
      pose.rotation.y=i?-angle:-1.3*angle
      pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix)
    }
    mesh.instanceMatrix.needsUpdate=true
  }
  wind(0)
  return {mesh,wind}
}
function table(w,h){
  const a=new Template(0,false),floor=(u,v)=>w.height(position.x-v,position.z+u)-h
  for(let i=0;i<4;i++){
    const t=PI*.25+i*PI*.5,x=.35*cos(t),z=.35*sin(t)
    a.rod([x,floor(x,z)-.092,z],[x*.825,.811,z*.825],.036,pine)
    a.rod([x,.089,z],[-x,.076,-z],.018,steel)
  }
  a.section(0,tableTop,0,wood,[[-.089,.005],[-.087,.575],[-.043,.591],[-.014,.607],[0,.6]],24)
  a.section(0,tableTop,0,mustard,[[-.065,.616],[-.035,.619],[-.015,.612],[.001,.591],[.003,.001]],24)
  a.section(0,tableTop,0,cream,[[-.045,.62],[-.033,.621]],25)
  for(const side of [-1,1]){
    const x=1.056*side,z=-.089
    a.at(x,floor(x,z),z,[0,PI*.5*side+.179*side,0],()=>chair(a,side>0?lake:scarlet))
    const u=side*.374
    a.section(u,tableTop,.143,ink,[[0,.101],[.027,.101],[.03,.015]],12)
    a.rod([u,tableTop,.143],[u,tableTop+.387,.143],.016,ink)
    a.rod([u,tableTop+.391,.046],[u,tableTop+.391,.189],.021,wood,8,.021,true)
    const coil=[]
    for(let k=0;k<=23;k++){
      const t=k/23
      coil.push([side*(.236+.166*t+.015*sin(t*5*tau)),tableTop+.018+.031*t,.196+.129*t+.018*cos(t*5*tau)])
    }
    a.pipe(coil,.006,ink,4)
    a.rod(coil.at(-1),[side*.429,tableTop+.043,.371],.012,brass,6)
  }
  // The front postcard is from the original dance. Uneven punched
  // holes, two yellow clips and the envelope propping it up on the wood.
  for(const side of [-1,1]){
    a.rod([side*.247,.859,-.375],[side*.247,label.y+.178,-.375],.013,wood)
    a.block(side*.247,label.y+.207,-.325,.042,.052,.031,gold,.007)
  }
  a.block(0,label.y,-.362,.789,.491,.021,ink,.012,8)
  a.at(0,tableTop,-.061,null,()=>deck(a))
  return geometry(a)
}
const brass=0xe9a143
function contact(w,y){
  // The lawn falls away under the card table. The feet and folding
  // chairs sit in three feathered pools of contact shade on the slope.
  const v=[],t=[],c=[]
  for(const u of [-1.056,0,1.056]){
    const r=u?.446:.761,z=u?-.089:0
    const vertex=(a,b,alpha)=>{
      v.push(a,w.height(position.x-b,position.z+a)-y+.024,b)
      c.push(.034,.017,.012,alpha)
    }
    const start=v.length/3
    vertex(u,z,.325)
    for(let j=0;j<16;j++){
      const at=start+j*2+1,next=start+(j+1)%16*2+1
      const x=r*cos(j*tau/16),d=r*sin(j*tau/16)
      vertex(u+.586*x,z+.586*d,.264)
      vertex(u+x,z+d,0)
      t.push(start,next,at,at,next,next+1,at,next+1,at+1)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(c,4))
  geo.setIndex(t)
  const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})
  return new T.Mesh(geo,mat)
}
function danceCard(){
  if(!globalThis.document?.createElement)return null
  const page=document.createElement('canvas')
  page.width=480;page.height=300
  const c=page.getContext?.('2d')
  if(!c)return null
  const paper='#ffe4ac',navy='#142d38'
  c.fillStyle=paper;c.fillRect(0,0,480,300)
  c.fillStyle=navy;c.fillRect(12,12,456,276)
  c.save();c.beginPath();c.rect(12,12,456,276);c.clip()
  for(let i=0;i<4;i++){
    c.strokeStyle=['#f3a932','#e2462d','#fa7634','#2d9085'][i];c.lineWidth=16
    c.beginPath();c.moveTo(-8,154+i*17)
    c.bezierCurveTo(81,154+i*17,40,29+i*17,139,29+i*17)
    c.bezierCurveTo(241,29+i*17,203,114+i*17,271,114+i*17)
    c.bezierCurveTo(389,114+i*17,382,27+i*17,503,27+i*17)
    c.stroke()
  }
  c.restore()
  c.fillStyle=paper;c.textAlign='center'
  c.font='bold 57px Graduate, serif'
  c.fillText('1976',130,263,192)
  c.font='61px Yellowtail, serif'
  c.lineWidth=13;c.lineJoin='round';c.strokeStyle=navy
  c.rotate(-.126);c.strokeText('Radio Loon',234,177,304)
  c.fillText('Radio Loon',234,177,304);c.rotate(.126)
  c.strokeStyle=paper;c.lineWidth=9
  for(const [x,y,s] of [[312,248,1],[393,248,.88]]){
    c.beginPath();c.arc(x,y,31*s,PI,tau);c.stroke()
    for(const d of [-1,1])c.fillRect(x+d*29*s-8,y-6,16,26)
  }
  const map=new T.CanvasTexture(page)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const card=new T.Mesh(new T.PlaneGeometry(.77,.48),new T.MeshBasicMaterial({map}))
  card.position.set(label.x,label.y,label.z)
  return card
}
// The first listener took their headphones home. Rae fills the empty
// stand with the tape sleeve, drawn from the steps the player took.
function sleeve(){
  if(!globalThis.document?.createElement)return
  const sheet=document.createElement('canvas')
  sheet.width=360;sheet.height=316
  const c=sheet.getContext?.('2d')
  if(!c)return
  const map=new T.CanvasTexture(sheet)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const mesh=new T.Mesh(new T.PlaneGeometry(.336,.295),new T.MeshBasicMaterial({map,side:T.DoubleSide}))
  mesh.position.set(places[0],tableTop+.211,.219)
  mesh.rotation.set(-.116,0,.042)
  mesh.name='Radio Loon • our last dance'
  let inked
  function draw(path){
    if(inked===path)return
    inked=path
    let x=0,y=0
    const points=[[0,0]]
    for(const d of path){
      x+=(d==='R')-(d==='L');y+=(d==='D')-(d==='U')
      points.push([x,y])
    }
    const bounds=axis=>{
      const values=points.map(q=>q[axis])
      const a=Math.min(...values),b=Math.max(...values)
      return [(a+b)/2,b-a]
    }
    const [u,w]=bounds(0),[v,h]=bounds(1)
    const step=Math.min(123/Math.max(w,1),185/Math.max(h,1))
    c.fillStyle='#ffe5ae';c.fillRect(0,0,360,316)
    c.fillStyle='#132a36';c.fillRect(9,9,342,233)
    for(const side of [-1,1]){
      const colour=side>0?'#59cabb':'#ffaa35'
      c.strokeStyle=colour;c.fillStyle=colour;c.lineWidth=9
      c.beginPath()
      for(const [x,y] of points)c.lineTo(180+side*(82-step*(x-u)),126+step*(y-v))
      c.stroke()
      for(const [x,y] of points){
        c.beginPath();c.arc(180+side*(82-step*(x-u)),126+step*(y-v),10,0,tau);c.fill()
      }
    }
    c.fillStyle='#17263b';c.font='50px Yellowtail, serif'
    c.textAlign='center';c.fillText('Rae  +  You',180,297,311)
    map.needsUpdate=true
  }
  return {mesh,draw}
}
export function reception(g){
  const {x,z}=position,w=g.world,y=w.height(x,z)
  let station,sets=[],heroPair=null,guest=null,guestAt=-1,reels,signed=null
  const fit=new T.Vector3(),aim=new T.Quaternion()
  const near=()=>hypot(g.camera.position.x-x,g.camera.position.z-z)<65
  function make(){
    station=new T.Group();station.name='Radio Loon • the two listeners'
    station.position.set(x,y,z);station.rotation.y=yaw
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.691})
    reels=spools(mat)
    station.add(new T.Mesh(table(w,y),mat),contact(w,y),reels.mesh)
    const card=danceCard()
    if(card)station.add(card)
    g.scene.add(station)
    for(const u of places){
      const mesh=headphones()
      const rest=new T.Vector3(x-.103,y+tableTop+.016,z+u)
      const quat=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw+u*.92)
      sets.push({mesh,rest,quat})
      g.scene.add(mesh)
    }
  }
  function listen(actor){
    if(!actor.slot)return
    actor.slot.onPose=body=>{guest=body;guestAt=g.time}
  }
  function update(fade,dt,onAir){
    const {player:p}=g
    const earned=!!g.profile.gear?.headphones
    if(g.hero&&earned&&!heroPair){
      heroPair=headphones();g.scene.add(heroPair)
    }
    const dressed=earned&&p.mode!=='swim'&&!g.deep?.active
    if(heroPair)heroPair.visible=dressed&&g.hero.root.visible&&wear(heroPair,g.hero)
    if(!station&&!near())return
    if(!station)make()
    const visible=station.visible=near()
    const souvenir=g.profile.records?.['music.onTape']
    const returned=typeof souvenir==='string'&&/^[UDLR]{6,14}$/.test(souvenir)
    if(visible){
      if(returned){
        if(signed===null){
          signed=sleeve()
          if(signed)station.add(signed.mesh)
        }
        signed?.draw(souvenir)
      }
      reels.wind(dt*(onAir?6.24:fade*5.93+(returned?.584:.191)))
    }
    for(const [i,{mesh,rest,quat}] of sets.entries()){
      const hand=i?guestAt===g.time&&guest:g.hero
      mesh.visible=visible&&(i!==0||!returned||!dressed&&fade>.001)
      if(!mesh.visible)continue
      if(fade>.001&&hand&&wear(mesh,hand)){
        // The first time is a loan. Afterwards you bring your own pair.
        if(!i&&dressed){mesh.visible=false;continue}
        fit.copy(mesh.position);aim.copy(mesh.quaternion)
        if(!i&&returned){
          mesh.position.y-=.43*(1-fade)
          mesh.scale.multiplyScalar(fade)
        }else{
          mesh.position.lerpVectors(rest,fit,fade)
          mesh.position.y+=.43*sin(PI*fade)
          mesh.quaternion.slerpQuaternions(quat,aim,fade)
        }
      }else{
        mesh.position.copy(rest)
        mesh.quaternion.copy(quat)
        mesh.scale.setScalar(1)
      }
    }
    guest=null
  }
  return {listen,update}
}
