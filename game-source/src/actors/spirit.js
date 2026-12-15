// An away jersey, a borrowed jacket or a lab coat can all carry the
// same crest. The student who made a quilt square gets that exact
// square on the other sleeve. The neck stays clear for knitted scarves.
import * as T from '../vendor/three.module.js'
import {arms,legacy,monogram,school,forest,tan,linen,cedar} from '../college/arms.js'
import {core,limbs,pack,head} from './outfits.js'
import {patch} from '../workbench/fabric.js'
const {sqrt,abs}=Math
const crests=Object.keys(legacy)
const letter=16,date=17,squares=18,cols=6,rows=4,size=128
const clubs={
 'Quiet Ride':'archives','Cycling club':'pedal','Mural club':'art','Canoe club':'paddle',
 'Kite maker':'jump','Acoustician':'music','Campus radio':'music','Songwriter':'music',
 'Watercolourist':'art','Garden club':'wild','Mountaineer':'hike','Ropes instructor':'hike',
 'Hill club':'hike','Coach':'sport','Trainer':'sport','Keeper':'sport','Umpire':'sport',
 'Editor':'photo','Retired dean':'bell','Archivist':'archives'
}
export function faculty(n,v){
 if(n.slot?.cargo)return 'trade'
 return school(n.slot?.home||n.building?.id)||clubs[n.role]||(v?.uniform?'sport':null)
}
let fleece
function wool(){
 if(fleece)return fleece
 const canvas=document.createElement('canvas')
 canvas.width=size*cols;canvas.height=size*rows
 const c=canvas.getContext('2d')
 if(!c)return
 const sample=document.createElement('canvas')
 sample.width=sample.height=size
 for(let j=0;j<cols*rows;j++){
   c.save()
   c.translate(size*(.5+j%cols),size*(.5+(j/cols|0)))
   const h=size-12
   if(j===letter){
     monogram(c,0,0,h,linen,linen)
     monogram(c,0,0,h*.921,tan,forest)
     // A cut chenille edge on the shadowed side of the B.
     c.strokeStyle=linen;c.lineWidth=2;c.setLineDash([3,4])
     c.strokeRect(-23,-42,2,42)
   }else if(j===date){
     c.fillStyle=cedar;c.fillRect(-60,-57,120,114)
     c.fillStyle=tan;c.fillRect(-57,-50,114,100)
     c.fillStyle=forest;c.textAlign='center';c.textBaseline='middle'
     c.scale(.58,1)
     c.font='bold 92px Georgia,serif';c.fillText('1891',0,6,181)
   }else if(j>=squares){
     c.fillStyle=linen;c.fillRect(-60,-60,120,120)
     c.drawImage(patch(sample,j-squares),-56,-56,112,112)
   }else arms(c,0,0,h,crests[j])
   c.restore()
 }
 // A diagonal glint on the weft. No extra pixels outside the stitching.
 c.globalCompositeOperation='source-atop'
 for(let x=-canvas.height;x<canvas.width;x+=4){
   c.strokeStyle=x%8?'#ffefe233':'#170d251c';c.lineWidth=1
   c.beginPath();c.moveTo(x,0);c.lineTo(x+canvas.height,canvas.height);c.stroke()
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=3
 fleece=new T.MeshLambertMaterial({map,alphaTest:.41,emissiveMap:map,emissive:0x4d4336})
 return fleece
}
function embroider(v,shield,work,job){
 const g=new T.BufferGeometry(),xyz=[],idx=[],uv=[],joint=[]
 // UVs follow strips curved over the garment. Rigid vertex weights
 // keep lettering crisp through every bend of the elbow and pack.
 function strip(tile,bone,shape,n=1){
   for(let j=0;j<=n;j++){
     const u=j/n,base=joint.length
     for(let k=0;k<=1;k++){
       xyz.push(...shape(u-.5,k-.5))
       uv.push((tile%cols+u)/cols,1-((tile/cols|0)+1-k)/rows)
       joint.push(bone)
     }
     if(j)idx.push(base-2,base,base+1,base-2,base+1,base-1)
   }
 }
 if(v.hero||v.uniform){
   if(v.hero){
     const label=new T.Euler(-.115,0,-.034)
     const fold=new T.Euler(0,-.275,0)
     const brim=new T.Vector3(0,.234,.011),tag=new T.Vector3(.054,.004,-.183)
     strip(letter,head,(x,y)=>new T.Vector3(-.049*x,.049*y-.006,-.0101).applyEuler(fold).add(tag).applyEuler(label).add(brim).toArray())
   }
   if(v.pack){
     strip(shield,pack,(x,y)=>[-.032+.104*x,-.085+.102*y,.16])
     strip(date,pack,(x,y)=>[.084*x,.111+.042*y,.1365])
   }
   if(v.uniform&&!job){
     strip(letter,core,(u,t)=>{
       const x=.094+.121*u,y=.298+.117*t
       const depth=.142+.009*t
       return [-x*v.width,y,-depth*(1-(abs(x)/.195)**2.55)**.392]
     },6)
   }
 }
 if(job&&shield>=0){
   const lane=job==='lake'?.091*(.42+.58*v.width):0
   const y=job==='pass'?.239:.246,z=job==='lake'?-.192:job==='pass'?-.183:-.172
   strip(shield,core,(u,h)=>[lane-.103*u,y+.104*h,z])
 }
 function sleeve({s,upper},tile){
   const side=tile>=squares?.086:.109
   strip(tile,upper,(u,t)=>{
     const y=-.169+.327*t,r=.093+.004*t,z=-u*side*s
     return [s*sqrt(r*r-z*z),y,z]
   },8)
 }
 if(shield>=0)sleeve(limbs[1],shield)
 if(work>=0)sleeve(limbs[0],squares+work)
 else if(v.uniform)sleeve(limbs[0],letter)
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('skinIndex',new T.Uint8BufferAttribute(joint,1))
 const weights=new Uint8Array(joint.length*4)
 for(let j=0;j<joint.length;j++)weights[j*4]=255
 g.setAttribute('skinWeight',new T.BufferAttribute(weights,4,true))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
export function spirit(rig,v,n,near,job){
 const key=near&&(v.hero?n.crest||'bell':faculty(n,v))
 const patch=v.hero&&n.mended?v.id:n.streetPatch
 const work=near&&Number.isInteger(patch)&&patch>=0&&patch<6?patch:-1
 const visible=!!key||work>=0
 if(rig.spirit)rig.spirit.visible=visible
 if(!visible||typeof document==='undefined')return
 const tile=key?Math.max(0,crests.indexOf(key)):-1
 const layer=job?job==='pass'?1:job==='lake'?2:3:0
 const pattern=tile+1+17*(work+1+7*((v.id||0)+6*layer))
 if(rig.spirit?.pattern===pattern)return
 const mat=wool()
 if(!mat)return
 const geometry=embroider(v,tile,work,job)
 if(!rig.spirit){
   const {mesh}=rig
   const detail=rig.spirit=new T.SkinnedMesh(geometry,mat)
   detail.name='Bellwether • spiritwear'
   detail.bind(mesh.skeleton,mesh.bindMatrix)
   detail.boundingSphere=mesh.boundingSphere
   detail.receiveShadow=true
   rig.root.add(detail)
 }else{
   rig.spirit.geometry.dispose()
   rig.spirit.geometry=geometry
 }
 rig.spirit.pattern=pattern
}
