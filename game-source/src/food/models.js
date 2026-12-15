// Little objects, viewed from above on the counter, from the backpack
// and finally in the right hand. Sizes here are in metres.
import * as T from '../vendor/three.module.js'
import {Sculpt} from '../actors/sculpt.js'
import {rng} from '../shore.js'
import {frost,sketch} from './shortbread.js'
const {cos,sin,PI,abs,sqrt}=Math,TAU=2*PI
const maple=0xb3511e,crust=0xce7028,bread=0xe3a449,butter=0xffd048,egg=0xfff4d6,milk=0xfff5e1,
 cherry=0xb32e2f,bean=0x502417,lemon=0xffcc33,clay=0xcc5431,mint=0x337e4c,honey=0xff9630,
 sage=0x86a735,spruce=0x104940,blue=0x337594,ink=0x172c38,copper=0xa77843,steel=0xabc1be
const shapes=new Map()
let china,design
function bake(id,motif){
 const a=new Sculpt(),R=rng('kitchen '+id)
 const B=(x,y,z,w,h,d,c)=>a.block(x,y,z,w,h,d,c,.002,8)
 const O=(x,y,z,w,h,d,c,n=9)=>a.oval(x,y,z,w,h,d,c,n,5)
 const S=(x,y,z,r,h,c,n=12,t=r)=>a.section(x,y,z,c,[[0,0],[0,r],[h,t],[h,0]],n)
 const ROD=(p,q,r,c,sides=7)=>a.rod(p,q,r,c,sides,r,true)
 const trail=(pts,r,c,sides=6)=>a.pipe(pts,r,c,sides)
 function handle(x,y,z,r,rod,c){
   const pts=[]
   for(let j=0;j<=9;j++){
     const t=j*TAU/18
     pts.push([x+r*sin(t),y+r*cos(t),z])
   }
   trail(pts,rod,c)
 }
 function cup(c,inside,style=0){
    a.section(0,0,0,c,[[-.095,0],[-.093,.039],[-.083,.047],[.073,.059],[.084,.061],[.089,.058],[.089,.054],[.069,.053]],18)
    S(0,.068,0,.053,.006,inside,19)
    S(0,-.046,0,.053,.077,spruce,16,.058)
    S(0,.022,0,.058,.009,egg,16,.059)
    S(0,-.053,0,.053,.009,egg,16,.054)
    for(const dir of [1,-1]){
      O(0,-.009,dir*.055,.027,.027,.004,lemon,12)
      O(.005,-.009,dir*.059,.019,.008,.003,ink)
      O(-.007,-.003,dir*.06,.008,.009,.004,ink)
      B(-.014,-.002,dir*.063,.015,.003,.005,ink)
    }
    if(style===1){
     for(let j=0;j<5;j++){
      const u=(j-2)*.014
      O(u,.075,0,.005,.003,.029-.004*abs(j-2),milk)
     }
     trail([[-.039,.077,.019],[-.022,.077,.018],[.018,.077,-.006],[.032,.077,-.022]],.0021,milk)
    }else if(style===2){
     handle(.057,0,0,.034,.007,c)
     trail([[-.018,.075,.022],[-.04,.081,.038],[-.047,.089,.039],[-.052,.046,.039]],.0013,egg)
     B(-.053,.041,.04,.019,.027,.005,goldPaper)
     O(.014,.076,-.014,.012,.002,.019,mint)
    }else if(style===3){
     ROD([.014,.048,0],[.052,.164,0],.006,milk)
     for(let i=0;i<5;i++){
       const p=i*.014
       ROD([.023+p*.33,.077+p,0],[.025+p*.33,.084+p,0],.0062,clay)
       O(R()*.047-.023,.076,R()*.046-.023,.008,.004,.008,lemon)
     }
    }
 }
 function plate(){
   a.section(0,-.019,0,egg,[[-.018,0],[-.018,.079],[-.012,.105],[.001,.121],[.007,.117],[.003,.109],[-.009,.086],[-.01,0]],18)
 }
 function pastry(edge,fill,flat=false){
  a.section(0,0,0,edge,[[-.029,0],[-.029,.045],[-.019,.061],[.024,.081],[.028,.08],[.026,.068],[.008,.067]],19)
  S(0,.01,0,.067,.012,fill,18)
  for(let i=0;i<21;i++){
   const t=TAU*i/21
   O(.075*cos(t),.022,.075*sin(t),.012,.01,.012,i%3?edge:crust,6)
  }
  if(flat)return
  for(let j=0;j<12;j++){
   const t=TAU*R(),r=sqrt(R())*.052
   O(cos(t)*r,.022,sin(t)*r,.009,.003,.005,iColour(j),7)
  }
 }
 function iColour(j){return j%4?maple:bread}
 function grain(count,rad,level,col){
   for(let i=0;i<count;i++){
    const t=TAU*R(),r=sqrt(R())*rad
    O(cos(t)*r,level,sin(t)*r,.006,.002,.004,col,6)
   }
 }
 function ruban(pts,r,c){
   for(const j of [-1,1])trail(pts.map(([x,y,z])=>[x*j,y,z]),r,c)
 }
 const goldPaper=0xffdd65
 switch(id){
  case 'coffee':cup(egg,bean);break
  case 'birch':cup(0xe8cba3,0xaf6329,1);break
  case 'tea':cup(spruce,0x7d4f24,2);break
  case 'flatWhite':cup(cherry,0xba803d,1);break
  case 'mapleCoffee':cup(clay,0xc79553,1);break
  case 'honeyTea':cup(0xd9a638,0xb2742e,2);break
  case 'cider':cup(0xe4a03a,0xd89327);break
  case 'fizz':cup(0xc55631,0xe6a738,3);break
  case 'soup':{
    a.section(0,0,0,clay,[[-.074,0],[-.074,.055],[-.063,.067],[.018,.101],[.029,.099],[.026,.091]],19)
    S(0,.019,0,.092,.004,0xe5a945,19)
    S(0,.026,0,.105,.008,egg,19)
    S(0,.032,0,.092,.004,0xd9952d,19)
    for(let j=-1;j<2;j+=2)a.at(0,0,0,[0,j<0?PI:0,0],()=>handle(.095,.001,0,.021,.006,clay))
    for(let i=0;i<9;i++){
      const t=i*TAU/9,r=i%3?.052:.021
      B(r*cos(t),.039,r*sin(t),.014,.008,.018,i%2?bread:sage)
    }
    ROD([-.046,.03,.043],[-.124,.125,.079],.004,steel)
    break
  }
  case 'shortbread':{
    S(0,-.014,0,.082,.028,crust,27,.087)
    S(0,.013,0,.087,.003,bread,27,.082)
    const dots=sketch(motif)
    if(dots){
      for(let j=1;j<dots.length;j++){
        const {x,z,i}=dots[j],lo=dots[j-1]
        const h=.017+.000014*j
        ROD([lo.x*.12,h,lo.z*.12],[x*.12,h,z*.12],.0039,frost[i][1],6)
      }
    }else grain(13,.067,.016,egg)
    break
  }
  case 'cookie':
    S(0,-.017,0,.075,.028,crust,18,.084)
    O(0,.011,0,.08,.009,.08,bread,15);grain(15,.071,.019,bean)
    break
  case 'bagel':case 'sandwich':{
    const filled=id==='sandwich'
    if(filled){
      S(0,-.028,0,.085,.035,egg)
      B(0,.006,0,.154,.009,.153,butter)
      for(let i=0;i<8;i++)O(.078*cos(i*.79),-.024,.08*sin(i*.79),.019,.007,.03,i%2?mint:sage)
    }
    for(let i=0;i<2;i++){
      const y=filled?-.037+i*.067:-.008+.016*i
      a.at(0,y,0,[0,0,PI*.5],()=>a.ring(0,0,0,.052,.032,i?bread:crust,22,10,0,TAU,.72))
    }
    for(let j=0;j<24;j++){
      const t=R()*TAU,r=.04+R()*.029
      O(cos(t)*r,filled?.053:.031,sin(t)*r,.003,.002,.005,milk,5)
    }
    break
  }
  case 'pretzel':{
    ruban([[0,0,.066],[.055,0,.059],[.095,0,.02],[.083,.004,-.034],[.056,.008,-.061],[.028,.011,-.046],[0,.012,-.009],[-.05,.011,.053]],.019,crust)
    for(let j=0;j<9;j++)O(.082*cos(j*.72),.019,.059*sin(j*.72),.003,.002,.004,milk,5)
    break
  }
  case 'pie':
    pastry(bread,0xa73c27,true)
    for(let i=-2;i<=2;i++){
      const x=i*.024,d=sqrt(.067**2-x*x)
      B(x,.025,0,.012,.009,d*2,0xf4b854)
      B(0,.031,x,d*2,.008,.011,bread)
    }
    break
  case 'tart':pastry(bread,0x893618);break
  case 'taffy':
    ROD([0,-.112,0],[0,.101,0],.006,0xe8c698)
    for(let i=0;i<8;i++)O(0,.012*i+.005,0,.024,.011,.026,i%2?0xc76c19:honey)
    break
  case 'apple':
    for(let i=-1;i<=1;i+=2)O(.022*i,0,0,.045,.065,.062,cherry,12)
    O(-.016,.013,.013,.046,.047,.05,0xb8272f)
    ROD([0,.027,0],[.016,.082,.003],.005,bean)
    O(.036,.066,-.002,.034,.005,.017,mint)
    break
  case 'egg':O(0,-.004,0,.046,.063,.045,0xf0bd82,12);break
  case 'honey':case 'sap':{
    const c=id==='sap'?steel:0xe98d20
    a.section(0,0,0,c,[[-.071,0],[-.071,.048],[-.062,.057],[.037,.056],[.051,.043],[.063,.039],[.063,0]],11)
    S(0,.054,0,.048,.025,copper,11)
    S(0,-.044,0,.058,.062,egg,11)
    for(let j of [-1,1])O(0,-.013,j*.057,.033,.022,.004,c,9)
    break
  }
  case 'fish':{
    B(0,-.037,0,.206,.012,.145,0xb3885a)
    for(const i of [-1,1]){
      B(0,-.01,i*.071,.214,.059,.009,egg)
      B(.102*i,-.01,0,.009,.059,.141,egg)
    }
    O(-.02,.008,-.021,.074,.039,.031,0xd9843d)
    for(let j=0;j<4;j++)B(-.066+j*.03,.041,-.018,.006,.005,.049,0x703d27)
    for(let i=0;i<6;i++)B(-.075+i*.019,.015,.033,.012,.053,.018,bread)
    O(.063,.039,.029,.034,.014,.03,lemon);break
  }
  case 'fishToken':
    B(0,0,0,.146,.089,.01,egg)
    B(-.049,0,.006,.019,.087,.007,clay)
    O(.013,0,.009,.036,.018,.004,blue)
    B(.046,0,.01,.015,.03,.004,blue)
    break
  case 'toast':case 'picnic':
    plate()
    B(0,-.009,0,.132,.039,.141,crust)
    B(0,.011,0,.118,.008,.128,bread)
    O(.005,.013,0,.056,.004,.046,maple,11)
    if(id==='toast')B(.006,.024,-.019,.042,.016,.052,butter)
    else for(let j=-1;j<2;j++){
      O(.028*j,.018,.007,.017,.009,.063,cherry)
      O(.028*j,.023,.007,.013,.009,.059,egg)
    }
    break
  default:O(0,0,0,.076,.052,.069,bread)
 }
 const geo=a.finish()
 for(const k of ['skinIndex','skinWeight','uv'])geo.deleteAttribute(k)
 return geo
}
export function dishGeometry(id,motif){
 if(id==='shortbread'&&motif!==design){
   shapes.get(id)?.dispose()
   shapes.delete(id)
   design=motif
 }
 if(!shapes.has(id))shapes.set(id,bake(id,motif))
 return shapes.get(id)
}
export function dish(id,motif){
 if(!china){
   china=new T.MeshLambertMaterial({vertexColors:true})
   china.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
     'outgoingLight+=diffuseColor.rgb*.26;\n#include <opaque_fragment>')
   }
   china.customProgramCacheKey=()=> 'market dish'
 }
 const meal=new T.Mesh(dishGeometry(id,motif),china)
 meal.name='Pantry • '+id
 return meal
}
