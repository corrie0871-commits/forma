import test from 'node:test';
import assert from 'node:assert/strict';
import {applyRecommendation,availableLifts,buildPlan,dayAt,fresh,goals,groups,movements,planAlternatives,
 recommend,replacePlannedMove,requiresPlanConfirmation,resetDay,updatePreferences,variants} from '../dist/engine.mjs';
import {validateState} from '../server/main.mjs';

const day='2028-02-28';
const regions=['full',...Object.keys(groups)];
const gears=['body','band','dumbbell','gym'];
const ids=p=>p.moves.map(m=>m.key);
const triples=p=>ids(p).slice(1,4);
const profiles=function*(){
 for(const focus of regions)for(const gear of gears)for(const level of ['new','regular'])for(const goal of goals)
 for(const frequency of [2,3,4])yield {...fresh(),focus,gear,level,goal,frequency,anchor:day,configured:true};
};

test('each focus has three different executable routines for every profile and rolling week',()=>{
 assert.equal(variants.length,3);
 for(const entry of variants)for(const key of ['title','why']){
  assert.equal(entry[key].length,2);assert.ok(entry[key].every(v=>v.trim()));
 }
 for(const s of profiles())for(let offset=0;offset<7;offset++){
  const date=dayAt(day,offset);
  const signatures=new Set();
  for(let v=0;v<3;v++){
   const preview=recommend(s,date,[],s.focus,v);
   const {plan}=preview.days.find(d=>d.plan.kind==='strength');
   assert.equal(preview.variant,v);
   signatures.add(triples(plan).sort().join('/'));
   for(const {day:when,plan:p} of preview.days){
    if(p.kind!=='strength')continue;
    const keys=triples(p);
    assert.equal(new Set(keys).size,3);
    const eligible=availableLifts(s.gear,s.level);
    for(const id of keys){
     assert.ok(eligible.includes(id));
     if(s.gear==='gym')assert.equal(movements[id].gear,'gym',id);
    }
    if(s.focus!=='full')assert.ok(keys.some(k=>movements[k].group===s.focus));
    assert.equal(new Set(ids(p)).size,5,when);
   }
  }
  assert.equal(signatures.size,3,JSON.stringify({s,date}));
 }
});

test('same-muscle edits stick to a date, stay eligible and survive history-based reranking',()=>{
 for(const s of profiles()){
  const variant=2,initial=applyRecommendation(s,day,s.focus,variant),copy=structuredClone(initial);
  const view=recommend(initial,day,[]);
  const future=view.days.find((row,i)=>i>0&&row.plan.kind==='strength');
  for(const row of [view.days[0],future]){
   for(const slot of [1,2,3]){
    const choices=planAlternatives(row.plan,slot);
    const key=row.plan.moves[slot].key;
    assert.ok(choices.length>=1,key);
    assert.ok(choices.every(id=>!ids(row.plan).includes(id)&&movements[id].group===movements[key].group));
    const edited=replacePlannedMove(initial,day,[],row.day,slot,choices[0]);
    const saved=validateState(edited,day);
    const next=recommend(saved,day,[]).days.find(d=>d.day===row.day).plan;
    const expected=ids(row.plan);expected[slot]=choices[0];
    assert.deepEqual(ids(next),expected);
    if(row.day===day)assert.equal(saved.moveIds[slot],choices[0]);
    else{
     const live=resetDay(saved,row.day);
     const recent=[{day,done:['move'],workoutKind:'strength',moveIds:expected}];
     assert.deepEqual(ids(buildPlan(live,row.day,recent)),expected);
     assert.equal(resetDay(saved,dayAt(row.day,1)).moveSchedule,undefined);
    }
    assert.deepEqual(initial,copy);
   }
  }
 }
});

test('dates and profile edits preserve safety, completion and existing compatible work',()=>{
 const initial={...fresh(),configured:true,gear:'band',anchor:day,variant:1,focus:'chest'};
 const preview=recommend(initial,day,[]);
 const after=preview.days[2],key=planAlternatives(after.plan,1)[0];
 const saved=replacePlannedMove(initial,day,[],after.day,1,key);
 const live={...saved,steps:3,moveIds:ids(preview.days[0].plan)};
 const unchanged=updatePreferences(live,day,{diet:'plant'});
 assert.deepEqual(unchanged.moveSchedule,saved.moveSchedule);
 assert.deepEqual(unchanged.moveIds,live.moveIds);
 assert.equal(requiresPlanConfirmation(live,unchanged),false);
 for(const patch of [{gear:'body'},{level:'regular'},{goal:goals[1]},{variant:2},{focus:'glutes'},{frequency:2}]){
  const changed=updatePreferences(live,day,patch);
  assert.equal(changed.moveSchedule,undefined);
  assert.equal(changed.steps,0);assert.equal(changed.moveIds,undefined);
  assert.ok(requiresPlanConfirmation(live,changed));
 }
 const body=updatePreferences(live,day,{bodyOnly:true});
 assert.ok(requiresPlanConfirmation(live,body));
 assert.deepEqual(body.moveSchedule,saved.moveSchedule);
 assert.equal(buildPlan(body,day).gear,'body');
 assert.ok(ids(buildPlan(body,day)).every(id=>!movements[id]||movements[id].gear==='body'));
 for(const patch of [{ready:'pause'},{ready:'low'},{adjusted:true},{done:['move'],sessionMinutes:20,workoutKind:'strength'}]){
  const before={...live,...patch};
  const draft=applyRecommendation(before,day,'back',2);
  assert.equal(draft.steps,3);
  assert.deepEqual(draft.moveIds,live.moveIds);
  assert.deepEqual(planAlternatives(buildPlan(draft,day),1),[]);
  assert.throws(()=>replacePlannedMove(before,day,[],day,1,key),RangeError);
 }
 const p=buildPlan(live,day);
 assert.deepEqual(planAlternatives(p,1),[]);
 for(const slot of [0,1,4,-1,8,'2'])assert.throws(()=>replacePlannedMove(live,day,[],day,slot,key),RangeError);
 for(const date of [dayAt(day,-1),dayAt(day,7),dayAt(day,1),'__proto__'])assert.throws(()=>replacePlannedMove(live,day,[],date,2,key),RangeError);
 for(const id of ['warm','__proto__','constructor',ids(p)[2],ids(p)[1]])assert.throws(()=>replacePlannedMove(live,day,[],day,2,id),RangeError);
 for(const variant of [-1,3,'2',false,null])assert.throws(()=>applyRecommendation(initial,day,'arms',variant),RangeError);
 const edited=replacePlannedMove(live,day,[],day,2,planAlternatives(p,2)[0]);
 assert.equal(edited.steps,live.steps);assert.equal(edited.moveIds[1],live.moveIds[1]);
 assert.equal(requiresPlanConfirmation(live,edited),false);
});

test('gym adds free weights without assuming resistance bands or a bench at home',()=>{
 for(const g of Object.keys(groups)){
  const eligible=availableLifts('gym','new').filter(k=>movements[k].group===g&&movements[k].gear==='gym');
  assert.ok(eligible.length>=3,g);
 }
 for(const level of ['new','regular'])for(const gear of gears){
  const expected=Object.keys(movements).filter(k=>{
   const m=movements[k];
   return (m.gear===gear||m.gear==='body'||gear==='gym'&&m.gear==='dumbbell')&&(level==='regular'||m.level==='new');
  });
  assert.deepEqual(availableLifts(gear,level),expected);
 }
 assert.ok(availableLifts('gym','regular').includes('dbbench'));
 assert.ok(!availableLifts('dumbbell','regular').includes('dbbench'));
});

test('personal edits on a scheduled day survive rest and must never bypass a bodyweight restriction',()=>{
 const s={...fresh(),anchor:day,configured:true,gear:'gym',focus:'chest',variant:2,level:'regular'};
 const row=recommend(s,day,[]).days[2];
 const key=planAlternatives(row.plan,1).find(id=>movements[id].gear==='gym');
 assert.ok(key);
 const next=replacePlannedMove(s,day,[],row.day,1,key);
 const current=resetDay(next,row.day);
 assert.equal(buildPlan(current,row.day).moves[1].key,key);
 assert.ok(ids(buildPlan({...current,bodyOnly:true},row.day)).every(id=>!movements[id]||movements[id].gear==='body'));
 assert.ok(ids(buildPlan({...current,ready:'low'},row.day)).every(id=>!movements[id]));
 assert.deepEqual(ids(buildPlan({...current,ready:'pause'},row.day)),[]);
 const paused=updatePreferences(current,row.day,{ready:'pause'});
 assert.deepEqual(paused.moveSchedule,next.moveSchedule);
 const resumed=updatePreferences(paused,row.day,{ready:'good'});
 assert.equal(buildPlan(resumed,row.day).moves[1].key,key);
 const shifted=updatePreferences(current,row.day,{gear:'body'});
 assert.ok(requiresPlanConfirmation(current,shifted));
 assert.ok(!shifted.moveSchedule);
});
