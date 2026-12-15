// A small piece of theatre for the playable objects. Keep their real
// perspective, lighting, depth and input coordinates. As the lens comes in
// over the counter, cut away nearby furniture, then expose the work itself
// on fresh depth. A moving hand, a rack or a passerby cannot hide a clue.
// This is attached to the activity so even cancellation during a zoom
// cannot affect free play, photographs or a second activity.
import {Scene} from './vendor/three.module.js'
import {smooth} from './shore.js'

export function uncover(g,object,depth,amount=1){
 const a=g.activity
 if(!a||!a.tabletop)return
 const focus=a.worklight??={}
 focus.object=object
 focus.cut=depth*smooth(.37,1,amount)
 focus.active=amount>.74
}

// Several closeups offset the lens for thumbs. Shift only the depth
// mapping. Rebuilding the whole projection here would move the art away
// from the raycaster in those games.
function depth(c,near){
 const m=c.projectionMatrix,far=c.far
 c.near=near
 m.elements[10]=-(far+near)/(far-near)
 m.elements[14]=-2*far*near/(far-near)
 c.projectionMatrixInverse.copy(m).invert()
}
export function expose(g,focus){
 const {renderer:r,scene,camera:c}=g
 const part=focus.object,show=focus.active&&part?.parent&&part.visible
 const saved=c.near,auto=r.autoClear
 try{
   if(show)part.visible=false
   if(focus.cut>saved)depth(c,focus.cut)
   r.render(scene,c)
   if(!show)return
   part.visible=true
   depth(c,saved)
   const stage=g.worklight??=new Scene()
   // Borrow references for the draw only, without reparenting anything.
   stage.matrixWorldAutoUpdate=false
   stage.fog=scene.fog
   const cast=stage.children
   for(const child of scene.children)if(child.isLight)cast.push(child)
   part.updateWorldMatrix(true,true)
   cast.push(part)
   r.autoClear=false
   r.clearDepth()
   r.render(stage,c)
 }finally{
   if(show)part.visible=true
   if(g.worklight)g.worklight.children.length=0
   if(c.near!==saved)depth(c,saved)
   r.autoClear=auto
 }
}
