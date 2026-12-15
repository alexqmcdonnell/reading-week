// Newsprint and cane. The printing plate spans both halves of the sheet,
// including its folds. Folded areas use their own paper grain directions.
import * as T from '../vendor/three.module.js'
import {Yard,Boards,V,painted,paperCanvas,colours as C,cos,sin,abs,TAU,clamp,mix,smooth,rng} from '../lake/kit.js'
import {loon} from '../insignia.js'
import {activeEdition} from '../press/nightflight.js'
import {pennant} from '../press/wings.js'
import {contact} from './shadow.js'
import {starlight} from './starlight.js'
import {folding} from './folding.js'

const paper='#fff1cf',pine='#153e3d',port='#872534',gold='#ffbf37',blue='#406967'
const polygon=(ctx,fill,...pts)=>{
   ctx.fillStyle=fill;ctx.beginPath()
   for(let i=0;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1])
   ctx.closePath();ctx.fill()
}
const line=(ctx,ink,size,...pts)=>{
   ctx.strokeStyle=ink;ctx.lineWidth=size;ctx.beginPath()
   for(let i=0;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1])
   ctx.stroke()
}
function* plate(g,d){
 const W=1536,H=1024,map=painted(W,H)
 if(map){
   const c=map.image.getContext('2d')
   const random=rng('Loon · 17 October')
   c.fillStyle=paper;c.fillRect(0,0,W,H)
   c.save();c.translate(W/2,H/2);c.scale(1,1.008)
   if(d){
     pennant(c,g,d,d?.n?g.wren?.chart():null)
     yield
   }else{
   // Ledger rules and newsprint. Text runs parallel to the leading fold.
   function type(text,x,y,font,width,ink=pine){
      c.fillStyle=ink;c.font=font;c.textAlign='center';c.fillText(text,x,y,width)
   }
   function copy(x,y,w,h){
      for(let i=0;i<4;i++){
         const a=x+w*(i/4)
         c.fillStyle=blue
         c.fillRect(a,y,w*.22,4)
         c.fillStyle='#516464'
         for(let j=0;j<h/4-2;j++)c.fillRect(a,y+9+j*4,w*(.12+.11*random()),1.08)
      }
   }
   for(const s of [-1,1]){
     c.save();c.translate(s*377,76);c.rotate(.555*s)
     copy(-361,-364,706,175)
     copy(-310,112,612,201)
     for(const y of [-207,-193,91,99])line(c,pine,y===99||y===-207?7:2,-445,y,443,y)
     const hx=155*s
     c.save();c.translate(hx,-60);c.rotate(-.045*s)
     c.fillStyle=pine;c.beginPath();c.arc(0,0,89,0,TAU);c.fill()
     c.fillStyle=paper;c.beginPath();c.arc(0,0,83,0,TAU);c.fill()
     loon(c,7,5,1.63)
     c.restore()
     c.save();c.translate(-54*s,4)
     if(s===1){
       type('THE DAILY',0,-94,'bold 31px Graduate, serif',229,port)
       type('Loon',0,7,'138px Yellowtail, cursive',255)
       type('ALL THE NEWS THAT FLIES',0,49,'bold 15px Georgia,serif',231,port)
     }else{
       type('BELLWETHER U.',0,-101,'bold 26px Graduate, serif',239)
       type('AIR MAIL',0,-14,'72px Alfa, serif',229,port)
       line(c,pine,4,-110,8,110,8)
       type('L A K E   S U P E R I O R',0,51,'bold 20px sans-serif',224)
     }
     c.restore()
     c.restore()
     // Stripes match the colours on the sign-out tag, inside and out.
     polygon(c,pine,536*s,-141,853*s,136,813*s,634,649*s,535)
     polygon(c,port,552*s,-133,836*s,171,716*s,661,673*s,500)
     line(c,gold,17,s*611,-60,s*716,512)
     line(c,paper,7,s*625,-54,s*730,505)
     // Airmail border, hand-set at the trailing edge.
     for(let i=0;i<20;i++){
        const x=i*34+42,y=x*.483+36
        c.save();c.translate(x*s,y);c.rotate(.49*s)
        polygon(c,i&1?port:pine,-11,-8,6,-8,14,12,-3,12)
        c.restore()
     }
     yield
   }
   // A generous folded spine and exposed registration ink.
   for(const s of [-1,1]){
      polygon(c,pine,0,-545,138*s,193,0,194)
      polygon(c,gold,0,-521,118*s,187,0,190)
      polygon(c,port,0,-489,91*s,181,0,181)
      line(c,paper,6,0,-412,56*s,172)
      line(c,port,21,0,-500,s*744,205)
      line(c,gold,9,0,-463,s*733,219)
   }
   c.rotate(.081)
   c.fillStyle=paper;c.beginPath();c.arc(0,-18,61,0,TAU);c.fill()
   loon(c,4,-14,1.22)
   }
   c.restore()
   // One full-resolution swatch gives 34,000 ink skips across the sheet
   // without issuing 34,000 tiny draw calls on the unlock frame.
   const grain=paperCanvas(384,256)
   if(grain)for(let i=0;i<2125;i++){
       grain.fillStyle=random()<.44?'rgba(78,36,18,.102)':'rgba(255,249,215,.15)'
       grain.fillRect(random()*384,random()*256,.5+random()*8,.5+random()*2)
       if(i%536===535)yield
   }
   if(grain)for(let j=0;j<4;j++)for(let i=-1;i<4;i++){
      c.drawImage(grain.canvas,i*384+j*89,j*256)
   }
   yield
 }
 if(map)map.anisotropy=4
 return new T.MeshLambertMaterial({map,vertexColors:true,emissive:0x341809,emissiveMap:map,side:T.DoubleSide})
}

// Spanwise stations. The knuckle near the tip becomes a winglet, the
// folded centre stands up like a book's spine. The trailing V leaves
// room to see the rider and both wrists from behind.
const ribs=[
 //   x    nose    aft    rise    bow    droop
   [0,    -1.54,  .212, .189,  .066, .053],
   [.11,  -1.45,  .253, .114,  .053, .082],
   [.33,  -1.264, .374, .085,  .081, .066],
   [.46,  -1.136, .431, .137,  .073, .068],
   [1.35,  -.364, .873, .139,  .076, .081],
   [1.96,   .203,1.177, .054,  .047, .047],
   [2.065,  .298,1.227, .059,  .036, .043],
   [2.257,  .538,1.382, .317,  .017, .031]
]
const tipZ=1.271
function leaf(side,material){
 const b=new Boards()
 const point=(i,t)=>{
    const [x,lead,tail,y,bow,droop]=ribs[i]
    return [side*x,y+bow*sin(4*t)-droop*t,mix(lead,tail,t)]
 }
 const tex=(a)=>[.5+a[0]*.214,.5-a[2]*.311]
 const strips=[0,.069,.19,.68,.965,1]
 for(let i=0;i<ribs.length-1;i++)for(let j=1;j<strips.length;j++){
   const u=strips[j-1],v=strips[j]
   const corners=[point(i,u),point(i,v),point(i+1,v),point(i+1,u)]
   if(side<0)corners.reverse()
   const hue=j===1?0xfde3bc:i===0?0xfff6de:j===5?0xe7c49d:0xffffff
   b.quad(...corners,hue,corners.flatMap(tex))
 }
 // The turned-over corners show an umber lining underneath.
 for(let i=0;i<ribs.length-1;i++){
   const a=point(i,0),d=point(i+1,0),aa=point(i,.38),dd=point(i+1,.38)
   aa[1]-=.059;dd[1]-=.059
   b.quad(a,d,dd,aa,0xd59863,[.031,.733,.031,.166,.032,.166,.032,.733])
   const e=point(i,1),f=point(i+1,1)
   b.quad(e,[e[0],e[1]-.018,e[2]-.009],[f[0],f[1]-.018,f[2]-.009],f,0xd19f73,[.023,.36,.027,.36,.029,.36,.027,.36])
 }
 const panel=b.mesh(side<0?'Airmail · port':'Loon · starboard',material,true)
 const a=new Yard()
 // Taut cross-wires, warm brass staples and a binding along the tip.
 const cap=(p)=>a.stud(...p,.023,C.gold,7)
 const ends=[]
 for(let i=0;i<8;i++){
    const p=point(i,.026)
    p[1]-=.037;ends.push(p)
 }
 a.pipe(ends,.019,C.coal,5)
 for(const i of [1,3,5,7])cap(ends[i])
 const bow=point(5,.51),tip=point(7,.935),knot=point(6,.58)
 bow[1]-=.034
 a.rail([0,-.082,-.12],bow,.018,C.light,7,.012)
 a.rail([0,-.094,.065],knot,.006,C.coal,5)
 a.rail(knot,tip,.008,C.pine,5)
 a.rail(point(7,.036),tip,.013,C.red,6)
 a.stud(...tip,.033,C.honey)
 a.stud(...knot,.031,C.gold)
 panel.add(a.mesh('Folds and bindings'))
 return panel
}
function frame(){
 const a=new Yard()
 for(const s of [-1,1]){
    a.rail([0,-.038,-.269],[s*.475,-.662,-.366],.021,C.silver)
    a.rail([0,-.006,.054],[s*.474,-.659,-.366],.013,C.coal)
    a.rail([s*.26,-.662,-.366],[s*.468,-.662,-.366],.029,C.pine,9)
    for(let i=0;i<9;i++)a.rail([s*(.262+.024*i),-.662,-.366],[s*(.27+.024*i),-.662,-.366],.031,C.oak,8)
    a.stud(s*.47,-.661,-.366,.034,C.gold)
    a.rail([s*.107,.038,.129],[0,-.01,-1.413],.019,C.pine)
 }
 a.rail([0,-.048,-1.368],[0,-.052,.183],.031,C.night)
 a.rail([0,-.048,-1.378],[0,.186,-1.53],.029,C.honey)
 a.rail([-.473,-.662,-.366],[.473,-.662,-.366],.019,C.coal)
 a.box(0,-.064,-.199,.193,.102,.317,C.red,.027,12)
 for(const z of [-.288,-.119])a.rail([-.115,-.065,z],[.115,-.065,z],.018,C.gold)
 a.stud(0,.115,.218,.052,C.honey,8)
 return a.mesh('Cane truss and handgrips')
}

// Woven tails pinned to the wingtips. A bank pulls each tail downhill
// while airspeed and gusts change the wavelength at the free end.
function streamers(){
 const count=19,geo=new T.BufferGeometry(),idx=[],rgb=[],arr=new Float32Array((count+1)*4*3)
 let n=0
 for(const s of [-1,1])for(let i=0;i<=count;i++){
    const c=new T.Color(i===count||i===count-3?C.ivory:i===count-1?C.honey:s<0?0xc72e18:C.orange)
    rgb.push(c.r,c.g,c.b,c.r,c.g,c.b)
    if(i)idx.push(n-2,n,n-1,n-1,n,n+1)
    n+=2
 }
 geo.setIndex(idx)
 geo.setAttribute('position',new T.BufferAttribute(arr,3).setUsage(T.DynamicDrawUsage))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:0x431004})
 const mesh=new T.Mesh(geo,mat)
 mesh.frustumCulled=false;mesh.name='Typewriter ribbon'
 const glow=starlight(arr,count)
 mesh.add(glow.stars)
 const root=V()
 function dip(d){
   const night=!!d?.ink,butterfly=typeof d==='string'
   const color=geo.attributes.color
   const paint=new T.Color()
   let j=0
   for(const s of [-1,1])for(let i=0;i<=count;i++){
     paint.set(i===count||i===count-3?C.ivory:i===count-1?C.honey:
       night?s<0?0x87f1d3:0xbe9cff:butterfly?i%4===0?0x3f2c25:0xec6620:s<0?0xc72e18:C.orange)
     for(let v=0;v<2;v++)color.setXYZ(j++,paint.r,paint.g,paint.b)
   }
   color.needsUpdate=true
   mat.emissive.set(night?0x1d424a:0x431004)
 }
 function update(p,t,gust,leaves,light){
   let j=0
   const v=smooth(4.5,19,p.speed)
   for(const s of [-1,1]){
      const wing=leaves[s<0?0:1]
      wing.updateMatrix()
      root.set(2.257*s,.277,tipZ).applyMatrix4(wing.matrix)
      for(let i=0;i<=count;i++){
         const f=i/count,flutter=8.25*f-(11.7+v*6+gust*2)*t+s
         const x=root.x+s*.15*f-.506*p.glideRoll*f*f+.068*sin(flutter*.73)*f
         const y=root.y-.099*f-.19*(1-v)*f*f+.158*f*sin(flutter)
         const z=root.z+f*(.841+.32*v)
         const a=.79*sin(flutter*.55),w=.047*(1-.52*f)*(i===count?.08:1)
         for(const d of [-1,1]){
            arr[j++]=x+d*w*cos(a);arr[j++]=y+d*w*sin(a);arr[j++]=z
         }
      }
   }
   geo.attributes.position.needsUpdate=true
   geo.computeVertexNormals()
   glow.shine(t,light)
 }
 return {mesh,update,dip}
}

function brooch(){
 const a=new Yard()
 const tip=[.041,.016,.004],tail=[-.039,.018,.003],base=[-.01,-.009,.008],toe=[-.019,-.025,.001]
 const face=(u,v,w,c)=>{
    const i=a.v.length/3
    for(const pt of [u,v,w])a.pt(...pt,0,0,1,c)
    a.index.push(i,i+1,i+2)
 }
 face(tail,base,tip,C.milk);face(toe,tip,base,C.honey)
 for(const pt of [tail,base,toe])a.rail(pt,tip,.0019,C.gold,5)
 a.rail(base,tail,.0021,C.gold,5);a.rail(base,toe,.0021,C.gold,5)
 const m=a.mesh('Third pin · a paper plane')
 m.position.set(-.047,.001,.169)
 return m
}
export function press(g){
 const p=g.player
 let root,joint,bar,tails,leaves,pin,pad,origami,printing,printed,run
 const edition=()=>activeEdition(g)
 function* reissue(){
    const note=edition()
    const ink=yield* plate(g,note)
    // Both wings share a full plate. Wait until the new sheet is ready,
    // then swap them together and retire the old texture immediately.
    const old=leaves[0].material
    for(const leaf of leaves)leaf.material=ink
    old.map?.dispose();old.dispose()
    printed=note;tails.dip(note)
 }
 function* setup(){
    if(g.hero?.bones?.[5]){
       pin=brooch()
       g.hero.bones[5].add(pin)
    }
    yield
    printed=edition()
    const ink=yield* plate(g,printed)
    pad=contact(g)
    bar=frame();tails=streamers();tails.dip(printed)
    yield
    leaves=[leaf(-1,ink),leaf(1,ink)]
    root=new T.Group();root.name='The Daily Loon · Sunday edition'
    joint=new T.Group()
    joint.add(bar,...leaves,tails.mesh);root.add(joint)
    origami=folding(root,joint,bar,leaves,tails)
    g.scene.add(root)
 }
 function reset(){
    if(root)root.visible=false
    pad?.reset()
 }
 function update(dt,api,u){
   if(!root&&api.can&&g.scene){
      printing??=setup()
      do{
         if(printing.next().done){printing=null;break}
      }while(p.glide>.002)
   }
   if(!root)return
   if(run||printed!==edition()){
      run??=reissue()
      if(run.next().done)run=null
   }
   pad.update(api)
   const k=p.glide
   root.visible=k>.002&&!g.view.close&&p.mode==='foot'
   if(pin)pin.visible=api.can&&!root.visible
   if(!root.visible)return
   if(printed?.ink)leaves[0].material.emissive.setRGB(.84,.977,1.14).multiplyScalar(.14+.75*(1-(g.light??1)))
   const t=g.time,gust=g.weather?.gust||0
   root.position.set(p.x,p.y,p.z)
   root.rotation.y=-p.yaw
   origami(u,p,pin)
   const open=smooth(.32,.83,u)
   for(let i=0;i<2;i++){
      const s=i===0?-1:1
      const tremor=.015*sin(t*10.5+s)+.011*sin(t*4.5)+.019*gust*sin(t*6.89)
      leaves[i].rotation.z=s*(.301*(1-open)+open*(tremor+.036*api.lift))
   }
   if(tails.mesh.visible)tails.update(p,t,gust,leaves,api.active?api.star:0)
 }
 return {reset,update}
}
