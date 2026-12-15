// Optical finishing pass for the island. Sample the existing tone-mapped
// frame after the world has been drawn. This retains the hand-mixed dusk
// pigments, warm glass, photographs and the sky's existing colour curve.
import * as T from './vendor/three.module.js'
const vertex=`
 varying vec2 sheet;
 void main(){
   sheet=position.xy*.5+.5;
   gl_Position=vec4(position.xy,.0,1.);
 }`
const develop=`
 varying vec2 sheet;
 uniform sampler2D plate;
 uniform vec2 texel;
 uniform float bright;
 vec3 knee(vec2 shift){
    vec3 col=texture2D(plate,sheet+shift*texel).rgb;
    float l=dot(col,vec3(.24,.66,.10));
    float w=max(col.r,max(col.g,col.b));
    float m=smoothstep(.53+.12*bright,1.,.57*l+.43*w);
    return col*col*m;
 }
 void main(){
    vec3 a=knee(vec2(-1.,1.))+knee(vec2(-1.,-1.));
    a+=knee(vec2(1.,1.))+knee(vec2(1.,-1.));
    gl_FragColor=vec4(a*.25,1.);
 }`
const final=`
 varying vec2 sheet;
 uniform sampler2D plate,bath;
 uniform vec2 texel;
 uniform vec3 sun;
 uniform float bright,amber,wet,show,table;
 vec3 samplePrint(vec2 p){
    return texture2D(bath,p).rgb;
 }
 void main(){
    vec2 at=sheet,uv=sheet-.5;
    vec3 c=texture2D(plate,at).rgb;
    vec2 span=texel*(.019/texel.y);
    vec3 bleed=samplePrint(at)*.078;
    vec3 mid=vec3(.0);
    for(int i=0;i<8;i++){
      float u=float(i)*.78539816339;
      vec2 q=vec2(sin(u),cos(u))*span;
      float d=i-2*(i/2)==0?.418:.97;
      mid+=samplePrint(at+q*d);
      bleed+=samplePrint(at+q*(1.87+d*.37))*.04225;
    }
    bleed+=mid*.073;
    // The light breaks between branches. Its veil is cut by the actual
    // canopy in the frame, with rays travelling out from the solar disc.
    vec2 delta=at-sun.xy;
    delta.x*=texel.y/texel.x;
    float dSun=length(delta);
    float cone=(1.-smoothstep(.04,.69,dSun))*sun.z;
    vec3 rays=vec3(.0);
    if(cone>.002){
       vec2 drift=(sun.xy-at)*.081;
       vec2 u=at;
       for(int i=0;i<11;i++){
          u+=drift;
          vec3 s=samplePrint(u);
          float mask=smoothstep(.22,.85,s.r*.63+s.g*.37);
          rays+=mask*s*.092;
       }
    }
    float l=dot(c,vec3(.253,.66,.087));
    float shadow=1.-smoothstep(.07,.56,l);
    float cool=1.-wet;
    // Gently lift indigo into deep shadows, let the foliage and enamel
    // keep their full chroma, soften high paper whites in strong light.
    vec3 result=c;
    vec3 lift=mix(vec3(.017,.024,.033),vec3(.018,.014,.043),bright);
    result+=lift*shadow*cool;
    float cyan=smoothstep(.05,.74,l)*(1.-smoothstep(.64,.975,l));
    result+=vec3(-.007,.009,.014)*cyan*(.3+.7*bright)*cool;
    result=mix(vec3(dot(result,vec3(.25,.64,.11))),result,1.04+.041*bright-.05*table);
    result+=result*(1.-result)*(2.*result-1.)*(.146+.112*bright)*(1.-.51*table);
    result+=bleed*vec3(1.,.88,.73)*(.232+.16*(1.-bright)+.069*amber)*(1.-result)*(.94-.54*table);
    result+=rays*cone*vec3(.28,.19,.088)*(1.-result)*(.65+.8*amber);
    result+=vec3(.026,.004,-.007)*amber*cyan*cool;
    // Fixed grain so the view stays still when a player stops to look.
    float speck=fract(52.982*.999*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
    result+=(speck-.5)*.011;
    gl_FragColor=vec4(mix(c,clamp(result,.0,1.),show),1.);
 }`
const size=new T.Vector2()
export function emulsion(g){
 const r=g.renderer,c=g.camera
 const U={
   plate:{value:null},bath:{value:null},texel:{value:new T.Vector2()},
   bright:{value:1},amber:{value:0},sun:{value:new T.Vector3()},
   wet:{value:0},show:{value:1},table:{value:0}
 }
 let plate,bath,w=0,h=0,run=false
 const film=new T.BufferGeometry()
 film.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
 const layer=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const coat=fragmentShader=>new T.ShaderMaterial({uniforms:U,vertexShader:vertex,fragmentShader,depthWrite:false,depthTest:false,toneMapped:false})
 const screen=coat(final),bloom=coat(develop)
 const a=new T.Mesh(film,bloom);a.frustumCulled=false
 layer.add(a)
 function ensure(){
    r.getDrawingBufferSize(size)
    if(size.x===w&&size.y===h)return
    w=size.x;h=size.y
    plate?.dispose();bath?.dispose()
    plate=new T.FramebufferTexture(w,h)
    plate.minFilter=plate.magFilter=T.LinearFilter
    plate.name='Colour print'
    bath=new T.WebGLRenderTarget(Math.max(1,w>>2),Math.max(1,h>>2),{depthBuffer:false,stencilBuffer:false})
    U.texel.value.set(1/w,1/h)
    U.plate.value=plate;U.bath.value=bath.texture
 }
 function finish(){
   ensure()
   const a0=g.sky.U
   U.bright.value=g.light
   U.amber.value=a0.rwWarm.value*g.light
   U.wet.value=g.deep?.wet||0
   U.table.value=g.activity?.tabletop?1:0
   const sun=U.sun.value
   sun.copy(g.sunDir).add(c.position).project(c)
   const facing=g.sunDir.y>.037&&sun.z>.0&&sun.z<1&&Math.max(Math.abs(sun.x),Math.abs(sun.y))<1.42
   sun.set(.5+.5*sun.x,.5+.5*sun.y,facing?(1.-U.wet.value)*g.light*(1.-g.cloud)*Math.min(1,Math.max(0,g.sunDir.y*7)):0)
   if(!facing)sun.set(.5,.5,0)
   const clearing=r.autoClear,prev=r.getRenderTarget()
   r.copyFramebufferToTexture(plate)
   r.autoClear=false
   try{
     a.material=bloom;r.setRenderTarget(bath);r.render(layer,eye)
     a.material=screen;r.setRenderTarget(prev);r.render(layer,eye)
   }finally{
     r.autoClear=clearing
     if(prev!==r.getRenderTarget())r.setRenderTarget(prev)
   }
   run=true
 }
 return {finish,U,get active(){return run}}
}
