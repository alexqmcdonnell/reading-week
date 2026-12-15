import * as T from '../vendor/three.module.js'
import {Paper,at,vec,PI,tau,sin,cos,abs,max,min,sqrt,hypot,atan2,
   wood,brass,gold,flame,orange,soot,ink,teal,sky,spruce,cream,lemon,wine} from './cane.js'
import {bell} from './route.js'
import {loon} from '../insignia.js'
function layout(c){
 const ink='#122e38',lemon='#ffbf45',cream='#fff0c2'
 c.fillStyle=ink;c.fillRect(0,0,896,420)
 c.save()
 c.lineWidth=4
 c.strokeStyle=lemon
 c.beginPath();c.roundRect?c.roundRect(11,11,874,398,11):c.rect(11,11,874,398);c.stroke()
 for(const i of [0,1])for(const j of [0,1]){
   c.fillStyle='#ce813d';c.beginPath()
   c.arc(28+i*840,28+j*364,6,0,tau);c.fill()
 }
 c.textAlign='center';c.font='32px Graduate'
 c.fillStyle=lemon;c.fillText('BELLWETHER  LANTERN  SOCIETY',448,56)
 c.lineWidth=2;c.strokeStyle=cream
 for(const a of [.19,.26,.43,.48,.77,.86]){
   const x=86+a*700,y=95+13*sin(x),r=8+3*sin(x*1.538)
   c.beginPath();c.moveTo(x,y-r);c.lineTo(x,y+r);c.moveTo(x-r,y);c.lineTo(x+r,y);c.stroke()
 }
 c.save()
 c.translate(520,181);c.rotate(-.055)
 c.lineWidth=19;c.strokeStyle='#a52f32';c.fillStyle=cream
 c.font='131px Yellowtail'
 c.strokeText('Loonlight',0,0,591);c.fillText('Loonlight',0,0,591)
 c.restore()
 c.fillStyle=cream
 c.beginPath();c.arc(137,151,72,0,tau);c.fill()
 loon(c,143,155,1.397)
 c.font='46px Alfa';c.fillText('Night flight    •    9 pm',448,295)
 c.font='36px Graduate';c.fillStyle=lemon;c.fillText('6 PINS  /  RIDE       9 PINS  /  PILOT',448,369)
 c.restore()
}
export function jetty(g,skin){
  const p=new T.Group(),root=new T.Group()
  p.position.set(bell.x,bell.y,bell.z)
  g.scene.add(p);p.add(root)
  const m=new Paper(skin),b=new Paper(skin)
  // Salt-blue mooring bollard and bell in its hardwood yoke.
  const peg=(x,y,z,h,r,R,c,e=-.47)=>m.rod([x,y,z],[x,y+h,z],r,c,e,11,R)
  peg(0,0,0,.09,.264,.236,ink)
  peg(0,.05,0,1.65,.163,.115,spruce)
  for(const h of [.168,.235,1.27,1.56])peg(0,h,0,.043,.189,.183,brass)
  for(let i=-2;i<=2;i++)peg(0,.35+i*.042,0,.041,.168,.168,cream,.32)
  m.rod([0,1.55,.0],[0,1.55,-.697],.066,wood)
  m.rod([0,1.176,.0],[0,1.545,-.294],.051,brass)
  peg(0,1.72,0,.254,.114,.141,gold,.89)
  m.sphere(0,1.976,0,.149,.112,.149,ink,-.66)
  m.sphere(0,2.061,0,.072,.076,.072,brass,-.69)
  const yoke=new T.Group()
  yoke.position.set(0,1.56,-.56);root.add(yoke)
  for(let i=0;i<15;i++){
    const top=(j,h,r)=>[r*sin(j*tau/15),h,r*cos(j*tau/15)]
    for(const [lo,hi,a,r,c,l] of [[-.375,-.34,.209,.216,gold,-.91],[-.34,-.299,.216,.158,brass,-.88],[-.3,-.145,.158,.121,gold,-.444],[-.145,-.084,.121,.066,brass,-.45],[-.084,-.034,.07,.026,honey,-.31]]){
      b.quad(top(i,lo,a),top(i,hi,r),top(i+1,hi,r),top(i+1,lo,a),c,l)
    }
  }
  b.rod([0,-.338,0],[0,-.687,0],.019,lemon,.42)
  b.sphere(0,-.639,0,.031,.087,.036,wine,.18)
  b.sphere(0,-.697,0,.043,.051,.043,brass,-.83)
  b.finish('Ring for Loonlight',yoke)
  for(const x of [-1.46,-.53]){
    peg(x,.0,.127,1.77,.056,.047,wood)
    peg(x,1.702,.127,.09,.063,.063,brass)
  }
  for(const y of [1.66,1.045])m.rod([-.31,y,.086],[-1.68,y,.086],.061,wood,-.26,5)
  m.finish('The pier bell',root)
  const c=document.createElement('canvas')
  c.width=896;c.height=420;layout(c.getContext('2d'))
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=6
  const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide})
  const sign=new T.Mesh(new T.PlaneGeometry(1.343,.642),mat)
  sign.rotation.y=PI;sign.position.set(-.995,1.346,.019)
  p.add(sign)
  const back=sign.clone()
  back.position.z=.239;back.rotation.set(0,0,0);p.add(back)
  let last=-60
  function update(){
    p.visible=hypot(bell.x-g.camera.position.x,bell.z-g.camera.position.z)<96
    const a=g.time-last
    yoke.rotation.z=sin(a*15)*.69*Math.exp(-a*1.39)+sin(g.time*1.48)*.047
  }
  function strike(){last=g.time}
  return {update,strike,root:p}
}
const honey=0xffd852
