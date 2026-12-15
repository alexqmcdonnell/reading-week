// One screen-printed sheet for the island. Individual illustrations, paper
// ephemera and the grain of the timber share one draw on each section.
import * as T from '../vendor/three.module.js'
import {rng,polar} from '../shore.js'
import {rows,pageHeight,cut} from './plates.js'
import {shopCard} from './jobcase.js'
import {bell,forest,tan} from '../college/arms.js'
import {prints} from './bills.js'
const {PI,sin,cos,floor}=Math
const paper='#ffeac0',navy='#183744',marsh='#235449',sun='#ffb42c',port='#8d2c32',cider='#d45d29',mist='#98d4cb'
const titles=[
 'grand','loon','bike','camp','atlas','flower','ticket','patch',
 'menu','mugs','week','wren','union','gear','tunes','shore',
 'glass','ice','night','play','read','trees','stars','fall'
]
const more=['lift','clubs','lake','cafe','numbers','desk','custard','bird','board']
export const graphics=Object.fromEntries([...titles.map((s,i)=>[s,cut(8+i)]),...more.map((s,i)=>[s,cut(119+i)])])
graphics.good=graphics.read
export function stamp(code){
 const x=(code%8)*256,y=floor(code/8)*128
 const l=(x+3)/2048,r=(x+253)/2048,a=1-(y+3)/pageHeight,b=1-(y+125)/pageHeight
 return [l,b,r,b,r,a,l,a]
}
function press(world){
 const buildings=world.buildings
 const atlas=document.createElement('canvas')
 atlas.width=2048;atlas.height=pageHeight
 const c=atlas.getContext('2d'),R=rng('winter catalog')
 function B(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
 function O(x,y,r,f,k=1){c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,r*k,0,0,PI*2);c.fill()}
 function P(f,...pts){
   c.fillStyle=f;c.beginPath()
   for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
   c.closePath();c.fill()
 }
 function line(f,w,...pts){
   c.strokeStyle=f;c.lineWidth=w;c.beginPath()
   for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
   c.stroke()
 }
 function words(s,x,y,size,f=paper,max=224,style='serif',align='center'){
   c.textAlign=align;c.fillStyle=f
   c.font=style==='serif'?(size<25?'italic bold '+size+'px Georgia,serif':size+'px Yellowtail,cursive'):
     size+(size>44?'px Alfa,serif':'px Graduate,serif')
   c.fillText(s,x,y,max)
 }
 function tile(n,fn){
   if(n===15)return
   const code=cut(n,buildings[n-32])
   if(code==null)return
   c.save();c.translate((code%8)*256,floor(code/8)*128);c.beginPath();c.rect(0,0,256,128);c.clip();fn();c.restore()
 }
 function pine(x,y,k,f=marsh){
   P(f,x-k*.095,y,x,y-k*.86,x+k*.095,y)
   P(f,x-k*.18,y-k*.09,x,y-k*.98,x+k*.18,y-k*.09)
   P(f,x-k*.17,y-k*.27,x,y-k,x+k*.17,y-k*.29)
   P(f,x-k*.14,y-k*.46,x,y-k,x+k*.12,y-k*.52)
 }
 function hills(day=0){
   const dark=day%3===1
   B(0,0,256,128,dark?'#415173':day%2?'#d69186':'#8fc7bf')
   O(146+R()*54,41,30,dark?paper:sun)
   for(let layer=0;layer<3;layer++){
     const col=dark?['#574c61','#334061',navy]:['#92aba0','#518588',marsh]
     const pts=[]
     for(let j=-1;j<=15;j++)pts.push(j*18,59+sin(j*.69+layer*2)*12+layer*7-R()*17)
     P(col[layer],0,110,...pts,266,112)
   }
   B(0,81,256,47,dark?'#386080':'#407f86')
   for(let i=0;i<70;i++)B(R()*256,82+R()*46,1+R()*37,1,R()>.3?'#bfe4bb66':'#1f3c6666')
   for(let i=0;i<18;i++)pine(R()*91,88+R()*15,19+R()*67,navy)
   for(let i=0;i<5;i++)pine(209+R()*47,125+R()*7,21+R()*57,navy)
   for(let j=0;j<5;j++){
     const x=81+R()*78,y=14+R()*17
     line(navy,1.4,x-7,y,x-3,y+.4,x,y+4,x+4,y-1,x+7,y-.4)
   }
 }
 function loon(x,y,k=1,q=navy){
   c.save();c.translate(x,y);c.scale(k,k)
   O(-5,0,38,q,.319);O(18,-17,12,q);B(9,-18,15,17,q)
   P(q,26,-20,49,-17,27,-14)
   O(20,-20,2.6,cider);O(20,-20,1,navy)
   for(let i=0;i<7;i++)O(-29+i*4.7,-4,1.4,paper)
   B(10,-10,12,2,paper);B(8,-7,13,1,paper)
   for(let j=0;j<3;j++)B(-48+j*8,11+j*4,94-j*16,1.7,q)
   c.restore()
 }
 function mug(x,y,k,paint){
   c.save();c.translate(x,y);c.scale(k,k)
   O(22,0,17,paint);O(22,0,11,port)
   P(paint,-25,-17,25,-17,20,21,-20,21)
   O(0,20,20,paint,.24);O(0,-17,25,paint,.25);O(0,-17,20,port,.21)
   for(let j=0;j<3;j++)line(paint,2,-11+j*10,-29,-8+j*10,-34,-11+j*10,-42)
   c.restore()
 }
 function tower(x,y,k){
   c.save();c.translate(x,y);c.scale(k,k)
   B(-17,-55,34,55,navy);B(-18,-64,36,10,navy)
   P(navy,-22,-62,0,-97,22,-62);B(-1,-102,2,11,navy)
   B(0,-102,19,9,port)
   O(0,-40,12,paper);line(port,2,-6,-42,0,-40,2,-48)
   for(let j=0;j<3;j++)B(-10+j*8,-24,4,16,marsh)
   c.restore()
 }
 function mark(f=paper,ink=navy){
   B(0,0,256,128,f);c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(10,10,236,108)
 }
 function chalk(title,items){
   B(0,0,256,128,'#143c36')
   words(title,128,29,24,sun)
   B(17,36,222,1,paper)
   for(let j=0;j<items.length;j++){
     const y=55+j*(62/(items.length-1))
     const [label,side]=items[j]
     words(label,19,y,13,paper,167,'block','left')
     words(side,235,y,13,mist,50,'serif','right')
   }
 }
 // Eight repeating print textures. Fine structure is painted once into
 // mipmapped tiles rather than shimmering high-frequency shader noise.
 for(let n=0;n<8;n++)tile(n,()=>{
   B(0,0,256,128,'#fdf7ef')
   if(n===4||n===0){
     for(let row=0;row<8;row++){
       B(0,row*16,256,1,'#7b483938')
       const seam=R()*256
       B(seam,row*16,.7,16,'#8a533e4f')
       for(let j=0;j<13;j++){
         let y=row*16+R()*16
         line(R()>.25?'#8260432f':'#84543a1b',.4+R()*.64,...Array.from({length:15},(_,i)=>[i*20,y+sin(i*.78+j)*R()]).flat())
       }
       if(R()>.26){
         const x=R()*256,y=row*16+8
         for(let i=0;i<4;i++)O(x,y,8-i,'#76472f14',.34)
       }
     }
   }else if(n===5||n===2){
     for(let j=0;j<128;j++)B(0,j,256,.64,j%3===0?'#704f4440':'#784d461f')
     for(let i=0;i<128;i++)B(i*2,0,.75,128,'#2f231d31')
     for(let i=0;i<7;i++)B(38*i,0,3,128,'#75584a1d')
   }else if(n===7){
     for(let x=0;x<256;x+=32)for(let y=0;y<128;y+=32){
       B(x,y,32,32,'#a17e67')
       B(x+1,y+1,31,31,'#fff9f0')
       P('#a58a6866',x+16,y+5,x+27,y+16,x+16,y+27,x+5,y+16)
       O(x+16,y+16,5,'#eee2c9')
     }
   }else{
     for(let j=0;j<120;j++)O(R()*256,R()*128,.5+R()*2.4,'#73442a13')
   }
 })
 for(let n=8;n<128;n++)tile(n,()=>{
   const b=n<119&&buildings[n-32]
   if(b){
     shopCard(c,b,{B,O,P,line,loon,pine})
     return
   }
   const name=titles[n-8]||more[n-119]
   switch(name){
     case 'desk':B(0,0,256,128,navy);c.save();c.scale(1,2.784);words('P H O T O S',128,35,34,sun,168,'block');c.restore();for(const x of [27,229]){line(paper,3,x,24,x,104);line(paper,4,x-12,64,x+12,64);O(x,64,6,sun)}break
     case 'lift':mark(forest,tan);bell(c,55,65,81);words('TOWER',164,62,42,paper,129,'block');words('L I F T',164,93,24,tan,121,'block');break
     case 'menu':chalk('Picnic pairs',[['House coffee','BAGEL'],['Birch latte','TART'],['Apple cider','PIE'],['Summit tea','COOKIE']]);break
     case 'board':chalk('Opening week',[['Morning swim','7am'],['Sketch circle','Noon'],['Open stage','4pm'],['Very serious trivia','8pm']]);break
     case 'mugs':B(0,0,256,128,port);mug(50,77,1.07,paper);words('Mugs',160,66,58,paper,137);words('&   C O .',161,94,20,sun,86,'block');break
     case 'cafe':B(0,0,256,128,sun);mug(188,83,1.15,navy);words('ONE',72,56,38,navy,103,'block');words('MORE?',72,98,38,port,138,'block');break
     case 'week':B(0,0,256,128,port);words('Reading',118,56,54,paper);words('WEEK',125,110,63,sun,200,'block');break
     case 'wren':mark(marsh,sun);words('Wren Library',128,69,39);words('Quiet  •  Sort of',128,96,19,sun);break
     case 'custard':
       mark('#faf0cc',port)
       O(68,63,48,'#245849')
       P(cider,29,58,37,23,57,44,77,43,98,24,103,71)
       O(66,66,37,'#ee922b',.786)
       O(67,79,18,paper,.629)
       for(const k of [-1,1]){
         O(66+k*16,62,6,navy,1.093);O(64+k*16,60,2,paper)
         line(navy,1,66+k*17,76,66+k*41,70)
         line(navy,1,66+k*17,77,66+k*41,80)
         line(cider,4,66+k*8,39,66+k*6,53)
       }
       O(66,73,4,port,.741)
       words('SEEN',177,48,30,navy,106,'block')
       words('Custard?',177,79,28,port,114)
       words('PHOTO WANTED',177,99,11,navy,109,'block')
       break
     case 'good':case 'read':B(0,0,256,128,'#302234');B(13,13,230,12,port);words('OVERDUE',128,76,48,paper,225,'block');words('A love story',128,103,23,sun);break
     case 'union':mark(forest,tan);words('THE UNION',128,67,47,paper,218,'block');words('Athletics  •  Supplies',128,96,20,sun);break
     case 'numbers':
       B(0,0,256,128,'#090b17')
       for(let j=0;j<10;j++)words(String(j),25+(j%5)*51,54+floor(j/5)*64,56,'#fffdf5',44,'block')
       break
     case 'camp':
       B(0,0,256,128,navy)
       c.save();c.scale(1,1.94);words('TUCK LAKE TOUR',128,41,27,sun,232,'block');c.restore();break
     case 'ticket':mark(navy,sun);words('CUT PAPER',128,59,40,paper,193,'block');words('A play in three parts',128,92,22,sun);break
     case 'clubs':
       B(0,0,256,128,navy)
       c.save();c.scale(1,2.8);words('HOME',34,31,17,paper,57,'block');words('TIME',128,31,16,sun,74,'block');words('AWAY',222,31,17,paper,57,'block');c.restore();break
     case 'gear':B(0,0,256,128,navy);O(63,60,50,paper);tower(63,108,.87);words('1902',174,61,45,sun,116,'block');words('KEEP TIME',174,88,16,paper,116,'block');break
     case 'grand':hills(0);tower(78,101,.93);words('BELLWETHER',168,116,18,paper,154,'block');break
     case 'loon':case 'patch':B(0,0,256,128,paper);O(135,48,36,sun);loon(128,79,1.85,navy);break
     case 'bike':
       mark('#ebc784',port)
       for(const x of [58,138]){O(x,84,28,navy);O(x,84,24,paper)}
       line(port,5,58,84,87,46,138,84,124,44,87,46,99,84,58,84)
       line(port,5,81,40,98,40);line(port,5,124,43,118,31,132,26)
       words('RIDE',198,62,28,port,70,'block');words('FREE',198,90,28,navy,70,'block');break
     case 'ice':mark(port,sun);words('THE BARN',128,75,46,paper,220,'block');words('FLOOR HOCKEY',128,102,17,sun,169,'block');break
     case 'play':mark(port,paper);words('The Huntsman',128,63,42,paper,206);words('O P E N   S T A G E',128,96,15,sun,201,'block');break
     case 'flower':case 'glass':
       B(0,0,256,128,'#d8cd94')
       for(let j=0;j<9;j++){
         const x=33+R()*195,y=27+R()*73
         line(marsh,2,x,133,x+11,y+33,x,y)
         for(let i=0;i<7;i++)O(x+13*sin(i*PI*2/7),y+13*cos(i*PI*2/7),10,j%2?port:cider)
         O(x,y,9,sun)
       }
       break
     case 'atlas':
       B(0,0,256,128,'#669990')
       c.save();c.translate(87,64);c.scale(.088,.088)
       for(let i=0;i<3;i++){
         const points=[]
         for(let j=0;j<168;j++){
           const a=j*PI/84
           points.push(...polar(a,i*26-21))
         }
         P([paper,'#dec38c','#85985d'][i],...points)
       }
       for(const p of world.paths)if(!p.entry)line(p.width>4?port:paper,p.width>4?10:6,...p.points.flat())
       for(const b of buildings)O(b.x,b.z,10,navy)
       c.restore()
       words('N',161,31,12,paper,26,'block')
       P(paper,161,36,165,49,161,46,157,49)
       tower(206,98,.629)
       words('BELLWETHER',200,113,10,paper,90,'block')
       break
     case 'stars':case 'night':case 'sky':
       B(0,0,256,128,navy)
       for(let j=0;j<112;j++)O(R()*256,R()*128,.45+R()*1.5,paper)
       O(170,65,35,sun);O(182,59,31,navy)
       for(let j=0;j<23;j++)pine(R()*124,129,R()*72+10,'#0e2531')
       break
     case 'tunes':B(0,0,256,128,'#e79146');O(71,64,56,navy);O(71,64,19,sun);O(71,64,4,port);words('Side B',183,57,38,navy,111);words('OPEN MIC',182,84,19,port,111,'block');break
     case 'bird':case 'shore':case 'lake':hills(n);loon(142,99,.78);break
     default:hills(n)
   }
 })
 prints(world,c)
 // One gentle paper tooth ties all the printed inks together.
 const im=c.getImageData(0,0,2048,pageHeight),p=im.data
 let state=3412
 for(let i=0;i<p.length;i+=4){
   state=(Math.imul(state,1664525)+1013904223)>>>0
   const d=(state>>>28)-8
   p[i]+=d;p[i+1]+=d;p[i+2]+=d
 }
 c.putImageData(im,0,0)
 return atlas
}

// Decode the very same artwork during the ferry crossing. If the
// plate is missing, late or unreadable the print shop can engrave its
// own copy. Dropping a late result avoids keeping two sheets resident.
let loading,print,late=false
export function preloadRooms(){
 if(loading)return loading
 if(late||globalThis.__bellwetherUnit||typeof document==='undefined')return Promise.resolve(false)
 loading=new Promise(resolve=>{
   new T.TextureLoader().load('./rooms/press.webp',async page=>{
     try{
       const image=page.image
       if(!late&&image.decode)await image.decode()
       if(!late&&image.width===2048&&image.height===pageHeight){
         print=image
         resolve(true);return
       }
     }catch{}
     resolve(false)
   },undefined,()=>resolve(false))
 }).catch(()=>false)
 return loading
}
export function interiorPaint(g){
 const daylight={value:g.light??1}
 const mat=new T.MeshLambertMaterial({vertexColors:true})
 if(typeof document==='undefined')return {mat,daylight}
 if(!print&&loading)late=true
 const page=print?new T.Texture(print):new T.CanvasTexture(press(g.world))
 page.needsUpdate=true
 page.colorSpace=T.SRGBColorSpace;page.anisotropy=g.quality?4:2
 mat.map=page
 // A lamp can hang below the chase lens, or a chalkboard fill the
 // screen as the player turns towards the door. Clear a small volume
 // in front of this lens, tapering to the player's head and shoulders.
 // Only the furnishings use this ink. The building stays solid and the
 // dressing mirror, activities and photos keep the full room.
 const arm={value:0}
 mat.onBeforeRender=(renderer,scene,camera)=>{
   const chase=camera===g.camera&&scene===g.scene&&!g.menu&&!g.cinema&&
     !g.lockCamera&&!g.activity?.tabletop&&g.hero?.root.visible
   arm.value=chase?Math.min(3.18,Math.max(0,(g.view?.distance||0)-.64)):0
 }
 mat.onBeforeCompile=shader=>{
   shader.uniforms.windowLight=daylight
   shader.uniforms.roomArm=arm
   shader.vertexShader='attribute vec2 detail; varying vec3 vClub;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     vMapUv/=detail.x>15.5?32767.:2048.;
     vClub=vec3(detail.xy,position.y*(modelMatrix[1].y>0.&&modelMatrix[1].y<.002?modelMatrix[1].y:1.));
     #include <begin_vertex>
   `)
   shader.fragmentShader='varying vec3 vClub; uniform float windowLight, roomArm;\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`
     float zone=floor(vClub.x+.5);
     vec2 uvCell=vec2(mod(zone,8.),${rows-1}.-floor(zone/8.));
     vec2 gradX=dFdx(vMapUv),gradY=dFdy(vMapUv);
     if(vViewPosition.z<roomArm){
       float depth=vViewPosition.z;
       vec2 side=vViewPosition.xy-vec2(0.,.41*depth/roomArm);
       float shoulder=1.-smoothstep(.22,.379,length(side));
       float lens=1.-smoothstep(.59,1.04,depth);
       float cut=max(shoulder,lens)*smoothstep(0.,.27,roomArm-depth);
       float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
       if(grain<cut)discard;
     }
     if(zone<7.5){
       vec2 tex=(uvCell+vec2(.009,.018)+fract(vMapUv)*vec2(.982,.964))*vec2(.125,1./${rows}.);
       diffuseColor.rgb*=textureGrad(map,tex,gradX*vec2(.123,.96/${rows}.),gradY*vec2(.123,.96/${rows}.)).rgb;
     }else if(zone<16.5){
       diffuseColor.rgb*=textureGrad(map,vMapUv,gradX,gradY).rgb;
     }
   `).replace('#include <opaque_fragment>',`
     vec3 warmth=vec3(1.,.71,.47);
     float night=1.-windowLight;
     float pool=vClub.y/255.;
     float base=smoothstep(.02,.67,vClub.z);
     vec3 houseLight=diffuseColor.rgb*mix(vec3(.19,.138,.113),vec3(.42,.264,.17),night);
     outgoingLight=outgoingLight*mix(.61,.84,base)+houseLight*(.64+.36*base);
     outgoingLight+=diffuseColor.rgb*warmth*pool*(1.59+night*1.4);
     #include <opaque_fragment>
   `)
 }
 mat.customProgramCacheKey=()=> 'reading-room-print-v4'
 return {mat,daylight}
}
