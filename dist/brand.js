// Parametric twisted ribbon in 3D with a depth buffer. The back arc passes behind the athlete.
export function installMotion(canvas) {
 const still=matchMedia('(prefers-reduced-motion: reduce)');
 if(!canvas||still.matches||navigator.connection?.saveData)return ()=>{};
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,powerPreference:'low-power'});
 if(!gl)return ()=>{};
 const program=gl.createProgram(),shaders=[];
 const compile=(type,src)=>{
  const shader=gl.createShader(type);shaders.push(shader);
  gl.shaderSource(shader,src);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);
 };
 try{
 compile(gl.VERTEX_SHADER,`
 precision highp float; attribute vec2 uv; uniform mediump float t; uniform float aspect,small;uniform vec2 cursor;
 varying mediump float along,across,front,shine; varying mediump vec2 plane;
 vec3 path(float u,float v){
  float a=u*11.65-3.60;
  float r=.29+.043*cos(2.0*a+t*.49)+.03*sin(t*.35+a);
  float z=sin(a)*r;
  float twist=1.25*a+.36*t;
  float w=(.011+.015*pow(.5+.5*cos(a*1.26-t*.36),2.))*v;
  float x=cos(a)*(r+w*cos(twist));
  float y=mix(.31,-.34,u)+x*.23+.036*sin(a*1.2+t*.65)+w*sin(twist);
  return vec3(x+cursor.x*.03*z,y+cursor.y*.09*z,z+w*cos(twist));
 }
 void main(){
  float u=uv.x;float v=uv.y;
  vec3 p=path(u,v);
  vec3 n=normalize(cross(path(u+.001,v)-p,path(u,v+.02)-p));
  shine=abs(dot(n,normalize(vec3(-.22,.66,.8))));
  front=p.z;along=u;across=v;
  float scale=mix(min(1.,aspect*.71),clamp(aspect*1.27,.52,.76),small);
  vec2 center=mix(vec2(.729,.464),vec2(.665,.674),small);
  vec2 pos=p.xy*scale*(1.+p.z*.42)/vec2(aspect,1.);
  plane=pos;gl_Position=vec4((center+pos)*2.-1.,-p.z,.999);
 }`);
 compile(gl.FRAGMENT_SHADER,`
 precision mediump float;
 varying mediump float along,across,front,shine;varying mediump vec2 plane;uniform float t;
 void main(){
  float mask=mix(1.,smoothstep(.046,.142,abs(plane.x)),1.-smoothstep(-.12,.0,front));
  float v=across*.5+.5;
  float line=pow(.5+.5*cos(v*58.),4.);
  float gloss=pow(shine,7.);
  float glint=pow(.5+.5*cos(along*32.-t*1.3+v*2.),8.);
  float rim=smoothstep(.76,1.,abs(across));
  vec3 col=mix(vec3(.49,.62,.29),vec3(.85,1.,.46),.41+shine*.48);
  col=mix(col,vec3(.98,1.,.85),min(1.,rim*.8+gloss*.55+glint*.55));
  float a=(.18+gloss*.36+line*.23+glint*.15+rim*.55)*smoothstep(0.,.11,along)*smoothstep(0.,.1,1.-along);
  gl_FragColor=vec4(col,a*mask);
 }`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 }catch(e){console.warn(e.message);return ()=>{}}
 const vertices=[];
 for(let i=0;i<=360;i++)vertices.push(i/360,-1,i/360,1);
 gl.useProgram(program);
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
 const loc=gl.getAttribLocation(program,'uv');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 const u=Object.fromEntries(['t','cursor','aspect','small'].map(k=>[k,gl.getUniformLocation(program,k)]));
 gl.enable(gl.DEPTH_TEST);
 const parent=canvas.parentElement;
 let raf=0,visible=true,start=performance.now(),last=0,x=0,y=0,tx=0,ty=0;
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const ratio=Math.min(devicePixelRatio,1.5,1500/w);
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);gl.viewport(0,0,canvas.width,canvas.height);
  gl.uniform1f(u.aspect,w/h);gl.uniform1f(u.small,w<=700?1:0);
 }
 function tick(time){
  if(document.hidden||!visible||still.matches)return;
  raf=requestAnimationFrame(tick);if(time-last<32)return;
  last=time;x+=(tx-x)*.085;y+=(ty-y)*.085;
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(u.t,(time-start)/1000);gl.uniform2f(u.cursor,x,y);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,vertices.length/2);
 }
 function resume(){cancelAnimationFrame(raf);canvas.hidden=still.matches;if(!still.matches)tick(performance.now())}
 function move(e){const r=parent.getBoundingClientRect();tx=(e.clientX-r.left)/r.width*2-1;ty=1-(e.clientY-r.top)/r.height*2}
 function ripple(e){
  if(still.matches||e.target.closest('button,a,select'))return;
  const r=parent.getBoundingClientRect(),ring=document.createElement('i');ring.className='ripple';ring.style.left=(e.clientX-r.left)+'px';ring.style.top=(e.clientY-r.top)+'px';parent.append(ring);ring.onanimationend=()=>ring.remove();
 }
 const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;resume()});
 observer.observe(canvas);const size=new ResizeObserver(resize);size.observe(canvas);resize();resume();
 parent.addEventListener('pointermove',move,{passive:true});parent.addEventListener('pointerdown',ripple,{passive:true});
 document.addEventListener('visibilitychange',resume);still.addEventListener('change',resume);
 return ()=>{cancelAnimationFrame(raf);observer.disconnect();size.disconnect();document.removeEventListener('visibilitychange',resume);still.removeEventListener('change',resume);parent.removeEventListener('pointermove',move);parent.removeEventListener('pointerdown',ripple);gl.deleteBuffer(buffer);gl.deleteProgram(program);for(const s of shaders)gl.deleteShader(s);gl.getExtension('WEBGL_lose_context')?.loseContext()};
}
