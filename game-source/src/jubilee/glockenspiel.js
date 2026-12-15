// Little figures in Jubilee's south arcade. One spring, one crankshaft.
// A student, a borrowed bicycle and four loud graduates of the college.
import * as T from '../vendor/three.module.js'
import {Sculpt,group,put,PI,sin,cos,abs,min,max,hypot,tau} from '../fieldwork/art.js'
import {outfits} from '../actors/outfits.js'
import {firstPins,inlay} from './invitation.js'
import {rounds} from './song.js'
import {clamp,smooth} from '../shore.js'
const brass=0xe5ad4b,patina=0x328376,iron=0x233638,dark=0x141d26,pine=0x0f473e,
      gold=0xffda78,red=0xcd4334,ox=0x863626,white=0xfff1c8
const pair=[-1,1]
const bar=(m,x,y,z,R,r,colour,n=16,t=0,arc=tau)=>m.at(x,y,z,[0,-PI/2,0],()=>m.ring(0,0,0,R,r,colour,n,5,t,arc))
const knob=(m,x,y,z,r,c,d=.032,n=12)=>m.rod([x,y,z],[x,y,z+d],r,c,n,r,true)
function footlights(){
  const mat=new T.MeshLambertMaterial({vertexColors:true})
  // Warm lamps behind the lower brass lip. Light the enamel, not the
  // transparent ink or the spaces between the spokes.
  mat.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n totalEmissiveRadiance *= diffuseColor.rgb;')
  }
  mat.customProgramCacheKey=()=> 'jubilee.lamplight'
  return mat
}
function cabinet(m){
  const strip=(y,z,w,h,d,c)=>m.block(0,y,z,w,h,d,c,.012,12,40)
  strip(-.171,.911,8.47,.341,1.69,pine)
  for(const [y,z,w,h,d,c] of [[-.025,.94,8.65,.067,1.755,brass],[-.066,1.812,8.23,.021,.055,gold],
    [-.411,.91,8.42,.223,1.515,iron],[-.516,.89,8.599,.053,1.632,brass],[-.582,.886,8.207,.088,1.51,pine]])
    strip(y,z,w,h,d,c)
  // Railway, bass and treble strings. Two guide rails disappear into the towers.
  for(const z of [1.081,1.337])strip(.014,z,8.31,.039,.048,brass)
  for(let j=-13;j<=13;j++){
    const x=j*.307
    knob(m,x,-.195,1.769,.053,gold,.036,6)
    m.rod([x,-.422,.16],[x,-.44,1.655],.019,brass,5)
  }
  for(const k of pair){
    const x=3.62*k
    // An asymmetric pair of bell houses frame the moving figures.
    m.block(x,1.067,1.822,1.327,2.162,.174,pine,.037)
    m.block(4.269*k,1.058,1.155,.087,2.152,1.432,patina)
    m.block(x,1.135,.5,1.347,2.232,.086,iron)
    m.block(x,2.093,1.181,1.538,.118,1.667,brass)
    m.section(x,2.129,1.204,patina,[[0,.924],[.087,.896],[.246,.544],[.504,.31],[.673,.178],[.946,.044]],8,5)
    m.oval(x,3.152,1.204,.114,.145,.114,brass,10)
    for(const t of pair){
      const u=x+t*.592
      m.rod([u,0,1.913],[u,2.014,1.913],.045,brass,6)
      for(const y of [.124,.243,1.878,1.957])knob(m,u,y,1.923,.069,gold,.055,7)
      // A fan of light against the gold coin of the sun.
      for(let i=0;i<4;i++){
        const a=t*(i+.5)*.346
        m.rod([x+.471*sin(a),1.097+.419*cos(a),1.936],
              [x+.52*sin(a),1.097+.779*cos(a),1.936],.023,brass,5)
        m.rod([x+.471*sin(a),1.097-.419*cos(a),1.936],
              [x+.52*sin(a),1.097-.779*cos(a),1.936],.023,brass,5)
      }
    }
    knob(m,x,1.094,1.932,.45,brass,.046,16)
    knob(m,x,1.094,1.985,.376,iron,.021,16)
    for(let j=0;j<8;j++){
       const a=j*PI/4
       knob(m,x+.321*sin(a),1.094+.321*cos(a),2.001,.031,gold)
    }
    m.section(x,1.127,2.022,k<0?gold:brass,[[-.141,.219],[-.102,.219],[-.068,.161],[.093,.152],[.146,.116],[.169,.009]],10)
    m.oval(x,.908,2.022,.059,.062,.059,white)
    m.rod([x,-.49,1.487],[x,-1.677,.202],.082,brass,8)
    m.rod([x,-.53,.702],[x,-.997,.222],.082,brass,8)
    // Edge of balcony.
    for(let j=0;j<4;j++){
       const u=x-k*(.381+j*.306)
       m.rod([u,.016,1.742],[u,.295,1.742],.025,brass,6)
       m.oval(u,.34,1.742,.052,.069,.052,gold,7)
    }
    m.rod([x,.273,1.742],[k*2.322,.273,1.742],.027,brass)
  }
}
function racer(m,a){
  const honey=0xeb945f,hair=0x42272c
  m.joint(0)
  // Tiny step-through. Every axle has a physical cap.
  for(const [u,v,x,y,r,c] of [
      [-.39,.244,-.155,.601,.026,red],[-.39,.244,-.015,.302,.029,red],
      [-.015,.302,-.17,.617,.035,red],[-.015,.302,.269,.541,.043,red],
      [-.142,.553,.266,.582,.031,red],[.269,.541,.39,.244,.022,brass],
      [.269,.544,.254,.711,.025,brass],[.254,.711,.18,.747,.019,brass]]){
     m.rod([u,v,0],[x,y,0],r,c,7)
  }
  knob(m,.18,.753,-.153,.024,iron,.306)
  m.block(-.157,.637,0,.224,.054,.168,iron)
  m.oval(.252,.765,.028,.036,.052,.035,brass)
  for(let j=0;j<2;j++){
    const k=j?1:-1
    m.joint(1+j)
    bar(m,0,0,0,.212,.029,iron,20)
    bar(m,0,0,0,.198,.011,brass,20)
    for(let i=0;i<6;i++)m.rod([0,0,0],[sin(tau*i/6)*.208,cos(tau*i/6)*.208,0],.0085,gold,4)
    knob(m,0,0,-.067,.041,brass,.134)
    m.joint(3+j*3) // upper leg
    m.block(0,-.136,0,.125,.299,.116,a.pants,.035,8)
    m.joint(4+j*3) // shin
    m.block(0,-.129,0,.091,.281,.112,a.pants,.028,8)
    knob(m,0,0,k*.052,.032,brass,.028*k)
    m.joint(5+j*3)
    m.block(.026,-.022,0,.187,.082,.121,a.shoes,.024,8)
    m.block(.026,-.052,0,.192,.027,.131,white)
    m.block(.023,-.073,0,.111,.023,.126,iron)
  }
  m.joint(9)
  m.at(-.133,.705,0,[0,0,-.357],()=>{
    m.section(0,0,0,a.coat,[[-.025,0],[.001,.142,.154],[.055,.149,.168],[.23,.137,.156],
      [.329,.123,.156],[.371,.081,.084],[.382,0]],10)
    m.block(-.164,.147,0,.155,.344,.324,a.bag,.043)
    m.block(-.202,.121,0,.087,.187,.341,brass,.026)
    for(const k of pair){
      m.rod([.023,.286,k*.117],[.071,.092,k*.188],.064,a.sleeve,8)
      m.rod([.071,.092,k*.188],[.242,.139,k*.153],.056,a.coat,7)
      m.oval(.246,.141,.149*k,.062,.054,.057,honey)
    }
    // Carved in two halves, then fitted with a very woolly hat.
    m.oval(0,.357,0,.174,.063,.181,a.wool,10)
    m.oval(0,.519,0,.192,.198,.192,honey,12)
    m.oval(-.091,.554,0,.161,.176,.205,hair)
    m.oval(0,.691,0,.223,.168,.222,a.hat,12)
    m.section(0,.613,0,a.hat,[[0,.173],[.001,.222],[.023,.235],[.081,.23],[.083,.191]],16)
    m.oval(-.038,.863,0,.077,.076,.074,a.wool,9)
    for(const k of pair){
      m.oval(.101,.519,k*.161,.027,.039,.015,dark)
      m.oval(.092,.46,k*.161,.041,.018,.014,0xc85544)
    }
    m.oval(.184,.49,0,.036,.042,.044,honey)
  })
  m.joint(10)
  m.block(-.298,0,0,.631,.096,.092,a.wool,.017,8)
  for(const x of [-.492,-.551])m.block(x,0,0,.029,.108,.103,white)
  for(const k of pair)m.rod([-.594,0,k*.017],[-.696,k*.039,0],.023,a.wool)
}
function scholar(m,j){
  const c=[0xbba883,0x978365,0xbd9a72,0xc8aa7c][j],k=j*4+11
  m.joint(k)
  m.block(0,.096,0,.769,.084,.393,red,.021,8)
  for(const x of [-.235,.235])knob(m,x,.087,-.194,.074,brass,.414,8)
  m.oval(0,.44,0,.388,.235,.254,c,12)
  m.oval(.057,.337,0,.322,.172,.239,white,12)
  m.rod([-.2,.49,0],[-.477,.615,0],.121,dark,9,.044)
  for(const a of pair)m.rod([a*.122,.123,0],[a*.108,.263,0],.036,iron)
  m.joint(k+1)
  m.rod([0,0,0],[.004,.204,0],.125,c,9,.099)
  m.rod([0,.179,0],[.041,.454,0],.101,dark,9,.096)
  m.oval(.051,.483,0,.181,.146,.144,dark,12)
  m.oval(.129,.388,0,.096,.068,.14,white)
  m.rod([.156,.461,0],[.366,.427,0],.062,dark,7,.039)
  m.oval(.365,.427,0,.024,.041,.035,dark,7)
  // A mortarboard. The last fledgling has put it on backwards.
  m.oval(.038,.618,0,.169,.065,.172,pine)
  m.block(.038,.669,0,.484,.048,.429,pine,.005,8,17)
  m.block(.038,.659,0,.481,.014,.437,brass,.005,8,18)
  const u=j===3?.248:-.192
  m.rod([u,.671,.151],[u,.433,.159],.011,brass,5)
  m.oval(u,.422,.159,.027,.053,.019,brass)
  for(const a of pair)m.oval(.136,.501,.127*a,.021,.021,.018,gold,7)
  for(const a of pair){
    m.joint(k+(a===1?2:3))
    m.oval(-.144,0,0,.244,.107,.051,iron,9)
    for(let i=0;i<3;i++)m.oval(-.321,-.051+i*.045,.023*a,.129,.031,.029,j%2?patina:pine,7)
    knob(m,0,0,.036*a,.058,gold,.021*a)
  }
}
function choreography(group,wardrobe){
  const m=new Sculpt()
  racer(m,outfits[wardrobe]||outfits[0])
  for(let i=0;i<4;i++)scholar(m,i)
  const body=m.finish()
  const material=footlights()
  const mesh=new T.SkinnedMesh(body,material)
  const B=Array.from({length:27},()=>new T.Bone())
  mesh.add(...B)
  mesh.bind(new T.Skeleton(B))
  mesh.frustumCulled=false
  group.add(mesh)
  function pose(now,night){
    // The second pin arrives under the pendulum on the third note.
    material.emissive.setRGB(.051+.869*night,.041+.683*night,.036+.483*night)
    const arrival=smooth(-.18,4.336,now),departure=smooth(6.23,10.66,now)
    const x=-3.562+5.686*arrival+5.77*departure,z=1.174
    const r=smooth(-3.569,-2.997,x)*smooth(3.587,2.99,x)
    const phi=-x/.23,t=-x/.124
    B[0].position.set(x,.04,z)
    B[0].scale.setScalar(r)
    for(let i=0;i<2;i++){
      const k=i?1:-1
      B[1+i].position.set(x+k*.39*r,.04+.244*r,z)
      B[1+i].scale.setScalar(r)
      B[1+i].rotation.z=phi
      const px=-.015+.101*cos(t+i*PI),py=.391+.101*sin(t+i*PI)
      const dx=px+.156,dy=py-.704,dist=hypot(dx,dy)
      const angle=Math.atan2(dy,dx)+Math.acos(clamp(dist/.52,-1,1))
      const kx=-.156+.26*cos(angle),ky=.704+.26*sin(angle)
      const upper=B[3+i*3],shin=B[4+i*3],shoe=B[5+i*3]
      upper.position.set(x-.156*r,.04+.704*r,z+.083*k*r)
      shin.position.set(x+kx*r,.04+ky*r,z+.086*k*r)
      shoe.position.set(x+px*r,.04+py*r,z+.088*k*r)
      for(const b of [upper,shin,shoe])b.scale.setScalar(r)
      upper.rotation.z=angle+PI/2
      shin.rotation.z=Math.atan2(py-ky,px-kx)+PI/2
    }
    B[9].position.set(x,.04,z)
    B[9].scale.setScalar(r)
    B[9].rotation.z=.022*sin(2*t)
    B[10].position.set(x-.136*r,.04+1.065*r,z)
    B[10].scale.setScalar(r)
    B[10].rotation.z=-.084+.108*cos(now*6.1)
    for(let i=0;i<4;i++){
      const q=11+i*4
      const u=i*1.027
      const a=x-1.154-u
      const scale=smooth(-3.56,-3.054,a)*smooth(3.559,3.054,a)*(.98-i*.031)
      const s=now-(4.482+i*.386)
      const hop=smooth(-.125,.012,s)*smooth(.344,.034,s)
      const nod=cos(now*8-i*.947)*.49
      const b=B[q],head=B[q+1]
      const y=.007+hop*.212
      b.position.set(a,y,z)
      b.scale.setScalar(scale)
      head.position.set(a+.197*scale,y+.492*scale,z)
      head.rotation.z=-.229+.126*nod+.292*hop
      head.scale.setScalar(scale)
      for(let j=0;j<2;j++){
        const wing=B[q+2+j]
        wing.position.set(a+.024*scale,y+.494*scale,z+.214*scale*(j?1:-1))
        wing.scale.setScalar(scale)
        wing.rotation.z=-.212-.665*hop+.184*nod
      }
    }
  }
  function dispose(){group.remove(mesh);body.dispose();material.dispose();mesh.skeleton.dispose()}
  return {pose,dispose,mesh,wardrobe}
}


function register(g,stage){
 const root=group(stage,0,-.657,1.826)
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=236
 const c=canvas.getContext('2d'),plate=new T.CanvasTexture(canvas)
 plate.anisotropy=4;plate.colorSpace=T.SRGBColorSpace
 const material=new T.MeshBasicMaterial({map:plate,transparent:false,alphaTest:.69})
 const sign=put(root,new T.PlaneGeometry(5.472,1.262),material)
 sign.rotation.x=.077
 let token=''
 const disc=(x,y,r,colour)=>{
    c.fillStyle=colour;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
 }
 function stamp(){
   const date=g.profile.notes.chimeAt
   const keys=firstPins(g)
   const key=keys.join(',')+'_'+date
   if(key===token)return
   token=key
   c.clearRect(0,0,1024,236)
   for(let j=0;j<4;j++){
      const i=j*6
      c.beginPath();c.moveTo(i,112);c.lineTo(i+51,19+i);c.lineTo(973-i,19+i)
      c.lineTo(1024-i,112);c.lineTo(972-i,210-i);c.lineTo(i+51,210-i)
      c.closePath();c.fillStyle=['#603a1c','#de9b31','#ffe1a4','#16343b'][j];c.fill()
      disc(512,116,116-i,c.fillStyle)
   }
   for(let i=0;i<4;i++){
     const x=[895,708,316,129][i],y=115
     inlay(c,x,y,82,keys[i])
   }
   c.fillStyle='#fff6c4';c.textBaseline='middle';c.textAlign='center'
   c.font='bold 19px Georgia,serif'
   c.fillText('C L A S S   O F',512,61,125)
   c.fillStyle='#ffce6a'
   c.font='bold 63px Georgia,serif'
   const hour=date&&Math.floor(date[1]/60)
   c.fillText(date?((hour+11)%12+1)+':'+String(date[1]%60).padStart(2,'0'):'1902',512,117,172)
   c.fillStyle='#fffbe3';c.font='bold 22px Georgia,serif'
   c.fillText(date?hour<12?'A. M.':'P. M.':'✦',512,166,125)
   for(const x of [36,994])disc(x-3,114,6,'#dfa74e')
   plate.needsUpdate=true
 }
 stamp()
 return {stamp}
}

function construction(g,hall){
 const root=group(g.scene,hall.x,hall.y+14.768,hall.z+hall.d*.5+.6)
 root.name='Class of • South timekeepers'
 const m=new Sculpt()
 cabinet(m)
 const mat=footlights()
 const casework=put(root,m.finish(),mat)
 casework.receiveShadow=true
 const panel=register(g,root)
 let train=null
 function show(seconds,near,night){
    root.visible=near
    if(!near)return
    panel.stamp()
    mat.emissive.setRGB(.031+.486*night,.029+.392*night,.021+.274*night)
    const active=seconds>0&&seconds<10.71
    if(active&&train?.wardrobe!==g.player.outfit){
       train?.dispose()
       train=choreography(root,g.player.outfit)
    }
    if(!train)return
    train.mesh.visible=active
    if(active)train.pose(seconds,night)
 }
 return {show,root,get train(){return train}}
}

export function alumni(g,hall){
 let rig,begin=-1e4,track=0,note=0,daily=-1
 const p=g.player
 function call(){
   if(!hall||g.time-begin<10.88||!g.profile.stamps.goldenBell||g.menu||g.cinema)return
   if(p.z< -22.42||p.z>18.43||abs(p.x)>22.36||g.world.indoor(p.x,p.z))return
   // There are ordinary bike and bird bells nearby. Only take a request
   // from the south lawn if you can see the hands of the clock.
   if(abs(p.x)>6||p.z> -8.21){
     const dx=hall.x-p.x,dz=hall.z-p.z
     if((sin(g.view.yaw)*dx-cos(g.view.yaw)*dz)<.61*hypot(dx,dz))return
   }
   run()
 }
 function run(){
   if(g.time-begin<10.88)return
   begin=g.time
   note=track=0
 }
 function sounding(t){
   if(!g.profile.stamps.goldenBell||g.cinema||g.menu)return
   const start=track===0?.36:track===1?1.687:track===2?3.315:track===3?6.611:track===4?8.966:100
   const volume=clamp(1-hypot(p.x,p.z+26)*.013)
   if(t>=start){
     track++
     if(t<start+.26&&volume>.01){
     if(track===2)g.sound('bentBell',0,-23,.643*volume)
     else if(track===4)g.sound('honk',0,-23,.317*volume)
     else g.sound('chink',0,-23,.425*volume)
     }
   }
   if(note<4&&t>4.426+note*.386){
     const names=g.profile.notes.firstPins||[]
     if(volume>.02)g.sound('tinBell',1.041-1.027*note,-23,.954*volume,{key:rounds(names)[note],chorus:note===3})
     note++
   }
 }
 function photo(consider){
   if(!hall||g.camera.position.z< -20||!g.profile.stamps.goldenBell)return
   // The little figures know when someone is taking their picture.
   if(g.time-begin>=10.9&&g.photos?.camera?.mode==='hand'){
     const eye=g.camera.position
     const yaw=Math.atan2(-eye.x,eye.z+23.201)
     const up=Math.atan2(hall.y+15.549-eye.y,hypot(eye.x,eye.z+23.201))
     if(abs(eye.x)<21&&eye.z<16&&abs(up-g.view.pitch)<.124&&cos(yaw-g.view.yaw)>.991)run()
   }
   if(!rig?.train?.mesh.visible||g.time-begin<1.32||g.time-begin>8.73)return
   consider(0,hall.y+15.549,-23.201,'automata','The Class of '+timeMark(),54,57,5.9)
 }
 function timeMark(){
   const minute=g.profile.notes.chimeAt?.[1]
   return minute==null?'1902':(Math.floor(minute/60)+11)%12+1+':'+String(minute%60).padStart(2,'0')
 }
 function update(){
   if(!hall||!g.scene||!globalThis.document?.createElement)return
   const eye=g.camera.position
   const near=eye.z> -34&&abs(eye.x)<110&&eye.z<87
   if(!rig&&near)rig=construction(g,hall)
   if(!rig)return
   const under=abs(p.x)<19.51&&p.z> -18.31&&p.z<9.68
   if(g.profile.stamps.goldenBell&&daily!==g.day&&!g.activity&&!g.cinema&&!g.menu&&under&&p.y-hall.y<3.219){
     daily=g.day
     run()
   }
   const t=g.time-begin
   if(t>=0&&t<10.71)sounding(t)
   rig.show(t,near,smooth(18.02,20.74,g.hour)+smooth(8.2,6.57,g.hour))
 }
 return {update,call,run,photo,get age(){return g.time-begin},get rig(){return rig}}
}

