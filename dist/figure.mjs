import {count,raw} from './figure-data.mjs';
import {anatomy,muscleLabels} from './anatomy.mjs';
import {pose,unit,add,sub,mul,dot,cross,len,along,viewFor} from './poses.mjs';

const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],O=[0,0,0],rad=Math.PI/180;
const bin=Uint8Array.from(atob(raw),c=>c.charCodeAt(0));
const data=new DataView(bin.buffer);
const xyz=new Float32Array(count*3),faces=[];
const matrix=(x,y,z)=>[...x,...y,...z];
const matVec=(m,[x,y,z])=>[0,1,2].map(i=>m[i]*x+m[i+3]*y+m[i+6]*z);
const basis=(dir,ref)=>{
 const y=unit(dir),x=unit(cross(y,Math.abs(dot(y,ref))>.999?X:ref));
 return matrix(x,y,cross(x,y));
};
const rotation=(from,to)=>[0,1,2].flatMap(i=>matVec(to,[from[i],from[i+3],from[i+6]]));
const identity=matrix(X,Y,Z);
const at=(m,from,to)=>[...m,...sub(to,matVec(m,from))];
const transform=(m,v)=>add(matVec(m,v),m.slice(9));
const boneMatrix=(a,b,c,e,ref,aim)=>at(rotation(basis(sub(b,a),ref),basis(sub(e,c),aim)),a,c);
const shortest=(a,b,c,e,offset=Z)=>{
 const i=unit(sub(b,a)),j=unit(sub(e,c)),v=cross(i,j),k=dot(i,j);
 if(k<-.999)return boneMatrix(a,b,c,e,offset,offset);
 const turn=x=>add(add(x,cross(v,x)),cross(v,cross(v,x)),1/(1+k));
 return at(matrix(turn(X),turn(Y),turn(Z)),a,c);
};
const rX=a=>matrix(X,[0,Math.cos(a),Math.sin(a)],[0,-Math.sin(a),Math.cos(a)]);
const product=(a,b)=>[0,3,6].flatMap(i=>matVec(a,b.slice(i,i+3)));
const neutral=[0,.8804,0];
const weighted=(A,B,x)=>A.map((a,i)=>a+(B[i]-a)*x);
const arm0=s=>[[s*.1662,1.3652,.0036],[s*.3359,1.1798,.0077],[s*.4542,1.0502,.1531],[s*.4974,.9967,.2251]];
const leg0=s=>[[s*.102,.8804,0],[s*.1446,.4823,.0329],[s*.1768,.0738,.0137]];
export function matrices(p){
 const {H,R,U,F,limbs,key}=p,M=[];
 const body=matrix(R,U,F);
 M[0]=at(body,neutral,H);M[1]=M[0];
 if(['chair','squat','loopsquat','goblet','stepup','split','hinge','dumbbell','staggerhinge','bandhinge','dumbrow','triceps','bandrow','reversefly'].includes(key)){
  M[0]=at(rX(p.angle*.64*rad),neutral,H);
 }
 if(p.flex||['racksquat','boxsquat','trapdead','landrow','beltsquat','backextension','smithsquat','dbsplit','kbsumo','barrow','dbleg','barrdl','cablepull'].includes(key)){
  M[0]=at(rX((p.flex?(p.angle-17*p.flex):p.angle*.56)*rad),neutral,H);
 }
 const neck=[0,1.478,.006];M[2]=at(product(body,rX(p.head*rad)),neck,transform(M[1],neck));
 for(const l of limbs){
  const {s,shoulder,elbow,wrist,direction,hip,knee,foot,pitch,yaw}=l;
  const [u,e,w,h]=arm0(s),[f,k,a]=leg0(s),i=s>0?3:9;

  M[i===3?15:16]=at(body,u,along(transform(M[1],u),shoulder,.66));

  // Minimal rotation in the plane of the arm relative to the trunk.
  const limbSpace=(a,b,c,d)=>{
   const rest=add(c,matVec(body,sub(b,a)));
   const swing=shortest(c,rest,c,d,F);
   return at(product(swing,body),a,c);
  };
  M[i]=limbSpace(u,e,shoulder,elbow);
  const lower=limbSpace(w,h,wrist,add(wrist,direction));
  const arm=limbSpace(e,w,elbow,wrist);
  M[i+1]=arm;
  M[i+2]=lower;
  if(l.load){
   const axis=[s*.024,-.024,-.054];
   const grip=boneMatrix(w,h,wrist,add(wrist,direction),unit(axis),unit(l.axis));
   const dir=unit(sub(h,w)),clench=v=>add(v,dir,-.44*dot(v,dir));
   M[i+2]=at(product(grip,matrix(clench(X),clench(Y),clench(Z))),w,wrist);
  }
  const legDir=unit(sub(knee,hip));
  const normal=unit(add(R,legDir,-dot(R,legDir)));
  M[i+3]=boneMatrix(f,k,hip,knee,X,len(normal)>.1?normal:X);
  M[i+4]=boneMatrix(k,a,knee,foot,X,R);
  const c=Math.cos(yaw*rad),d=Math.sin(yaw*rad);
  M[i+5]=at(product(matrix([c,0,-d],Y,[d,0,c]),rX(pitch*rad)),a,foot);
  if(key==='clam'||key==='loopclam')M[i+5]=at(product(body,rX(-13*rad)),a,foot);
 }
 return M;
}
for(let i=0;i<count;i++)for(let k=0;k<3;k++)xyz[3*i+k]=data.getInt16(i*14+2*k,true)/1e4;
for(let i=count*14;i<bin.length;i+=8){
 const [a,b,c,d]=[0,2,4,6].map(n=>data.getUint16(i+n,true));
 faces.push(a,b,c,c,d,a);
}
const tri=new Uint16Array(faces);
const rgb=hex=>[16,8,0].map(k=>(hex>>k&255)/255);
const materials={
 top:rgb(0x91a0aa),base:rgb(0x657988),shoes:rgb(0xd2dad6),sole:rgb(0x424d56),skin:rgb(0xb5babb),
 cap:rgb(0x343d42),seam:rgb(0x414f59),eyes:rgb(0x5c6260),support:rgb(0x566768),iron:rgb(0x404d52),metal:rgb(0x99aaad),mint:rgb(0xc9ed82),
 steel:rgb(0x778689),band:rgb(0xc6ed51),wall:rgb(0x48575a),pad:rgb(0x829389),force:rgb(0xcfef76),
 carbon:rgb(0x293135),chrome:rgb(0x89959a),upholstery:rgb(0x234e57),stitch:rgb(0x96b1a9),
 frame:rgb(0x56636d),rubber:rgb(0x242d35),wire:rgb(0xe4ff8a),alloy:rgb(0xb8c4cc),
 leather:rgb(0x224751),foam:rgb(0x274451),trim:rgb(0xa9cd53),ball:rgb(0x518e91),
 primary:rgb(0xff212e),secondary:rgb(0xff963e)
};
const sat=x=>Math.max(0,Math.min(1,x));
const regions=Object.keys(muscleLabels);
const field=new Float32Array(count*regions.length),fabric=new Float32Array(count*3);
const regionStats={};
const maskBand=(v,a,b,f=.025)=>sat((v-a)/f)*sat((b-v)/f);
function mapVertex(i){
 const xx=xyz[i*3],x=Math.abs(xx),y=xyz[i*3+1],z=xyz[i*3+2],bone=bin[14*i+6];
 const type=bone>=9&&bone<15?bone-6:bone,arm=type>=3&&type<=5,front=z>.027;
 let mat=type===2?'skin':type===5?'base':arm||y>1.07?'top':'base';
 if(y<.115)mat=y<.019?'sole':'shoes';
 if(!arm&&y>1.16&&y<1.197)mat='seam';
 if(y>1.19&&y<1.36&&!arm&&z>.05&&x<.161){
  const fit=.147-(y-1.254)**2*3.4-x*x*1.09;
  xyz[i*3+2]=z+.83*(fit-z)*sat((z-.08)/.045)*sat((.16-x)/.04)*maskBand(y,1.19,1.36,.042);
 }
 if(!arm&&type!==2&&y>1.019&&y<1.06)mat='seam';
 if(type===2&&(y>1.63+(z-.07)*.61||z<-.015&&y>1.533))mat='cap';
 if(i>=13380)mat='eyes';
 if(type===5)mat='seam';
 fabric.set(materials[mat],i*3);
 const set=(id,v)=>{if(v>0){field[i*regions.length+regions.indexOf(id)]=sat(v);regionStats[id]=(regionStats[id]||0)+1}};
 const oval=(a,b,u,v)=>sat((1-a*a/(u*u)-b*b/(v*v))*4);
 const [shoulder,elbow,wrist]=arm0(1);
 const [ax,ay,az]=sub([x,y,z],shoulder);
 const d=ax*.675-ay*.738,r=ax*.738+ay*.675;
 const upper=type===3||x>.138&&y>1.30&&y<1.44;
 if(upper){
  const cap=maskBand(d,-.077,.153,.033)*sat((r+.036)/.035)*sat((x-.124)/.029);
  set('deltMid',cap*maskBand(az,-.058,.055,.018)*sat((r+.009)/.018));
  set('deltRear',cap*sat((-az-.009)/.022));
  set('deltFront',cap*sat((az-.009)/.022));
  const u=maskBand(d,.076,.251,.044);
  set('biceps',u*sat((az+.003)/.029)*sat((.051-r)/.018));
  set('triceps',u*sat((.016-az)/.032)*sat((.065-r)/.014));
  set('brachialis',maskBand(d,.145,.263,.025)*sat((r+.009)/.027)*sat((az+.015)/.023));
 }
 if(type===4)set('forearms',maskBand(len(sub([x,y,z],elbow)),-.021,.214,.028));
 if(!arm&&type!==2){
  if(z>.022){
   set('pecs',oval(x-.077,y-1.311+.18*(x-.07),.095,.079)*maskBand(x,.002,.177,.018));
   set('abs',maskBand(x,-.02,.077,.026)*maskBand(y,.944,1.248,.054)*sat((z-.052)/.047));
   set('deepCore',maskBand(y,.904,1.15,.055)*maskBand(x,-.02,.159,.02)*sat((z-.01)/.054));
   set('hipFlexors',oval(x-.095,y-.891-.34*(x-.092),.064,.101)*sat((z-.023)/.036));
  }
  set('obliques',maskBand(y,.963,1.219,.058)*maskBand(x,.047,.154,.035)*maskBand(z,-.032,.129,.033));
  set('serratus',oval(x-.119,y-1.222+.27*(x-.119),.049,.10)*maskBand(z,-.046,.112,.03));
  if(z<.033){
   const back=sat((.033-z)/.043);
   set('trapsUpper',maskBand(y,1.319+.23*x,1.501-.54*x,.037)*maskBand(x,-.011,.164,.043)*back);
   set('supraspinatus',oval(x-.106,y-1.386+.13*(x-.106),.067,.038)*back);
   set('externalRotators',oval(x-.115,y-1.328-.15*(x-.115),.056,.065)*back);
   set('trapsMid',oval(x-.049,y-1.316,.105,.066)*back);
   set('rhomboids',oval(x-.055,y-1.295+.26*(x-.055),.054,.086)*back);
   set('trapsLower',maskBand(y,1.12+1.12*x,1.302,.033)*maskBand(x,-.012,.11,.013)*back);
   set('erectors',maskBand(y,.93,1.337,.064)*maskBand(x,.001,.071,.019)*back);
   set('lats',maskBand(y,.985+1.2*x,1.268+.216*x,.054)*maskBand(x,.008,.168,.034)*back);
  }
  const gx=x-.084,gy=y-.862;
  set('gluteMax',oval(gx,gy-.24*gx,.106,.113)*sat((.039-z)/.062));
  set('gluteMed',oval(x-.139,y-.921-.23*(x-.139),.078,.097)*maskBand(z,-.114,.081,.042));
  const centre=.102+(.88-y)*.102;
  const thigh=maskBand(y,.479,.87,.064)*maskBand(x-centre,-.109,.107,.029);
  set('quads',thigh*sat((z+.004)/.036)*sat((x-.012)/.041));
  set('adductors',maskBand(y,.535,.856,.071)*sat((centre-.006-x)/.04)*maskBand(z,-.048,.086,.041));
  set('hamstrings',maskBand(y,.466,.811,.06)*sat((.04-z)/.043)*maskBand(x-centre,-.093,.087,.025));
  set('gastroc',maskBand(y,.179,.461,.072)*sat((.037-z)/.043));
  set('soleus',maskBand(y,.113,.393,.084)*sat((.038-z)/.033));
  set('tibialis',maskBand(y,.104,.461,.07)*sat((z-.013)/.025));
 }
}
for(let i=0;i<count;i++)mapVertex(i);
export {regionStats};
// The reference figure works on its +X side, except for the upper leg in
// side-lying abduction and the planted foot in a supported single-leg raise.
// Mirroring changes the whole scene including supports, masks and hand weights.
const limbFocus={
 singlepress:1,dbsplit:1,glutekick:1,cablekick:1,standingcurl:1,dbleg:-1,dbone:1,
 singlepresscalf:1,cablelateral:1,dbconcentration:1,dbside:-1,
 kneeextend:1,split:1,stepup:1,abduction:1,kickback:1,clam:-1,loopclam:-1,
 legcurl:1,bandcurl:1,staggerhinge:1,singlecalf:-1,seatedload:1,dumbrow:1,
 bandraise:1,selfcurl:1,selfextend:1,triceps:1
};
function colors(key,isolated){
 const c=fabric.slice(),m=anatomy[key],side=isolated?0:limbFocus[key];
 const primary=(isolated?m.primary.filter(r=>r===isolated):m.primary).map(m=>regions.indexOf(m));
 const secondary=(isolated?m.secondary.filter(r=>r===isolated):m.secondary).map(m=>regions.indexOf(m));
 for(let i=0;i<count;i++){
  const id=i*regions.length;
  const x=xyz[3*i];
  if(side&&x*side<-.004)continue;
  let p=0,a=0;
  for(const k of primary){
   if(key==='birddog'&&!isolated&&regions[k]==='gluteMax'&&x<0)continue;
   p=Math.max(p,field[id+k]);
  }
  for(const k of secondary)a=Math.max(a,field[id+k]);
  for(let j=0;j<3;j++){
   const base=c[i*3+j]*(1-a)+materials.secondary[j]*a;
   c[i*3+j]=base*(1-p)+materials.primary[j]*p;
  }
 }
 return c;
}
export function skin(p,out=new Float32Array(count*3)){
 const M=matrices(p);
 for(let i=0,n=0;i<count;i++,n+=3){
  const x=xyz[n],y=xyz[n+1],z=xyz[n+2];
  let a=0,b=0,c=0;
  for(let k=i*14+6;k<i*14+10;k++){
   const q=bin[k+4]/255;if(!q)break;
   const m=M[bin[k]];
   a+=(m[0]*x+m[3]*y+m[6]*z+m[9])*q;
   b+=(m[1]*x+m[4]*y+m[7]*z+m[10])*q;
   c+=(m[2]*x+m[5]*y+m[8]*z+m[11])*q;
  }
  out[n]=a;out[n+1]=b;out[n+2]=c;
 }
 return out;
}

function normals(pos,idx,n){
 n.fill(0);
 for(let i=0;i<idx.length;i+=3){
  const a=3*idx[i],b=3*idx[i+1],c=3*idx[i+2];
  const ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2];
  const vx=pos[c]-pos[a],vy=pos[c+1]-pos[a+1],vz=pos[c+2]-pos[a+2];
  const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
  n[a]+=x;n[a+1]+=y;n[a+2]+=z;n[b]+=x;n[b+1]+=y;n[b+2]+=z;n[c]+=x;n[c+1]+=y;n[c+2]+=z;
 }
 return n;
}
function equipment(props){
 const points=[],index=[],color=[];
 const face=(p,q,r,s,c)=>{
  const k=points.length/3;points.push(...p,...q,...r,...s);index.push(k,k+1,k+2,k,k+2,k+3);
  for(let i=0;i<4;i++)color.push(...c);
 };
 for(const obj of props){
  const {kind,p,size,a,b,r,mat}=obj,col=materials[mat];
  if(kind==='box'){
   if(mat==='wall'){
    const lo=p[1]-size[1]/2,hi=p[1]+size[1]/2,w=size[0]/2,z=p[2];
    for(const s of [-1,1])face([w*s,lo,z],[w*s+.014,lo,z],[w*s+.014,hi,z],[w*s,hi,z],materials.steel);
    for(let y=lo;y<=hi;y+=.12)face([-w,y,z],[w,y,z],[w,y+.004,z],[-w,y+.004,z],materials.steel);
    continue;
   }
   const rot=obj.angle?rX(obj.angle*rad):identity;
   const corner=(x,y,z)=>add(p,matVec(rot,[x*size[0],y*size[1],z*size[2]]),.5);
   for(const s of [1,-1]){
    face(corner(s,1,1),corner(s,-1,1),corner(s,-1,-1),corner(s,1,-1),col);
    face(corner(1,s,1),corner(-1,s,1),corner(-1,s,-1),corner(1,s,-1),col);
    face(corner(1,1,s),corner(1,-1,s),corner(-1,-1,s),corner(-1,1,s),col);
   }
  }else if(kind==='ball'){
   const point=(i,j)=>{
    const u=i*Math.PI/10,v=j*Math.PI/12;
    return add(p,[Math.cos(u)*Math.sin(v),Math.cos(v),Math.sin(u)*Math.sin(v)],r);
   };
   for(let i=0;i<20;i++)for(let j=0;j<12;j++){
    face(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),col);
   }
  }else{
   const axis=unit(sub(b,a)),u=unit(cross(axis,Math.abs(axis[0])>.88?Y:X)),v=cross(axis,u);
   const point=(p,i)=>add(add(p,u,r*Math.cos(i*Math.PI/6)),v,r*Math.sin(i*Math.PI/6));
   for(let i=0;i<12;i++){
    const l=point(a,i),m=point(a,i+1),n=point(b,i),o=point(b,i+1);
    face(l,m,o,n,col);face(a,m,l,a,col);face(b,n,o,b,col);
   }
  }
 }
 return {pos:new Float32Array(points),col:new Float32Array(color),idx:new Uint16Array(index),norm:new Float32Array(points.length)};
}
const vertex=`
attribute vec3 pos, norm, col;
uniform vec3 right, up, view, centre;
uniform vec2 scale;
varying vec3 rgb;
varying vec3 normal;
void main(){
 vec3 pt=pos-centre;
 gl_Position=vec4(dot(pt,right)*scale.x,dot(pt,up)*scale.y,-dot(pt,view)*.25,1.);
 vec3 n=normalize(norm);
 normal=vec3(dot(n,right),dot(n,up),dot(n,view));
 rgb=col;
}`;
const fragment=`
precision mediump float;
varying vec3 rgb;
varying vec3 normal;
void main(){
 vec3 n=normalize(normal);
 if(n.z<0.)n=-n;
 vec3 light=normalize(vec3(-.44,.74,.67));
 float key=max(0.,dot(n,light));
 float rim=pow(1.-max(0.,n.z),2.65);
 float shine=pow(max(0.,dot(n,normalize(light+vec3(0.,0.,1.)))),26.);
 vec3 value=rgb*(.57+.59*key+.08*n.y)+vec3(.18,.22,.23)*rim+shine*.105;
 gl_FragColor=vec4(value,1.);
}`;
function gpu(canvas,gl){
 const prog=gl.createProgram();
 for(const [source,type] of [[vertex,gl.VERTEX_SHADER],[fragment,gl.FRAGMENT_SHADER]]){
  const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error('Shader compilation failed');
  gl.attachShader(prog,shader);gl.deleteShader(shader);
 }
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error('Shader linking failed');
 gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);
 const loc=Object.fromEntries(['up','right','view','centre','scale'].map(k=>[k,gl.getUniformLocation(prog,k)]));
 const attrs=['pos','norm','col'].map(k=>[k,gl.getAttribLocation(prog,k),gl.createBuffer()]);
 const elements=gl.createBuffer();
 return {
  start(cam){
   gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   for(const k of ['up','right','view','centre'])gl.uniform3fv(loc[k],cam[k]);
   gl.uniform2fv(loc.scale,cam.scale);
  },
  draw(obj){
   for(const [key,attr,buf] of attrs){
    gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,obj[key],gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(attr,3,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(attr);
   }
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,obj.idx,gl.DYNAMIC_DRAW);
   gl.drawElements(gl.TRIANGLES,obj.idx.length,gl.UNSIGNED_SHORT,0);
  },
  finish(){},
  dispose(){for(const [,,b] of attrs)gl.deleteBuffer(b);gl.deleteBuffer(elements);gl.deleteProgram(prog)}
 };
}
// Depth-buffered software projection for devices without hardware acceleration.
// Same skinned geometry and movements, with a smaller pixel budget.
function software(canvas){
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('No graphics context');
 let img,depth,cam,w,h;
 return {
  start(c){cam=c;w=canvas.width;h=canvas.height;if(!img||img.width!==w||img.height!==h){img=ctx.createImageData(w,h);depth=new Float32Array(w*h)}
   img.data.fill(0);depth.fill(-Infinity)},
  draw({pos,norm,col,idx}){
   const v=new Float32Array(pos.length),light=new Float32Array(pos.length/3);
   const {centre,right,up,view,scale}=cam;
   for(let i=0;i<pos.length;i+=3){
    const x=pos[i]-centre[0],y=pos[i+1]-centre[1],z=pos[i+2]-centre[2];
    const proj=a=>x*a[0]+y*a[1]+z*a[2];
    v[i]=(1+proj(right)*scale[0])*w/2;v[i+1]=(1-proj(up)*scale[1])*h/2;v[i+2]=proj(view);
    const a=norm[i],b=norm[i+1],c=norm[i+2],n=Math.hypot(a,b,c)||1;
    const dp=u=>(a*u[0]+b*u[1]+c*u[2])/n;
    light[i/3]=(.62+.52*Math.max(0,(-.44*dp(right)+.7*dp(up)+.63*dp(view))*Math.sign(dp(view))))*255;
   }
   const buf=img.data;
   for(let i=0;i<idx.length;i+=3){
    const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3,x=v[a],y=v[a+1],x1=v[b],y1=v[b+1],x2=v[c],y2=v[c+1];
    const m=(y1-y2)*(x-x2)+(x2-x1)*(y-y2);if(Math.abs(m)<.00001)continue;
    const l=Math.max(0,Math.ceil(Math.min(x,x1,x2))),r=Math.min(w-1,Math.max(x,x1,x2));
    const top=Math.max(0,Math.ceil(Math.min(y,y1,y2))),bottom=Math.min(h-1,Math.max(y,y1,y2));
    for(let j=top;j<=bottom;j++)for(let k=l;k<=r;k++){
     const u=((y1-y2)*(k-x2)+(x2-x1)*(j-y2))/m;if(u<0)continue;
     const t=((y2-y)*(k-x2)+(x-x2)*(j-y2))/m,f=1-u-t;if(t<0||f<0)continue;
     const z=u*v[a+2]+t*v[b+2]+f*v[c+2],ix=j*w+k;if(z<depth[ix])continue;depth[ix]=z;
     const L=u*light[a/3]+t*light[b/3]+f*light[c/3];
     for(let ch=0;ch<3;ch++)buf[ix*4+ch]=(u*col[a+ch]+t*col[b+ch]+f*col[c+ch])*L;
     buf[ix*4+3]=255;
    }
   }
  },
  finish(){ctx.putImageData(img,0,0)},dispose(){img=null;depth=null}
 };
}

export function camera(key,azimuth,elevation,aspect,zoom=1,region=null){
 const a=azimuth*rad,e=elevation*rad;
 const right=[Math.cos(a),0,-Math.sin(a)],view=[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)],up=cross(view,right);
 const bounds=[Infinity,-Infinity,Infinity,-Infinity];
 const include=(v,r)=>{
  const x=dot(v,right),y=dot(v,up);
  bounds[0]=Math.min(bounds[0],x-r);bounds[1]=Math.max(bounds[1],x+r);
  bounds[2]=Math.min(bounds[2],y-r);bounds[3]=Math.max(bounds[3],y+r);
 };
 if(region){
  const id=regions.indexOf(region);let n=0,centre=[0,0,0];
  const ref=skin(pose('scaption',.165));
  for(let i=0;i<count;i++)if(field[i*regions.length+id]>.31){
   centre=add(centre,[ref[3*i],ref[3*i+1],ref[3*i+2]]);n++;
  }
  const radius=/calf|quads|hamstrings|adductors|tibialis|soleus|gastroc|forearms/.test(region)?.5:.398;
  if(n)include(mul(centre,1/n),radius);else include([0,1,0],.76);
 }else for(const phase of [0,.25,.5,.75]){
  const p=pose(key,phase);
  include(add(p.C,p.U,.236),.145);include(p.H,.16);
  if(p.studio){
   for(const o of p.props){
    if(o.kind==='box'){
     const rot=rX((o.angle||0)*rad);
     for(const x of [-.5,.5])for(const y of [-.5,.5])for(const z of [-.5,.5])
      include(add(o.p,matVec(rot,[x*o.size[0],y*o.size[1],z*o.size[2]])),0);
    }else if(o.kind==='ball')include(o.p,o.r);
    else{include(o.a,o.r);include(o.b,o.r)}
   }
  }
  for(const l of p.limbs){
   include(l.foot,.094);
   const pitch=l.pitch*rad;
   include(add(l.foot,[0,-.05*Math.cos(pitch)-.139*Math.sin(pitch),.139*Math.cos(pitch)-.05*Math.sin(pitch)]),.073);include(l.knee,.078);include(l.shoulder,.083);
   include(l.elbow,.062);include(add(l.wrist,l.direction,.118),l.load?.144:.073);
  }
 }
 const [l,r,b,t]=bounds,centre=add(mul(right,(l+r)/2),up,(t+b)/2);
 const h=Math.max((r-l)/aspect,t-b)*1.072/zoom;
 return {right,up,view,centre,scale:[2/(h*aspect),2/h]};
}
export function renderer(canvas,key){
 let gl;try{gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:true})}catch{}
 const backend=gl?gpu(canvas,gl):software(canvas);
 canvas.dataset.renderer=gl?'webgl':'software';
 const obj={pos:new Float32Array(count*3),norm:new Float32Array(count*3),idx:tri,col:colors(key)};
 let prev,cam,active=null,prevKit,prevProps;
 return {
  render({phase,angle,elevation,zoom,region,mirrored=false}){
   const ratio=gl?Math.min(2,window.devicePixelRatio||1):Math.min(1,400/Math.max(1,canvas.clientWidth));
   const w=Math.max(1,Math.round(canvas.clientWidth*ratio)),h=Math.max(1,Math.round(canvas.clientHeight*ratio));
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   const k=[angle,elevation,zoom,w,h,region,mirrored].join();
   if(k!==prev){
    const reflect=mirrored&&!region;
    cam=camera(key,reflect?-angle:angle,elevation,w/h,zoom,region);prev=k;
    if(reflect)for(const name of ['right','up','view','centre'])cam[name][0]*=-1;
   }
   if(region!==active){active=region;obj.col=colors(key,region)}
   const p=region?pose('scaption',.165):pose(key,phase);
   skin(p,obj.pos);normals(obj.pos,tri,obj.norm);
   backend.start(cam);backend.draw(obj);
   if(p.props.length){
    const token=p.studio?p.t:null;
    if(token===null||prevProps!==token){
     prevKit=equipment(p.props);normals(prevKit.pos,prevKit.idx,prevKit.norm);prevProps=token;
    }
    backend.draw(prevKit);
   }
   backend.finish();canvas.dataset.ready='true';
  },
  dispose(){backend.dispose();if(gl)gl.getExtension('WEBGL_lose_context')?.loseContext()}
 };
}
