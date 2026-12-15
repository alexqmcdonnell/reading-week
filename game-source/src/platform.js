// The first iOS WebGL 2 releases shipped before some ES2022 helpers.
// Feature test each one. No network dependency on a polyfill service.
function install(o,k,f){
 if(k in o)return
 try{Object.defineProperty(o,k,{configurable:true,writable:true,value:f})}catch{}
}
function at(n){
 const i=Math.trunc(n)||0
 const j=i<0?this.length+i:i
 return j>=0&&j<this.length?this[j]:undefined
}
install(Array.prototype,'at',at)
install(String.prototype,'at',at)
install(Object.getPrototypeOf(Uint8Array.prototype),'at',at)
install(Object,'hasOwn',(o,k)=>Object.prototype.hasOwnProperty.call(o,k))
