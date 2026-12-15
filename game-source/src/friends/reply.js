// Saturday seats. Two punched tickets from a ridge of old brass, then
// the two stubs fold into a letter boat over the bow of a borrowed canoe.
import * as T from '../vendor/three.module.js'
import {cs as C,group,put,model,drop,canvas,flag,paper,plastic,clip,mix,smooth,PI,tau,cos,sin,abs,min,max} from '../fieldwork/art.js'
import {offset} from '../shore.js'
import {gap,relative,face} from './motion.js'

const spruce=0x095054,ink=0x143552,brass=0xd28b2a,oak=0x682c18,verm=0xce3021
const red='#b32b1b',navy='#152d42',cream='#ffe6ab',teal='#084642'
function text(c,word,x,y,font,tint,width){
  c.font=font;c.fillStyle=tint;c.textAlign='center';c.textBaseline='middle';c.fillText(word,x,y,width)
}
function slip(num){
 return canvas(416,207,(c,w,h)=>{
   c.fillStyle=cream;c.fillRect(0,0,w,h)
   c.strokeStyle=navy;c.lineWidth=5;c.strokeRect(9,10,w-18,h-20)
   c.fillStyle=teal;c.fillRect(17,18,296,37)
   text(c,'BELLWETHER   •   1912',164,38,'bold 27px Georgia,serif',cream,283)
   text(c,'Saturday',159,103,'italic bold 68px Georgia,serif',red,281)
   text(c,'PASSAGE FOR ONE',162,161,'bold 27px sans-serif',navy,283)
   for(let i=0;i<8;i++){
     c.fillStyle='#94593a';c.fillRect(320,14+i*23,4,15)
   }
   c.strokeStyle=red;c.lineWidth=4;c.beginPath();c.arc(365,77,33,0,tau);c.stroke()
   text(c,''+num,365,79,'bold 51px Georgia,serif',navy,44)
   text(c,'BR',365,145,'bold 21px sans-serif',red,54)
   for(const dx of [0,w])for(let j=0;j<9;j++){
     c.beginPath();c.arc(dx,16+j*22,6,0,tau);c.fillStyle='#652814';c.fill()
   }
 })
}
function board(held,delivered){
 return canvas(640,304,(c,w,h)=>{
   c.fillStyle=held?teal:navy;c.fillRect(0,0,w,h)
   c.lineWidth=5;c.strokeStyle='#ffc765';c.strokeRect(9,9,w-18,h-18)
   c.lineWidth=2;c.strokeRect(18,18,w-36,h-36)
   text(c,'BELLWETHER BOATHOUSE',320,55,'bold 38px Georgia,serif','#ffbe52',556)
   c.fillStyle='#fdb655';c.fillRect(66,86,508,4)
   text(c,delivered?'Sailed':held?'Two seats':'Saturday',320,158,'italic bold 122px Georgia,serif',cream,551)
   text(c,delivered?'HAVE A GOOD TRIP':'S. S. POSTSCRIPT   •   1912',320,249,'bold 38px Georgia,serif','#ffbe52',534)
 })
}
function bannerShape(root){
 const m=new T.BufferGeometry(),a=new T.Float32BufferAttribute([.012,0,0,.011,.19,0,.011,.095,.323],3)
 a.setUsage(T.DynamicDrawUsage)
 m.setAttribute('position',a)
 m.setAttribute('uv',new T.Float32BufferAttribute([0,0,0,1,1,.5],2))
 const map=canvas(256,154,c=>{
    c.fillStyle=red;c.fillRect(0,0,256,154)
    c.fillStyle='#ffdc75';c.fillRect(4,0,9,154)
    text(c,'12',72,81,'bold 89px Georgia,serif','#fff3c7',103)
 })
 const v=put(root,m,paper(0xfff4da,{map}),0,.399,0)
 v.frustumCulled=false
 return (t,r)=>{
    a.setXYZ(2,.078*sin(t*(5+r)),.095+.026*cos(t*4),.313-.043*cos(t*5.4))
    a.needsUpdate=true
    v.rotation.y=.14*sin(t*2.36)
 }
}
function makeStaff(root){
 const base=group(root,0,.531,-2.207)
 model(base,m=>{
   m.rod([0,-.074,0],[0,.591,0],.017,oak,8,.012)
   m.oval(0,.59,0,.027,.029,.027,C.gold)
   for(let j=0;j<2;j++)m.rod([0,-.053+j*.061,0],[0,-.034+j*.061,0],.033,brass,8)
 })
 return {base,flutter:bannerShape(base)}
}
function sheet(root,number){
 const base=group(root)
 const mesh=flag(base,.407,.202,slip(number))
 mesh.material.transparent=false
 return base
}
function deskArt(g,desk){
 const root=group(g.scene,desk.x,desk.y,desk.z)
 root.name='Saturday · Two seats'
 root.rotation.y=desk.rot
 model(root,m=>{
   m.block(0,.021,0,.867,.045,.449,oak)
   m.block(0,.043,0,.824,.019,.402,brass,.006)
   m.block(0,.058,0,.773,.017,.373,spruce,.004)
   for(const k of [-1,1]){
     m.rod([k*.329,.056,-.145],[k*.329,.576,-.145],.017,brass,7,.014)
     m.oval(k*.329,.586,-.145,.024,.032,.024,C.gold)
     m.block(k*.196,.083,-.1,.16,.034,.127,oak,.007)
     for(let j=0;j<4;j++)m.block(k*.196,.101+j*.009,-.059,.241,.007,.183,j%2?C.paper:brass,.004)
     m.rod([k*.196,.113,-.098],[k*.196,.334,-.111],.014,brass,7,.011)
     m.oval(k*.196,.342,-.111,.016,.022,.016,C.gold)
   }
   m.block(0,.399,-.148,.762,.378,.059,oak,.013)
   m.block(0,.404,-.126,.751,.368,.014,brass,.005)
 })
 const legend=flag(root,.719,.343,null,0,.404,-.111)
 legend.material.transparent=false
 const slips=[1,2].map((no,i)=>{
    const a=sheet(root,no)
    a.position.set(i?.151:-.167,.158,i?.083:.096)
    a.rotation.set(-.494,i?-.206:.184,i?.081:-.106)
    a.scale.setScalar(.837)
    return a
 })
 return {root,slips,legend,key:-1}
}
function fold(root){
 // Four outside facets, a dark hollow and one centre fold. Visible from
 // above and the side. A tiny red postmark identifies the letter afloat.
 const piece=group(root)
 const flat=[
   [-.481,.128,0],[-.296,0,.17],[.304,0,.17],[.481,.128,0],
   [.304,0,-.17],[-.296,0,-.17],[.066,.397,0],[-.207,.034,0],[.271,.034,0],
   [-.256,.143,.196],[.261,.143,.196],[.261,.143,-.196],[-.256,.143,-.196]
 ]
 const covers=[
   [0,1,9,0],[9,1,2,1],[9,2,10,2],[10,2,3,0],[0,5,12,1],
   [12,5,4,2],[12,4,11,0],[11,4,3,2],[7,6,8,0],[7,6,9,1],
   [8,6,10,2],[7,6,12,2],[8,6,11,1],[1,2,4,2],[1,4,5,2]
 ]
 const positions=[],colours=[],tones=[0xfff4ca,0xffcd82,0xe89250].map(k=>new T.Color(k))
 for(const [i,j,k,t] of covers){
   for(const index of [i,j,k]){
     positions.push(...flat[index])
     colours.push(tones[t].r,tones[t].g,tones[t].b)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colours,3))
 put(piece,geo,paper(0xffffff,{vertexColors:true}))
 model(piece,m=>{
   for(const side of [1,-1]){
     const a=[-.256,.143,side*.196],b=[.261,.143,side*.196]
     m.rod([-.481,.128,0],a,.008,verm,5)
     m.rod(a,b,.008,verm,5)
     m.rod(b,[.481,.128,0],.008,verm,5)
     m.oval(-.129,.074,side*.197,.045,.041,.013,verm,8)
     m.rod([-.055,.106,.197*side],[.173,.106,.197*side],.006,ink,4)
     m.rod([-.055,.076,.193*side],[.132,.076,.193*side],.005,ink,4)
   }
 })
 return piece
}
function fleet(g){
 const root=group(g.scene)
 root.name='To Saturday'
 const paperBoat=fold(root)
 const wake=put(root,new T.RingGeometry(.286,.306,44),paper(C.paper,{transparent:true,opacity:.65,depthWrite:false}))
 wake.rotation.x=-PI/2
 return {root,paperBoat,wake}
}
export function keepsakes(ctx){
 const {g,p,w}=ctx
 const b=w.byId.get('boathouse')
 if(!b)return
 // The brass holder lives on the reading table’s right end. It inherits
 // the actual world transform of Borrow a Boat, including its floor.
 const [x,z]=offset(b,-3.998,3.182)
 const desk={x,y:b.y+.762,z,b,rot:b.rot+PI}
 let caddy,staff,fly,paperBoat,flight
 function give(){
    if(fly)return
    const root=group(g.scene)
    fly={root,at:g.time,slips:[sheet(root,1),sheet(root,2)]}
 }
 function hand(t){
   const f=clip((t-fly.at)/1.869),a=smooth(f),lift=sin(PI*a)
   const u=cos(g.view.yaw),v=sin(g.view.yaw)
   for(let j=0;j<2;j++){
     const s=fly.slips[j],side=j?1:-1
     s.position.set(mix(x,p.x,a)+side*u*(.14+.092*lift),mix(desk.y+.138,p.y+1.32,a)+lift*.854,
       mix(z,p.z,a)+side*v*(.14+.092*lift))
     s.quaternion.copy(g.camera.quaternion)
     s.rotateZ(side*(.093+.101*lift))
     s.scale.setScalar((.71+1.38*lift)*smooth((1-f)*4))
   }
   if(f>=1){drop(fly.root);fly=null}
 }
 function issue(boat,asked,t){
   if(!asked||!boat?.root){if(staff)staff.base.visible=false;return}
   if(!staff)staff=makeStaff(boat.root)
   else if(staff.base.parent!==boat.root)boat.root.add(staff.base)
   staff.base.visible=true
   staff.flutter(t,min(5,p.speed*.4))
 }
 // If the paddles are still, follow the stubs down to the waterline.
 // Steering away keeps the ordinary view and the letter still arrives.
 function firstSailing(from,to,side){
   const c=g.camera,input=g.input
   const moving=()=>abs(input.x)+abs(input.z)>.29||abs(input.lookX)+abs(input.lookY)>.006||input.jump
   if(g.lockCamera||g.activity||moving()||!ctx.begin)return
   const old={pos:c.position.clone(),rot:c.quaternion.clone(),fov:c.fov,yaw:g.view.yaw,pitch:g.view.pitch,close:g.view.close}
   let t=0
   function init(){
     g.lockCamera=true;g.view.close=false
     p.vx=p.vy=p.vz=p.speed=p.paddle=p.lean=0
   }
   function tick(dt){
     t+=dt
     if(t>3.987||moving()||input.second)g.finish()
   }
   function camera(){
     const zoom=smooth(t/.654)*(1-smooth((t-3.136)/.823))
     const k=smooth((t-.881)/1.813)
     const y=mix(from.y+.706,.038,k)+.534*sin(PI*k)-.724*(1-smooth(t/.742))
     const focus={x:mix(from.x,to.x,k),z:mix(from.z,to.z,k)}
     const focusY=y+mix(.045,.209,k)
     const tight=c.aspect<.9
     const lens=relative(focus,to.yaw,1.021+k*.337,side*mix(tight?2.48:1.81,.423,k))
     const lensY=focusY+mix(.518,.306,k)
     c.position.set(lens.x,lensY,lens.z)
     c.lookAt(focus.x,focusY,focus.z)
     c.position.lerp(old.pos,1-zoom)
     c.position.y+=.706*sin(zoom*PI)
     c.quaternion.slerp(old.rot,1-zoom)
     c.fov=mix(old.fov,tight?59:44,zoom)
     c.updateProjectionMatrix();c.updateMatrixWorld()
   }
   function stop(){
     g.lockCamera=false
     Object.assign(g.view,{yaw:old.yaw,pitch:old.pitch,close:old.close})
     c.position.copy(old.pos);c.quaternion.copy(old.rot)
     c.fov=old.fov;c.updateProjectionMatrix();c.updateMatrixWorld()
   }
   const controls=()=>ctx.controls(ctx.button('Paddle','paddle',()=>g.finish()),null)
   ctx.begin({id:'letter-boat',freeze:true,noJump:true,init,tick,camera,stop,controls})
 }
 function launch(boat,destination,side=1){
   if(flight||!boat?.root)return false
   if(!paperBoat)paperBoat=fleet(g)
   const slips=[1,2].map(n=>sheet(g.scene,n))
   boat.root.updateWorldMatrix(true,false)
   const start=new T.Vector3(.203,.78,-1.861).applyMatrix4(boat.root.matrixWorld)
   flight={start,slips,end:destination,t:g.time}
   firstSailing(start,destination,side)
   return true
 }
 function sail(t,pt){
    if(!paperBoat)paperBoat=fleet(g)
    const {root,wake,paperBoat:v}=paperBoat
    root.visible=true
    let x=pt.x,z=pt.z,f=1
    if(flight){
      const {start,slips,end}=flight
      const elapsed=t-flight.t
      f=clip((elapsed-.881)/1.813)
      const k=smooth(f)
      x=mix(start.x,end.x,k)
      z=mix(start.z,end.z,k)
      root.position.set(x,mix(start.y+.706,.038,k)+.534*sin(PI*k),z)
      root.rotation.y=pt.yaw*k
      const folding=smooth((elapsed-.688)/.359)
      const up=smooth(elapsed/.742)
      for(let j=0;j<2;j++){
         const slip=slips[j],r=(j?1:-1)*(1-folding)
         slip.position.set(x+cos(p.yaw)*r*.192,root.position.y-(1-up)*.724,z+sin(p.yaw)*r*.192)
         slip.quaternion.copy(g.camera.quaternion);slip.rotateZ(-r*.45)
         slip.scale.setScalar((1+.493*up)*(1-folding))
      }
      v.visible=folding>0
      v.scale.setScalar(folding)
      v.rotation.x=(1-folding)*1.24
      wake.visible=false
      if(f>=1){
        for(const slip of slips)drop(slip)
        flight=null
        return true
      }
      return false
    }
    const wave=t*.971+pt.yaw
    v.visible=true;v.scale.setScalar(1)
    root.rotation.y=pt.yaw+.22*sin(wave*.8)
    root.position.set(x+.245*sin(.57*wave),.077+.031*sin(wave*1.69),z+.287*cos(wave*.54))
    v.rotation.x=.106*cos(wave*1.63)
    v.rotation.z=.076*sin(.693*wave)
    const s=wave*.592-Math.floor(wave*.592)
    wake.visible=true;wake.scale.setScalar(.72+s*1.38);wake.material.opacity=.44*(1-s)
    wake.position.y=.044-root.position.y
    return false
 }
 function update(held,done,target,boat,aboard){
   const c=g.camera.position,t=g.time
   if(gap(c,desk)<31&&abs(c.y-desk.y)<12){
      caddy??=deskArt(g,desk)
      caddy.root.visible=true
      const key=done?2:held?1:0
      if(key!==caddy.key){
        caddy.key=key
        const mat=caddy.legend.material
        mat.map?.dispose();mat.map=board(held,done);mat.needsUpdate=true
        for(const q of caddy.slips)q.visible=!held
      }
   }else if(caddy)caddy.root.visible=false
   if(fly)hand(t)
   issue(boat,aboard,t)
   if(target&&(flight||gap(c,target)<82&&(g.deep?.wet??0)<.52))return sail(t,target)
   if(paperBoat)paperBoat.root.visible=false
 }
 return {update,launch,give,desk,get active(){return !!flight}}
}
