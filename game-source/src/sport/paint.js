// Court surfaces in metres. Painted chalk, a worn base path and the
// centre crest are as much landmarks as they are rules for the games.
import * as T from '../vendor/three.module.js'
import {arms,monogram,forest,tan,cedar} from '../college/arms.js'
import {rng} from '../shore.js'
import {gridironPaint} from './west.js'
import {fixedSheet} from '../residency.js'
const {min,max,sin,cos,sqrt,PI,floor,abs,ceil}=Math,tau=2*PI
const paper='#fff2d1',gold='#ebae4b'
const dimensions={
 hoops:[18.46,32.464,0],tennis:[18.6,32.4,0],soccer:[63.8,106,0],baseball:[91,65,27]
}
function paint(f){
 const [w,d,v0]=dimensions[f.id]
 const lite=f.g.quality===0
 const longest=f.id==='soccer'&&!lite?2048:lite?768:1376
 const a=document.createElement('canvas')
 const scale=longest/max(d,w)
 a.width=Math.round(w*scale);a.height=Math.round(d*scale)
 const c=a.getContext('2d'),R=rng(93571)
 c.translate(a.width*.5,a.height*.5+v0*scale);c.scale(scale,-scale)
 const fill=(u,v,width,len,col)=>{
  c.fillStyle=col;c.fillRect(u-width*.5,v-len*.5,width,len)
 }
 function rect(u,v,width,len,col=paper,widthLine=.074){
   c.strokeStyle=col;c.lineWidth=widthLine
   c.strokeRect(u-width*.5,v-len*.5,width,len)
 }
 function arc(u,v,r,from=0,to=tau,width=.074,col=paper){
  c.beginPath();c.arc(u,v,r,from,to)
  if(!width){c.fillStyle=col;c.fill()}
  else{c.strokeStyle=col;c.lineWidth=width;c.stroke()}
 }
 function line(u,v,x,z,width=.074,col=paper){
  c.beginPath();c.moveTo(u,v);c.lineTo(x,z)
  c.strokeStyle=col;c.lineWidth=width;c.stroke()
 }
 function type(text,u,v,size,width,colour,font='serif'){
   c.save();c.translate(u,v);c.scale(1,-1)
   c.font='bold '+(size*100)+'px '+font
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=colour
   c.scale(.01,.01);c.fillText(text,0,0,width*100)
   c.restore()
 }
 function leaf(x,y,m,col){
  const q=[[0,.97],[.188,.62],[.336,.75],[.287,.265],[.593,.461],[.611,.259],[.937,.31],[.825,.082],[.957,-.097],[.484,-.439],[.553,-.63],[.069,-.55],[.024,-.913]]
  c.beginPath()
  for(const [u,v] of q)c.lineTo(x+m*u,y+m*v)
  for(const [u,v] of q.reverse())c.lineTo(x-m*u,y+m*v)
  c.closePath();c.fillStyle=col;c.fill()
 }
 function mown(w,d,v0,period){
  fill(0,v0,w,d,'#4d8440')
  for(let i=-d*.5;i<d*.5;i+=period*2)fill(0,v0+i+period*.5,w,period,'#568e46')
 }
 if(f.id==='hoops'){
  fill(0,0,w,d,forest)
  rect(0,0,w-.21,d-.21,tan,.109)
  rect(0,0,w-.714,d-.714,tan,.044)
  fill(0,0,15,28,'#336c5b')
  for(let i=-7;i<=7;i++)fill(i,0,.412,27.9,'rgba(55,116,102,.13)')
  rect(0,0,15,28)
  line(-7.486,0,7.486,0)
  for(const sign of [-1,1]){
    c.save()
    if(sign<0)c.rotate(PI)
    fill(0,11.1,4.9,5.8,'#b8663b')
    rect(0,11.1,4.9,5.8)
    arc(0,8.2,1.8,PI,tau)
    for(let i=0;i<7;i++)arc(0,8.2,1.8,i*PI/7,(i+.56)*PI/7)
    for(const s of [-1,1]){
      line(6.6*s,14,6.6*s,11.01)
      for(let i=0;i<4;i++)line(2.487*s,9.1+i*.84,2.73*s,9.1+i*.84)
      line(1.263*s,12.431,1.263*s,12.86)
      arc(s*4.951,10.981,.323,0,tau,.043,gold)
      leaf(s*4.951,10.981,.28,gold)
    }
    arc(0,12.425,6.75,PI+.211,tau-.211)
    arc(0,12.425,1.264,PI,tau)
    // At one end the varsity name, at the other a flowing script.
    if(sign>0)type('BELLWETHER',0,15.082,1.404,11.441,paper,'Graduate,serif')
    else type('Loons',0,15.18,1.765,6.857,tan,'Yellowtail,cursive')
    for(const s of [-1,1]){
      leaf(s*7.516,15.041,.604,tan)
      const start=sign>0?5.763:3.186
      line(start*s,15.122,s*6.566,15.122,.114,tan)
      line(start*s,14.942,s*6.328,14.942,.053,tan)
    }
    c.restore()
  }
  arc(0,0,2.328,0,tau,0,paper)
  arc(0,0,2.21,0,tau,0,cedar)
  arc(0,0,1.973,0,tau,0,forest)
  arc(0,0,1.882,0,tau,.047,tan)
  c.save();c.scale(1,-1);monogram(c,0,0,2.78);c.restore()
  c.save();c.rotate(PI*.5);type('BACKBOARD CLUB',0,-8.316,.63,10.668,tan,'Graduate,serif');c.restore()
 }else if(f.id==='tennis'){
  fill(0,0,w,d,'#22654f')
  rect(0,0,w-.198,d-.198,'#9dc698',.086)
  fill(0,0,10.97,23.77,'#265467')
  fill(0,0,8.23,12.8,'#306980')
  rect(0,0,10.97,23.77)
  rect(0,0,8.23,23.77)
  rect(0,0,8.23,12.8)
  line(0,-6.4,0,6.4)
  for(const s of [-1,1]){
    line(0,11.885*s,0,11.647*s)
    c.save()
    if(s<0)c.rotate(PI)
    type('N O R T H   C O U R T',0,14.481,.837,9.971,paper,'Graduate,serif')
    fill(-5.812,14.493,1.557,.067,tan)
    fill(5.812,14.493,1.557,.067,tan)
    c.scale(1,-1)
    arms(c,-7.712,-14.482,2.158,'sport')
    arms(c,7.712,-14.482,2.158,'sport')
    c.restore()
  }
 }else if(f.id==='soccer'){
  mown(w,d,0,7.018)
  gridironPaint(c,fill,line,type,leaf)
  for(const sign of [-1,1]){
   c.save();if(sign<0)c.rotate(PI)
   for(let i=0;i<739;i++){
    const m=R(),u=(R()-.5)*(7+29*m),v=52.5-15.8*m
    fill(u,v,.345+.967*R(),.31*R(),'rgba(170,128,69,.177)')
   }
   rect(0,44.25,40.32,16.5,paper,.135)
   rect(0,49.75,18.32,5.5,paper,.135)
   arc(0,41.5,.222,0,tau,0,paper)
   arc(0,41.5,9.15,PI+.645,tau-.645,.135)
   arc(-30.5,52.5,1.1,1.5*PI,tau,.135)
   arc(30.5,52.5,1.1,PI,1.5*PI,.135)
   c.restore()
  }
  rect(0,0,61,105,paper,.15)
  line(-30.5,0,30.5,0,.145)
  arc(0,0,9.15,0,tau,.141)
  arc(0,0,.216,0,tau,0,paper)
  leaf(0,0,6.74,'rgba(127,161,86,.47)')
 }else{
  const base=18.29/sqrt(2)
  c.beginPath()
  c.moveTo(0,-4.37);c.lineTo(4.406,0)
  c.arc(0,0,57.94,PI*.225,PI*.775)
  c.lineTo(-4.406,0);c.closePath()
  c.save();c.clip()
  mown(w,d,v0,4.54)
  c.beginPath();c.moveTo(0,-6)
  c.arc(0,0,31.09,0,PI);c.closePath()
  c.fillStyle='#ac6c45';c.fill()
  c.save();c.translate(0,base);c.rotate(PI/4)
  fill(0,0,14.83,14.83,'#558446')
  rect(0,0,15.2,15.2,'#809454',.3)
  c.restore()
  arc(0,13.716,2.349,0,tau,0,'#c58353')
  arc(0,0,2.309,0,tau,0,'#bf8658')
  arc(0,0,57.156,0,PI,1.48,'#c58956')
  for(const s of [-1,1]){
    line(0,0,42*s,42,.141)
    rect(s*.891,.132,.954,1.82,paper,.101)
    rect(s*16.063,11.476,.923,4.073,paper,.108)
    arc(s*base,base,2.196,0,tau,0,'#bd794c')
    fill(s*base,base,.483,.483,paper)
  }
  arc(0,2*base,2.114,0,tau,0,'#c48052')
  fill(0,2*base,.483,.483,paper)
  fill(0,13.737,1.051,.233,paper)
  fill(0,0,.477,.477,paper)
  type('CENTRE   FIELD',0,48.85,1.427,14.9,'#b1c678','Graduate,serif')
  c.restore()
 }
 // A patchy scrubbed surface, broken chalk and a few long loose fibres.
 c.globalCompositeOperation='source-atop'
 const count=lite?2816:7382
 for(let i=0;i<count;i++){
  const u=w*(R()-.5),v=v0+d*(R()-.5)
  const size=.36+R()*.61
  const span=max(.009,.83/scale)*size
  fill(u,v,span*3.38,span*1.392,i%2?'rgba(251,243,203,.157)':'rgba(17,25,29,.155)')
 }
 for(let i=0;i<88;i++){
   const x=w*(R()-.5),z=v0+d*(R()-.5)
   line(x,z,x+.381*R(),z+.572*R(),.015+.02*R(),i%3?'rgba(90,66,45,.132)':'rgba(243,231,198,.167)')
 }
 const tex=new T.CanvasTexture(a)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 fixedSheet(f.g,tex)
 return tex
}
// A mask riding the same topological level as the terrain, preserving
// the small slope toward Concession Nine and all four walking routes.
function apron(f,U){
 const {g}=f,[w,d,mid]=dimensions[f.id]
 const area=f.xyz(0,0,mid),reach=Math.hypot(w,d)*.5+3
 const tiles=(g.ground?.tiles||[]).filter(t=>Math.hypot(t.x-area.x,t.z-area.z)<reach+69)
 const cells=[],pos=[],uv=[],nor=[]
 const geo=new T.BufferGeometry()
 let n=0
 for(const t of tiles){
   const src=t.m.geometry,pts=src.attributes.position,norm=src.attributes.normal
   const lut=new Int32Array(pts.count).fill(-1)
   for(let i=0;i<pts.count;i++){
    const x=pts.getX(i),z=pts.getZ(i),{u,v}=f.local(x,z)
    if(abs(u)>w*.5+7||abs(v-mid)>d*.5+7)continue
    lut[i]=n++
    pos.push(x,pts.getY(i),z);uv.push(.5+u/w,.5+(v-mid)/d)
    nor.push(norm.getX(i),norm.getY(i),norm.getZ(i))
   }
   cells.push({src,lut,cache:new Map()})
 }
 if(!n)return ()=>{}
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const index=new T.BufferAttribute(new Uint16Array(n*6),1).setUsage(T.DynamicDrawUsage)
 geo.setIndex(index)
 const mat=new T.MeshLambertMaterial({map:paint(f),alphaTest:.47,polygonOffset:true,
   polygonOffsetFactor:-1.27,polygonOffsetUnits:-1.55})
 mat.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,U)
   shader.uniforms.pitchSize={value:new T.Vector2(w,d)}
   shader.fragmentShader=`
     uniform float nightGame;
     uniform sampler2D pitchGrain;
     uniform vec2 pitchSize;
   `+shader.fragmentShader.replace('#include <map_fragment>',
    'if(any(greaterThan(abs(vMapUv-.5),vec2(.5))))discard;\n #include <map_fragment>')
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
    `
     vec2 local=vMapUv-.5;
     vec2 cell=local*pitchSize;
     float enamel=texture2D(pitchGrain,cell*.32).r-.5;
     float rubber=texture2D(pitchGrain,cell*.0441).r-.5;
     outgoingLight*=1.+.36*enamel+.127*rubber;
     // Stadium pools overlap in the middle, leave dark corners and
     // catch just the white dye in the chalk at the edge of the court.
     vec2 cone=abs(local)-vec2(.226,.285);
     float footprint=1.-smoothstep(.116,.436,length(cone));
     vec3 wash=vec3(.763,.901,1.047)*(.242+.263*footprint);
     wash+=vec3(.211,.149,.057)*(1.-smoothstep(.0,.483,length(local)));
     float flood=smoothstep(.22,.913,nightGame);
     outgoingLight+=(.065+flood*wash)*diffuseColor.rgb;
     #include <opaque_fragment>
    `)
 }
 mat.customProgramCacheKey=()=> 'athletics-surfaces'
 const mesh=new T.Mesh(geo,mat)
 mesh.receiveShadow=true;mesh.name='West Field · '+f.name;mesh.renderOrder=1.38
 mesh.matrixAutoUpdate=false;g.scene.add(mesh)
 function topology(t){
  const src=t.src.index
  if(t.cache.has(src))return t.cache.get(src)
  const a=src.array,m=t.lut,out=[]
  for(let i=0;i<a.length;i+=3){
   const p=m[a[i]],q=m[a[i+1]],r=m[a[i+2]]
   if(p>=0&&q>=0&&r>=0)out.push(p,q,r)
  }
  const face=new Uint16Array(out)
  t.cache.set(src,face);return face
 }
 function draw(){
   const c=g.camera.position
   mesh.visible=(c.x-area.x)**2+(c.z-area.z)**2<(reach+(g.quality===0?166:256))**2
   if(!mesh.visible)return
   let dirty=false
   for(const t of cells)if(t.last!==t.src.index){dirty=true;t.last=t.src.index}
   if(!dirty)return
   let total=0
   for(const t of cells){
    const f=topology(t)
    index.array.set(f,total);total+=f.length
   }
   geo.setDrawRange(0,total);index.clearUpdateRanges();index.addUpdateRange(0,total)
   index.needsUpdate=true
 }
 draw()
 return draw
}
export function courts(fields,U){
 const pixels=new Uint8Array(128*128),random=rng(63836)
 for(let i=0;i<pixels.length;i++)pixels[i]=Math.round(random()*255)
 const grain=new T.DataTexture(pixels,128,128,T.RedFormat)
 grain.generateMipmaps=true;grain.minFilter=T.LinearMipMapLinearFilter;grain.magFilter=T.LinearFilter
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.needsUpdate=true
 const surface={nightGame:U.nightGame,pitchGrain:{value:grain}}
 const layers=Object.values(fields).filter(f=>f.id!=='hockey'&&f.id!=='football').map(f=>apron(f,surface))
 return ()=>{for(const layer of layers)layer()}
}
