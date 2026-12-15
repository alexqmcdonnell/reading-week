// Paper flowers folded from lecture notes. The folded shape on the last
// stem also fits into a coat buttonhole or the seam of a rucksack.
import * as T from '../vendor/three.module.js'
import {model,plastic,cs,sin,cos,tau} from '../fieldwork/art.js'
import {pack} from '../actors/outfits.js'

const violet=0x9754c5,lilac=0xe4b6ff,leaf=0x276553
function fold(m,x,y,z,r,shade,lit,lean=0){
  m.at(x,y,z,[lean,.12,.16],()=>{
    for(let i=0;i<5;i++)m.at(0,0,0,[0,tau*i/5,0],()=>{
      // The centre ridge catches the skylight, one side a darker ink.
      const base=m.v.length/3
      for(const [x,y,z,n,c] of [[0,0,0,0,shade],[-.48,.35,.59,-.39,shade],[0,.29,.88,0,lit],[.48,.29,.67,.38,shade],[.09,.45,1,.34,lit]]){
        m.pt(r*x,r*y,r*z,n,.86,-.29,c)
      }
      for(const [a,b,c] of [[0,1,2],[0,2,3],[1,4,2],[2,4,3]])m.index.push(base+a,base+b,base+c)
    })
    m.oval(0,.011,0,r*.32,r*.246,r*.32,cs.gold,7,4)
  })
}
function leaves(m,x,y,z,r,side){
  m.at(x,y,z,[.074,.18,side*.71],()=>{
    m.section(0,0,0,leaf,[[0,0,0],[r*.5,r*.178,r*.04],[r,0,0]],4)
    m.rod([0,0,r*.023],[0,r*.807,r*.021],r*.015,cs.mint,4)
  })
}
const stock=()=>plastic(0xffffff,{vertexColors:true,side:T.DoubleSide})
export function bouquet(g){
  const bunch=model(g.scene,m=>{
    for(let i=0;i<7;i++){
      const a=tau*(i-1)/6,r=i===0?0:i%2?.119:.103
      const x=r*cos(a),z=r*sin(a),h=i===0?.394:.296+.034*cos(2*a)
      m.rod([0,-.115,0],[x,h,z],.0063,leaf)
      m.at(x,h,z,[0,-a+1.571,0],()=>{
        fold(m,0,0,0,i===0?.102:.081,i===0?violet:i%2?0xdf472a:0xffbc42,
             i===0?lilac:i%2?0xffbd76:cs.paper,i===0?.31:.94)
      })
    }
    for(const k of [-1,1])leaves(m,k*.035,.124,0,.222,k)
    m.section(0,0,0,cs.paper,[[-.093,.029],[.019,.043],[.194,.157]],7)
    m.section(0,0,0,0xefd49f,[[.182,.152],[.196,.16]],7)
    m.section(0,0,0,cs.red,[[-.012,.046],[.031,.056]],10)
    for(const k of [-1,1]){
      m.rod([0,.023,.05],[k*.059,-.102,.051],.013,cs.red,4,.007)
      m.oval(k*.037,.017,.054,.042,.026,.017,cs.red,6,4)
    }
    m.oval(0,.02,.072,.023,.023,.016,cs.gold,7,4)
  },stock())
  bunch.name='4:03 • Lecture notes in bloom'
  bunch.visible=false
  return bunch
}
export function memento(g){
  const clip=g.hero?.bones?.[pack]
  if(!clip)return null
  const pin=model(clip,m=>{
    m.rod([.131,-.018,.114],[.166,.059,.118],.0035,leaf,5)
    leaves(m,.147,.025,.118,.043,-1)
    m.at(.167,.061,.114,[1.35,.06,-.22],()=>fold(m,0,0,0,.045,violet,lilac,.21))
  },stock())
  pin.name='4:03 • A violet for the bell ringer'
  return pin
}
