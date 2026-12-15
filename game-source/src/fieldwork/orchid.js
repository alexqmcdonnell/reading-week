// The greenhouse club makes cloth corsages. Studio and shoulder versions
// share a petal pattern, a thread choice and the same permanent dye recipe.
import * as T from '../vendor/three.module.js'
import {cs as C,group,put,model,drop,paper,plastic,clip,mix,PI,tau,sin,cos,abs,min,max} from './art.js'
import {study,paint,circle,script} from './case.js'
import {nursery} from './perch.js'
const shades=[
 ['Blue hour',0x69a2e4,0x4c297d,0xffee9b],['Wool',0xfff7d4,0xf1976a,0xae1937],
 ['Autumn',0xf13f20,0x851533,0xffcf56],['Raspberry',0xd03167,0x64113f,0xfce7c6],
 ['Wild mint',0x96d68f,0x196f76,0xfcee8e],['Birch',0xffc543,0xd34520,0x6b2938]]
const shapes=['Moth','Star','Ruffle','Slipper']
function petal(m,r,w,z,tone,inner,flute,detail,lean=0){
  const rows=detail?12:6,cols=detail?10:5
  const pink=new T.Color(tone),gold=new T.Color(inner)
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
    const t=i/rows,u=2*j/cols-1
    const a=w*u*(sin(PI*t)**.69)*(.65+t*.631)
    const b=r*t+.16*w*cos(t*6.38)
    const f=flute*sin(t*17+abs(u)*1.41)*u*u
    const x=a*(1+.11*f)
    const h=.13*t+.16*u*u*t+f*.127+.062*sin(PI*t)
    const color=pink.clone().lerp(gold,(1-t)**2*.93+(j%2&&detail?.102:0))
    color.multiplyScalar(.851+t*.27+.083*cos(u*19))
    const k=m.v.length/3
    m.pt(x,b+lean*u*t,z+h,-u*.36,-.23*t,1,color)
    if(j&&i)m.index.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1)
  }
}
function orchid(parent,swatch,shape,small=false){
  const [,base,secondary,middle]=shades[swatch]
  const fibre=small?plastic(0xffffff,{vertexColors:true,side:T.DoubleSide,emissive:new T.Color(base).multiplyScalar(.21)}):
    paper(0xffffff,{vertexColors:true})
  return model(parent,m=>{
    const width=[.65,.452,.679,.776][shape],flute=[.38,.11,1.18,.46][shape]
    for(const a of [0,2.277,-2.277])m.at(0,0,0,[0,0,a],()=>{
      petal(m,2.051,width,.044,base,secondary,flute,!small)
    })
    for(const direction of [-1,1]){
      m.at(0,0,.198,[0,0,direction*(shape===1?1.084:1.296)],()=>{
        petal(m,2.177,width*1.367,.09,base,secondary,flute,!small,.049)
      })
      m.at(0,0,.446,[0,0,direction*2.412],()=>{
        petal(m,.986,width*.657,.036,secondary,middle,flute,!small)
      })
    }
    m.oval(0,.038,.615,.324,.415,.233,secondary,small?6:12)
    m.oval(0,-.328,.636,shape===3?.614:.392,.418,.178,middle,small?7:12)
    m.oval(0,.121,.763,.164,.213,.097,C.paper,8)
    if(!small)for(let i=0;i<13;i++){
      const a=i*2.4,d=.087+.021*i
      m.oval(cos(a)*d,-.304+sin(a)*d,.829,.035,.031,.013,secondary,6)
    }
  },fibre)
}
export function glass(ctx){
  const {p,g,book,offerAt,act,collect}=ctx
  ctx.page('orchid-flower','Orchid Room','Stitched a cloth orchid to my backpack.','leaf')
  ctx.page('aquatic-tank','Yellow perch','Guided young perch into the reeds.','fish')
  let pin=null,hero=null
  function wear(){
    drop(pin);pin=null
    const core=g.hero?.bones?.[0]
    hero=g.hero
    if(!core||!book.orchid)return
    const {colour,shape}=book.orchid
    if(!shades[colour]||!shapes[shape])return
    pin=orchid(core,colour,shape,true)
    pin.name='Moth orchid • '+shades[colour][0]
    pin.position.set(-.157*(g.hero.appearance?.width||1),.516,.045)
    pin.rotation.set(-.55,-.53,-.36,'YXZ')
    pin.scale.setScalar(.0215)
  }
  function sew(s){
    return study(ctx,s,{title:'The Orchid Room',base:0xfaf0d2,tone:C.plum,ink:C.green,no:'2026',
      hint:'Choose the dyes and petals',verb:'Wear flower',icon:'leaf'},({root,win,sound,brief})=>{
      let colour=book.orchid?.colour??3,shape=book.orchid?.shape??0,current
      paint(root,0,-.34,9.644,5.862,c=>{
        c.translate(0,.34)
        script(c,'←   Dye   →',0,-2.971,.272,C.green,'italic 900')
        script(c,'↑',3.574,1.842,.523,C.plum,'bold','sans-serif')
        script(c,'↓',3.574,-2.291,.523,C.plum,'bold','sans-serif')
        shapes.forEach((word,i)=>script(c,word,3.574,.964-.75*i,.326,C.plum,'italic bold'))
        c.strokeStyle='#b9a676';c.lineWidth=.021
        for(let i=0;i<7;i++){
          c.beginPath();c.arc(-.164,-.264,.397+.265*i,0,tau);c.stroke()
        }
      },.081)
      for(const [i,[,base]] of shades.entries()){
        circle(root,-3.83,1.71-i*.791,.126,.306,base)
        circle(root,-3.83,1.71-i*.791,.14,.094,C.paper)
      }
      const dye=circle(root,-3.83,0,.163,.397,C.green,.337)
      const marker=put(root,new T.CircleGeometry(.164,3),paper(C.red),2.648,0,.155)
      function show(){
        drop(current)
        current=orchid(root,colour,shape)
        current.position.set(-.292,-.272,.189)
        dye.position.y=1.71-colour*.791
        marker.position.y=.964-shape*.75
        brief.stat=shades[colour][0]
      }
      show()
      return {
        select(u,v){
          colour=(colour+u+shades.length)%shades.length
          shape=(shape-v+shapes.length)%shapes.length
          show();sound('page',.475)
        },
        animate(dt,t){
          current.rotation.set(-.154+.061*sin(2*t),.278*sin(t*1.626),-.011*cos(t))
        },
        use(){
          book.orchid={colour,shape}
          wear()
          if(ctx.entries[s.id]){g.sound('book');ctx.done()}
          else win(shades[colour][0]+' corsage',s.id,'art',44,0)
        }
      }
    })
  }
  function unpin(){
    delete book.orchid
    wear();g.sound('chink');g.save()
  }
  wear()
  return {
    inside(s){
      if(s.kind==='flower')offerAt(s,act('Make a corsage','leaf',()=>sew(s)),book.orchid?act('Unpin flower','drop',unpin):null)
      if(s.kind==='tank')offerAt(s,act('Guide the perch','fish',()=>nursery(ctx,s)))
    },
    update(){if(g.hero!==hero)wear()}
  }
}
