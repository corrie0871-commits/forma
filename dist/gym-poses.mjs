import {stations} from './stations.mjs';
// Original metre-scale teaching models. Local +Z points forwards.
// Articulation and equipment share the same ankle, hand and shoulder targets.
import {X,Y,Z,cos,sin,add,sub,mul,cross,unit,along,ik} from './kinematics.mjs';
const ids=s=>new Set(s.trim().split(/\s+/));
export const gymKeys=ids(`
 hipin legpress legextension singlepress hacksquat smithsquat dbsplit
 hipmachine hipout glutekick cablekick barhip kbsumo
 seatedcurl lyingcurl standingcurl barrdl cablepull dbleg
 calfpress calfmachine standingcalf smithcalf dbone singlepresscalf
 chestpress pecdeck inclinepress dbbench benchpress cablefly dbfly
 pulldown machinerow cablerow assistpull straightpull barrow
 machineohp machinelateral reversepec cablelateral facepull dbfront
 preachercurl tricepmachine ropepush cablecurl barcurl dbconcentration
 abmachine pallof cablecrunch chairraise ballcrunch dbside`);
export const gymSides=ids('singlepress dbsplit glutekick cablekick standingcurl dbleg dbone singlepresscalf cablelateral dbconcentration pallof dbside');
const views=[
 [25,15,'hipin'],
 [18,9,'cablefly'],[36,14,'pecdeck'],[32,32,'dbfly'],
 [117,12,'tricepmachine ropepush'],
 [84,10,'seatedcurl'],
 [77,11,'legpress singlepress'],
 [62,12,'seatedcurl hipout'],
 [112,7,'hipmachine barhip'],
 [145,11,'dbone standingcalf'],
 [46,13,'cablecrunch abmachine'],
 [125,12,'pulldown'],
 [67,14,'legpress singlepress legextension dbsplit hacksquat smithsquat'],
 [125,17,'hipmachine barhip glutekick cablekick seatedcurl lyingcurl standingcurl barrdl dbleg cablepull'],
 [136,8,'calfpress singlepresscalf calfmachine standingcalf smithcalf dbone'],
 [35,16,'hipout kbsumo chestpress pecdeck inclinepress cablefly dbfront'],
 [50,28,'dbbench benchpress ballcrunch'],
 [142,12,'pulldown machinerow cablerow assistpull straightpull barrow reversepec facepull'],
 [24,11,'machineohp machinelateral cablelateral dbside pallof'],
 [54,14,'preachercurl tricepmachine ropepush cablecurl barcurl dbconcentration abmachine cablecrunch chairraise']
];
export function gymView(key){
 const [angle,elevation]=views.find(v=>v[2].split(' ').includes(key))||[45,10];
 return {angle,elevation,low:elevation>18};
}
const sits=ids('hipin legextension hipout seatedcurl calfmachine chestpress inclinepress pecdeck pulldown machinerow machineohp machinelateral reversepec preachercurl tricepmachine dbconcentration abmachine');
const sleds=ids('legpress singlepress calfpress singlepresscalf');
const toes=ids('calfpress singlepresscalf calfmachine standingcalf smithcalf dbone');
const upper=ids('chestpress inclinepress pecdeck machineohp machinelateral pulldown machinerow reversepec preachercurl tricepmachine abmachine');
const towerKeys=ids('ropepush cablecurl facepull straightpull cablelateral pallof cablekick cablepull cablecrunch');
const hinges=ids('barrdl dbleg cablepull barrow');
const flat=ids('dbbench benchpress dbfly ballcrunch');
const hip=ids('hipmachine barhip');
const smith=ids('smithsquat smithcalf');
const bearings=[-1,1];
export function gymPose(key,v,t){
 const is=k=>key===k,any=keys=>keys.split(' ').includes(key);
 const props=[],limbs=[],body={key,phase:v,t,side:1,props,limbs,studio:true};
 const box=(p,size,mat='frame',angle=0)=>props.push({kind:'box',p,size,mat,angle});
 const rod=(a,b,r=.025,mat='frame')=>props.push({kind:'tube',a,b,r,mat});
 const bar=(p,w,r=.02,mat='steel')=>rod(add(p,X,-w/2),add(p,X,w/2),r,mat);
 const ball=(p,r,mat='foam')=>props.push({kind:'ball',p,r,mat});
 const cable=(a,b)=>rod(a,b,.006,'wire');
 const joint=(p,r=.049)=>{
  bar(p,.077,r,'iron');bar(p,.081,r*.61,'alloy');bar(p,.084,r*.29,'mint');
 };
 const cushion=(p,size,a=0)=>{
  box(p,size,'leather',a);
  box(add(p,[0,-cos(a),-sin(a)],size[1]*.47),[size[0]*.93,.024,size[2]*.96],'frame',a);
 };
 const roller=(p,w,r=.066)=>{
  bar(p,w+.06,.023,'alloy');bar(p,w,r,'foam');
  for(const s of bearings)bar(add(p,X,s*w*.48),.012,r*1.012,'mint');
 };
 const floor=(x,z,w=.57)=>{
  box([x,.034,z],[w,.057,.097]);
  for(const s of bearings)box([x+s*(w/2-.039),.033,z],[.083,.065,.115],'rubber');
 };
 const bench=(z,h,depth=.43,w=.396)=>{
  cushion([0,h-.034,z],[w,.068,depth]);
  for(const s of bearings){
   const f=z+s*depth*.39;floor(0,f,w+.07);
   rod([0,.06,f],[0,h-.062,z+s*depth*.29],.042);
  }
  rod([0,.119,z-depth*.37],[0,.119,z+depth*.37],.033);
 };
 const tower=(x,z,h=1.81)=>{
  floor(x,z,.39);
  for(const s of bearings){
   box([x+s*.147,h/2,z],[.043,h,.067]);
   rod([x+s*.074,.116,z],[x+s*.074,h-.071,z],.011,'alloy');
  }
  box([x,h-.03,z],[.336,.068,.093]);
  for(let j=0;j<10;j++){
   const up=j>5?t*.16:0,y=.15+.038*j+up;
   box([x,y,z],[.249,.032,.136],j===6?'trim':'iron');
   box([x,y,z+.069],[.028,.017,.008],j===6?'mint':'alloy');
  }
  const hub=[x,h-.089,z];joint(hub,.061);
  cable([x,.496+t*.16,z],hub);
  return hub;
 };
 const plate=(p,side=1,r=.159)=>{
  const axis=(z)=>add(p,X,z*side);
  rod(axis(-.029),axis(.029),r,'rubber');
  rod(axis(.03),axis(.036),r*.87,'iron');
  rod(axis(.037),axis(.042),r*.74,'frame');
  rod(axis(.043),axis(.054),.038,'alloy');
  rod(axis(.055),axis(.058),.02,'mint');
 };
 const barbell=(p,w=1.42,r=.155)=>{
  if(is('barcurl')){
   for(const side of bearings){
    let previous=p;
    for(const [x,h] of [[.093,0],[.147,-.035],[.274,.022],[.331,0],[w/2,0]]){
     const q=add(add(p,X,x*side),Y,h);rod(previous,q,.015,'alloy');previous=q;
    }
   }
  }else bar(p,w,.015,'alloy');
  for(const s of bearings){
   const q=add(p,X,s*(w/2-.102));
   plate(q,s,r);bar(add(q,X,-s*.047),.014,.052,'trim');
  }
 };
 const dumb=(p,dir)=>{
  const a=unit(dir);rod(add(p,a,-.13),add(p,a,.13),.016,'alloy');
  for(const s of bearings){
   const ax=n=>add(p,a,n*s);
   rod(ax(.051),ax(.062),.037,'alloy');
   rod(ax(.062),ax(.129),.081,'rubber');rod(ax(.128),ax(.134),.072,'frame');
   rod(ax(.134),ax(.138),.062,'carbon');rod(ax(.138),ax(.141),.031,'trim');
   rod(ax(.141),ax(.144),.026,'iron');rod(ax(.144),ax(.146),.012,'alloy');
  }
 };
 let H=[0,.88,0],angle=0,roll=0,head=0,footX=.139;
 const seated=sits.has(key),sled=sleds.has(key),calf=toes.has(key);
 const unilateral=any('singlepress singlepresscalf');
 let lift=calf?.061*t:0;
 if(seated){H=[0,.512,0];angle=is('inclinepress')?-22:any('machinerow reversepec')?8:is('dbconcentration')?27:0}
 if(sled){angle=-18;H=[0,.528,-.02]}
 if(is('cablerow')){H=[0,.427,0];angle=4-8*t}
 if(is('lyingcurl')){H=[0,.694,0];angle=89;head=-7}
 if(hip.has(key)){
  angle=-58-31*t;
  H=[0,.527-.485*cos(angle),.485*sin(-angle)];
  head=15+8*t;
 }
 if(flat.has(key)){
  angle=is('ballcrunch')?-103+41*t:-90;
  H=[0,is('ballcrunch')?.665:.555,0];head=is('ballcrunch')?7:0;
  body.flex=is('ballcrunch')?t:0;
 }
 if(hinges.has(key)){
  angle=is('barrow')?52:7+43*t;head=-angle*.15;
  H=[0,is('barrow')?.793:.87-.089*t,is('barrow')?-.156:-.038-.15*t];
  if(is('dbleg'))H[0]=-.086;
 }
 if(any('smithsquat hacksquat kbsumo')){
  const hack=is('hacksquat');
  angle=hack?-27:is('smithsquat')?9+7*t:8+22*t;
  H=[0,(hack?.952:.88)-.24*t,hack?-.30+.24*t*sin(27):-.143*t];
  footX=is('kbsumo')?.228:.156;
 }
 if(is('dbsplit')){H=[0,.812-.191*t,.008];angle=8}
 if(any('standingcalf smithcalf dbone')){H=[0,.93+lift,.044*t];if(is('dbone')){H[0]=.086;H[1]-=.05}}
 if(is('standingcurl')||any('glutekick cablekick')){H=[-.08,.872,.002];angle=is('glutekick')?25:8}
 if(is('assistpull')){H=[0,.89+.293*t,0];angle=-6}
 if(any('straightpull cablefly ropepush')){angle=is('straightpull')?19:9;H=[0,.846,-.058]}
 if(is('dbside'))roll=-17*t;
 if(is('chairraise'))H=[0,1.016,-.035+.045*t];
 if(is('abmachine')){angle=4+32*t;head=6;body.flex=t}
 if(is('cablecrunch')){H=[0,.467,-.099-.042*t];angle=18+48*t;head=9;body.flex=t}
 const U=[-sin(roll)*cos(angle),cos(roll)*cos(angle),sin(angle)],R=[cos(roll),sin(roll),0],F=cross(R,U);
 const local=(x,y,z)=>add(add(add(H,R,x),U,y),F,z);
 const C=local(0,.485,.004);
 Object.assign(body,{H,U,R,F,C,angle,head});
 for(const s of [1,-1]){
  const a=s===1,hip=local(s*.102,0,0);
  let foot=[s*footX,.074,0],knee,pole=[s*.12,0,1],pitch=0,yaw=0;
  if(seated){
   const out=is('hipin')?36-31*t:is('hipout')?8+30*t:is('dbconcentration')?33:7;
   knee=add(hip,[s*sin(out),0,cos(out)],.399);
   foot=add(knee,[0,-.41,.018]);yaw=s*out;
   if(is('legextension')||is('seatedcurl')){
    const b=is('legextension')?4+77*t:80-87*t;
    foot=add(knee,[0,-cos(b),sin(b)],.410);pitch=-b*.84;
   }
   if(is('calfmachine')){knee[1]+=.065*t;foot[1]+=.065*t;foot[2]+=.039*t;pitch=25*t}
  }
  if(sled){
   const dist=calf?.731+.047*t:.463+.292*t;
   foot=[s*.126,.478,dist];
   pitch=calf?-87+20*t:-87;pole=[s*.05,1,.21];
   if(unilateral&&!a){foot=[-.204,.131,.355];pitch=0}
  }
  if(is('cablerow')){foot=[s*.136,.219,.737];pole=[s*.09,1,0];pitch=-55}
  if(is('lyingcurl')){
   knee=[s*.116,.664,-.395];
   const b=7+88*t;foot=add(knee,[0,sin(b),-cos(b)],.409);pitch=91+b;
  }
  if(flat.has(key)||any('hipmachine barhip')){
   foot=[s*.189,.074,is('ballcrunch')?.47:flat.has(key)?.345:.84];pole=[s*.106,1,0];
  }
  if(any('glutekick cablekick')&&a){
   const b=is('glutekick')?9+38*t:3+23*t;
   foot=add(hip,[.04,-cos(b),-sin(b)],is('glutekick')?.655+.113*t:.79);pitch=15*t;
  }
  if(is('standingcurl')&&a){knee=add(hip,[0,-.399,0]);foot=add(knee,[0,-cos(6+92*t),-sin(6+92*t)],.408);pitch=70*t}
  if(is('dbleg')&&a){const b=6+43*t;foot=add(hip,[.081,-cos(b),-sin(b)],.786);pitch=b}
  if(any('smithsquat hacksquat kbsumo')){yaw=s*(is('kbsumo')?26:9);foot[2]=is('hacksquat')?.197:is('smithsquat')?.12:0;if(is('hacksquat')){foot[1]=.153;pitch=-6}}
  if(is('cablefly')){foot[2]=a?.158:-.235;yaw=s*6}
  if(is('dbsplit')){foot[2]=a?.232:-.25;if(!a){foot[1]=.158;pitch=38}}
  if(any('standingcalf smithcalf dbone')){foot[1]+=(is('dbone')?0:.05)+lift;foot[2]=.042*t;pitch=25*t;if(is('dbone')&&!a){foot=add(hip,[-.1,-.666,-.197]);pitch=17}}
  if(is('assistpull')){knee=add(hip,[s*.022,-.40,.018]);foot=add(knee,[0,.039,-.409]);pitch=157}
  if(is('chairraise')){
   const b=5+75*t;knee=add(hip,[s*.025,-.4*cos(b),.4*sin(b)]);
   foot=add(knee,[0,-.41,-.1],.965);pitch=24;
  }
  if(is('cablecrunch')){knee=[s*.121,.084,.002];foot=[s*.121,.083,-.405];pitch=167}
  if(!knee)[knee,foot]=ik(hip,foot,pole,.401,.41);
  limbs.push({s,a,hip,knee,foot,pitch,yaw});
 }
 const [left,right]=limbs;
 const barPoint=add(C,[0,.017,-.091]);
 const hipWeight=local(0,.035,.137);
 const line=(x,y,z)=>add(add(add(C,R,x),U,y),F,z);

 for(const limb of limbs){
  const {a,s}=limb;
  let shoulder=line(s*.166,0,0),elbow,wrist,palm=null,load=false,axis=X;
  const arm=(e,w)=>{elbow=add(shoulder,unit(e),.252);wrist=add(elbow,unit(w),.228)};
  const reach=(target,pole=[s*.7,-1,-.45])=>{[elbow,wrist]=ik(shoulder,target,pole,.252,.228)};
  const grasp=(target,pole,dir=Z)=>{
   const hand=unit(dir);reach(add(target,hand,-.061),pole);palm=hand;load=true;
  };
  arm([s*.174,-1,.022],[s*.095,-1,.052]);
  if(seated||sled){
   reach(add(H,[s*.249,.038,.092]),[s,-.1,-1]);palm=Z;
  }
  if(is('lyingcurl')){grasp([s*.213,.532,.821],[s,-1,-.6],Z)}
  if(any('standingcurl glutekick cablekick'))grasp([s*.218,1.134,is('glutekick')?.567:.341],[s,-1,-.6]);
  if(hip.has(key)){grasp(add(hipWeight,X,s*.213),[s*.91,-.7,-.25],Z)}
  if(any('smithsquat smithcalf hacksquat')){
   grasp(add(barPoint,X,.366*s),[s*.49,-1,-.5],Y);
  }
  if(any('standingcalf dbone')){
   if(is('dbone')&&a){load=true;axis=Z}
   else grasp([s*.233,1.265,.29],[s,-1,-.55],Y);
  }
  if(any('dbsplit dbside')){
   if(is('dbsplit')||a){
    arm(add(mul(U,-1),R,s*.19),add(mul(U,-1),R,s*.11));load=true;axis=Z;
   }else {reach(local(s*.176,.044,.081));palm=Z}
  }
  if(is('kbsumo'))grasp([s*.056,C[1]-.477,C[2]+.15],[s,-1,-.3],[0,-1,.04]);
  if(hinges.has(key)){
   arm([s*.19,-1,.062],[s*.087,-1,.042]);
   if(is('barrow')){const b=91*t;arm([s*.228,-cos(b),-sin(b)],[s*.042,-1,.17-.095*t])}
   if(is('cablepull'))grasp(local(s*.041,.017,.118-.158*t),[s,-.2,-1],[0,-1,-.23]);
   else if(is('dbleg')&&!a)grasp([-.364,1.028,.253],[s,-1,-.41]);
   else {load=true;if(is('dbleg'))axis=Z}
  }
  if(is('dbfly')){
   const b=66-73*t;
   arm([s*sin(b+12),cos(b+12),.13],[s*sin(b-10),cos(b-10),.025]);
   load=true;axis=Z;
  }
  if(any('benchpress dbbench')){
   const x=is('dbbench')?.289-.142*t:.305;
   grasp([s*x,C[1]+.207+.294*t,C[2]+.103-.084*t],[s,-.75,.74],Y);
   if(is('dbbench'))axis=[.88,0,-s*.39];
  }
  if(any('chestpress inclinepress')){
   const y=is('inclinepress')?.32:.06;
   grasp(line(s*(.276-.089*t),-.102+y*t,.195+.299*t),[s,-.89,-.53],F);
  }
  if(any('pecdeck reversepec cablefly')){
   // Move through the shoulder; preserve elbow bend and radius across the arc.
   const b=63-71*(is('reversepec')?1-t:t);
   const ray=theta=>add(add(mul(R,s*sin(theta)),F,cos(theta)),U,-.105);
   arm(ray(b+12),ray(b-10));palm=null;axis=Y;load=true;
  }
  if(is('pulldown')){grasp([s*.32,1.481-.456*t,.144],[s*.78,-1,-.66],Y)}
  if(any('machinerow cablerow')){
   shoulder=add(shoulder,[0,0,.031-.063*t]);
   grasp(line(s*(.147+.087*t),-.101-.044*t,.498-.368*t),[s*.44,-.49,-1],Z);axis=Y;
  }
  if(is('assistpull'))grasp([s*.313,1.846,.082],[s*.91,-.92,-.56],Y);
  if(is('straightpull')){
   const b=108-89*t;arm([s*.133,-cos(b),sin(b)],[s*.056,-cos(b-5),sin(b-5)]);load=true;
  }
  if(is('machineohp')){grasp([s*(.32-.073*t),1.047+.451*t,.147],[s,-.91,-.21],Y)}
  if(is('machinelateral')){
   const b=13+68*t;arm([s*sin(b),-cos(b),.13],[s*.12,.17,1]);axis=Y;load=true;
  }
  if(is('cablelateral')&&a||is('dbfront')){
   const b=9+74*t,az=is('dbfront')?83:14;
   const dir=k=>[s*sin(k)*cos(az),-cos(k),sin(k)*sin(az)];
   arm(dir(b),dir(b+4));load=true;axis=[-s*sin(az),0,cos(az)];
  }
  if(is('facepull')){
   grasp(line(s*(.056+.221*t),.042+.106*t,.49-.32*t),[s,0,-.85],[0,.63,1]);axis=Y;
  }
  if(any('preachercurl barcurl cablecurl dbconcentration')){
   const pre=is('preachercurl'),b=pre?51+100*t:12+113*t;
   if(!is('dbconcentration')||a){
    arm(pre?[s*.077,-.765,.67]:[s*.1,-1,.072],[s*.017,-cos(b),sin(b)]);load=true;
    if(is('dbconcentration')){
     elbow=[.219,.556,.276];wrist=add(elbow,[0,-cos(b),sin(b)],.228);
    }
   }else{reach(add(limb.knee,[0,.092,-.08]));palm=Z}
  }
  if(is('tricepmachine')){
   const b=72-53*t;arm([s*.20,-.93,-.49+.31*t],[s*.054,-cos(b),sin(b)]);
   load=true;axis=Z;
  }
  if(is('ropepush')){
   const b=92-75*t;arm([s*.10,-1,.16],[-s*(.298-.31*t),-cos(b),sin(b)]);load=true;axis=Z;
  }
  if(any('abmachine cablecrunch ballcrunch')){
   if(is('ballcrunch')){reach(line(-s*.11,-.061,.147),[s,-1,.18]);palm=[-s,0,0]}
   else if(is('abmachine'))grasp(line(s*.19,-.051,.192),[s,-1,-.33],Y);
   else grasp(line(s*.131,.146,.109),[s,.15,1],U);
  }
  if(is('pallof')){grasp(line(s*.034,-.094,.205+.301*t),[s,-.52,-.85],Z);axis=Y}
  if(is('chairraise')){
   elbow=add(shoulder,[s*.055,-.242,0]);wrist=add(elbow,[0,.018,.227]);load=true;axis=Y;
  }
  const direction=unit(palm||sub(wrist,elbow)),grip=add(wrist,direction,.061);
  Object.assign(limb,{shoulder,elbow,wrist,direction,grip,axis,load});
  if(is('dbsplit')||any('dbbench dbfront dbfly')||a&&any('dbleg dbone dbconcentration dbside'))dumb(grip,axis);
 }
 const centre=along(left.grip,right.grip,.5);
 const handle=(l,u=l.axis,w=.171)=>{
  const a=unit(u);rod(add(l.grip,a,-w/2),add(l.grip,a,w/2),.021,'foam');
  for(const s of bearings)rod(add(l.grip,a,s*w*.47),add(l.grip,a,s*w*.52),.023,'mint');
 };
 const {trainingBench,crossStation,butterfly}=stations({box,rod,limbs,t,handle,cable,bar});
 const rack=(x,z,h)=>{
  floor(0,z,x*2+.16);
  for(const s of bearings){
   const q=s*x;
   box([q,h/2,z],[.061,h,.067]);
   box([q,.04,z+.085],[.087,.07,.68]);
   for(let i=0;i<7;i++)box([q,h-.14-.111*i,z+.035],[.02,.021,.006],'iron');
   box([q,h-.052,z],[.064,.023,.069],'mint');
  }
 };
 // Seated apparatus and linkage. A contrasting pivot and trim make moving
 // parts readable even when the exercise is shown at phone width.
 if(seated&&!any('pecdeck reversepec')){
  bench(.041,.427,any('hipout hipin')?.286:.41);
  const hasPad=!any('pulldown machinerow reversepec preachercurl dbconcentration abmachine');
  if(hasPad){
   const tilt=Math.min(0,angle);
   const z=-.151+.271*sin(tilt);
   cushion([0,.738,z],[.345,.078,.595],90+tilt);
   rod([0,.147,-.117],[0,.883,z-.054],.039);
  }
  if(any('machinerow preachercurl')){
   cushion([0,.833,.195],[.244,.081,.275],94);
   rod([0,.32,.168],[0,.814,.24],.03);
  }
  if(any('hipout hipin')||is('legextension')||is('seatedcurl')||is('calfmachine')){
   const high=tower(-.424,-.158,1.285);
   cable(high,[-.416,.276,.062]);rod([-.418,.098,-.151],[0,.111,.094],.034);
   for(const l of limbs){
    rod([l.s*.19,.396,.018],l.grip,.019,'alloy');handle(l,Z);
   }
  }
 }
 if(sled){
  bench(.035,.432,.414);
  cushion([0,.756,-.259],[.394,.09,.673],68);
  rod([0,.092,-.23],[0,.82,-.345],.041);
  const z=left.foot[2]+.078-.043*(calf?t:0);
  for(const s of bearings){
   rod([s*.19,.146,-.15],[s*.19,.146,1.034],.029,'alloy');
   rod([s*.18,.426,0],[s*.237,.566,.128],.023);handle(limbs.find(l=>l.s===s),Z);
  }
  floor(0,.987,.648);floor(0,-.225,.57);
  box([0,.144,z+.042],[.447,.091,.17],'frame');
  rod([0,.15,z+.042],[0,.556,z+.042],.052);
  box([0,calf?.645:.493,z+.016],[.528,calf?.192:.485,.055],'rubber');
  for(let i=0;i<(calf?3:8);i++)box([0,(calf?.585:.29)+i*.056,z-.015],[.486,.01,.014],'alloy');
  box([0,calf?.74:.74,z],[.531,.018,.061],'trim');
  const q=tower(-.479,.39,1.024);
  cable(q,[-.48,.11,.8]);cable([-.48,.11,.8],[0,.188,z+.035]);
  if(unilateral)box([-.203,.039,.425],[.154,.062,.235],'rubber');
 }
 if(any('legextension seatedcurl')){
  const anchor=add(left.knee,X,.13),point=add(along(left.foot,left.knee,.166),[0,0,is('legextension')?.068:-.071]);
  const pad=add(point,[0,is('legextension')?.05*t:-.062*(1-t),is('legextension')?-.063*t:.062*(1-t)]);
  roller([0,pad[1],pad[2]],.495);joint(anchor);
  rod(anchor,[anchor[0],pad[1],pad[2]],.028);rod([.194,.318,.22],anchor,.038);
  if(is('seatedcurl'))roller([0,.611,.29],.449,.045);
 }
 if(any('hipout hipin')){
  for(const l of limbs){
   const pivot=[l.s*.088,.334,.013],q=add(l.knee,[l.s*(is('hipin')?-.078:.084),.005,0]);
   const low=add(q,Y,-.168);
   rod(pivot,low,.027);joint(pivot);rod(low,q,.021);
   box(q,[.063,.185,.124],'leather');
   rod(low,[l.foot[0],.074,l.foot[2]],.023);
   box([l.foot[0],.032,l.foot[2]+.043],[.146,.035,.27],'rubber');
  }
 }
 if(is('calfmachine')){
  roller([0,left.knee[1]+.102,left.knee[2]-.076],.461,.054);
  rod([.268,left.knee[1]+.10,.305],[.292,.235,-.055],.035);
  joint([.292,.235,-.055]);box([0,.019,.538],[.476,.038,.152],'rubber');
 }

 if(any('lyingcurl standingcurl glutekick')){
  const prone=is('lyingcurl'),kick=is('glutekick'),h=prone?.574:1.14;
  if(prone){
   bench(.198,h,1.02,.427);
   for(const l of limbs){const q=[l.s*.22,.499,.805];rod([l.s*.18,.489,.64],q,.026);handle(l,Z)}
  }else{
   floor(0,-.24);floor(0,.474);
   for(const l of limbs){
    const p=add(l.grip,Z,.046);
    rod([p[0],.048,.459],p,.033);handle(l,X);
   }
   box([0,.049,.124],[.102,.059,.827]);
   cushion([0,kick?.963:.817,kick?.283:.153],[.287,.074,.177],81);
   rod([0,.157,.459],[0,kick?.95:.81,kick?.328:.199],.031);
  }
  const q=tower(-.453,prone?.482:.365,prone?1.094:1.28);
  const pivot=add(kick?left.hip:left.knee,X,.175);
  const pad=kick?add(left.foot,Z,-.064):add(along(left.foot,left.knee,.16),prone?[0,.074,0]:[0,0,-.071]);
  if(kick)box(pad,[.19,.208,.062],'rubber',-20);
  else roller(prone?[0,pad[1],pad[2]]:pad,prone?.43:.182,.057);
  rod(pivot,[pivot[0],pad[1],pad[2]],.028);rod([pivot[0],pad[1],pad[2]],pad,.017,'alloy');
  rod(pivot,[pivot[0],.049,prone?-.167:.31],.032);joint(pivot);
  cable(q,[-.453,.144,-.067]);
 }
 if(hip.has(key)){
  bench(-.027,.392,.291,.891);
  if(is('barhip')){barbell(hipWeight,1.483,.18);roller(hipWeight,.281,.053)}
  else{
   const axis=[.317,.29,.184];
   roller(hipWeight,.393,.067);bar(hipWeight,.764,.024,'alloy');
   for(const s of bearings){
    const q=[s*axis[0],axis[1],axis[2]],r=add(hipWeight,X,s*.317);
    rod(q,r,.033);joint(q);rod(q,[q[0],.05,.104],.036);
    rod([q[0],.044,.041],[q[0],.044,.96],.032);
    plate(add(r,X,s*.081),s,.127);
   }
   box([0,.015,.894],[.616,.033,.318],'rubber');
  }
 }
 if(is('kbsumo')){
  const p=add(centre,Y,-.177);ball(p,.105,'iron');
  for(const s of bearings)rod(add(p,[s*.069,.043,0]),add(centre,X,s*.102),.016,'trim');
  bar(centre,.226,.018,'alloy');
 }
 if(is('hacksquat')){
  const q=add(C,F,-.159),base=add(q,U,-.279);
  box([0,.053,.289],[.79,.086,.493],'rubber',-6);
  rack(.463,-.879,1.72);
  for(const s of bearings){
   const p=[s*.32,.067,.024],u=[s*.32,1.786,-.853];
   rod(p,u,.038,'alloy');rod(u,[s*.464,1.67,-.877],.042);
   rod(p,[s*.328,.058,-.879],.033);
   rod(add(q,X,s*.201),add(q,[s*.201,.114,.213]),.05,'leather');
   rod(add(q,X,s*.299),limbs.find(l=>l.s===s).grip,.026,'trim');
   plate(add(q,X,s*.45),s,.174);
  }
  bar(q,1.118,.031);cushion(base,[.452,.084,.734],63);
 }
 if(smith.has(key)){
  rack(.635,-.15,1.954);barbell(barPoint,1.747,.14);
  bar([0,1.927,-.15],1.329,.039);
  for(const s of bearings){
   rod([s*.54,.054,-.067],[s*.54,1.907,-.067],.022,'alloy');
   box([s*.54,barPoint[1],-.065],[.084,.138,.115]);
   box([s*.54,.87,-.065],[.09,.044,.125],'trim');
  }
 }
 if(any('dbone standingcalf smithcalf')){
  if(!is('dbone'))box([0,.027,.158],[.508,.054,.157],'rubber');
  if(!is('smithcalf')){
   const h=is('dbone')?1.255:1.721;
   floor(0,.367,.68);
   for(const l of limbs){
    if(is('dbone')&&l.a)continue;
    const x=l.s*.271;
    rod([x,.05,.353],[x,h,.353],.034);
    rod([x,1.23,.353],l.grip,.022);handle(l,Y);
    if(is('standingcalf')){
     const pad=add(l.shoulder,Y,.087);
     cushion(pad,[.118,.101,.285]);rod(pad,[x,pad[1],.353],.035);
     box([x,pad[1],.353],[.106,.102,.11],'trim');
    }
   }
   if(is('standingcalf'))tower(-.477,.339,h);
  }
 }
 if(is('dbleg')){floor(-.377,.24,.28);rod([-.38,.056,.243],right.grip,.038);handle(right,X)}
 if(any('barrdl barrow barcurl benchpress'))barbell(centre,is('barcurl')?1.045:1.459,is('barcurl')?.095:.158);
 if(any('dbbench benchpress dbfly')){
  trainingBench();
  if(is('benchpress')){
   rack(.48,-.742,1.164);
   for(const s of bearings){
    box([s*.482,1.087,-.65],[.07,.055,.207],'alloy');
    box([s*.48,1.13,-.55],[.07,.079,.032],'trim');
   }
  }
 }
 if(upper.has(key)&&!any('pecdeck reversepec')){
  const row=is('machinerow'),over=is('pulldown'),z=row?.75:over?.522:-.438;
  const height=over?1.828:is('machineohp')?1.674:1.381;
  const hub=tower(-.448,z,height);
  rod([-.456,.103,z],[0,.121,0],.036);
  if(over){
   const top=[0,1.74,.151];rod(hub,top,.035);joint(top);cable(top,centre);
   bar(centre,.888,.016,'alloy');roller([0,.603,.24],.471,.062);
   rod([-.26,.61,.244],[-.263,.084,.28],.037);
  }else{
   const mast=[0,height-.087,z];
   rod(hub,mast,.036);rod([0,.089,z],mast,.033);floor(0,z,.636);
   for(const l of limbs){
    const {s,grip:g}=l;
    let point=[s*.331,is('machineohp')?.743:height-.218,z];
    let target=add(g,X,s*.083);
    if(is('machinelateral')){
     point=add(l.shoulder,[s*.061,.017,-.142]);
     const q=add(l.elbow,[s*.055,-.024,0]);
     rod(point,q,.027);rod(q,g,.025,'alloy');rod(add(q,Z,-.079),add(q,Z,.08),.054,'leather');target=null;
    }
    if(is('tricepmachine'))point=[s*.346,.801,-.235];
    if(is('abmachine'))point=[s*.287,.736,-.056];
    if(is('preachercurl')){
     point=add(l.elbow,X,s*.117);
     if(s===1)cushion([0,.829,.135],[.501,.058,.291],37);
     bar(g,.166,.019,'alloy');
    }
    rod(mast,point,.028);
    joint(point,.044);
    if(target){rod(point,target,.025);rod(target,g,.017,'alloy')}
    handle(l);
   }
  }
 }
 if(is('cablerow')){
  bench(.068,.341,.464,.376);
  const q=tower(0,1.084,1.374),pulley=[0,.655,1.054];joint(pulley);cable(pulley,centre);
  rod([0,.117,0],[0,.09,1.082],.046);
  for(const l of limbs){
   box([l.foot[0],.22,.84],[.198,.313,.05],'rubber',-33);
   rod([0,.116,.913],[l.foot[0],.18,.864],.024);
   rod(l.grip,centre,.017,'alloy');handle(l,Y);
  }
 }
 if(any('assistpull chairraise')){
  const pull=is('assistpull');
  rack(.391,-.26,pull?1.94:1.384);
  for(const l of limbs){
   const x=l.s*.391;
   if(pull){
    rod([x,1.848,-.254],[x,1.848,.088],.028);
    bar([0,1.845,.082],.843,.022,'alloy');
    handle(l,X);
   }else{
    const q=add(l.elbow,Y,-.057);
    rod([x,1.178,-.266],q,.034);cushion(add(q,Z,.095),[.14,.079,.354]);
    rod(q,add(l.grip,Y,-.067),.025);handle(l,Y);
   }
  }
  if(pull){
   const y=left.knee[1]-.09;
   cushion([0,y,-.07],[.434,.084,.341]);rod([0,y,-.065],[0,y,-.484],.044);
   const top=tower(-.492,-.39,1.841);cable(top,[0,y,-.46]);
  }else cushion([0,1.188,-.164],[.342,.093,.576],90);
 }
 if(towerKeys.has(key)){
  const side=any('cablelateral pallof'),rear=is('cablepull'),low=any('cablecurl cablekick cablepull cablelateral');
  const x=side?-.83:0,z=side?.147:rear?-.811:is('cablekick')?.82:1.002;
  const h=low?.157:is('pallof')?1.25:is('facepull')?1.477:1.911;
  const hub=tower(x,z,2.106);
  const q=[x,h,z+(rear?.105:-.071)];joint(q);rod([x,h,z],q,.02);cable(hub,q);
  if(is('cablekick')){
   const cuff=along(left.foot,left.knee,.133);cable(cuff,q);
   rod(add(cuff,Y,-.041),add(cuff,Y,.041),.061,'trim');
   for(const l of limbs){rod([0,1.15,.81],l.grip,.018);handle(l,X)}
  }else if(is('cablelateral')){
   cable(q,left.grip);handle(left,Z);
  }else if(any('ropepush cablepull facepull cablecrunch')){
   const fork=add(centre,unit(sub(q,centre)),.232);
   cable(q,fork);
   for(const l of limbs){rod(l.grip,fork,.013,'trim');ball(l.grip,.031,'rubber')}
  }else{
   cable(q,centre);bar(centre,is('pallof')?.108:.538,.016,'alloy');
   for(const l of limbs)handle(l,X);
  }
 }
 if(is('cablefly'))crossStation();
 if(any('pecdeck reversepec'))butterfly(is('reversepec'));
 if(is('ballcrunch')){
  const q=[0,.307,-.253];ball(q,.334,'ball');
  for(const y of [-.134,-.071,0,.071,.134]){
   const r=Math.sqrt(.336**2-y*y);
   for(let i=0;i<16;i++){
    const point=j=>add(q,[r*cos(j*22.5),y,r*sin(j*22.5)]);
    rod(point(i),point(i+1),.003,'trim');
   }
  }
 }
 return body;
}
