import test from 'node:test';
import assert from 'node:assert/strict';
import {applyRecommendation,buildPlan,dayAt,efforts,fresh,goals,groups,movements,recommend,resetDay,weekKind} from '../dist/engine.mjs';
import {validateState} from '../server/main.mjs';

const day='2028-02-27';
const options=['full',...Object.keys(groups)];
const ids=p=>p.moves.map(m=>m.key);
const targets=p=>p.moves.slice(1,4).map(m=>movements[m.key].group);
const first=(s,focus,history=[])=>recommend(s,day,history,focus).days[0].plan;

test('all profiles produce a bilingual week that can be applied and followed exactly',()=>{
 const titles=new Set();
 let n=0;
 for(const focus of options)for(const gear of ['body','dumbbell','band','gym'])
 for(const level of ['new','regular'])for(const minutes of ['15','25','35'])
 for(const goal of goals)for(const frequency of [2,3,4]){
  const before={...fresh(),gear,level,minutes,goal,frequency};
  const preview=recommend(before,day,[],focus);
  const applied=applyRecommendation(before,day,focus);
  assert.deepEqual(validateState(applied),applied);
  assert.equal(applied.anchor,day);
  assert.equal(applied.focus,focus);
  assert.equal(applied.configured,true);
  titles.add(preview.title[0]);
  for(const text of [preview.title,preview.why,preview.tip]){
   assert.equal(text.length,2);
   assert.match(text[0],/\p{Script=Han}/u);
   assert.match(text[1],/[a-z]/i);assert.doesNotMatch(text[1],/\p{Script=Han}/u);
   assert.ok(!text.join(' ').includes('undefined'));
  }
  assert.ok(preview.why[0].includes(minutes));assert.ok(preview.why[1].includes(minutes));
  assert.equal(preview.days.length,7);
  let strength=0,active=0;
  for(const [i,{day:date,plan}] of preview.days.entries()){
   assert.equal(date,dayAt(day,i));
   const actual=buildPlan(i?resetDay(applied):applied,date);
   assert.deepEqual(plan,actual);
   assert.equal(plan.kind,weekKind(applied,date));
   assert.equal(plan.moves.length,5);
   assert.equal(new Set(ids(plan)).size,5);
   assert.equal(plan.moves.reduce((sum,m)=>sum+m.mins,0),plan.mins);
   assert.equal(plan.mins,plan.kind==='recovery'?15:Number(minutes));
   if(plan.kind!=='recovery')active++;
   if(plan.kind==='strength'){
    if(i>0)assert.notEqual(preview.days[i-1].plan.kind,'strength');
    const areas=targets(plan);
    if(focus==='full')assert.equal(new Set(areas).size,3);
    else{
     assert.equal(areas.filter(k=>k===focus).length,strength===1?1:2);
     assert.equal(new Set(areas).size,strength===1?3:2);
     if(strength!==1)assert.notEqual(areas[1],focus);
    }
    for(const {key,sets,reps} of plan.moves.slice(1,4)){
     assert.ok(sets>0&&reps>0);
     const move=movements[key];
     assert.ok(move.gear==='body'||move.gear===gear||gear==='gym'&&move.gear==='dumbbell');
     assert.ok(move.level==='new'||level==='regular');
    }
    strength++;
   }else assert.ok(ids(plan).every(k=>!movements[k]));
   n++;
  }
  assert.equal(active,frequency);
  assert.ok(strength>=2);
  assert.deepEqual(before,{...fresh(),gear,level,minutes,goal,frequency});
 }
 assert.equal(n,15120);
 assert.equal(titles.size,10);
});

test('changing focus keeps the existing cycle, non-strength steps and history through a year change',()=>{
 const anchor='2026-12-29';
 for(const goal of goals)for(const frequency of [2,3,4])for(let offset=0;offset<14;offset++){
  const current=dayAt(anchor,offset);
  const s={...fresh(),goal,frequency,anchor,configured:true,minutes:'35',gear:'dumbbell',focus:'calves',steps:1,swaps:2};
  s.moveIds=ids(buildPlan(s,current));
  const rows=[{day:dayAt(current,-2),done:['move'],effort:efforts[2],workoutKind:'strength'}];
  const original=structuredClone([s,rows]);
  const after=applyRecommendation(s,current,'core');
  const view=recommend(s,current,rows,'core');
  assert.deepEqual([s,rows],original);
  assert.equal(after.anchor,anchor);
  if(weekKind(s,current)==='strength'){
   assert.equal(after.steps,0);assert.equal(after.swaps,0);assert.ok(!after.moveIds);
   assert.ok(view.days[0].plan.moves.slice(1,4).every(m=>m.sets===1));
  }else{
   assert.deepEqual(after.moveIds,s.moveIds);assert.equal(after.steps,1);
  }
  for(const [i,row] of view.days.entries()){
   assert.deepEqual(row.plan,buildPlan(i?resetDay(after):after,row.day,rows));
  }
  assert.deepEqual(applyRecommendation(s,current,'calves'),s);
 }
});

test('focus changes cannot lift a pause, override fatigue, erase completed work or expose profile data',()=>{
 const s={...fresh(),configured:true,anchor:day,steps:3,gear:'band',bodyOnly:true,short:true,minutes:'35',focus:'chest',
  done:['meal','rest'],water:4,meals:[2,5,-1],moveIds:['warm','push','row','press','cool'],sleep:7.4,waist:74.2};
 const copy=structuredClone(s);
 for(const focus of options){
  const paused=first({...s,ready:'pause'},focus);
  assert.ok(paused.paused);assert.deepEqual(paused.moves,[]);assert.equal(paused.mins,0);
  for(const patch of [{ready:'low'},{adjusted:true}]){
   const p=first({...s,...patch},focus);
   assert.equal(p.kind,'recovery');assert.ok(ids(p).every(k=>!movements[k]));
  }
  const logged={...s,done:[...s.done,'move'],workoutKind:'walk',sessionMinutes:17,effort:efforts[1]};
  const saved=applyRecommendation(logged,day,focus);
  assert.deepEqual(saved,{...logged,focus});
  const loggedPreview=first(logged,focus);
  assert.deepEqual(loggedPreview,buildPlan(saved,day));
  assert.equal(loggedPreview.completed,true);assert.equal(loggedPreview.kind,'walk');
  assert.equal(loggedPreview.mins,17);assert.deepEqual(loggedPreview.moves,[]);
  const preview=recommend(s,day,[],focus);
  assert.equal(preview.days[0].plan.gear,'body');assert.equal(preview.days[0].plan.mins,15);
  assert.equal(preview.days[2].plan.gear,'band');assert.equal(preview.days[2].plan.mins,35);
  assert.doesNotMatch(JSON.stringify(preview),/waist|sleep|meals|74\.2|7\.4/);
 }
 assert.deepEqual(s,copy);
 for(const key of ['unknown','toString','constructor','__proto__',null,['arms']]){
  assert.throws(()=>applyRecommendation(s,day,key),RangeError);
 }
});

test('recommended plans are deterministic and never infer future progress or promise spot reduction',()=>{
 const s={...fresh(),focus:'glutes',minutes:'35'};
 const previous=[-4,-2].map(i=>({day:dayAt(day,i),done:['move'],workoutKind:'strength',effort:efforts[0]}));
 const future={day:dayAt(day,1),done:['move'],workoutKind:'strength',effort:efforts[2]};
 const p=recommend(s,day,previous);
 assert.equal(p.days[0].plan.progress,true);
 assert.deepEqual(recommend(s,day,[...previous,future]),p);
 assert.doesNotMatch(JSON.stringify(p),/局部减脂|瘦腿|burn fat|spot reduc/i);
 assert.deepEqual(recommend(s,day,previous),p);
});
