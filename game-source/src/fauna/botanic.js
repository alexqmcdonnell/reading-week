// A field key based on the final planting, not just the branching habit.
// A wind-flagged pine is the same white pine that grows in the hollow.
import {maple,cos,sin,PI} from '../fieldwork/art.js'
export const taxa=['maple','birch','pine','cedar']
const cultivars={4:'redOak',5:'serviceberry',7:'tamarack',8:'crabapple',11:'spruce'}
export const specimens=[...taxa,...Object.values(cultivars)]
export const taxon=t=>cultivars[t.style]||t.kind
export const names=['Sugar maple','Paper birch','Eastern white pine','Northern white cedar',
 'Red oak','Serviceberry','Tamarack','Crabapple','Black spruce']
export const details=[
 'Five lobes. In spring the sap runs clear.',
 'White bark and a fine double-toothed leaf.',
 'Long, soft needles in bundles of five.',
 'A flat, fragrant spray of cedar.',
 'Tipped with tiny bristles at the end of every lobe.',
 'White blossom, blue fruit, copper leaves.',
 'Needles in little brushes. Even a conifer can turn gold.',
 'A pink bud opens into a white star.',
 'Short needles on fuzzy twigs. The cones hang on for years.'
]
export const labels=['Take maple leaf','Take birch leaf','Collect needles','Take cedar sprig',
 'Take oak leaf','Take serviceberry leaf','Take tamarack tuft','Take crabapple leaf','Take spruce twig']
export const paints=[0xce2b17,0xfba931,0x326147,0x7a992a,0xac3723,0xee7a2e,0xfeb316,0xc8423f,0x185350]
const birch=[[-.035,-.81],[-.08,-.47],[-.35,-.39],[-.51,-.21],[-.43,-.2],[-.558,-.04],[-.47,-.03],
 [-.49,.17],[-.41,.16],[-.391,.32],[-.34,.27],[-.26,.52],[0,.841],[.26,.52],[.34,.27],[.391,.32],
 [.41,.16],[.49,.17],[.47,-.03],[.558,-.04],[.43,-.2],[.51,-.21],[.35,-.39],[.08,-.47],[.035,-.81]]
export function outline(index){
  if(index<2)return index===0?maple:birch
  if(index>=4)return later(index)
  const points=[[-.023,-.852]]
  if(index===2){
    for(let i=0;i<5;i++){
      const angle=(i-2)*.431
      const x=sin(angle)*1.38,y=cos(angle)*1.38-.614
      points.push([i*.024-.053,-.601],[x*.76-.024,y-.021],[x*.76,y],[i*.024-.031,-.601])
    }
  }else{
    const side=[]
    for(let i=0;i<5;i++){
      const x=-.59+i*.083,y=-.602+i*.238
      side.push([-.045,y],[x,y+.245],[x+.051,y+.271],[x+.053,y+.348],[x+.128,y+.321],[x+.113,y+.413],[x+.21,y+.363],[-.036,y+.14])
    }
    points.push(...side,[0,.921],...side.reverse().map(([x,y])=>[-x,y]))
  }
  points.push([.023,-.852])
  return points
}

function paired(left,tip){
 const right=left.map(([x,y])=>[-x,y]).reverse()
 return [...left,[0,tip],...right]
}
const oak=paired([
 [-.035,-.887],[-.037,-.523],[-.229,-.465],[-.291,-.372],[-.437,-.391],[-.413,-.283],[-.552,-.237],
 [-.475,-.159],[-.249,-.193],[-.193,-.097],[-.256,-.054],[-.496,-.033],[-.621,.112],
 [-.564,.121],[-.662,.231],[-.521,.215],[-.504,.301],[-.404,.226],[-.184,.147],[-.176,.23],
 [-.218,.322],[-.354,.386],[-.471,.614],[-.38,.583],[-.298,.724],[-.176,.536],[-.083,.48],[-.112,.734]
],.902)
function toothed(tip,width,full){
 const l=[[-.026,-.88],[-.034,-.59]]
 for(let i=0;i<14;i++){
   const t=i/14
   const x=-width*Math.pow(sin(.021+t*3.101),full?.51:.79)*(.931+.069*cos(t*3.14159))
   const y=-.558+t*(tip+.558)
   l.push([x,y],[x-.073,y+.101])
 }
 return paired(l,tip)
}
const service=toothed(.743,.536,true)
const apple=toothed(.882,.411,false)
function needles(number,cluster){
 const l=[[-.039,-.866]]
 for(let j=0;j<number;j++){
   const y=-.644+j*1.318/number,branch=(cluster?.628:.461)*(1-.39*j/number)
   const count=cluster?6:1
   const lift=cluster?.65:.53
   for(let k=0;k<count;k++){
      const angle=lift+.189*k
      const u=branch*cos(angle),v=branch*sin(angle),a=y+.036*k
      l.push([-.041,a],[-u-.062,a+.94*v],[-u-.044,a+v],[-.042,a+(cluster?.039:.068)])
   }
 }
 return paired(l,.906)
}
const tamarack=needles(3,true),spruce=needles(11,false)
function later(i){
 return [oak,service,tamarack,apple,spruce][i-4]||maple
}
