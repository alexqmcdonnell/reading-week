// Inset into the 1902 casting. A pair of loons share a mould, one
// looking out over the quad, the other watching the timekeepers.
const {PI,sin,cos}=Math
const back=0x623e28,face=0x103e37,edge=0x91612b,gilt=0xffde8a
const dies=[
 // bill and throat
 [[-43,-12,-11.5],[-38,-13.7,-11],[-33,-15.4,-10.4]],
 // head, shoulders, breast and tail
 [[-33,-15.4,-10.4],[-31,-19,-10.2],[-29,-21,-9.9],[-27,-22.4,-8.2],
  [-24,-23.2,8],[-21,-23.8,11],[-17,-23.3,12.9],[-14,-22,14],[-12,-20,14.5],
  [-10,-16,14.9],[-8,-9.8,15],[-6,-6.1,15.3],[-3,-5.1,15.4],
  [2,-5.7,15.5],[7,-5.7,15.5],[12,-4.8,15],[17,-3.1,14.5],[22,-.9,13.75],
  [27,1.1,12.6],[32,2.9,11.3],[37,4.2,9.6],[43,4.9,5.3]],
 [[-27,-8.2,-8],[-26,-2.8,4],[-24,8,8.02]]
]
export function casting(f){
 function pos(x,t,h){
   const y=-.895-t*.00753
   const r=(y>=-.881?.464-(y+.881)*(.055/.241):.572-(y+1.116)*(.121/.243))+h
   const a=x*.0169
   return [sin(a)*r,y,cos(a)*r]
 }
 function ribbon(pts,ink,offset=.013,bevel=false){
   for(let i=1;i<pts.length;i++){
     const [x,t,b]=pts[i-1],[u,v,w]=pts[i]
     const p=pos(x,b,offset),q=pos(u,w,offset),r=pos(u,v,offset),s=pos(x,t,offset)
     f.q(p,q,r,s,ink)
     if(bevel){
       f.q(s,r,pos(u,v,0),pos(x,t,0),edge)
       f.q(q,p,pos(x,b,0),pos(u,w,0),back)
     }
   }
 }
 function spot(x,y,r){
   const shape=[]
   for(let i=0;i<=7;i++){
     const a=PI*i/7
     shape.push([x-r*cos(a),y-r*sin(a),y+r*sin(a)+.01])
   }
   ribbon(shape,gilt,.026)
 }
 for(const angle of [0,PI]){
   f.face(0,0,angle)
   for(const die of dies)ribbon(die,face,.016,true)
   spot(-26.5,-16,2.25)
   for(let i=0;i<4;i++)spot(-10+7*i,3,1.82)
   for(let i=0;i<3;i++)spot(-5+7*i,8,1.51)
   ribbon([[-26,-7,-3],[-23,-5,-1],[-20,-4,0],[-16,-6,-2],[-12,-8,-4]],gilt,.034)
   for(const [x,u,y,d] of [[-27,20,19,2.26],[-12,10,24.26,2.193]]){
     const bar=[]
     for(let j=0;j<11;j++)bar.push([x+(u-x)*j/10,y,y+d])
     ribbon(bar,face,.014,true)
   }
 }
 f.face()
}
