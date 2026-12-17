import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPlan, dayAt, efforts, exercises, fresh, goals, meals, menuFor, movements,
  resetDay, summary, today, weekKind
} from '../dist/engine.mjs';

const day = '2026-12-31';
const user = (changes = {}) => ({...fresh(), anchor: day, configured: true, ...changes});
const log = (offset, changes = {}) => ({
  day: dayAt(day, offset), done: ['move'], workoutKind: 'strength',
  effort: efforts[1], sessionMinutes: 25, ...changes,
});
const strength = plan => plan.moves.filter(m => m.sets > 0);
const ids = plan => plan.moves.map(m => m.key);

test('first visit offers an actionable, equipment-free session, with independent user state', () => {
  const visitor = fresh();
  const first = buildPlan(visitor, day);
  assert.equal(first.kind, 'strength');
  assert.equal(first.mins, 15);
  assert.ok(strength(first).length > 0);
  assert.ok(!ids(first).some(id => ['band','dumbbell'].includes(id)));
  assert.ok(first.moves.every(m => !m.done));
  visitor.done.push('move');
  assert.deepEqual(fresh().done, []);
});

test('every goal, duration and equipment combination fits the selected time, including replacements', () => {
  for (const goal of goals) for (const minutes of ['15','25','35']) {
    for (const gear of ['body','band','dumbbell']) for (const level of ['new','regular']) {
      const s = user({goal, minutes, gear, level});
      const base = buildPlan(s, day);
      const swapped = buildPlan({...s, swaps:31}, day);
      if (gear !== 'body') assert.ok(ids(base).includes(gear));
      for (const plan of [base, swapped]) {
        assert.equal(plan.moves.reduce((sum,m) => sum + m.mins, 0), Number(minutes));
        assert.equal(plan.mins, Number(minutes));
        assert.ok(['warm','roll'].includes(plan.moves.at(0).key));
        assert.ok(['cool','release'].includes(plan.moves.at(-1).key));
        for (const {key, mins, sets, reps} of plan.moves) {
          assert.ok(mins > 0 && exercises[key].length === 4);
          assert.ok(exercises[key].every(s => s.trim().length > 0), 'Both languages need a title and cue');
          assert.ok(!['band','dumbbell'].includes(key) || key === gear);
          assert.ok((sets > 0 && reps > 0) || (sets === 0 && reps === 0));
        }
      }
    }
  }
});

test('replacing one movement retains other choices and restores logged progress on refresh', () => {
  const s = user({gear:'band', steps:5});
  const base = buildPlan(s, day);
  const edited = buildPlan({...s, swaps:8}, day);
  assert.deepEqual(ids(base).slice(0,3), ids(edited).slice(0,3));
  assert.notEqual(edited.moves[3].key, base.moves[3].key);
  assert.equal(edited.moves.at(-1).key, base.moves.at(-1).key);
  assert.deepEqual(edited.moves.map(m => m.done), [true,false,true,false,false]);
  const resumed = buildPlan(JSON.parse(JSON.stringify({...s, swaps:8})), day);
  assert.deepEqual(resumed, edited);
});

test('temporary bodyweight and short modes expire without changing the next scheduled workout', () => {
  const s = user({minutes:'35', level:'regular', gear:'dumbbell', bodyOnly:true, short:true});
  const p = buildPlan(s, day);
  assert.equal(p.mins,15);
  assert.equal(p.gear,'body');
  assert.ok(!ids(p).includes('dumbbell'));
  assert.ok(strength(p).every(m => m.sets === 1));
  const next = buildPlan(resetDay(s), dayAt(day,2));
  assert.equal(next.mins,35);
  assert.equal(next.gear,'dumbbell');
  assert.ok(ids(next).some(id=>movements[id]?.gear==='dumbbell'));
  assert.ok(strength(next).some(m => m.sets > 1));
});

test('discomfort always overrides time cuts, equipment swaps and recent easy workouts', () => {
  const recent = [-1,-3].map(i => log(i,{effort:efforts[0]}));
  for (const adjusted of [false,true]) {
    const p = buildPlan(user({ready:'pause',short:true,bodyOnly:true,steps:31,swaps:31,adjusted}),day,recent);
    assert.equal(p.kind,'pause');
    assert.equal(p.mins,0);
    assert.deepEqual(p.moves,[]);
  }
  const tired = buildPlan(user({ready:'low', gear:'band', minutes:'35'}),day,recent);
  assert.equal(tired.kind,'recovery');
  assert.equal(strength(tired).length,0);
  assert.ok(!ids(tired).includes('band'));
});

test('effort adapts the next workout using only recent completed sessions and never doubles today', () => {
  const s=user({minutes:'35',level:'regular'});
  const base=strength(buildPlan(s, day));
  const easy = offset => log(offset, {effort:efforts[0]});
  const recent=[easy(-5),easy(-2),log(0),log(1),log(-1,{done:[]}),log(-1,{workoutKind:'recovery'})];
  const copy=structuredClone(recent);
  const progressed = strength(buildPlan(s,day,recent));
  assert.ok(progressed.every((m,i)=>m.reps===base[i].reps+1 && m.sets===base[i].sets));
  assert.deepEqual(recent,copy);
  const hard = strength(buildPlan(s,day,[...recent,log(-1,{effort:efforts[2]})]));
  assert.ok(hard.every((m,i)=>m.reps<base[i].reps && m.sets<base[i].sets));
  for (const history of [[easy(-1),easy(-15)], [easy(-1),easy(0)], [easy(-4),log(-2,{workoutKind:'walk',effort:efforts[0]})]]) {
    assert.equal(buildPlan(s,day,history).progress,false);
  }
});

test('a rolling seven-day plan keeps its training frequency through month, year and leap-day changes', () => {
  assert.equal(dayAt(day,1),'2027-01-01');
  assert.equal(dayAt('2028-03-01',-1),'2028-02-29');
  for (const goal of goals) for (const frequency of [2,3,4]) {
    const s=user({goal,frequency});
    const dates = Array.from({length:14},(_,i)=>dayAt(day,i));
    const schedule = dates.map(date=>weekKind(s,date));
    assert.deepEqual(schedule.slice(0,7),schedule.slice(7));
    assert.equal(schedule.filter(k=>k!=='recovery').length,2*frequency);
    assert.ok(schedule.every((k,i)=>k!=='strength'||schedule[i+1]!=='strength'));
    dates.forEach((date,i)=>assert.equal(buildPlan(s,date).kind,schedule[i]));
  }
});

test('the planner starts a new day at Shanghai midnight, even across a year boundary', t => {
  t.mock.timers.enable({apis:['Date'],now:Date.parse('2026-12-31T15:59:59.999Z')});
  assert.equal(today(),'2026-12-31');
  t.mock.timers.tick(1);
  assert.equal(today(),'2027-01-01');
});

test('walking and recovery days stay light even with regular lifting and equipment selected', () => {
  const s = user({goal:goals[2], minutes:'35', level:'regular', gear:'dumbbell'});
  for (const swaps of [0, 31]) {
    const walk = buildPlan({...s, swaps},dayAt(day,2));
    const recovery = buildPlan({...s, swaps},dayAt(day,1));
    assert.equal(walk.kind,'walk');
    assert.equal(recovery.kind,'recovery');
    assert.equal(walk.mins,35);
    assert.equal(recovery.mins,15);
    for (const plan of [walk,recovery]) {
      assert.deepEqual(strength(plan),[]);
      assert.ok(!ids(plan).some(key => ['dumbbell','band'].includes(key)));
      assert.equal(plan.moves.reduce((sum,m) => sum + m.mins,0),plan.mins);
    }
  }
});

test('the new day keeps preferences and last waist value, never yesterday’s check-ins or measurements', () => {
  const prefs = user({gear:'band', diet:'plant', minutes:'25', level:'regular', frequency:2, waist:'78.5'});
  const completed = {...prefs, done:['move','meal','rest'], water:7, measured:true, sleep:7.5,
    adjusted:true, short:true, ready:'low', steps:31, swaps:6, bodyOnly:true, menu:[1,1,1],
    meals:[2,6,10], sessionMinutes:15, workoutKind:'recovery', effort:efforts[2]};
  const next=resetDay(completed);
  for (const key of ['goal','gear','diet','minutes','level','frequency','anchor','waist','configured']) {
    assert.equal(next[key],prefs[key]);
  }
  assert.deepEqual(next.done,[]);
  assert.equal(next.water,0);
  assert.equal(next.adjusted,false);
  for (const key of ['ready','steps','swaps','short','meals','menu','measured','bodyOnly','sleep','workoutKind','sessionMinutes','effort']) {
    assert.equal(next[key],undefined);
  }
  assert.equal(completed.water,7);
});

test('each meal can rotate independently without reintroducing meat or dairy into a restricted menu', () => {
  for (const diet of ['any','vegetarian','plant']) {
    const recorded = [1,5,8];
    const s = user({diet, meals:recorded});
    const initial = menuFor(s, day);
    for (let slot=0;slot<3;slot++) {
      const menu=[0,0,0]; menu[slot]++;
      const swapped=menuFor({...s,menu},day);
      for (let i=0;i<3;i++) assert.equal(swapped[i]===initial[i],i!==slot);
    }
    for (let i=0;i<14;i++) {
      const daily = menuFor(s,dayAt(day,i));
      assert.equal(daily.length,3);
      for (const id of daily) {
        const [title,en,items,ingredients,tag]=meals[id];
        assert.ok(title&&en&&items&&ingredients);
        if (diet==='plant') assert.equal(tag,'p');
        if (diet==='vegetarian') assert.notEqual(tag,'a');
      }
    }
    assert.deepEqual(s.meals,[1,5,8]);
  }
});

test('weekly review uses calendar days, excludes missing activity, and counts only actual measurements', () => {
  const rows = [
    log(-7,{measured:true,waist:'80.0',sleep:2}),
    log(-6,{sleep:6,waist:'80.0'}),
    log(-3,{measured:true,waist:'79.5',sleep:7,done:['meal']}),
    log(-2,{done:[],waist:'79.5'}),
    log(0,{workoutKind:'walk',sessionMinutes:15,done:['move','meal']}),
    log(1,{sleep:12})
  ];
  const stats = summary(rows,day);
  assert.equal(stats.count,2);
  assert.equal(stats.strength,1);
  assert.equal(stats.minutes,40);
  assert.equal(stats.mealDays,2);
  assert.equal(stats.sleep,'6.5');
  assert.deepEqual(stats.points.map(p=>p.waist),['80.0','79.5']);
  assert.equal(summary([],day).sleep,null);
  assert.deepEqual(summary([],day).points,[]);
});

test('review keeps the latest eight actual measurements in chronological order and accepts zero hours of sleep', () => {
  const rows = Array.from({length:12},(_,i)=>log(-i,{measured:true,waist:String(80+i)}));
  rows[0].sleep=0;
  rows[2].sleep=8;
  const original=structuredClone(rows);
  const stats=summary(rows,day);
  assert.deepEqual(stats.points.map(r=>r.day),rows.slice(0,8).reverse().map(r=>r.day));
  assert.equal(stats.sleep,'4.0');
  assert.deepEqual(rows,original);
});
