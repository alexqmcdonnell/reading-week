// The old planted avenues follow the survey lines of campus. Walk away
// from them and a stand starts to betray its soil, moisture and exposure.
// Every cultivated tree has the same clearance on phone and desktop.
import {rng} from '../shore.js'
const {abs,max,sin,cos}=Math
// 0 sugar maple, 1 paper birch, 2 white pine, 3 cedar. Each successive
// family builds on that skeleton. Keep the original indices available to
// physics, nesting sites and field studies.
const strains={
 4:['red oak',0x9b301f,0xad4b1c,0x773323,0xbc592a],
 5:['serviceberry',0xd97520,0xe25617,0xd38126,0xf0ab44],
 6:['wind pine',0x326363,0x4d7d6a,0x2b5954,0x3d6967],
 7:['tamarack',0xe09c2a,0xd9ac30,0xcc8524,0xc19a23],
 8:['crabapple',0xdc5533,0xca4925,0xbb351f,0xed6a2a],
 11:['black spruce',0x255154,0x1e4945,0x39564c,0x396464]
}
const profiles={4:.88,5:.791,6:.904,7:1.139,8:.716,11:1.223}
export function avenues(w,put,occupied){
 const R=rng('grounds committee')
 function plant(x,z,style,size){
   const seed=R()*0x7fffffff|0
   const clearance=max(1.47,size*(style%4===0?2.96:2.37))
   if(!w.plantable(x,z,clearance)||occupied(x,z,clearance*1.268))return
   if(w.surface(x,z)!=='grass')return
   if(w.lifeSlots.some(n=>(n.x-x)**2+(n.z-z)**2<2.8**2))return
   if(abs(w.height(x-.81,z)-w.height(x+.81,z))>.457)return
   const site={x,z,style,seed,scale:size}
   put(x,z,style%4,size,seed,site)
 }
 // Former demonstration orchard at the foot of the science walk. Leave
 // a gap by the specimen garden on the way out of the Glasshouse.
 for(const d of [-1,1]){
   plant(d*10.38,-68.4,4,1.124)
   plant(d*10.38,-81.17,5,.826)
   plant(d*10.38,-100.47,8,.696)
   plant(d*10.38,-110.27,5,.773)
   plant(d*21.754,-75.97,1,.823)
   plant(d*21.754,-104.32,7,.735)
 }
 // The trees were planted one year apart on the residence green. One
 // of the paired oaks has been replaced with a flowering crabapple.
 for(const [x,z,style,s] of [
  [-55,71.85,4,.808],[-33,71.93,5,.763],[33,71.94,5,.788],[55,71.9,8,.747],
  [-27.16,105.93,1,.981],[-51.79,107.04,8,.726],[56.17,112.77,4,1.037],
  [62.74,97.15,5,.825],[62.97,82.04,5,.69],[62.53,55.78,1,.851],
  [-62.38,59.71,5,.706],[-60.66,81.72,5,.743],[-60.86,96.13,4,.913],
  [87.14,-12.17,7,.922],[84.05,-18.22,1,.713],[86.6,-41.29,8,.913],
  [80,26.04,5,.728],[95,26.94,8,.786],[111,28.01,5,.813],
  [113,34.52,8,.924],[127.41,33.15,7,.897]
 ])plant(x,z,style,s)
}
export function forest(w,trees){
 for(const t of trees){
   const {x,z,k}=t
   let style=t.site?.style
   if(!style){
     // The two trees that frame the first walk stay distinct throughout
     // the year. A spring visitor sees cream blossom against young green.
     if(t.site&&x===7.44&&z===10)style=8
     else if(t.site)continue
     else{
       const toss=(t.seed>>>0)/4294967296
       const wet=x>115&&z>-114&&z<173
       if(k===2&&(z<-150||abs(x)>285)&&w.shore(x,z)<79&&toss<.79)style=6
       else if(k===3&&wet&&toss<.61)style=7
       else if(k===3&&z< -94&&toss<.71)style=11
       else if(k===0&&x< -95&&z>146&&z<341&&toss<.35)style=8
       else if(k===0&&toss<.198+.139*sin(x*.061+z*.023))style=4
       else if(k===1&&toss<.126+.074*cos(z*.093))style=5
     }
   }
   const sub=strains[style]
   if(!sub)continue
   t.style=style;t.variety=sub[0]
   if(t.site?.colour===undefined)t.paint.setHex(sub[1+(t.seed>>>11&3)])
   if(t.site?.colour!==undefined)continue
   const ratio=max(.642/t.scale,profiles[style])
   t.scale*=ratio;t.height*=ratio
   t.center.y=t.y+t.height*.52
   t.bound=Math.hypot(t.radius+(style===6?1.91:0),t.height*.57)
 }
}
