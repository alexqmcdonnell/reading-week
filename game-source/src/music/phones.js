// The two pairs left at the Bandstand. The shells are stamped metal,
// with black leatherette cushions and a yellow strip of station tape.
import * as T from '../vendor/three.module.js'
import {Template} from '../actors/sculpt.js'
import {head} from '../actors/outfits.js'
const ink=0x191b28,leather=0x332729,tape=0xffb624,copper=0xaf5125,cream=0xffde91
let kit,lining
function cut(){
  const a=new Template(0,false)
  // Carry the band over the folded brim of the player's toque.
  const arc=(z,colour)=>{
    const pts=[]
    for(let i=0;i<=16;i++){
      const t=(i/16-.5)*Math.PI
      pts.push([.212*Math.sin(t),.166+.246*Math.cos(t),z-.03*Math.cos(t)])
    }
    a.pipe(pts,.009,colour,6)
  }
  arc(.023,leather);arc(-.024,tape)
  const pad=[]
  for(let i=0;i<=10;i++){
    const t=(i/10-.5)*2.14
    pad.push([.207*Math.sin(t),.162+.237*Math.cos(t),-.03*Math.cos(t)])
  }
  a.pipe(pad,.022,ink,7)
  for(const d of [-1,1]){
    const edge=(x,y,r,c,r2=r,n=13)=>a.rod([x*d,.119,.003],[y*d,.119,.003],r,c,n,r2,true)
    edge(.142,.189,.094,ink,.099)
    edge(.182,.205,.104,leather,.101)
    edge(.196,.208,.108,copper)
    edge(.204,.256,.105,tape,.093)
    edge(.253,.259,.08,cream)
    edge(.257,.264,.066,ink)
    edge(.264,.268,.018,tape,.017,8)
    for(let i=0;i<4;i++){
      const z=(i-1.5)*.013
      a.rod([.265*d,.077,z],[.265*d,.102,z],.003,leather,4)
    }
    a.block(.216*d,.232,.003,.033,.077,.079,ink,.008,8)
    a.rod([.226*d,.233,0],[.239*d,.233,0],.016,tape,8,.016,true)
    a.rod([.232*d,.028,0],[.232*d,.004,0],.009,ink,6)
  }
  const geo=a.finish()
  for(const id of ['skinIndex','skinWeight'])geo.deleteAttribute(id)
  return geo
}
export function headphones(){
  kit??=cut()
  lining??=new T.MeshStandardMaterial({vertexColors:true,metalness:.153,roughness:.457})
  const pair=new T.Mesh(kit,lining)
  pair.name='Radio Loon • 1976'
  return pair
}
export function wear(pair,body){
  const joint=body?.bones?.[head]
  if(!joint)return false
  joint.updateWorldMatrix(true,false)
  joint.matrixWorld.decompose(pair.position,pair.quaternion,pair.scale)
  // The studio set fits down one notch over hair.
  if(!body.appearance?.knit&&!body.hero)pair.scale.y*=.919
  return true
}
