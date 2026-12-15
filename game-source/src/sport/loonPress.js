// Painted by students on a wooden door. The letterpress type rides
// over the same scoring lines and shoelaces as the ball on the grass.
import * as T from '../vendor/three.module.js'
import {forest,cedar,tan,linen,arms,bell} from '../college/arms.js'
import {plot,lateType} from '../college/typecase.js'
import {line,oval,text,fill,box,leaf} from '../commons/press.js'
const red='#9f3d1d',black='#151e21',gold='#ffbe32'
export function mark(c,x,y,h){
 c.save()
 c.translate(x,y);c.rotate(-.591);c.scale(h/64,h/64)
 c.beginPath();c.moveTo(-51,0)
 c.bezierCurveTo(-26,-38,28,-38,51,0)
 c.bezierCurveTo(28,38,-26,38,-51,0)
 c.fillStyle=red;c.fill();c.strokeStyle=linen;c.lineWidth=2.21;c.stroke();c.save();c.clip()
 line(c,cedar,1.82,-51,1,-21,7,18,7,51,1)
 for(const s of [-1,1])line(c,linen,6.13,s*28,-25,s*34,0,s*27,21)
 line(c,tan,3,-19,-5,-4,-7,4,-7,19,-5)
 for(let k=-2;k<=2;k++)line(c,linen,3.4,k*6,-11,k*6,-1)
 c.restore()
 c.restore()
}
function poster(c){
 c.save()
 fill(c,forest,0,0,640,294)
 for(let j=0;j<139;j++)fill(c,j%3?'#103c2e':'#16432e',0,j*2.146,644,.814)
 box(c,tan,4,4,632,286)
 box(c,tan,13,13,614,268)
 for(const x of [8.5,631.5])for(const y of [8.5,285.5])oval(c,linen,x,y,3.322)
 plot(c,'WEST FIELD',320,40,258,18,tan,cedar,forest,'slab',5.17)
 for(const s of [-1,1])line(c,tan,2,320+154*s,40,320+261*s,40)
 arms(c,91,147,139,'sport')
 c.save();c.translate(361,139);c.rotate(-.058)
 text(c,'Third',-109,-37,87,cedar,152,'Yellowtail,serif','400')
 text(c,'Third',-109,-43,87,linen,152,'Yellowtail,serif','400')
 text(c,'&',21,-29,70,tan,63,'Alfa,serif','400')
 plot(c,'LOON',44,31,273,58,cedar,tan,forest,'block',4.26)
 plot(c,'LOON',43,25,273,58,linen,tan,forest,'race',4.26)
 mark(c,112,-45,62)
 c.restore()
 fill(c,tan,22,226,596,45)
 plot(c,'FLAG FOOTBALL',320,248,367,26,cedar,forest,tan,'slab')
 leaf(c,82,248,.496,red,.27);leaf(c,558,248,.496,red,-.27)
 c.restore()
}
export function postMark(f,u,v){
 const a=document.createElement('canvas')
 const canvas=f.g.quality===0?.6875:1
 a.width=640*canvas;a.height=294*canvas
 const c=a.getContext('2d')
 c.scale(canvas,canvas);poster(c)
 const tex=new T.CanvasTexture(a)
 tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace
 lateType(()=>{poster(c);tex.needsUpdate=true})
 const plate=new T.PlaneGeometry(2.296,1.032)
 const matte=new T.MeshLambertMaterial({map:tex,emissiveMap:tex,emissive:0x858585})
 for(const s of [-1,1]){
   const face=new T.Mesh(plate,matte)
   face.name='Field house · Third & Loon'
   f.xyz(u,1.508,v,face.position)
   face.position.z+=.364+.058*s;face.rotation.y=s===1?0:Math.PI
   f.g.scene.add(face)
 }
}
export function lettering(c,points,dist,seq,now,digits){
 fill(c,forest,0,0,768,240)
 box(c,tan,7,7,754,226)
 box(c,tan,14,14,740,212)
 const [tries,phase]=seq
 const label=(v,x,y,width,h,col=linen)=>plot(c,v,x,y,width,h,col,tan,cedar,'slab',3.4)
 const status=phase==='convert'?'CONVERT':phase==='goal'?'FIELD GOAL':phase==='six'?'TOUCHDOWN':phase==='single'?'ROUGE':''
 if(now){
    const left=status?'LOONS':'DOWN',right=status?'YARDS':'TO GO'
    label(left,139,48,167,29)
    label(right,629,48,173,29)
    for(const x of [139,629]){
       fill(c,black,x-99,73,198,138)
       digits(c,x,143,x===139?(status?points:tries):dist,x===139?gold:linen)
    }
    bell(c,384,90,101,'sport')
    label(status||'WEST FIELD',384,182,231,32)
 }else{
    arms(c,104,121,166,'sport')
    plot(c,'LOONS',384,89,344,79,linen,tan,forest,'race',4.61)
    label('WEST FIELD',384,174,328,31,tan)
    if(points){
       label('BEST',641,59,153,24)
       fill(c,black,558,78,166,122)
       c.save();c.translate(641,139);c.scale(.87,.87)
       digits(c,0,0,points,gold)
       c.restore()
    }else mark(c,656,118,89)
 }
}
