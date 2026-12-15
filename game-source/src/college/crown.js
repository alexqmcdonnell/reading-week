// The flying hour. The first belfry had a square shingle roof. In 1902
// the bell founders put the profile of a bell on the skyline and four
// bronze birds under it. There is room in the vane's bill for a letter.
import {STONE,SEAM,ASHLAR,SLATE,FLAT,DIAL,WOOD} from './fabric.js'
import {quadrant} from './quarter.js'
import {CENTRE as Z} from './clockspace.js'
const {PI,sin,cos,abs,max}=Math,both=[-1,1]
const limestone=0xe9d6af,shell=0xffedc1,frost=0xfff4db,ochre=0xc58936,
 amber=0xffad39,sun=0xffd063,pearl=0xffe7a1,bronze=0x9c591c,russet=0xa43528,
 newel=0x7d4938,patina=0x338b82,lake=0x216262,verdigris=0x58a08a,
 pine=0x16404d,deep=0x0f2b3a,black=0x112234,slate=0x31515f,iron=0x455462,
 buff=0xbb9368,shadow=0x775948
// One channel on the existing architectural material. The small pieces
// stay in the batch. Their local UVs become a cam number and a delay.
export const AUTOMATON=19
export function linked(c,id,phase,draw){
 const start=c.v
 draw()
 for(let j=start;j<c.v;j++){
   c.U[j*2]=id
   c.U[j*2+1]=phase
   c.T[j*2]=AUTOMATON
 }
}
export const cams=`
    if(vStone.x==19.){
      vec2 cam=vMapUv*(32767./2048.);
      float scale=length(modelMatrix[0].xyz);
      float id=floor(cam.x+.5);
      float delay=cam.y;
      float wake=max(0.,founder.x-delay);
      float strike=smoothstep(.0,.14,wake)*(1.-smoothstep(.24,1.36,wake));
      float lit=strike;
      if(id==1.){
        float a=founder.z;
        vec2 p=vRoom.xz-vec2(0.,9.46);
        transformed.xz+=(mat2(cos(a)-1.,-sin(a),sin(a),cos(a)-1.)*p)/scale;
      }else if(id==2.){
        float a=founder.w;
        vec2 p=vRoom.xy-vec2(0.,18.85);
        transformed.xy+=(mat2(cos(a)-1.,sin(a),-sin(a),cos(a)-1.)*p)/scale;
      }else if(id==3.){
        float marker=delay;
        float index=mod(floor(founder.y+.0003),12.);
        float t=max(0.,founder.x-.089*marker);
        lit=.48*(1.-step(.35,abs(index-marker)))+
          smoothstep(.0,.19,t)*(1.-smoothstep(.35,1.26,t));
      }else if(id==7.){
        float after=gridAge-.177*delay;
        float live=smoothstep(.0,.189,after);
        float pilot=1.-step(.76,abs(delay-4.));
        float on=max(live,.44*pilot);
        if(knock.z<1.6){
           vec2 front=(modelMatrix*vec4(0.,0.,vHouse.y/scale,1.)).xz;
           float t=max(0.,knock.z-delay*.081);
           float tap=(1.-smoothstep(9.,16.,distance(front,knock.xy)));
           on+=tap*smoothstep(0.,.11,t)*(1.-smoothstep(.11,.39,t));
        }
        vColor.rgb=mix(vec3(.095,.127,.123),vColor.rgb,min(on,1.));
        vStone.y*=on;
        lit=on*(.161+.687*(1.-smoothstep(.19,.672,after))*live);
      }else if(id>=5.){
        float q=quarters[int(floor(delay+.5))];
        lit=.776*q;
        if(id==5.){
          float t=max(0.,founder.x-.014*delay);
          float beat=smoothstep(0.,.087,t)*(1.-smoothstep(.61,3.186,t));
          float a=.017*sin(windTime*1.847+delay)-.378*beat*sin(t*8.03);
          vec2 p=vec2(vRoom.x-sign(vRoom.x)*4.566,vRoom.y-30.348);
          transformed.xy+=mat2(cos(a)-1.,sin(a),-sin(a),cos(a)-1.)*p/scale;
          vColor.rgb=mix(vec3(.063,.137,.155),vColor.rgb,smoothstep(.01,.392,q));
        }
      }
      vColor.rgb+=vec3(.816,.307,.024)*lit;
      vStone.y+=214.*lit;
    }
`
// The face is cast in a series of shells with a deep return. Highlights
// mark the hour directly on the brass chapter ring even at noon.
export function clock(s,hr){
 const {core:c,fine:f}=s
 // Front at .8. The cap goes behind the stained glass to obscure the
 // axial joins from the oblique views all the way along the quad.
 c.box(0,hr,.179,6.771,6.272,.45,pine,SEAM,'frltu')
 const ring=(z,r,d,col,light=0,n=32)=>{
   c.round(0,hr,z,r,0,col,n,FLAT,light)
   for(let i=0;i<n;i++){
     const a=i*PI*2/n,b=(i+1)*PI*2/n
     const p=(v,u)=>[r*cos(v),hr+r*sin(v),u]
     c.q(p(a,z-d),p(b,z-d),p(b,z),p(a,z),col)
   }
 }
 ring(.567,3.592,.339,deep)
 ring(.683,3.469,.128,ochre)
 ring(.814,3.321,.152,lake)
 c.round(0,hr,.829,3.194,0,patina,36)
 c.round(0,hr,.862,3.007,0,pearl,40,FLAT,.144)
 c.round(0,hr,.879,2.963,0,deep,40)
 c.round(0,hr,.917,2.844,0,0xffffff,44,DIAL,.827)
 for(let j=0;j<12;j++){
   const angle=j*PI/6,U=sin(angle),V=cos(angle),major=!(j%3)
   linked(f,3,j,()=>{
     const edge=(u,v)=>[U*u+V*v,hr+V*u-U*v]
     const A=major?.244:.166
     f.cut(edge(2.949,0),edge(3.194,A),edge(3.469,0),edge(3.194,-A),.869,.164,major?pearl:sun)
     f.round(3.193*U,hr+3.193*V,.974,major?.114:.078,0,major?amber:bronze,8)
   })
 }
 for(let x of both)for(let y of both){
   const X=x*3.184,Y=hr+y*2.417
   c.box(X,Y,.461,.531,1.772,.368,lake)
   for(let k=0;k<12;k++){
     const edge=(j,z)=>[X+.64*cos(j*PI/6),Y+.64*sin(j*PI/6),z]
     c.q(edge(k,.317),edge(k+1,.317),edge(k+1,.807),edge(k,.807),k%3?pine:bronze)
   }
   c.round(X,Y,.312,.642,0,deep,12)
   c.round(X,Y,.809,.641,0,deep,12)
   c.round(X,Y,.829,.563,.481,ochre,13)
   // A little bell in each corner. They are struck in the same order
   // on all four faces, so the view from the paths never reads backwards.
   linked(c,6,quadrant(x,-y),()=>{
     c.round(X,Y+.069,.866,.229,0,steel,12)
     c.cut([X-.306,Y-.167],[X+.306,Y-.167],[X+.195,Y+.178],[X-.195,Y+.178],.893,.054,steel)
     c.round(X,Y-.239,.916,.083,0,steel,9)
     c.bar(X-.348,Y-.174,X+.348,Y-.174,.943,.083,.065,steel)
   })
 }
}
// Viewed from the south, the pendulum hangs outside the middle louvre.
// Its rhythm exactly matches the escapement seen in the lift.
export function pendulum(s){
 const {core:c,fine:f}=s
 const z=.687
 c.box(0,16.683,.506,1.362,3.891,.13,deep)
 for(let i of both){
   c.box(i*.844,16.682,.531,.194,4.318,.453,patina)
   f.box(i*.844,16.792,.757,.077,4.176,.11,ochre)
 }
 linked(c,2,.212,()=>{
   c.box(0,17.212,z+.154,.194,3.469,.158,sun)
   c.round(0,15.997,z+.179,.798,0,bronze,16)
   c.round(0,15.997,z+.209,.696,0,sun,16)
   c.round(0,15.997,z+.261,.392,0,ochre,16)
   c.round(0,15.997,z+.278,.147,0,pearl,10)
 })
}
// The silhouette depends on the shoulders of this curve. A succession
// of turns, each with different overlaps, catches the setting sun.
function skirt(s){
 const {core:c,fine:f}=s
 c.box(0,30.268,Z,9.267,.314,9.267,pine)
 c.box(0,30.457,Z,10.34,.207,10.34,ochre)
 c.turn(0,30.538,Z,7.15,7.381,.281,8,deep,FLAT,PI/8)
 c.turn(0,30.782,Z,7.431,7.418,.197,8,sun,FLAT,PI/8)
 for(let j=0;j<8;j++){
   const p=a=>[7.155*sin(a),30.537,Z+7.155*cos(a)]
   c.q([0,30.537,Z],p((j+1.5)*PI/4),p((j+.5)*PI/4),null,newel,WOOD)
 }
 const line=[[7.543,30.932],[7.207,31.377],[5.574,32.242],[4.289,33.321],[3.568,34.849],[3.047,36.568],[2.579,37.29],[2.011,37.753]]
 const palette=[lake,patina,verdigris,patina,lake,patina,verdigris]
 const n=16,ang=PI/n
 for(let i=1;i<line.length;i++){
   const [A,Y]=line[i-1],[B,H]=line[i]
   const rim=(r,y,a)=>[r*sin(a),y,Z+r*cos(a)]
   for(let j=0;j<n;j++){
      const a=j*ang*2,b=a+ang*2
      c.q(rim(A,Y,a),rim(A,Y,b),rim(B,H,b),rim(B,H,a),j%4===1&&i>2?lake:palette[i-1],SEAM)
      const r=ang*.087
      f.q(rim(A+.071,Y,a-r),rim(A+.071,Y,a+r),rim(B+.071,H,a+r),rim(B+.071,H,a-r),
       j%2?pine:ochre)
   }
 }
 c.turn(0,31.225,Z,7.412,7.237,.196,16,ochre)
 c.turn(0,36.349,Z,3.256,3.198,.192,16,bronze)
 c.turn(0,36.496,Z,3.219,3.116,.173,16,sun)
 c.turn(0,37.656,Z,2.225,2.142,.251,12,deep)
 c.turn(0,37.871,Z,2.187,2.261,.216,12,sun)
 for(let j=0;j<4;j++){
   const a=j*PI/2
   c.face(0,Z,a);f.face(0,Z,a)
   // Four amber dormers set into the flared copper.
   c.cut([-1.646,31.393],[1.646,31.393],[.061,35.262],null,4.416,2.014,pine,SEAM)
   for(let i of both){
     c.bar(i*1.801,31.358,0,35.35,5.438,.23,.46,sun)
     c.bar(i*1.687,31.474,0,35.166,4.43,.259,2.183,slate)
   }
   c.round(0,32.711,5.47,.931,0,deep,15)
   c.round(0,32.711,5.493,.736,0,ochre,15)
   linked(c,4,j*.1+.51,()=>c.round(0,32.711,5.52,.538,0,amber,15,FLAT,.762))
   f.bar(0,32.143,0,33.284,5.583,.064,.102,bronze)
   f.bar(-.619,32.714,.619,32.714,5.579,.068,.096,bronze)
 }
 c.face();f.face()
}
function lantern(s){
 const {core:c,fine:f}=s
 const n=8,a=PI/8
 c.turn(0,38.023,Z,1.859,1.877,1.747,8,deep,FLAT,a)
 for(let j=0;j<n;j++){
   const k=2*a*j
   c.face(0,Z,k);f.face(0,Z,k)
   c.box(-.724,39.003,1.779,.193,2.066,.219,patina)
   linked(c,4,.921+.08*j,()=>{
     c.panel(0,38.984,1.79,1.029,1.37,amber,FLAT,.902)
     f.box(0,38.982,1.821,.078,1.449,.102,ochre)
   })
   for(const i of both)f.box(0,38.984+i*.452,1.828,1.141,.069,.123,bronze)
 }
 c.face();f.face()
 c.turn(0,39.733,Z,2.223,2.312,.202,8,sun,FLAT,a)
 c.turn(0,39.921,Z,2.483,1.143,.643,8,lake,SEAM,a)
 c.turn(0,40.558,Z,1.143,.311,1.285,8,patina,SEAM,a)
 c.turn(0,41.731,Z,.631,.629,.242,8,bronze)
 c.turn(0,41.928,Z,.435,.266,.582,8,sun)
 c.turn(0,42.362,Z,.134,.086,1.074,8,bronze)
}
function letter(s){
 const {core:c,fine:f}=s
 // The vane is hammered from two sheets. Its bill holds an airmail
 // envelope. A few old rivets glint on the shaded side of the wing.
 linked(c,1,.907,()=>{
   const cut=(a,b,d,e,col,s=.133)=>c.cut(a,b,d,e,Z,s,col)
   cut([-2.414,43.844],[-.39,42.579],[.678,42.876],[1.212,43.328],sun)
   cut([-.527,42.593],[.617,42.774],[.362,43.126],[-1.381,43.419],ochre,.181)
   cut([-.961,43.109],[.681,43.224],[-.557,44.739],[-1.96,45.15],sun)
   cut([-.843,43.491],[-.121,43.993],[-2.316,44.513],null,amber,.152)
   cut([-.718,43.27],[-.311,43.516],[-1.986,44.081],null,sun,.151)
   cut([-.069,43.287],[.76,43.041],[1.943,43.407],[1.859,43.789],sun)
   cut([1.521,43.44],[2.23,43.477],[2.076,43.952],[1.716,43.969],sun)
   cut([1.943,43.469],[2.692,43.299],[2.08,43.776],null,bronze,.152)
   cut([2.097,42.488],[3.181,42.658],[3.023,43.432],[1.992,43.268],shell,.191)
   c.bar(0,42.827,-3.013,42.661,Z,.137,.184,ochre)
   cut([-3.191,42.279],[-2.221,42.609],[-2.396,42.954],[-3.311,43.074],russet)
 })
 linked(f,1,.907,()=>{
   for(let i of both){
     const z=Z+.123*i
     f.bar(-1.621,44.781,-.348,43.476,z,.109,.057,ochre)
     f.bar(-1.481,44.288,-.501,43.323,z,.083,.063,ochre)
     f.bar(2.026,43.289,2.527,42.752,z,.11,.047,russet)
     f.bar(2.527,42.752,3.022,43.373,z,.112,.042,russet)
     f.box(2.821,43.135,z,.168,.189,.047,blue)
     f.bar(1.887,43.728,1.947,43.683,z,.118,.036,deep)
     f.bar(1.526,43.507,1.789,43.563,z,.104,.051,frost)
   }
 })
}
// The eave cantilevers beyond the gallery at the four corners.
// The shadow of the clapper passes over a gilt shell at each peal.
function bells(s){
 const {core:c,fine:f}=s
 for(let i of both)for(let j of both){
   const x=i*4.566,z=Z+j*4.563,y=30.348
   c.turn(x,29.987,z,.385,.438,.632,8,patina)
   linked(c,5,quadrant(i,j),()=>{
     c.turn(x,y-.941,z,.193,.127,.802,7,ochre)
     c.turn(x,y-1.111,z,.384,.183,.258,10,sun)
     c.turn(x,y-1.599,z,.54,.222,.628,12,bronze)
     c.turn(x,y-1.812,z,.776,.52,.276,10,sun)
     c.turn(x,y-1.979,z,.219,.194,.624,8,ochre)
     for(let k=0;k<10;k++){
       const p=(m,r,h)=>[x+r*sin(m*PI/5),y+h,z+r*cos(m*PI/5)]
       c.q(p(k,.548,-1.819),p(k+1,.541,-1.819),p(k+1,.779,-1.811),p(k,.779,-1.811),ochre)
       c.q(p(k,.556,-1.81),p(k,.186,-1.419),p(k+1,.186,-1.419),p(k+1,.556,-1.81),shadow)
     }
   })
   c.turn(x,26.511,z,.388,.242,1.364,8,patina)
   c.turn(x,27.743,z,.379,.436,.148,8,ochre)
   c.turn(x,27.885,z,.422,.269,.097,8,bronze)
   c.box(i*4.106,27.069,Z+j*4.053,1.235,.469,1.282,limestone,ASHLAR)
   c.turn(i*4.319,26.021,Z+j*4.243,.253,.724,.637,8,buff)
   c.turn(i*4.314,26.626,Z+j*4.241,.756,.826,.119,8,shadow)
   c.turn(i*4.312,26.746,Z+j*4.241,.823,.705,.201,8,shell)
   c.turn(x,29.982,z,.237,.441,.133,8,ochre)
 }
}
export function eaves(s){
 bells(s)
 skirt(s)
 lantern(s)
 letter(s)
}
const blue=0x295478,steel=0x41636b
