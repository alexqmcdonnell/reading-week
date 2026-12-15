import * as T from '../../vendor/three.module.js'
import {Yard,Boards,V,PI,TAU,cos,sin,min,max,abs,mix,smooth,aged,painted,ink as C} from './foundry.js'
import {origin,bellAt,deck} from './lines.js'

// A wave of amber travels from bow to stern. Every warm window gets a
// second soft pool of light, all of them carried in one additive batch.
export function lanterns(root){
 const panes=new Boards(),haloes=new Boards(),blades=[]
 function place(x,y,z,angle,radius,dark,start,w){
   const j=haloes.P.length/3,r=w?1.71:2.78
   haloes.panel(x+.041*sin(angle),y,z+.041*cos(angle),radius*r*2,radius*r*2,angle,0xffffff)
   blades.push({delay:(12.76-x)*.082,start,end:panes.P.length/3,halo:j,dark,w,host:abs(x-7.879)<.01&&abs(z-.742)<.02})
 }
 function eye(x,y,z,yaw,r,dark){
   const a=yaw+PI/2,c=cos(a),s=sin(a),start=panes.P.length/3
   x+=.027*s;z+=.027*c
   const pt=n=>[x+c*r*cos(n),y+r*sin(n),z-s*r*cos(n)]
   for(let i=0;i<7;i++){
      panes.quad([x,y,z],pt(i*TAU/7),pt((i+.5)*TAU/7),pt((i+1)*TAU/7),0xffffff)
   }
   place(x,y,z,a,r,dark,start,false)
 }
 function pane(x,y,z,angle,w,h,dark=false){
   const start=panes.P.length/3
   panes.panel(x,y,z,w,h,angle,0xffffff)
   place(x,y,z,angle,max(w,h)*.67,dark,start,true)
 }
 function finish(){
    const map=painted(128,128,c=>{
       const r=c.createRadialGradient(64,64,0,64,64,64)
       r.addColorStop(0,'rgba(255,218,130,.79)')
       r.addColorStop(.216,'rgba(255,181,83,.464)')
       r.addColorStop(.63,'rgba(250,153,49,.085)')
       r.addColorStop(1,'rgba(191,111,41,0)')
       c.fillStyle=r;c.fillRect(0,0,128,128)
    })
    const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
    const flare=new T.MeshBasicMaterial({map,transparent:true,vertexColors:true,side:T.DoubleSide,
       depthWrite:false,blending:T.AdditiveBlending})
    flare.forceSinglePass=true
    const p=aged(panes.mesh('Tea lights',material)),h=aged(haloes.mesh('Porthole bloom',flare))
    root.add(p,h)
    const pc=p.geometry.attributes.color,hc=h.geometry.attributes.color
    pc.setUsage(T.DynamicDrawUsage);hc.setUsage(T.DynamicDrawUsage)
    function update(t,age){
       for(const d of blades){
          const u=age-d.delay,glow=smooth(-.18,.194,u)*(1-smooth(11,19,u))
          const k=d.dark?0:.051+.038*cos(t*.87+d.delay*8.317)+glow*(1.224+.304*cos(2.36*t-5*d.delay))
          const r=.006+1.29*k,b=.029+.075*k*k,g=.036+.483*k
          for(let j=d.start;j<d.end;j++)pc.setXYZ(j,r,g,b)
          const amount=d.host?k*.23:k
          for(let j=d.halo;j<d.halo+4;j++)hc.setXYZ(j,.976*amount,.617*amount,.418*amount)
       }
       pc.needsUpdate=hc.needsUpdate=true
    }
    update(0,-30)
    return update
 }
 return {eye,pane,finish}
}

export function shipBell(root,yard,tip){
 const x=12,pivot=1.49
 const a=new Yard(),mount=new Yard()
 const gold=0xffcb44
 for(const s of [-1,1]){
    mount.post(x,deck(x),.58*s,.079,1.454,C.patina,9,.059)
    mount.post(x,deck(x),.58*s,.139,.142,C.gold,8,.109)
    mount.collar(x,1.355,s*.58,.083,.023,C.gold,11)
    mount.collar(x,.625,s*.58,.083,.017,C.copper,10)
    mount.stud(x,1.744,s*.58,.087,gold,9)
    mount.rail([x+.452,deck(x+.45),.58*s],[x,.754,.58*s],.038,C.patina,6)
    mount.rail([x-.452,deck(x-.45),.58*s],[x,.754,.58*s],.038,C.patina,6)
 }
 mount.rail([x,1.656,-.59],[x,1.656,.59],.062,C.pine,8)
 mount.rail([x,pivot,-.611],[x,pivot,.611],.038,C.gold,9)
 root.add(aged(mount.mesh('Foredeck bell support',yard.metal,false)))
 a.section(0,0,0,gold,[
    [-.468,0,0,0,0,.48],[-.473,.139,.139,0,0,.58],[-.57,.236,.236,0,0,.76],
    [-.687,.313,.313,0,0,.64],[-.691,.354],[-.656,.369],[-.631,.363],
    [-.591,.315],[-.558,.307],[-.526,.293],[-.454,.249],[-.282,.218],[-.228,.217],
    [-.206,.228],[-.185,.224],[-.151,.198],[-.116,.106],[-.108,.076],[-.108,0]],32)
 for(const [y,r] of [[-.634,.362],[-.562,.307],[-.535,.299],[-.219,.223],[-.183,.221]]){
    a.collar(0,y,0,r,.009,0xffecad,23)
 }
 a.box(0,-.065,0,.112,.138,.224,C.copper,.019,9)
 for(let i=0;i<12;i++){
    const angle=i*PI/6
    a.stud(.233*sin(angle),-.382,.233*cos(angle),.019,0xffed96,7)
 }
 const brass=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x82451a,
    shininess:37,specular:0xffe1a7})
 const dome=a.mesh('The last crossing',brass,false)
 dome.position.set(x,pivot,0)
 root.add(dome)
 const maul=new Yard()
 maul.rail([0,0,0],[0,-.346,0],.026,C.coal)
 maul.oval(0,-.36,0,.077,.086,.077,C.copper)
 const end=[-.202,-.533,.026]
 maul.pipe([[0,-.42,0],[-.015,-.49,-.021],[-.099,-.529,-.021],end],.022,C.rope,6)
 maul.stud(...end,.044,C.honey,9)
 const clapper=maul.mesh('Clapper',brass,false)
 clapper.position.set(0,-.347,0)
 dome.add(clapper)
 // This faint light is visible from both sides of the ship when circling.
 const glowMap=painted(96,96,c=>{
    const k=c.createRadialGradient(48,48,1,48,48,47)
    k.addColorStop(0,'rgba(253,222,122,.99)');k.addColorStop(.32,'rgba(252,162,48,.49)');k.addColorStop(1,'rgba(246,139,44,0)')
    c.fillStyle=k;c.fillRect(0,0,96,96)
 })
 const light=new T.Sprite(new T.SpriteMaterial({map:glowMap,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 light.renderOrder=1;light.name='Waiting for a reply'
 light.position.set(12,1.074,0)
 root.add(light)
 function update(t,age){
   const beat=age<0?0:Math.exp(-.741*age)
   dome.rotation.z=.018*sin(2.68*t)+.898*beat*sin(8.527*age)
   clapper.rotation.z=.04*sin(1.599*t)+1.023*beat*sin(9.618*age+.31)
   // Animated local coordinates also drive the diver’s line of bubbles.
   tip.fromArray(end).applyQuaternion(clapper.quaternion).add(clapper.position)
   tip.applyQuaternion(dome.quaternion).add(dome.position).add(origin)
   const pulse=.56+.44*sin(2.75*t)
   brass.emissive.setRGB(.372+.49*beat+.205*pulse,.14+.264*beat+.062*pulse,.013+.048*beat)
   light.scale.setScalar(2.01+.31*pulse+2.74*beat)
   light.material.opacity=.444+.376*pulse+.384*beat
 }
 return update
}
export function chain(root,yard){
 const a=new Yard()
 for(let i=0;i<13;i++){
    a.at(0,-i*.147,0,[0,i%2?PI/2:.184,0],()=>{
       a.ring(0,0,0,.101,.017,i%3?C.iron:C.brass,12,5)
    })
 }
 a.pipe([[0,-1.86,0],[0,-2,0],[.087,-2.14,0],[.223,-2.147,0],[.274,-2.061,0],[.25,-1.929,0,.013]],.041,C.gold,7)
 const mesh=a.mesh('Hanging hook',yard.metal,false)
 mesh.position.set(-15.37,2.743,-.483)
 root.add(mesh)
 return (t,age,rattle=1e5)=>{
    const clink=u=>u<0||u>3?0:Math.exp(-4*u)*sin(21*u)
    const jolt=clink(rattle-.49)-clink(rattle-.724)
    mesh.rotation.z=.16*sin(t*.681)+.045*sin(t*1.378)+.062*jolt
    mesh.rotation.x=.067*cos(t*.71)+.053*sin(t*1.691)
 }
}
