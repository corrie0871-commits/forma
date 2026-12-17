// Metres, Y up, +Z forward. Fixed length two-link IK keeps loaded hands,
// supporting feet, chair and mat contacts independent of the viewing angle.
export const add=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]];
export const sub=(a,b)=>add(a,b,-1),mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const len=a=>Math.hypot(...a),unit=a=>mul(a,1/(len(a)||1));
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],down=[0,-1,0];
const d=Math.PI/180,sin=a=>Math.sin(a*d),cos=a=>Math.cos(a*d);
export const along=(a,b,f)=>add(a,sub(b,a),f);
const clamp=a=>Math.min(1,Math.max(0,a)),ease=a=>.5-.5*Math.cos(Math.PI*clamp(a));
export function ik(base,end,pole,A,B){
 const axis=unit(sub(end,base)),reach=Math.max(Math.abs(A-B)+.001,Math.min(A+B-.0001,len(sub(end,base))));
 const axis2=unit(add(pole,axis,-dot(pole,axis)));
 const along=(A*A-B*B+reach*reach)/(2*reach);
 return [add(add(base,axis,along),axis2,Math.sqrt(Math.max(0,A*A-along*along))),add(base,axis,reach)];
}
const list=s=>new Set(s.split(' '));
const floor=list('bridge loadedbridge heeldig heelglide kneeopen loopmarch deadbug floorpress squeezepress');
const sitting=list('kneeextend seatcalf seatedload bandpress overhead shoulderpress selfcurl selfextend');
const calf=list('calf seatcalf bentcalf singlecalf loadedcalf seatedload');
const leaning=list('hinge staggerhinge dumbbell bandhinge dumbrow reversefly bandrow triceps');
const stepping=list('warm roll heel touch swing reach walk side march shift sway stepback knee pace cool release breathe ankle slow');
const oneSide=list('split loopstep staggerhinge kneeextend stepup abduction kickback clam loopclam legcurl bandcurl singlecalf seatedload dumbrow bandraise selfcurl selfextend triceps heelglide kneeopen quadruped birddog deadbug suitcasemarch loopmarch');
export const sideOnly=key=>oneSide.has(key);
const viewGroups=[
 [155,'roll release row band externalrotation pronew proneelbow reversefly'],
 [130,'stepback abduction kickback legcurl bandcurl dumbrow triceps bandrow hinge bandhinge dumbbell staggerhinge calf bentcalf singlecalf loadedcalf seatcalf seatedload loopstep'],
 [76,'push incline kneepush walltriceps wallslide chair split stepup squat loopsquat goblet kneeextend heelglide deadbug bandraise heeldig'],
 [115,'bridge loadedbridge quadruped birddog'],
 [58,'floorpress squeezepress loopmarch kneeopen bandpress curl hammer bandbiceps selfcurl selfextend'],
 [26,'scaption shoulderpress overhead lateralraise press suitcasemarch'],
 [2,'clam loopclam']
];
export function viewFor(key){
 const angle=viewGroups.find(([,s])=>list(s).has(key))?.[0]??35;
 const low=floor.has(key)||['clam','loopclam','kneepush','pronew','proneelbow','quadruped','birddog'].includes(key);
 return {angle,elevation:key.startsWith('prone')?53:key.endsWith('clam')?35:low?17:key==='externalrotation'?29:7,low};
}
export function duration(key){
 if(stepping.has(key))return ['walk','pace','swing','warm','march'].includes(key)?2200:3350;
 return key==='press'||key==='heeldig'?6100:4650;
}
export function pose(key,phase,side=1){
 const v=clamp(phase),isStatic=key==='press'||key==='heeldig';
 const t=isStatic?ease(v/.23)*ease((1-v)/.23):ease((v-.045)/.415)*ease((.96-v)/.435);
 const cycle=360*v,sw=sin(cycle),lift=Math.abs(sw);
 const on=k=>key===k,has=s=>s.split(' ').includes(key);
 let H=[0,.881,0],angle=0,roll=0,head=0,footX=.127,feetZ=0;
 const props=[],body={key,phase:v,t,props,side,limbs:[]};
 const box=(p,size,mat='support')=>props.push({kind:'box',p,size,mat});
 const tube=(a,b,r,mat='steel')=>props.push({kind:'tube',a,b,r,mat});
 const weight=(p,axis=X)=>{
  const u=unit(axis);tube(add(p,u,-.118),add(p,u,.118),.016,'metal');
  for(const s of [-1,1]){
   tube(add(p,u,s*.063),add(p,u,s*.112),.055,'iron');
   tube(add(p,u,s*.111),add(p,u,s*.115),.036,'mint');
  }
 };
 const band=(a,b,r=.012)=>tube(a,b,r,'band');
 const chair=(z,h)=>{box([0,h-.024,z],[.465,.048,.40]);box([0,h+.21,z-.20],[.46,.415,.044]);
  for(const x of [-.19,.19])for(const f of [-.15,.15])tube([x,0,z+f],[x,h-.027,z+f],.017)};
 const rail=(x,y,z,w=.52)=>{box([x,y-.017,z],[w,.034,.155]);for(const e of [-1,1])tube([x+e*(w*.43),0,z],[x+e*(w*.43),y-.026,z],.015)};
 const isSeated=sitting.has(key),supine=floor.has(key),clam=has('clam loopclam'),prone=has('pronew proneelbow'),quad=has('quadruped birddog');
 const kneel=on('kneepush'),wall=has('push walltriceps'),incline=on('incline');
 const carry=has('loadedcalf suitcasemarch'),legLift=has('legcurl bandcurl');
 const squat=has('squat goblet loopsquat'),heel=calf.has(key);
 if(isSeated){H=[0,.478,-.16];chair(-.118,.396);feetZ=.253}
 if(on('chair')){
  H=[0,.482+.397*t,-.34*(1-t)];angle=9*(1-t)+22*sin(180*t);chair(-.373,.398);
 }
 if(squat){const a=(on('squat')?.144:.277)*t;H=[0,.88-a,-a*.91];angle=(on('squat')?21:32)*t;footX=.16}
 if(on('split')){H=[0,.815-.198*t,.015];angle=7;rail(-.43,.995,.20,.22)}
 if(on('stepup')){H=[0,.835+.214*t,-.092+.201*t];box([0,.085,.277],[.66,.17,.35]);rail(-.424,1.12,.207,.16)}
 if(leaning.has(key)){
  const fixed=has('dumbrow reversefly bandrow triceps');
  angle=fixed?53:5+44*t;H=[0,fixed?.778:.868-.085*t,fixed?-.15:-.025-.155*t];
  head=-Math.min(7,angle/6);
  if(has('dumbrow triceps'))rail(-side*.226,.77,.485,.30);
  if(on('staggerhinge'))rail(-.397,.972,.22,.20);
 }
 if(heel&&!isSeated){H[1]=(on('bentcalf')?.82:.88)+.067*t;H[2]=(on('bentcalf')?-.042:0)+.045*t}
 if(has('abduction kickback legcurl bandcurl singlecalf suitcasemarch'))H[0]=-.085*side;
 if(has('legcurl bandcurl kickback calf singlecalf bentcalf loadedcalf'))rail(0,1.045,.39,.63);
 if(on('abduction'))rail(-side*.437,1.03,.14,.18);
 if(on('suitcasemarch'))rail(side*.44,.99,.12,.19);
 if(on('loopstep')){H=[.18*t,.812,-.07];angle=10;footX=.153}
 if(wall||incline){
  angle=wall?(on('walltriceps')?10+11*t:9+12*t):33+12*t;
  H=[0,.074+.81*cos(angle),.81*sin(angle)];
  if(wall)box([0,.96,on('walltriceps')?.69:.728],[.82,1.92,.025],'wall');
  else rail(0,.784,1.028,.78);
 }
 if(on('wallslide')){feetZ=.015;box([0,1.01,.29],[.90,2.02,.022],'wall')}
 if(supine){
  const rise=has('bridge loadedbridge')?.238*t:0;
  angle=-90-Math.asin(rise/.485)/d;H=[0,.132+rise,-.33+.485*cos(angle+90)];
  feetZ=.644;head=-(angle+90);

 }
 if(prone){H=[0,.134,0];angle=90;box([0,.021,.755],[.247,.042,.135],'pad')}
 if(quad){H=[0,.474,-.20];angle=85;head=-4}
 if(kneel){angle=60+14*t;H=[0,.076+.402*cos(angle),-.59+.402*sin(angle)]}
 if(clam){H=[0,.218,0];roll=-90;angle=0;box([.726,.11,0],[.23,.066,.15],'pad')}
 if(stepping.has(key)){
  const stride=on('pace')?sin(cycle-32*sin(cycle)):sw;
  H[0]=on('side')?.174*sw:on('shift')?.128*sw:-.025*stride;
  H[1]=.868+(on('shift')?-.035:.009*lift);
  if(on('sway')){H[1]=.82;H[2]=.09*sw;rail(0,1.04,.357,.61)}
  if(on('ankle')){H[1]=.879+.052*Math.max(0,sw);H[2]=.034*Math.max(0,sw);rail(0,1.045,.39,.61)}
  if(on('stepback'))rail(0,1.045,.39,.61);
  if(on('shift'))footX=.225;
 }
 const U=[-sin(roll)*cos(angle),cos(roll)*cos(angle),sin(angle)],R=[cos(roll),sin(roll),0],F=cross(R,U);
 const local=(p,x,y,z)=>add(add(add(p,R,x),U,y),F,z);
 const root=(x,y,z)=>local(H,x,y,z);
 const C=root(0,.485,.004);
 Object.assign(body,{H,U,R,F,C,angle,head});
 const raise=on('seatedload')?.055*t:on('seatcalf')?.06*t:0;
 for(const s of [1,-1]){
  const a=s===side;
  const hip=root(.102*s,0,0);
  let foot=[s*footX,.074,feetZ],pitch=0,knee;
  let pole=[.13*s,0,1],yaw=0;
  if(isSeated){
   foot[1]+=on('seatcalf')||a?raise:0;
   pitch=raise&&(on('seatcalf')||a)?23*t:0;
   knee=[.129*s,.485+foot[1]-.074,.239];
   if(on('kneeextend')&&a)foot=add(knee,[0,-cos(77*t),sin(77*t)],.405);
   else foot[2]+=.03*t*(pitch>0);
   if(on('kneeextend')&&a)pitch=-61*t;
  }
  if(on('chair')){foot[2]=.022;foot[0]=.14*s}
  if(squat)yaw=s*8;
  if(on('split')){foot[2]=s===side?.262:-.269;foot[1]+=a?0:.084;pitch=a?0:36}
  if(on('stepup')){
   const swing=ease((t-.35)/.65);
   foot=[s*.118,.074+(a?.17:.17*swing+.079*sin(180*swing)),a?.192:-.18+.38*swing];
  }
  if(on('staggerhinge')&&s===-1){foot[2]=-.214;foot[1]=.144;pitch=29}
  if(on('abduction')&&a){foot=add(hip,[s*sin(8+22*t),-cos(8+22*t),0],.807)}
  if(on('kickback')&&a){foot=add(hip,[0,-cos(17*t),-sin(17*t)],.802);pitch=10*t}
  if(legLift&&a){knee=add(hip,[.02*s,-.402,0]);foot=add(knee,[0,-cos(88*t),-sin(88*t)],.41);pitch=79*t}
  if(heel&&!isSeated){
   foot[1]+=.067*t;foot[2]+=.045*t;pitch=26*t;
   if(on('singlecalf')&&a){foot=add(hip,[.079*s,-.68,-.206]);pitch=24}
  }
  if(on('loopstep'))foot[0]+=.18*ease(2*t-(s<0?1:0));
  if(on('loopstep'))foot[1]+=.022*Math.sin(Math.PI*clamp(2*t-(s<0?1:0)));
  if(on('suitcasemarch')&&a){knee=add(hip,[.02*s,-.40*cos(52*t),.40*sin(52*t)]);foot=add(knee,[.015*s,-.405,-.04*t]);pitch=10*t}
  if(supine){
   pole=[s*.045,1,0];foot=[.13*s,.073,feetZ];
   if(on('heeldig')){foot[2]=.715;pitch=-20}
   if(on('heelglide')&&a){foot[2]+=.294*t;pitch=-34*t}
   if(on('kneeopen')&&a)pole=[s*sin(36*t),cos(36*t),0];
   if(on('loopmarch')&&a){foot[1]+=.166*t;foot[2]-=.081*t;pitch=12*t}
   if(on('deadbug')){const low=a?73*t:0;knee=add(hip,[.02*s,.4*cos(low),.4*sin(low)]);foot=add(knee,[.01*s,-.41*sin(low*.315),.41*cos(low*.315)]);pitch=-65+low*.83}
  }
  if(clam){
   foot=[-.624,.144-.046*s,-.018];pole=[0,s<0?sin(18+51*t):-.25,s<0?cos(18+51*t):.98];yaw=-90;
  }
  if(prone||quad||kneel){
   if(prone){knee=[s*.111,.091,-.399];foot=[s*.116,.082,-.803];pitch=169}
   if(quad){const ex=on('birddog')&&a?90*t:0;knee=add(hip,[0,-cos(ex),-sin(ex)],.405);foot=add(knee,[0,.029-.019*(ex/90),-.409]);pitch=169-6*t}
   if(kneel){knee=[.115*s,.076,-.59];foot=[.12*s,.159,-.99];pitch=154}
  }
  if(stepping.has(key)){
   const w=s*(on('pace')?sin(cycle-32*sin(cycle)):sw),up=Math.max(0,w);
   if(on('side')){foot[0]+=.19*sw+.079*s*Math.abs(sin(2*cycle));foot[1]+=.054*Math.max(0,s*sin(2*cycle))}
   else if(on('sway'))foot[2]=s*.183;
   else if(on('ankle')){foot[1]+=.052*Math.max(0,sw);foot[2]+=.034*Math.max(0,sw);pitch=20*sw}
   else if(on('touch')){foot[0]+=.22*s*up;foot[1]+=.059*up;pitch=17*up}
   else if(on('stepback')){foot[2]-=.255*up;foot[1]+=.078*up;pitch=29*up}
   else if(on('heel')){foot[2]+=.216*up;pitch=-22*up;foot[1]+=.025*up}
   else if(!on('shift')){
    const mag=on('knee')?.164:on('march')?.093:has('slow breathe release cool roll')?.026:.058;
    foot[1]+=mag*up;foot[2]+=(has('walk slow pace breathe')?.174: .054)*w;
    pitch=(has('walk slow pace breathe')?14:4)*Math.max(0,-w);
    foot[1]+=.035*Math.max(0,-w)*(pitch>4);
   }
  }
  if(!knee)[knee,foot]=ik(hip,foot,pole,.401,.41);
  body.limbs.push({s,a,hip,knee,foot,pitch,yaw});
 }
 const [left,right]=body.limbs;
 const working=side===1?left:right;
 const weightedKnee=add(working.knee,[0,.098,-.102]);
 const across=local(H,0,.044,.153);
 if(on('loadedbridge'))weight(across);
 if(on('seatedload'))weight(weightedKnee);
 if(on('goblet'))weight(root(0,.366,.202),U);
 for(const limb of [working,body.limbs.find(l=>l!==working)]){
  const {s,a}=limb;
  let shoulder=add(C,R,.166*s),elbow,wrist,palm,load=false,grip=null,axis=Z;
  const arm=(e,w)=>{elbow=add(shoulder,unit(e),.252);wrist=add(elbow,unit(w),.228)};
  const reach=(to,p=[.65*s,-1,-.45])=>{[elbow,wrist]=ik(shoulder,to,p,.252,.228)};
  const hang=()=>arm([.13*s,-1,0],[.06*s,-1,.093]);
  hang();
  if(has('chair squat'))arm([s*.05,-.13,1],[s*.015,0,1]);
  if(has('loopsquat loopstep split stepup'))reach(root(0,.33,.211));
  if(on('goblet')){reach(root(.05*s,.349,.171));palm=Y}
  if(has('stepup split staggerhinge')&&s<0){reach([-.401,on('stepup')?1.146:on('split')?1.019:1.002,.164]);palm=Z}
  if(on('staggerhinge')&&s>0)reach(root(s*.149,.047,.10),[s,-.1,-1]);
  if(isSeated){reach(add(limb.hip,[s*.025,.104,.191]));palm=Z}
  if(on('seatedload')){reach(add(weightedKnee,[s*.081,.055,-.031]),[s,-1,-.1]);palm=[0,-.6,1]}
  if(supine){
   reach([s*.246,.057,C[2]+.44],[s,-.7,.5]);palm=Z;
   if(has('heelglide kneeopen'))reach(root(s*.119,.107,.11),[s,-.8,0]);
   if(on('loadedbridge'))reach(add(across,[s*.095,.017,0]),[s,-1,0]);
   if(on('deadbug')){
    const b=a?0:81*t;arm([s*.064,cos(b),-sin(b)],[s*.04,cos(b),-sin(b)]);palm=null;
   }
   if(has('floorpress squeezepress')){
    const close=on('squeezepress'),x=close?.065:.237-.074*t;
    reach([s*x,C[1]+.17+.297*t,C[2]+.046],[s*(close?.31:.92),-.6,.80]);
    load=true;palm=null;axis=Z;
   }
  }
  if(clam){
   if(s===1){arm([.91,.02,.43],[.85,.11,.48]);palm=Z}
   else {reach([.324,.085,.312],[.67,.4,.55]);palm=[-.98,0,.17]}
  }
  if(on('abduction')&&!a){reach([-side*.405,1.055,.115]);palm=Z}
  if((has('legcurl bandcurl kickback calf singlecalf bentcalf ankle stepback sway')||on('loadedcalf')&&!a)){
   reach([s*.198,1.077,.333],[s*.6,-1,-.45]);palm=Z;
  }
  if(carry&&a===on('loadedcalf')){load=true;axis=Z}
  if(on('suitcasemarch')&&a)reach([s*.392,1.02,.105]);
  if(on('hinge'))reach(root(s*.155,.058,.082),[s,-.3,-1]);
  if(has('dumbbell bandhinge')){
   arm([s*.156,-1,.002],[s*.008,-1,.104]);load=on('dumbbell');axis=on('dumbbell')?unit([1,0,-s*.54]):Z;
  }
  if(has('dumbrow triceps')&&!a){reach([s*.226,.794,.429],[s,-1,0]);palm=Z}
  if(on('bandrow')||on('dumbrow')&&a){
   const e=86*t;arm([s*.18,-cos(e),-sin(e)],[.016*s,-1,.035-.105*t]);load=on('dumbrow');
  }
  if(on('triceps')&&a){arm([s*.143,.29,-.97],[.065*s,-cos(103*t),-sin(103*t)]);load=true;axis=X}
  if(on('reversefly')){arm([s*sin(10+74*t),-cos(10+74*t),-.08],[s*sin(8+62*t),-cos(8+62*t),.04]);load=true;axis=Z}
  if(wall){
   const tr=on('walltriceps');
   reach([s*(tr?.159:.213),tr?1.53:1.285,tr?.648:.685],tr?[.18*s,-1,.092]:[s*.83,-1,-.66]);palm=Y;
  }
  if(incline){reach([s*.211,.814,.997],[s,-.8,-1]);palm=Z}
  if(kneel){reach([s*.216,.038,.239],[s,-.23,-1]);palm=Z}
  if(on('press')){reach([s*(.032-.005*t),1.275,.244],[s,-.48,0]);palm=Y}
  if(on('bandpress')){palm=null;reach([s*(.211-.064*t),C[1]-.078,C[2]+.196+.277*t],[s,-.88,-.8])}
  if(on('row')){
   shoulder=add(shoulder,[-.019*s,0,-.04],t);
   arm([s*.16,-1,.124-.47*t],[s*.09,.05,1]);
  }
  if(prone){
   if(on('pronew'))arm([s*.93,-.29+.27*t,-.26],[-s*.1,-.05+.12*t,1]);
   else arm([s*(.39+.20*t),-.23,cos(129*t)],[s*.026,-.03,1]);
  }
  if(on('band')){
   const b=12+68*t;arm([s*sin(b),-.098,cos(b)],[s*sin(b-6),.03,cos(b-6)]);
  }
  if(on('wallslide')){
   const a0=-22+46*t;arm([s*.025,sin(a0),cos(a0)],[0,1,.02]);
   wrist[2]=.251;elbow[2]=.239;shoulder[2]=.008+.024*t;
   palm=Y;
  }
  if(has('overhead shoulderpress')){
   palm=null;const b=65+98*t;arm([s*.82*sin(b),-cos(b),.55*sin(b)],[-s*(.17+.138*t),1,-.065]);
   axis=Z;load=on('shoulderpress');
  }
  if(has('scaption lateralraise')||on('bandraise')&&a){
   const b=9+76*t,offset=on('lateralraise')?14:on('bandraise')?73:36;
   const vec=x=>[s*sin(x)*cos(offset),-cos(x),sin(x)*sin(offset)];
   arm(vec(b),vec(b+4));load=on('lateralraise');axis=[-s*sin(offset),0,cos(offset)];
  }
  if(on('externalrotation'))arm([s*.112,-1,0],[s*sin(52*t),0,cos(52*t)]);
  if(has('curl hammer bandbiceps')||a&&has('selfcurl selfextend')){
   const b=on('selfextend')?90-64*t:on('selfcurl')?27+94*t:13+112*t;
   arm([s*.152,-1,.076],[s*.048,-cos(b),sin(b)]);
   load=has('curl hammer');axis=on('hammer')?[0,sin(b),cos(b)]:X;
   if(on('selfcurl')||on('selfextend')){elbow[0]=s*.143;elbow[2]+=.06;wrist=add(elbow,unit([-.34*s,-cos(b),sin(b)]),.228)}
  }
  if(has('selfcurl selfextend')&&a)palm=null;
  if(has('selfcurl selfextend')&&!a){
   const point=along(working.elbow,working.wrist,.76);
   reach(add(point,[s*.061,on('selfcurl')?.038:-.042,.02]),[s*.65,-1,-.4]);palm=[-s,0,0];
  }
  if(quad){
   const b=!a?87*t:0;arm([s*.02,-cos(b),sin(b)],[s*.015,-cos(b+2),sin(b+2)]);
   palm=Z;
  }
  if(stepping.has(key)&&!has('ankle stepback sway')){
   const f=-s*sw;
   let b=f*(on('swing')?37:has('walk pace')?21:has('shift sway')?3:12);
   if(on('reach'))b=13+71*Math.max(0,f);
   if(has('release roll')){shoulder=add(shoulder,[0,.037*lift,on('roll')?.031*sin(2*cycle):0])}
   if(on('cool'))b+=5*sin(2*cycle);
   arm([.13*s,-cos(b),sin(b)],[.06*s,-cos(b+11),sin(b+11)]);
  }
  const direction=unit(palm||sub(wrist,elbow));
  grip=add(wrist,direction,.070);
  if(load)weight(grip,axis);
  Object.assign(limb,{shoulder,elbow,wrist,grip,direction,load,axis});
 }
 if(has('band externalrotation'))band(left.grip,right.grip);
 if(on('bandpress'))for(const l of body.limbs)band(add(C,[l.s*.131,-.062,-.103]),l.grip);
 if(has('bandhinge bandrow bandbiceps bandraise')){
  for(const l of body.limbs)if(!on('bandraise')||l.a)band(add(l.foot,[l.s*.064,-.058,.052]),l.grip);
 }
 if(has('loopstep loopsquat loopclam loopmarch bandcurl')){
  const pts=body.limbs.map(l=>on('bandcurl')?along(l.foot,l.knee,.19):along(l.hip,l.knee,.754));
  const r=on('bandcurl')?.046:.076,v=clam?X:Z;
  for(const s of [-1,1])band(add(pts[0],v,s*r),add(pts[1],v,s*r),.018);
  for(const [i,p] of pts.entries()){
   const n=unit(sub(p,pts[1-i]));
   let last=add(p,v,r);
   for(let j=1;j<=8;j++){const to=add(add(p,v,r*cos(j*22.5)),n,r*sin(j*22.5));band(last,to,.018);last=to}
  }
 }
 if(isStatic){
  const sign=on('press');
  for(const l of body.limbs){
   const tip=sign?add(l.grip,[l.s*.03,0,.033]):add(l.foot,[l.s*.067,-.045,0]);
   const dir=sign?[l.s,0,0]:Y;
   const top=add(tip,dir,.09+.033*(1-t));
   tube(top,tip,.006,'force');for(const m of [-1,1])tube(tip,add(add(tip,dir,.035),sign?Y:Z,.024*m),.007,'force');
  }
 }
 return body;
}
