// Jubilee Hall's instrument makers can see all four chimes from their
// studio. Each one is a little piece of the clock, painted a different
// colour. The four cabochons light in place, even with the sound off.
import * as T from '../vendor/three.module.js'
import {Template,skin} from '../actors/sculpt.js'
import {clamp,mix,smooth} from '../shore.js'
const {sin,cos,PI,max,min,hypot,exp}=Math
const TAU=PI*2
const ink=0x102d34,pine=0x18534d,sea=0x287772,black=0x281922,
  brass=0xd48428,light=0xffbf46,cream=0xffedb5,bronze=0x925526,red=0xd33525
const enamel=[0xce2428,0x146aaf,0x149775,0xe27715]
export const height=2.943
const axle=2.591,arc=2.093
const gems=[-.63,-.21,.21,.63]

function post(a,key){
  const color=enamel[key]
  // A cast socket, a fluted tube and a gilded shoulder.
  a.section(0,0,0,ink,[[-.11,.221],[.034,.221],[.063,.226],[.082,.191],[.116,.181],
    [.176,.163],[.315,.128],[.36,.123],[.378,.137],[.413,.114],[.456,.082],
    [1.149,.075],[1.175,.109],[1.218,.109],[1.278,.071],[1.493,.053]],10)
  a.section(0,.089,0,brass,[[0,.192],[.029,.188],[.031,.183]],10)
  a.section(0,.433,0,pine,[[0,.086],[.032,.094],[.657,.086],[.683,.095]],9)
  a.section(0,.667,0,color,[[0,.104],[.224,.1]],10)
  for(const y of [.662,.887,1.169])a.section(0,y,light,[[0,.111],[.019,.111]],10)
  for(let j=0;j<5;j++){
    const x=.141*cos(TAU*j/5),z=.141*sin(TAU*j/5)
    a.rod([x,.165,z],[x*.819,.342,z*.819],.024,sea,5,.018)
  }
  // The outer scroll is a bicycle rim. Its little brass spoke nipples
  // follow the same radial pattern as the inlaid notes on the dial.
  a.at(0,arc,0,[0,PI*.5,0],()=>{
    a.ring(0,0,0,.644,.055,ink,26,6)
    a.ring(0,0,0,.596,.018,brass,24,5)
    a.ring(0,0,0,.65,.059,color,12,6,PI-.826,1.652)
  })
  for(let j=0;j<10;j++){
    const q=TAU*j/10,u=.64*sin(q),v=arc+.64*cos(q)
    a.oval(u,v,0,.071,.071,.068,brass,6,4)
    if(cos(q)<-.75)continue
    a.oval(u,v,0,.043,.043,.079,cream,6,4)
  }
  for(const side of [-1,1]){
    a.pipe([[0,1.241,0],[.17*side,1.356,0],[.43*side,1.425,0],[.631*side,1.586,0],
      [.707*side,1.866,0],[.684*side,1.985,0],[.631*side,2.057,0]],.029,pine,6)
    a.pipe([[.033*side,1.279,0],[.168*side,1.316,0],[.35*side,1.336,0],
      [.487*side,1.414,0]],.017,brass,5)
    a.at(.483*side,1.411,0,[0,0,-.971*side],()=>{
      a.section(0,0,0,color,[[-.19,.006],[-.021,.072,.036],[.046,.077,.026],[.212,.002]],7)
      a.rod([0,-.131,-.035],[0,.17,-.018],.008,light,4)
      a.rod([0,-.131,.035],[0,.17,.018],.008,light,4)
    })
  }
  a.section(0,2.553,0,brass,[[0,.045],[.045,.07],[.237,.08],[.308,.117],[.367,.078]],9)
  a.rod([-.232,height-.022,0],[.232,height-.022,0],.023,ink,8,.023,true)
  for(const s of [-1,1])a.oval(.232*s,height-.021,0,.036,.039,.037,light,7,4)
  for(const q of gems){
    a.oval(.639*sin(q),arc-.639*cos(q),0,.087,.087,.075,black,7,4)
  }
}
function bell(a,key){
  const color=enamel[key]
  // Roll the lower edge back inside. The hollow mouth and the separate
  // clapper are particularly visible while passing directly underneath.
  a.section(0,0,0,brass,[
    [-.535,.044],[-.601,.21],[-.708,.277],[-.733,.31],[-.765,.324],
    [-.775,.346],[-.744,.35],[-.708,.349],[-.686,.323],[-.573,.256],
    [-.435,.211],[-.258,.197],[-.181,.18],[-.138,.139],[-.108,.064],[-.084,.044],
    [-.037,.049],[.02,.027],[.025,0]],15)
  a.section(0,-.731,0,light,[[0,.354],[.023,.354]],15)
  a.section(0,-.498,0,color,[[0,.236],[.059,.221],[.126,.215],[.182,.207]],15)
  for(const y of [-.519,-.322]){
    const r=y<-.36?.246:.212
    a.section(0,y,0,light,[[0,r],[.025,r-.006]],15)
  }
  for(let j=0;j<8;j++){
    const q=TAU*j/8
    a.at(.221*sin(q),-.405,.221*cos(q),[0,q,0],
      ()=>a.section(0,0,0,cream,[[-.048,0],[0,.028,.008],[.048,0]],4))
  }
}
function tongue(a){
  a.rod([0,-.534,0],[0,-.833,0],.019,bronze,7)
  a.oval(0,-.806,0,.087,.097,.086,red,10,6)
  a.section(0,-.839,0,light,[[0,.087],[.047,.089]],10)
}
function brasswork(){
  const a=new Template(0,false)
  const cuts=[0]
  let joint=0
  for(let i=0;i<4;i++){
    post(a.joint(joint++),i)
    bell(a.joint(joint++),i)
    tongue(a.joint(joint++))
    for(let k=0;k<4;k++){
      a.joint(joint++)
      a.oval(0,0,0,.074,.074,.086,light,7,4)
      a.oval(0,0,0,.058,.058,.107,enamel[k],7,4)
      a.oval(-.01,.017,0,.021,.021,.112,cream,6,3)
    }
    cuts.push(a.index.length)
  }
  return {...skin(a.finish(),joint,'metal',true),cuts}
}
export function carillon(g,stops){
  const rig=brasswork(),{root,mesh,bones,cuts}=rig
  const h=stops[0].y
  const view=new T.Frustum(),projection=new T.Matrix4()
  const index=mesh.geometry.index,all=index.array.slice()
  let previous=15
  root.name='Jubilee • the four chickadee chimes'
  root.position.y=h
  mesh.boundingSphere.set(new T.Vector3(0,1.5,4),23)
  mesh.boundingBox.set(new T.Vector3(-14,-1,-12),new T.Vector3(14,3.5,21))
  g.scene.add(root)
  for(const q of stops){
    const id=q.key*7
    q.base=bones[id]
    q.bounds=new T.Sphere(new T.Vector3(q.x,q.y+1.68,q.z),2.62)
    q.base.position.set(q.x,q.y-h,q.z)
    q.base.rotation.y=q.yaw
    q.bell=bones[id+1]
    q.clapper=bones[id+2]
    q.bell.position.set(q.x,q.y-h+axle,q.z)
    q.clapper.position.copy(q.bell.position)
    q.lights=gems.map((angle,index)=>{
      const b=bones[id+3+index],x=.639*sin(angle)
      b.position.set(q.x+x*cos(q.yaw),q.y-h+arc-.639*cos(angle),q.z-x*sin(q.yaw))
      b.rotation.y=q.yaw
      return b
    })
  }
  function update(t,night){
    const c=g.camera.position
    root.visible=hypot(c.x,c.z-4)<(g.quality?115:78)
    if(!root.visible)return
    // Keep one draw in the drone shot. At ground level submit only
    // visible instruments, updating the index just at frustum crossings.
    if(g.camera.isCamera){
      view.setFromProjectionMatrix(projection.multiplyMatrices(g.camera.projectionMatrix,g.camera.matrixWorldInverse))
      let mask=0
      for(const q of stops)if(view.intersectsSphere(q.bounds))mask|=1<<q.key
      if(!mask){root.visible=false;return}
      if(mask!==previous){
        previous=mask
        let size=0
        for(let i=0;i<4;i++)if(mask>>i&1){
          index.array.set(all.subarray(cuts[i],cuts[i+1]),size)
          size+=cuts[i+1]-cuts[i]
        }
        mesh.geometry.setDrawRange(0,size)
        index.needsUpdate=true
      }
    }
    if(!!night!==!!root.userData.night){
      root.userData.night=!!night
      rig.setLamp(false,night?.694:0)
    }
    const wind=(.009+.028*(g.weather?.wind||0)+.037*(g.weather?.gust||0))
    for(const q of stops){
      const age=t-q.hit
      const pulse=age>=0&&age<4?q.stress*exp(-1.98*age):0
      const gust=sin(2.75*t+q.key*2.42)*wind
      q.bell.rotation.set(.372*gust,q.yaw, gust+.368*pulse*sin(12.8*age),'YXZ')
      q.clapper.rotation.set(-gust,q.yaw,-2.83*gust-.279*pulse*sin(15*age+.32),'YXZ')
      for(let j=0;j<4;j++){
        const lag=t-stops[j].lit
        // In the answering phrase each player can see all four notes
        // light up, even when facing just one of the brass frames.
        const echo=clamp(1-(t-stops[j].sounded)*2.68)
        const size=lag<0?0:smooth(-.025,.267,lag)*(1+max(0,1-3.79*lag)*.6+.526*echo)
        q.lights[j].scale.setScalar(max(.002,size))
      }
    }
  }
  return {update,root}
}

function cutNote(){
  const a=new Template(0,false)
  a.at(-.033,-.057,0,[0,0,.298],()=>a.oval(0,0,0,.066,.047,.021,light,8))
  a.rod([.018,-.05,0],[.018,.142,0],.012,cream,5)
  a.pipe([[.018,.142,0,.012],[.048,.12,0,.029],[.092,.097,0,.016],[.109,.061,0,.005]],.018,cream,6)
  const geo=a.finish()
  for(const id of ['skinIndex','skinWeight'])geo.deleteAttribute(id)
  return geo
}
// Real depth-tested objects leave a short line of sheet music behind
// the climbing bird. No screen-space arrows or progress panel required.
export function notes(g){
  const size=34,material=new T.MeshBasicMaterial({vertexColors:true})
  const root=new T.InstancedMesh(cutNote(),material,size),pose=new T.Object3D()
  root.name='Notes caught on the breeze'
  root.frustumCulled=false;root.visible=false
  root.instanceMatrix.setUsage(T.DynamicDrawUsage)
  g.scene.add(root)
  const points=Array.from({length:size},()=>({time:-100}))
  let index=0,last=-2
  function trail(x,y,z,lift=-.32){
    if(g.time-last<.092)return
    last=g.time
    const point=points[index]
    point.time=last;point.x=x;point.y=y;point.z=z;point.lift=lift
    index=(index+1)%size
  }
  function update(t){
    root.count=0
    if(t-last<2.69)for(let i=0;i<size;i++){
      const n=points[i],u=clamp((t-n.time)/2.67)
      if(u>=1)continue
      const h=(u-.31)*PI
      pose.position.set(n.x+.08*sin(h*3+i),n.y+.13*sin(h*2+i)+n.lift*u,n.z+.092*cos(h*3+i))
      pose.quaternion.copy(g.camera.quaternion)
      pose.rotateZ(.323*sin(h*2+i*.73))
      pose.scale.setScalar(mix(.79,1.31,sin(i*2.34)*.5+.5)*smooth(0,.14,u)*smooth(1,.5,u))
      pose.updateMatrix()
      root.setMatrixAt(root.count++,pose.matrix)
    }
    root.visible=root.count>0
    if(root.visible)root.instanceMatrix.needsUpdate=true
  }
  return {update,trail,root}
}
