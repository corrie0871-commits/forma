import {goals,dayAt,weekKind} from './base.mjs';

// The two focused movements are separated by a complementary movement.
// Each following week rotates that complement across different muscle groups.
export const programs={
 full:{
  title:['全身基础力量','Full-body foundations'],
  why:['将下肢、上肢与辅助动作放在同一节课，练习由不同部位协同发力。','Each session combines lower-body, upper-body and supporting movements to build coordination.']
 },
 quads:{
  title:['大腿前侧与起身力量','Quads for standing up'],
  why:['重点练习伸膝时的控制，让坐下和站起两段都更平稳。','Practise controlled knee extension for a steadier sit-to-stand.'],
  pair:['back','core','chest','hamstrings']
 },
 glutes:{
  title:['臀部力量与髋部控制','Glutes and hip control'],
  why:['练习髋部发力和骨盆稳定，让站起与迈步时的重心更稳。','Work on hip strength and pelvic control for steadier steps and transitions.'],
  pair:['core','back','chest','quads']
 },
 hamstrings:{
  title:['大腿后侧与髋膝配合','Hamstrings and hip control'],
  why:['练习大腿后侧发力，让弯髋和屈膝时都能控制速度。','Train the back of the thighs to control hip and knee movement.'],
  pair:['chest','core','back','quads']
 },
 calves:{
  title:['小腿力量与脚踝控制','Calves and ankle control'],
  why:['练习脚跟抬起和落下时的控制，为步行中的蹬地动作打基础。','Practise lifting and lowering the heels with control for the push-off phase of walking.'],
  pair:['back','core','shoulders','glutes']
 },
 chest:{
  title:['胸部力量与推撑','Chest and pushing strength'],
  why:['练习手臂向前推和有控制地收回，兼顾肩胛稳定。','Practise pressing away and returning smoothly while keeping the shoulders steady.'],
  pair:['back','glutes','core','quads']
 },
 back:{
  title:['背部力量与肩胛控制','Back and shoulder blade control'],
  why:['练习背部发力时控制肩胛位置，减少耸肩和躯干借力。','Use the upper back to guide the shoulder blades without shrugging or swinging.'],
  pair:['chest','quads','core','glutes']
 },
 shoulders:{
  title:['肩部力量与抬臂控制','Shoulders and arm control'],
  why:['在舒适范围内练习抬臂和缓慢放下，留意肩与躯干的配合。','Practise raising and lowering the arms within a comfortable range while keeping the trunk steady.'],
  pair:['core','glutes','back','quads']
 },
 arms:{
  title:['手臂力量与屈伸控制','Arms and elbow control'],
  why:['围绕屈肘和伸肘发力，练习让上臂稳定、手腕保持自然。','Train elbow control while keeping the upper arms steady and the wrists relaxed.'],
  pair:['quads','back','glutes','core']
 },
 core:{
  title:['核心稳定与四肢配合','Core stability and coordination'],
  why:['练习手脚移动时保持躯干稳定，动作全程自然呼吸。','Keep the trunk steady as the limbs move while breathing naturally.'],
  pair:['glutes','back','quads','chest']
 }
};
export const variants=[
 {title:['基础组合','Foundations'],why:['从常用动作开始，配合其他部位一起练。','Start with familiar movements and a complementary muscle group.']},
 {title:['交替组合','Alternating focus'],why:['轮换主练动作和辅助部位，让训练有不同的发力体验。','Rotate primary lifts and supporting muscles for a different mix of exercises.']},
 {title:['变化组合','Fresh mix'],why:['换一种动作搭配，保留相同的训练时长和恢复安排。','Try another combination while keeping your usual timing and recovery days.']}
];
// Use the same calendar and muscle targets in the preview, player and API.
export function sessionPosition(s,day){
 const start=s.anchor||day,days=Math.max(0,(Date.parse(day)-Date.parse(start))/86400000);
 const week=Array.from({length:7},(_,i)=>weekKind(s,dayAt(start,i))==='strength');
 const slot=week.slice(0,days%7).filter(Boolean).length;
 const cycle=Math.floor(days/7);
 return {index:cycle*week.filter(Boolean).length+slot,slot,cycle};
}
const lower=['quads','glutes','hamstrings','calves'];
const upper=['chest','back','shoulders','arms'];
const firstLower=[...lower,'glutes','quads','hamstrings'];
const firstUpper=[...upper,'back','chest'];
const third=['back','core','chest','back','shoulders','core','arms'];
export function strengthGroups(s,{index,slot,cycle},gear=s.gear){
 const v=s.variant??0,focus=Object.hasOwn(programs,s.focus)&&s.focus!=='full'?s.focus:null;
 if(focus){
  if(slot===1){
   const legs=lower.includes(focus),middle=focus==='core';
   const other=legs?upper:lower;
   return [focus,other[(cycle+v)%other.length],middle?upper[(cycle+v)%upper.length]:'core'];
  }
  const pair=programs[focus].pair;
  return [focus,pair[(cycle+v+Number(slot>0))%pair.length],focus];
 }
 const ordinal=index+(s.goal===goals[1]?1:s.goal===goals[2]?2:0);
 const target=[firstLower[ordinal%firstLower.length],firstUpper[ordinal%firstUpper.length],third[ordinal%third.length]];
 if(gear==='dumbbell'&&index===0){target[2]='hamstrings';if(target[0]==='hamstrings')target[0]='quads'}
 if(gear==='band'&&index===0){target[2]='back';if(target[1]==='back')target[1]='chest'}
 if(target[2]===target[0]||target[2]===target[1])target[2]=['core','back','chest','glutes'].find(k=>!target.slice(0,2).includes(k));
 if(!v)return target;
 // Each full-body variant has a distinct lower-body anchor and upper-body pair.
 const lowerOptions=lower.filter(k=>!target.includes(k));
 const upperOptions=upper.filter(k=>k!==target[1]);
 return [lowerOptions[v-1],upperOptions[(cycle+v-1)%upperOptions.length],'core'];
}
const equipment={body:['徒手','bodyweight'],band:['弹力带','resistance band'],dumbbell:['哑铃','dumbbells'],gym:['健身房器械','gym equipment']};
export function programCopy(s,days){
 const {title,why}=programs[s.focus];
 const gear=equipment[s.gear]||equipment.body;
 const frequency=s.frequency||3,mins=s.minutes||'15';
 const regular=s.level==='regular';
 const reason=[
  why[0]+'每周活动 '+frequency+' 天，常规训练每次 '+mins+' 分钟。'+(regular?'适合有训练基础的人，':'从入门动作开始，')+(s.gear==='body'||!s.gear?'无需负重器械。':'可搭配'+gear[0]+'。'),
  why[1]+' Plan for '+frequency+' active days a week and '+mins+' minutes per regular session. '+(regular?'Regular':'Beginner')+' level, '+gear[1]+'.'
 ];
 const plan=days[0].plan;
 const tip=plan.paused?
  ['今天先暂停。后续排程仅供参考，身体恢复且适合运动时再开始。','Pause today. Future sessions are a preview. Resume only when you feel well and it is safe to train.']:
  plan.tired?
  ['今天可完全休息，或只做舒适的轻活动。精力恢复前先不加量。','Rest today or move gently if comfortable. Wait until your energy returns before adding more.']:
  plan.easier||plan.completed&&s.effort==='有些吃力'?
  ['上次感觉吃力，先减少组数或次数。力量日之间可完全休息，动作稳定后再进阶。','Your last session felt hard. Reduce sets or reps, rest between strength days and build back up when your form is steady.']:
  ['力量日之间可以休息。连续两次力量训练都轻松、动作也稳定时，每组可多试 1 次。','Rest between strength days. If two strength sessions feel easy and your form is steady, try one extra rep per set.'];
 return {title:[...title],why:reason,tip,days,variant:s.variant??0};
}
