// A screen-printing frame leans into the meadow. The last season's
// silk and its paper template stay on the rail when the crew leaves.
import * as T from '../vendor/three.module.js'
import {Sculpt} from '../fauna/parts.js'
import {here,PI,sin,cos,pattern} from './plot.js'
import {butterfly} from './silk.js'
import {plot,lateType} from '../college/typecase.js'
import {forest,linen,tan,bell} from '../college/arms.js'
import {canvas} from '../fieldwork/art.js'
const dark=0x604027,gold=0xffbb39,linen3=0xffefcf,rust=0xc94214,red=0xc42e34
const paint=0x184941,honey=0xc88c4f,leaf=0x8ca934,peat=0x3c201b
let kit
export function model(root,name,draw){
 const m=new Sculpt()
 draw(m)
 const object=new T.Mesh(m.finish(),kit??=new T.MeshLambertMaterial({vertexColors:true,emissive:0x15110c}))
 object.name='Milkweed Club · '+name
 object.castShadow=object.receiveShadow=true
 root.add(object)
 return object
}
function pouch(m){
 m.section(0,0,0,rust,[[-.256,.046,.079],[-.218,.131,.194],[.031,.108,.178],[.113,.064,.14]],9,4)
 m.block(0,.108,0,.154,.047,.301,linen3,.009)
 m.block(0,.137,0,.139,.026,.254,peat,.006)
 for(let j=0;j<11;j++){
   const a=j*2.3
   m.oval(.037*sin(a),.154,.107*cos(a*3.13),.02,.014,.036,j%2?gold:honey,5)
 }
 for(const s of [-1,1]){
    m.block(.125*s,-.046,0,.011,.043,.337,gold,.002)
    m.block(.124*s,-.092,0,.011,.018,.323,linen3,.002)
    m.rod([0,.065,.142*s],[0,.231,.106*s],.014,honey,6)
 }
 m.rod([0,.231,-.109],[0,.231,.109],.014,linen3,7)
}
function tin(m){
 m.section(0,-.201,0,0x177d7d,[[-.136,.131],[-.104,.141],[.088,.127],[.117,.085],[.102,.011]],11)
 for(const y of [-.31,-.167,-.139])m.rod([0,y,0],[0,y+.014,0],.144,linen3,11)
 m.rod([0,-.22,-.076],[0,.007,-.358],.047,0x247e75,8,.023)
 m.rod([0,-.012,-.34],[0,.048,-.393],.024,gold,8,.068)
 m.rod([0,.041,-.379],[0,.054,-.401],.073,0xce8940,8,.069)
 m.pipe([[0,-.129,.084],[0,-.016,.094],[0,0,.066],[0,0,-.076],[0,-.032,-.093],[0,-.13,-.046]],.018,0xb37e3c,7)
}
export function spool(m){
 for(const s of [-1,1]){
   m.rod([s*.098,0,0],[s*.111,0,0],.108,honey,12)
   m.rod([s*.105,0,0],[s*.113,0,0],.084,rust,12)
   m.rod([s*.095,0,0],[s*.166,0,0],.017,dark,7)
 }
 m.rod([-.086,0,0],[.086,0,0],.091,linen3,13)
 for(let i=0;i<5;i++){
   const x=.033*i-.061
   m.rod([x,0,0],[x+.014,0,0],.093,i===3?red:0xedcc8c,11)
 }
}
export const handTools=(root)=>({
 seed:model(root,'Seed bag',pouch),water:model(root,'Galvanized can',tin),
 spindle:model(root,'Linden reel',spool),loan:model(root,'Seed bag · on loan',pouch)
})
function loom(c,w,h,silk,sheet){
 c.save()
 c.scale(w/520,h/420)
 c.fillStyle=forest;c.fillRect(0,0,520,420)
 c.strokeStyle=tan;c.lineWidth=2;c.strokeRect(7,7,506,406)
 c.save();c.translate(262,61);c.rotate(-.039)
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=linen
 c.font='400 77px Yellowtail, serif';c.fillText('Milkweed',-31,0,279)
 plot(c,'CLUB',145,8,71,21,tan,tan,forest,'slab')
 c.restore()
 bell(c,58,62,68,'wild')
 c.fillStyle='#f2cf8a';c.fillRect(26,112,468,248)
 c.fillStyle='#fff2c9';c.fillRect(32,119,456,235)
 for(let j=0;j<20;j++){
    const y=127+j*11.363
    c.fillStyle='rgba(155,110,77,.095)';c.fillRect(36,y,449,1.5)
 }
 // Re-ink a tiny second sheet, so scissor cuts in the butterfly leave
 // a transparent edge rather than erasing the paper behind it.
 butterfly(sheet.getContext('2d'),360,257,silk)
 c.drawImage(sheet,96,121,328,235)
 for(const s of [-1,1]){
    const x=260+s*192
    c.strokeStyle=forest;c.lineWidth=3
    c.beginPath();c.moveTo(x,322);c.quadraticCurveTo(x-19*s,264,x,207);c.stroke()
    for(let i=0;i<4;i++){
       const a=i%2?-1:1
       c.beginPath();c.ellipse(x-7*s+a*11,281-i*15,18,6,-a*.6,0,2*PI)
       c.fillStyle=forest;c.fill()
    }
    for(let i=0;i<23;i++){
       const a=i*2.392,r=Math.sqrt(i)*5.61
       c.beginPath();c.arc(x+r*cos(a),193+r*sin(a),6,0,2*PI)
       c.fillStyle=i%2?'#bf336e':'#e37084';c.fill()
    }
 }
 plot(c,'EAST MEADOW',260,386,227,23,linen,tan,forest,'slab',6)
 c.restore()
}
export function cradle(ctx){
 const {root,g,w,book}=ctx
 const at=new T.Group()
 root.add(at);at.position.set(here.x,w.height(here.x,here.z),here.z);at.rotation.y=-1.371
 model(at,'Silk frame',m=>{
   for(const s of [-1,1]){
     const x=.908*s
     m.block(x,1.133,-.066,.104,2.51,.105,honey,.006)
     m.block(x,2.416,-.066,.144,.071,.143,dark,.009)
     m.rod([x,-.04,.484],[x,.862,-.068],.059,dark,5)
     m.block(x,.078,.117,.128,.117,.914,paint,.011)
     for(let j=0;j<3;j++)m.block(x,.354+.119*j,-.066,.112,.085,.113,j%2?linen3:rust,.008)
   }
   m.block(0,2.235,-.023,2.141,.077,.161,paint,.009)
   m.block(0,1.492,-.013,1.692,1.372,.073,0x236751,.016)
   m.block(0,.746,.189,2.226,.079,.573,honey,.013)
   m.block(0,.828,.459,2.191,.094,.041,dark,.003)
   for(const s of [-1,1]){
     m.block(.491*s,2.169,.047,.088,.176,.067,gold,.009)
     m.oval(.491*s,2.169,.082,.021,.02,.009,dark,7)
   }
 })
 const stock=model(at,'The potting bench',m=>{
   for(let j=0;j<4;j++){
     const x=-.64+j*.143
     m.block(x,.901,.273,.107,.251,.068,j%2?0xc74736:linen3,.011)
     m.block(x,.932,.311,.091,.047,.012,j%2?linen3:0xe58827,.003)
   }
   m.at(.361,.792,.269,[0,.283,0],()=>{
     m.block(0,.036,0,.459,.081,.267,red,.008)
     m.block(0,.073,0,.404,.01,.231,peat,.001)
     for(let j=0;j<6;j++){
       const x=.127*(j%3-1),z=j>2?.054:-.054
       m.rod([x,.073,z],[x,.146,z],.008,leaf,4)
       m.oval(x-.017,.137,z,.039,.014,.032,0x6e9b32,5)
       m.oval(x+.025,.133,z,.033,.013,.022,leaf,6)
     }
   })
   m.at(.79,.887,.227,[0,.25,0],()=>spool(m))
   m.at(-.681,.336,.336,[0,1.331,0],()=>tin(m))
 })
 const snow=model(at,'Winter canteen',m=>{
    const white=0xe9f8ff
    m.block(0,2.291,-.018,2.171,.055,.183,white,.024)
    for(const s of [-1,1]){
       m.block(s*.908,2.476,-.062,.164,.046,.173,white,.022)
       m.oval(s*.941,.066,.321,.292,.151,.49,white,8)
    }
    m.block(-.704,.806,.194,.742,.086,.533,white,.039)
    // Black-oil sunflower tray and a small rail, already dusted at one end.
    m.block(.238,.837,.263,.81,.11,.323,0x962d27,.01)
    m.block(.238,.888,.263,.743,.022,.251,0x33282a,.004)
    m.rod([-.117,.969,.488],[.613,.969,.488],.022,honey,7)
    for(let s of [-1,1]){
       m.block(.236+s*.314,.92,.464,.029,.092,.063,red)
    }
    for(let k=0;k<27;k++){
       const x=(k*17)%29/29,z=(k*11)%28/28
       m.oval(-.078+.641*x,.901,.166+.191*z,.022,.016,.011,k%4?0x211b1c:0xc1a789,5)
    }
    m.oval(.641,.868,.339,.173,.082,.129,white,8)
 })
 const pole=at.localToWorld(new T.Vector3(.216,.991,.488))
 const perch={x:pole.x,y:pole.y,z:pole.z,yaw:-1.687,high:true}
 g.grove?.wildlife?.feeder?.({...here,y:ctx.height,kind:'chickadee',seed:98297,perch,winterOnly:true})
 function stocktake(){
   snow.visible=ctx.winter
   stock.visible=!ctx.winter
 }
 if(typeof document==='undefined')return stocktake
 const sheet=document.createElement('canvas');sheet.width=360;sheet.height=257
 const clothPrint=()=>book.silk?.year===ctx.year?book.silk:pattern(book)
 let last=clothPrint(),knots=last?.lines.length
 const map=canvas(481,389,(c,w,h)=>loom(c,w,h,last,sheet))
 if(!map)return stocktake
 const cloth=new T.Mesh(new T.PlaneGeometry(1.661,1.342),
   new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x80765a,side:T.DoubleSide}))
 cloth.position.set(0,1.491,.027);at.add(cloth)
 function print(){
   loom(map.image.getContext('2d'),map.image.width,map.image.height,last,sheet)
   map.needsUpdate=true
 }
 lateType(print)
 return ()=>{
    stocktake()
    const now=clothPrint(),size=now?.lines.length
    if(ctx.garden?.active&&size!==22)return
    if(now!==last||knots!==size){last=now;knots=size;print()}
 }
}
