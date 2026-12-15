// The Union operates a pay-it-forward umbrella exchange.
// A borrowed yellow one can stay out as long as its borrower likes.
import * as T from './vendor/three.module.js'
import {Workshop} from './commons/workshop.js'
import {clamp,smooth} from './shore.js'
import {line} from './glyph.js'
const {sin,cos,PI,min,max,hypot}=Math
const spruce=0x104040,honey=0xffbb21,cream=0xffedc6,red=0xb2212b,brass=0xeaac4e
function rack(g,spot){
 const {x,y,z}=spot
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.69})
 const frustum={intersectsSphere:()=>true},sphere=new T.Sphere()
 function mount(m,name){
    const update=m.mount(g,material,name)
    update(g.camera.position,frustum,1,sphere)
    return update
 }
 const m=new Workshop().at(x,y,z,PI/2,48,1.9)
 m.turn(0,0,0,[[0,.29],[.05,.28,brass],[.075,.266],[.088,.243],[.55,.26,brass],[.58,.272],[.602,.276,spruce],[.62,.248]],spruce,14)
 m.post(0,.14,0,.35,.23,.23,0x302227,14)
 for(let i=0;i<14;i++){
  m.post(.244*sin(i*PI/7),.077,.244*cos(i*PI/7),.469,.009,.021,0x165b5a,4)
 }
 for(let i=0;i<2;i++){
   const n=i?1:-1
   m.rod([n*.094,.315,0],[n*.213,.933,-.008],.026,.066,i?red:0x318494,9)
   m.rod([n*.184,.779,0],[n*.19,.814,0],.066,.067,cream,9)
   m.rod([n*.214,.922,-.008],[n*.256,1.036,-.008],.016,.018,brass,8)
   for(let a=0;a<8;a++){
    const p=k=>[n*(.311-.056*cos(k*PI/8)),1.036+.063*sin(k*PI/8),-.008]
    m.rod(p(a),p(a+1),.018,.019,0x773f24)
   }
 }
 m.post(-.018,.3,.156,1.64,.021,.022,spruce)
 m.ball(-.018,1.94,.156,.049,.052,brass)
 m.box(-.018,1.62,.14,.658,.47,.063,brass)
 const base=mount(m,'Union umbrella exchange')
 const c=document.createElement('canvas')
 c.width=352;c.height=240
 const ctx=c.getContext('2d')
 ctx.fillStyle='#164943';ctx.fillRect(0,0,352,240)
 ctx.strokeStyle='#ffcd3b';ctx.strokeRect(12,12,328,216)
 ctx.textAlign='center';ctx.fillStyle='#ffefc2';ctx.font='28px Graduate';ctx.fillText('BELLWETHER',176,44)
 ctx.save()
 ctx.translate(111,47);ctx.scale(5.3,5.3)
 ctx.lineWidth=1.64;ctx.lineJoin=ctx.lineCap='round'
 if(typeof Path2D!=='undefined')ctx.stroke(new Path2D(line.umbrella))
 ctx.restore()
 ctx.font='44px Alfa';ctx.fillText('Borrow me',176,205,294)
 const logo=new T.CanvasTexture(c)
 logo.anisotropy=4;logo.colorSpace=T.SRGBColorSpace
 const icon=new T.Mesh(new T.PlaneGeometry(.612,.428),new T.MeshStandardMaterial({map:logo}))
 icon.position.set(x-.103,y+1.62,z-.018);icon.rotation.y=PI*.5
 g.scene.add(icon)
 const l=new Workshop().at(x,y,z,PI/2,48,1.9)
 l.turn(0,0,-.117,[[.49,.027],[.84,.081,red],[.866,.082],[1.095,.132,cream],[1.108,.129,red],[1.119,.122,honey],[1.128,.0]],honey,10)
 l.post(0,1.096,-.117,.158,.019,.021,brass)
 for(let i=0;i<10;i++){
   const a=i*PI*.2
   l.rod([.069*sin(a),.89,.069*cos(a)-.117],[.134*sin(a),1.103,.134*cos(a)-.117],.011,.022,i%2?0xd68519:honey,4)
 }
 for(let a=0;a<9;a++){
   const t=i=>[.065*(cos(i*PI/9)-1),1.251+.069*sin(i*PI/9),-.117]
   l.rod(t(a),t(a+1),.021,.021,0x70351d,7)
 }
 l.ball(-.13,1.25,-.117,.021,.023,brass)
 const loaner=mount(l,'The Golden Loon')
 return {update(){
  base(g.camera.position,frustum,1,sphere)
  icon.visible=base.mesh.visible
  loaner(g.camera.position,frustum,1,sphere)
  if(g.profile.gear.umbrella)loaner.mesh.visible=false
  else loaner.mesh.matrix.makeTranslation(0,.022*(1+sin(g.time*3)),0)
 }}
}
export function golden(g){
 const p=g.player,pr=g.profile,b=g.world.byId.get('union')
 const x=b.x+b.d*.5+1.43,z=b.z-2.24,y=g.world.height(x,z)
 const s={id:'rainloan',name:'The Golden Loon',x,y,z}
 let tryIt=-5,after=0,wet=false
 const artwork=rack(g,s)
 function borrow(){
   const inUse=!!pr.gear.umbrella
   pr.gear.umbrella=!inUse
   after=g.time+.77
   if(!inUse){
     tryIt=g.time+6
     g.bark('INDOOR USE HIGHLY FROWNED UPON.',x,y+2.08,z,3.57)
     g.notice('The Golden Loon · Opens in rain')
     g.sound('borrow');g.fx('stars',x,y+1.28,z)
   }else{
     g.sound('return')
     if(wet||pr.notes.rainWalk){
       g.award('social',36,0,'Pass it on','rain.loan')
       g.notice('Dry socks for the next person')
     }else g.notice('Returned to the Union')
   }
   g.wardrobe();g.save()
 }
 function offer(){
   if(g.activity||p.mode!=='foot'||!p.grounded||g.time<after)return
   const has=!!pr.gear.umbrella
   g.offer({id:s.id,x,y:y+1.286,z,icon:'umbrella',label:has?'Return umbrella':'Borrow umbrella',r:2.33,priority:21,run:borrow})
 }
 function before(dt){
   const sun=pr.preferences.parasol
   const can=p.mode==='foot'&&pr.gear.umbrella&&!p.gliding&&!p.pullUp&&!p.wade&&
    (!g.activity||g.photos?.camera?.mode==='self')&&
    !(g.world.insidePlayer?g.world.insidePlayer(p):g.world.indoor(p.x,p.z))
   const rain=g.weather.rain>.112
   let target=can&&(g.time<tryIt||sun==='open'||sun!=='close'&&rain)
   if(target&&rain&&p.speed>1.2&&!wet){
     wet=true;pr.notes.rainWalk=1
   }
   p.umbrella=clamp((p.umbrella||0)+dt*(target?1.81:-2.9))
 }
 function toggle(){
   const cur=pr.preferences.parasol
   const next=pr.preferences.parasol=cur==='open'?'close':cur==='close'?'auto':'open'
   tryIt=0;g.save();g.sound('page')
   return next
 }
 return {offer,before,toggle,s,update:artwork.update}
}
