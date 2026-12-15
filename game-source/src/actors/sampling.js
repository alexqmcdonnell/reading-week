// The distant cast walks every frame but receives a new pose only every
// few frames. Bake that pose in mesh-local space once per sample. Root
// motion then needs just the ordinary model matrix, with no joint texture
// upload until the next sample. All our joints are siblings, bound at the
// origin, so the local joint transforms are the exact skinning palette.
import * as T from '../vendor/three.module.js'

function stage(){
 // The actor mesh is rigidly attached to the character's root. Bone
 // getWorldPosition() still walks its parents via updateWorldMatrix().
 this.matrixWorld.copy(this.parent?.matrixWorld||this.matrix)
}
function send(){
 if(!this.dirty)return
 const {bones,boneMatrices,boneTexture}=this
 for(let i=0;i<bones.length;i++){
   const b=bones[i]
   b.matrix.compose(b.position,b.quaternion,b.scale)
   b.matrix.toArray(boneMatrices,16*i)
 }
 if(boneTexture)boneTexture.needsUpdate=true
 this.dirty=false
}
export function sampled(mesh,far){
 const s=mesh.skeleton
 if(far){
   if(!s.resting){
     s.resting=true
     s.update=send
     mesh.updateMatrixWorld=stage
     mesh.bindMode=T.DetachedBindMode
     mesh.bindMatrixInverse.identity()
   }
   s.dirty=true
 }else if(s.resting){
   s.resting=false
   s.update=T.Skeleton.prototype.update
   mesh.updateMatrixWorld=T.SkinnedMesh.prototype.updateMatrixWorld
   mesh.bindMode=T.AttachedBindMode
 }
}
