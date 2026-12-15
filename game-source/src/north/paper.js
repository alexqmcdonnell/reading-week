// Camera-facing props, drawn only when a hand moves. Keep the printed
// surface aspect fixed on phones, and the actual room behind the object.
import * as T from '../vendor/three.module.js'
const {tan,PI,min,max,hypot,sign,abs,atan2,exp}=Math
export function card(g,site,w,h,paint,shift){
 const c=g.camera,v=g.view,i=g.input,t=site.target
 const x=t.x-site.x,z=t.z-site.z,y=(t.y||site.y+1.38)-site.y-1.68
 const pitch=atan2(y,hypot(x,z)),yaw=atan2(x,-z)
 let mesh,ctx,item,angle=0,held=0,repeat=0,offset=0,vel=0
 if(typeof document!=='undefined'){
  let canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h;ctx=canvas.getContext('2d')
  item=new T.CanvasTexture(canvas)
  item.colorSpace=T.SRGBColorSpace
  item.generateMipmaps=false;item.minFilter=T.LinearFilter
  mesh=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
   map:item,transparent:true,depthWrite:false,depthTest:false,toneMapped:false,fog:false}))
  mesh.name='Instrument face'
  mesh.renderOrder=1304
  g.scene.add(mesh)
 }
 function draw(){
  if(!ctx)return
  ctx.save();ctx.clearRect(0,0,w,h);paint(ctx)
  ctx.restore();item.needsUpdate=true
 }
 function step(n){
  shift(n);g.sound('select')
  vel=-n*.67
  draw()
 }
 function before(dt){
  v.close=true;v.yaw=yaw;v.pitch=pitch
  c.position.set(site.x,site.y+1.68,site.z)
  c.rotation.set(pitch,-yaw,0,'YXZ')
  c.fov=64;c.updateProjectionMatrix()
  if(dt){
   const dx=abs(i.x)>abs(i.z)?i.x:i.z
   const next=abs(dx)>.48?sign(dx):0
   angle+=i.lookX||0
   if(next&&(held!==next||repeat<g.time)){
    step(next);repeat=g.time+(held===next?.19:.424);angle=0
   }else if(abs(angle)>.088){
    step(sign(angle));angle=0
   }
   held=next
  }
  if(!mesh)return
  vel-=offset*100*dt;vel*=exp(-12*dt);offset+=vel*dt
  const depth=.581,a=2*depth*tan(c.fov*PI/360)
  const w0=min(a*.694*w/h,a*c.aspect*.926)
  mesh.position.copy(c.position);mesh.quaternion.copy(c.quaternion)
  mesh.translateZ(-depth);mesh.translateY(.023*a)
  mesh.rotateX(-.061);mesh.rotateZ(.004*sinWave(g.time)+offset)
  mesh.scale.set(w0,w0*h/w,1)
 }
 function stop(){
  if(!mesh)return
  g.scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();item.dispose()
 }
 before(0);draw()
 return {before,draw,stop}
}
function sinWave(t){return Math.sin(1.84*t)}
export function rect(c,x,y,w,h,r,colour){
 c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fillStyle=colour;c.fill()
}
export function disc(c,x,y,r,colour){
 c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=colour;c.fill()
}
export function line(c,x,y,X,Y,w,colour){
 c.beginPath();c.lineWidth=w;c.strokeStyle=colour;c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
export function ink(c,t,x,y,font,colour){
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=colour;c.font=font;c.fillText(t,x,y)
}
export function wash(c,y,h,...colours){
 let grad=c.createLinearGradient(0,y,0,y+h)
 colours.forEach((tone,j)=>grad.addColorStop(j/(colours.length-1),tone))
 return grad
}
