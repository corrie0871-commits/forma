import {cuisineOf,groupOf,inCuisine,suitsDiet} from './cuisines.mjs';
import {goals,efforts,dayAt,weekKind,resetDay,eligibleLift,upcomingMoves} from './base.mjs';
import {programs,programCopy,variants,strengthGroups,sessionPosition} from './programs.mjs';
import {movements,groups} from './movements.mjs';
import {drills} from './equipment.mjs';
import {recipes} from './recipes.mjs';
export * from './base.mjs';
export {movements,groups,recipes,variants};
export const exercises={
 warm:['轻松踏步热身','Warm-up march','从慢走开始，双臂自然摆动，逐渐加大步幅。','Start slowly, swing your arms and gradually lengthen your stride.'],
 roll:['肩部绕环与慢走','Shoulder circles & walk','小幅向后绕肩，放松颈部，再慢慢走动。','Make small backward circles, relax your neck and walk slowly.'],
 side:['左右并步','Side steps','左右各走一步，膝盖微屈，放松肩膀，保持能交谈的速度。','Step to one side and back, knees soft. Keep a pace that lets you talk.'],
 walk:['舒适步行','Comfortable walk','选择平坦安全的地方，小步走动，可随时放慢或休息。','Walk on level ground with short strides. Slow down or rest whenever needed.'],
 march:['原地踏步','March in place','双脚交替轻抬，落地要轻，必要时扶墙。','Lift one foot at a time. Land softly and use a wall for support if needed.'],
 release:['慢走与肩部放松','Easy walk & shoulder release','轻松走几步，慢慢抬肩再放松，不要憋气。','Walk gently, raise and release the shoulders and breathe freely.'],
 cool:['舒缓整理','Cool down','放慢速度，自然呼吸，轻柔活动手脚，舒适即可。','Gradually slow down, breathe naturally and gently move your hands and feet.'],
 heel:['交替脚跟点地','Heel taps','站稳，交替把一侧脚跟轻点在身前，手臂自然摆动，逐步加快。','Stand tall and alternate tapping a heel in front, swinging your arms gently. Gradually increase the pace.'],
 touch:['侧点步热身','Side toe taps','双膝放松，交替向左右点脚，重心保持稳定，逐渐加宽步幅。','With knees soft, tap one foot out at a time. Keep steady and gradually widen the step.'],
 swing:['小步走与摆臂','Arm swings with easy steps','保持小步走动，手臂前后轻摆。肩膀放松，逐渐加大摆幅。','Take easy steps and swing your arms forward and back. Relax your shoulders and increase the arc gradually.'],
 reach:['交替前伸踏步','March and reach','踏步时左右手交替向前伸，手肘微屈，脚轻落地。','Reach forward with alternate arms while marching gently. Keep elbows soft and land quietly.'],
 breathe:['缓步调息','Slow walk and breathe','逐渐减小步幅，自然呼吸。呼吸平稳后停下，不要憋气。','Shorten each step, breathe naturally and come to a stop once your breathing settles.'],
 ankle:['慢走与脚踝活动','Slow walk and ankle mobility','先慢走，再扶稳墙面，脚尖脚跟交替轻抬，幅度小而舒适。','Slow your walk. Holding a wall, gently lift your heels and then your toes in a small range.'],
 slow:['小步放松','Short recovery steps','逐步放慢，小步轻走，双臂松垂，肩颈放松。','Slow to small, easy steps. Let your arms hang and relax your neck and shoulders.'],
 stepback:['交替后点步','Alternating back taps','扶稳固定支撑物，脚尖交替向后点地，不转身，保持直立。','Hold a fixed support. Stand tall and tap each foot behind you in turn without twisting.'],
 knee:['轻抬膝走','Low knee march','靠近固定支撑物，双腿交替小幅抬膝，骨盆保持平稳。','Stand near a fixed support. Lift each knee a little in turn, keeping the pelvis level.'],
 pace:['变速步行','Varied-pace walk','在平坦路面交替舒适走与稍快走，全程以能完整说话为宜。','Alternate comfortable and slightly brisk walking on a level surface, staying able to talk throughout.'],
 shift:['左右重心转移','Side weight shifts','双脚略宽于髋，靠近固定支撑物，小幅左右移重心，双脚不离地。','Stand a little wider than hip width near a support. Shift gently side to side with both feet down.'],
 sway:['前后重心转移','Staggered weight shifts','扶稳墙面，一脚略在前，缓慢前后移重心，双脚踩稳，中途换脚。','Hold a wall, stagger your feet and gently transfer your weight forward and back. Change the lead foot halfway.'],
 ...Object.fromEntries(Object.entries(drills).map(([key,m])=>[key,[...m.name,...[0,1].map(n=>m.steps.map(step=>step[n]).join(n?' ':''))]]))
};
const warmups=['warm','roll','heel','touch','swing','reach'];
const cooldowns=['cool','release','breathe','ankle','slow'];
const light=['walk','side','march','shift','sway','stepback','knee'];
const liftKeys=Object.keys(movements);
export const availableLifts=(gear,level)=>liftKeys.filter(key=>eligibleLift(movements[key],gear,level));
const rotate=(list,k)=>list.slice(k%list.length).concat(list.slice(0,k%list.length));
// A session can only replace a block with another movement appropriate to that phase.
export function candidates(p,i){
 if(!p.moves[i]||p.moves[i].done||p.paused)return [];
 const used=p.moves.filter((_,j)=>j!==i).map(m=>m.key);
 const pool=i===0?warmups:i===4?cooldowns:p.kind==='strength'?availableLifts(p.gear,p.level):p.kind==='walk'?[...light,'pace']:light;
 return pool.filter(k=>!used.includes(k));
}
export function nextMove(p,i){
 const current=p.moves[i]?.key,all=candidates(p,i);
 if(!all.length)return;
 const group=movements[current]?.group;
 const same=all.filter(k=>movements[k]?.group===group);
 const pool=same.length>=2?same:all;
 return pool[(pool.indexOf(current)+1)%pool.length];
}
// Prefer distinct movement patterns when two lifts target the same group.
const patterns=[
 ['racksquat','boxsquat','beltsquat','wallball','chair','squat','goblet','loopsquat','hacksquat','smithsquat'],['legpress','singlepress'],['legextension','kneeextend'],['split','dbsplit'],
 ['bridge','loadedbridge','barhip','hipmachine'],['abduction','clam','loopclam','loopstep','hipout'],['glutekick','cablekick','kickback'],
 ['hinge','staggerhinge','bandhinge','dumbbell','dbleg','barrdl','cablepull'],['legcurl','bandcurl','lyingcurl','standingcurl','seatedcurl'],
 ['calf','singlecalf','loadedcalf','standingcalf','smithcalf','dbone'],['seatcalf','bentcalf','seatedload','calfmachine'],['calfpress','singlepresscalf'],
 ['push','incline','kneepush'],['platepress','inclinedb','floorpress','squeezepress','bandpress','chestpress','inclinepress','dbbench','benchpress'],['pecdeck','cablefly','dbfly'],
 ['landrow','suspension','dumbrow','bandrow','proneelbow','machinerow','cablerow','barrow'],['band','reversefly','pronew'],['pulldown','assistpull'],
 ['overhead','shoulderpress','machineohp'],['machinelateral','cablelateral','lateralraise'],['reversepec','facepull'],
 ['selfcurl','curl','hammer','bandbiceps','preachercurl','cablecurl','barcurl','dbconcentration'],
 ['selfextend','walltriceps','triceps','tricepmachine','ropepush'],['birddog','quadruped'],['deadbug','heelglide'],
 ['cablecrunch','ballcrunch','abmachine']
];
const pattern=new Map(patterns.flatMap((list,i)=>list.map(id=>[id,i])));
function strengthSlots(s,gear,level,position,recent){
 const {index}=position,variant=s.variant??0;
 const pool=availableLifts(gear,level);
 const focus=Object.hasOwn(groups,s.focus)?s.focus:null;
 const target=strengthGroups(s,position,gear);
 const last=new Set(recent.find(r=>r.workoutKind==='strength'&&r.moveIds)?.moveIds||[]);
 // Adduction is available on request, never an automatic substitute for a quad lift.
 const options=group=>pool.filter(key=>movements[key].group===group&&key!=='hipin');
 const preferred=keys=>{
  const matching=keys.filter(k=>movements[k].gear===gear);
  return matching.length?matching:keys;
 };
 const select=(group,i)=>{
  const keys=preferred(options(group));
  const order=rotate(keys,index+i);
  const fresh=order.filter(k=>!last.has(k));
  const ranked=[...fresh,...order.filter(k=>last.has(k))];
  return ranked[variant%ranked.length];
 };
 const chosen=target.map((group,i)=>select(group,focus?i:0));
 if(target[0]===target[2]){
  // Choose pairs as units. Simply rotating twice can reverse the very same
  // two exercises, or let a second slot steal the user's first choice.
  const choices=options(target[0]),matched=preferred(choices);
  const pairs=[];
  for(let i=0;i<choices.length;i++)for(const b of choices.slice(i+1)){
   const a=choices[i];
   if(!matched.includes(a)&&!matched.includes(b))continue;
   if(gear==='gym'&&matched.length>=2&&(!matched.includes(a)||!matched.includes(b)))continue;
   const different=!pattern.has(a)||pattern.get(a)!==pattern.get(b);
   const rank=Number(matched.includes(a))+Number(matched.includes(b));
   const repeats=Number(last.has(a))+Number(last.has(b));
   const keys=matched.includes(a)?[a,b]:[b,a];
   pairs.push({keys,different,score:rank*4-repeats});
  }
  const varied=pairs.filter(pair=>pair.different);
  const ranked=(varied.length?varied:pairs).sort((a,b)=>b.score-a.score);
  const start=ranked.findIndex(pair=>pair.score!==ranked[0].score);
  const top=rotate(ranked.slice(0,start<0?ranked.length:start),index);
  const order=top.concat(ranked.slice(top.length));
  const pair=order[variant%order.length];
  chosen[0]=pair.keys[0];chosen[2]=pair.keys[1];
 }
 if(!variant&&index===0&&!focus&&['band','dumbbell'].includes(gear))chosen[2]=gear;
 return chosen;
}
// Keep an in-progress session made on 0.4 intact across the upgrade.
function legacyBlocks(s,kind,gear,elapsed,recent){
 const alt=(Math.floor(elapsed/7)+recent.length%2)%2;
 const strength=[alt?['squat','chair']:['chair','squat'],['push','press'],gear==='band'?['band','row']:gear==='dumbbell'?['dumbbell','hinge']:['row','hinge']];
 if(s.goal===goals[1])strength[0]=['calf','squat'];
 if(s.goal===goals[2])strength[1]=['side','march'];
 const blocks=kind==='strength'?strength:kind==='walk'?[['walk','march'],['side','walk'],['march','side']]:[['walk','march'],['release','roll'],['walk','side']];
 return [['warm','roll'],...blocks,['cool','release']].map((pair,i)=>pair[(s.swaps>>i)&1]);
}
export function buildPlan(s,day,history=[]){
 const recent=history.filter(r=>r.day<day&&r.day>=dayAt(day,-14)&&r.done.includes('move')&&r.workoutKind!=='recovery').sort((a,b)=>b.day.localeCompare(a.day));
 const scheduled=weekKind(s,day);
 const tired=!!(s.ready==='low'||s.adjusted),paused=s.ready==='pause';
 const kind=paused?'pause':tired?'recovery':scheduled;
 const gear=s.bodyOnly?'body':s.gear||'body',level=s.level||'new';
 const easier=recent[0]?.effort===efforts[2], progress=recent.length>=2&&recent.slice(0,2).every(r=>r.effort===efforts[0]&&r.workoutKind==='strength');
 const mins=paused?0:kind==='recovery'||s.short?15:Number(s.minutes);
 const plan={kind,scheduled,gear,level,mins,moves:[],progress,easier,tired,paused};
 if(s.done?.includes('move')){
  // A log is a fact, not an invitation to rerun or infer an old routine.
  return {...plan,kind:s.workoutKind||scheduled,mins:s.sessionMinutes||0,completed:true};
 }
 if(paused)return plan;
 const elapsed=Math.max(0,(Date.parse(day)-Date.parse(s.anchor||day))/86400000);
 const sets=mins===15||easier?1:mins===35&&level==='regular'?3:2;
 const reps=(level==='regular'?10:8)+(progress?1:0)-(easier?2:0);
 const lengths={15:[3,3,3,3,3],25:[5,5,6,5,4],35:[5,8,8,9,5]};
 const legacy=!s.moveIds&&!s.variant&&s.gear!=='gym'&&!s.moveSchedule?.[day]&&(s.steps||s.swaps)&&(!s.focus||s.focus==='full');
 const session=sessionPosition(s,day);
 const defaults=legacy?legacyBlocks(s,kind,gear,elapsed,recent):[
   warmups[(session.index+(s.variant||0))%warmups.length],
   ...(kind==='strength'?strengthSlots(s,gear,level,session,recent):rotate(kind==='walk'?['walk','pace','side','march','knee','stepback']:light,elapsed).slice(0,3)),
   cooldowns[(session.index+(s.variant||0))%cooldowns.length]
 ];
 const used=new Set();
 const allowed=kind==='strength'?availableLifts(gear,level):kind==='walk'?[...light,'pace']:light;
 const saved=s.moveSchedule?.[day];
 // Recheck every date at use time. Temporary limits can make a saved exercise
 // unsuitable even when it was valid at selection time.
 if(kind==='strength'&&!s.moveIds&&Array.isArray(saved)&&saved.length===3&&new Set(saved).size===3&&
  saved.every((key,i)=>allowed.includes(key)&&movements[key].group===movements[defaults[i+1]]?.group)){
  defaults.splice(1,3,...saved);
 }
 plan.moves=defaults.map((fallback,i)=>{
  let valid=i===0?warmups:i===4?cooldowns:allowed;
  const old=s.moveIds?.[i]||fallback;
  // A 0.4 session for the stamina goal could have a light middle step.
  if(kind==='strength'&&i===2&&s.goal===goals[2]&&['side','march'].includes(old)&&(legacy||s.moveIds))valid=[...valid,old];
  const key=[s.moveIds?.[i],fallback,...valid].find(k=>valid.includes(k)&&!used.has(k))||fallback;
  used.add(key);
  const m=movements[key],active=!!m&&kind==='strength';
  return {key,mins:lengths[mins][i],sets:active?sets:0,reps:active?reps:0,done:!!(s.steps&(1<<i))};
 });
 return plan;
}
const configFields=['goal','frequency','level','gear','focus','variant'];
const editFields=new Set([...configFields,'minutes','diet','bodyOnly','short','ready','adjusted']);
function dropToday(next){
 delete next.moveIds;
 next.steps=0;next.swaps=0;
}
function putSchedule(next,schedule){
 if(schedule&&Object.keys(schedule).length)next.moveSchedule=schedule;
 else delete next.moveSchedule;
}
// Immutable drafts let the UI request confirmation without partially saving an
// edit. Changing a profile never silently changes an existing day's readiness.
export function updatePreferences(s,day,patch){
 const next={...s,configured:true,anchor:s.anchor||day};
 for(const [k,value] of Object.entries(patch)){
  if(!editFields.has(k))throw new RangeError('Unknown preference');
  next[k]=value;
 }
 if(next.focus!==undefined&&(typeof next.focus!=='string'||!Object.hasOwn(programs,next.focus)))throw new RangeError('Unknown training focus');
 if(next.variant!==undefined&&![0,1,2].includes(next.variant))throw new RangeError('Unknown plan variant');
 if(next.gear!==undefined&&!['body','band','dumbbell','gym'].includes(next.gear))throw new RangeError('Unknown equipment');
 const defaults={variant:0,focus:'full',adjusted:false,bodyOnly:false,short:false,ready:'good'};
 const different=k=>(s[k]??defaults[k])!==(next[k]??defaults[k]);
 const changed=configFields.some(different);
 const current=weekKind(s,day),newKind=weekKind(next,day);
 const protection=s.ready==='pause'||s.ready==='low'||s.adjusted;
 const movingToNewSession=changed&&(newKind!==current||current==='strength')&&!protection;
 const editedToday=['ready','adjusted','bodyOnly','short','minutes'].some(different);
 const schedule=upcomingMoves(s.moveSchedule,day);
 if(changed)putSchedule(next);
 else putSchedule(next,schedule);
 if(!s.done?.includes('move')&&(movingToNewSession||editedToday)){
  dropToday(next);
  if(different('bodyOnly')&&schedule?.[day]&&!changed){
   delete schedule[day];putSchedule(next,schedule);
  }
 }
 if(different('diet')){next.menu=[0,0,0];delete next.mealChoices;delete next.rotation}
 return next;
}
export function requiresPlanConfirmation(before,next){
 if(!before.done?.includes('move')){
  if(before.steps&&(before.steps&next.steps)!==before.steps)return true;
  const hadChoices=before.swaps||before.moveIds?.some(Boolean);
  const changed=configFields.some(k=>before[k]!==next[k]&&!(k==='variant'&&!before[k]&&!next[k]));
  if(hadChoices&&!next.steps&&!next.swaps&&(!next.moveIds?.some(Boolean)||changed))return true;
 }
 return Object.keys(before.moveSchedule||{}).some(day=>!next.moveSchedule?.[day]);
}
export function applyRecommendation(s,day,focus=s.focus||'full',variant=s.variant??0){
 const patch={focus};
 // Keep legacy records sparse when the user has not chosen another variant.
 if(s.variant!==undefined||variant!==0)patch.variant=variant;
 return updatePreferences(s,day,patch);
}
export function recommend(s,day,history=[],focus=s.focus||'full',variant=s.variant??0){
 const current=applyRecommendation(s,day,focus,variant);
 const relevant=history.filter(r=>r.day<=day);
 const days=Array.from({length:7},(_,i)=>{
  const date=dayAt(day,i);
  return {day:date,plan:buildPlan(i?resetDay(current,date):current,date,relevant)};
 });
 return programCopy(current,days);
}
export function planAlternatives(plan,slot){
 if(plan.kind!=='strength'||plan.paused||plan.completed||![1,2,3].includes(slot))return [];
 const current=plan.moves[slot]?.key,group=movements[current]?.group;
 if(!group)return [];
 return candidates(plan,slot).filter(k=>k!==current&&movements[k].group===group)
  .sort((a,b)=>Number(movements[b].gear===plan.gear)-Number(movements[a].gear===plan.gear));
}
export function replacePlannedMove(s,day,history,date,slot,key){
 const {days}=recommend(s,day,history);
 const plan=days.find(d=>d.day===date)?.plan;
 if(!plan||!planAlternatives(plan,slot).includes(key))throw new RangeError('Exercise is unavailable for this day or slot');
 const next=applyRecommendation(s,day);
 const updated=plan.moves.map((m,i)=>i===slot?key:m.key);
 const schedule={...next.moveSchedule};
 if(date===day){
  next.moveIds=updated;next.swaps=0;delete schedule[date];
 }else schedule[date]=updated.slice(1,4);
 putSchedule(next,schedule);
 return next;
}
// Legacy ids 0–11 retain their original meal and slot. Every slot has its own
// independent, full-length cycle. An offset is always relative to today's base.
export const meals=recipes.map(r=>[...r.name,...[0,1].map(n=>r.ingredients.map(v=>v[n]).join(n?', ':'、')),r.diet]);
// Each slot has its own cycle. Interleave regions instead of returning an entire
// province in a single block. Start a different region at each meal.
const cache=new Map();
export function mealPool(s,slot){
 const style=cuisineOf(s),group=groupOf(s),key=[style,group,s.diet,slot].join('/');
 if(!cache.has(key)){
  const buckets=new Map();
  recipes.forEach((r,id)=>{
   if(r.slot!==slot||!inCuisine(s,r)||!suitsDiet(r,s.diet))return;
   if(!buckets.has(r.flavour))buckets.set(r.flavour,[]);
   buckets.get(r.flavour).push(id);
  });
  const ranked=[];
  for(const [idx,ids] of [...buckets.values()].entries()){
   // Stagger vegetarian and meat dishes within each group.
   const byDiet={};
   for(const id of ids)(byDiet[recipes[id].diet]??=[]).push(id);
   const spaced=[];
   for(const [j,set] of Object.values(byDiet).entries()){
    set.forEach((id,i)=>spaced.push({id,order:(i+(j+1)/4)/set.length}));
   }
   spaced.sort((a,b)=>a.order-b.order).forEach(({id},i)=>{
    const phase=((idx*7+slot*5)%buckets.size)/buckets.size;
    const position=(i+idx*5+slot*2)%ids.length;
    ranked.push({id,order:(position+phase)/ids.length});
   });
  }
  cache.set(key,ranked.sort((a,b)=>a.order-b.order).map(e=>e.id));
 }
 return cache.get(key).slice();
}
// Stagger slots so similar staples and proteins occur together less often.
// All slots still visit their entire pool before repeating.
const mealBase=(s,day,slot)=>{
 const stride=({sn:6,gd:5,sc:1,hn:3,local:1,eastwest:3})[groupOf(s)]??20;
 return Math.floor(Date.parse(day)/86400000)+(s.meal||0)+slot*stride;
};
const mod=(n,d)=>(n%d+d)%d;
export function mealOffset(s,day,slot,id){
 const pool=mealPool(s,slot),idx=pool.indexOf(id);
 return idx<0?-1:mod(idx-mealBase(s,day,slot),pool.length);
}
export function menuFor(s,day){
 return [0,1,2].map(i=>{
  const manual=s.mealChoices?.[i],r=recipes[manual];
  if(r?.slot===i&&suitsDiet(r,s.diet))return manual;
  const pool=mealPool(s,i);
  return pool[mod(mealBase(s,day,i)+(s.rotation?.[i]??s.menu?.[i]??0),pool.length)];
 });
}
export function nextMenu(s,slot){
 const menu=[...(s.rotation||s.menu||[0,0,0])];
 for(let i=0;i<3;i++)if((slot===undefined||slot===i)&&!(s.meals?.[i]>=0))menu[i]=(menu[i]+1)%mealPool(s,i).length;
 return menu;
}
export function mealWeek(s,day){
 const initial=menuFor(s,day).map((id,i)=>recipes[s.meals?.[i]]?.slot===i?s.meals[i]:id);
 // A rotation persists across days. One-off dishes from outside the current
 // cuisine and recorded meals apply only to today, as in the account rollover.
 const regular=resetDay(s,day);
 return [initial,...Array.from({length:6},(_,n)=>menuFor(regular,dayAt(day,n+1)))];
}
