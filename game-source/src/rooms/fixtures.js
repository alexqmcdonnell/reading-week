// A kit of connected arrangements for small rooms. Keep the NPC, the
// collision, the player location and the object together under rotation.
import {oak,pine,ash,walnut,ink,port,spruce,sea,cream,paper,copper,brass,steel,tile,honey,dark,navy,clay,leaf,moss} from './studio.js'
import {E,N,W} from './objects.js'
const {sin,cos,abs,PI}=Math
export const hands=[-1,1]
export function move(x,z,r,u,v){
 return [x+u*cos(r)+v*sin(r),z-u*sin(r)+v*cos(r)]
}
export function object(l,art,x,z,r,w,d,h,style,front){
 l.put(art,x,z,r,style)
 if(w&&d)l.block(x,z,w,d,r,h)
 if(front){
   const {kind,u=0,v=0,y=1.1,gap=d/2+.943,...extras}=typeof front==='string'?{kind:front}:front
   const [a,b]=move(x,z,r,u,v)
   return l.mark(kind,a,b,r,gap-v,y,extras)
 }
}
export function wall(l,x,z,r,id='brand',w=2.381,h=1.162,y=2.116,frame=oak){
 l.put('poster',x,z,r,{w,h,y,id,frame,hanging:true})
}
export function bookcase(l,x,z,r,w=2.707,h=2.407,n=5,c=walnut,ware){
 object(l,'shelf',x,z,r,w,.462,h,{w,h,n,c,ware})
}
export function couch(l,x,z,r,w=2.32,c=port,who,role,pillow=honey){
 object(l,'couch',x,z,r,w,.758,1.023,{w,c,pillow})
 if(who){
   const [a,b]=move(x,z,r,-.129,.088)
   if(who==='player')l.bench(a,b,r)
   else l.sit(who,a,b,r+PI,role)
 }
}
export function cafe(l,x,z,r=0,c=spruce,left,right){
 const chairs=[[0,.822,PI],[0,-.822,0]]
 object(l,'table',x,z,r,1.174,.756,.769,{w:1.202,d:.791,c:pine,seat:c,cafe:true,note:!!left,chairs})
 for(const k of hands){
   const [a,b]=move(x,z,r,0,k*.822)
   l.block(a,b,.433,.458,r,.639)
   const pose=k<0?left:right
   if(pose==='player'){
     const pos=move(a,b,r,-.769,k*.391)
     l.mark('seat',a,b,r,k*.734,.622,{seat:{...l.at(a,b,k>0?r:r+PI),height:.459}})
   }else if(pose)l.sit(pose,a,b,k>0?r:r+PI,'regular')
 }
 l.lamp(x,z,2.397,3.82,'dome',{c})
}
export function lounge(l,x,z,r,w,c,who,role,options={}){
 const {side=navy,pillow=honey,edge=cream,note,carpet=true,y=.456}=options
 const [a,b]=move(x,z,r,0,-.751)
 couch(l,a,b,r,w,c,who,role,pillow)
 const [u,v]=move(x,z,r,.087,.679)
 object(l,'table',u,v,r,w*.648,.733,.551,{w:w*.668,d:.746,h:y,c:oak,cafe:!!note,read:!note,note:!!note})
 if(carpet)l.rug(x,z,w+.966,3.238,r,'woven',{c:side,edge})
 l.lamp(x,z,2.534,3.921,'dome',{c})
}
export function loungePair(l,x,z,r,w=2.921,c=sea,who='read',other='talk',role='student'){
 for(const k of hands){
   const [a,b]=move(x,z,r,0,1.36*k)
   couch(l,a,b,r+(k>0?PI:0),w,k>0?spruce:c,k>0?who:other,role)
 }
 object(l,'table',x,z,r,w*.707,.78,.515,{w:w*.709,d:.791,h:.49,c:pine,cafe:true,note:true})
 l.rug(x,z,w+.919,4.445,r,'woven',{c:navy,edge:brass})
 l.lamp(x,z,2.435,4.07,'dome',{c})
}
export function reading(l,x,z,r,w=2.841,c=walnut,pose='read',kind){
 const d=1.076,u=w*.289
 object(l,'desk',x,z,r,w,d,.807,{w,d,c,seat:spruce,chairs:[[-u,.982,N],[u,.982,N]]})
 for(const k of hands){
   const [a,b]=move(x,z,r,k*u,.982)
   l.block(a,b,.46,.481,r,.66)
   if(k<0&&pose)l.sit(pose,a,b,r,'student')
   if(k>0&&kind)l.mark(kind,...move(x,z,r,u,.372),r,1.554,.919)
 }
 l.lamp(x,z,2.49,3.945,'dome',{c:spruce})
}
export function staff(l,x,z,r,role='student',name,dialogue){
 return l.resident('talk',x,z,r+PI,role,{staff:true,name,dialogue})
}
export function arcade(l,x,z,r,c=port){
 object(l,'pinball',x,z,r,1.137,1.609,1.219,{c},{kind:'pinball',y:.98,v:0,gap:1.748})
 l.glow(x,z,1.424,2.544)
}
export function indoorBed(l,x,z,r,w=2.261,c=walnut){
 object(l,'cot',x,z,r,w,.958,.732,{w,c})
}
