import * as T from '../vendor/three.module.js'
import {canvas,put,PI,sin,cos,tau} from '../fieldwork/art.js'
import {monogram} from '../college/arms.js'
import {random} from '../actors/sculpt.js'
import {pad} from './edge.js'

function lake(c,w,h){
 const r=random(1908)
 const brush=(x,y,s,a,b)=>{
   const glint=c.createRadialGradient(x,y,0,x,y,s)
   glint.addColorStop(0,a);glint.addColorStop(1,b)
   c.fillStyle=glint;c.fillRect(x-s,y-s,s*2,s*2)
 }
 c.fillStyle='#70b2c6';c.fillRect(0,0,w,h)
 c.save()
 c.translate(w*.5,h*.5);c.scale(w/1024,h/1024)
 const gl=c.createLinearGradient(-184,-488,147,546)
 for(const [f,tint] of [[0,'#8ebed5'],[.266,'#b7d6df'],[.527,'#7fbac8'],[.764,'#8dced9'],[1,'#437884']])gl.addColorStop(f,tint)
 c.fillStyle=gl;c.fillRect(-512,-512,1024,1024)
 // The last flood sheet is milky at the banks, deep blue over the
 // inner spring and amber beneath the strings of porch lights.
 for(let i=0;i<76;i++){
   const x=r()*1010-505,y=r()*1010-505
   brush(x,y,67+r()*149,i%3?'#ccfcff45':'#3871ac39','#b8fff500')
 }
 for(let i=0;i<17;i++){
   const a=i*tau/17+.17
   brush(sin(a)*496,cos(a)*497,87+r()*76,i%3?'#ffe68788':'#8ffaa37f','#b7dfee00')
 }
 for(const [s,width,tone] of [[489,102,'#cefcff1f'],[490,56,'#f4fffe3f'],[499,27,'#effcff71'],[461,2,'#35688056'],[450,4,'#fef9d277']]){
   c.strokeStyle=tone;c.lineWidth=width
   c.beginPath();c.arc(0,0,s,0,tau);c.stroke()
 }
 c.save()
 c.scale(1,.673)
 // Surveyors' compass, a cut letter pressed into frozen milk and
 // paired scribe marks. The club's first sign is beneath the ice.
 c.globalAlpha=.39
 for(let i=0;i<72;i++){
   c.save();c.rotate(i*PI/36)
   c.fillStyle=i%3?'#40748a':'#f3ecd1'
   c.fillRect(-1.67,-182,3.34,i%3?7:14)
   if(!(i%9)){
     const len=i%18?146:191
     c.beginPath();c.moveTo(0,-len);c.lineTo(26,-64);c.lineTo(0,-78);c.closePath()
     c.fillStyle='#1a664f';c.fill()
     c.beginPath();c.moveTo(0,-len);c.lineTo(-26,-64);c.lineTo(0,-78);c.closePath()
     c.fillStyle='#ffeece';c.fill()
   }
   c.restore()
 }
 for(const s of [161,167,191,195,76,71]){
   c.strokeStyle=s%2?'#386d6c':'#fff4de'
   c.lineWidth=s%2?1.9:3.6;c.beginPath();c.arc(0,0,s,0,tau);c.stroke()
 }
 monogram(c,0,0,101,'#fff0ce','#1b5853')
 c.restore()
 c.globalAlpha=1
 c.lineCap='round'
 // Long cuts overlap but never tile. The tiny paired curves are
 // little hops, toe picks and the marks left by somebody braking.
 for(let i=0;i<681;i++){
   const a=r()*tau,f=384*r()+19,x=sin(a)*f,y=cos(a)*f
   const sweep=(r()*.62+.08)*(i%3?.41:1.97)
   const rad=r()*274+37
   const t=i%4?r()*tau:a
   c.lineWidth=r()*.83+.46
   for(let j=0;j<2;j++){
     c.strokeStyle=j?'#effffe5a':'#1859892c'
     c.beginPath()
     c.arc(x-rad*cos(t),y-rad*sin(t),rad+j*1.28,t-sweep,t+sweep)
     c.stroke()
   }
 }
 for(let i=0;i<625;i++){
   const a=r()*tau,f=503-r()**2*155
   c.fillStyle=i%2?'#f5ffffae':'#b4fbff73'
   c.beginPath();c.arc(sin(a)*f,cos(a)*f,.63+r()*2.28,0,tau);c.fill()
 }
 c.restore()
}
export function sheet(g,root){
 const full=g.quality>0
 const map=canvas(full?768:512,full?1024:768,lake)
 const mat=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x7395c2,roughness:.271,metalness:.047})
 const breath={value:0}
 mat.customProgramCacheKey=()=> 'macleod-blue-ice-2'
 // Long highlights break up in the direction of travel. No render
 // target or scene copy. Keep campus shadows on the first flood.
 mat.onBeforeCompile=s=>{
   s.uniforms.breath=breath
   s.vertexShader='varying vec2 bladeUv;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      bladeUv=position.xy;
      #include <begin_vertex>
   `)
   s.fragmentShader='uniform float breath; varying vec2 bladeUv;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 q=bladeUv;
     float edge=length(q);
     float s=sin(7.42*q.y+1.22*sin(2.72*q.x+breath*.23));
     s+=.064*sin(240.*q.y+.731*sin(42.*q.x));
     float thin=smoothstep(.27,.993,s);
     float along=sin(9.2*q.x+1.57*q.y+.55*s);
     float gleam=pow(max(0.,1.-abs(dot(normalize(vViewPosition),normal))),2.);
     float frost=smoothstep(.824,.977,edge);
     outgoingLight+=vec3(.182,.321,.371)*(.071+.823*gleam)*thin;
     outgoingLight+=vec3(.279,.148,.051)*smoothstep(.57,.991,along)*frost;
     outgoingLight+=vec3(.072,.129,.192)*frost;
     #include <opaque_fragment>
   `)
 }
 const ice=put(root,new T.CircleGeometry(1,96),mat)
 ice.scale.set(pad.r,pad.l,1);ice.rotation.x=-PI/2
 ice.receiveShadow=true
 return function animate(night){
   breath.value=g.time
   mat.emissiveIntensity=.087+night*.567
 }
}
