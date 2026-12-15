// The Wren Press lakeside postal service. Fold against the unprinted
// side, turn the map up for the valley and hinge the wings from the tip.
// The student's own work is always the top surface of the finished dart.
import {arms,legacy,bell} from '../college/arms.js'
import {atlas} from './atelier.js'
import {roundel,path,seal,films} from './blocks.js'
import {lessons} from './airpost/guide.js'
import {thumbnail} from './airpost/thumbnail.js'
import {signature,threads} from '../actors/embroidery.js'

const {PI,min,max,sqrt}=Math
const A=772.5,H=2000,T=sqrt(2)-1
const red='#bc342f',ivory='#fff8e5'
const radius=143,peg=1893
export const pattern=Object.freeze({width:A*2,height:H,slope:.091,post:417,mark:1662,radius,peg,bell:1723})

function box(c,x,y,w,h,ink){
 c.fillStyle=ink;c.fillRect(x,y,w,h)
}
function type(c,text,x,y,width,font,ink){
 c.fillStyle=ink;c.textBaseline='middle';c.textAlign='center'
 c.font=font;c.fillText(text,x,y,width)
}
function both(c,fn){
 for(const sign of [-1,1]){
   c.save();c.scale(sign,1);fn(sign);c.restore()
 }
}
function oval(c,x,y,r,ink,stroke=0){
 c.beginPath();c.arc(x,y,r,0,PI*2)
 if(stroke){c.strokeStyle=ink;c.lineWidth=stroke;c.stroke()}
 else{c.fillStyle=ink;c.fill()}
}
function point(c,x,y,r,ink){
 c.save();c.translate(x,y);c.scale(r,r)
 path(c,ink,0,0,-1,.221,-.214,.898,0,.221,.214,0,1,-.221,.214,-.898,0,-.221,-.214)
 c.restore()
}
function strip(c,x,y,a,len,f){
 c.save();c.translate(x,y);c.rotate(a)
 box(c,0,0,len,22,f.dark)
 box(c,2,2,len-4,18,ivory)
 c.beginPath();c.rect(2,2,len-4,18);c.clip()
 const n=Math.round(len/100),d=len/n
 for(let j=-1;j<n+1;j++)for(const k of [0,1]){
   const X=(j+k*.5)*d
   path(c,k?f.dark:red,0,X-20,20,X-9,2,X+24,2,X+13,20)
 }
 c.restore()
}
function envelope(c,f){
 box(c,-A,0,2*A,H,'#ffffff')
 strip(c,-719,53,0,1438,f)
 strip(c,719,53,PI/2,1894,f)
 strip(c,719,1947,PI,1438,f)
 strip(c,-719,1947,-PI/2,1894,f)
 for(const x of [-708,708])for(const y of [64,1936]){
   roundel(c,x,y,12,f.dark,ivory,2)
   point(c,x,y,9,ivory)
 }
 box(c,-691,81,1382,1838,f.dark)
 box(c,-687,85,1374,1830,ivory)
}
// The second pair of folds leaves a small slice of sky visible below
// each wing. Morning over the pines, evening over the observatory.
function vignettes(c,g,f){
 const {dark:D,silk:S,edge:E}=f
 both(c,side=>{
   if(side<0){
      roundel(c,163,251,37,'#f6ad49')
      for(const y of [249,262,270,278])path(c,ivory,3,122,y,207,y)
      for(const [x,y,width] of [[115,188,19],[149,202,13],[188,175,16]]){
         c.save();c.translate(x,y);c.scale(width,width)
         c.beginPath();c.moveTo(-1,-.33)
         c.quadraticCurveTo(-.32,-.36,0,.131);c.quadraticCurveTo(.27,-.4,1,-.39)
         c.lineWidth=.145;c.strokeStyle=D;c.stroke();c.restore()
      }
   }else{
      roundel(c,244,194,28,S);roundel(c,255,185,28,ivory)
      if(!g.north?.ink?.print?.(c,156,207,74,D)){
         for(const [x,y,r] of [[151,210,16],[115,173,4],[181,188,12],[133,222,5],[204,227,4],[210,170,3]])point(c,x,y,r,D)
      }
      for(const [x,y,r] of [[109,188,3],[141,164,6],[217,237,6],[290,165,8],[286,185,2]])point(c,x,y,r,D)
   }
   path(c,S,0,102,286,147,268,171,272,249,222,269,241,299,209,320,225,320,322,107,322)
   path(c,E,0,110,287,190,295,277,256,320,266,320,322,114,322)
   function cedar(x,y,h){
      path(c,D,h*.048,x,y,x,y-h*.4)
      for(let j=0;j<3;j++){
         const w=h*(.13+j*.042),n=y-h+j*h*.215
         path(c,D,0,x,n,x-w,n+.445*h,x,n+.382*h,x+w,n+.445*h)
      }
   }
   for(const x of [144,211,234,246,267,287,299,307])cedar(x,302,37+(x*7%22))
   cedar(271,294,side<0?95:67)
   if(side<0){
      cedar(196,301,64);cedar(163,306,82)
   }else{
      roundel(c,178,269,23,D)
      box(c,155,269,46,27,D)
      box(c,151,267,54,4,ivory)
      path(c,D,7.7,178,258,197,239)
      path(c,D,4,192,234,202,244)
      for(const x of [163,176,189])box(c,x,278,5,7,S)
   }
   path(c,D,0,119,304,171,292,258,287,320,276,320,322,125,322)
   for(const j of [0,1])path(c,S,2,148,310+j*6,309,297+j*6)
 })
}
function banner(c,g,f){
 const {dark:D,silk:S,edge:E}=f
 vignettes(c,g,f)
 // A split of sky between two sets of lead type. After folding, this
 // is the nose. Neither wing catches a severed word in the first inch.
 both(c,()=>{
    box(c,118,106,551,31,D)
    path(c,D,0,86,106,120,106,120,137,97,137)
    path(c,S,2.6,125,114,224,114);path(c,S,2.6,137,128,219,128)
    path(c,S,2.6,559,114,657,114);path(c,S,2.6,565,128,648,128)
    point(c,244,121,11,S);point(c,540,121,11,S)
    path(c,E,0,0,79,101,322,0,322)
    for(let k=0;k<4;k++)path(c,S,2.7,7+k*5,119+k*40,80-k*10,317)
    path(c,D,3.6,13,92,107,319)
    path(c,red,7.8,43,131,119,318)
    path(c,S,3,57,131,130,312)
    for(const x of [324,442,561])path(c,D,1.76,x,154,x,309)
 })
 type(c,'A I R   M A I L',-391,123,255,'23px Graduate,serif',ivory)
 type(c,'P A R   A V I O N',391,123,255,'23px Graduate,serif',ivory)
 roundel(c,0,224,43,D,S,4);point(c,0,224,35,ivory);point(c,0,224,21,red)
 point(c,0,163,8,ivory);point(c,0,286,9,S)
 lessons(c,f,red)
}
function ticks(c,f){
 const D=f.dark
 for(let j=0;j<4;j++){
   c.save();c.translate(0,915);c.rotate(j*PI/2)
   box(c,-580,574,1160,13,D)
   for(let i=-35;i<=35;i++){
      const k=i%5
      const x=i*16
      path(c,ivory,k?2:4,x,574,x,k?579:584)
   }
   c.restore()
 }
}
function coast(c,g,d,f,map){
 const D=f.dark
 const y=915
 // A complete square survey preserves even a mark out over the water.
 // A soft hairline leaves the island less busy than the drafting table.
 box(c,-685,323,1370,1184,D)
 box(c,-681,327,1362,1176,ivory)
 box(c,-592,323,1184,1184,D)
 box(c,-589,326,1178,1178,ivory)
 ticks(c,f)
 atlas(c,g,d,0,y,1148,map,false)
 c.save()
 c.lineWidth=3;c.strokeStyle=D;c.strokeRect(-574,341,1148,1148)
 c.restore()
 for(const side of [-1,1]){
   c.save();c.translate(636*side,y)
   roundel(c,0,-529,31,D);roundel(c,0,-529,28,ivory)
   roundel(c,0,441,31,D);roundel(c,0,441,28,ivory)
   if(side<0){
     seal(c,g,'start',0,-529,61,f,false)
     type(c,'N',0,-480,34,'26px Graduate,serif',D)
   }else seal(c,g,'air',0,-529,59,f,false)
   seal(c,g,side<0?'loon':'pines',0,441,60,f,false)
   for(const z of [-441,499])path(c,D,1.8,-23,z,23,z)
   for(let i=0;i<5;i++)path(c,D,2.8,-27,521+i*13,-9,516+i*13,9,521+i*13,27,516+i*13)
   // This scale follows the actual survey. It stays true at every
   // paper size and does not assume a particular printer resolution.
   const unit=1148*50/1480
   type(c,'200 m',0,-410,64,'21px Barlow,Georgia,serif',D)
   for(let i=0;i<4;i++){
      const k=-390+i*unit
      box(c,-9,k,18,unit,D);box(c,i%2?-9:0,k,9,unit,ivory)
   }
   c.strokeStyle=D;c.lineWidth=1.94;c.strokeRect(-9,-390,18,4*unit)
   for(const z of [-174,361]){
      point(c,0,z,18,red)
      for(const a of [-1,1])point(c,0,z+a*26,6.7,D)
   }
   c.translate(0,100);c.rotate(PI/2*side)
   for(const a of [-1,1])path(c,D,1.9,-216,a*25,216,a*25)
   const text=side<0?'BELLWETHER ISLAND':'LAKE SUPERIOR'
   type(c,text,0,3,404,'34px Graduate,serif',D)
   c.restore()
 }
}
function band(c,text,x,y,r,size,colour,low=false){
 const dir=low?-1:1,chars=Array.from(text.toUpperCase())
 const step=min(size*1.04/r,2.281/max(1,chars.length-1))
 c.save();c.translate(x,y);c.rotate(-dir*(chars.length-1)*step*.5)
 for(const char of chars){
    type(c,char,0,-dir*r,step*r*.967,size+'px Graduate,serif',colour)
    c.rotate(dir*step)
 }
 c.restore()
}
function badge(c,g,d,f,first){
 const {post,mark}=pattern
 const x=(first?-1:1)*post,y=mark
 const name=g.profile?.gear?.crest||g.player?.crest
 const who=Object.hasOwn(legacy,name)?name:'bell'
 const {dark:D,silk:S,light:L}=f
 c.save();c.translate(x,y)
 roundel(c,0,0,radius,D,ivory,4)
 oval(c,0,0,135,S,4)
 roundel(c,0,0,103,ivory,S,4)
 if(first)arms(c,0,0,186,who)
 else seal(c,g,d.mark,0,0,211,f,false)
 const edition=String(d.n).padStart(2,'0')
 const place=legacy[who][0]
 band(c,first?'Bellwether':'Wren Press',0,0,120,21,L)
 band(c,first?place:'Ed. '+edition+'   Day '+d.day,0,0,120,20,L,true)
 for(const sign of [-1,1]){
    point(c,119*sign,0,10,S)
    for(const a of [-1,1])point(c,116*sign,a*22,4,S)
 }
 c.restore()
}
function embroidery(c,g,x,y,scale,f){
 const thread=signature(g.profile?.notes?.stitch)
 if(!thread){
   for(const s of [-1,1])for(let j=-1;j<=1;j++)path(c,f.dark,2,x+s*52,y+j*8,x+s*114,y+j*12)
   seal(c,g,'air',x,y,86,f,false)
   return
 }
 c.save();c.translate(x,y)
 const w=scale/7
 both(c,()=>{
    path(c,red,0,22,-14,64,-19,104,-12,104,19,74,13,25,25)
    for(const n of [84,93])path(c,ivory,3.7,n,-13,n,15)
    for(let j=0;j<6;j++)path(c,red,3.8,104,j*5-10,112+j%2*7,j*6-11)
 })
 box(c,-scale*.56,-scale*.56,scale*1.12,scale*1.12,'#142b38')
 c.setLineDash([3,4]);c.lineWidth=1.82;c.strokeStyle='#f8c778'
 c.strokeRect(-scale*.52,-scale*.52,scale*1.04,scale*1.04)
 c.setLineDash([])
 for(let j=0;j<49;j++){
    const k=+thread[j]
    if(!k)continue
    const x1=(j%7-3)*w,y1=(Math.floor(j/7)-3)*w
    const ink='#'+threads[k].toString(16).padStart(6,'0')
    for(const s of [-1,1])path(c,ink,w*.378,x1-w*.31,y1-s*w*.31,x1+w*.31,y1+s*w*.31)
 }
 c.restore()
}
function tail(c,g,d,f){
 const D=f.dark,S=f.silk,E=f.edge,L=f.light
 box(c,-685,1507,1370,408,D)
 box(c,-681,1512,1362,399,ivory)
 box(c,-675,1518,1350,387,D)
 both(c,()=>{
   for(let j=0;j<16;j++){
      const y=1539+j*17
      path(c,E,2,154,y,668,y)
   }
   for(let j=0;j<5;j++){
      const n=15*j
      path(c,j===4?S:L,0,167+n,1546+18*j,350,1594+18*j,350,1601+18*j,181+n,1558+18*j)
      path(c,j===4?S:L,0,667-n,1546+18*j,494,1594+18*j,494,1601+18*j,653-n,1558+18*j)
   }
   for(let j=0;j<4;j++){
     const x=234+j*34
     point(c,x,1757+j*16,j?6:10,S)
     point(c,834-x,1757+j*16,j?6:10,S)
   }
   path(c,red,0,172,1849,217,1816,650,1816,667,1849,650,1882,217,1882)
   path(c,L,3.5,205,1809,655,1809)
   path(c,L,3.5,205,1889,655,1889)
 })
 badge(c,g,d,f,true);badge(c,g,d,f,false)
 type(c,'Reading Week',-425,1845,394,'61px Yellowtail, cursive',ivory)
 type(c,'Bellwether',425,1845,376,'61px Yellowtail, cursive',ivory)
 // For the person waiting on the opposite shore. A note written here
 // vanishes inside the keel until the recipient opens the dart again.
 path(c,L,0,-114,1522,114,1522,150,1898,-150,1898)
 type(c,'P I L O T',0,1560,175,'24px Graduate,serif',D)
 path(c,red,2,-102,1621,102,1621)
 type(c,'T O',0,1661,178,'24px Graduate,serif',D)
 path(c,red,2,-115,1720,115,1720)
 embroidery(c,g,0,1789,94,f)
 type(c,'If found, relaunch.',0,1870,245,'italic bold 27px Georgia,serif',D)
}
function creases(c,f){
 const D=f.dark
 // Small witness marks instead of cutting lines. On A4 the top edge
 // moves out a little. Fold the real edges to the centre, as illustrated.
 c.save()
 c.globalAlpha=.37
 c.setLineDash([9,10])
 both(c,()=>{
   path(c,ivory,3.5,343,343,571,571)
   path(c,D,1.19,343,343,571,571)
   path(c,ivory,3.1,T*344,344,571,571/T)
   path(c,D,1.48,T*344,344,571,571/T)
 })
 path(c,D,1.66,0,341,0,1488)
 c.restore()
 const x=pattern.slope*peg
 both(c,()=>{
    c.save();c.setLineDash([3,13])
    path(c,ivory,2.12,pattern.slope*321,321,x,peg)
    c.restore()
    roundel(c,x,peg,10.78,red,ivory,3.5)
    roundel(c,x,peg,2.4,ivory)
 })
 // Align the centre of the paper, even on a printer with a wide margin.
 path(c,red,0,-8,78,0,91,8,78)
 path(c,red,0,-8,1921,0,1908,8,1921)
}

// The printer's riddle. Two pieces of brass beside the address only
// form a bell after the keel has disappeared between the wings.
function riddle(c){
 const unit=H*612/(792*2*A),angle=Math.atan(pattern.slope*unit)
 both(c,side=>{
   c.scale(1/unit,1);c.rotate(-angle);c.translate(0,pattern.bell)
   c.beginPath();c.rect(0,-81,70,149);c.clip()
   c.scale(side,1)
   bell(c,0,0,127,'bell')
 })
}
function sheet(ctx,g,d,f,map){
 ctx.save()
 ctx.translate(A,0)
 ctx.lineJoin=ctx.lineCap='round'
 envelope(ctx,f)
 banner(ctx,g,f)
 coast(ctx,g,d,f,map)
 tail(ctx,g,d,f)
 creases(ctx,f)
 riddle(ctx)
 ctx.restore()
}

export function mailer(ctx,g){
 const d=g.wren?.current
 if(!d?.n)return false
 sheet(ctx,g,d,films[d.film]||films[0],g.wren.chart())
 return true
}

export function flightPrint(ctx,g){
 const d=g.wren?.current
 if(!d?.n)return false
 const f=films[d.film]||films[0]
 return thumbnail(ctx,g,pattern,f,(c,map)=>sheet(c,g,d,f,map))
}
