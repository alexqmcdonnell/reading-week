import {fixedSheet} from '../residency.js'
import {lateType} from './typecase.js'
import {standards,rose} from './standards.js'
import {dormer,timberEye,grainMarks,aggregate} from './paintwork.js'
import {answer,weathered} from './peal.js'
import {paintedName} from './cards.js'
// The print shop. Four columns on the bottom row of the sheet are left
// as one continuous strip so every establishment can set its own type.
import {cams} from './crown.js'
import * as T from '../vendor/three.module.js'
import {image} from './paint.js'
import {SIGN,VINTAGE,LIVERY} from './fabric.js'

const {PI,cos,sin,floor,max,min,ceil,round}=Math
const ink='#153834',gold='#ffc45c',paper='#fff1cf',dark='#142029'
const canvas=(n,read=false)=>{
 const surface=document.createElement('canvas')
 surface.width=surface.height=n
 return surface.getContext('2d',read?{willReadFrequently:true}:undefined)
}
const rect=(ctx,x,y,w,h,f)=>{ctx.fillStyle=f;ctx.fillRect(x,y,w,h)}
const dots=(c,x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()}
function linear(c,a,b,k=480){
 const grad=c.createLinearGradient(0,0,0,k)
 grad.addColorStop(0,a);grad.addColorStop(1,b);return grad
}
function text(c,t,x,y,font,size,fill,maxw){
 c.fillStyle=fill;c.font=size+'px '+font;c.textAlign='center';c.textBaseline='middle'
 c.fillText(t,x,y,maxw)
}
function shape(c,pts,f){
 c.fillStyle=f;c.beginPath();c.moveTo(...pts[0])
 for(let i=1;i<pts.length;i++)c.lineTo(...pts[i])
 c.closePath();c.fill()
}
// Cut warm and cool blocks, bed them in mortar and expose occasional
// chipped corners. Offset courses match across repeats of each tile.
function coursing(c,R,mode){
 const brick=mode===1,slates=mode===2,clean=mode===6
 const rows=brick?26:slates?24:clean?10:15,columns=brick?12:slates?14:clean?5:7
 rect(c,0,0,480,480,brick?'#f9e7c4':slates?'#7c8695':'#8e8477')
 const W=480/columns,H=480/rows
 for(let j=0;j<rows;j++){
  let y=j*H
  const L=[0]
  for(let i=1;i<columns;i++)L.push(i*W+(clean||slates?0:(R()-.5)*(brick?5:32)))
  L.push(480)
  for(let i=0;i<columns;i++){
   const x=L[i]-(j%2)*W*.5,w=L[i+1]-L[i]
   const gray=round((slates?205:brick?224:236)-R()*(slates?58:brick?49:clean?13:27))
   const diff=round((R()-.5)*(brick?31:12))
   const base='rgb('+gray+','+(gray+diff*.4)+','+(gray+diff)+')'
   const dx=slates?.8:1.2,dy=slates?.3:1.15
   const chip=slates?0:clean?.2:R()*min(3,H*.15)
   for(let X=x;X<481;X+=480){
    const A=X+dx,B=y+dy,D=H-2*dy,E=w-2*dx
    rect(c,A,B,E,D,'#493e3b8c')
    shape(c,[[A+chip,B+1.5],[A+E,B+1.2],[A+E-.5,B+D-.2],[A+chip,B+D],[A,B+D-chip],[A,B+chip]],base)
    rect(c,A+chip,B+1.6,E-2*chip,1.55,'#fffcdf92')
    rect(c,A+.1,B+2,.9,D-4,'#ffffec71')
    rect(c,A+chip,B+D-1.1,E-2*chip,1.2,'#2a283539')
    if(slates){
     rect(c,A,B,E,D*.28,'#14273a3a')
     rect(c,A,B+1.25,E,.9,'#19344622')
    }
   }
  }
 }
 grainMarks(c,!clean,slates)
}
function timber(c,R,mode){
 const metal=mode===3,lap=mode===5,parquet=mode===7
 const N=metal?9:lap?17:parquet?20:16,H=480/N
 rect(c,0,0,480,480,'#81756c')
 if(metal){c.translate(480,0);c.rotate(PI*.5)}
 for(let i=0;i<N;i++){
  const y=i*H,t=round(211+R()*32),h=H-(parquet?1:0)
  rect(c,0,y,480,h,'rgb('+t+','+t+','+(t-(metal?-4:7))+')')
  if(metal){
   rect(c,0,y,480,5,'#4d4f6260');rect(c,0,y,480,2.1,'#26374c77')
   rect(c,0,y+h-3,480,2.9,'#fffdf4')
  }else{
   const n=parquet?2:1
   for(let j=0;j<n;j++){
    const x=(j*233.4+R()*160+45)
    rect(c,x,y,1.5,h,'#201a2355')
    dots(c,x-4,y+5,1.15,'#40393264');dots(c,x+5,y+h-5,1.1,'#483c3958')
   }
   rect(c,0,y,480,lap?4:1.4,lap?'#2d2b345a':'#332c3550')
   rect(c,0,y+h-2,480,1.5,'#fff9edd1')
   if(i%3===0)timberEye(c,62+(i*137)%370,y+h*.52,lap?7.42:5.28)
   for(let j=0;j<25;j++){
    const X=R()*505-60,Y=y+3+R()*(h-5)
    rect(c,X,Y,R()*165,.3+R(),j%5?'#32172012':'#fff8df76')
   }
  }
 }
}
function dial(c){
 dots(c,240,240,240,dark);dots(c,240,240,231,'#f5d295');dots(c,240,240,225,ink);dots(c,240,240,216,paper)
 dots(c,240,240,143,'#56382c');dots(c,240,240,138,'#fcdfaa')
 dots(c,240,240,122,'#b88738');dots(c,240,240,119,'#f7efd4')
 c.translate(240,240)
 for(let j=0;j<60;j++){
  const large=j%5===0
  rect(c,large?-3:-1.8,-215,large?6:3.6,large?12:8,dark)
  if(large){
   text(c,['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][j/5],0,-174,'serif','bold 56',dark,80)
   shape(c,[[-8,-80],[0,-115],[8,-80],[0,-63]],'#cf9638')
  }
  c.rotate(PI/30)
 }
 text(c,'B E L L W E T H E R',0,-44,'serif','bold 15',ink,153)
 text(c,'1 9 0 2',0,43,'serif','bold 19',ink,118)
}
function rosette(c){
 dots(c,240,240,240,dark);dots(c,240,240,231,paper);dots(c,240,240,216,ink)
 c.translate(240,240)
 for(let i=0;i<12;i++){
  shape(c,[[0,0],[-42,-159],[0,-204],[42,-159]],paper)
  shape(c,[[0,-11],[-31,-158],[0,-191],[31,-158]],i%2?'#5999a9':'#efbd6c')
  dots(c,0,-141,17,i%2?dark:'#a53230')
  c.rotate(PI/6)
 }
 dots(c,0,0,61,paper);dots(c,0,0,55,'#a63d31')
 text(c,'B',1,6,'serif','bold 94',paper,88)
}
function posters(c,R){
 // Screen printed loan advertisements on the flanks of Pencil Hill.
 rect(c,219,0,261,169,ink)
 rect(c,223,4,253,161,paper)
 rect(c,226,7,247,155,'#1f4945')
 for(let i=0;i<13;i++){
  const a=i*PI/7-.46
  shape(c,[[352,78],[352+cos(a)*98,78+sin(a)*62],[352+cos(a+.15)*98,78+sin(a+.15)*62]],'#2f6358')
 }
 c.save();c.translate(350,68)
 dots(c,0,-4,51,gold)
 c.lineCap='round'
 for(let X of [-58,58]){
  dots(c,X,18,35,paper);dots(c,X,18,31,'#2a514b')
  for(let k=0;k<16;k++){
   c.strokeStyle='#95a591';c.lineWidth=.9;c.beginPath();c.moveTo(X,18)
   c.lineTo(X+31*cos(k*PI/8),18+31*sin(k*PI/8));c.stroke()
  }
  dots(c,X,18,4,paper)
 }
 for(const [x,y,u,v]of [[-58,18,-22,-20],[-22,-20,34,-28],[34,-28,58,18],[-58,18,1,18],[1,18,-27,-35],[1,18,34,-28],[34,-28,26,-44],[26,-44,43,-47],[-43,-35,-16,-35]]){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=9;c.strokeStyle=ink;c.stroke()
  c.lineWidth=5;c.strokeStyle='#e76a4b';c.stroke()
 }
 dots(c,1,18,9,ink);dots(c,1,18,5,paper)
 c.restore()
 text(c,'BORROW A BIKE',350,141.4,'Graduate,serif','29',paper,224)
 rect(c,219,181,261,299,'#73252a')
 rect(c,225,186,249,289,paper)
 rect(c,229,191,241,279,ink)
 for(let k=0;k<2;k++)for(let i=0;i<17;i++)rect(c,234+228*k,200+15*i,2,9,paper)
 text(c,'SECOND',348,226,'serif','bold 43',paper,202)
 dots(c,349,324,73,gold)
 // Red mended mitten.
 c.save();c.translate(349,327);c.rotate(-.31)
 shape(c,[[-34,47],[-38,-24],[-34,-40],[-22,-52],[0,-56],[22,-43],[24,1],[34,-15],[50,-11],[48,6],[25,47]],ink)
 shape(c,[[-28,41],[-31,-24],[-28,-37],[-18,-48],[-2,-50],[17,-39],[21,12],[36,-10],[44,-7],[43,6],[21,41]],'#b63431')
 rect(c,-38,34,68,23,paper)
 rect(c,-38,44,68,6,'#d74a30')
 for(let k=-2;k<=2;k++)shape(c,[[k*10-11,-8],[k*10-6,-17],[k*10-1,-8],[k*10-6,1]],paper)
 c.restore()
 text(c,'HAND',350,423,'serif','bold 44',paper,210)
 text(c,'M E N D   •   S W A P',350,453,'Georgia,serif','bold 15',gold,198)
 for(let i=0;i<1400;i++){
   const x=224+R()*247,y=R()*480
   rect(c,x,y,.8+R()*4,R()*1.5,'#f4efa647')
 }
}
// Copy the 16px overlap directly in integer RGBA. Two rows share one
// page allocation. The large atlas never crosses back out of the GPU.
function printBlock(patch,dest,x,y){
 const ink=patch.getImageData(0,0,480,480)
 const src=new Uint32Array(ink.data.buffer,ink.data.byteOffset,480*480)
 for(let j=0;j<480;j++){
  const row=(y+j+16)*2048+x,start=j*480
  dest.set(src.subarray(start,start+480),row+16)
  for(let n=0;n<16;n++){
   dest[row+n]=src[start+464+n]
   dest[row+496+n]=src[start+n]
  }
  if(j<16)dest.copyWithin(row+480*2048,row,row+512)
  if(j>=464)dest.copyWithin(row-480*2048,row,row+512)
 }
}
function rawTiles(ctx,random){
 const patch=canvas(480,true)
 const sheet=ctx.createImageData(2048,1024)
 const words=new Uint32Array(sheet.data.buffer,sheet.data.byteOffset,2048*1024)
 for(let i=0;i<12;i++){
  patch.save()
  if(i===0||i===1||i===2||i===6)coursing(patch,random,i)
  else if(i===3||i===4||i===5||i===7)timber(patch,random,i)
  else{
   rect(patch,0,0,480,480,'#141a29')
   if(i===8)dormer(patch,random)
   if(i===9)dial(patch)
   if(i===10)posters(patch,random)
   if(i===11)rosette(patch)
  }
  patch.restore()
  printBlock(patch,words,(i&3)*512,(i&4)*128)
  if(i===7){
   aggregate(sheet.data)
   ctx.putImageData(sheet,0,0)
  }
 }
 ctx.putImageData(sheet,0,1024,0,0,2048,512)
}
// The colour plates are printed once. Add the fine, non-repeating grain
// only after decoding, then letter every sign from the live town plan.
let loading,plate,decals,late=false
export function preloadCollege(){
 if(loading)return loading
 if(late||globalThis.__bellwetherUnit||typeof document==='undefined')return Promise.resolve(false)
 function load(name,w,h,keep){
   return new Promise(resolve=>{
     new T.TextureLoader().load('./college/'+name+'.webp',async page=>{
       try{
         const src=page.image
         if(!late&&src.decode)await src.decode()
         if(!late&&src.width===w&&src.height===h){
           keep(page);resolve(true);return
         }
       }catch{}
       resolve(false)
     },undefined,()=>resolve(false))
   }).catch(()=>false)
 }
 return loading=Promise.all([
  load('stone',2048,1536,p=>{plate=p.image}),
  load('ink',1024,704,p=>{decals=p})
 ]).then(([a,b])=>a&&b)
}
function printSheet(buildings,random){
 const ctx=canvas(2048)
 if(plate){
   try{
     ctx.drawImage(plate,0,0)
     // The two paper adverts in this slot are reset by the loan shops.
     ctx.save();ctx.translate(1040,1040);posters(ctx,random);ctx.restore()
     const sheet=ctx.getImageData(0,0,2048,1024)
     aggregate(sheet.data)
     ctx.putImageData(sheet,0,0)
   }catch{rawTiles(ctx,random)}
   plate=null
 }else rawTiles(ctx,random)
 finishPlate(ctx,buildings)
 return ctx.canvas
}
function finishPlate(ctx,buildings){
 rose(ctx)
 rect(ctx,0,1536,2048,512,dark)
 const club=buildings.find(b=>b.id==='astro')
 const boards=club?[...buildings,{id:'sos',name:'Sandwich Orbit Society'}]:buildings
 const rows=max(8,ceil(boards.length/6)),H=512/rows
 for(let i=0;i<boards.length;i++){
  const b=boards[i],x=i%6*(2048/6)+7,y=1536+floor(i/6)*H+3,h=H-6
  paintedName(ctx,b,x,y,327,h)
  const l=x/2048,r=(x+327)/2048,a=1-(y+h)/2048,d=1-y/2048
  b.letterUV=[l,a,r,a,r,d,l,d]
  if(b.id==='sos')club.orbitUV=b.letterUV
 }
}
export function atelier(g){
 const answerArt=answer(),darkSky={value:0},windTime={value:0},doorSwing={value:new T.Vector4()}
 const glass=new T.MeshPhongMaterial({color:0xa6c2d5,opacity:.21,transparent:true,depthWrite:false,side:T.DoubleSide,
   specular:0x1a1914,shininess:52})
 glass.forceSinglePass=true
 glass.onBeforeCompile=shader=>{
  shader.uniforms.darkSky=darkSky
  shader.fragmentShader='uniform float darkSky;\n'+shader.fragmentShader
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float graze=1.-abs(dot(normalize(normal),normalize(vViewPosition)));
    vec3 skyRay=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    float tree=.021*sin(27.*skyRay.x+4.*skyRay.z)+.051*cos(14.*skyRay.z+13.*skyRay.x);
    float ocean=smoothstep(-.13,.28,skyRay.y-tree);
    float sheen=1.-smoothstep(.0,.063,abs(skyRay.y-tree));
    outgoingLight=mix(vec3(.035,.068,.066),vec3(.52,.74,.96),ocean)*(.75-.66*darkSky)+outgoingLight*.41;
    outgoingLight+=mix(vec3(0.),vec3(1.22,.52,.12),darkSky*.79)*(1.-ocean*.67);
    outgoingLight+=.108*sheen*(1.-darkSky)*vec3(.719,.935,1.);
    diffuseColor.a+=.19*graze*graze;
    #include <opaque_fragment>
  `)
 }
 const mat=new T.MeshLambertMaterial({vertexColors:true})
 if(typeof document==='undefined')return {...answerArt,mat,glass,windTime,doorSwing,darkSky}
 late=true
 const tags=decals||image(g),school=standards(g)
 tags.colorSpace=T.SRGBColorSpace;tags.anisotropy=g.quality?4:2;tags.needsUpdate=true
 decals=null
 const list=g.world.buildings
 const page=new T.CanvasTexture(printSheet(list,g.rng(8423)))
 lateType(()=>{
   const ctx=page.image.getContext('2d')
   ctx.save();ctx.translate(1040,1040);posters(ctx,g.rng(8423));ctx.restore()
   finishPlate(ctx,list)
   page.needsUpdate=true
 })
 page.colorSpace=T.SRGBColorSpace
 page.anisotropy=g.quality?4:2
 fixedSheet(g,page);fixedSheet(g,school)
 mat.map=page
 mat.onBeforeCompile=shader=>{
  shader.uniforms.rwDecal={value:tags}
  shader.uniforms.rwSchool={value:school}
  shader.uniforms.windTime=windTime
  shader.uniforms.doorSwing=doorSwing
  Object.assign(shader.uniforms,answerArt)
  shader.uniforms.darkSky=darkSky
  shader.vertexShader='uniform vec4 rotor[4]; uniform float gridAge; uniform vec4 quarters; uniform vec4 founder; uniform vec4 knock; uniform vec4 term; uniform vec4 doorSwing; uniform float windTime; attribute vec4 detail; varying vec2 vStone; varying vec4 vHouse; varying vec3 vRoom;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    float st=floor(detail.x/32.);
    float tall=step(3.5,st);
    vStone=vec2(mod(detail.x,32.),detail.y);
    vMapUv/=vStone.x>=16.&&vStone.x!=17.?32767.:2048.;
    vHouse=vec4(detail.zw*.125,3.4+1.3*tall,(st-4.*tall)*(3.065+.405*tall));
    vRoom=position*length(modelMatrix[0].xyz);
    #include <begin_vertex>
    ${weathered}
    ${cams}
    if(vStone.x==23.||vStone.x==24.){
      // Shop hinges and clappers have separate periods, kicked by
      // the sound cue that belongs to this particular entrance.
      vec2 d=(modelMatrix*vec4(position,1.)).xz-doorSwing.xy;
      float theta=dot(d,d)<9.?(vStone.x==23.?doorSwing.z:doorSwing.w):0.;
      float c=cos(theta),s=sin(theta);
      vec2 arm=vec2(vRoom.x-sign(vRoom.z)*.647,vRoom.y-2.614);
      transformed.xy+=(mat2(c-1.,s,-s,c-1.)*arm)/length(modelMatrix[0].xyz);
    }else if(vStone.x==22.){
      float h=1.-16.*vMapUv.y;
      float toss=sin(4.2*windTime+.839*vRoom.x+vRoom.y);
      // Garments move together, the top edge pinned in place.
      transformed.z+=h*(.067+.062*toss+.034*sin(7.1*vRoom.x+2.11*windTime))/length(modelMatrix[0].xyz);
    }else if(vStone.x==10.){
      // Pinned between horizontal poles. Along a deep reveal, the cloth
      // can bow outwards, but never blows through the stone behind it.
      vec2 local=mod(vMapUv,2.);
      float u=normal.z*vRoom.z<0.?1.-local.x:local.x,h=local.y,q=4.*h*(1.-h);
      float fold=sin(10.*u-vRoom.x+3.*windTime)+.449*cos(14.*h-17.*u+2.11*windTime);
      float chime=0.;
      if(knock.z<1.87){
        vec2 span=(modelMatrix*vec4(position,1.)).xz-knock.xy;
        float age=knock.z-.033*length(span)-.286*(1.-h);
        chime=smoothstep(.0,.227,age)*(1.-smoothstep(.227,1.01,age))*(1.-smoothstep(39.,290.,dot(span,span)));
        vStone.y+=chime*64.;
      }
      float inv=1./length(modelMatrix[0].xyz);
      transformed.z+=sign(vRoom.z)*(.099+.061*fold+.064*chime)*q*inv;
      transformed.x+=.048*q*sin(vRoom.x+5.73*h+windTime*1.8)*inv;
    }
  `)
  shader.fragmentShader='uniform float windTime; varying vec2 vStone; varying vec4 vHouse; varying vec3 vRoom; uniform float darkSky;\n'+shader.fragmentShader
   .replace('#include <common>', '#include <common>\n uniform sampler2D rwDecal; uniform sampler2D rwSchool;')
   .replace('#include <map_fragment>',`
    float tile=floor(vStone.x+.5);
    vec2 cell=vec2(mod(tile,4.),3.-floor(tile*.25));
    vec2 dx=dFdx(vMapUv),dy=dFdy(vMapUv);
    if(tile==10.){
      vec2 block=floor(vMapUv*.5),inner=vMapUv-2.*block;
      float wave=sin(10.*inner.x-vRoom.x+3.*windTime)+.449*cos(14.*inner.y-17.*inner.x+2.11*windTime);
      vec2 use=vec2(116.,244.)/vec2(1024.,768.);
      vec2 ir=(block*vec2(128.,256.)+6.)/vec2(1024.,768.)+use*vec2(inner.x,1.-inner.y);
      vec2 at=vec2(ir.x,1.-ir.y);
      diffuseColor.rgb*=textureGrad(rwSchool,at,dx*use,dy*use).rgb*(1.+.086*wave);
    }else if(tile==${LIVERY}.){
      diffuseColor.rgb*=textureGrad(rwSchool,vMapUv,dx,dy).rgb;
    }else if(tile<11.5){
      vec2 inner=tile<7.5?fract(vMapUv):clamp(vMapUv,vec2(.0002),vec2(.9998));
      if(tile==8.){
        float choice=floor(.5*vMapUv.x+.25);
        vec2 corner=vec2(mod(choice,2.),1.-mod(floor(choice*.5),2.));
        vec2 pane=vMapUv-vec2(choice*2.,0.);
        vec3 eye=normalize(vViewPosition),axis=viewMatrix[1].xyz;
        vec3 right=cross(axis,vNormal);
        vec2 slope=vec2(dot(eye,right),dot(eye,axis));
        pane-=slope*.123;
        if(choice>3.5)pane.x=1.-pane.x;
        inner=.5*(corner+clamp(pane,.027,.973));
        dx*=.51;dy*=.51;
      }
      vec2 sc=(cell*512.+16.+480.*inner)/2048.;
      vec2 dx1=clamp(dx,-.073,.073)*.234375,dy1=clamp(dy,-.073,.073)*.234375;
      vec3 t=textureGrad(map,sc,dx1,dy1).rgb;
      if(tile==8.){
        float glow=darkSky*vStone.y/255.;
        vec3 tint=t;
        t=mix(t,vec3(tint.r,tint.g*.56,tint.b*.28),glow);
        totalEmissiveRadiance+=vec3(1.,.52,.19)*tint.r*glow*3.1;
      }
      diffuseColor.rgb*=t;
    }else if(tile==${SIGN}.){
      diffuseColor.rgb*=textureGrad(map,vMapUv,dx,dy).rgb;
    }else if(tile==${VINTAGE}.){
      diffuseColor.rgb*=textureGrad(rwDecal,vMapUv,dx,dy).rgb;
    }
   `)
   .replace('#include <emissivemap_fragment>',`
    if(vHouse.x>.25){
      vec2 gap=vHouse.xy-abs(vRoom.xz);
      float margin=min(gap.x,gap.y);
      float height=vRoom.y;
      float hall=step(4.,vHouse.z);
      float top=vHouse.z+vHouse.w;
      float inward=smoothstep(.005,.155,margin)*(1.-step(vHouse.z+.055,height));
      float edge=1.-smoothstep(-.35,.21,margin);
      float skirting=smoothstep(-.02,.72,height);
      float roofEdge=1.-smoothstep(.01,1.07,abs(top-height));
      float belt=1.-smoothstep(.014,.483,abs(vHouse.z-height-.026));
      float damp=.765+.235*skirting;
      float wall=1.-step(top+.51,height);
      float exposure=1.-edge*wall*(roofEdge*.25+belt*.105);
      diffuseColor.rgb*=mix(1.,damp,edge)*exposure;
      // Under the porch, in the deep reveals and along the baseboards.
      float pocket=1.-smoothstep(.17,1.97,margin);
      vec2 u=vRoom.xz;
      float facing=step(gap.y,gap.x);
      float across=mix(abs(u.y),abs(u.x),facing);
      float portal=facing*step(-hall*vHouse.y-.02,u.y);
      float archLight=max(0.,1.-abs(across-1.34-hall*.68)*.72);
      float hinge=max(0.,1.-abs(height-2.28-hall*.36)*.51);
      float cone=archLight*archLight*hinge*max(0.,1.-abs(margin+.24)*.79)*portal;
      if(inward>0.){
       vec2 n=max(vec2(1.),floor(vHouse.xy*2./(mix(vec2(6.,3.),vec2(8.,3.9),hall))+.5));
       vec2 q=fract(.5*(1.+u/vHouse.xy)*n)-.5;
       float pool=max(0.,1.-dot(q,q)*2.47);
       float amb=(.75+.25*smoothstep(.03,1.52,margin))*(.78+.22*skirting);
       float doorLight=portal*(1.-smoothstep(.59,2.67,across))*max(0.,1.-max(0.,margin)*.263);
       diffuseColor.rgb*=mix(1.,amb,inward);
       totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.37,.663,.239)*inward*
           ((.116+pool*.35+doorLight*.21)*darkSky+.063*pool+.217*doorLight);
      }
      if(tile<7.){
       // Old walls carry a dark rain line at grade and on the outward
       // side of the cut lintels. A soft wash meets worn stone below.
       float wash=min(1.,max(0.,.814-height));
       float seam=min(gap.x,gap.y);
       float underside=1.-smoothstep(.0,.35,seam);
       float corners=1.-smoothstep(.17,.59,max(gap.x,gap.y));
       float streak=mix(1.,.86+.099*sin(across*12.),corners)*underside;
       diffuseColor.rgb*=1.-wash*(.231+.158*streak);
       diffuseColor.rgb*=1.-.157*corners*edge;
      }
      if(tile!=8.){
       totalEmissiveRadiance+=darkSky*vec3(.491,.205,.053)*cone*diffuseColor.rgb;
      }else{
       vec3 skyRay=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
       float reflection=smoothstep(-.182,.737,skyRay.y);
       float variation=fract(floor(.5*vMapUv.x+.25)*.418);
       float warm=vStone.y/255.;
       diffuseColor.rgb*=mix(.765,1.25,variation);
       totalEmissiveRadiance+=vec3(.162,.237,.302)*(.19+reflection*.91)*(.63+variation*.48)
          *(1.-darkSky)*(.46+.47*warm);
      }
    }
    float lamp=1.;
    if(tile==20.)lamp=.21+1.23*smoothstep(-.631,.951,cos(vRoom.x*4.467+windTime*(vRoom.y<4.?-5.:5.)));
    if(tile==21.)lamp=.21+1.948*smoothstep(.68,.989,cos(windTime*3.751));
    if(tile!=8.) totalEmissiveRadiance+=diffuseColor.rgb*(vStone.y/255.)*(darkSky*1.4+.08)*lamp;
   `)
 }
 return {...answerArt,mat,glass,windTime,doorSwing,darkSky,page,tags,school}
}
