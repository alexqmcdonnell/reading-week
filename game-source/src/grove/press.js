// Optional print run for small devices. The same original engravings
// in leafprint.js, arbor.js and wildflowers.js are available at runtime
// if the preprinted pages cannot be decoded before the trees go in.
import * as T from '../vendor/three.module.js'
const printed={}
let pending
async function page(name,w,h){
 try{
   const image=new Image()
   image.decoding='async'
   image.src='./grove/'+name+'.webp'
   await image.decode()
   if(image.width!==w||image.height!==h)return false
   const map=new T.Texture(image)
   map.flipY=false;map.premultiplyAlpha=true
   if(name==='meadow')map.colorSpace=T.SRGBColorSpace
   map.needsUpdate=true
   printed[name]=map
   return true
 }catch{return false}
}
export function preloadGrove(quality){
 if(quality!==0||globalThis.__bellwetherUnit||typeof Image==='undefined')return Promise.resolve(false)
 return pending||=Promise.all([page('leaf',640,640),page('crown',151,604),page('meadow',512,768)]).then(ok=>ok.every(Boolean))
}
export function impression(name){return printed[name]}
