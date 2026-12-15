// Project the physical instrument onto its playable area. The same
// rectangle inverts touches. In a narrow portrait viewport retain room
// for both the campus bar and a thumb below. Keep the camera in front
// of the cabinet at every aspect, including split screen.
const {max,min,hypot,cos,sin,atan,PI}=Math
export function fit(camera,v,t,frame,size,d,zoom=0){
 const a=camera.aspect,portrait=a<=1
 const r=-t.yaw,s=sin(r),k=cos(r)
 frame.h=portrait?min(.495,.871*a):min(.823,.662*a)
 frame.w=frame.h/a
 frame.x=portrait?.5:min(.5,.709-.5*frame.w)
 frame.y=portrait?min(.395,.613-.5*frame.h):.468
 if(zoom){
   frame.h+=(hypot(1,a)*1.48-frame.h)*zoom
   frame.w=frame.h/a
   frame.x+=(.5-frame.x)*zoom;frame.y+=(.5-frame.y)*zoom
 }
 const h=size/frame.h,shift=(.5-frame.x)*h*a
 camera.position.set(t.x+k*shift+s*d,t.y+(frame.y-.5)*h,t.z-s*shift+k*d)
 camera.rotation.set(0,r,0,'YXZ')
 v.yaw=-r;v.pitch=0;v.close=true
 camera.fov=atan(h/(2*d))*360/PI
}
