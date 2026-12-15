// Hold onto one snapshot, even after the rest of the roll has gone by.
import * as T from '../vendor/three.module.js'
import {Paper,brass,gold,cream,teal,ink,wine,soot,sky,wood,lemon,PI,sin,cos,tau} from '../festival/cane.js'
import {loon} from '../insignia.js'
import {relief} from '../press/linocut.js'
import {reservation} from '../deep/seats.js'
import {pad,boss,circle,board,label} from './skin.js'
const {max,min,abs}=Math
const deskPaint=[0x9f3331,0xf29631,0x1f6879,0xd13922,0x4b3227,0x267252,0xcd5938,0x91b5ab]
function souvenirs(a){
 const terra=0xa44828,paper=0xe2bd87
 let q=.004
 for(const [col,h,w] of [[teal,.045,.298],[wine,.038,.272],[0xe79c27,.055,.26]]){
    const x=.496+.015*sin(q*7),y=q+h*.5,z=.17
    pad(a,x,y,z,w,h,.183,col)
    pad(a,x,y,z+.092,w*.923,h*.63,.005,paper)
    q+=h
 }
 // A chipped blue pencil pot and octagonal pencils, half sharpened.
 const x=.525,z=.178
 a.rod([x,q,z],[x,q+.13,z],.054,0x21526a,-.38,14,.056)
 for(const y of [q+.114,q+.131])a.rod([x,y,z],[x,y+.006,z],.058,cream,.32,14)
 for(let j=0;j<7;j++){
    const s=j*tau/7,u=x+cos(s)*.044,v=z+sin(s)*.044,h=q+.184+.082*cos(s*4+.7)
    a.rod([x,q+.054,z],[u,h,v],.009,deskPaint[j],-.32,6)
    a.rod([u,h,v],[u+.004*cos(s),h+.024,v+.004*sin(s)],.009,paper,-.21,6,.003)
    a.rod([u+.004*cos(s),h+.024,v+.004*sin(s)],[u+.005*cos(s),h+.03,v+.005*sin(s)],.003,soot,0,6,.0001)
 }
 // A green banker's lamp with a little fluted brass neck.
 const axis=[-.521,.012,-.071]
 a.sphere(...axis,.12,.027,.117,ink,-.75)
 a.rod(axis,[-.521,.044,-.071],.09,brass,-.83,14,.053)
 a.rod([-.521,.042,-.071],[-.521,.441,-.071],.016,brass,-.71,9)
 for(const j of [0,.034,.048,.223,.247]){
   a.sphere(-.521,.085+j,-.071,.027,.017,.027,brass,-.87)
 }
 a.rod([-.689,.426,-.071],[-.351,.426,-.071],.01,gold,-.62,9)
 for(const x of [-.68,-.361])a.rod([x,.424,-.071],[x,.421,.053],.01,brass,-.62,8)
 for(let i=0;i<10;i++){
   const v=t=>[.432+.083*cos(t),.05+.088*sin(t)]
   const [y,z]=v(PI*(i*.1-.5)),[m,n]=v(PI*(i*.1-.4))
   a.quad([-.657,y,z],[-.657,m,n],[-.38,m,n],[-.38,y,z],0x008154,-.47)
   for(const x of [-.657,-.38])a.quad([x,y,z],[x,m,n],[x,.434,.05],null,0x075d49,-.57)
 }
 a.sphere(-.521,.43,.052,.119,.031,.056,0xffcb5d,2.83)
 a.rod([-.636,.429,.101],[-.636,.294,.101],.003,brass)
 a.sphere(-.636,.292,.102,.012,.017,.012,brass,-.7)
 // Oak easel.
 for(const x of [-.216,.216]){
    a.rod([x,.007,-.198],[x,.397,-.169],.014,wood)
    a.rod([x,.004,-.104],[x,.541,-.195],.015,0x9d5731)
    a.rod([x,.012,.06],[x,.012,-.21],.014,wood)
 }
 pad(a,0,.084,-.043,.57,.028,.206,wood)
 pad(a,0,.083,.061,.547,.011,.012,brass)
}
function defaultPrint(c){
 c.fillStyle='#ffebc6';c.fillRect(0,0,650,524)
 c.fillStyle='#8e3730';c.font='61px Alfa';c.textAlign='center';c.fillText('Finch House',324,92,560)
 c.save();c.translate(325,262);c.scale(.64,1.04)
 relief(c,'flight','#2d6970');c.restore()
 c.fillStyle='#173637';c.font='48px Yellowtail';c.fillText('There’s room for you.',304,476,442)
 loon(c,574,474,1.13,'#8e3730')
}
export function desk(g,b,skin,book){
 const root=new T.Group(),stand=new T.Group()
 g.scene.add(root);root.add(stand)
 root.position.set(b.x+14.226,b.y+.795,b.z-3.354)
 root.rotation.y=-PI/2
 stand.position.set(0,.381,-.043)
 const a=new Paper(skin)
 souvenirs(a)
 a.finish('The study light',root)
 const frame=new Paper(skin)
 const rim=0x693224
 pad(frame,0,0,-.019,.744,.554,.029,ink)
 for(const s of [-1,1]){
   pad(frame,0,.277*s,-.008,.796,.034,.039,rim)
   pad(frame,.381*s,0,-.006,.037,.539,.039,rim)
   pad(frame,0,.259*s,.012,.742,.012,.017,gold)
   pad(frame,.359*s,0,.011,.01,.526,.017,gold)
   for(const k of [-1,1])boss(frame,.381*s,.273*k,.012,.009,brass)
 }
 frame.finish('Pride of place',stand)
 const outline=board(650,524,defaultPrint)
 const mat=board(96,68,(c,w,h)=>{c.fillStyle='#352e26';c.fillRect(0,0,w,h)})
 label(stand,mat,.731,.526,0,0,-.001)
 const print=label(stand,outline,.632,.5,0,0,.004)
 let file=0,pic=null,which=0,when=-1,roll=[],posted=null
 function show(card){
   file++;when=g.time
   set(outline)
   if(!card)return
   if(card.kind==='booking'){
      if(!posted){
        const recipe=reservation(document.createElement('canvas'))
        posted=new T.CanvasTexture(recipe);posted.colorSpace=T.SRGBColorSpace
      }
      set(posted)
   }else if(card.data?.startsWith('data:image/jpeg')){
      const id=file,source=new Image()
      source.onload=()=>{
         if(id!==file)return
         pic?.dispose()
         pic=new T.Texture(source);pic.colorSpace=T.SRGBColorSpace
         pic.needsUpdate=true;set(pic)
      }
      source.src=card.data
   }
 }
 function set(map){
    const a=map.image.width/map.image.height
    const w=min(.699,.497*a)
    print.scale.set(w/.632,(w/a)/.5,1)
    print.material.map=map;print.material.needsUpdate=true
 }
 function pinned(){
    const saved=g.profile.notes.display
    if(saved?.kind==='booking')return saved
    if(saved?.kind==='custom')return {...saved,data:book.option('finchPrint')}
    return null
 }
 function enter(){
    const hero=pinned(),letters=g.profile.stamps['deep.mail']
    const older=g.profile.photos.roll||[]
    roll=[...older.map(t=>({...t,data:g.photos.printURL(t.slot),kind:'custom'})).filter(t=>t.data?.startsWith('data:image/jpeg'))]
    if(letters)roll.push({kind:'booking',title:'Two seats for Saturday'})
    if(hero?.data&&!roll.some(t=>t.data===hero.data))roll.push(hero)
    roll.push({kind:'crest',title:'Finch House'})
    which=0;show(roll[0])
 }
 function flip(move){
    which=(which+roll.length+move)%roll.length
    show(roll[which]);g.sound('page')
 }
 function keep(){
    const {kind,title,data}=roll[which]
    if(kind==='custom'){
       book.option('finchPrint',data)
       if(book.option('finchPrint')!==data){g.notice('No space for this print');return}
    }
    g.profile.notes.display={kind,title}
    g.sound('stamp',b.x+14,b.z-3)
    g.save()
    g.finish()
 }
 function update(){
    const t=min(1,(g.time-when)/.38)
    stand.rotation.set(-.173+.28*sin(t*PI),-.075*sin(t*PI),-.017-.04*sin(t*PI))
 }
 function close(){show(pinned());roll=[]}
 show(pinned())
 return {root,enter,close,update,flip,keep,get pick(){return roll[which]},get count(){return roll.length},get index(){return which}}
}
