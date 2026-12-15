// Plans for the woodshop's three kitchen games. Dessert is on snow,
// the windfalls are under spring tension and the soup has its own tide.
// Dimensions are local to the board. A route is always open on foot,
// but a toss over the rails is quicker and finds the extra course.
export const radius=.074,width=.94,depth=.627,deck=.159
export const games={
 syrup:{name:'Taffy roll',guest:'My end’s steady. Roll for the bells!',
   food:'birch',extra:'Birch latte, too. Two trees, eh?',after:'Fresh snow. I saved some from February.',
   floor:0xc0d6e6,trim:0x266176,wood:0x803328,liquid:0xd86513,light:0xffc455},
 cider:{name:'Apple run',guest:'An apple a day. You tilt, I catch!',
   food:'pie',extra:'All that and a slice of pie!',after:'The windfalls make the best cider.',
   floor:0x8aad59,trim:0x09514a,wood:0x903418,liquid:0xd97925,light:0xffd679},
 soup:{name:'Dumpling run',guest:'Soup’s up. Watch for the whirlpool!',
   food:'cider',extra:'And a cider, for the cold.',after:'One more bowl, for the road.',
   floor:0xdb7218,trim:0x174047,wood:0x9f331d,liquid:0xf29b24,light:0xffdf75}
}
// A pair of hand-drawn courses at each table. The little magnets on
// the board let staff reverse the mill, the orchard and the hill.
const courses={
 syrup:[
  {start:[-.738,.413],goal:[.729,-.416],bells:[[-.747,-.39],[.018,.411],[.746,.327]],
   star:[-.027,-.074],
   banks:[[-.381,.39,-.381,-.092],[.377,-.38,.377,.065]],
   props:[['pine',-.361,-.455],['pine',.419,.487],['shack',-.713,.038]]},
  {start:[.014,.425],goal:[-.024,-.425],bells:[[-.76,-.359],[.754,-.378],[.683,.44]],
   star:[-.617,.261],
   banks:[[-.55,-.148,-.197,.082],[.289,.106,.605,-.131]],
   props:[['shack',-.315,.448],['pine',.37,-.463],['pine',-.381,-.45],['pine',.067,-.019]]}
 ],
 cider:[
  {start:[-.723,.424],goal:[.714,.404],bells:[[-.744,-.411],[-.004,.423],[.747,-.403]],
   star:[-.033,-.133],
   banks:[[-.463,.494,-.326,.203],[.469,.477,.317,.193]],
   props:[['mill',-.425,-.328],['tree',.4,-.357],['spring',.725,.025],['spring',-.73,.024]]},
  {start:[.722,-.396],goal:[-.722,.398],bells:[[-.739,-.391],[.02,.423],[.732,.367]],
   star:[.002,-.423],
   banks:[[-.45,-.392,-.222,-.11],[.217,-.108,.45,-.384]],
   props:[['mill',-.286,.273],['tree',.434,.361],['spring',.007,.034],['spring',.751,-.03],['spring',-.749,-.031]]}
 ],
 soup:[
  {start:[.731,.383],goal:[-.722,-.394],bells:[[-.73,.42],[.757,-.424],[-.004,-.39]],
   star:[-.002,.03],
   banks:[[-.7,-.011,-.391,.122],[.666,.024,.376,-.105]],
   props:[['cap',-.374,-.341],['cap',.359,.334],['pea',-.14,.477],['pea',.34,-.45]]},
  {start:[.712,-.416],goal:[-.709,.409],bells:[[-.718,-.426],[.746,.396],[.013,.463]],
   star:[-.012,-.369],
   banks:[[-.749,.059,-.449,-.085],[.719,-.048,.393,.094]],
   props:[['cap',.001,.022],['pea',-.419,-.297],['cap',.362,-.341],['pea',-.383,.394],['pea',.377,.412]]}
 ]
}
const shapes={mill:[.088,.35],tree:[.084,.292],pine:[.083,.326],shack:[.112,.243],spring:[.086,.095],cap:[.101,.126],pea:[.069,.092],star:[.123,.111],bank:[.036,.077]}
export function layout(recipe,n=0){
 const index=n%2,course=courses[recipe][index]
 const sign=n&2?-1:1,reverse=n&4?-1:1
 const point=([x,z])=>({x:x*sign,z:z*reverse})
 const obstacles=[]
 function add(kind,x,z,u=x,v=z){
   const p=point([x,z]),q=point([u,v]),dx=q.x-p.x,dz=q.z-p.z
   const [r,h]=shapes[kind]
   const o={...p,dx,dz,inv:dx||dz?1/(dx*dx+dz*dz):0,kind,r,h,when:-3}
   obstacles.push(o)
   return o
 }
 const start=point(course.start),goal=point(course.goal)
 const bells=course.bells.map((p,i)=>({...point(p),i,hit:false,when:-2}))
 for(const bank of course.banks)add('bank',...bank)
 for(const prop of course.props)add(...prop)
 const star=add('star',...course.star)
 return {start,goal,bells,obstacles,star,sign,reverse,index}
}
