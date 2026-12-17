// Commercial training stations. All positions are in metres. +Z points forward.
// Alternating machines use a full crank cycle; strength lifts use a return stroke.
import {X,Y,Z,cos,sin,add,unit,along,ik,ease} from './kinematics.mjs';
const set=str=>new Set(str.split(' '));
export const cardioKeys=set('treadmill spin upright recumbent airbike elliptical stepmill erg ski climber');
export const clubKeys=new Set([...cardioKeys,...set('racksquat trapdead landrow backextension platepress beltsquat pullover viking inclinedb dipassist abwheel sledpush battlerope wallball suspension boxsquat wristcurl')]);
const views={
 treadmill:[67,11],spin:[63,13],upright:[69,9],recumbent:[60,14],airbike:[55,13],elliptical:[63,10],
 stepmill:[119,14],erg:[123,17],ski:[128,12],climber:[130,11],racksquat:[47,11],boxsquat:[64,14],
 trapdead:[47,14],landrow:[121,16],backextension:[125,6],platepress:[33,14],beltsquat:[44,17],pullover:[123,9],
 viking:[34,16],inclinedb:[43,24],dipassist:[115,13],abwheel:[48,22],sledpush:[122,11],
 battlerope:[47,15],wallball:[52,12],suspension:[130,10],wristcurl:[50,24]
};
export function clubView(k){
 const [angle,elevation]=views[k];return {angle,elevation,low:elevation>19};
}
export function clubPose(key,phase,t){
 const is=k=>k===key,any=keys=>keys.split(' ').includes(key),sides=[1,-1],props=[],limbs=[];
 const box=(p,size,mat='frame',angle=0)=>props.push({kind:'box',p,size,mat,angle});
 const rod=(a,b,r=.03,mat='frame')=>props.push({kind:'tube',a,b,r,mat});
 const shaft=(p,w,r=.02,mat='alloy',u=X)=>rod(add(p,u,-w/2),add(p,u,w/2),r,mat);
 const feet=(z,w=.62,y=.061)=>{
  shaft([0,y,z],w,.04,'chrome');
  for(const s of sides)box([s*(w/2-.038),y-.019,z],[.089,.08,.132],'rubber');
 };
 const hub=(p,r=.06,w=.18)=>{
  shaft(p,w,r,'rubber');shaft(p,w+.006,r*.79,'chrome');shaft(p,w+.014,r*.41,'carbon');shaft(p,w+.021,r*.2,'trim');
 };
 const wheel=(p,r,w,turn)=>{
  shaft(p,w,r,'rubber');shaft(p,w+.008,r*.90,'steel');shaft(p,w+.012,r*.85,'carbon');
  for(const s of sides)for(let j=0;j<9;j++){
   const a=turn+40*j,q=add(p,X,s*(w/2+.007));
   rod(add(q,[0,sin(a),cos(a)],.05),add(q,[0,sin(a-10),cos(a-10)],r*.825),.009,j?'steel':'trim');
  }
  hub(p,r*.19,w+.026);
 };
 const monitor=(z,h)=>{
  box([0,h,z],[.316,.186,.048],'carbon',19);box([0,h+.009,z-.026],[.267,.123,.007],'foam',19);
  for(let i=0;i<8;i++){const y=.016+.011*((i*3)%6);box([-.105+i*.03,h-.032+y/2,z-.045+y*.16],[.017,y,.007],i<4?'stitch':'mint',19)}
  shaft([0,h-.073,z-.053],.179,.009,'trim');
 };
 const stack=(x,z,h,rise)=>{
  box([x,h/2,z],[.315,h,.102],'carbon');
  for(const s of sides){
   box([x+s*.169,h/2,z],[.035,h,.148],'chrome');
   rod([x+s*.065,.13,z+.132],[x+s*.065,h-.04,z+.132],.011,'alloy');
  }
  for(let i=0;i<13;i++){
   const p=[x,.129+.036*i+(i>7?rise:0),z+.124];box(p,[.247,.031,.137],'iron');
   box(add(p,Z,.073),[.027,.015,.01],i===8?'mint':'metal');
  }
  const head=[x,h-.066,z+.13];hub(head,.057,.066);rod([x,.577+rise,z+.125],head,.006,'wire');return head;
 };
 const pad=(p,size,a=0)=>{
  box(p,size,'upholstery',a);
  box(add(p,[0,-cos(a),-sin(a)],size[1]/2),[size[0]*.96,.03,size[2]*.96],'carbon',a);
 };
 const bench=(h=.427,z=.045)=>{
  pad([0,h-.038,z],[.356,.076,.369]);
  for(const v of [-1,1]){feet(z+v*.196,.49);rod([0,.065,z+v*.196],[0,h-.046,z+v*.115],.043)}
 };
 const plate=(p,r=.183,w=.057,u=X)=>{
  shaft(p,w,r,'rubber',u);shaft(p,w+.007,r*.89,'iron',u);shaft(p,w+.01,r*.72,'frame',u);
  shaft(p,w+.018,r*.37,'carbon',u);shaft(p,w+.024,r*.20,'alloy',u);
 };
 const dumbbell=(p,w=.282)=>{
  shaft(p,w,.017);for(const s of sides){const x=add(p,X,s*(w/2-.032));plate(x,.081,.062);shaft(add(x,X,s*.046),.008,.018,'trim')}
 };
 const stroke=phase*360,cycling=any('spin upright recumbent airbike'),rack=any('racksquat boxsquat');
 const squat=rack||any('beltsquat wallball'),step=any('sledpush treadmill'),seated=any('platepress pullover wristcurl');
 const bikeHub=is('recumbent')?[0,.365,.594]:[0,.265,.136];
 const cart=is('erg')?ease((phase-.04)/.363)*ease((.96-phase)/.498):0;
 const pull=is('erg')?ease((cart-.535)/.465):0;
 let H=[0,.874,0],angle=0,head=0;
 if(cycling){H=is('recumbent')?[0,.532,-.018]:[0,.84,0];angle=is('recumbent')?-18:is('spin')?32:10}
 if(is('elliptical')){H=[0,1.013+.018*cos(2*stroke),-.018];angle=7}
 if(is('climber')){H=[0,1.088-.029*cos(2*stroke),-.078];angle=12}
 if(is('stepmill')){H=[0,1.354+.012*cos(2*stroke),-.014];angle=12}
 if(step){H=[0,(is('sledpush')?.756:.985)+.02*cos(2*stroke),is('sledpush')?-.226:0];angle=is('sledpush')?41:5}
 if(is('erg')){H=[0,.351,.354-.35*cart];angle=18-30*cart}
 if(is('ski')){H=[0,.88-.141*t,-.132*t];angle=7+49*t;head=-12*t}
 if(squat){H=[0,.878-(is('boxsquat')?.346:.298)*t,-.169*t];angle=7+18*t}
 if(is('trapdead')){H=[0,.519+.361*t,-.261+.254*t];angle=54-51*t;head=-angle*.27}
 if(is('landrow')){H=[0,.753,-.197];angle=52;head=-11}
 if(is('backextension')){H=[0,.724,0];angle=48+48*t;head=-5}
 if(seated){H=[0,.517,0];angle=is('wristcurl')?47:-6}
 if(is('viking')){H=[0,.848,-.094];angle=14}
 if(is('inclinedb')){H=[0,.521,0];angle=-58}
 if(is('dipassist')){H=[0,.965+.211*t,.019];angle=7}
 if(is('abwheel')){const lean=-17+78*t;H=[0,.083+.4*cos(lean),.4*sin(lean)];angle=72+2*t;head=-4}
 if(is('battlerope')){H=[0,.754+.017*t,-.115];angle=21-5*t}
 if(is('suspension')){angle=-38+24*t;H=[0,.074+.801*cos(angle),.284+.801*sin(angle)]}
 const U=[0,cos(angle),sin(angle)],F=[0,-sin(angle),cos(angle)],R=X;
 const local=(x,y,z)=>add(add(add(H,R,x),U,y),F,z);
 const C=local(0,.485,.004),at=(x,y,z)=>add(add(add(C,R,x),U,y),F,z);
 const body={key,phase,t:phase,studio:true,side:1,H,U,R,F,C,angle,head,props,limbs};
 const support=add(C,[0,.018,-.089]),hinge=[0,.076,is('landrow')?1.689:2.092];
 const gripHeight=is('landrow')?.546+.237*t:1.211+.36*t;
 const barLength=is('landrow')?1.551:2.167;
 const barEnd=[0,gripHeight,hinge[2]-Math.sqrt(barLength**2-(gripHeight-hinge[1])**2)];
 const carriage=is('abwheel')?[0,.113,.36+.83*t]:null;
 for(const s of sides){
  const hip=local(s*.102,0,0),a=stroke+(s>0?0:180),c=cos(a),d=sin(a);
  let knee,foot=[s*.143,.074,0],pitch=0,yaw=0,pole=[s*.089,0,1],pedal;
  if(cycling){
   pedal=add(bikeHub,[s*.124,.144*c,.144*d]);foot=add(pedal,[0,.078,-.089]);pole=[s*.123,1,.887];
   if(is('recumbent')){foot=add(pedal,[0,-.042,-.098]);pitch=-61}
  }
  if(is('elliptical')){pedal=[s*.15,.253+.097*c,.244*d];foot=add(pedal,[0,.087,-.027])}
  if(is('climber')){pedal=[s*.162,.407+.166*c,.051];foot=add(pedal,[0,.083,-.042])}
  if(is('stepmill')){
   const u=(a/180)%2,v=u<1?1-u:ease(u-1);
   pedal=[s*.123,.482+.184*v,.037+.228*v];foot=add(pedal,[0,.091+.114*Math.max(0,-d),-.082]);pitch=4*Math.max(0,-d);
  }
  if(step){
   const stride=is('sledpush')?.191:.212;
   foot=[s*.097,(is('treadmill')?.204:.074)+.128*Math.max(0,-d),stride*c-(is('sledpush')?.27:0)];
   pitch=(is('sledpush')?12:1)+45*Math.max(0,-d)*(.65-.35*c);
  }
  if(is('erg')){foot=[s*.129,.201,.736];pole=[s*.1,1,.1];pitch=-42}
  if(is('viking'))foot=[s*.142,.074,s*.135];
  if(squat||is('trapdead')){foot=[s*.165,is('beltsquat')?.126:.074,.034];yaw=9*s}
  if(is('backextension')){foot=[s*.121,.19,-.586];pitch=38;pole=[s*.09,-1,1]}
  if(seated){knee=add(hip,[.029*s,0,.397]);foot=add(knee,[0,-.406,.033])}
  if(is('inclinedb')){foot=[s*.215,.074,.374];pole=[s*.1,1,0]}
  if(is('dipassist')){knee=add(hip,[s*.031,-.397,0]);foot=add(knee,[0,.066,-.403]);pitch=165}
  if(is('abwheel')){knee=[s*.121,.083,0];foot=[s*.128,.094,-.406];pitch=166}
  if(is('suspension')){foot=[s*.103,.074,.284];pole=[s*.05,.1,1]}
  if(!knee)[knee,foot]=ik(hip,foot,pole,.401,.41);
  const shoulder=at(s*.166,0,0);
  let elbow,wrist,direction,load=false,axis=X;
  const grab=(p,dir=Z,ax=X,hint=[s*.63,-.91,-.42])=>{
   direction=unit(dir);axis=ax;load=true;
   [elbow,wrist]=ik(shoulder,add(p,direction,-.061),hint,.252,.228);
  };
  const extend=(upper,lower)=>{elbow=add(shoulder,unit(upper),.252);wrist=add(elbow,unit(lower),.228);direction=unit(lower)};
  extend([s*.28,-1,.093],[s*.1,-1,.181]);
  if(cycling){
   if(is('recumbent'))grab([s*.239,.536,.078],[0,-1,.18],Z);
   else if(is('airbike'))grab([s*.253,1.181,.37-.122*d],Z,Y);
   else grab([s*.208,is('spin')?1.035:1.159,is('spin')?.635:.474],[0,-.4,1],Z);
  }
  if(is('elliptical'))grab([s*.263,1.395,.322-.158*d],Z,Y);
  if(is('stepmill'))grab([s*.297,1.558,.355],Z,Z);
  if(is('climber'))grab([s*.253,1.735+.192*c,.37],[0,1,.25],X);
  if(is('treadmill'))extend([s*.157,-1,-.59*c],[s*.1,-.77-.62*c,1]);
  if(is('erg'))grab([s*.18,at(0,-.121,0)[1],C[2]+.496-.336*pull],[0,-.14,1],X,[s*.377,-.33,-1]);
  if(is('ski')){
   const deg=144-151*t;extend([s*.29,-cos(deg),sin(deg)],[s*.12,-cos(deg+17),sin(deg+17)]);load=true;axis=[0,cos(deg),-sin(deg)];
  }
  if(rack)grab(add(support,X,s*.367),[0,1,-.17]);
  if(is('beltsquat'))grab([s*.242,.981,.408],Z,Y);
  if(is('wallball'))grab(at(s*.135,-.099,.187),[0,.15,1],Y);
  if(is('trapdead')){extend([s*.39,-1,-.124],[s*.33,-1,-.042]);load=true;axis=Z}
  if(is('landrow'))grab(add(barEnd,X,s*.092),[0,-1,.112],Z,[s*.4,-.4,-1]);
  if(is('backextension')){grab(at(-s*.053,-.09,.123),[-s,.17,.08]);load=false}
  if(is('platepress'))grab(at(s*(.274-.083*t),-.088+.135*t,.208+.298*t),F);
  if(is('pullover')){
   const b=128-99*t;extend([s*.16,-cos(b),sin(b)],[s*.09,-cos(b+64),sin(b+64)]);load=true;
  }
  if(is('viking'))grab(add(barEnd,X,s*.203),[0,.65,.7],Z);
  if(is('inclinedb'))grab(add(C,[s*(.298-.132*t),.202+.297*t,.149-.085*t]),Y);
  if(is('dipassist'))grab([s*.288,1.169,.066],[0,-1,.11],Z,[s*.166,-.053,-1]);
  if(is('abwheel'))grab(add(carriage,X,s*.128),[0,-.98,.49+.86*t]);
  if(is('sledpush'))grab([s*.278,1.022,.556],Z,Y);
  if(is('battlerope')){extend([s*.216,-cos(24+45*t),sin(24+45*t)],[s*.2,-cos(51+42*t),sin(51+42*t)]);load=true;axis=Y}
  if(is('suspension'))grab(at(s*.175,-.102,.503-.321*t),F,Y,[s*.56,-.39,-1]);
  if(is('wristcurl')){
   elbow=add(shoulder,unit([-.023*s,-.297,-.11]),.252);wrist=add(elbow,[0,-.011,.2277]);direction=[0,sin(-27+63*t),cos(-27+63*t)];load=true;
  }
  const grip=add(wrist,direction,.061);
  limbs.push({s,hip,foot,knee,pitch,yaw,shoulder,elbow,wrist,direction,axis,load,grip,pedal});
 }
 const mid=along(limbs[0].grip,limbs[1].grip,.5);
 const handle=(l,len=.153)=>{shaft(l.grip,len,.021,'rubber',l.axis);for(const s of sides)shaft(add(l.grip,l.axis,s*len*.477),.01,.022,'mint',l.axis)};

 if(cycling){
  const low=is('recumbent'),fan=is('airbike'),fly=[0,fan?.367:.286,low?.793:fan?.678:.501];
  feet(-.299,.579);feet(fly[2]+.073,.579);
  box([0,.085,(fly[2]-.228)/2],[.105,.067,fly[2]+.399]);
  wheel(fly,fan?.344:.228,fan?.173:.101,stroke);
  rod([0,.081,fly[2]+.075],fly,.048);rod(fly,bikeHub,.076,'iron');
  rod([0,.077,-.214],bikeHub,.054);hub(bikeHub,.118,.162);
  pad([0,H[1]-.117,-.036],[low?.387:.213,.084,low?.385:.297]);
  rod([0,.097,-.168],[0,H[1]-.14,-.026],.036,'alloy');
  if(low){
   pad([0,.723,-.226],[.361,.088,.538],72);
   rod([0,.095,-.212],[0,.84,-.309],.038);
  }else rod(bikeHub,[0,H[1]-.22,-.04],.051);
  const z=low?.73:fan?.589:is('spin')?.711:.594,h=low?.989:is('spin')?1.14:1.32;
  rod(bikeHub,[0,h-.045,z],.031,'chrome');monitor(z,h);
  for(const l of limbs){
   const peg=add(l.pedal,X,-l.s*.03);
   rod(add(bikeHub,X,l.s*.095),peg,.019,'alloy');
   box(l.pedal,[.115,.032,.162],'rubber',low?-60:0);
   shaft(add(l.pedal,X,l.s*.061),.012,.02,'trim');
   const anchor=low?[0,.403,.016]:fan?[l.s*.253,.544,.556]:[0,h-.133,z-.066];
   if(fan){
    rod(peg,anchor,.02);rod([0,.508,.519],anchor,.032);hub(anchor,.047,.061);
   }
   rod(anchor,l.grip,.025,'chrome');handle(l,.188);
  }
 }
 if(is('elliptical')){
  feet(-.557,.66);feet(.76,.66);box([0,.079,.107],[.11,.079,1.32]);
  const centre=[0,.288,-.562];wheel(centre,.255,.216,stroke);rod(centre,[0,.096,-.557],.062);
  rod([0,.098,.728],[0,1.413,.508],.05);monitor(.493,1.507);
  for(const l of limbs){
   const {s,pedal,grip}=l,axle=[s*.23,1.027,.503],p=[s*.176,pedal[1]-.051,pedal[2]+.50];
   rod([s*.159,pedal[1]-.049,-.567+.096*sin(stroke)*s],p,.036,'alloy');
   rod(add(centre,X,s*.133),[s*.159,pedal[1]-.049,-.567+.096*sin(stroke)*s],.022);
   box(pedal,[.144,.047,.358],'rubber');box(add(pedal,Z,.172),[.151,.073,.024],'trim');
   rod(axle,p,.034);rod(axle,grip,.025,'chrome');handle(l,.256);hub(axle,.046,.063);
   rod([0,1.022,.566],axle,.031);
  }
 }
 if(is('treadmill')){
  feet(-.727,.747);feet(.763,.781);
  box([0,.079,0],[.748,.088,1.687]);box([0,.118,0],[.584,.026,1.662],'rubber');
  for(let i=0;i<13;i++)box([0,.132,((i-2*phase+13)%13-6)*.124],[.576,.003,.009],'iron');
  box([0,.171,.781],[.78,.117,.232],'carbon');
  for(const s of sides){
   box([s*.348,.13,0],[.092,.048,1.664],'chrome');
   rod([s*.349,.133,.72],[s*.349,1.144,.533],.042);
   rod([s*.349,1.14,.533],[s*.349,1.068,.024],.032,'rubber');
   box([s*.349,1.16,.54],[.083,.081,.094],'trim');
  }
  box([0,1.177,.556],[.763,.103,.19],'iron',15);monitor(.59,1.318);
 }
 if(is('stepmill')){
  feet(-.299,.824);feet(.938,.824);
  for(const s of sides){
   box([s*.33,.56,.338],[.122,.177,1.519],'iron',-39);
   rod([s*.328,.07,.881],[s*.33,1.64,.714],.045);
   rod([s*.323,.073,-.26],[s*.33,.85,.738],.057);
   rod([s*.328,.076,.885],[s*.33,.866,.697],.051);
  }
  for(let i=0;i<5;i++){
   const offset=(i-2*phase+5)%5-1;
   const p=[0,.482+.184*offset,.037+.228*offset];
   box(p,[.598,.046,.225],'rubber');box(add(p,[0,.023,-.099]),[.574,.009,.016],'trim');
   box(add(p,[0,-.092,-.099]),[.584,.164,.021],'frame');
  }
  for(const l of limbs){
   rod([l.s*.33,1.592,.715],l.grip,.029);handle(l,.287);
   rod(l.grip,[l.s*.301,1.302,-.066],.03,'rubber');
   rod([l.s*.301,1.302,-.066],[l.s*.33,.421,-.093],.028);
  }
  shaft([0,1.627,.711],.711,.033);monitor(.704,1.723);
 }
 if(is('climber')){
  feet(-.313,.685);feet(.64,.777);box([0,.049,.14],[.078,.071,.984]);
  box([0,1.056,.348],[.152,2.134,.163],'iron',7);
  for(const l of limbs){
   const {s,pedal,grip}=l;
   rod([s*.102,.071,.237],[s*.102,2.033,.456],.021,'chrome');
   const q=[s*.106,pedal[1],.269];rod(q,pedal,.029);
   box(q,[.08,.135,.098],'trim');box(pedal,[.164,.038,.222],'rubber');
   rod([s*.107,grip[1],.423],grip,.021);handle(l);
   rod([0,1.181,.354],[s*.277,.068,.621],.03);
  }
  monitor(.295,1.42);
 }
 if(is('erg')){
  feet(-.502,.49);feet(.905,.533);
  box([0,.18,.19],[.111,.081,1.497],'chrome');
  rod([0,.181,-.501],[0,.076,-.501],.036);
  pad([0,.251,H[2]],[.318,.056,.253]);
  const centre=[0,.445,1.326];wheel(centre,.239,.196,cart*278);
  rod([0,.075,.903],centre,.061);rod([0,.178,.872],centre,.045);
  rod(centre,[0,.995,1.199],.019,'alloy');monitor(1.196,1.035);
  for(const l of limbs){
   box(add(l.foot,[0,-.018,.08]),[.13,.05,.292],'rubber',-43);
   rod([0,.172,.806],[l.s*.137,.212,.827],.027);handle(l);
  }
  shaft(mid,.504,.016);rod([0,.607,1.138],mid,.007,'wire');
 }
 if(is('ski')){
  box([0,.017,.334],[.799,.037,1.408],'iron');wheel([0,.397,.842],.247,.219,t*330);
  rod([0,.052,.903],[0,1.619,.939],.061);monitor(.856,1.28);
  for(const l of limbs){
   const q=[l.s*.324,2.135,.799];
   rod([0,1.379,.924],q,.037);hub(q,.057,.064);
   rod(q,l.grip,.007,'wire');handle(l,.146);
   rod([l.s*.289,.062,.513],[0,1.021,.922],.028);
  }
 }
 if(rack){
  for(const s of sides){
   const x=s*.526;
   box([x,.048,0],[.093,.076,1.14]);
   for(const z of [-.413,.417]){
    box([x,.926,z],[.074,1.841,.074],'chrome');
    for(let j=0;j<13;j++)box([x,.466+.093*j,z+.039],[.021,.021,.005],'carbon');
    box([x,1.342,z],[.095,.058,.092],'trim');
   }
   rod([x,1.795,-.414],[x,1.795,.417],.037);
   box([x,.85,0],[.065,.054,.825],'iron');
   box([x,1.259,-.319],[.09,.063,.21],'rubber');
   plate(add(support,X,s*.663),.186);
  }
  shaft([0,1.779,.415],1.08,.023);shaft(support,1.612,.016);
  if(is('boxsquat')){box([0,.215,-.214],[.475,.425,.436],'iron');pad([0,.425,-.211],[.482,.043,.452])}
 }
 if(is('trapdead')){
  for(const l of limbs){
   const {s,grip}=l,pt=add(grip,Y,-.067);
   for(const end of sides){
    const corner=add(pt,Z,end*.193);
    rod(pt,corner,.018,'alloy');rod(corner,[0,pt[1],pt[2]+.319*end],.018,'alloy');
    rod(add(pt,Z,end*.081),add(grip,Z,end*.081),.015);
   }
   handle(l,.17);rod(pt,add(pt,X,s*.347),.022,'chrome');plate(add(pt,X,s*.213),.225);
  }
 }
 if(is('landrow')||is('viking')){
  const dir=unit(add(barEnd,hinge,-1));
  feet(hinge[2],.513);hub(hinge,.067,.137);
  rod(hinge,barEnd,.019,'chrome');plate(add(barEnd,dir,-.209),.136,.066,dir);
  shaft(add(barEnd,dir,-.132),.041,.038,'trim',dir);
  shaft(barEnd,is('landrow')?.203:.421,.022);
  for(const l of limbs){rod(barEnd,l.grip,.022);handle(l)}
  if(is('viking')){
   feet(.623,.537);rod([0,.055,.625],[0,1.054,.625],.041);
   shaft([0,1.054,.625],.297,.035,'rubber');
  }
 }
 if(is('backextension')){
  feet(-.679,.632);feet(.273,.678);box([0,.063,-.202],[.096,.069,.994]);
  rod([0,.089,-.568],[0,.63,.003],.051,'alloy');
  for(const s of sides){
   pad([s*.123,.593,-.075],[.212,.121,.278],-42);
   box([s*.121,.141,-.532],[.199,.045,.301],'rubber',42);
  }
  shaft([0,.294,-.594],.471,.068,'upholstery');
 }
 if(is('beltsquat')){
  feet(.422);feet(-.301);
  box([0,.026,0],[.742,.052,.883],'iron');
  const belt=add(H,Y,.026);
  shaft(belt,.32,.122,'foam');shaft(add(belt,Z,.113),.127,.021,'trim');
  const q=stack(-.534,.591,1.054,.259*(1-t));
  rod(q,[-.54,.095,.721],.007,'wire');rod([0,.081,0],belt,.008,'wire');
  for(const l of limbs){rod([l.s*.238,.016,.418],[l.s*.238,1.134,.416],.031);handle(l,.21)}
 }
 if(is('wallball')){
  props.push({kind:'ball',p:mid,r:.14,mat:'ball'});
  shaft(mid,.023,.141,'trim');
 }
 if(is('platepress')||is('pullover')){
  bench();pad([0,.731,-.19],[.356,.087,.618],84);
  feet(-.402,.83);rod([0,.054,-.402],[0,1.103,-.271],.047);
  if(is('pullover'))stack(-.462,-.303,1.391,.235*t);
  for(const l of limbs){
   const x=l.s*.364,pt=[x,is('pullover')?1.016:1.459,-.252];
   rod([0,1.08,-.279],pt,.038);hub(pt,.064,.092);
   const tip=[x,l.grip[1],l.grip[2]];
   rod(pt,tip,.031);rod(tip,l.grip,.021,'chrome');handle(l);
   if(is('platepress')){
    const peg=add(tip,X,l.s*.185);
    rod(tip,peg,.026,'alloy');plate(add(tip,X,l.s*.104),.154);
   }else{
    const pivot=add(l.elbow,Y,-.054);
    rod(pivot,tip,.022);shaft(pivot,.163,.044,'upholstery');
   }
  }
 }
 if(is('inclinedb')){
  bench(.428,.088);pad([0,.615,-.373],[.331,.074,.895],31);
  feet(-.701,.572);rod([0,.068,-.694],[0,.705,-.638],.042);rod([0,.081,.076],[0,.081,-.691],.038);
  for(const l of limbs)dumbbell(l.grip);
 }
 if(is('dipassist')){
  const q=stack(-.472,-.311,1.609,.206*(1-t));
  feet(.354,.729);feet(-.386,.824);
  for(const l of limbs){
   rod([l.s*.298,.063,.34],[l.s*.296,1.168,.349],.041);
   rod([l.s*.296,1.168,.349],l.grip,.024,'chrome');handle(l,.261);
   rod([l.s*.293,.082,.364],[l.s*.303,.06,-.385],.037);
  }
  const h=limbs[0].knee[1]-.087;
  pad([0,h,-.097],[.452,.087,.308]);rod([0,h,-.086],[0,h,-.344],.04);
  rod(q,[0,h,-.343],.007,'wire');rod([0,.062,-.343],[0,1.284,-.343],.032,'chrome');
 }
 if(is('abwheel')){
  wheel(mid,.11,.076,320*t);shaft(mid,.358,.017);for(const l of limbs)handle(l,.111);
  box([0,.012,-.124],[.614,.024,.553],'foam');
 }
 if(is('sledpush')){
  for(const l of limbs){
   const {s,grip}=l;
   box([s*.277,.05,.917],[.121,.081,.92],'carbon');
   rod([s*.277,.082,.581],grip,.035);handle(l,.298);
   rod([s*.277,.071,1.29],[s*.277,.52,1.29],.032);
  }
  box([0,.105,.92],[.623,.092,.399],'frame');
  rod([0,.115,.921],[0,.607,.921],.026,'chrome');
  for(let i=0;i<4;i++)plate([0,.185+i*.062,.921],.181,.049,Y);
  for(let j=0;j<6;j++)box([0,.008,((j-2*phase+6)%6)*.363-.802],[.65,.006,.024],'steel');
 }
 if(is('battlerope')){
  feet(1.83,.423);hub([0,.105,1.82],.078,.169);
  for(const l of limbs){
   let p=l.grip;
   for(let i=1;i<=27;i++){
    const u=i/27,y=.154+.124*cos(720*u-stroke);
    const q=[l.s*(.077*u+(1-u)*Math.abs(l.grip[0])),l.grip[1]*(1-u)**3+y*(1-(1-u)**3)*(1-u*.44),l.grip[2]+(1.82-l.grip[2])*u];
    rod(p,q,.024,i<3?'carbon':i%6===1?'trim':'chrome');p=q;
   }
  }
 }
 if(is('suspension')){
  const top=[0,2.185,.863];feet(.878,.764);
  for(const l of limbs){
   rod([l.s*.338,.056,.869],[l.s*.334,2.185,.869],.037);
   rod(top,l.grip,.014,'trim');handle(l);
  }
  shaft(top,.752,.028);
 }
 if(is('wristcurl')){bench();for(const l of limbs)dumbbell(l.grip,.198)}
 return body;
}
