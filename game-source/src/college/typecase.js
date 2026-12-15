// Student sign shop. A pantograph traces an old set of centre lines.
// The stencil maker lifts at crossings, the neon bender takes a rounder
// turn, and a flat brush leaves feet at the tips. In 14-unit cap heights.
const letters={
 A:[9,'0 14 4.35 0 4.65 0 9 14 M 1.9 8.6 7.1 8.6'],
 B:[8,'0 14 0 0 4.3 0 Q 7.5 0 7.5 3.47 Q 7.5 6.72 3.9 6.72 L 0 6.72 M 3.9 6.72 Q 8 6.72 8 10.36 Q 8 14 4.32 14 L 0 14'],
 C:[8,'8 3.3 Q 7.3 0 4.1 0 Q 0 0 0 4 L 0 10 Q 0 14 4.1 14 Q 7.3 14 8 10.7'],
 D:[8,'0 14 0 0 3.4 0 Q 8 0 8 4.5 L 8 9.5 Q 8 14 3.4 14 L 0 14'],
 E:[7,'7 0 0 0 0 14 7 14 M 0 7 5.145 7'],
 F:[7,'7 0 0 0 0 14 M 0 6.75 5.21 6.75'],
 G:[8.3,'8.1 3.42 Q 7 0 4.1 0 Q 0 0 0 4 L 0 10 Q 0 14 4.1 14 Q 6.8 14 8.3 12 L 8.3 7.64 4.45 7.64'],
 H:[8,'0 0 0 14 M 0 7 8 7 M 8 0 8 14'],
 I:[3.4,'0 0 3.4 0 M 1.7 0 1.7 14 M 0 14 3.4 14'],
 J:[7.5,'7.5 0 7.5 10 Q 7.5 14 3.59 14 Q 0 14 0 10.7 M 4 0 7.5 0'],
 K:[8,'0 0 0 14 M 7.9 0 0 8.6 M 3.16 5.16 8 14'],
 L:[7,'0 0 0 14 7 14'],
 M:[10,'0 14 0 0 5 9.36 10 0 10 14'],
 N:[8,'0 14 0 0 8 14 8 0'],
 O:[8.4,'0 4.36 Q 0 0 4.2 0 Q 8.4 0 8.4 4.36 L 8.4 9.64 Q 8.4 14 4.2 14 Q 0 14 0 9.64 L 0 4.36'],
 P:[7.6,'0 14 0 0 3.75 0 Q 7.6 0 7.6 4 Q 7.6 7.91 3.75 7.91 L 0 7.91'],
 Q:[8.4,'0 4.36 Q 0 0 4.2 0 Q 8.4 0 8.4 4.36 L 8.4 9.64 Q 8.4 14 4.2 14 Q 0 14 0 9.64 L 0 4.36 M 5.2 10.7 9.19 15.174'],
 R:[8.05,'0 14 0 0 3.81 0 Q 7.6 0 7.6 3.79 Q 7.6 7.24 3.81 7.24 L 0 7.24 M 3.81 7.24 8.05 14'],
 S:[8,'7.7 2.44 Q 6.7 0 4.08 0 Q .47 0 .47 3.47 Q .47 5.56 4.2 6.79 Q 8 8.1 8 10.54 Q 8 14 4.16 14 Q 1.15 14 0 11.36'],
 T:[8,'0 0 8 0 M 4 0 4 14'],
 U:[8,'0 0 0 10.1 Q 0 14 4 14 Q 8 14 8 10.1 L 8 0'],
 V:[9,'0 0 4.39 14 4.61 14 9 0'],
 W:[12,'0 0 2.7 14 6 4.48 9.3 14 12 0'],
 X:[8.6,'0 0 8.6 14 M 8.6 0 0 14'],
 Y:[9,'0 0 4.5 7.41 9 0 M 4.5 7.41 4.5 14'],
 Z:[8,'0 0 8 0 0 14 8 14'],
 ' ':[4.1,'']
}
// Narrow pockets for the brass feet of a few letters.
const kern=new Set(['AT','AY','AV','AW','VA','WA','TA','TT','TO','LT','LY','TY','FA','PA','TE','YA','RA'])
const feet={
 A:[0,14,9,14],B:[0,0,0,14],D:[0,0,0,14],F:[0,14],H:[0,0,8,0,0,14,8,14],J:[7.5,0],
 K:[0,0,0,14,8,14,8,0],L:[0,0],M:[0,14,10,14],N:[0,14,8,0],P:[0,14],
 R:[0,0,0,14,8,14],T:[4,14],U:[0,0,8,0],V:[0,0,9,0],W:[0,0,12,0],
 X:[0,0,8.6,0,0,14,8.6,14],Y:[0,0,9,0,4.5,14]
}
for(const key in letters)letters[key][1]=letters[key][1].split(' ').map(v=>isNaN(+v)?v:+v)
function glyph(c,key,x,style){
 if(key===' ')return
 const p=letters[key][1],tight=style==='wire',stone=style==='block'
 const lift=y=>tight&&y>5&&y<10?y+.92:y
 const foot=feet[key]
 c.moveTo(x+p[0],lift(p[1]))
 for(let j=2;j<p.length;){
   let n=p[j++]
   if(n==='M')c.moveTo(x+p[j++],lift(p[j++]))
   else if(n==='Q'){
     const a=p[j++],b=lift(p[j++]),u=x+p[j++],v=lift(p[j++])
     if(stone){
       c.lineTo(x+a,b+(v-b)*.719)
       c.lineTo(u,v)
     }else c.quadraticCurveTo(x+a,b,u,v)
   }else{
     if(n==='L')n=p[j++]
     c.lineTo(x+n,lift(p[j++]))
   }
 }
 if(foot&&style==='slab')for(let i=0;i<foot.length;i+=2){
    const u=x+foot[i],v=foot[i+1]
    c.moveTo(u-1.14,v);c.lineTo(u+1.14,v)
 }
}
// Multiple passes use the same physical template. The unpainted middle
// of the neon face lets the warm filament show through at dusk.
export function plot(c,value,x,y,w,h,fg,accent,bg,style='wire',track=4.2){
 const key=value.toUpperCase(),at=[]
 let width=0
 for(let i=0;i<key.length;i++){
   if(!letters[key[i]])return false
   if(i)width+=track-(kern.has(key.substring(i-1,i+1))?.84:0)
   at.push(width);width+=letters[key[i]][0]
 }
 c.save()
 c.translate(x,y);c.scale(w/(width+4),h/17)
 if(style==='race')c.transform(1,0,-.216,1,0,0)
 c.translate(-width*.5,-7)
 c.lineJoin=style==='block'||style==='slab'?'bevel':'round'
 c.lineCap=style==='wire'?'round':'square'
 c.beginPath()
 for(let i=0;i<at.length;i++)glyph(c,key[i],at[i],style)
 const lay=(r,col)=>{c.strokeStyle=col;c.lineWidth=r;c.stroke()}
 if(style==='wire'){
   lay(3.14,accent);lay(2.046,bg);lay(.99,fg)
 }else if(style==='light'){
   lay(3.48,accent);lay(1.855,fg)
 }else if(style==='race'){
   lay(3.186,accent);lay(2.16,fg)
 }else lay(style==='slab'?1.932:2.474,fg)
 c.restore()
 return true
}

// On a slow connection the player can start while the type is still
// in transit. Press a clean copy once it arrives, at the identical UVs.
export function lateType(repaint){
 const fonts=globalThis.document?.fonts
 if(fonts?.status!=='loading'||!fonts.ready||!fonts.check)return
 const pending=['16px Graduate','16px Yellowtail','16px Alfa'].filter(key=>!fonts.check(key))
 if(pending.length)fonts.ready.then(()=>{if(pending.some(key=>fonts.check(key)))repaint()})
}
