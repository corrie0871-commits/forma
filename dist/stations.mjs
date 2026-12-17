// Original commercial-style equipment. Positions are in metres, +Z faces the viewer.
// Grip coordinates come from the same rig used by the athlete, including in mirror mode.
import {X,Y,Z,add,sub,unit,along,sin,cos,len} from './kinematics.mjs';

export function stations({box,rod,limbs,t,handle,cable,bar}){
 const cylinder=(c,u,width,r,mat)=>rod(add(c,u,-width/2),add(c,u,width/2),r,mat);
 const pin=(p,axis,r=.042)=>{
  cylinder(p,axis,.085,r,'rubber');
  cylinder(p,axis,.091,r*.7,'alloy');
  cylinder(p,axis,.094,r*.4,'iron');
  cylinder(p,axis,.096,r*.22,'mint');
 };
 const rail=(a,b,r=.039,mat='chrome')=>{
  rod(a,b,r,mat);rod(along(a,b,.03),along(a,b,.97),r*1.03,mat);
 };
 const foot=(x,z,w=.14)=>{
  box([x,.024,z],[w,.048,.15],'rubber');
  box([x,.054,z],[w*.83,.024,.14],'iron');
 };
 const pad=(x,y,z,w,h,d,mat='upholstery')=>{
  // Rounded padded face with a dark backing and restrained piping.
  const r=Math.min(.03,w*.15,h*.18);
  box([x,y,z],[w-2*r,h,d],mat);box([x,y,z],[w,h-2*r,d],mat);
  for(const a of [-1,1])for(const b of [-1,1]){
   cylinder([x+a*(w/2-r),y+b*(h/2-r),z],Z,d,r,mat);
  }
 };
 function trainingBench(){
  const z=-.302;
  for(const end of [-.816,.179]){
   bar([0,.081,end],.49,.04,'frame');
   for(const s of [-1,1])foot(s*.204,end,.105);
   rod([0,.074,end],[0,.345,end-(end-z)*.24],.046,'chrome');
   pin([0,.312,end-(end-z)*.207],X,.027);
  }
  box([0,.327,z],[.091,.079,1.107],'frame');
  box([0,.365,z],[.285,.027,1.15],'iron');
  for(const [at,d] of [[-.48,.815],[.124,.335]]){
   pad(0,.402,at,.312,.072,d);
   for(const s of [-1,1])box([s*.153,.405,at],[.005,.005,d*.91],'stitch');
  }
  for(const x of [-.078,.078])rod([x,.22,-.13],[x,.32,-.57],.017,'alloy');
  rod([0,.206,-.132],[0,.328,-.132],.031,'trim');
  box([0,.234,-.234],[.146,.029,.339],'iron',-11);
  for(let j=0;j<5;j++)bar([0,.256+j*.009,-.114-.052*j],.16,.009,'alloy');
 }
 function stack(x,z,h,rise,side){
  // Independent selector stack, guide rods, floating plates and selector pin.
  const y=h/2;
  box([x,y,z-side*.079],[.337,h-.077,.046],'iron');
  for(const s of [-1,1]){
   box([x+s*.163,y,z],[.059,h,.155],'chrome');
   rod([x+s*.083,.11,z],[x+s*.083,h-.041,z],.011,'alloy');
   box([x+s*.161,y,z+side*.078],[.023,h-.06,.005],'frame');
  }
  box([x,h-.043,z],[.395,.109,.19],'frame');
  box([x,h-.044,z+.099*side],[.194,.011,.007],'trim');
  box([x,.101,z],[.374,.095,.213],'iron');
  for(let i=0;i<13;i++){
   const lift=i>=8?rise:0,p=[x,.18+.034*i+lift,z];
   box(p,[.27,.029,.144],i===8?'metal':'carbon');
   box(add(p,Z,side*.075),[.027,.013,.008],i===8?'mint':'steel');
   box(add(add(p,Z,side*.074),X,-.092),[.028,.01,.009],'frame');
  }
  const at=[x,.452+rise,z];
  cylinder(add(at,Z,side*.103),Z,.064,.015,'trim');
  cylinder(add(at,Z,side*.139),Z,.016,.024,'mint');
  const top=[x,h-.122,z+.028*side];
  cylinder([x,.643+rise,z],Y,.093,.023,'alloy');
  rod([x,.671+rise,z],top,.006,'wire');pin(top,X,.065);
  return top;
 }
 function crossStation(){
  const z=-.452,h=2.135;
  box([0,h-.036,z],[2.239,.105,.118],'chrome');
  box([0,h-.036,z+.061],[1.75,.046,.008],'iron');
  for(const l of limbs){
   const {s,grip}=l,x=1.053*s,p=[.85*s,1.232,z+.274];
   const rise=Math.max(0,(len(sub(p,grip))-.52)*.49);
   const top=stack(x,z,h,rise,1);
   const post=.856*s;
   foot(x,z-.189);foot(post,z+.449);
   rail([x,.076,z-.20],[post,.073,z+.477],.049);
   rail([x,.1,z+.063],[post,.639,z+.169],.034,'frame');
   box([post,1.08,z+.168],[.069,2.042,.084],'alloy');
   box([post,1.091,z+.214],[.035,1.894,.008],'steel');
   for(let j=0;j<16;j++)box([post,.242+.11*j,z+.219],[.017,.018,.006],'carbon');
   rail([x,1.99,z],[post,2.099,z+.167],.045);
   box([post,1.235,z+.175],[.116,.24,.135],'frame');
   box([post,1.233,z+.25],[.093,.174,.053],'rubber');
   pin(p,X,.051);
   cylinder([post,1.32,z+.262],Z,.067,.02,'trim');
   rod(top,[post,2.045,z+.116],.007,'metal');rod([post,2.045,z+.116],p,.006,'alloy');
   const eye=add(grip,unit(sub(p,grip)),.137);
   cable(p,eye);cylinder(eye,unit(sub(p,grip)),.049,.018,'metal');
   for(const u of [-1,1])rod(eye,add(grip,Y,u*.088),.011,'carbon');
   handle(l,Y,.17);
   const hook=[s*.315,2.025,z+.23];
   rail([s*.386,2.106,z],hook,.027);
   rod(hook,[s*.536,1.948,z+.22],.021,'rubber');
   rod(hook,[s*.129,2.024,z+.23],.019,'rubber');
   box([s*.49,h-.08,z+.063],[.202,.013,.009],'trim');
  }
 }
 function butterfly(reverse){
  const side=reverse?-1:1,z=reverse?.813:-.54,h=1.726;
  const tower=stack(0,z,h,.203*t,side);
  for(const s of [-1,1]){
   const end=[s*.293,.075,reverse?-.165:.356];
   foot(s*.22,z);foot(end[0],end[2]);rail([s*.221,.079,z],end,.039,'frame');
   rail([s*.218,.083,z],[s*.168,.427,z],.033);
   rod([s*.163,h-.11,z],[s*.194,h-.092,.025],.045,'chrome');
  }
  bar([0,.089,z],.476,.038,'chrome');
  bar([0,.081,.084],.543,.036,'frame');
  box([0,.209,.057],[.114,.279,.114],'frame');
  box([0,.345,.057],[.078,.176,.078],'alloy');
  pin([0,.261,.129],Z,.027);
  pad(0,.428,.04,.375,.084,.375);
  const back=reverse?.205:-.13;
  box([0,.78,back-side*.055],[.289,.62,.052],'frame');
  pad(0,.772,back,.325,.644,.082);
  for(const s of [-1,1])box([s*.137,.765,back+side*.043],[.004,.531,.004],'stitch');
  rod([0,.15,.07],[0,.86,back-side*.097],.035,'chrome');
  const centre=[0,1.608,.029];
  rod(tower,centre,.019,'steel');bar(centre,.527,.048,'frame');
  for(const l of limbs){
   const {s,grip}=l,hub=[s*.166,1.545,reverse?.069:0];
   const end=[grip[0],1.517,grip[2]];
   cylinder(hub,Y,.048,.13,'carbon');cylinder(add(hub,Y,.025),Y,.023,.104,'chrome');
   cylinder(hub,Y,.147,.04,'alloy');cylinder(hub,Y,.159,.028,'trim');
   for(let j=0;j<5;j++)cylinder(add(hub,[s*sin(j*20),-.225,cos(j*20)],.098),Y,.016,.01,'alloy');
   rail(hub,end,.036,'chrome');pin(end,Y,.043);
   const elbow=add(end,[s*.023,-.238,.005]);
   rod(end,elbow,.031,'frame');rod(elbow,add(grip,Y,.103),.022,'alloy');
   handle(l,Y,.235);cylinder(add(grip,Y,-.124),Y,.012,.028,'trim');
  }
 }
 return {trainingBench,crossStation,butterfly};
}
