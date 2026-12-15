// Rubber Side Down. A travelling maple workbench for Mel and the
// mending circle. The camera and the controls are the kitchen cart's.
import {rng,mix,smooth} from '../shore.js'
import {pigment,inks} from './repairs.js'
import {quarters} from './fabric.js'
const {sin,cos,PI,abs,min,max}=Math,tau=PI*2
const steel=0x84a5ab,silver=0xd6e3d9,iron=0x283545,rubber=0x152232,
 amber=0xfba829,brass=0xe19c39,cream=0xffedbd,red=0xb5402e,teal=0x186559,walnut=0x64371f
const board='#21484b',chalk='#ffefcc',yellow='#ffbd41'
const washer=(a,x,y,z,R,r,col)=>a.at(x,y,z,[0,0,PI/2],()=>a.ring(0,0,0,R,r,col,26))
const knob=(a,x,y,z,R,col)=>a.oval(x,y,z,R,R*.57,R,col,11,5)
const rod=(a,x,z,u,v,y,col,r=.014)=>a.rod([x,y,z],[u,y,v],r,col,7,r,true)
function point(a,x,y,z,w,h,col){
 rod(a,x,z,x-w*.5,z+h,y,col,.026)
 rod(a,x,z,x+w*.5,z+h,y,col,.026)
}
function ring(c,x,y,r,col,width=0){
 c.beginPath();c.arc(x,y,r,0,tau)
 if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke()}
 else{c.fillStyle=col;c.fill()}
}
function mark(c,str,x,y,size,col=chalk){
 c.font='bold '+size+'px sans-serif'
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(str,x,y)
}
function face(kit,b){
 const plate=kit.face(1024,800)
 const cloth=b.type==='mend'
 kit.make(a=>{
   a.block(0,-.088,0,2.129,.106,1.679,walnut,.028,24)
   a.block(0,-.042,0,2.108,.043,1.666,brass,.014,22)
   a.block(0,-.015,0,2.036,.033,1.606,cloth?cream:teal,.009)
   for(let side of [-1,1])for(let n of [-1,1]){
     const x=.945*side,z=.711*n
     knob(a,x,.012,z,.036,brass)
     rod(a,x-.018,z-.012,x+.018,z+.012,.031,walnut,.004)
   }
 })
 const c=plate.ctx,R=rng('leftover maple')
 c.fillStyle=cloth?'#c68a50':board;c.fillRect(0,0,1024,800)
 for(let i=0;i<10;i++){
   c.fillStyle=i%2?'#ffffed07':'#09052c09'
   c.fillRect(0,i*80,1024,80)
   c.fillStyle='#37232831';c.fillRect(0,i*80,1024,2)
 }
 for(let j=0;j<1713;j++){
   c.fillStyle=R()>.4?'#ffedc712':'#1522331b'
   c.fillRect(R()*1024,R()*800,3+R()*54,1+R()*2)
 }
 c.strokeStyle='#fff4d454';c.lineWidth=3;c.strokeRect(16,16,992,768)
 const info=kit.face(1024,800)
 info.item.material.transparent=true;info.item.material.depthWrite=false
 info.item.position.y=.009
 info.item.renderOrder=1
 return {ctx:info.ctx,tex:info.tex}
}

function tyre(kit,b,screen){
 const n=b.blocks.length,width=1.752/n
 const centre=i=>(i-(n-1)/2)*width
 const c=screen.ctx
 for(const side of [-1,1]){
   const x=512+side*437
   for(let j=0;j<3;j++){
     const y=84.5+j*37
     c.beginPath();c.moveTo(x-42,y+28);c.lineTo(x,y);c.lineTo(x+42,y+28)
     c.strokeStyle=chalk;c.lineWidth=10;c.stroke()
   }
 }
 mark(c,'UPHILL',512,124,39)
 kit.make(a=>{
   a.block(0,.025,0,1.813,.083,.617,rubber,.034)
   for(const side of [-1,1])a.block(0,.048,.369*side,1.867,.075,.097,iron,.019)
 })
 const tile=kit.geo(a=>{
   const w=width*.875
   a.block(0,0,0,w,.114,.694,iron,.016)
   for(const side of [-1,1]){
     point(a,0,.073,-.104+side*.12,w*.72,.087,amber)
     a.block(0,.061,.298*side,w*.7,.023,.046,rubber,.008)
     for(let k=0;k<4;k++)a.block(w*.448*side,.063,(k-1.5)*.133,.019,.026,.098,rubber,.005)
   }
 })
 const pads=b.blocks.map(()=>kit.mesh(tile))
 const clamps=kit.make(a=>{
   for(const side of [-1,1]){
     const x=width*.98*side
     rod(a,x,-.442,x,.451,.154,cream,.013)
     rod(a,x,-.442,0,-.442,.154,amber,.029)
     rod(a,x,.451,0,.451,.154,amber,.029)
     rod(a,x*.9,.469,x*.311,.658,.117,brass,.024)
     knob(a,x,.155,.451,.029,silver)
   }
   a.block(0,.117,.668,.304,.074,.104,red,.024)
 })
 return (e,t,time)=>{
   const u=smooth(0,1,t)
   for(const [i,m] of pads.entries()){
     const active=!b.done&&(i===b.index||i===b.index+1)
     const move=e?.at!=null&&(i===e.at||i===e.at+1)
     const flip=move?sin(PI*t):0
     m.position.set(centre(i),.126+(active?.052:0)+.22*flip,0)
     m.scale.x=1-.366*flip
     // The chevrons always face the rider as the tool turns the tile.
     m.rotation.x=.26*flip
     m.rotation.y=PI*(b.blocks[i]+(move?1-u:0))
   }
   clamps.visible=!b.done
   clamps.position.set(centre(b.index+.5),.014*sin(time*6),0)
 }
}

function wheel(kit,b,screen){
 const c=screen.ctx
 const centers=[-.463,.463]
 const dials=centers.map((x,i)=>{
   const z=-.052
   const px=512+x*512
   ring(c,px,372,216,'#152636')
   ring(c,px,372,207,'#638181',6)
   for(let j=0;j<8;j++){
     const a=tau*j/8
     ring(c,px+168*sin(a),372-168*cos(a),j===0?26:12,j===0?yellow:chalk)
   }
   mark(c,'12',px,97,55,yellow)
   for(const row of [0,1]){
     const v=row===0?i+1:2-i,y=635+73*row
     mark(c,(row?'−':'+')+v,px,y,47,row?chalk:yellow)
   }
   kit.make(a=>{
     washer(a,x,.046,z,.397,.023,silver)
     washer(a,x,.026,z,.355,.014,iron)
     for(let j=0;j<8;j++){
       const d=tau*j/8
       rod(a,x,z,x+.38*sin(d),z-.38*cos(d),.063,steel,.008)
       knob(a,x+.398*sin(d),.051,z-.398*cos(d),.024,j===0?amber:cream)
     }
     washer(a,x,.076,z,.106,.025,brass)
     washer(a,x,.067,z-.325,.054,.016,amber)
   })
   const m=kit.make(a=>{
     for(let j=0;j<8;j++){
       const ang=j*tau/8
       a.at(.132*sin(ang),.093,.132*cos(ang),[0,ang,0],()=>a.block(0,0,0,.062,.041,.049,brass,.01))
     }
     a.section(0,0,0,brass,[[.071,0],[.071,.129],[.113,.128],[.126,.102],[.126,0]],17)
     a.block(0,.129,-.087,.057,.048,.426,amber,.016)
     point(a,0,.144,-.339,.162,.117,cream)
     a.section(0,0,0,iron,[[.143,.059],[.168,.059],[.18,.046],[.18,0]],7)
     knob(a,0,.178,0,.026,steel)
   })
   m.position.set(x,0,z)
   const ready=kit.make(a=>washer(a,0,.095,0,.313,.018,amber))
   ready.position.set(x,0,z)
   return {mesh:m,ready}
 })
 return (e,t,time)=>{
   const turn=1-smooth(0,1,t)
   for(const [i,{mesh,ready}] of dials.entries()){
     const d=i===0?b.a:b.b,delta=e?.side===0?1+i:i-2
     const arc=d-(e?.side!=null?turn*delta:0)
     mesh.rotation.y=-arc*tau/8
     ready.visible=d===0&&turn<.12
     ready.position.y=.009*sin(time*6)
   }
 }
}

function saddle(kit,b,screen){
 const levels=b.goal
 const line=(x,y,z,r,col,a)=>a.rod([x,y,z-.021],[x,y,z+.021],r,col,13,r,true)
 const body=kit.make(a=>{
   a.block(0,.165,0,1.264,.182,.179,walnut,.069)
   a.block(0,.209,.009,1.178,.12,.155,0xab5125,.051)
   a.block(.508,.195,.017,.346,.196,.13,0x8a391d,.058)
   a.block(0,.142,.102,1.012,.061,.067,steel,.012)
   for(let i=-5;i<6;i++)a.oval(i*.096,.266,.016,.017,.013,.019,cream)
 })
 const xPos=[-.395,.395]
 kit.make(a=>{
   a.block(0,.055,.241,1.413,.075,.104,steel,.026)
   for(const x of xPos){
     a.rod([x,.139,-.399],[x,.139,.256],.027,silver)
     line(x,.139,.24,.116,iron,a)
   }
 })
 const spring=x=>{
   const m=kit.make(a=>{
     const coil=[]
     for(let j=0;j<89;j++)coil.push([.093*cos(j*tau/11),.093*sin(j*tau/11),j*.611/88])
     a.pipe(coil,.023,steel,8)
   })
   m.position.x=x;m.position.y=.139
   return m
 }
 const coils=xPos.map(spring)
 const parts=b.order.map((n,i)=>kit.make(a=>{
   const shade=i%2?0xd37828:amber
   for(let j=0;j<n;j++){
     const z=.059*(j-(n-1)/2)
     line(0,0,z,.107,shade,a)
     rod(a,-.058,z,.058,z,.098,cream,.008)
   }
 }))
 const offset=i=>(i-(parts.length-1)/2)*1.675/parts.length
 const cursor=kit.make(a=>{
   for(let side of [-1,1])rod(a,.123*side,.4,.123*side,.71,.12,cream,.014)
 })
 function refresh(){
   const c=screen.ctx;c.clearRect(0,0,1024,800)
   for(const [i,x] of xPos.entries()){
     mark(c,b.weights[i]+'/'+levels,512+x*2.058*512,332,52,chalk)
   }
 }
 refresh()
 return (e,t,time)=>{
   const pulse=sin(PI*t)
   if(e&&e.drawn!==true){e.drawn=true;refresh()}
   const u=smooth(0,1,t)
   for(const [i,x] of xPos.entries()){
     const weight=b.weights[i]-(e?.side===i?(e?.load||0)*(1-u):0)
     const length=.621-.045*weight
     const z=-.415+.01*pulse
     coils[i].position.z=z
     coils[i].scale.z=length/.611
   }
   body.position.z=-.468+.008*sin(time*5)
   body.rotation.x=.071*pulse
   body.rotation.y=-.037*(b.weights[1]-b.weights[0])+.018*sin(time*6)
   const used=[0,0]
   for(const [i,m] of parts.entries()){
     const n=b.order[i]
     const x=offset(i)
     const hit=i===b.index-1&&e?.load
     const bend=e?.bad&&i===b.index?.046*sin(12*t)*(1-t):0
     if(i>=b.index){m.position.set(x+bend,.116,.556);continue}
     const side=b.choices[i]
     const z=.209-.051*(used[side]+n*.5)
     used[side]+=n
     m.position.set(hit?mix(x,xPos[side],u):xPos[side],.141+(hit?.222*pulse:0),hit?mix(.556,z,u):z)
   }
   cursor.visible=!b.done
   cursor.position.x=offset(b.index)
 }
}

function chimes(kit,b,screen){
 const c=screen.ctx
 const bells=[-.47,.47].map((x,i)=>{
   const r=i?.246:.32,z=-.199,metal=i?silver:brass
   kit.make(a=>{
     knob(a,x,.048,z,r+.048,iron)
     washer(a,x,.067,z,r+.025,.028,steel)
     a.block(x,.06,z+r*.77,.159,.112,.263,leather,.03)
   })
   const cap=kit.make(a=>{
     a.section(0,0,0,metal,[[.092,0],[.089,r],[.143,r],[.185,r*.89],[.228,r*.68],[.255,r*.34],[.253,0]],30)
     washer(a,0,.144,0,r-.012,.011,walnut)
     washer(a,0,.238,0,r*.53,.014,cream)
     knob(a,0,.26,0,.063,iron)
     rod(a,-.031,-.017,.031,.017,.29,cream,.008)
   })
   const hammer=kit.make(a=>{
     rod(a,0,0,.123,0,.178,steel,.021)
     knob(a,.121,.181,0,.061,iron)
     knob(a,.113,.202,0,.032,cream)
   })
   const halo=kit.make(a=>washer(a,0,.049,0,r+.063,.015,cream))
   return {x,z,cap,hammer,halo,r}
 })
 const n=b.tune.length,step=min(.278,1.647/n)
 for(let j=0;j<2;j++){
   const y=400+(j===0?.596:.332)*512
   c.strokeStyle='#fff4bd91';c.lineWidth=5;c.beginPath()
   c.moveTo(82,y);c.lineTo(942,y);c.stroke()
   mark(c,j?'H':'L',68,y,42)
 }
 const tiles=b.tune.split('').map((d,i)=>{
   const x=step*(i-(n-1)*.5),z=d==='0'?.596:.332
   const col=d==='0'?amber:silver
   const note=kit.make(a=>knob(a,0,.033,0,d==='0'?.108:.079,col))
   const struck=kit.make(a=>washer(a,0,.069,0,.103,.016,cream))
   note.position.set(x,.011,z);struck.position.set(x,.013,z)
   return {note,struck}
 })
 return (e,t,time)=>{
   for(const [i,bell] of bells.entries()){
     const {cap,hammer,halo,x,z,r}=bell
     const pulse=b.side===i?b.pulse:0
     cap.position.set(x+.017*pulse*sin(time*46),0,z)
     hammer.position.set(x+r*.62,.013,z+r*.88)
     hammer.rotation.y=pulse*1.261
     halo.visible=pulse>.115
     halo.position.set(x,0,z);halo.scale.setScalar(1+(1-pulse)*.138)
   }
   for(const [i,tile] of tiles.entries()){
     const playing=(b.echo?b.heard-1:b.index)===i
     tile.note.position.y=playing?.112+.034*sin(time*9):.009
     tile.struck.visible=i<b.index||playing
   }
 }
}
const leather=0x743c28

function paint(kit,b,screen){
 const x=i=>(i-1.5)*.453
 const tin=(a,u,v,r,col)=>{
   a.section(u,0,v,steel,[[.005,0],[.006,r],[.164,r],[.177,r*.971],[.184,r*.918],[.177,r*.838],[.069,r*.838],[.069,0]],24)
   washer(a,u,.171,v,r-.007,.012,silver)
   knob(a,u,.102,v,r*.839,col)
 }
 const pots=inks.map(([name,col],i)=>{
   const tinlet=kit.make(a=>tin(a,0,0,.17,col))
   tinlet.position.set(x(i),.011,.466)
   return tinlet
 })
 // Four ridges on cream, one on red. Matching marks on the lid make
 // identical work possible in greyscale.
 const marks=kit.geo(a=>a.rod([0,0,-.023],[0,0,.023],.008,iron,6))
 const group=(u,y,z,n)=>{
   for(let j=0;j<=n;j++)kit.mesh(marks).position.set(u+(j-.5*n)*.026,y,z)
 }
 for(let i=0;i<4;i++)group(x(i),.217,.466,i)
 kit.make(a=>{
   tin(a,-.454,-.213,.354,0x362a30)
   a.section(.454,.017,-.213,brass,[[0,0],[.011,.371],[.046,.38],[.072,.365],[.073,0]],26)
   knob(a,.454,.061,-.213,.311,pigment[b.shade])
   washer(a,.454,.126,-.213,.33,.012,steel)
 })
 const dabs=b.recipe.split('').map((q,i)=>{
   const key=Number(q),u=.454+.211*sin(i*tau/4),v=-.213-.211*cos(i*tau/4)
   const spot=kit.make(a=>{
     knob(a,u,.197,v,.094,cream)
     knob(a,u,.219,v,.078,inks[key][1])
   })
   group(u,.268,v,key)
   const done=kit.make(a=>washer(a,u,.254,v,.091,.014,amber))
   return {key,spot,done}
 })
 const drops=b.recipe.split('').map(()=>kit.make(a=>knob(a,0,0,0,.095,cream)))
 const palette=inks.map(([name,color])=>kit.geo(a=>knob(a,0,0,0,.094,color)))
 const puddle=kit.make(a=>knob(a,-.454,.128,-.213,.31,pigment[b.shade]))
 const stick=kit.make(a=>a.rod([0,.117,0],[.157,.368,-.044],.027,walnut,7,.025,true))
 const pointer=kit.make(a=>washer(a,0,.147,.466,.213,.019,cream))
 return (e,t,time)=>{
   pointer.position.x=x(b.index);pointer.visible=!b.done
   const pending=b.used.slice()
   for(let j=0;j<dabs.length;j++){
     const {key,done}=dabs[j],at=pending.indexOf(key)
     done.visible=at!==-1
     if(at!==-1)pending.splice(at,1)
     const drop=drops[j],k=b.used[j]
     drop.visible=k!=null&&!b.done
     if(k==null)continue
     drop.geometry=palette[k]
     const last=j===b.used.length-1&&e?.at!=null
     const u=last?smooth(0,1,t):1
     const arc=time*.566+j*tau/4
     drop.position.set(mix(x(k),-.454+.162*sin(arc),u),.205+.268*sin(PI*u),mix(.466,-.213+.162*cos(arc),u))
   }
   puddle.visible=b.done
   stick.position.set(-.454+.098*sin(time*3),0,-.213+.098*cos(time*3))
 }
}
const artists={treads:tyre,hub:wheel,spring:saddle,bell:chimes,mend:quarters,paint}
export function workbench(kit,b){
 kit.top.name='Student co-op • '+b.name
 const info=face(kit,b),animate=artists[b.type](kit,b,info)
 let event,t=1,finish=0
 return {
  change(e){event=e;t=0;info.tex.needsUpdate=true},
  update(dt,time){
    t=min(1,t+dt/.34)
    if(b.done)finish=min(1,finish+dt/.925)
    animate(event,t,time,dt,finish)
  }
 }
}
