// Lettering and stamped bags. A single little printer's sheet covers
// the hull, funnel, mail room, labels, letters and engraved bell plate.
import * as T from '../../vendor/three.module.js'
import {PI,TAU,sin,cos,rng,mix,Boards,painted,aged,ink as C} from './foundry.js'
import {deck} from './lines.js'

const stock={
  broadside:[0,0,1024,124],stern:[0,127,511,211],brass:[0,342,247,166],
  letter:[250,342,262,166],crest:[517,129,271,258],post:[791,129,227,258],store:[516,391,503,117]
}
function uv(key,a=0,b=1){
 const [x,y,w,h]=stock[key]
 return [(x+2+(w-4)*a)/1024,1-(y+h-2)/512,(x+2+(w-4)*b)/1024,1-(y+2)/512]
}
function livery(){
 const map=painted(1024,512,(c,w,h)=>{
   const cream='#ffefbf',gold='#ffcd6f',pumpkin='#d7532a',pine='#1b4541',ash='#472b24',ink='#263437',red='#aa331f'
   const rand=rng('31 October 1912')
   function line(points,col,l=3){
     c.beginPath()
     for(const [x,y] of points)c.lineTo(x,y)
     c.strokeStyle=col;c.lineWidth=l;c.stroke()
   }
   function fill(points,col){
     c.beginPath()
     for(const [x,y] of points)c.lineTo(x,y)
     c.closePath();c.fillStyle=col;c.fill()
   }
   function circle(x,y,r,col){
     c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
   }
   function type(str,x,y,sz,col,maxW,bold='900',face='Georgia,serif'){
     c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
     c.font=bold+' '+sz+'px '+face
     c.fillText(str,x,y,maxW)
   }
   function frame(W,H,col,rim){
     c.fillStyle=col;c.fillRect(0,0,W,H)
     c.strokeStyle=rim;c.lineWidth=4;c.strokeRect(8,8,W-16,H-16)
     for(const x of [17,W-17])for(const y of [17,H-17]){
       circle(x,y,5,ink);circle(x-1,y-1,4,gold)
     }
   }
   function leaf(x,y,f,color){
     c.save();c.translate(x,y);c.scale(f,f)
     fill([[1,29],[-2,29],[-1,15],[-18,18],[-16,13],[-32,2],[-27,-1],[-30,-11],[-20,-9],[-16,-15],[-8,-7],[-12,-24],[-6,-20],[0,-32],[6,-20],[12,-24],[8,-7],[16,-15],[20,-9],[30,-11],[27,-1],[32,2],[16,13],[18,18],[1,15]],color)
     c.restore()
   }
   function badge(l,r){
     for(const side of [-1,1]){
       c.save();c.translate(side>0?r:l,62);c.scale(side,1)
       fill([[42,-9],[78,0],[42,9],[51,0]],gold)
       leaf(0,0,1.17,pumpkin)
       c.restore()
     }
   }
   for(const [key,[x,y,W,H]] of Object.entries(stock)){
      c.save();c.translate(x,y);c.beginPath();c.rect(0,0,W,H);c.clip()
      if(key==='broadside'){
         frame(W,H,pine,gold)
         badge(111,913)
         type('S.S.  POSTSCRIPT',514,73,82,ink,694)
         type('S.S.  POSTSCRIPT',512,68,82,cream,694)
      }else if(key==='stern'){
         frame(W,H,'#192a32',gold)
         type('POSTSCRIPT',256,58,67,cream,445)
         type('B E L L W E T H E R',256,126,39,gold,392)
         line([[76,167],[182,167]],cream,2)
         line([[330,167],[437,167]],cream,2)
         type('1912',256,171,41,cream,177)
      }else if(key==='letter'){
         frame(W,H,'#ffefba','#ddac6a')
         line([[0,0],[129,99],[261,1]],'#805835',5)
         line([[0,165],[105,82]],'#a88756');line([[261,165],[154,82]],'#a88756')
         circle(130,93,24,red);leaf(130,93,.54,gold)
      }else if(key==='brass'){
         const gradient=c.createLinearGradient(0,0,0,H)
         gradient.addColorStop(0,'#935e2d');gradient.addColorStop(.3,'#ebc969');gradient.addColorStop(.92,'#c48e40');gradient.addColorStop(1,'#93642b')
         frame(W,H,gradient,ash)
         type('P.S.',125,86,104,gold,196,'italic 700')
         type('P.S.',122,83,104,ash,196,'italic 700')
         for(let j=0;j<59;j++){
            const x=rand()*W,y=rand()*H
            line([[x,y],[x+21,y-6*rand()]],'rgba(255,216,144,.49)',.7)
         }
      }else if(key==='crest'||key==='post'){
         c.translate(W*.5,H*.5)
         if(key==='post')c.scale(.793,.83)
         circle(0,0,124,key==='post'?red:pine);circle(0,0,112,gold)
         circle(0,0,106,key==='post'?red:pine)
         type('B.P.CO.',0,-61,39,cream,158,'bold')
         for(const s of [-1,1]){
            c.save();c.scale(s,1)
            for(let i=0;i<3;i++)fill([[39,-22+i*18],[96-i*9,-25+i*18],[84-i*9,-11+i*18],[39,-9+i*18]],gold)
            c.restore()
         }
         c.fillStyle=cream;c.fillRect(-48,-32,96,68)
         line([[-48,-30],[0,4],[48,-30]],red,4)
         leaf(0,2,.621,red)
         type('1912',0,66,41,gold,131)
      }else if(key==='store'){
         frame(W,H,red,gold)
         type('L A K E   M A I L',247,67,68,cream,435)
      }
      c.restore()
      c.save();c.beginPath();c.rect(x,y,W,H);c.clip();c.globalCompositeOperation='source-atop'
      for(let j=0;j<W*H*.00167;j++){
         c.fillStyle=rand()<.46?'rgba(255,241,159,.25)':'rgba(37,56,32,.21)'
         c.fillRect(x+rand()*W,y+rand()*H,1+rand()*4,.86+rand()*2)
      }
      c.restore()
   }
 })
 return new T.MeshLambertMaterial({map,alphaTest:.47,emissiveMap:map,emissive:0x7a5f41,vertexColors:true,side:T.DoubleSide})
}

function registration(a,b,print){
 for(const s of [-1,1]){
   // Broadside clear of the deepest scuttle and lighter tone of the sheer.
   b.rect(-7.41,-1.552,s*3.178,4.963,.626,.088,C.rose)
   print.panel(-7.41,-1.552,s*3.229,4.901,.585,s>0?0:PI,0xffffff,uv('broadside'))
   // The boarding side of the pilot salon and the smoke stack.
   print.panel(5.423,2.418,s*2.177,2.79,.25,s>0?0:PI,0xffffff,uv('broadside'))
   b.rect(-8.941,.461,s*1.458,1.603,.384,.049,C.coal)
   print.panel(-8.941,.461,s*1.486,1.568,.347,s>0?0:PI,0xffffff,uv('store'))
   for(let j=0;j<16;j++){
     const curve=(i,y)=>[-1.6+.779*sin((i/16-.5)*1.79)*s,y,.779*cos((i/16-.5)*1.79)*s]
     print.quad(curve(j,2.207),curve(j+1,2.207),curve(j+1,3.569),curve(j,3.569),0xffffff,uv('crest',j/16,(j+1)/16))
   }
   print.panel(12+.11*s,.458,0,.54,.291,s*PI/2,0xffffff,uv('brass'))
 }
 b.rect(12,.455,0,.213,.329,1.145,C.rose)
 b.rect(12,.285,0,.267,.052,1.32,C.coal)
 b.rect(-16.034,-1.005,0,.109,1.052,2.582,C.pine)
 print.panel(-16.099,-1.005,0,2.524,1.012,-PI/2,0xffffff,uv('stern'))
 print.panel(-10.898,.792,0,1.75,.379,-PI/2,0xffffff,uv('store'))
 // A cast scroll along the break in the bow plating.
 for(const s of [-1,1]){
    a.pipe([[13.127,-.552,1.56*s],[13.577,-.519,1.375*s],[14.022,-.602,1.17*s],[14.613,-.639,.905*s],[14.824,-.541,.814*s],[14.739,-.431,.861*s],[14.617,-.484,.915*s]],.033,C.gold,6)
 }
}
function mailBags(a,b,print){
 function sack(x,y,z,r,h,turn,colour){
   const n=12
   a.section(x,y,z,colour,[[0,0,0],[.015,r*.884,r*.854],[.11*h,r*1.051,r*.909],[.442*h,r,r*.89],
      [.687*h,r*.821,r*.795,0,r*.107],[.852*h,r*.366,r*.349,0,r*.191],
      [.946*h,r*.562,r*.579,.009,r*.295],[h,r*.534,r*.516,.009,r*.365],
      [h*.972,0,0,.017,r*.394,.53]],n,3.67)
   a.collar(x+r*.192,y+.844*h,z,r*.428,.022,C.copper,9)
   const sx=sin(turn),cz=cos(turn)
   a.pipe([[x+.176*r,y+.846*h,z],[x+.179*r+.631*r*sx,y+.724*h,z+r*.687*cz],[x+r*sx,y+.623*h,z+r*cz]],.013,C.rose,5)
   print.panel(x+r*.046,y+.431*h,z+(cz>0?.897:-.899)*r,1.046*r,.517*h,cz>0?0:PI,0xffffff,uv('post'))
 }
 function box(x,y,z,w,d,h){
   b.rect(x,y+h*.499,z,w,h,d,C.soil)
   for(let i=0;i<4;i++){
      const u=x+(i-1.5)*w*.25
      b.rect(u,y+h+.02,z,w*.236,.045,d,i%2?C.edge:C.pine)
      for(const s of [-1,1])b.rect(u,y+h*.5,z+d*.513*s,w*.239,h,.054,i%2?C.pine:C.edge)
   }
   for(const s of [-1,1])for(const t of [-1,1]){
      b.rect(x+w*.46*s,y+h*.495,z+t*d*.559,w*.092,h,.051,C.patina)
      b.rect(x+w*.523*s,y+h*(.5+t*.375),z,.05,.104,d+.034,C.edge)
   }
   for(const s of [-1,1])b.rect(x+w*.343*s,y+h+.049,z,.059,.036,d+.008,C.patina)
 }
 function letter(x,y,z,r,angle){
   const pt=(s,t)=>[x+r*(s*cos(angle)+t*.629*sin(angle)),y,z+r*(t*.629*cos(angle)-s*sin(angle))]
   print.quad(pt(-1,1),pt(1,1),pt(1,-1),pt(-1,-1),0xffffff,uv('letter'))
 }
 box(-11.927,.139,1.601,.711,.686,.676)
 box(-11.953,.144,2.424,.737,.736,.471)
 sack(-11.883,.884,1.595,.247,.502,.45,C.cream)
 for(let i=0;i<3;i++){
   sack(-6.248-.63*i,2.194,.343,.284,.711-.04*i,.476,i===1?C.cream:C.rope)
   sack(-6.362-.579*i,2.194,-.344,.291,.656+.037*i,2.78,i!==1?C.cream:C.rope)
 }
 sack(-11.547,.385,-.074,.314,.757,-2.93,C.pine)
 sack(-12.195,.398,-.222,.29,.616,-.374,C.cream)
 sack(-11.834,.381,.476,.342,.711,.659,C.rope)
 box(-4.589,.056,1.996,.913,.74,.588)
 box(-4.265,.056,1.114,.76,.823,.411)
 sack(-4.318,.537,1.112,.263,.525,.155,C.cream)
 sack(9.706,deck(9.706),1.234,.319,.734,-2.945,C.cream)
 sack(9.897,deck(9.897),1.879,.261,.588,-1.365,C.rope)
 box(10.586,deck(10.586),1.523,.681,.707,.499)
 letter(10.596,deck(10.586)+.556,1.39,.157,.22)
 letter(10.662,deck(10.586)+.56,1.57,.142,-.44)
 for(const [x,z,u] of [[12.424,.799,.425],[12.808,.494,-.511],[13.115,.769,.184],[10.114,.744,-.43],[11.514,-1.07,.963]]){
    letter(x,deck(x)+.019,z,.161,u)
 }
}
export function postal(root,Y){
 const {a,b,finish}=Y.batch('Mail boat'),print=new Boards()
 registration(a,b,print)
 mailBags(a,b,print)
 finish()
 const mesh=aged(print.mesh('Last post',livery()))
 root.add(mesh)
}
