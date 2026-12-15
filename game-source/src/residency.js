import {BufferAttribute,StaticDrawUsage} from './vendor/three.module.js'

// The browser host owns one renderer and reloads from the journal on
// context restoration. Other hosts may create several GL contexts per
// island. They keep the original arrays for a second upload.
//
// Register only channels that have finished all CPU work. This excludes
// the courtyard index streams, the roof survey's exact vertices, animation
// attributes, shared templates, terrain samples and all mutable ink.
// Three retains attribute layout and count, and the GL buffer still belongs
// to its geometry. Eviction disposes it as usual. A return visit builds
// fresh attributes from the same room plan or architectural drawing.
function sent(){this.array=null}
function once(a){
 if(a?.isBufferAttribute&&a.usage===StaticDrawUsage&&a.onUploadCallback===BufferAttribute.prototype.onUploadCallback)
   a.onUpload(sent)
}
export function fixedChannels(geometry,...names){
 if(!geometry.boundingSphere)geometry.computeBoundingSphere()
 for(const name of names)once(name==='index'?geometry.index:geometry.attributes[name])
}

// A final print is held at its full resolution in GL. Resizing its
// one-owner canvas returns the 2D backing store (particularly scarce on
// mobile Safari). Skip if type is late. Repaintable scoreboards redraw
// the complete sheet at its original size before flagging another upload.
function printed(map){
 if(globalThis.document?.fonts?.status==='loading')return
 const page=map.image
 if(page?.getContext){page.width=1;page.height=1}
 map.onUpdate=null
}
export function fixedSheet(g,map){
 if(g?.reloadOnRestore&&map.isCanvasTexture&&!map.onUpdate&&globalThis.document?.fonts?.status!=='loading')
   map.onUpdate=printed
}
