import {ink,lake,red,here,words,paint,line,oval,maple} from '../playbook/ink.js'
import {arms,forest,tan,linen} from '../college/arms.js'
import {drawing} from './rotoscope.js'
const {round,floor,min,max}=Math
// Letter stock. At "Fit to page" the same run will fit A4. A single
// impression, no substituted fonts or remote resources in the PDF.
export function printSheet(canvas,title='Loose Leaf'){
 const {width:w,height:h}=canvas
 const jpeg=canvas.toDataURL('image/jpeg',.95)
 if(!jpeg.startsWith('data:image/jpeg;base64,'))throw Error('No impression')
 const raw=atob(jpeg.slice(jpeg.indexOf(',')+1)),photo=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)photo[i]=raw.charCodeAt(i)
 const at=[],objects=[],encode=new TextEncoder()
 let byte=0
 function add(it){
   const a=typeof it==='string'?encode.encode(it):it
   objects.push(a);byte+=a.length
 }
 function obj(body,stream){
    at.push(byte)
    add(at.length+' 0 obj\n<< '+body)
    if(stream){
       add(' /Length '+stream.length+' >>\nstream\n');add(stream)
       add('\nendstream')
    }else add(' >>')
    add('\nendobj\n')
 }
 add('%PDF-1.4\n%');add(new Uint8Array([172,168,233,252,10]))
 obj('/Type /Catalog /Pages 2 0 R /ViewerPreferences << /DisplayDocTitle true >>')
 obj('/Type /Pages /Kids [3 0 R] /Count 1')
 obj('/Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /XObject << /Plate 5 0 R >> >> /Contents 4 0 R')
 obj('',encode.encode('q 612 0 0 792 0 0 cm /Plate Do Q'))
 obj('/Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /BitsPerComponent 8 /ColorSpace /DeviceRGB /Filter /DCTDecode',photo)
 obj('/Title ('+title.replace(/[^ A-Za-z0-9.-]/g,'')+') /Creator (Wren Press, Bellwether University)')
 const length=at.length+1,xref=byte
 add('xref\n0 '+length+'\n0000000000 65535 f \n')
 for(const pos of at)add(String(pos).padStart(10,'0')+' 00000 n \n')
 add('trailer\n<< /Size '+length+' /Root 1 0 R /Info 6 0 R >>\nstartxref\n'+xref+'\n%%EOF\n')
 return new Blob(objects,{type:'application/pdf'})
}
function caption(c){
 c.save();c.translate(80,92)
 arms(c,30,0,74,'art')
 words(c,'LOOSE LEAF',81,-19,43,forest,381)
 words(c,'FOLDING PICTURES',502,-24,16,red,299)
 words(c,'HUNTSMAN FILM SOCIETY',502,5,16,ink,327)
 c.restore()
}
function cover(c,d){
 c.save();c.translate(68,0)
 c.fillStyle=forest;c.fillRect(0,0,390,235)
 c.strokeStyle=tan;c.lineWidth=2;c.strokeRect(7,7,376,221)
 c.strokeRect(12,12,366,211)
 maple(c,222,35,1.29,0,tan)
 for(const x of [0,159])line(c,tan,2,79+x,34,197+x,34)
 words(c,'READING WEEK',220,61,25,linen,255,.5)
 words(c,'THE LONG JUMP',220,108,15,tan,231,.5)
 line(c,tan,2,91,142,354,142)
 arms(c,57,113,72,'pedal')
 words(c,(d/10).toFixed(1)+' M',220,162,28,linen,242,.5)
 c.restore()
}
// Twenty leaves on one home-printed page. Short takes get in-betweens
// rather than identical copies. The long ones keep their first & last.
function cut(film,n){
 const grid=film.frames
 const frames=Array.from({length:n},(_,j)=>{
    const x=(grid.length-1)*j/(n-1),k=floor(x),a=grid[k],b=grid[k+1]||a
    const blend=(v,w)=>v+(w-v)*(x-k)
    const points=a.points.map((p,i)=>p.map((q,l)=>blend(q,b.points[i][l])))
    return {h:blend(a.h,b.h),points}
 })
 return {...film,frames}
}
export function tear(c,film){
 const x0=85,y0=145,W=458,H=235
 const length=20,show=cut(film,length)
 c.save()
 c.scale(c.canvas.width/1545,c.canvas.height/2000)
 c.lineCap=c.lineJoin='round'
 c.fillStyle='white';c.fillRect(0,0,1545,2000)
 caption(c)
 words(c,'CUT ON THE DOTTED LINES',1460,72,15.1,red,506,1)
 words(c,'STACK IN ORDER. CLIP THE SPINE. FLICK!',1460,102,14.1,ink,550,1)
 for(let i=0;i<=length;i++){
    c.save()
    c.translate(x0+(i%3)*W,y0+floor(i/3)*H)
    c.fillStyle=i?'#f1e2bc':forest
    c.fillRect(0,0,W,H)
    c.fillStyle=i?'#a48850':tan
    for(const y of [31,170])c.fillRect(28,y,3,36)
    c.fillStyle=i?'#ceb278':tan
    c.fillRect(61,0,1.5,H)
    words(c,String(i).padStart(2,'0'),30,H/2-7,15.1,i?forest:tan,40,.5)
    if(i){
       c.translate(68,0)
       drawing(c,(i-.5)/length,390,H,show)
    }else cover(c,film.d)
    c.restore()
 }
 // At 180 dpi a hairline is lost against pale paper. White keyline
 // and three-point dash stay legible even on the green title cover.
 for(let k=0;k<2;k++){
   c.setLineDash(k?[6,6]:[])
   const a=k?'#694d35':'#fffbf3',w=k?1.8:3.65
   for(let i=0;i<=3;i++)line(c,a,w,x0+W*i,y0-7,x0+W*i,y0+7*H+7)
   for(let j=0;j<=7;j++)line(c,a,w,x0-7,y0+H*j,x0+W*3+7,y0+H*j)
 }
 c.setLineDash([])
 // A second little scene in the offcuts. Set the left edge of the
 // stack over the ruled example to check that the grip clears the art.
 const y=1856
 function leaf(x,v,angle){
   here(c,x,v,angle)
   paint(c,'#fff2cf',forest,2.6,-41,-25,41,-25,41,25,-41,25)
   line(c,lake,2,-27,-24,-27,24)
   maple(c,8,1,.88,.11)
   c.restore()
 }
 for(let i=4;i>=0;i--){
   leaf(173,y+i*4,-.09)
   leaf(475,y+i*5,0)
   leaf(768,y+i*3,-.115*i)
 }
 for(const x of [272,566]){
   line(c,red,3.8,x,y+6,[x+42,y-7,x+95,y+4])
   line(c,red,3.8,x+84,y-5,x+95,y+4,x+80,y+11)
 }
 line(c,ink,8,437,y-17,443,y-17,443,y+19,437,y+19)
 line(c,ink,8,727,y-20,733,y-20,733,y+18,727,y+18)
 for(let k=0;k<3;k++)line(c,red,3,839,y-23+k*18,853,y-30+k*25)
 words(c,'BELLWETHER UNIVERSITY',1460,1835,18,forest,450,1)
 words(c,'WREN PRESS   .   LAKE SUPERIOR',1460,1871,14.5,lake,441,1)
 c.restore()
}
