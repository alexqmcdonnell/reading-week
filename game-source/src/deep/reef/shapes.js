const {PI,abs,min,max,sin,cos}=Math,TWO=2*PI
const gabbro=[0x342d3b,0x505465,0x646676,0x9d9587]
const basalt=[0x34323f,0x454453,0x535563,0x8a897e]
const copper=[0x603b3e,0xa96240,0xd27c45,0xfab970]
const sodalite=[0x463e63,0x615676,0x6d6281,0x967995]
const shale=[0x463f3b,0x706259,0x84755f,0xb29a79]
const red=[0x4c3437,0x954736,0xc35932,0xdb985f]
function sugarloaf({R,earth,span,cap,mark,shadow,column}){
 // Taconite, jasper and quartz in a teetering stack.
 function stack(x,z,s,top,j){
   const B=earth(x,z),n=11
   const A=R()*TWO,theta=.162*(R()-.5)
   let old
   function beds(t,r,c,ambient){
     const row=[]
     for(let k=0;k<n;k++){
       const a=k*TWO/n+A,d=.93+.12*R()
       const u=cos(a)*r*s*d,v=sin(a)*r*s*.91*d
       const y=B+(top-B)*t+theta*u+.147*v+.04*R()
       row.push([x+u+.18*t,y,z+v+t*.197,ambient])
     }
     if(old)span(old,row,c,1)
     old=row
   }
   for(const a of [
    [-.179,1.16,0x422f36,.27],[.193,1.12,0x63323a,.51],[.326,.856,0x9f513a,.75],
    [.359,.864,0xeeba89,.85],[.456,.774,0x9e4736,.73],[.489,.739,0xe1703b,.51],
    [.532,1.039,0x9e563a,.74],[.647,1.048,0xe88141,.97],[.68,1.014,0xf7ca94,.92],
    [.759,.873,0xb55730,1],[.873,.69,0x994f43,.73],[.892,.787,0xefaa67,.9],
    [.943,.786,0xd77948,1],[1,.64,0x695861,1]
   ])beds(...a)
   cap(old,[x+.18,top+.056,z+.197,1],0xb69d76)
   shadow(x,z,s*1.12,s*1.17,top-B)
   if(j>=2)mark(x+.15,top+.09,z+.11,s)
 }
 stack(0,0,1.749,-2.279,3);stack(-2.237,1.26,1.19,-3.35,2)
 stack(1.95,-.27,.826,-4.71,2);stack(1.32,1.39,.922,-3.6,1)
 for(let j=0;j<21;j++){
    const t=TWO*j/21,r=2.03+1.799*R(),x=sin(t)*r,z=cos(t)*r,s=.39+R()*.77
    const b=earth(x,z)
    column(x,z,s,s*.819,b-.4,b+.31+R()*.86,j%2===0?red:shale,1,8,t)
 }
}
function gate({R,earth,column,mark,bridge,shadow}){
 // Separate cap and pier collision domains let the swimmer pass UNDER
 // the fractured arch, emerge in a shaft of light, or skim the top.
 bridge(true)
 for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++){
   const x=i*.984,z=j*1.178+(abs(i)%2?.42:-.167)
   const base=-3.483-.168*(i*i)+.069*R()
   const top=-1.978-.042*i*i+.134*R()
   column(x,z,.78,.844,base,top,(i+j)%2?basalt:gabbro,0,6,PI/2,.043)
   shadow(x,z,.68,.75,3)
 }
 bridge(false)
 for(const sign of [-1,1]){
   for(let i=0;i<5;i++)for(let j=-2;j<=2;j++){
     if(R()>.64&&i>1&&abs(j)>1)continue
     const x=sign*(3.73+1.04*i),z=j*1.205+(i%2?.58:0)
     const y=earth(x,z)
     const top=min(-1.692,-1.708-.339*(j*j)-i*.946+(R()-.49)*1.04)
     column(x,z,.83,.86,y-.69,max(y+.428,top),R()<.62?gabbro:basalt,0,6,PI/2,.18)
     if(i<2&&j===-2)mark(x,top+.082,z,.92)
   }
   for(let j=0;j<9;j++){
     const x=sign*(3.54+R()*3.2),z=(3.12+1.17*R())*(j%2?-1:1)
     const y=earth(x,z),h=.32+R()*1.79
     column(x,z,.668,.688,y-.44,y+h,basalt,0,6,PI/2,.17)
   }
 }
}
function geodes({R,earth,span,cap,column,mark,shadow}){
 // Cracked, concentric agate nodules with a quartz eye.
 function eye(x,z,r,slope,spin,home){
   const base=earth(x,z)
   const X=sin(spin),Z=-cos(spin),h=base+r*(home?.816:.315)
   const c=cos(slope),s=sin(slope)
   function at(u,v,d,t=1){
     const a=s*d-c*v,b=c*d+s*v
     return [x+u*Z*r+X*a*r,h+b*r,z-X*u*r+Z*a*r,t,u,v]
   }
   const n=18
   function rim(k,d,warp,t){
     const points=[]
     for(let j=0;j<n;j++){
       const a=TWO*j/n,dr=k*(1+.106*sin(a*3+z)+.066*sin(5*a+x)+R()*.051)
       points.push(at(sin(a)*dr,cos(a)*dr*.82,d+warp*(R()-.5),t))
     }
     return points
   }
   const rear=rim(.75,-1.36,.226,.377),outer=rim(1.14,-.41,.132,.63)
   const edge=rim(1,-.019,.053,.94),lip=rim(.92,.022,.026,1)
   span(rear,outer,0x763f3b,1)
   span(outer,edge,0xa1653f,1)
   span(edge,lip,0xeec990,1)
   cap(lip,at(.011,.019,.016),0xe7b586,2)
   cap(rear,at(.01,.012,-1.41,.28),0x694c3f,0)
   shadow(x,z,r,r,h-base)
   if(home)mark(x,h,z,r+.09)
 }
 eye(0,.02,1.678,.93,.27,true)
 eye(1.891,-.853,.849,.567,-.336,true)
 eye(-1.947,.151,.956,1.06,-.365,true)
 for(let i=0;i<19;i++){
   const a=i*2.412,q=1.813+R()*2.65,r=.298+.396*R(),u=q*cos(a),v=q*sin(a)
   if(i%3===1){eye(u,v,r,R()*.83,-1+R()*2,false);continue}
   const b=earth(u,v)
   column(u,v,r,r*.91,b-.33,b+.26+R()*.54,i%2?gabbro:red,0,9)
 }
}
function pines({R,earth,stem,span,cap,shadow,mark}){
 function stump(x,z,r,height,crown){
   const base=earth(x,z)
   const knots=11,stroke=r*R()*.767
   const ink=R()<.56?0x92836e:0xb69673
   const crownX=R()*.53-.19,crownZ=R()*.58-.22
   const seam=[]
   for(let i=0;i<knots;i++)seam.push(R()-.5)
   function tier(t,d,q,ragged=0){
     const ring=[]
     for(let i=0;i<knots;i++){
       const a=i*TWO/knots
       const u=sin(a)*d*(1+.327*seam[i]),v=cos(a)*d*(1+.336*seam[i])
       ring.push([x+r*u+t*crownX+stroke*.112*sin(PI*t),base+height*t+ragged*seam[i],z+r*v+t*crownZ,q,u/d,v/d])
     }
     return ring
   }
   const foot=tier(-.19,1.591,.37),heel=tier(.154,1.14,.57,.296)
   const body=tier(.693,.811,.798,.206),lip=tier(1,.658,1,crown?.773:.344)
   span(foot,heel,ink,5);span(heel,body,ink,5);span(body,lip,ink,5)
   cap(lip,[x+crownX,base+height-.156,z+crownZ,.73,0,0],0xe0b07d,6)
   shadow(x,z,r*1.57,r*1.57,height)
   if(height>2)mark(x+crownX,base+height+.086,z+crownZ,r+.16)
   for(let k=0;k<9;k++){
     const a=TWO*k/9,l=r*(1.45+R()*1.4),u=cos(a)*l,v=sin(a)*l
     const p=[x+u*.51,base+.432*r,z+v*.51],q=[x+u,earth(x+u,z+v)-.09,z+v]
     stem([x,base+r*1.534,z],p,.35*r,.286*r,ink,5,5)
     stem(p,q,.286*r,.122*r,0x8a6b58,5,5)
   }
   for(let k=0;k<(crown?4:1);k++){
     const a=k*2.363+3.2*R(),u=cos(a),v=sin(a)
     const t=.51+.34*R(),y=base+height*t
     const d=.39+r*R()*1.17
     const p=[x+crownX*t,y,z+crownZ*t],q=[p[0]+u*d,y+.19,p[2]+v*d]
     stem(p,q,r*.193,r*.14,ink,5,6)
     if(crown)stem(q,[q[0]+u*.511,q[1]+.164+R()*.414,q[2]+v*.53],r*.14,.031,0xb6a182,5,5)
   }
 }
 stump(0,0,.83,4.73,true)
 stump(2.44,1.71,.67,3.27,true)
 stump(-2.141,1.328,.574,4.619,true)
 stump(-1.717,-1.89,.897,1.41,false)
 for(let j=0;j<12;j++){
   const a=j*2.402,d=4.053+2.652*R()
   let x=sin(a)*d,z=cos(a)*d
   if(z<0&&abs(x)<1.84)x=x<0?-2.96:2.96
   stump(x,z,.187+R()*.43,(z<0?.496:2.427)+R()*1.823,j%3===0)
 }
}
function embers({R,earth,column,mark}){
 // Sodalite-bearing syenite. The brass helmet's arc light catches flecks.
 for(let j=0;j<48;j++){
   const a=j*2.381,d=.634*Math.sqrt(j),x=sin(a)*d,z=cos(a)*d
   const r=(1.17-.141*d)*(.79+.45*R())
   const y=earth(x,z),top=y+(.737+R()*.33)*(4.33-.777*d)
   column(x,z,r,r*.917,y-.47,top,j%4===2?gabbro:sodalite,j%4===2?0:3,8,j,.43)
   if(j<4)mark(x,top+.087,z,r)
 }
}
function fans({R,earth,column,mark,stem,shadow}){
 // A fan of native copper curling out of a greenstone seam.
 function fan(x,z,scale,turn){
   const a=cos(turn),b=sin(turn),bottom=earth(x,z)
   const point=(u,y,v)=>[x+(a*u-b*v)*scale,bottom+scale*y,z+(b*u+a*v)*scale]
   const colour=k=>[0xbc7859,0xba6437,0xf29a55,0x709a7e,0xa35239][k%5]
   const base=point(0,.49,0)
   for(let i=-4;i<=4;i++){
     const u=i*.421+(R()-.5)*.41,h=3.36-.637*abs(u)+R()*.731,v=R()*.493
     const K=point(u*.42,h*.54,v*.433),T=point(u,h,v)
     stem(base,K,.246*scale,.208*scale,colour(i+5),4,6)
     stem(K,T,.195*scale,.075*scale,colour(i+11),4,5)
     for(let j=0;j<6;j++){
       const n=(j+.42)/6.4,dx=j%2?1:-1,p=point(u*(.42+.58*n),h*(.54+.46*n),v*(.43+.57*n))
       const t=point(u*(.42+.58*n)+dx*(.126+.242*R()),h*(.54+.47*n)+.116+.27*R(),v*(.43+.57*n)-.286*R())
       stem(p,t,.081*scale,.043*scale,colour(j+1),4,5)
     }
     if(i%2===0)mark(T[0],T[1],T[2],.33)
   }
   shadow(x,z,scale*1.34,.77*scale,3*scale)
   column(x,z,scale,scale*.61,bottom-.48,bottom+1.19*scale,copper,4,7)
 }
 fan(0,.11,1,.24);fan(-2.45,-.124,.642,.679);fan(2.21,-.41,.56,-.689)
 for(let i=0;i<28;i++){
   const a=i*2.394,r=1+3.81*R(),x=cos(a)*r,z=sin(a)*r,y=earth(x,z),s=.286+.677*R()
   column(x,z,s,s*.841,y-.441,y+s*(.659+R()),i%4?gabbro:copper,i%4?0:4,7,i)
 }
}
function keys({R,earth,column,mark}){
 // Columnar jointing gives a run of ascending hexagonal stepping stones.
 for(let x=-6;x<=6;x++)for(let z=-2;z<=2;z++){
   if(abs(z)===2&&R()<.23)continue
   const u=x*.946,v=z*1.093+(x%2)*.542+.274*x
   const b=earth(u,v)
   const top=min(-1.73,b+.64+(.594*(x+6)%4.86)*(.65+.29*R())+.367*z+.438*R())
   const h=max(top,b+.22)
   column(u,v,.668,.677,b-.57,h,x%2?basalt:gabbro,0,6,PI/2,.082)
   if((x+7)%3===2&&z===-1)mark(u,h+.129,v,.64)
 }
}
export const sculptors=[sugarloaf,gate,geodes,pines,embers,fans,keys]
