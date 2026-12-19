/** FORMA studio icons — original solid geometry rendered with a small CPU ray marcher.
 * From the project directory: node tools/render-icons.mjs
 * Requires Node 24 and sharp in the local or bundled runtime. No network or browser.
 */
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { availableParallelism } from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
const {abs, min, max, sqrt, sin, cos, exp, pow, PI, atan2} = Math;
const clamp = v => max(0,min(1,v));
const len2 = (a,b) => sqrt(a*a+b*b);
const len3 = (a,b,c) => sqrt(a*a+b*b+c*c);
const mix = (a,b,t) => a+(b-a)*t;
const smoothUnion=(a,b,w)=>min(a,b)-pow(max(w-abs(a-b),0),2)/(4*w);
const sphere=(x,y,z,r)=>len3(x,y,z)-r;
const oval=(x,y,z,a,b,c)=>(len3(x/a,y/b,z/c)-1)*min(a,b,c);
const bevel=(a,b,r)=>min(max(a,b),0)+len2(max(0,a),max(0,b))-r;
const roundRect=(x,y,z,w,h,d,r)=>{
 x=abs(x)-w+r;y=abs(y)-h+r;z=abs(z)-d+r;
 return min(0,max(x,y,z))+len3(max(x,0),max(y,0),max(z,0))-r;
};
// Axial components are coaxial lathed parts. Radius includes the fillet.
const drum=(x,y,z,r,h,b)=>bevel(len2(x,y)-r+b,abs(z)-h+b,b);
const torus=(x,y,z,r,w)=>len2(len2(x,y)-r,z)-w;
function view(yaw,pitch,roll){
 const c=cos(yaw),s=sin(yaw),t=sin(pitch),u=cos(pitch),a=cos(roll),b=sin(roll);
 return [c*a,c*b,-s,t*s*a-u*b,t*s*b+u*a,t*c,u*s*a+t*b,u*s*b-t*a,u*c];
}
const views=[view(.30,.34,.07),view(-.44,.05,.58),view(-.1,.06,-.09),view(.45,.38,-.03),view(-.26,.19,-.14),view(-.39,.26,-.20),view(.10,-.08,-.11),view(.34,.15,.16)];
const lime=0,titanium=1,olive=2,forest=3,porcelain=4,leaf=5;
const materials=[
 // Linear-light base, specular strength and roughness.
 [[.644,.925,.061],.68,.22],[[.60,.65,.66],.82,.26],[[.124,.185,.068],.63,.28],
 [[.019,.036,.026],.52,.32],[[.85,.9,.83],.44,.29],[[.275,.54,.034],.58,.27]
];
let near, surface;
function part(distance,material){if(distance<near){near=distance;surface=material}}
function ring(x,y,z,R,r,start,sweep,material){
 const a=(atan2(y,x)-start+4*PI)%(2*PI);
 if(a<sweep) part(torus(x,y,z,R,r),material);
 else {const t=start+(a-sweep<2*PI-a?sweep:0);part(sphere(x-R*cos(t),y-R*sin(t),z,r),material)}
}
function activity(x,y,z){
 // Three open rings tilted into a shallow stack. Rounded ends mark the gaps.
 ring(x,y,z+.12,.82,.121,.29,5.53,lime);
 ring(x,y,z-.025,.54,.12,1.74,4.99,titanium);
 ring(x,y,z-.16,.269,.119,3.9,4.55,leaf);
}
function dumbbell(x,y,z){
 const a=abs(x);
 part(drum(y,z,x,.098,.74,.034),titanium);
 // Knurling and mirrored collars.
 part(drum(y,z,x,.112,.356,.031),olive);
 if(a<.32)part(torus(y,z,(a+.011)% .061-.0305,.107,.009),titanium);
 part(drum(y,z,a-.426,.188,.091,.043),titanium);
 part(drum(y,z,a-.60,.437,.137,.083),lime);
 part(drum(y,z,a-.76,.34,.062,.034),forest);
 part(drum(y,z,a-.866,.377,.109,.063),leaf);
 part(drum(y,z,a-.963,.224,.044,.035),olive);
 part(drum(y,z,a-1.016,.113,.067,.028),titanium);
 part(drum(y,z,a-1.077,.061,.011,.006),forest);
}
function apple(x,y,z){
 const h=y+.168,s=1-.11*h;
 const u=x*s;
 const lobes=smoothUnion(oval(u-.222,h,z,.522,.66,.61),oval(u+.222,h,z,.522,.66,.61),.095);
 const body=smoothUnion(lobes,oval(u,h-.025,z,.59,.515,.624),.146);
 part(body,lime);
 const a=x+.09*(y-.29)-.035*sin(y*8);
 part(oval(a,y-.54,z+.016,.049,.277,.048),olive);
 const i=x-.259,j=y-.683,k=z-.013;
 const along=.847*i+.532*j,across=-.532*i+.847*j;
 const width=1-abs(along)*.91;
 part(oval(along,(across+.095*along*along)/width,k+.23*across-.13*abs(across),.335,.139,.077),leaf);
}
function bars(x,y,z){
 for(let i=0;i<3;i++){
  const h=.346+i*.247;
  part(roundRect(x-(i-1)*.57,y+.842-h,z,.235,h,.248,.095),[titanium,leaf,lime][i]);
 }
}
function sparkle(x,y,z,size,m){
 x=abs(x/size);y=abs(y/size);z=abs(z/size);
 // A concave four-sided boundary with a convex polished face.
 const q=.941,dx=min(x,q)-q,dy=min(y,q)-q;
 const outline=max(q-.016-len2(dx,dy),max(x,y)-q);
 const h=.051+.16*max(0,1-len2(x,y)/.91);
 part(bevel(outline,z-h,.067)*size*.84,m);
}
function coach(x,y,z){
 sparkle(x+.071,y+.054,z,.95,lime);
 sparkle(x-.59,y-.585,z-.03,.279,titanium);
}
function clock(x,y,z){
 part(drum(x,y,z,.791,.191,.114),olive);
 part(drum(x,y,z-.111,.768,.131,.082),titanium);
 part(torus(x,y,z-.225,.665,.068),lime);
 part(drum(x,y,z-.212,.649,.059,.033),forest);
 part(drum(x,z,y-.806,.081,.121,.027),titanium);
 part(drum(x,z,y-.942,.19,.081,.047),lime);
 const r=len2(x,y),a=atan2(y,x),delta=(a+PI+PI/12)%(PI/6)-PI/12;
 if(r>.428)part(roundRect(r*cos(delta)-.528,r*sin(delta),z-.274,.054,.016,.014,.011),porcelain);
 part(roundRect((x-y)*.707+.178,(x+y)*.707,z-.301,.221,.043,.029,.026),porcelain);
 part(roundRect((x*.5+y*.866)-.198,-x*.866+y*.5,z-.308,.253,.038,.031,.025),lime);
 part(drum(x,y,z-.329,.086,.043,.024),titanium);
}
function water(x,y,z){
 // Tangent spherical lower bowl, conical shoulder and soft tip.
 const radius=len2(x,z),height=y+.258;
 const ny=.438,nx=sqrt(1-ny*ny),center=(.605-.119)/ny;
 const side=nx*radius+ny*height-.605;
 const drop=height<.605*ny?sphere(x,height,z,.605):height>center+.119*ny?sphere(x,height-center,z,.119):side;
 part(drop*.8,lime);
}
function moon(x,y,z){
 const rim=len2(x+.02,y)-.776;
 const scoop=.746-len2(x-.425,y-.358);
 part(bevel(max(rim,scoop),abs(z)-.036,.13),lime);
 sparkle(x-.365,y-.312,z,.34,titanium);
}
const scenes=[activity,dumbbell,apple,bars,coach,clock,water,moon];
const size=256,ss=2,work=size*ss;
function raster(index){
 const v=views[index],object=scenes[index];
 function scene(x,y,z){
  near=1e3;surface=0;
  object(v[0]*x+v[1]*y+v[2]*z,v[3]*x+v[4]*y+v[5]*z,v[6]*x+v[7]*y+v[8]*z);
  return near;
 }
 const pixel=Buffer.alloc(work*work*4),step=2.94/work;
 let left=work,top=work,right=0,bottom=0;
 for(let j=0;j<work;j++)for(let i=0;i<work;i++){
  const x=(i+.5-work/2)*step,y=(work/2-j-.5)*step;
  let z=1.45,d=1;
  for(let k=0;k<116&&z>-1.38;k++){
   d=scene(x,y,z);
   if(d<.00045)break;
   z-=d*.91;
  }
  if(z<=-1.38||d>.00045)continue;
  const material=surface;
  const eps=.0014;
  const dx=scene(x+eps,y,z)-scene(x-eps,y,z),dy=scene(x,y+eps,z)-scene(x,y-eps,z),dz=scene(x,y,z+eps)-scene(x,y,z-eps);
  const len=len3(dx,dy,dz)||1,nx=dx/len,ny=dy/len,nz=dz/len;
  let ao=0;
  for(let n=1;n<=5;n++){
   const f=.017*n*n;
   ao+=clamp((f-scene(x+nx*f,y+ny*f,z+nz*f))/f)*(.255-n*.031);
  }
  const occ=clamp(1-ao*1.26);
  const key=max(0,-.498*nx+.708*ny+.501*nz);
  let shade=1;
  if(key>.01){
   for(let s=.023,k=0;k<26&&s<1.6;k++){
    const h=scene(x-.498*s+.012*nx,y+.708*s+.012*ny,z+.501*s+.012*nz);
    shade=min(shade,clamp(4.5*h/s));if(shade<.01)break;
    s+=max(.017,h);
   }
  }
  const [base,spec,rough]=materials[material];
  const rx=2*nz*nx,ry=2*nz*ny,rz=2*nz*nz-1;
  const soft=(x,y,z,a,b)=>exp(-pow((rx-x)/a,2)-pow((ry-y)/b,2)-pow((rz-z)/.69,2));
  const stream=soft(-.62,.61,.44,.58,rough)*.65+soft(-.68,.50,.52,.33,.28)*.31;
  const strip=soft(.90,.05,-.26,rough*.56,.87)*.44+soft(.07,-.90,-.31,.82,.17)*.23;
  const rim=pow(1-clamp(nz),3)*(.42+.3*ny);
  const shine=(stream*shade+strip+rim)*spec*occ;
  const diffuse=(.207+.697*key*(.42+.58*shade)+.116*ny+.08*max(0,nx))*occ;
  const ptr=(j*work+i)*4;
  for(let ch=0;ch<3;ch++){
   const bounce=[.69,.9,.28][ch]*.052*max(0,-ny);
   const floor=material===titanium?(.05+.51*clamp(ry*.9+.29)+.087*rz+.08*exp(-pow((ry+.56)/.08,2))):0;
   const c=base[ch]*(diffuse+floor+bounce)+shine+[.01,.017,.009][ch]*occ;
   pixel[ptr+ch]=Math.floor(255*pow(clamp(c),1/2.2)+.5);
  }
  pixel[ptr+3]=255;left=min(left,i);top=min(top,j);right=max(right,i);bottom=max(bottom,j);
 }
 return {pixel,box:{left,top,width:right-left+1,height:bottom-top+1}};
}
if(!isMainThread){
 const result=raster(workerData);
 parentPort.postMessage(result,[result.pixel.buffer]);
}else{
 const require=createRequire(import.meta.url);
 const sharp=require(require.resolve('sharp',{paths:[process.cwd(),`${homedir()}/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules`]}));
 const output=fileURLToPath(new URL('../dist/assets/icons.webp',import.meta.url));
 const layers=[];
 let next=0;
 async function renderQueue(){
  while(next<scenes.length){
   const index=next++;
   const {pixel,box}=await new Promise((resolve,reject)=>{
    const worker=new Worker(new URL(import.meta.url),{workerData:index});
    worker.once('message',resolve);worker.once('error',reject);
   });
   const {data,info}=await sharp(pixel,{raw:{width:work,height:work,channels:4}}).extract(box).resize(232,232,{fit:'inside'}).png().toBuffer({resolveWithObject:true});
   layers[index]={input:data,left:index*size+Math.floor((size-info.width)/2),top:Math.floor((size-info.height)/2)};
  }
 }
 await Promise.all(Array.from({length:min(4,availableParallelism())},renderQueue));
 const info=await sharp({create:{width:size*8,height:size,channels:4,background:'#00000000'}}).composite(layers).webp({quality:94,alphaQuality:100,effort:6}).toFile(output);
 console.log(`Rendered ${info.width} × ${info.height} RGBA, ${info.size} bytes`);
}
