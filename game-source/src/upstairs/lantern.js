import {oak,walnut,ink,port,cream,copper,brass,WOOD,LINEN,FLATINK} from '../rooms/studio.js'
import {drape} from '../rooms/drape.js'
const {cos,sin,PI}=Math
const sides=[-1,1]
const light=0xffda82
function footLights(s){
 for(const i of sides)for(const j of sides){
   const x=i*(.883+.397*j)
   s.box(x,.151,0,.669,.233,.477,walnut,WOOD)
   s.turn(x,.257,0,.144,.14,.198,8,brass)
   s.box(x,.452,0,.486,.428,.369,ink)
   s.round(x,.456,.194,.195,0,copper,15)
   s.round(x,.456,.203,.163,0,light,15,FLATINK,1)
   s.halo(x,.456,.241,.691,.318,.073)
   s.spot(x,.396,.777,1.541,.236,.055,true)
 }
}
function shadowSet(s){
 const g=s.room.plan.g,baseX=s.x,baseZ=s.z,sn=s.s,cs=s.c
 s.spot(0,.21,3.68,1.071,.496)
 s.box(0,.286,0,5.48,.572,1.233,walnut,WOOD)
 s.box(0,.419,.101,5.628,.252,1.306,port,WOOD)
 s.box(0,.544,.053,5.672,.096,1.407,brass)
 s.box(0,.603,.073,5.704,.096,1.492,oak,WOOD)
 s.box(0,1.554,-.306,5.378,2.412,.249,ink)
 s.box(0,1.596,-.119,4.714,1.993,.198,cream,LINEN,'f',.721)
 s.box(0,2.767,-.013,5.512,.169,.784,brass)
 s.box(0,2.719,.144,5.527,.248,.532,port,LINEN)
 for(const k of sides){
   s.box(k*2.416,1.604,.139,.572,2.071,.688,port,LINEN)
   drape(s,k*2.357,.659,.514,.721,1.936,k,port,11)
   s.box(k*2.703,1.688,.351,.143,2.096,.304,brass)
 }
 for(let j=0;j<13;j++){
   const x=(j-6)*.371
   s.round(x,2.712,.424,.068,0,light,8,FLATINK,.971)
   s.round(x,.436,.77,.061,0,light,7,FLATINK,.856)
   if(j%3===0)s.halo(x,2.719,.504,.397,.267,.061)
 }
 for(let j=0;j<3;j++){
   const x=(j-1)*1.1
   s.box(x,.668,.323,.794,.043,.433,ink)
   s.turn(x,.676,.364,.154,.136,.221,8,brass)
   s.turn(x,.893,.364,.174,.169,.04,9,port)
 }
 // A looping school performance behind the screen when the lamp is free.
 // A solved silhouette can rejoin the company on subsequent visits.
 function pose(m,t,chip){
   const cheer=t-(g.rooms?.gallery?.curtain??-33),hop=cheer<3?PI*cheer*7/3:0
   const turn=cos(t*.528)<0?1:-1,roll=.083*sin(t*2.7)+.24*sin(hop*2)
   const u=chip?-.698*turn:0,v=chip?.283:0
   const x=1.169*sin(t*.528)+u*cos(roll)-v*sin(roll),z=chip?.071:.056
   m.position.x=baseX+x*cs+z*sn
   m.position.z=baseZ-x*sn+z*cs
   m.position.y=1.428+.089*sin(t*1.56)+.25*Math.abs(sin(hop))+v*cos(roll)+u*sin(roll)
   m.rotation.z=roll+(chip?.24*turn+.096*sin(t*5.281):0)
   m.scale.x=turn
 }
 s.moving(0,1.552,.056,(m,t)=>{
   if(g.activity?.station?.kind==='shadowPlay'){m.visible=false;return}
   pose(m,t,false)
 },q=>{
   q.round(-.031,-.188,0,.329,0,ink,14)
   q.round(-.341,-.124,0,.217,0,ink,12)
   q.bar(-.357,-.057,-.44,.396,0,.126,.019,ink)
   q.round(-.411,.411,0,.147,0,ink,11)
   q.round(-.457,.446,.019,.026,0,cream,7)
   q.cut([-.476,.342],[-.793,.372],[-.512,.446],null,0,.018,ink)
   q.cut([.039,-.416],[.592,-.129],[.209,-.208],null,.014,.022,ink)
   q.bar(0,-.261,0,-1.037,.014,.033,.01,walnut)
 })
 s.moving(0,1.8,.139,(m,t)=>{
   m.visible=!!g.profile?.notes?.encores&&g.activity?.station?.kind!=='shadowPlay'
   pose(m,t,true)
 },q=>q.box(0,0,0,.068,.319,.024,0xe48819,FLATINK,'fblrtu',.792))
 s.dust(0,1.951,.743,4.912,2.638,1.288,19)
}
export const lanternArt={footLights,shadowSet}
