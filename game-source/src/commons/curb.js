// Pencil Hill's herringbone apron, laid to replace the early boardwalk.
// Reuse the exact triangles beneath it so even far slopes remain still.
import * as T from '../vendor/three.module.js'
import {rng} from '../shore.js'
const {min,max,abs,PI,floor,cos,sin}=Math
let bricks
export async function warmHill(){
 if(globalThis.__bellwetherUnit||typeof Image==='undefined')return false
 try{
   const image=new Image()
   image.decoding='async'
   image.src='./commons/pavers.webp'
   await image.decode()
   if(image.width!==768||image.height!==768)return false
   const m=new T.Texture(image)
   m.wrapT=T.RepeatWrapping;m.anisotropy=4;m.colorSpace=T.SRGBColorSpace
   m.needsUpdate=true;bricks=m
   return true
 }catch{return false}
}
export function quarry(){
 if(bricks)return bricks
 const a=document.createElement('canvas'),n=768
 a.width=a.height=n
 const c=a.getContext('2d'),R=rng(198261)
 function rect(col,x,y,w,h,r=0){
   c.fillStyle=col
   if(!r)c.fillRect(x,y,w,h)
   else{c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fill()}
 }
 function ring(x,y,r,col,f=0){
  c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=c.strokeStyle=col;c.lineWidth=f||1
  if(f)c.stroke();else c.fill()
 }
 function colour(r,g,b,v){return 'rgb('+[r,g,b].map(i=>floor(i*v)).join(',')+')'}
 rect('#74594d',0,0,n,n)
 // Four courses interlock across each 90 degree turn. Each fired brick
 // receives its own mineral stain, arris highlights and bit of rough grit.
 function brick(x,y,w,h){
  const tint=R()*.28+.83,ch=R()*38
  rect(colour(137,88,72,tint),x,y,w,h,2)
  rect(colour(201,145,117,tint),x+.7,y+1,w-1.4,h-1.5,2)
  rect(colour(159+ch,99+ch*.64,83+ch*.53,tint),x+1.2,y+1.95,w-2.33,h-2.9,2)
  for(let i=0;i<w*.75;i++){
    rect(i%2?'rgba(30,12,8,.143)':'rgba(255,238,201,.23)',x+R()*w,y+R()*h,.8+R()*1.84,.7+R())
  }
 }
 const pitch=n/32
 for(let j=-3;j<36;j++)for(let i=-3;i<34;i++){
   const k=(i-j+2048)%4
   if(!k)brick(i*pitch,j*pitch,pitch*2,pitch)
   if(k===3)brick(i*pitch,j*pitch,pitch,pitch*2)
 }
 // Slate gutter and five different lengths of bush-hammered granite.
 rect('#605548',0,0,105,n)
 for(let i=-2;i<=20;i++){
   const h=n/12
   const t=.83+R()*.27
   rect(colour(123,129,122,t),1,i*h,36,h-2,1)
   rect(colour(152,159,151,t),2.4,i*h+.9,30,h-4,1)
   rect(colour(186,191,174,t),40,i*h*1.5,53,h*1.5-2,2)
   rect(colour(146,150,139,t),44,i*h*1.5+2,49,h*1.5-4,2)
   rect(colour(128,118,93,t),95,i*h,11,h-1)
 }
 rect('rgba(20,16,13,.13)',33,0,8,n)
 rect('rgba(255,250,192,.41)',41,0,3,n)
 rect('rgba(125,95,68,.6)',89,0,1.5,n)
 rect('#998b67',13,0,2.5,n)
 rect('#b39150',18,0,2,n)
 // A brass rosette at each storm grate. Student signature, class of ’96.
 rect('#4e4640',1,195,34,65,3)
 rect('#302d29',4,198,28,59,3)
 for(let i=0;i<8;i++){
  rect('#857d67',4,202+7*i,27,2.27,.9);rect('#a19883',6,203+7*i,24,1.34)
 }
 ring(66,226,16,'#574731')
 ring(66,226,13,'#bf9654',2)
 for(let i=0;i<10;i++){
  const a=i*PI/5
  ring(66+9*cos(a),226+9*sin(a),1.12,'#edbc71')
 }
 c.font='bold 12px serif';c.fillStyle='#edbc71';c.textAlign='center'
 c.fillText('96',66,230)
 for(let i=0;i<7602;i++)rect(i%2?'rgba(66,44,28,.143)':'rgba(255,249,209,.104)',R()*n,R()*n,1+R()*3,1.1+R())
 const tex=new T.CanvasTexture(a)
 tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
 tex.colorSpace=T.SRGBColorSpace
 return tex
}
const mapPaint=`
 vec2 p=vMapUv;
 float k=clamp(floor((p.y-46.5)/15.),0.,4.);
 float mid=.65*pow(clamp((p.y-54.)/15.,0.,5.),2.);
 float side=sign(p.x-mid);
 float u=abs(p.x-mid)-3.432;
 float wall=6.98-abs(p.x-.65*k*k);
 if(p.y<46.5||p.y>121.5||u<0.||wall<0.)discard;
 vec3 stone=texture2D(map,vec2(u*.16,p.y*.16+side*.271)).rgb;
 // Darken at the shopfronts and add the shallow wheel-polished gutter.
 float gutter=1.-smoothstep(.04,.28,abs(u-.113));
 float occlusion=mix(.52,1.,smoothstep(0.,2.19,wall));
 diffuseColor.rgb*=stone*occlusion*(1.-.147*gutter);
`
export function curb(g){
 const tiles=(g.ground?.tiles||[]).filter(t=>t.x>=-46&&t.x<=65&&t.z>0&&t.z<166)
 if(!tiles.length)return ()=>{}
 const geometry=new T.BufferGeometry()
 const material=new T.MeshLambertMaterial({
   map:quarry(),polygonOffset:true,polygonOffsetFactor:-.814,polygonOffsetUnits:-1.22
 })
 material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',mapPaint)
 }
 material.customProgramCacheKey=()=> 'october-paving'
 const cells=[],positions=[],uv=[],normals=[]
 for(const t of tiles){
   const src=t.m.geometry,pos=src.attributes.position,n=src.attributes.normal
   const lut=new Int32Array(pos.count).fill(-1)
   for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i)
    if(x< -13||x>24||z<39||z>130)continue
    lut[i]=positions.length/3
    positions.push(x,pos.getY(i),z);uv.push(x,z)
    normals.push(n.getX(i),n.getY(i),n.getZ(i))
   }
   cells.push({src,lut,byTopology:new Map()})
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const indices=new T.BufferAttribute(new Uint16Array(positions.length*2),1)
 indices.setUsage(T.DynamicDrawUsage);geometry.setIndex(indices)
 const mesh=new T.Mesh(geometry,material)
 mesh.name='Pencil Hill · 1996';mesh.renderOrder=1.05;mesh.matrixAutoUpdate=false
 mesh.receiveShadow=true
 g.scene.add(mesh)
 function topology(t){
  const idx=t.src.index
  let result=t.byTopology.get(idx)
  if(result)return result
  const a=idx.array,m=t.lut,subset=[]
  for(let i=0;i<a.length;i+=3){
    const p=m[a[i]],q=m[a[i+1]],r=m[a[i+2]]
    if(p>=0&&q>=0&&r>=0)subset.push(p,q,r)
  }
  result=new Uint16Array(subset);t.byTopology.set(idx,result)
  return result
 }
 function update(){
  const p=g.camera.position
  mesh.visible=(p.x-3)**2+(p.z-81)**2<(g.quality===0?136:200)**2
  if(!mesh.visible)return
  let changed=false
  for(const c of cells)if(c.src.index!==c.last){
    c.last=c.src.index;changed=true
  }
  if(!changed)return
  let len=0
  for(const c of cells){
    const list=topology(c)
    indices.array.set(list,len);len+=list.length
  }
  indices.clearUpdateRanges();indices.addUpdateRange(0,len);indices.needsUpdate=true
  geometry.setDrawRange(0,len)
 }
 update()
 return update
}
