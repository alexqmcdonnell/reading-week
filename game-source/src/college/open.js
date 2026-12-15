import {finch} from './finch.js'
import {print,numbers,plaque} from './paint.js'
// The leaves have been latched open. A frame sits on actual hinges at
// the edge of the through-opening. The threshold, both hinge lines and
// every panel stay outside the clear path in the collision survey.
import {WOOD,FLAT,BOARD,STONE} from './fabric.js'
const {PI,cos,sin,min,max}=Math
const warm=0xdd9b40,oak=0x744028,maple=0x9d6239,brass=0xc89647,black=0x1e272a,green=0x1c453a,
 ivory=0xefe5ce,cream=0xffdf9e,bronze=0x9d6534,ash=0xbe8350,glass=0xcee1e4,chrome=0xbebcb8,
 steel=0x46515a,iron=0x51453a,blood=0x922727,claret=0x7f242a
function fold(s,a,sign,angle,colour){
 const {core:c,fine:f,b,glass:g}=s
 const h=a.h-.066,r=a.w*.5
 const modern=s.ribbon||s.form==='glass',institution=s.big&&!modern,
  cinema=b.id==='stage',shop=s.trade&&a.side==='front'&&!modern
 const hinge=s.b.id==='bell'?.461:cinema?.478:.359
 const reach=r-.022,m=sign*reach*.5,handle=sign*(reach-.122)
 const C=cos(a.a),S=sin(a.a),x=sign*(r+.031)
 const bar=modern?chrome:brass
 const y0=modern?.33:institution?.89:s.harbour?.954:.74
 const style=modern?FLAT:WOOD
 const edge=modern?.069:institution?.141:.117
 const kick=modern?steel:cinema?warm:institution?bronze:shop?brass:iron
 for(const part of [c,f,g])part.face(a.U+x*C+hinge*S,a.V-x*S+hinge*C,a.a-sign*angle)
 // Full structural frame and slightly frosted lites over timber kickboards.
 for(const side of [-1,1]){
  const X=m+side*(reach-edge)*.5
  c.box(X,h*.5+.052,0,edge,h-.016,.099,colour,style,'frblt',.04)
 }
 const W=reach-edge*2
 c.box(m,h-.053,0,W,.204,.083,colour,style,'fbut',.04)
 c.box(m,(y0+.066)*.5,0,W,y0-.066,.076,colour,style,'fbut',.03)
 c.box(m,.127,.048,reach-.081,.116,.031,kick,FLAT,'ftb')
 g.panel(m,(y0+h-.15)*.5,0,W,h-y0-.15,glass)
 const L=h-y0-.15
 // Each of the old double doors has a framed lower panel. The new metal
 // leaves have a high-contrast safety line in place of the woodwork.
 if(modern){
  f.box(m,1.243,.046,W,.077,.053,chrome,FLAT,'fbtu',.16)
  c.box(m,1.134,-.069,W+.093,.083,.064,black,FLAT,'fbtu')
  f.box(m,h-.423,0,W,.091,.085,steel,FLAT,'fbtu')
 }else{
  const raised=cinema?claret:shop?colour:institution?maple:oak
  f.box(m,y0-.063,.044,W,.146,.039,raised,style,'fbt')
  f.box(m,y0-.113,.076,W,.043,.033,bar,FLAT,'ftu')
  f.box(m,y0*.5+.018,.053,W-.092,y0-.405,.054,raised,style,'frltu')
  if(institution||s.harbour){
   for(const X of [-.168,.168]){
    f.box(m+X,y0+.5*L,.021,.051,L,.048,colour,style,'frbl')
   }
  }
  const N=shop?1:2
  for(let j=1;j<=N;j++){
   const y=shop?h-.613:y0+j*L/(N+1)
   f.box(m,y,.039,W,.062,.051,colour,style,'fbtu')
   if(cinema||institution)f.box(m,y+.027,.067,W,.017,.022,warm,FLAT,'f')
  }
  if(institution&&!cinema){
   const y=h-.481
   for(const d of [-1,1])f.bar(m,d*.189+y,m+d*.187,y,.072,.033,0,brass)
   f.round(m,y,.081,.074,0,brass,8,FLAT,.127)
  }
 }
 const p=shop||modern?1.076:1.133
 // Brass pulls, escutcheon, barrel hinge and the little stop at the jamb.
 f.box(handle,p,.079,.136,.529,.034,modern?steel:black,FLAT,'frl')
 f.box(handle,p,.157,.056,.443,.054,bar,FLAT,'frltu',.193)
 for(const y of [p-.174,p+.174])f.box(handle,y,.117,.069,.071,.092,bar,FLAT,'frltu')
 if(a.side==='front'&&!modern){
  f.round(handle,p-.126,.105,.017,0,black,7)
  f.box(handle,p,-.113,.076,.366,.039,bar,FLAT,'brl')
  const heritage=b.id==='bell'?(sign>0?'clock':'estate'):b.id==='stage'&&sign<0?'pearl':b.id==='archives'&&sign>0?'loan':''
  const year=b.id==='archives'&&sign<0||b.id==='stage'&&sign>0
  if(heritage||year){
   const y=1.659,w=.676
   for(const u of [-1,1])f.bar(m+u*.291,y+.157,m,2.262,.128,.018,0,brass)
   if(heritage)plaque(f,heritage,m,y,.129,w,.366)
   else numbers(f,s.year,m,y,.144,.211)
  }else if(shop&&sign<0){
   const y=1.657
   for(const u of [-1,1])f.bar(m+u*.218,y+.109,m,h-.559,.091,.012,0,brass)
   f.box(m,y,.096,.579,.252,.062,cream,FLAT,'frbltu')
   f.panel(m,y,.132,.541,.217,green,FLAT,.273)
   const mark=(x,h,X,H)=>f.bar(m+x,y+h,m+X,y+H,.139,.019,0,ivory)
   f.round(m-.173,y,.141,.057,.038,ivory,10,FLAT,.286)
   mark(-.093,-.057,-.093,.057);mark(-.092,.052,-.031,.052)
   mark(-.033,.055,-.033,.001);mark(-.032,.004,-.089,.004)
   mark(.011,-.059,.011,.059)
   for(const h of [-.051,0,.051])mark(.012,h,.078,h)
   mark(.129,-.057,.129,.059);mark(.129,.048,.199,-.049);mark(.199,-.058,.199,.059)
  }

 }
 for(const y of [.418,h-.231])f.box(sign*.012,y,.049,.082,.182,.086,bar,FLAT,'frl')
 f.box(handle,.089,-.079,.089,.118,.168,black,FLAT,'brl')
 for(const part of [c,f,g])part.face(a.U,a.V,a.a)
}
export function welcome(s){
 if(s.b.id==='finch'||s.b.id==='harvey')finch(s)
 const {b,core:c,fine:f,glass:g}=s
 for(const a of s.sides){
  if(!a.hasDoor)continue
  const main=a.side==='front',modern=s.ribbon||s.form==='glass'
  const colour=b.id==='stage'?blood:modern?s.era===4?oak:steel:s.big?oak:s.trade&&main?b.colour:s.harbour?green:
    s.style===1?oak:s.style===2?maple:green
  const angle=s.big?.747:s.trade?.661:modern?.621:.929
  fold(s,a,-1,angle-.034*(s.style-1.5),colour)
  fold(s,a,1,angle+.036*(s.style-1.5),colour)
  const H=a.h
  if(s.big&&!modern&&b.id!=='stage'){
   // Crest light in the small fan over an old oak door.
   const r=a.w*.5
   f.box(0,H+.043,.131,a.w+.075,.099,.146,oak)
   for(let j=1;j<=6;j++){
    const t=PI*j/7
    f.bar(0,H+.056,cos(t)*r,H+sin(t)*r,.128,.042,0,oak)
   }
   f.round(0,H+.087,.147,.168,0,brass,11,FLAT,.161,0,PI)
  }
  // A narrow mat, tucked just inside, makes the open threshold readable
  // from eye height without raising the floor or catching bike wheels.
  const cover=s.trade||modern?black:b.id==='stage'||s.big?claret:s.harbour?0x425662:0x755037
  f.box(0,.031,-.751,a.w-.055,.016,.917,cover,BOARD,'t')
  for(const k of [-1,1]){
   f.box(0,.042,-.751+k*.373,a.w-.195,.009,.029,brass,FLAT,'t')
   f.box(k*(a.w*.5-.111),.041,-.751,.031,.009,.744,brass,FLAT,'t')
  }
  for(const part of [c,f,g])part.face()
 }
}
