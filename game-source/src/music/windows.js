// The same sleeve hangs at the listening windows. A shop's own
// sampler gives way to the student's copy once it has been pressed.
import * as T from '../vendor/three.module.js'
import {Sculpt} from '../actors/sculpt.js'
import {offset} from '../shore.js'
import {printSleeve} from './sleeves.js'
const {sin,cos,hypot,max,min,abs,round,PI}=Math
const local={
 mugs:{title:'Double Double',rows:[43,17,9,1],bank:[0,0,2,0],seed:0x15886b,
    hook:[0,4,2,1,2,0,3,5,4,2,4,2]},
 discs:{title:'Sweater Weather',rows:[21,9,54,8],bank:[1,1,1,1],seed:0x800239,
    hook:[4,2,7,5,4,5,2,1,0,2,1,2]},
 fm:{title:'Radio Days',rows:[9,41,5,2],bank:[2,1,0,2],seed:0x452831,
    hook:[4,0,4,2,3,2,5,2,5,4,3,5]}
}
const before=['mugs','discs','fm']
function boxKit(){
 const b=new Sculpt()
 const brass=0xe3a545,ink=0x112636,honey=0xffb13b,trim=0x3b2022
 const board=(x,y,z,w,h,d,f,bvl=.004)=>b.block(x,y,z,w,h,d,f,bvl,10,12)
 // A split oak slat with two cords, the back faces into the cafe.
 board(0,0,-.016,.729,.752,.03,trim)
 board(0,0,.004,.698,.71,.013,0xd99547)
 for(const s of [-1,1]){
   board(0,s*.35,.019,.756,.041,.062,0x8b442c)
   board(0,s*.357,.052,.726,.012,.012,brass)
   b.rod([s*.228,.358,-.034],[s*.228,2.577,-.034],.006,trim,6)
   board(s*.228,.372,.031,.061,.057,.078,brass)
   b.oval(s*.228,.373,.073,.011,.011,.008,honey,7,4)
 }
 // One very small horn beneath the picture with an amber pilot lamp.
 board(0,-.43,-.009,.579,.162,.125,trim)
 board(0,-.43,.052,.553,.136,.033,brass)
 board(0,-.43,.073,.533,.12,.016,ink)
 for(let i=0;i<5;i++)board(-.043,-.472+i*.02,.085,.39,.008,.014,0x998669)
 b.rod([.209,-.432,.067],[.209,-.432,.096],.044,0xd38a3d,16,.041,true)
 board(.209,-.431,.097,.043,.024,.023,0x311d1c)
 const body=b.finish()
 for(const key of ['skinIndex','skinWeight','uv'])body.deleteAttribute(key)
 return {body,metal:new T.MeshBasicMaterial({vertexColors:true}),
   sheet:new T.PlaneGeometry(.654,.654),glass:new T.CircleGeometry(.027,14),
   glow:new T.MeshBasicMaterial({color:0xffb638})}
}
function windowAt(g,b){
 const school=b.kind==='arts'
 const n=max(1,round(((b.w+.34)/(school?3.66:3.81)-1)*.5))
 const side=b.id==='discs'?-1:1
 const u=side*((b.w+.34)/(n*2+1)+(school?0:.474))
 const [x,z]=offset(b,u,b.d*.5-.171)
 const [speakerX,speakerZ]=offset(b,u,b.d*.5+.394)
 return {b,id:b.id,x,y:b.y+(school?1.63:1.77),z,speakerX,speakerZ,dx:sin(b.rot),dz:cos(b.rot)}
}
function build(g,q,kit,face){
 const root=new T.Group()
 root.name='Radio Loon • '+q.b.name
 root.rotation.y=q.b.rot
 root.position.set(q.x,q.y,q.z)
 const cover=new T.Mesh(kit.sheet,face)
 const echo=new T.Mesh(kit.sheet,face)
 const lamp=new T.Mesh(kit.glass,kit.glow)
 echo.position.z=-.041;echo.rotation.y=PI
 cover.position.z=.021
 lamp.position.set(.209,-.432,.102)
 root.add(new T.Mesh(kit.body,kit.metal),cover,echo,lamp)
 g.scene.add(root)
 return {root,cover,echo,lamp}
}
function ink(song){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=384
 const c=canvas.getContext('2d')
 c.scale(.6,.6)
 printSleeve(c,song)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=2
 return new T.MeshBasicMaterial({map})
}
export function windows(g,fm,current,start,stop){
 const p=g.player
 const all=(g.world.buildings||[]).filter(b=>before.includes(b.id)||b.id==='butter'||b.id==='gallery').map(b=>windowAt(g,b))
 let kit
 const jackets=new Map()
 const image=q=>{
   const cut=current()
   if(!cut)return local[q.id]
   const art=cut.art?.type
   if(q.id==='butter'&&art!==4||q.id==='gallery'&&!(art>=0&&art<=3))return
   return cut
 }
 function update(playing){
   if(!g.scene||!globalThis.document?.createElement)return
   const view=g.camera?.position||p
   for(const q of all){
     const song=image(q)
     if(!song||abs(q.x-view.x)>34||abs(q.z-view.z)>34||abs(q.y-view.y)>19){
        if(q.model)q.model.root.visible=false
        continue
     }
     if(!q.model||song!==q.art){
       const old=q.art
       if(!kit)kit=boxKit()
       let material=jackets.get(song)
       if(!material){
         material=ink(song);jackets.set(song,material)
       }
       if(!q.model)q.model=build(g,q,kit,material)
       else q.model.cover.material=q.model.echo.material=material
       q.art=song
       if(old&&old!==song&&!all.some(o=>o.art===old)&&jackets.has(old)){
          const dead=jackets.get(old);jackets.delete(old)
          dead.map.dispose();dead.dispose()
       }
     }
     const model=q.model,hot=playing?.window===q
     model.root.visible=true
     model.lamp.visible=hot
     if(hot)model.lamp.scale.setScalar(.947+.247*cos(playing.age*PI*8))
   }
 }
 function nearest(limit){
   if(g.menu||g.activity||p.airborneRoof||p.gliding||p.loonRide||!p.grounded||
       p.mode!=='foot'&&p.mode!=='bike')return
   let nearest
   for(const q of all){
     const dx=p.x-q.x,dz=p.z-q.z
     if(abs(dx)>limit||abs(dz)>limit||q.dx*dx+q.dz*dz<.191||abs(q.b.y-p.y)>1.79)continue
     const d=hypot(dx,dz)
     if(d>=limit||!image(q))continue
     nearest=q;limit=d
   }
   return nearest
 }
 function hear(q,auto=false){
   const song=image(q)
   if(!song)return
   const playing=start(q.speakerX,q.speakerZ,auto,song,q)
   if(!playing)return
   g.bark?.('♫  '+song.title+'  ·  Radio Loon',q.speakerX,q.y+.77,q.speakerZ,3.12)
   return true
 }
 function offer(playing){
    const q=nearest(2.29)
    if(!q)return
    const on=playing?.window===q
    g.offer({id:'rl-'+q.id,label:on?'Stop music':'Hear record',icon:on?'mute':'disc',
      priority:on&&playing.dance?4.3:15,x:q.x,y:q.y,z:q.z,through:true,r:2.29,
      run:on?stop:()=>hear(q),secondary:{label:'Find studio',icon:'map',run(){
        g.navigate?.({...fm.tape,name:'Sound Press · Radio Loon'})
      }}})
 }
 return {nearest,hear,offer,update,all}
}
