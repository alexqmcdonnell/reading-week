// A borrowed bike, a little hill, and a slate for the next good story.
import * as T from './vendor/three.module.js'
const {sin,cos,PI}=Math
const lake='#113e3b',deep='#092a29',cream='#fff3cf',gold='#ffc03b',red='#a12b30'

// Three painted surfaces share a single sheet. The sign painter only
// has to come back to chalk in a new distance on the small lower panel.
function lettering(){
 const sheet=document.createElement('canvas')
 sheet.width=sheet.height=512
 const c=sheet.getContext('2d')
 c.textAlign='center';c.lineJoin='round';c.lineCap='round'
 function ink(col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function path(col,points,width=0){
   c.beginPath()
   for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
   if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke()}
   else{c.closePath();c.fillStyle=col;c.fill()}
 }
 function coin(col,x,y,r,l=0){
   c.beginPath();c.arc(x,y,r,0,2*PI)
   if(l){c.strokeStyle=col;c.lineWidth=l;c.stroke()}
   else{c.fillStyle=col;c.fill()}
 }
 function words(text,x,y,font,col,limit){
   c.font=font;c.fillStyle=col;c.fillText(text,x,y,limit)
 }
 function rim(col,u,w){
   const a=512-u,b=300-u,r=19
   path(col,[u,u+r,u+r,u,a-r,u,a,u+r,a,b-r,a-r,b,u+r,b,u,b-r,u,u+r],w)
 }
 function leaf(x,y){
   c.save();c.translate(x,y)
   for(const s of [-1,1]){
     c.save();c.scale(s,1)
     path(gold,[0,-22,6,-11,11,-14,9,0,17,-8,19,-3,25,-4,22,3,25,5,11,13,13,17,1,15,1,22,0,22])
     c.restore()
   }
   c.restore()
 }
 function bicycle(x,y){
   c.save();c.translate(x,y);c.rotate(-.094)
   for(const s of [-1,1])coin(cream,s*22,6,13,3.2)
   path(gold,[-22,6,-2,6,-10,-11,-22,6],3.2)
   path(gold,[-11,-9,15,-9,-2,6],3.2)
   path(gold,[22,6,14,-16,22,-16],3.2)
   path(cream,[-16,-13,-6,-13],3.8)
   coin(cream,-2,6,3.4)
   c.restore()
 }
 ink(lake,0,0,512,512)
 rim(gold,8,6);rim(cream,17,2)
 words('LOOSE LEAF CYCLING CLUB',256,52,'27px Graduate,serif',cream,388)
 for(const x of [48,464])coin(gold,x,43,5)
 for(const y of [62,213]){
   ink('#081f20',19,y,474,2);ink('#458073',19,y+2,474,1)
 }
 c.save();c.translate(105,115);c.rotate(-.081)
 words('The',2,4,'66px Yellowtail,cursive',deep,130)
 words('The',0,0,'66px Yellowtail,cursive',gold,130)
 c.restore()
 leaf(254,91)
 for(const s of [-1,1])for(let i=-1;i<=1;i++){
   const k=53-12*Math.abs(i)
   path(cream,[254+s*32,91+8*i,254+s*(32+k),91+8*i],2.7)
 }
 c.save();c.translate(198,195);c.rotate(-.034)
 for(const [dx,dy,colour] of [[4,10,deep],[2,6,red],[0,0,cream]])
   words('SWOOP',dx,dy,'97px Alfa,serif',colour,329)
 c.restore()
 // A swept climbing arrow in two passes of enamel.
 c.save();c.translate(353,65)
 for(const [x,y,k] of [[2,8,deep],[1,4,red],[0,0,gold]]){
   c.save();c.translate(x,y)
   path(k,[10,130,55,64,22,47,128,6,112,116,85,88,30,138])
   c.restore()
 }
 path(cream,[48,48,119,14,111,59],4)
 c.restore()
 path(red,[34,222,478,222,466,247,478,273,34,273,46,247])
 bicycle(107,247)
 words('BORROW A BIKE',297,259,'33px Graduate,serif',cream,262)
 for(const x of [59,451])coin(gold,x,247,4)
 // Old planks on the back still bear the club's first painted wordmark.
 words('Loose Leaf',256,486,'66px Yellowtail,cursive',cream,327)
 leaf(61,465);leaf(451,465)
 function grain(y,h,seed){
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   for(let i=0;i<h*2.3;i++){
     const k=rand()
     ink(k<.47?'#ffe8a919':'#10081318',rand()*512,y+rand()*h,1+rand()**4*88,.43+k)
   }
 }
 grain(1,298,741);grain(425,82,800)
 return {sheet,write(value){
   ink(deep,56,306,400,110)
   ink(gold,60,311,392,98)
   ink(lake,65,316,382,88)
   ink(gold,65,316,114,88)
   words('YOUR',124,355,'28px Graduate,serif',lake,88)
   words('BEST',124,391,'35px Graduate,serif',lake,91)
   const record=value>0?value.toFixed(1):'—.—'
   words(record,285,value>0?382:372,'64px Alfa,serif',cream,186)
   words('m',407,382,'39px Alfa,serif',gold,44)
   grain(313,95,703)
 }}
}

export function loanSign(g,origin,yaw){
 const {world:w}=g,a=cos(yaw),b=sin(yaw)
 const x=origin.x-2.9*a,z=origin.z-2.9*b
 const root=new T.Group()
 root.name='Loose Leaf • The Swoop'
 root.position.set(x,w.height(x,z),z);root.rotation.y=-yaw
 g.scene.add(root)
 const cedar=0x964e2c,end=0x643622,honey=0xd58c42,green=0x155043,brass=0xe4a64b
 const woodwork=[],colours=[],faces=[],uv=[]
 function face(c,...points){
   const rgb=new T.Color(c)
   for(let i=2;i<points.length;i++){
     for(const pt of [points[0],points[i-1],points[i]]){
       woodwork.push(...pt);colours.push(rgb.r,rgb.g,rgb.b)
     }
   }
 }
 function timber(cx,cy,cz,u,h,d,c){
   const point=i=>[cx+u*(i&1?.5:-.5),cy+h*(i&2?.5:-.5),cz+d*(i&4?.5:-.5)]
   for(const q of [[4,5,7,6],[1,0,2,3],[2,6,7,3],[0,1,5,4],[1,3,7,5],[0,4,6,2]])face(c,...q.map(point))
 }
 // Eight-sided hand-cut boards with a chamfer on the front edge.
 function board(y,u,h,d,t,r,U,V,W,H){
   const ring=(i,j,k)=>[[-i+r,-j],[i-r,-j],[i,-j+r],[i,j-r],[i-r,j],[-i+r,j],[-i,j-r],[-i,-j+r]].map(([a,b])=>[a,y+b,k])
   const rear=ring(u/2,h/2,d),lip=ring(u/2,h/2,t-.023)
   const rim=ring(u/2-.023,h/2-.023,t),front=ring(u/2-.037,h/2-.037,t)
   face(end,...rear.slice().reverse())
   for(let i=0;i<8;i++){
     const j=(i+1)%8
     for(const [p,q,col] of [[rear,lip,cedar],[lip,rim,honey],[rim,front,end]])face(col,p[i],p[j],q[j],q[i])
   }
   for(let i=2;i<8;i++)for(const pt of [front[0],front[i-1],front[i]]){
     faces.push(...pt)
     uv.push((U+W*(.5+pt[0]/(u-.074)))/512,1-(V+H*(.5-(pt[1]-y)/(h-.074)))/512)
   }
 }
 function bolt(x,y,z){
   const points=[]
   for(let i=0;i<8;i++){
     const angle=i*PI*.25
     points.push([x+.021*cos(angle),y+.021*sin(angle),z])
   }
   for(let i=0;i<8;i++)face(i<4?0xffdc89:brass,points[i],points[(i+1)%8],[x,y,z+.013])
 }
 for(const s of [-1,1]){
   const u=s*.729,foot=w.height(x+u*a,z+u*b)-root.position.y
   timber(u,(2.268+foot)*.5,0,.122,2.516-foot,.119,cedar)
   timber(u,foot+.131,0,.144,.292,.14,green)
   timber(u,foot+.288,0,.149,.036,.15,brass)
   timber(u,foot+.358,0,.134,.051,.13,0xf6ddaf)
   for(let j=0;j<4;j++){
     const q=u-.043+.025*j
     face(j%2?end:honey,[q,.451,.06],[q+.003,.756,.06],[q+.001,1.226,.06])
   }
   timber(u,2.432,0,.159,.046,.15,green)
   timber(u,2.482,0,.132,.054,.124,brass)
   timber(s*.448,1.206,.094,.031,.271,.036,brass)
   for(const y of [1.366,2.264])bolt(s*.84,y,.167)
   bolt(s*.547,.957,.151)
 }
 board(1.817,1.944,1.168,.057,.166,.094,0,0,512,300)
 board(.957,1.244,.397,.035,.15,.031,56,306,400,110)
 timber(0,2.398,.112,1.958,.049,.201,green)
 // The reverse reads correctly from riders coming up from the docks.
 for(const [u,y,s,t] of [[.619,1.71,0,510],[-.619,1.71,512,510],[-.619,1.92,512,423],[.619,1.71,0,510],[-.619,1.92,512,423],[.619,1.92,0,423]]){
   faces.push(u,y,.047);uv.push(s/512,1-t/512)
 }
 const frame=new T.BufferGeometry()
 frame.setAttribute('position',new T.Float32BufferAttribute(woodwork,3))
 frame.setAttribute('color',new T.Float32BufferAttribute(colours,3))
 frame.computeVertexNormals()
 const wood=new T.Mesh(frame,new T.MeshLambertMaterial({vertexColors:true}))
 wood.receiveShadow=true
 root.add(wood)
 let texture,canvas,paint,last=null
 if(typeof document!=='undefined'){
   canvas=lettering()
   texture=new T.CanvasTexture(canvas.sheet)
   texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
   const art=new T.BufferGeometry()
   art.setAttribute('position',new T.Float32BufferAttribute(faces,3))
   art.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   paint=new T.Mesh(art,new T.MeshBasicMaterial({map:texture}))
   root.add(paint)
 }
 function update(dt){
   const best=Number(g.profile?.records?.swoop)||0
   if(texture&&best!==last){
     last=best;canvas.write(best);texture.needsUpdate=true
   }
   if(paint)paint.material.color.setScalar(.58+.42*(g.light??1))
 }
 function dispose(){
   root.removeFromParent()
   for(const m of root.children){m.geometry.dispose();m.material.dispose()}
   texture?.dispose()
 }
 update(0)
 return {root,update,dispose}
}
