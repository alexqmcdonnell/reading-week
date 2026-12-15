// The student-built FM desk. Brass selector switches, lamps, needles
// and button tops share a single sheet. Nothing repaints while editing.
import * as T from '../vendor/three.module.js'
import {Sculpt} from '../actors/sculpt.js'
import {clamp,mix,rng,smooth} from '../shore.js'
import {line} from '../glyph.js'
import {loon} from '../insignia.js'
import {voices,bit} from './rhythm.js'
import {printSleeve} from './sleeves.js'
const {sin,cos,PI,min,max,floor}=Math,TAU=2*PI
const ebony='#131e29',sea='#0e4f51',mint='#9aeabb',gold='#fbc454',cream='#fff2d5',
 red='#e24638',pink='#ff7460',shadow='#641835'
const bands=['#ff7658','#ffbc3a','#59ddb5','#90abff']
const dark=['#912e28','#a55c19','#12776b','#415aa5']
// The pictograph on a physical selector shows the sound it makes.
const etching={
  ivory:'M2 5h20v14H2zM6 5v14M10 5v14M14 5v14M18 5v14M5 6v6h2V6M9 6v6h2V6M17 6v6h2V6',
  pluck:'M4 21q-4-6 0-10 1-1 4-1 2-5 5-4l5-5 3 3-5 5q1 5-4 6 0 9-8 6zM10 12q-4 0-4 3t5 0q0-2-1-3M12 11l6-6',
  snare:'M2 8q10 4 20 0v10q-9 4-20 0zM2 8q10-4 20 0M4 10l4 9 4-9 4 9 4-9M2 2l9 5M21 1l-7 6',
  puck:'M5 12q7-7 17-1l-1 5q-10 5-17 1zM5 12q9 5 17-1M9 6H2M6 9H3',
  plank:'M3 7l3-3h13l3 3v11l-3 2H6l-3-3zM6 20V8l-3-1M6 8h15M9 11q8 0 10 3M9 15q3-2 7 2',
  sticks:'M4 19 17 6q2-5 4-3 2 2-2 4L6 21zM10 13 4 7Q0 5 2 3q2-2 4 3l6 5m2 2 7 6-2 2-7-7',
  goose:'M3 6Q9 1 12 5q2 3 0 6-1 3 3 4l7-1q-4 9-14 5-5-2-1-9 1-2-1-2H2zM7 5h1M7 12q2 2 4 1',
  owl:'M3 3l4 3q5-1 10 0l4-3-1 8q0 10-8 10T4 11zM6 10a3 3 0 1 1 6 0 3 3 0 1 1-6 0M12 10a3 3 0 1 1 6 0 3 3 0 1 1-6 0M10 14l2 3 2-3'
}
const dials=[['ivory','pluck','note','bell','art'],['snare','foot','puck','plank','bike'],
 ['sticks','leaf','cup','paddle','camera'],['wave','goose','owl','heart','jump']]
const qs=(f,w,h)=>{
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d')
 c.lineCap='round';c.lineJoin='round'
 f(c)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=2
 return map
}
function graphic(surface,high){
 const tiles={}
 const R=rng('Bellwether • Sound Press')
 const n=high?1536:1024
 const map=qs(c=>{
   c.scale(n/1536,n/1536)
   function box(x,y,w,h,f,r=0){
    c.fillStyle=f
    if(!r||!c.roundRect)c.fillRect(x,y,w,h)
    else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
   }
   const dot=(x,y,r,f)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=f;c.fill()}
   function path(q,col,w=0){
    c.beginPath();c.moveTo(q[0],q[1])
    for(let i=2;i<q.length;i+=2)c.lineTo(q[i],q[i+1])
    if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
    else{c.closePath();c.fillStyle=col;c.fill()}
   }
   function text(s,x,y,font,col,width){
    c.textAlign='center';c.textBaseline='middle';c.font=font;c.fillStyle=col;c.fillText(s,x,y,width)
   }
   function symbol(id,x,y,size,col,w=2){
    if(typeof Path2D==='function'&&(line[id]||etching[id])){
     c.save();c.translate(x-size*.5,y-size*.5);c.scale(size/24,size/24)
     c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(etching[id]||line[id]));c.restore()
    }else dot(x,y,size*.23,col)
   }
   // Enamel, faded gold striping, and two mechanical meters.
   tiles.face=[0,0,1536,958]
   const X=x=>768+1536*x/surface.width,Y=y=>479-958*y/surface.height
   for(let j=0;j<958;j++){
     const q=(sin(.021*j)+1)*.5
     box(0,j,1536,1,'rgb('+floor(16+q*7)+','+floor(37+q*9+j*.029)+','+floor(44+q*6+j*.024)+')')
   }
   box(22,26,1492,906,'#cf9953',26)
   box(26,30,1484,898,'#1a373e',23)
   box(31,35,1474,888,'#e29642',20)
   box(35,39,1466,880,'#102b35',17)
   for(const x of [70,1465])for(const y of [68,891]){
      dot(x,y,16,'#070d10');dot(x,y-2,14,'#9c7131');dot(x,y-5,11,gold)
      path([x-7,y+2,x+6,y-10],ebony,4)
   }
   for(let i=0;i<3;i++)box(617,67+i*15,396,11,[red,'#f69745',gold][i])
   loon(c,176,107,1.589,cream)
   text('Sound Press',426,102,'82px Yellowtail, cursive',cream,343)
   text('R A D I O   L O O N',810,136,'31px Graduate, serif',cream,342)
   for(let j=0;j<2;j++){
     const x=1128+j*202
     box(x-93,58,186,104,'#060f18',9)
     box(x-85,64,170,89,'#cca966',10)
     box(x-82,68,164,82,'#ffe193',7)
     for(let j=-12;j<=12;j++){
       const f=j*PI/52
       const h=j%3?64:58
       path([x+66*sin(f),156-72*cos(f),x+h*sin(f),156-h*cos(f)],j>7?red:ebony,j%3?1.7:3.1)
     }
     text('V U',x,131,'18px Graduate, serif',ebony,68)
   }
   for(let j=0;j<7;j++){
     const x=X(surface.steps[j])
     if(j>0){
       box(x-69,193,138,35,j%3===1?'#a23b29':'#0a151d',15)
       text(String(j),x-43,211,'bold 31px Barlow, sans-serif',cream,41)
       box(x-18,202,70,16,'#240e0e',8)
     }else{
       text('VOICES',x,211,'25px Graduate, serif',gold,133)
       path([x-54,236,x,241,x+54,236],gold,2.2)
     }
   }
   box(X(.136),248,4,633,'#d9985f',2)
   for(let i=0;i<4;i++){
     const y=Y(surface.rowY(i))
     const cx=X(surface.steps[0])
     box(cx-80,y-71,160,142,'#152e36',28)
     for(let j=0;j<5;j++){
       const f=-2.56+j*1.28
       dot(cx+78*sin(f),y-71*cos(f),j===0?5:4,bands[i])
     }
     for(let j=1;j<7;j++){
       const x=X(surface.steps[j])
       box(x-80,y-74,160,154,'#29424b',21)
       box(x-79,y-75,158,151,'#060c18',20)
     }
   }
   for(const i of [-1,1])for(let j=0;j<12;j++){
     const x=768+i*685,y=266+j*53
     box(x-9,y,18,36,'#061820',9);box(x-5,y+30,12,3,'#455454')
   }
   c.fillStyle='#f6ffe922'
   for(let j=0;j<5304;j++)c.fillRect(R()*1536,R()*958,1.5*R()+.44,1.2)
   let count=0
   function tile(name,paint){
     const x=count%16*96,y=960+floor(count/16)*96
     tiles[name]=[x,y,96,96]
     count++
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,96,96);c.clip();paint();c.restore()
   }
   tile('time',()=>box(5,27,86,42,'#ffed83',18))
   tile('pointer',()=>box(31,9,34,84,'#b53020',8))
   tile('halo',()=>{
     box(1,1,94,94,cream,18)
     c.globalCompositeOperation='destination-out'
     box(7,7,82,82,ebony,14)
   })
   for(let i=0;i<4;i++){
     const base=bands[i],shade=dark[i]
     for(let j=0;j<5;j++)tile('knob'+i+j,()=>{
       const f=-2.56+j*1.28
       dot(48,48,46,'#080e12')
       dot(48,47,44,'#8c5a24')
       dot(48,45,43,'#ffce64')
       dot(48,45,40,'#1b1d27')
       for(let n=0;n<25;n++){
          const a=TAU*n/25
          path([48+34*sin(a),45-34*cos(a),48+38*sin(a),45-38*cos(a)],'#9d8e75',2.3)
       }
       dot(48,46,31,shade)
       dot(48,44,30,base)
       if(i===3&&j===0)loon(c,50,45,.636,ebony)
       else symbol(dials[i][j]||voices[i][j][1],48,44,43,ebony,i===0||i===1?1.79:2.18)
       path([48+31*sin(f),45-31*cos(f),48+43*sin(f),45-43*cos(f)],cream,5.8)
     })
     for(let j=0;j<3;j++)tile('pad'+i+j,()=>{
       const on=j!==0,hot=j===2
       box(2,3,92,92,on?shade:'#15232d',13)
       box(2,1,92,85,on?base:'#35515a',14)
       box(5,3,86,77,on?hot?cream:'#fff1c18c':'#253b49',12)
       box(10,4,76,3,on?cream:'#4a6973',2)
       box(23,63,50,5,on?shade:'#1d2d3c',2.4)
       box(23,68,50,2.2,on?base:'#46616b')
       if(on)symbol(['note','disc','stars','wave'][i],48,36,44,hot?shade:ebony,2.4)
       else dot(48,38,7,'#14222c')
     })
     tile('conductor'+i,()=>box(2,4,92,88,bands[i],9))
   }
   tile('pin',()=>{
     dot(48,48,41,ebony);dot(48,46,38,gold);dot(48,46,30,'#a86325')
     symbol('stars',48,45,49,cream,3)
   })
   tile('rim',()=>dot(48,48,47,cream))
   tile('lamp',()=>box(0,0,96,96,cream))
   // The back of the sampler faces the street. Print its own invitation
   // on the rear cover rather than presenting a blank plywood wall.
   const rear=1261
   tiles.invitation=[0,rear,450,270]
   c.save();c.translate(0,rear)
   box(0,0,450,270,cream);box(7,7,436,256,ebony)
   box(11,11,428,248,sea);box(15,15,420,240,ebony)
   for(let j=0;j<3;j++)box(18,17+9*j,414,8,[red,'#e68534',gold][j])
   for(let j=0;j<3;j++)box(18,244-9*j,414,8,[red,'#e68534',gold][j])
   loon(c,106,115,1.77,cream)
   text('Radio Loon',295,105,'53px Yellowtail, cursive',cream,227)
   text('B E L L W E T H E R',295,148,'18px Graduate, serif',gold,208)
   text('MAKE A RECORD',225,198,'34px Graduate, serif',cream,380)
   c.restore()
 },n,n)
 return {map,tiles}
}
function panel(root,atlas){
 const parts=[],index=[]
 function slip(name,x,y,z,w,h=w){
   const j=parts.length*4
   const part={name,x,y,z,w,h,turn:0,level:1,display:true}
   parts.push(part)
   index.push(j,j+1,j+2,j,j+2,j+3)
   return part
 }
 function seal(){
   const N=parts.length,G=new T.BufferGeometry()
   const buffer=(key,n)=>{
      const a=new T.BufferAttribute(new Float32Array(N*4*n),n).setUsage(T.DynamicDrawUsage)
      G.setAttribute(key,a);return a
   }
   const pos=buffer('position',3),uv=buffer('uv',2),ink=buffer('color',3)
   G.setIndex(index);G.boundingSphere=new T.Sphere(new T.Vector3(),2.57)
   const mat=new T.MeshBasicMaterial({map:atlas.map,alphaTest:.35,vertexColors:true})
   root.add(new T.Mesh(G,mat))
   return ()=>{
     for(let j=0;j<N;j++){
       const q=parts[j],[x,y,w,h]=atlas.tiles[q.name]
       const c=cos(q.turn),s=sin(q.turn),t=q.level
       for(let k=0;k<4;k++){
        const i=4*j+k,r=k===1||k===2,b=k<2
        const u=(r?.5:-.5)*q.w,v=(b?-.5:.5)*q.h
        pos.setXYZ(i,q.x+(q.display?u*c-v*s:0),q.y+u*s+v*c,q.z)
        uv.setXY(i,(x+(r?w-1.54:1.54))/1536,1-(y+(b?h-1.54:1.54))/1536)
        ink.setXYZ(i,t,t,t)
       }
     }
     pos.needsUpdate=uv.needsUpdate=ink.needsUpdate=true
   }
 }
 return {slip,seal}
}

function cabinet(root,s){
 const body=new Sculpt(),wood=0x863c2a,honey=0xd97736,onyx=0x101922
 const box=(x,y,z,w,h,d,col,b=.009)=>body.block(x,y,z,w,h,d,col,b,12,14)
 box(0,0,-.166,2.227,1.408,.338,wood,.024)
 box(0,0,-.029,2.173,1.376,.079,0xf1ae49,.013)
 for(const i of [-1,1]){
   const x=i*1.096
   box(x,0,-.143,.096,1.419,.379,honey,.016)
   box(x,-.992,-.229,.101,.641,.103,wood)
   box(x,-1.194,-.234,.122,.068,.118,0xe9a83e)
   box(x,-1.31,-.169,.166,.072,.344,onyx)
   for(let j=0;j<4;j++){
     const y=(j-1.5)*.222
     body.rod([x+i*.101,y,-.16],[x+i*.051,y,-.153],.037,j%2?0xcc3928:onyx,12,.031,true)
     const f=1.45+.123*j
     const b=[x+i*.086,y,-.16,.008]
     body.pipe([b,[x+i*.21,y-.113,-.157],[x+i*.35,y-.432,-.151],
       [x+i*.34,-.804,-.14],[x+i*.218,-1.12,-.125],[i*f,-1.1,.083],[i*f,-1.166,.086]],.011,
       [0xd24738,0x19575b,0x3e2925,0xe7b345][j])
     body.rod([i*f,-1.111,.085],[i*f,-1.199,.085],.021,0xd5a24f,8,.027)
   }
   for(let j=0;j<4;j++){
     body.oval(x,.615*(j%2?1:-1),j<2?.054:-.341,.021,.021,.021,0xb98240,7,4)
   }
   box(x,0,.04,.047,1.329,.023,wood)
   for(let j=0;j<3;j++)box(x,.108*j-.171,.054,.047,.025,.025,0xf4bc47)
 }
 for(let i=0;i<4;i++){
   const y=s.rowY(i)
   for(let j=0;j<7;j++){
     const x=s.steps[j]
     if(j>0)box(x,y,.025,.204,.189,.042,onyx,.009)
     else body.rod([x,y,.011],[x,y,.057],.11,0xc6853b,22,.098,true)
   }
 }
 const geo=body.finish()
 for(const key of ['skinIndex','skinWeight','uv'])geo.deleteAttribute(key)
 root.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true})))
}
function vinyl(c){
 const r=rng('Pressing No.9')
 function disc(radius,col){c.fillStyle=col;c.beginPath();c.arc(256,256,radius,0,TAU);c.fill()}
 disc(254,'#18121a');disc(251,'#637580');disc(248,'#121624')
 for(let j=0;j<70;j++){
  const radius=235-j*2
  c.strokeStyle=j%6?'#2c3544':'#687080'
  c.lineWidth=.5+.49*r()
  c.beginPath();c.arc(256,256,radius,0,TAU);c.stroke()
 }
 for(let j=0;j<4;j++){
   const angle=.247+j*PI*.5
   for(let k=0;k<14;k++){
     c.fillStyle=k%2?'#acf1ee09':'#ffd99005'
     c.beginPath();c.arc(256,256,248,angle-.017*k,angle+.015*k)
     c.lineTo(256,256);c.fill()
   }
 }
 disc(88,cream);disc(84,'#c53d31')
 loon(c,256,228,1.16,ebony)
 c.textBaseline='middle';c.textAlign='center';c.fillStyle=cream
 c.font='22px Graduate, serif';c.fillText('LOON',256,298,100)
 disc(7,cream);disc(4,ebony)
}
function pressing(root){
 function leaf(w,h,map,z){
   const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,alphaTest:.5}))
   mesh.position.z=z;root.add(mesh)
   return mesh
 }
 const cover=leaf(1,1,null,.27)
 const disk=leaf(1,1,qs(vinyl,512,512),.211)
 const jacket=new T.Mesh(new T.BoxGeometry(1.023,1.023,.042),new T.MeshBasicMaterial({color:0xffdba0}))
 root.add(jacket)
 let stored
 return (press,t,show)=>{
   if(press&&press!==stored){
     if(stored)cover.material.map?.dispose()
     const map=qs(ctx=>printSleeve(ctx,press),640,640)
     cover.material.map=map;cover.material.needsUpdate=true
     stored=press
   }
   const on=!!press
   disk.visible=cover.visible=jacket.visible=on
   if(!on)return
   const play=show>.014,phase=smooth(.12,.96,show)
   const f=play?smooth(-.42,.72,t):0
   const rotation=play?max(.0,min(12,t))*TAU*.75:0
   const x=mix(-1.692,-.332,f),y=mix(-.623,.026,f)
   const tilt=mix(.13,.031,f)+sin(t*3.1)*.008
   const size=mix(.696,1.086,f)
   const pressZ=mix(.218,.305,phase)+.018*sin(t*2.49)*f
   cover.position.set(x,y,pressZ);cover.scale.setScalar(size)
   cover.rotation.z=tilt
   jacket.position.set(x,y,pressZ-.034)
   jacket.scale.setScalar(size)
   jacket.rotation.z=tilt
   const needle=play?smooth(.379,1.547,t):0
   disk.position.set(x+.356+needle*.364,y-.003,pressZ-.091)
   disk.rotation.z=-rotation
   disk.scale.setScalar(size*.918)
   disk.visible=on&&play
 }
}
export function needle(g,spot,s){
 const root=new T.Group()
 root.name='Radio Loon • Sound Press'
 root.position.set(spot.x,spot.y,spot.z)
 root.rotation.y=PI
 g.scene.add(root)
 cabinet(root,s)
 const atlas=graphic(s,g.quality>0)
 const {slip,seal}=panel(root,atlas)
 slip('face',0,0,.014,s.width,s.height)
 slip('invitation',0,0,-.349,-2.074,1.246)
 const hands=[]
 for(const x of [1128,1330])hands.push(slip('pointer',(x-768)*s.width/1536,.465,.032,.011,.101))
 const toys=[],lamps=[],switches=[],pins=[],ticks=[]
 for(let j=0;j<6;j++){
   const x=s.steps[j+1]
   lamps.push(slip('time',x+.019,.379,.041,.091,.047))
 }
 const frame=slip('halo',0,0,.084,.23,.218)
 for(let i=0;i<4;i++){
   const y=s.rowY(i)
   switches.push(slip('knob'+i+0,s.steps[0],y,.067,.224))
   pins.push(slip('pin',s.steps[0]-.099,y+.064,.097,.081))
   for(let j=0;j<5;j++){
     const phi=-2.551+j*1.276
     const w=s.steps[0]+.121*sin(phi),h=y+.108*cos(phi)
     ticks.push(slip('rim',w,h,.078,.013))
   }
   for(let j=0;j<6;j++)toys.push(slip('pad'+i+0,s.steps[j+1],y,.061,.206,.193))
 }
 const update=seal(),record=pressing(root)
 let last=-23
 function pose(a,chart,press,t){
   const idle=!a
   if(idle&&g.time>=last&&g.time-last<.0833)return
   last=g.time
   const age=a?.age??t
   const index=age<0?-1:floor(age*4)%6
   const k=age*4-floor(age*4)
   const hot=a?.phase==='write'
   const bright=hot?1:a?.phase==='play'?.25:.64
   const pulse=age>0?1-smooth(.142,1,k):0
   const p=a?.row??0
   const col=a?.col??0
   frame.x=s.steps[col+1]
   frame.y=s.rowY(p)
   frame.display=hot
   frame.w=col<0?.269:.246
   frame.h=col<0?.243:.222
   frame.level=1.12+.29*sin(4.223*t)
   for(let i=0;i<4;i++){
     const row=chart.bank[i]
     switches[i].name='knob'+i+row
     switches[i].level=a?.phase==='play'?.41:1
     pins[i].display=row>1
     for(let j=0;j<5;j++){
       const id=voices[i][j][2],lamp=ticks[i*5+j]
       lamp.level=row===j?1.17:!id||g.player.badges?.includes(id)?.409:.024
       lamp.w=lamp.h=row===j?.019:.013
     }
     const y=s.rowY(i)
     for(let j=0;j<6;j++){
       const n=i*6+j
       const tile=toys[n]
       const lit=bit(chart,i,j)
       const hit=max(a?.swing[n]||0,index===j&&lit?pulse:0)
       tile.name='pad'+i+(lit?hit>.42?2:1:0)
       tile.level=(lit?.91+.193*hit:.797+(index===j?.297:0))*bright
       tile.y=y-hit*.003
       tile.z=.068-hit*.014
       tile.w=.205+hit*.005
       tile.h=.194-hit*.002
     }
   }
   for(let j=0;j<6;j++)lamps[j].level=(index===j?1.31:.023)*bright
   const chord=chart.rows.reduce((n,bits)=>n+(index>=0?bits>>index&1:0),0)
   for(let i=0;i<2;i++){
     const v=hands[i],x=([1128,1330][i]-768)*s.width/1536
     v.turn=.451-smooth(.21,4.8,chord+pulse)*1.034+sin(t*(i?7.742:6.518))*.057
     v.x=x-.041*sin(v.turn)
     v.y=.463+.042*cos(v.turn)
   }
   update()
   record(press,age,a?.show||0)
 }
 return {root,pose}
}

