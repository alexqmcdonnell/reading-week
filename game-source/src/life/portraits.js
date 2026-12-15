// Four-colour campus print, posed from the same casting sheet as the rig.
// The tint on the paper and a small tilt are the sitter's, even for two
// students who happen to share the same toque and character mesh.
import {cast} from '../actors/outfits.js'

const ink='#242133',paper='#fff5dc'
const hex=x=>'#'+x.toString(16).padStart(6,'0')
const path=(d,f,other='')=>'<path fill="'+f+'" d="'+d+'" '+other+'/>'
const line=(d,f,w=2)=>path(d,'none','stroke="'+f+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"')
const oval=(x,y,w,h,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'"/>'
const circle=(x,y,r,c)=>oval(x,y,r,r,c)
const pair=fn=>fn(-1)+fn(1)
const inks=[
 ['#e1a64b','#bc6039','#943d38','#693341'],
 ['#84bfc0','#45858a','#226061','#103e47'],
 ['#c1d5a8','#7ca171','#497a63','#214c49'],
 ['#edaf94','#bc7060','#814655','#492d45'],
 ['#aab9d3','#7b8faa','#55638c','#293e5f']
]
function background(i,print){
  const edition=(print|0)-1,season=edition&3,light=(edition>>2)&3
  const setting=(edition>>5)&3,rain=edition>=0&&!!(edition&16),night=edition>=0&&light===3
  const dyes=edition<0?inks[i%inks.length]:[inks[0],inks[4],inks[2],inks[1]][season]
  const [sky,far,near,dark]=night?['#263a68','#465887','#343958','#142b3e']:
    light===2?inks[3]:light===1?['#ffd5a1','#d78b71','#915c62','#563957']:dyes
  const x=i%2?104:22
  let s=path('M0 0H128V128H0Z',sky)
  if(edition>=0&&!setting){
    // A reading-room window. Daylight outside the pane, warm light in.
    s+=path('M0 0H128V128H0ZM5 6V64H27V6ZM101 6V64H123V6Z',dark,'fill-rule="evenodd"')
    s+=line('M16 6v58M112 6v58M5 39h22m74 0h22',near,2.2)
    s+=path('M0 71H128V93H0Z',near)
    s+=line('M5 78v11m6-14v14m8-11v11m4-13 4 12m78-11v12m6-16v16m6-15 3 15','#f4bc67',2.8)
    return s
  }
  if(!rain){
    s+=circle(x,28,13,'#fff1bc')
    if(night){
      s+=circle(x+5,24,12,sky)
      for(const [x,y] of [[7,11],[13,51],[34,8],[90,14],[114,42],[121,5]])s+=line('M'+x+' '+y+'v4m-2-2h4',paper,1.36)
      if(edition&128)s+=path('M0 29L14 11L27 31L63 12L91 37L106 13L128 25V41L114 31L91 54L60 30L22 44L8 31L0 43Z','#7ed4a2','opacity=".65"')
    }else s+=line('M7 15h14m3 0h7M15 12h11m67 33h12m4 0h13M98 42h9','#fff1bc',1.5)
  }
  s+=path('M0 62Q18 47 32 57T64 56Q87 42 102 52L128 38V128H0Z',far)
  if(rain){
    for(let j=0;j<17;j++){
      const u=(j*17+5)%128,v=(j*31+4)%58
      s+=season===1?circle(u,v,1.7,paper):line('M'+u+' '+v+'l-2 6','#e4e9e4',1.37)
    }
  }
  if(edition>=0&&setting===2){
    s+=path('M0 69H128V128H0Z',near)
    s+=path('M94 69H123L117 76H98Z',dark)+path('M107 66V43L96 66ZM110 66V51L120 66Z',paper)
    s+=line('M8 73h23M1 81h12m11 0h17m57 0h25M5 91h27m68 0h20',sky,2)
    return s
  }
  // One of the island's silhouettes appears over each shoulder.
  if(edition>=0?setting===1:(i>>3)&1){
    s+=path('M0 59L10 51L18 58V40L25 27L32 40V56L44 53V89H0ZM89 67L128 49V89H89Z',near)
    s+=circle(25,45,4,sky)+line('M25 43v2l2 1',dark,1)
    s+=path('M0 84H128V128H0Z',dark)+line('M2 89h26m83 6h13M5 99h9m82-10h19',far,2)
  }else{
    s+=path('M0 77L65 74L128 62V128H0Z',near)
    s+=line('M7 84h15m74 6h26M13 95h19m70-14h10',sky,1.5)
  }
  for(const [x,y,h] of [[3,92,37],[17,102,31],[125,89,30],[114,91,44]]){
    s+=path('M'+x+' '+(y-h)+'l-6 15h3l-6 12h4l-6 11h22l-6-11h4l-6-12h3Z',dark)
  }
  if(edition>=0&&season===2){
    s+=path('M0 92Q5 75 20 65L0 77ZM128 58L106 48L128 66Z',dark)
    for(const [x,y] of [[1,73],[8,69],[17,64],[108,47],[120,51],[128,56]])s+=circle(x,y,5,'#ffb7ab')+circle(x-2,y-3,3,'#fff0dc')
  }
  if(edition>=0&&season===1)s+=path('M0 92Q20 88 47 97T128 87V128H0Z',night?near:'#eef6fd')
  return s
}
function locks(v,h){
  switch(v.cut){
    case 'buzz':return path('M30 53Q32 24 65 24Q95 24 97 55Q87 43 63 44Q42 43 30 53Z',h)
    case 'bangs':return path('M29 57Q28 20 63 21Q97 20 98 54L80 52L77 46L75 53L54 51L52 42L48 52Z',h)
    case 'curls':{
      let p=''
      for(const [x,y,r] of [[34,48,10],[40,36,13],[52,33,14],[65,34,15],[80,37,14],[92,41,11],[95,53,8],[54,45,8],[75,45,10]]){
        p+=circle(x,y,r,h)
        p+=path('M'+(x-5)+' '+y+'q1-8 9-6q-6-5-10 0Z',paper,'opacity=".17"')
      }
      return p
    }
    case 'part':return path('M30 59Q21 22 64 24Q102 18 97 57Q83 58 62 39Q56 51 30 59Z',h)
    case 'swoop':return path('M27 46Q2 37 41 20Q70 8 92 27L98 54Q88 51 78 38Q57 63 37 50L46 44Z',h)
    default:return path('M29 60Q16 29 51 23Q92 9 101 45L97 59L90 45L86 50L77 37Q67 49 46 53L50 47Q37 57 29 60Z',h)
  }
}
export function portrait(seed,index=seed,print=0){
  const v=cast(Math.abs(Number(seed)|0)%48,false)
  const [hair,skin,coat,sleeve,hat,wool,strap,trim]=[v.hair,v.skin,v.coat,v.sleeve,v.hat,v.wool,v.bag,v.trim].map(hex)
  // The low bits of the casting key already pick one of 48 outfits. Mix
  // them before choosing a pose so classmates in the same kit can smile,
  // glance and sit for the photographer in their own ways.
  const k=Math.imul(index^(index>>>16),0x7feb352d)>>>0
  let a='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" aria-hidden="true" focusable="false">'+background(k,print)
  // Jacket and backpack.
  a+=path('M4 134Q6 109 31 103L53 98H76L100 104Q122 111 124 134Z',sleeve)
  a+=path('M24 134L34 102L64 97L94 102L105 134Z',coat)
  if(v.uniform)a+=path('M39 102L64 130L89 102L87 99H41Z',trim)+path('M46 101L64 122L82 101Z',paper)
  if(v.pack)a+=path('M34 102L42 99L38 128H26ZM86 100L94 102L102 128H90Z',strap)
  if(v.striped)a+=path('M17 111L31 121L27 126L12 116ZM111 111L97 121L101 126L116 116Z',paper)
  a+=path('M51 80H76L77 102L63 111L50 104Z',skin)
  let s=''
  if(v.cut==='bun')s+=circle(62,20,17,hair)+line('M48 28Q63 26 77 29',wool,5)
  if(v.cut==='pony')s+=path('M86 29Q113 16 111 54Q110 87 120 88Q91 97 91 64Z',hair)
  if(['bangs','wave','bob'].includes(v.cut)){
    const bottom=v.cut==='wave'?86:v.cut==='bob'?99:107
    s+=path('M28 49Q22 82 19 '+bottom+'Q64 '+(bottom+11)+' 108 '+(bottom-2)+'L98 45Z',hair)
  }
  s+=oval(64,58,37,36,hair)
  s+=pair(sign=>circle(64+33*sign,70,8,skin)+circle(64+33*sign,71,3,'#b66745'))
  s+=path('M31 55Q34 30 64 30Q94 32 97 55L94 78Q90 99 65 99Q40 98 34 79Z',skin)
  s+=path('M32 58Q31 97 64 99Q84 100 92 82Q78 96 57 90Q42 87 32 58Z','#79353e','opacity=".18"')
  s+='<g opacity=".31">'+pair(sign=>oval(64+21*sign,76,8,4,'#ce5040'))+'</g>'
  if(v.freckles)s+=pair(sign=>circle(64+16*sign,74,1.3,'#914d38')+circle(64+24*sign,77,1.2,'#914d38')+circle(64+20*sign,78,1,'#914d38'))
  const glance=((k>>>6)%3)-1
  const spacing=14+((k>>>12)%5)*.5
  s+=pair(sign=>{
    const x=64+sign*spacing
    const look=x+glance
    let f=oval(x,65,6.6,7,paper)+oval(look,65,4.7,6,ink)+circle(look-1.4,62,1.48,paper)
    const lift=54+((k>>>(sign<0?10:18))%3)
    f+=line('M'+(x-6)+' '+lift+'q6-'+(4+sign*glance)+' 12 0',hex(v.brow.getHex()),3.2)
    return f
  })
  s+=line('M63 72l-2 4h4','#733837',1.9)
  if(v.beard){
    s+=path('M32 67Q37 88 61 90Q88 89 95 67Q96 103 64 103Q31 102 32 67Z',hair)
    s+=path('M51 84Q57 78 64 79Q75 79 77 84L64 82Z',hair)
  }
  if((k>>>2)%4===2)s+=path('M54 83Q63 85 74 82Q66 98 54 83Z','#57202a')+line('M58 85h11',paper,2.2)
  else s+=line('M55 84Q64 '+(89+(k>>>22)%5)+' 74 83','#562329',2.5)
  if(v.specs)s+=line('M29 63L37 64M59 65Q64 61 69 65M91 64L99 63',ink,2.5)+pair(sign=>'<circle cx="'+(64+15*sign)+'" cy="65" r="10.7" fill="none" stroke="'+ink+'" stroke-width="2.7"/>')
  s+=locks(v,hair)
  if(v.cut==='braid')s+=pair(sign=>{
    let t=''
    for(let i=0;i<5;i++)t+=oval(64+(29+i)*sign,79+i*7,7,6,hair)
    return t+circle(64+34*sign,112,5,wool)
  })
  if(v.knit){
    s+=path('M23 43Q19 12 58 9Q102 8 105 42Z',hat)
    s+=path('M22 37Q61 23 105 34L105 48Q63 39 23 52Z',hat)
    s+=path('M22 37Q61 23 105 34L105 48Q63 39 23 52Z',ink,'opacity=".19"')
    let stitches=''
    for(let i=29;i<100;i+=6)stitches+='M'+i+' '+(34+Math.round(((71-i)/17)**2))+'l1 6'
    s+='<g opacity=".45">'+line(stitches,paper,1.7)+'</g>'
    s+=path('M78 29L87 30L86 42L77 41Z',paper)
  }
  const tilt=((k>>>9)%21-10)/2,width=(96+(k>>>16)%9)/100
  a+='<g transform="rotate('+tilt+' 64 78) translate(64 0) scale('+width+' 1) translate(-64 0)">'+s+'</g>'
  if(v.neckwear)a+=path('M36 94Q56 105 90 96L94 108Q71 122 36 110ZM41 106L58 109L51 134H32Z',wool)+line('M41 104Q63 114 88 105M40 118L53 121M38 123L50 126',paper,1.65)
  return a+'</svg>'
}
