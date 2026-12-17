import {test} from 'node:test';
import assert from 'node:assert/strict';
import {activities,trainingMinutes,cardioMinutes,outstanding,newId} from '../dist/cardio.mjs';
import {fresh,resetDay,summary,dayAt} from '../dist/base.mjs';
import {buildPlan,updatePreferences} from '../dist/engine.mjs';
import {cardio} from '../dist/equipment.mjs';
import {validateState} from '../server/main.mjs';

const day='2026-12-31',next=dayAt(day,1);
const item=(key='treadmillrun',minutes=30)=>({id:newId(),key,minutes});
test('every cardio machine can be logged, with separate treadmill walk and run',()=>{
 for(const key of Object.keys(cardio))assert.ok(Object.hasOwn(activities,key));
 assert.notEqual(activities.treadmillrun[0],activities.treadmill[0]);
 for(const key of Object.keys(activities))validateState({...fresh(),cardioLog:[item(key)]},day);
});
test('planned minutes never count as logged, strength and cardio count as one active day',()=>{
 const slot=item(),extra=item('erg',15);
 const p={...fresh(),day,cardioSchedule:{[day]:[slot],[next]:[extra]}};
 assert.equal(trainingMinutes(p),0);
 assert.equal(summary([p],day).count,0);
 const mixed={...p,done:['move'],workoutKind:'strength',sessionMinutes:25,cardioLog:[{...slot,distance:4.5}]};
 assert.equal(trainingMinutes(mixed),55);
 assert.deepEqual(outstanding(mixed,day),[]);
 const actual={...p,day:dayAt(day,-6),cardioLog:[extra,item('spin',12)]};
 const stats=summary([mixed,actual,{...actual,day:dayAt(day,-7)},{...mixed,day:next}],day);
 assert.deepEqual([stats.minutes,stats.strength,stats.count,stats.cardio,stats.cardioCount],[82,1,2,57,3]);
 assert.equal(cardioMinutes(actual.cardioLog),27);
 assert.equal(trainingMinutes({...mixed,cardioLog:[]}),25);
 assert.equal(trainingMinutes({...mixed,cardioLog:[{...slot,minutes:18}]}),43);
});
test('cardio alone does not complete a strength routine or change effort recommendations',()=>{
 const s={...fresh(),anchor:day,cardioLog:[item()],cardioSchedule:{[day]:[item()],[next]:[item('erg')]}};
 const nextState=resetDay(s,next);
 assert.equal(nextState.cardioLog,undefined);
 assert.deepEqual(nextState.cardioSchedule,{[next]:s.cardioSchedule[next]});
 assert.equal(resetDay(s,dayAt(day,2)).cardioSchedule,undefined);
 assert.deepEqual(updatePreferences(s,day,{gear:'gym'}).cardioSchedule,s.cardioSchedule);
 assert.deepEqual(buildPlan(s,day),buildPlan({...fresh(),anchor:day},day));
 const past={...s,day:dayAt(day,-1)};
 assert.deepEqual(buildPlan(s,day,[past]),buildPlan(s,day,[]));
 nextState.cardioSchedule[next][0].minutes=15;
 assert.equal(s.cardioSchedule[next][0].minutes,30);
});
test('invalid cardio data, links, duplicate slots, dates and excessive durations are rejected',()=>{
 const s=fresh(),a=item(),log={...a,distance:2.75},plan={[day]:[a]};
 validateState({...s,cardioLog:[log],cardioSchedule:plan},day);
 for(const bad of [null,{},[null],[false],[log,log],Array.from({length:11},()=>item()),[item('run',720),item('swim',720),item()],
  ...[{minutes:0},{minutes:-1},{minutes:1.5},{minutes:'25'},{minutes:721},{key:'constructor'},{key:'squat'},{id:'bad'},{distance:0},{distance:1.001},{distance:-1},{distance:'3'},{distance:1000},{notes:'private'}].map(k=>[{...log,...k}])
 ])assert.throws(()=>validateState({...s,cardioLog:bad},day));
 for(const bad of [null,[],{[day]:[]},{[day]:[log]},{[day]:[a,a]},{[day]:[a],[next]:[a]},{[dayAt(day,-1)]:[a]},{[dayAt(day,7)]:[a]},{'2026-12-32':[a]}])
  assert.throws(()=>validateState({...s,cardioSchedule:bad},day));
 for(const bad of [{[next]:[a]},{[day]:[{...a,key:'spin'}]}])assert.throws(()=>validateState({...s,cardioSchedule:bad,cardioLog:[log]},day));
});
