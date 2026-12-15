// Forty feet of chalked planking, the white compass painted at refit.
// Paint and seam share one surface, so the joints soften into the distance
// and stay quiet under a wheel-level camera.
import * as T from '../vendor/three.module.js'
import {TAU,painted,rng,plain} from './kit.js'
let varnish
export function teak(){
 if(varnish)return varnish
 const map=painted(576,1296,(c,w,h)=>{
    const n=60,step=h/n,r=rng('North Head marine railway')
    const woods=['#d58b54','#d99d5d','#bd7f51','#cd8450','#ebac68','#e2a060','#d1955a']
    const rect=(tone,x,y,W,H)=>{c.fillStyle=tone;c.fillRect(x,y,W,H)}
    const circle=(x,y,a,b,colour,width)=>{
      c.beginPath();c.ellipse(x,y,a,b,0,0,TAU)
      if(width){c.strokeStyle=colour;c.lineWidth=width;c.stroke()}
      else{c.fillStyle=colour;c.fill()}
    }
    rect('#523831',0,0,w,h)
    for(let i=0;i<n;i++){
      const y=step*i,join=r()>.54?w*r():w
      for(const [u,v] of [[0,join],[join,w]]){
         if(v<=u)continue
         const patch=i===23||i===34&&u>0
         const knot=u+(v-u)*r(),swell=5+r()*9
         rect(patch?'#e8b42c':woods[Math.floor(r()*woods.length)],u,y+.4,v-u-.8,step-1.2)
         c.save()
         c.beginPath();c.rect(u,y+.5,v-u-1,step-1.57);c.clip()
         for(let j=0;j<34;j++){
            const edge=j/34-.5,k=y+(.5+edge)*step
            c.strokeStyle=r()>.51?'#70452238':'#fce29f55'
            c.lineWidth=.34+r()*.72;c.beginPath()
            for(let a=u-3;a<v+4;a+=4.75){
               const d=Math.exp(-((a-knot)**2)/(swell*swell))
               c.lineTo(a,k+Math.sign(edge)*4*d+.62*r()+.44*Math.sin(.08*a+4*edge))
            }
            c.stroke()
         }
         for(let h=0;h<2;h++){
            const k=y+step*.496
            if(i%3)circle(knot,k,swell*(h?.31:.56),h?1.32:2.49,h?'#77422e':'#603522a3',h?0:.77)
         }
         for(let j=0;j<61;j++)rect(r()>.5?'#8b583847':'#ffe9c04e',u+(v-u)*r(),y+step*r(),1+r()*8,r()*.68)
         for(const x of [u+5,v-5])for(const f of [.24,.76])circle(x,y+step*f,1.1,1.1,'#3a2e27')
         c.restore()
      }
      rect('#f6d19385',0,y+.49,w,.86)
      for(let j=0;j<4;j++)for(const f of [.24,.76]){
         const x=(j+.5)*w/4
         circle(x,y+step*f,1.26,1.21,'#5d4335')
         circle(x-.4,y+step*f-.61,.63,.62,'#efbe75')
      }
    }
    const edge=c.createLinearGradient(0,0,w,0)
    for(const f of [0,.076,.27,.73,.924,1])edge.addColorStop(f,f===0||f===1?'#5127158a':f<.25||f>.75?'#48252044':'#50280f00')
    rect(edge,0,0,w,h)
    // The old compass is on the deck itself. Its worn centre faces the
    // bow and the little red needle on the stand always points north.
    c.save();c.translate(w*.5,h*.384)
    for(const [r,s] of [[123,3],[110,1.3],[56,2.1],[28,2.4]])circle(0,0,r,r,'#482d2963',s)
    for(let i=0;i<32;i++){
      c.rotate(TAU/32)
      rect('#522f2b75',-1.13,-122,2.26,i%4?5.1:11.4)
      if(i%4)continue
      for(const s of [-1,1]){
         c.fillStyle=s>0?'#fff3bd99':'#522e2783'
         c.beginPath();c.moveTo(0,-13);c.lineTo(17*s,-19);c.lineTo(0,i%8?-61:-102);c.fill()
      }
    }
    c.restore()
    c.save();c.translate(w*.628,step*23.54)
    c.fillStyle='#553627bc';c.textBaseline='middle';c.font='bold 13px monospace'
    c.fillText('TUCK ’13',0,0)
    c.restore()
    // Pale scars around the heavily travelled boarding plank.
    for(let j=0;j<710;j++)rect('#ecd19724',w*(.381+.616*r()),h*(.451+.128*r()),r()*16,1.31*r())
 })
 return varnish=map?new T.MeshLambertMaterial({map}):plain()
}
