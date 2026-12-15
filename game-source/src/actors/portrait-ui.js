// Portraits use the live character model and outfit cache. A readback only
// happens when the bag opens, changes view, or a new outfit goes on.
import * as T from '../vendor/three.module.js'
import {actor} from '../actors.js'
import {core,pack,head} from './outfits.js'
import {headphones,wear} from '../music/phones.js'
import {memento} from '../life/four-art.js'

export function createPortrait(renderer,npcSeed=null){
 const player=npcSeed==null?actor(0,true):actor(npcSeed,false)
 const scale=player.appearance.scale
 const scene=new T.Scene()
 const key=new T.DirectionalLight(0xffebce,2.46)
 const rim=new T.DirectionalLight(0xffdfa8,1.76)
 scene.add(player.root,key,rim,new T.HemisphereLight(0xe6eeff,0xffd7c8,1.6))
 const camera=new T.PerspectiveCamera(28,1,.02,40)
 const tile=new T.WebGLRenderTarget(1,1,{type:T.UnsignedByteType,colorSpace:T.SRGBColorSpace,minFilter:T.LinearFilter,generateMipmaps:false})
 const clear=new T.Color(),anchor=new T.Vector3(),direction=new T.Vector3()
 let raw=null,phones=null,pin=null
 function draw(canvas,options={},view='front',yaw=0){
   const width=canvas.width|0,height=canvas.height|0
   if(width<=0||height<=0)return false
   const ctx=canvas.getContext('2d')
   if(!ctx)return false
   const back=view==='pack',face=view==='face',knit=view==='knit'
   player.update({mode:'foot',grounded:true,distance:1,outfit:options.outfit,slot:options.slot,role:options.role,crest:options.crest,colours:options.colours,mended:options.mended,badges:options.badges,stitch:options.stitch,
     book:options.book,hasUmbrella:options.hasUmbrella,hasLens:options.hasLens,lookYaw:back?0:.229},0,.38)
   if(options.flower&&!pin)pin=memento({hero:player})
   if(pin)pin.visible=!!options.flower
   if(options.headphones&&!phones){phones=headphones();scene.add(phones)}
   if(phones)phones.visible=!!options.headphones&&wear(phones,player)
   const aspect=width/height
   let theta=Math.PI-.329+yaw,x=0,y=scale*.952,z=0
   // The hip now settles over a different leg from one jacket to the
   // next. Centre a close-up on the actual pins, not the floor origin.
   if(knit){
     const chest=player.bones[core]
     anchor.set(.008,.38,-.158)
     chest.localToWorld(anchor)
     direction.set(0,0,-1).transformDirection(chest.matrixWorld)
     theta=Math.atan2(direction.x,direction.z)-.039+yaw
     x=anchor.x;y=anchor.y;z=anchor.z
   }else if(back||face){
     const target=player.bones[back?pack:head]
     target.getWorldPosition(anchor)
     direction.set(0,0,1).transformDirection(target.matrixWorld)
     if(back){
       theta=.023+Math.atan2(direction.x,direction.z)+yaw
       anchor.addScaledVector(direction,.133)
       x=anchor.x+(options.flower?.021:0)-(options.colours?.017:0);y=anchor.y+.003;z=anchor.z
     }else{
       x=anchor.x;y=anchor.y+.149*scale;z=anchor.z-.049
     }
   }
   const d=knit?Math.max(.553,.393/aspect):back?Math.max(1.09,(options.colours?1.107:options.flower?1.036:.93)/aspect):face?Math.max(1.41,1.02/aspect):Math.max(4.2,1.674/aspect)
   const level=knit?.041:back?.035:face?.013:.061
   camera.aspect=aspect;camera.updateProjectionMatrix()
   camera.position.set(x+d*Math.sin(theta),y+d*level,z+d*Math.cos(theta))
   camera.lookAt(x,y,z)
   key.position.set(Math.sin(theta-.85)*5,6,Math.cos(theta-.85)*5)
   rim.position.set(Math.sin(theta+2.63)*5,4,Math.cos(theta+2.63)*5)
   // Four ordered subpixels for a small portrait. Transparency is
   // reconstructed from coverage so the outline works on dark paper too.
   const ss=Math.max(width,height)<=375?2:1
   const w=width*ss,h=height*ss
   if(raw?.length!==w*h*4)raw=new Uint8Array(w*h*4)
   tile.setSize(w,h)
   const target=renderer.getRenderTarget(),faceId=renderer.getActiveCubeFace()
   const mip=renderer.getActiveMipmapLevel(),alpha=renderer.getClearAlpha()
   const auto=renderer.autoClear
   renderer.getClearColor(clear)
   try{
     renderer.autoClear=true
     renderer.setClearColor(0x000000,0)
     renderer.setRenderTarget(tile)
     renderer.clear()
     renderer.render(scene,camera)
     renderer.readRenderTargetPixels(tile,0,0,w,h,raw)
   }finally{
     renderer.setRenderTarget(target,faceId,mip)
     renderer.setClearColor(clear,alpha)
     renderer.autoClear=auto
   }
   const bitmap=ctx.createImageData(width,height),data=bitmap.data
   if(ss===1){
     for(let i=0;i<h;i++)data.set(raw.subarray((h-1-i)*w*4,(h-i)*w*4),i*w*4)
   }else{
     const span=w*4
     for(let y=0,i=0;y<height;y++){
       for(let x=0,a=(h-2-y*2)*span;x<width;x++,a+=8,i+=4){
         const b=a+span
         const weight=raw[a+3]+raw[a+7]+raw[b+3]+raw[b+7]
         if(!weight)continue
         for(let c=0;c<3;c++)data[i+c]=(raw[a+c]+raw[a+4+c]+raw[b+c]+raw[b+4+c])*255/weight
         data[i+3]=weight*.25
       }
     }
   }
   ctx.putImageData(bitmap,0,0)
   return true
 }
 function dispose(){
   raw=null
   pin?.geometry?.dispose()
   pin?.material?.dispose()
   tile.dispose()
   player.dispose()
 }
 return {draw,dispose}
}
