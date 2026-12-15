// Branta canadensis, modelled in metres. Each row of joints is a single
// instanced draw shared between every flock on the island.
import * as T from '../vendor/three.module.js'

const {sin,cos,max,min,abs,PI}=Math, TAU=2*PI
export function sculpt(){
  const vertices=[],normals=[],colors=[],faces=[]
  function append(geometry,colour,x,y,z,a,b,c,rx,ry,rz){
    const transform=new T.Matrix4().compose(new T.Vector3(x,y,z),
      new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(a,b,c))
    const rgb=new T.Color(colour)
    geometry.applyMatrix4(transform)
    const offset=vertices.length/3
    const {position,normal}=geometry.attributes
    vertices.push(...position.array)
    normals.push(...normal.array)
    for(let i=0;i<position.count;i++)colors.push(rgb.r,rgb.g,rgb.b)
    for(const i of geometry.index.array)faces.push(i+offset)
    geometry.dispose()
  }
  return {
    oval(colour,x,y,z,a,b,c,rx=0,ry=0,rz=0,res=8){
      append(new T.SphereGeometry(1,res,max(4,Math.ceil(res*.57))),colour,x,y,z,a,b,c,rx,ry,rz)
    },
    box(colour,x,y,z,a,b,c,rx=0,ry=0,rz=0){append(new T.BoxGeometry(),colour,x,y,z,a,b,c,rx,ry,rz)},
    curve(colour,nodes,radius){
      const path=new T.CatmullRomCurve3(nodes.map(p=>new T.Vector3(...p)))
      append(new T.TubeGeometry(path,9,radius,10,false),colour,0,0,0,1,1,1,0,0,0)
    },
    finish(){
      const geometry=new T.BufferGeometry()
      for(const [name,values] of [['position',vertices],['normal',normals],['color',colors]]){
        geometry.setAttribute(name,new T.Float32BufferAttribute(values,3))
      }
      geometry.setIndex(faces)
      return geometry
    }
  }
}
const ink=0x191a20, dark=0x252028, cream=0xfff7df, gold=0xffbc32
function body(){
  const m=sculpt(),{oval,box}=m
  oval(dark,0,.044,.282,.117,.041,.169,-.22,0,0,12)
  oval(cream,0,-.024,.178,.153,.127,.189,-.12,0,0,12)
  oval(0xc79e79,0,.008,-.011,.188,.175,.329,-.063,0,0,16)
  oval(0xf0deba,0,-.048,-.019,.172,.132,.293,.08,0,0,12)
  oval(0x927059,0,.068,.004,.166,.126,.309,-.021,0,0,12)
  oval(ink,0,.105,-.181,.102,.101,.103,-.24,0,0,12)
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      oval(0x4b3f38,side*(.037+i*.024),.102,.217,.04,.02,.175-.012*i,-.06,-side*.09,0)
    }
  }
  return m.finish()
}
function wing(side){
  const {oval,finish}=sculpt()
  for(let i=0;i<6;i++){
    const scale=1-i*.075
    oval(i%2?0x353038:0x443937,side*(.102-i*.008),-.035+i*.022,.20,.021,.031,.199*scale,-.04,-side*.29)
  }
  oval(0x675244,side*.071,.012,.077,.070,.127,.247,-.02,-side*.12,-side*.31,14)
  for(let i=0;i<4;i++){
    const x=side*(.13-i*.005),y=-.054+i*.041
    oval(0xb29773,x,y,.123,.014,.029,.104,-.19,-side*.29,0)
    oval(0x795e49,x+side*.001,y,.105,.015,.027,.104,-.19,-side*.29,0)
  }
  for(let i=0;i<3;i++){
    const x=side*(.139-abs(i-1)*.012),y=-.043+i*.05
    oval(0x9d8067,x,y,.029,.015,.025,.083,-.19,-side*.048)
    oval(i===2?0x89705a:0x715442,x+side*.001,y,.015,.016,.023,.082,-.19,-side*.048)
  }
  return finish()
}
function ankle(){
  const {oval,finish}=sculpt()
  oval(0x383235,0,-.051,-.004,.015,.073,.015,-.19)
  oval(ink,0,-.119,-.01,.04,.015,.063)
  for(let i=-1;i<=1;i++)oval(dark,.027*i,-.12,-.048,.018,.012,.048,0,-.26*i)
  return finish()
}
function head(alert=false){
  const {oval,curve,finish}=sculpt()
  if(!alert)curve(ink,[[0,0,0],[0,.129,-.018],[0,.266,.004],[0,.35,-.012],[0,.39,-.054]],.047)
  oval(ink,0,.391,-.062,.074,.076,.106,-.033,0,0,14)
  for(const s of [-1,1]){
    oval(cream,s*.048,.37,-.022,.028,.043,.055,-.35,-s*.11,0,12)
    oval(cream,s*.029,.343,-.044,.024,.027,.059,.42,.2*s)
    oval(0x9a7352,s*.065,.408,-.105,.009,.014,.014)
    oval(0x15131a,s*.068,.409,-.104,.009,.012,.012)
    oval(cream,s*.076,.413,-.108,.003,.004,.004)
  }
  oval(cream,0,.331,-.062,.036,.021,.051,.31)
  oval(0x343038,0,.39,-.173,.042,.022,.078,-.18,0,0,12)
  if(!alert)oval(0x12131b,0,.373,-.179,.037,.012,.065,-.15)
  else oval(0xb75941,0,.377,-.189,.032,.009,.046,-.15)
  for(const s of [-1,1])oval(0x171721,s*.026,.4,-.18,.005,.005,.011)
  const mesh=finish()
  if(alert)mesh.translate(0,-.391,.062)
  return mesh
}
function displayNeck(){
  const m=sculpt()
  m.curve(ink,[[0,0,0],[0,.116,-.019],[0,.217,.012],[0,.331,.024],[0,.391,-.039]],.048)
  return m.finish()
}
function displayBill(){
  const m=sculpt()
  m.oval(0x141219,0,-.004,-.053,.037,.013,.071,-.15)
  m.oval(0xcc6751,0,.004,-.069,.026,.012,.051,-.079)
  return m.finish()
}
// Extended brown coverts over a dark fingered fan. The white rump and
// soot-black tips are particularly clear from behind a departing bird.
function fan(s){
  const m=sculpt()
  for(let i=0;i<11;i++){
    const k=i/10
    m.oval(i%2?0x312c32:0x201f26,(.648+.055*sin(k*3.14))*s,.167-.013*cos(i*.76),-.096+.391*k,
      .317-.136*k,.021,.052,-.227,-s*(k-.349)*.311,s*(.041-.112*k),8)
  }
  for(let i=0;i<8;i++){
    const x=.128+i*.049
    m.oval(i%2?0x594e4b:0x69625b,x*s,x*.326,.169,.061,.021,.212,.117,s*.077,s*.34)
  }
  m.oval(0x765a43,s*.269,.111,.035,.399,.044,.197,.063,0,s*.327,10)
  m.oval(0x9d7960,s*.347,.16,.017,.343,.042,.134,.127,0,s*.235,10)
  for(let i=0;i<8;i++){
    const x=.11+i*.065,h=.116+.256*x
    m.oval(0x55463b,x*s,h,.112,.043,.014,.084,.276,0,.231*s)
    m.oval(0xad8a63,x*s,h+.012,.094,.044,.014,.077,.241,0,.23*s)
  }
  return m.finish()
}
function cap(){
  const {oval,curve,box,finish}=sculpt()
  oval(0x182034,0,.458,-.047,.087,.052,.088,.13)
  box(0x222c43,0,.49,-.055,.222,.019,.222,.12,.58,.08)
  oval(gold,0,.502,-.055,.013,.008,.013)
  curve(gold,[[0,.502,-.055],[.08,.51,-.08],[.145,.517,-.093],[.15,.464,-.099]],.005)
  oval(gold,.15,.445,-.10,.012,.031,.012)
  return finish()
}
const position=new T.Vector3(),rotation=new T.Quaternion(),angles=new T.Euler(),scale=new T.Vector3()
function pose(m,x,y,z,rx=0,ry=0,rz=0,size=1){
  rotation.setFromEuler(angles.set(rx,ry,rz,'YXZ'))
  return m.compose(position.set(x,y,z),rotation,scale.setScalar(size))
}
export function plumage(scene,count){
  const root=new T.Group()
  root.name='Bellwether • Senate'
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.87})
  const ringMat=new T.MeshBasicMaterial({color:0xd5f4ef,transparent:true,opacity:.45,depthWrite:false,side:T.DoubleSide})
  function add(geometry,name,mat=material){
    const m=new T.InstancedMesh(geometry,mat,count)
    m.name='Goose '+name
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.frustumCulled=false
    m.castShadow=mat===material
    m.receiveShadow=m.castShadow
    m.count=0
    root.add(m)
    return m
  }
  const torso=add(body(),'body'),face=add(head(),'neck & head'),hat=add(cap(),'mortarboard')
  const left=add(wing(-1),'left wing'),right=add(wing(1),'right wing')
  const flipper=ankle(),a=add(flipper,'leg 1'),b=add(flipper,'leg 2')
  const ripple=add(new T.RingGeometry(.94,1,30).rotateX(-PI/2),'wake',ringMat)
  let neckUp,headUp,bill,primaries
  function threat(n,time,cycle,moving){
    if(!primaries){
      neckUp=add(displayNeck(),'neck')
      headUp=add(head(true),'watch')
      bill=add(displayBill(),'call')
      primaries=[add(fan(-1),'outer left'),add(fan(1),'outer right')]
    }
    const k=n.flare,pulse=n.peck||0
    const pitch=-.143-k*1.109-.213*pulse+n.honk*.173-.088*moving*sin(cycle)
    const gaze=n.glance*.483
    part(neckUp,0,.116,-.222,pitch,-gaze)
    const front=.039*cos(pitch)-.391*sin(pitch)
    const y=.116+.391*cos(pitch)+.039*sin(pitch)
    const x=front*sin(gaze),z=-.222-front*cos(gaze)
    const tilt=.317*k+.113*pulse+.381*n.honk
    part(headUp,x,y,z,tilt,-n.glance,.086*cos(11*time))
    const gap=.073+.52*n.honk+.26*pulse
    part(bill,x+.062*sin(n.glance),y-.009+.062*sin(tilt),z-.062*cos(n.glance),tilt-gap,-n.glance)
    const span=min(1,k*1.49)
    for(let i=0;i<2;i++){
      const s=i*2-1,a=.36+.26*k+.317*sin(time*(n.index?11:24)+n.phase+s*.08)
      const open=span*(.82+.18*cos(time*6.93))
      pose(work,s*.083,.076,-.103,0,-s*(1.31-1.086*open),s*a)
      work.scale(scale.set(.32+.68*open,1,.524+.476*open))
      primaries[i].setMatrixAt(primaries[i].count++,work.premultiply(base))
    }
  }
  scene.add(root)
  const base=new T.Matrix4(),work=new T.Matrix4()
  function part(mesh,x,y,z,rx,ry,rz){
    mesh.setMatrixAt(mesh.count++,pose(work,x,y,z,rx,ry,rz).premultiply(base))
  }
  function clear(){for(const m of root.children)m.count=0}
  function show(n,time){
    const cycle=n.stride||0,moving=min(1,n.speed*1.2),drift=sin(n.phase+time*2)
    const {swim,size}=n,flap=n.flap*(.61+.39*sin(28*time+n.phase))
    const bob=swim?.013*drift:.017*moving*abs(sin(cycle))
    const waddle=swim?.04*drift:.091*moving*cos(cycle)
    const tall=(swim?.075:.288)+bob-.131*(n.sit||0)
    const heave=min(1,(n.lift||0)*2.5)*.035*sin(time*14.5+n.phase*3+.9)
    pose(base,n.x,n.y+tall*size+(n.lift||0)-heave,n.z,.017*drift,-n.yaw,waddle,size)
    torso.setMatrixAt(torso.count++,base)
    if(n.flare>.089)threat(n,time,cycle,moving)
    else{
      // Aloft, full wingbeats: long strokes through the horizontal, the
      // tips sweeping slightly forward on the downstroke.
      const air=min(1,(n.lift||0)*2.5),stroke=time*14.5+n.phase*3
      const beat=sin(stroke),sweep=cos(stroke)
      const wz=flap*1.88*(1-air)+(1.55+.85*beat)*air
      const wy=flap*.88*(1-air)+(.22-.2*sweep)*air
      part(left,-.068,.03,-.025,0,-wy,-wz)
      part(right,.068,.03,-.025,0,wy,wz)
      const neck=-.25+.075*drift-.036*moving*sin(cycle)-n.graze*2.11+n.honk*.54
      part(face,0,.116,-.222,neck,-n.glance)
      if(n.dean)hat.setMatrixAt(hat.count++,work)
    }
    if(!swim){
      const step=.61*sin(cycle)*moving*(1-min(1,(n.lift||0)*3))
      part(a,-.071,-.15,-.024,step)
      part(b,.071,-.15,-.024,-step)
    }else{
      const r=.4+((time*.3+n.phase)%1)*.28
      ripple.setMatrixAt(ripple.count++,pose(work,n.x,n.y+.012,n.z,0,-n.yaw,0,r*size))
    }
  }
  function flush(){
    for(const m of root.children){
      m.visible=!!m.count
      if(m.visible)m.instanceMatrix.needsUpdate=true
    }
  }
  return {clear,show,flush,root}
}
