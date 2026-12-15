// Loose Leaf's striped pennants. A swallowtail clears the shopfront
// and leaves the moving line of sight to the harbour open at eye level.
import * as T from '../vendor/three.module.js'
const {sin,cos,PI,abs,min,max}=Math
export function clubFlag(g,gate,entry,width,seg) {
  const a=entry.start.yaw,s=sin(a),c=cos(a),start=entry.start
  const y=g.world.height(start.x-c*width,start.z-s*width)-gate.position.y
  // Extend the original starting pole and cap it with a brass acorn.
  const gold=0xd6a847,red=0x972c2e,spruce=0x164741
  seg(-width,0,1.18,.073,spruce,2.715,.073)
  seg(-width,0,.063,.134,gold,3.273,.134)
  seg(-width,0,.12,.084,gold,3.349,.084)
  for(const h of [2.42,3.154]){
    seg(-width,0,.107,.117,red,h,.117)
    seg(-width,0,.044,.132,gold,h+.065,.132)
  }
  // Each panel is sewn from literal checks of cloth. Keep the tiny
  // blue-green squares and a pair of bright ochre stitched borders.
  const positions=[],colors=[],threads=[],indices=[]
  const cream=0xffedca,ink=0x164244
  function vertex(u,v,col){
    const r=min(1,max(0,(u-.61)*2.564))
    const notch=.206*(1.-abs(v-.5)*2)*r
    const x=1.38*u-notch
    const billow=.094*sin(x*6.36+.12*v)+.041*cos(x*9.4-v*.81)
    const dy=.824*v+.064*sin(PI*u)+.058*u+.038*sin(4.17*x)*u
    positions.push(-width-.036-x,3.208+y-dy,(billow+.116*x)*min(1,u*3.22))
    const colour=new T.Color(col).multiplyScalar(.89+.087*sin(6.36*x+.2*v))
    colors.push(colour.r,colour.g,colour.b)
    threads.push(x,v)
  }
  const rows=[0,.038,.081,.2486,.4162,.5838,.7514,.919,.962,1]
  for(let i=0;i<24;i++)for(let j=0;j<9;j++){
    const n=positions.length/3
    const trim=j===0||j===8||i<1
    const colour=trim?gold:j===1||j===7?red:((i>>1)+j)%2?cream:ink
    const left=i/24,right=(i+1)/24
    vertex(left,rows[j],colour);vertex(right,rows[j],colour)
    vertex(right,rows[j+1],colour);vertex(left,rows[j+1],colour)
    indices.push(n,n+1,n+2,n,n+2,n+3)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setAttribute('grain',new T.Float32BufferAttribute(threads,2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const fabric=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
  const t={value:0}
  fabric.onBeforeCompile=shader=>{
    shader.uniforms.tick=t
    shader.vertexShader='uniform float tick;\nattribute vec2 grain;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float pulse=1.171*tick-2.597*grain.x+.274*grain.y;
      float amplitude=.036*grain.x*grain.x;
      transformed.z+=amplitude*(1.86*sin(2.4*pulse)+.51*sin(4.6*pulse));
      transformed.y+=amplitude*(.586*sin(pulse)+.336*sin(3.61*pulse));
    `)
  }
  fabric.customProgramCacheKey=()=> 'loose-leaf-hems'
  const cloth=new T.Mesh(geometry,fabric)
  cloth.name='Loose Leaf · hand-sewn pennant'
  cloth.receiveShadow=true
  cloth.onBeforeRender=()=>{t.value=g.time||0}
  gate.add(cloth)
}
