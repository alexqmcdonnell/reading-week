// The baristas trade instant prints. The newest three hang on the slatted
// front of each café counter until someone else takes a turn at the jug.
import {offset} from '../../shore.js'
import {group,model,canvas,flag,drop} from '../../fieldwork/art.js'
import {crema,liquid,size} from './crema.js'
import {shapes,sketch} from './cocoa.js'
const {hypot,PI}=Math
function valid(p){
 return Number.isInteger(p?.id)&&p.id>=0&&p.id<shapes.length&&typeof p.who==='string'
   &&typeof p.foam==='string'&&p.foam.length===2134&&Array.isArray(p.faces)&&p.faces.length<=2&&p.faces.every(f=>
    f&&Number.isFinite(f.x)&&Number.isFinite(f.z)&&Number.isFinite(f.r)&&f.r>0&&f.r<=1)
}
function prints(g){
 const album=g.profile?.notes?.steam
 return Array.isArray(album)?album.slice(0,3).filter(valid):[]
}
export function savePrint(g,cup,faces,order,mate,scarf){
 const shot={id:order,foam:cup.keep(),faces,scarf,who:mate.first||'a friend'}
 const notes=g.profile.notes??={}
 notes.steam=[shot,...prints(g).slice(0,2)]
 return shot
}
export function print(c,p){
 const foam=crema()
 if(!valid(p)||!foam.load(p.foam))return false
 const shape=shapes[p.id]
 const work=document.createElement('canvas')
 work.width=work.height=size
 const ctx=work.getContext('2d')
 liquid(ctx)(foam)
 ctx.translate(size/2,size/2);ctx.scale(size/2,size/2)
 sketch(ctx,shape,p.faces,0,0,0,p.scarf)
 c.fillStyle='#fff5d3';c.fillRect(0,0,312,368)
 c.fillStyle=p.id%2?'#0e5552':'#942929';c.fillRect(12,12,288,288)
 c.fillStyle='#fff6d9'
 c.beginPath();c.arc(156,156,128,0,2*PI);c.fill()
 c.save()
 c.beginPath();c.arc(156,156,120,0,2*PI);c.clip()
 c.drawImage(work,36,36)
 c.restore()
 c.font='italic bold 43px serif';c.fillStyle='#352122';c.textAlign='center'
 c.fillText('You & '+p.who.slice(0,18),156,351,262)
 return true
}
function unroll(g,b,album,photo){
 const layout=b.id==='mugs'?[-2.51,-1.88,0]:b.id==='owl'?[-4.714,-2.441,0]:[8.034,4.793,PI]
 const [x,z]=offset(b,layout[0],layout[1]),r=b.rot+layout[2]
 const root=group(g.scene,x,b.y,z)
 root.rotation.y=r;root.name='Counter proofs • '+b.id
 model(root,m=>{
   for(let i=0;i<album.length;i++){
     const u=i===0?-.896:i===1?.933:-1.367
     m.block(u,.536,.464,.429,.503,.012,0x301a1a,.006)
     m.rod([u,.763,.473],[u,.763,.519],.028,0xc12421,8,.027,true)
     m.oval(u-.01,.771,.523,.011,.011,.008,0xf69758,6)
   }
 })

 for(let i=0;i<album.length;i++){
   const map=photo(album[i])
   const card=flag(root,.419,.495,map,i===0?-.898:i===1?.931:-1.369,.541,.474)
   card.rotation.z=i===0?.029:-.023
   card.material.transparent=false
 }
 return root
}
export function steamShop(g){
 if(!g.scene||!globalThis.document?.createElement)return
 const stalls=['mugs','owl','market'].map(id=>g.world.byId?.get(id)).filter(Boolean).map(b=>({b,print:null}))
 const copies=new Map()
 function photo(shot){
   if(copies.has(shot))return copies.get(shot)
   const texture=canvas(312,368,c=>print(c,shot))
   texture.userData.kept=true
   copies.set(shot,texture)
   return texture
 }
 // The Wren print room can have the same circular crop as the counter.
 function latest(){
   const first=g.profile?.notes?.steam?.[0]
   return valid(first)?first:null
 }
 function stamp(c,x,y,size,ink='#c33a32'){
   const shot=latest()
   if(!shot)return false
   c.save();c.translate(x,y);c.scale(size,size)
   c.fillStyle=ink;c.strokeStyle=ink;c.lineWidth=.09
   c.beginPath();c.ellipse(.466,.04,.14,.134,0,0,2*PI);c.stroke()
   c.beginPath();c.arc(0,0,.5,0,2*PI);c.fill()
   c.beginPath();c.arc(0,0,.459,0,2*PI);c.clip()
   c.drawImage(photo(shot).image,28,28,256,256,-.46,-.46,.92,.92)
   c.restore()
   return true
 }
 let current
 function update(dt,active){
   const album=g.profile.notes?.steam
   if(current!==album){
     current=album
     const keep=prints(g)
     for(const [shot,map] of copies)if(!keep.includes(shot)){
       map.dispose()
       copies.delete(shot)
     }
     for(const stall of stalls)if(stall.wall){
       drop(stall.wall);stall.wall=null;stall.print=null
     }
   }
   if(!album||!album.length)return
   const p=g.camera?.position||g.player
   for(const stall of stalls){
     const {b}=stall,near=!active&&hypot(p.x-b.x,p.z-b.z)<24
     if(near&&stall.print!==album){
       stall.print=album
       const saved=prints(g)
       stall.wall=saved.length?unroll(g,b,saved,photo):null
     }
     if(stall.wall)stall.wall.visible=near
   }
 }
 return {update,print:stamp,get latest(){return latest()}}
}
