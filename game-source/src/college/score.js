// Follow a song from the steam workshop to rehearsal, performance and
// finally a late broadcast. Each place keeps an older use in plain view.
import {FLAT,SEAM,WOOD} from './fabric.js'
import {ECHO,REGISTER,NEEDLE,pin,reedX} from './peal.js'
import {numbers} from './paint.js'
const pair=[-1,1],{sin,cos,PI,abs}=Math
const iron=0x22303a,coal=0x172733,spruce=0x145045,patina=0x398882,
  tannin=0x842818,brick=0xa33428,cranberry=0x73232e,copper=0xb66e37,
  amber=0xe69f39,gold=0xffc362,brass=0xab8446,maple=0xea6937,paper=0xffefd1,
  enamel=0xf4e1bf,light=0xffdb83,birch=0xc6a06d,aqua=0x56acaf
function stop(f,x,h,z){
  // Broad stop knobs, pulled out when the corresponding flue speaks.
  f.round(x,h,z,.297,0,iron,14)
  f.round(x,h,z+.018,.244,0,brass,14)
  f.round(x,h,z+.037,.199,0,enamel,14)
  f.round(x,h,z+.053,.146,0,amber,12,REGISTER,.48)
  f.round(x,h,z+.063,.043,0,paper,7,REGISTER,.72)
}
function trumpet(c,f,x,y,r,h,col){
  const z=1.103,T=y+h
  // Two folded lips and the tiny black mouth between them matter much
  // more at bicycle speed than a round cross-section inside the windchest.
  c.turn(x,y,z,.39*r,r,.618,7,col,SEAM,0,false)
  c.turn(x,y+.618,z,r,r,h-.612,7,col,FLAT,0,false)
  c.turn(x,T,z,r,1.48*r,.297,7,brass)
  c.turn(x,T+.281,z,1.54*r,1.54*r,.076,7,gold)
  f.turn(x,T+.354,z,1.231*r,1.22*r,.036,7,coal)
  f.box(x+.043,y+.41+.51*h,z+r,.058,h-.804,.027,light,FLAT,'f')
  f.box(x,y+.736,z+r,1.744*r,.219,.061,iron)
  f.box(x,y+.761,z+r+.037,1.514*r,.171,.044,amber,REGISTER,'frltu',.353)
  f.box(x,y+.651,z+r+.036,1.906*r,.038,.044,enamel)
}
function works(s){
  const {core:c,fine:f}=s
  // Built from the boilers' brass offcuts. The outer pipes stand proud
  // of the old roof. The middle note leaves the 1924 steam sign legible.
  c.box(0,4.593,.84,20.646,.298,1.342,coal,SEAM)
  c.box(0,4.809,.935,20.75,.191,1.384,patina,SEAM)
  f.box(0,4.679,1.551,20.61,.053,.069,birch)
  c.box(0,4.944,1.462,20.511,.109,.411,brass)
  for(let i=0;i<5;i++){
    const x=reedX[i],h=[6.337,3.791,1.533,2.974,5.811][i],side=i<2?-1:1
    const y=i===2?5.507:4.991
    c.box(x,4.517,1.259,1.85,.399,.497,tannin,SEAM)
    for(const j of pair){
      const k=x+.819*j
      c.box(k,4.869,1.13,.171,.831,.797,iron)
      f.round(k,4.567,1.544,.069,0,brass,8)
    }
    c.box(x,4.988,1.148,1.472,.39,.828,i===2?coal:copper)
    for(let j=-1;j<=1;j++){
      const X=x+.442*j*side
      trumpet(c,f,X,y,j?.154:.238,h*(j===0?1:j===1?.868:.751),j?brass:copper)
    }
    if(i!==2){
      c.box(x,5.982,1.128,1.483,.081,.746,iron)
      c.box(x,5.931,1.51,1.662,.104,.117,amber)
      stop(f,x,4.627,1.683)
    }else{
      c.box(x,5.362,1.117,1.581,.409,.817,patina)
      f.box(x,4.442,1.551,.961,.286,.118,iron)
      numbers(f,1924,x,4.442,1.673,.231)
    }
    // Inlaid bell at the foot of each bank. Repeated pitch marks are
    // cast as dots, legible even if the owner has the sound turned off.
    const X=x+(i===2?0:side*1.084),Z=1.563,Y=4.503
    if(i!==2)for(let n=0;n<=i;n++){
      f.round(X+side*.127*n,Y,Z,.049,0,paper,7,REGISTER,.354)
    }
    const q=i===2?0:x+(i<2?-1:1)*.71
    if(i!==2)for(let d=0;d<3;d++){
      const a=q+d*.272*side
      c.turn(a,4.932,.643,.066,.067,h*.513+d*.11,6,iron)
    }
  }
  // The two black lacquer escapements still turn after seventy winters.
  for(let j of pair){
    const x=9.868*j,k=x-.985*j
    f.box(x,4.971,.868,.204,.785,1.153,iron)
    f.box(x,4.3,.832,.216,.318,.812,copper)
    f.bar(x,4.14,k,4.534,1.322,.086,.214,iron)
    f.bar(x,4.927,k,6.039,.743,.104,.183,iron)
    const z=1.781,y=4.919
    f.round(x,y,z,.38,0,coal,16)
    f.round(x,y,z+.016,.313,0,birch,16)
    pin(f,x,y,()=>{
      f.round(x,y,z+.034,.307,.245,tannin,16)
      for(let i=0;i<3;i++){
        const a=i*PI/3,u=.279*cos(a),v=.279*sin(a)
        f.bar(x-u,y-v,x+u,y+v,z+.043,.062,0,tannin)
      }
      f.round(x,y,z+.05,.11,0,amber,9)
    })
  }
}
function wave(c,f,x,y,z,d){
 const w=.255
 for(let i=0;i<11;i++){
   const X=x+d*(i-5)*w,h=.22+.5*sin(i*1.723)**2
   c.box(X,y,z,.137,h,.14,i%3?gold:paper,ECHO,'frlut',.46)
 }
 f.box(x,y-.519,z-.133,3.021,.052,.311,copper)
}
function radio(s){
  const {core:c,fine:f}=s
  // A school-made AM tuner, still cradled by a bent brass handle.
  const x=0,y=5.901,z=.961,W=8.202
  c.box(x,y,z,W,2.581,.698,cranberry,SEAM)
  for(let i of pair){
    c.box(x+i*(W/2+.006),y,z,.284,2.396,.644,brick)
    c.box(x,y+i*1.247,z,W-.256,.206,.921,brick)
    f.box(x,y+i*1.218,z+.467,W-.411,.047,.092,birch)
    c.box(x+i*2.115,7.537,z,.129,.986,.179,iron)
    c.bar(x+i*2.11,8.008,x+i*1.841,8.297,z,.138,.179,iron)
    wave(c,f,i*5.214,3.929,2.157,i)
    f.box(i*5.214,3.923,2.06,2.951,.823,.119,coal)
  }
  c.box(x,8.309,z,3.777,.14,.183,iron)
  f.box(x,8.31,z,2.039,.205,.226,brass)
  const L=x-2.438,R=x+1.027
  c.box(R,y+.113,z+.384,5.273,1.956,.141,coal)
  f.box(R,y+.113,z+.428,5.083,1.828,.141,spruce)
  // A live station scan. The little needle hunts for a second on a chime.
  for(let i=0;i<23;i++){
    const q=R+.207*(i-11)
    f.box(q,y+.547,z+.526,.043,i%3?.267:.55,.043,i%3?gold:enamel,FLAT,'ft',.283)
    if(i%3===1)f.round(q,y-.263,z+.526,.084,0,amber,8,ECHO,.5)
  }
  f.box(R,y+.061,z+.538,4.716,.033,.058,gold)
  pin(f,R-.269,y-.62,()=>{
    f.bar(R-.269,y-.62,R-.183,y+.873,z+.598,.077,.067,maple)
    f.round(R-.269,y-.62,z+.65,.143,0,brick,9)
  },NEEDLE)
  c.round(L-.227,y,1.366,.967,0,iron,23)
  c.round(L-.227,y,1.383,.83,.584,copper,23)
  for(let j=-4;j<=4;j++){
    const w=1.48*Math.sqrt(1-j*j/21)
    f.box(L-.227,y+j*.164,1.462,w,.066,.094,enamel)
  }
  f.round(L-.227,y,1.544,.249,0,gold,13,ECHO,.582)
  f.round(L-.227,y,1.569,.133,0,brick,9)
}
function rehearsal(s){
  const {core:c,fine:f}=s
  // The eave is a keyboard cantilevered over the rehearsal hall.
  for(let i=-10;i<=10;i++){
    const x=i*.531,key=(i+12)%7
    const l=2.79+.193*cos(i*.487)
    c.box(x,3.567,1.647,.512,.252,l-.407,enamel,FLAT,'ufrlt')
    f.box(x,3.603,1.681+(l-.407)*.5,.422,.082,.049,paper,ECHO,'flr',.32)
    if(key===2||key===6||i===10)continue
    c.box(x+.266,3.451,1.155,.318,.242,1.748,coal)
    f.box(x+.266,3.351,1.292,.25,.123,1.476,iron)
  }
  for(let d of pair){
    const x=d*5.693
    c.box(x,3.571,1.495,.237,.486,2.773,cranberry,SEAM)
    c.box(x,3.423,2.746,.251,.057,.313,copper)
    c.bar(x,3.518,x+.826*d,4.585,.691,.128,.713,cranberry)
  }
}
function encore(s){
  const {core:c,fine:f}=s
  // Eight little brass footlights cast for seven encores. One remains
  // empty while its owner flies off with the last chip.
  for(let i of pair){
    for(let n=0;n<4;n++){
      const x=i*(3.912+.91*n)
      f.box(x,5.037,2.914,.624,.131,.633,copper)
      if(i===1&&n===3)continue
      c.turn(x,5.072,2.9,.129,.106,.313,7,coal)
      f.turn(x,5.321,2.892,.224,.169,.193,7,brass)
      f.round(x,5.372,3.112,.182,0,paper,11,ECHO,.68)
    }
  }
  const x=6.674,y=5.795,z=2.944
  f.box(x,y-.352,z,.058,.812,.083,iron)
  pin(f,x,y-.431,()=>{
    f.bar(x-.36,y-.025,x+.173,y+.046,z+.078,.208,.139,enamel)
    f.round(x+.206,y+.134,z+.168,.136,0,paper,9)
    f.round(x+.244,y+.169,z+.183,.032,0,coal,6)
    f.bar(x+.281,y+.12,x+.416,y+.106,z+.164,.052,.064,copper)
    f.bar(x+.385,y+.168,x+.462,y-.151,z+.183,.063,.039,gold)
    for(let i of pair){
      f.bar(x-.098,y+.051,x-.069+i*.397,y+.459,z+.101,.143,.091,enamel)
      f.bar(x-.069+i*.365,y+.433,x-.161+i*.686,y+.657,z+.123,.099,.071,coal)
    }
  },NEEDLE)
}
const scores={works,fm:radio,lark:rehearsal,stage:encore}
export function music(s){
 const build=scores[s.b.id]
 if(!build)return
 const {b,core:c,fine:f}=s
 c.face(0,b.d/2);f.face(0,b.d/2)
 build(s)
 c.face();f.face()
}
