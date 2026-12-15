// Finch House, 1900. The two houses across Cedar Lane hang out their
// colours for Reading Week. Enamel birds light both ways back home.
import {FLAT,WOOD,SIGN,SEAM} from './fabric.js'
const {sin,cos,PI,hypot,atan2}=Math
const ink=0x172834,pine=0x194537,jade=0x34736a,verdigris=0x498477,
 gold=0xf5b043,copper=0xae6a3d,walnut=0x68402b,cream=0xffebc6,
 sun=0xffcc31,claret=0x982c30,maple=0xba5234,orange=0xf76731,
 moss=0x626937,olive=0x9e9f43,coal=0x24272d,opal=0xffdfa3
const pair=[-1,1]
function lantern(f,x,y,z,r,tint=opal){
 const stem=r*.47
 f.turn(x,y-r*.41,z,r*.89,r,r*.83,7,tint,FLAT,.37,false,.977)
 f.turn(x,y+r*.42,z,r,stem,r*.53,7,tint,FLAT,.37,true,.944)
 f.turn(x,y-r*.84,z,stem,.89*r,.431*r,7,tint,FLAT,.37,false,.87)
 f.turn(x,y+r*.87,z,.789*r,stem,r*.41,6,copper)
 f.turn(x,y-1.17*r,z,.242*r,.687*r,.356*r,6,copper)
}
function bird(c,f,x,y,z,r){
 // Yellow summer plumage, the white edge of the covert and a winter cap.
 const oval=(u,v,d,t,l,k,g=0)=>f.round(x+u*r,y+v*r,z+d,t*r,0,k,l,FLAT,g)
 const wing=(u,v,U,V,W,Y,d,k,g=.11)=>{
   const a=[x+u*r,y+v*r,z+d],b=[x+U*r,y+V*r,z+d],c=[x+W*r,y+Y*r,z+d]
   if((U-u)*(Y-v)<(V-v)*(W-u))f.q(a,c,b,null,k,FLAT,null,g)
   else f.q(a,b,c,null,k,FLAT,null,g)
 }
 c.round(x,y,z,r,0,copper,21,FLAT,.34)
 c.round(x,y,z+.012,.927*r,0,pine,21,FLAT,.31)
 f.round(x,y,z+.022,.836*r,.803*r,gold,29,FLAT,.796)
 wing(.66,-.293,.239,-.22,.596,-.587,.03,ink)
 f.bar(x-.269*r,y-.464*r,x-.189*r,y-.207*r,z+.044,.047*r,0,gold)
 f.bar(x+.048*r,y-.461*r,x-.006*r,y-.214*r,z+.044,.047*r,0,gold)
 f.bar(x-.579*r,y-.477*r,x+.497*r,y-.477*r,z+.041,.044*r,0,cream)
 oval(-.061,-.033,.055,.379,16,sun,.759)
 oval(-.325,.249,.058,.233,11,sun,.758)
 wing(-.346,.413,-.179,.468,-.492,.529,.065,coal)
 wing(-.532,.268,-.724,.188,-.509,.127,.066,orange)
 oval(-.409,.273,.069,.049,7,ink)
 wing(-.241,.101,.661,-.181,.054,-.28,.079,ink)
 f.bar(x-.021*r,y-.022*r,x+.237*r,y-.132*r,z+.087,.05*r,0,cream)
}
function valance(c,f,back){
 // Bridge across the entrance with a suspended pitched verandah.
 const reach=back?1.16:2.1,w=back?2.52:3.468,H=back?3.751:3.538
 for(let n=0;n<8;n++){
   const a=w*(n/4-1),b=a+w*.25
   c.q([a,H,reach],[b,H,reach],[b,4.438,.178],[a,4.438,.178],n%2?verdigris:jade,SEAM)
   c.q([a,H-.077,reach],[a,4.361,.178],[b,4.361,.178],[b,H-.077,reach],n%2?walnut:pine,WOOD)
   if(n)f.q([a-.031,H+.036,reach],[a+.031,H+.036,reach],[a+.031,4.472,.178],[a-.031,4.472,.178],copper)
   const u=(a+b)*.5
   f.box(u,H-.14,reach-.043,.054,.34,.054,copper)
   lantern(f,u,H-.332,reach-.047,.129,n%2?0xffca66:cream)
 }
 c.box(0,H-.071,reach,2*w+.138,.216,.21,pine)
 f.box(0,H+.036,reach+.016,2*w+.231,.078,.236,copper)
 f.box(0,H-.179,reach+.051,2*w+.167,.053,.147,cream,FLAT,'frltu',.273)
 for(const dir of pair){
   const k=dir*(w-.067)
   c.box(k,H-.033,(.18+reach)*.5,.179,.135,reach-.117,pine)
   c.box(k,H-.123,.294,.241,1.17,.21,pine)
   f.q([k-.067,H+.067,reach],[k+.067,H+.067,reach],[k+.067,4.489,.173],[k-.067,4.489,.173],gold)
   for(const d of pair){
     f.q([k+d*.036,H-.093,reach],[k+d*.036,H-.186,reach],[k+d*.036,H-.741,.235],[k+d*.036,H-.644,.235],copper)
   }
   f.turn(k,H+.061,reach,.116,.044,.362,7,copper)
   lantern(f,k,H+.419,reach,.147)
 }
 // The bird hangs below the lettering, visible in the rain from the lane.
 bird(c,f,0,H-.174,reach+.148,back?.443:.51)
}
function trough(f,x){
 f.box(x,.889,.411,2.059,.267,.317,pine,WOOD,'flrtu')
 for(const k of pair){
   f.box(x,.889+.101*k,.426,2.113,.041,.342,copper)
   f.box(x+k*.754,.887,.589,.066,.27,.077,walnut)
 }
 for(let i=0;i<12;i++){
   const a=sin(i*12.19),u=x-.873+.153*i,y=1.15+.049*a,z=.53+.039*cos(i*5.173)
   f.q([u-.119,y-.133,z],[u+.096,y-.15,z],[u+.041,y+.179,.578],null,i%3?olive:moss)
   f.q([u-.127,1.076,z],[u+.082,1.026,z],[u+a*.138,.979-.224*(.52+.43*a),.659],null,i%2?jade:moss)
   f.bar(u,1.027,u+a*.03,y+.18,.609,.046,0,moss)
   f.round(u+a*.03,y+.16,.639,.117,0,i%3?i%2?maple:gold:claret,6,FLAT,.198)
   f.round(u+a*.03,y+.16,.65,.044,0,opal,5)
 }
}
function street(f,far){
 // Strings span the lane above the pavement. Both ends bolt to brick,
 // leaving sight lines, footways and paths clear from all four sides.
 for(const side of pair){
   const x=side*5.62,L=hypot(16.47,4.03)
   f.face(far?4-x:x,far?26:9,(far?PI:0)-atan2(16.47,4.03))
   const Y=t=>7.285-2.24*t-4.9*t*(1-t)+(far?2.28:0)
   for(let j=far?8:0;j<(far?16:8);j++){
     const t=(j+1)/16,H=Y(t),h=Y(j/16)
     const X=t*L
     f.bar(X-L/16,h,X,H,0,.042,.038,coal)
     if(j<15){
       f.box(X,H-.108,0,.058,.239,.067,copper)
       lantern(f,X,H-.292,0,.139,j%3===0?0xffb95c:opal)
       if(j%2===1){
         const u=X-.465,y=(h+H)*.5
         f.q([u-.202,y-.025,.007],[u+.202,y-.025,.007],[u+.026,y-.57,.069],null,
          j%4===1?claret:pine,FLAT,null,.324)
         f.q([u-.131,y-.193,.038],[u+.131,y-.193,.038],[u+.028,y-.237,.047],null,cream,FLAT,null,.47)
       }
     }
   }
 }
}
export function finch({core:c,fine:f,b}){
 if(b.id==='harvey'){street(f,true);f.face();return}
 for(const dir of pair){
   const back=dir===-1
   c.face(0,dir*9,back?PI:0);f.face(0,dir*9,back?PI:0)
   valance(c,f,back)
   if(back){
     c.box(0,5.018,.346,6.04,.713,.132,copper)
     c.panel(0,5.018,.427,5.86,.569,0xffffff,SIGN,.917,b.letterUV)
     for(const s of pair)c.box(0,5.018+s*.364,.381,6.176,.078,.243,cream)
   }
   for(const s of pair){
      // Keep the window above the bed on the northeast corner open.
      if(!back||s===1)trough(f,s*6.933)
      if(!back)trough(f,s*10.307)
   }
 }
 street(f,false)
 c.face();f.face()
}
