// The two pots at the library are right under its open book. A small
// whirl of wind borrows one spray from each pot when the pair meet.
// They keep the moment in their own book. The petals keep it briefly on
// the paving. Use the ordinary falling-leaf batch even in a still shot.
import {rng,smooth,mix} from '../shore.js'
const {sin,cos,PI}=Math
export function sweetheart(g,batch){
 const b=g.world.byId?.get('archives')
 let before=false,on=-100,day=-1,petals=[],loose=[]
 function start(mid){
   const R=rng(1908)
   const amount=g.quality===0?63:91
   petals.length=loose.length=0
   // A handful come straight from the bouquet when it changes hands.
   // Give them opening space to either side, clear of the faces.
   for(let k=0;k<13;k++){
      const a=k*2.39996
      loose.push({a,x:mid.x+.162*cos(a),y:mid.y+1.41+.116*R(),z:mid.z+.22+.136*sin(a),
        age:1.02+.35*R(),d:.48+.33*R(),height:.123+.275*R(),size:.096+.055*R()})
   }
   for(let k=0;k<amount;k++){
     const side=k%2?-1:1,phi=R()*PI*2
     // The crest passes above the two column bases. Each stream passes
     // through the bay directly in front of its urn, clear of the door.
     const [x,z]=g.world.offset(b,side*(4.27+.16*cos(phi)),b.d*.5+.99+.18*sin(phi))
     const from=g.world.offset(b,side*4.38,b.d*.5+3.75)
     const a=k*2.39996,d=.773+R()*.793
     const u=mid.x+cos(a)*d
     const v=mid.z+sin(a)*d
     // A first, low gust crosses the paving with the handoff. A second
     // carries the later petals well above the faces, then settles.
     const gust=k%5<2
     const n=R()
     petals.push({x,y:b.y+1.55+R()*.37,z,side,phi,from,
       u,v,level:g.world.land(u,v)+.021+.018*R(),
       hue:n<.44?[1.31,.584,.035]:n<.78?[1.09,.766,.092]:[1.24,.921,.68],
       size:.147+.091*R(),delay:gust?.265*R():.55+1.21*R(),
       flight:gust?1.74+.52*R():2.84+1.52*R(),rise:gust?.18*R():.51+.53*R(),gust})
   }
 }
 function enabled(){
   if(!b)return false
   const m=g.life?.four
   const now=!!(m?.together&&m.centre)
   if(now&&(!before||day!==g.day)){
     on=g.time-(m.elapsed||0);day=g.day
     start(m.centre)
   }
   before=now
   return g.time-on<14&&petals.length!==0
 }
 function draw(){
   const age=g.time-on
   const c=g.camera.position
   if((c.x+31)**2+(c.y-b.y)**2+(c.z+2)**2>46*46)return
   for(const p of loose){
     const t=(age-p.age)*.7
     if(t<0||t>=1)continue
     const a=p.a+t*1.971,d=p.d*smooth(0,.82,t)
     const y=p.y+4*p.height*t*(1-t)-1.43*t*t
     const r=p.size*smooth(0,.12,t)*smooth(1,.68,t)
     batch.write(p.x+d*cos(a),y,p.z+d*sin(a),-1,1.27,.646,.108,1,
       r,a,1.427*sin(15*t+a),.893*cos(9*t+p.a))
   }
   for(const p of petals){
     const t=(age-p.delay)/p.flight
     if(t<0)continue
     const across=smooth(.06,p.gust?.628:.81,t),exit=smooth(0,.359,t)
     const rise=smooth(0,.37,t),settle=smooth(p.gust?.26:.42,1,t)
     const drift=sin(PI*settle)
     const a=p.phi+3.89*t
     const x=mix(mix(p.x,p.from[0],exit),p.u,across)+drift*.466*cos(a)
     const z=mix(mix(p.z,p.from[1],exit),p.v,across)+drift*.465*sin(a)
     const y=mix(p.y+rise*(p.rise+.49),p.level,settle)+drift*.24*sin(a*2.1)
     const r=p.size*smooth(0,.13,t)*smooth(14,11.6,age)
     batch.write(x,y,z,-1,p.hue[0],p.hue[1],p.hue[2],1,
       r,p.phi+settle*5.87,(1-settle)*sin(13.7*t+p.phi),1.18*(1-settle)*cos(23.97*t+p.phi))
   }
 }
 return {enabled,draw}
}
