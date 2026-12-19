import {trainingMinutes,cardioMinutes} from './cardio.mjs';
// The planner is deterministic. No profile or history is sent to a model.
export const goals=['提升力量与线条','建立规律运动习惯','改善体能与精神状态'];
export const efforts=['轻松','刚刚好','有些吃力'];
export const dayAt=(day,n)=>new Date(Date.parse(day)+n*86400000).toISOString().slice(0,10);
export const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export const fresh=()=>({done:[],water:0,goal:goals[0],minutes:'15',adjusted:false,meal:0,level:'new',gear:'body',diet:'any',frequency:3,focus:'full'});
export function eligibleLift(m,gear,level){
 return !!m&&(m.gear==='body'||m.gear===gear||gear==='gym'&&m.gear==='dumbbell')&&
  (level==='regular'||m.level==='new');
}
export function upcomingMoves(schedule,day){
 if(!schedule)return;
 const last=day?dayAt(day,6):null;
 const entries=Object.entries(schedule).filter(([date])=>!day||date>=day&&date<=last);
 if(entries.length)return Object.fromEntries(entries.map(([date,moves])=>[date,[...moves]]));
}
export function resetDay(s,day){
 const {goal,minutes,meal,waist,level,gear,diet,frequency,focus,anchor,configured}=s;
 const next={...fresh(),goal,minutes,meal,waist,level,gear,diet,frequency,focus:focus||'full',anchor,configured};
 if(s.variant!==undefined)next.variant=s.variant;
 if(s.cuisine!==undefined)next.cuisine=s.cuisine;
 if(s.flavour!==undefined)next.flavour=s.flavour;
 if(s.rotation)next.rotation=[...s.rotation];
 const schedule=upcomingMoves(s.moveSchedule,day);
 if(schedule)next.moveSchedule=schedule;
 const cardio=upcomingMoves(s.cardioSchedule,day);
 if(cardio)next.cardioSchedule=structuredClone(cardio);
 return next;
}
export function weekKind(s,day){
 const offset=Math.max(0,Math.floor((Date.parse(day)-Date.parse(s.anchor||day))/86400000))%7;
 const slots={2:[0,3],3:[0,2,4],4:[0,2,4,6]}[s.frequency||3];
 if(!slots.includes(offset))return 'recovery';
 if(offset===6||s.goal===goals[2]&&offset===2||s.goal===goals[1]&&offset===4)return 'walk';
 return 'strength';
}
export function summary(rows,day){
 const period=rows.filter(r=>r.day<=day&&r.day>=dayAt(day,-6)),active=period.filter(r=>r.done.includes('move')||r.cardioLog?.length),sleep=period.filter(r=>typeof r.sleep==='number');
 return {count:active.length,minutes:active.reduce((a,r)=>a+trainingMinutes(r),0),cardio:active.reduce((a,r)=>a+cardioMinutes(r.cardioLog),0),cardioCount:active.reduce((a,r)=>a+(r.cardioLog?.length||0),0),mealDays:period.filter(r=>r.done.includes('meal')).length,
  strength:active.filter(r=>r.done.includes('move')&&r.workoutKind==='strength').length,sleep:sleep.length?(sleep.reduce((a,r)=>a+r.sleep,0)/sleep.length).toFixed(1):null,
  points:rows.filter(r=>r.day<=day&&r.measured&&r.waist).sort((a,b)=>a.day.localeCompare(b.day)).slice(-8)};
}
