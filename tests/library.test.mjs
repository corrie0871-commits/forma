import test from 'node:test';
import assert from 'node:assert/strict';
import {groups,movements,recipes,availableLifts,buildPlan,candidates,nextMove,dayAt,
  goals,fresh,resetDay,menuFor,mealPool,nextMenu,mealOffset,mealWeek} from '../dist/engine.mjs';

const day='2026-12-31';
const profile={...fresh(),anchor:day,configured:true};
const ids=p=>p.moves.map(m=>m.key);
const pair=a=>Array.isArray(a)&&a.length===2&&a.every(v=>typeof v==='string'&&v.trim().length>0);
import {regions,subgroups} from '../dist/cuisines.mjs';

test('all nine groups have at least three entry-level bodyweight lifts with original bilingual technique',()=>{
 const all=Object.values(movements);
 assert.ok(all.length>=Object.keys(groups).length*3);
 assert.equal(Object.keys(groups).length,9);
 for(const key of Object.keys(groups)){
  assert.ok(availableLifts('body','new').filter(id=>movements[id].group===key).length>=3,key);
 }
 for(const i of [0,1])assert.equal(new Set(all.map(m=>m.name[i])).size,all.length);
 for(const m of all){
  assert.ok(groups[m.group]&&['new','regular'].includes(m.level));
  assert.ok(['body','band','dumbbell','gym'].includes(m.gear));
  if(m.gear==='gym')assert.ok(typeof m.equipment==='string'&&m.equipment.length>0);
  assert.equal(typeof m.side,'boolean');
  assert.equal(m.steps.length,3);
  assert.ok([m.name,m.muscles,m.avoid,m.easier,...m.steps].every(pair));
 }
});

test('automatic strength days honour focus and cycle through all remaining alternatives without duplicates',()=>{
 for(const goal of goals)for(const focus of ['full',...Object.keys(groups)])
 for(const gear of ['body','band','dumbbell','gym'])for(const level of ['new','regular']){
  const s={...profile,goal,focus,gear,level};
  const allowed=availableLifts(gear,level);
  const seen=new Set();
  for(let n=0;n<28;n++){
   const p=buildPlan(s,dayAt(day,n));
   if(p.kind!=='strength')continue;
   assert.equal(new Set(ids(p)).size,5);
   assert.ok(ids(p).slice(1,4).every(k=>allowed.includes(k)));
   const targets=ids(p).slice(1,4).map(k=>movements[k].group);
   const matching=targets.filter(group=>group===focus).length;
   if(focus==='full')assert.equal(new Set(targets).size,3);
   else{
    assert.ok(matching===1||matching===2,[goal,focus,gear,n].join('/'));
    assert.equal(new Set(targets).size,4-matching);
   }
   seen.add(ids(p).join(','));
   for(let i=1;i<=3;i++){
    const group=targets[i-1],choices=candidates(p,i).filter(k=>movements[k].group===group);
    const variants=new Set(),copy=structuredClone(p);
    do{
     variants.add(copy.moves[i].key);
     copy.moves[i].key=nextMove(copy,i);
    }while(!variants.has(copy.moves[i].key));
    // A second lift for the same group already occupies one alternative.
    assert.ok(variants.size>=(targets.filter(g=>g===group).length===2?2:3));
    assert.deepEqual(variants,new Set(choices));
   }
  }
  assert.ok(seen.size>=6);
 }
});

test('saved choices are stable, locked steps cannot be changed and equipment never defeats a safety override',()=>{
 const s={...profile,gear:'dumbbell',focus:'glutes',level:'regular'};
 const moveIds=ids(buildPlan(s,day));moveIds[1]='loadedbridge';
 const saved={...s,moveIds,steps:2};
 const p=buildPlan(saved,day);
 assert.deepEqual(ids(p),moveIds);
 assert.deepEqual(candidates(p,1),[]);
 assert.equal(nextMove(p,1),undefined);
 assert.ok(!candidates(p,0).includes('bridge'));
 assert.ok(!candidates(p,4).includes('bridge'));
 assert.ok(!candidates(p,2).includes('loadedbridge'));
 assert.ok(ids(buildPlan({...saved,bodyOnly:true},day)).every(k=>!movements[k]||movements[k].gear==='body'));
 assert.ok(!ids(buildPlan({...saved,ready:'low'},day)).some(k=>movements[k]));
 assert.deepEqual(ids(buildPlan({...saved,ready:'pause'},day)),[]);
 assert.equal(resetDay(saved).moveIds,undefined);assert.equal(resetDay(saved).focus,s.focus);
 const legacy=buildPlan({...profile,goal:goals[2],steps:3},day);
 assert.equal(legacy.moves[2].key,'side');
 assert.deepEqual(ids(buildPlan({...profile,goal:goals[2],moveIds:ids(legacy),steps:3},day)),ids(legacy));
});

test('300 distinct bilingual recipes have portions, identifiers, method, timing and allergen notes',()=>{
 assert.equal(recipes.length,300);
 for(const i of [0,1])assert.equal(new Set(recipes.map(r=>r.name[i])).size,recipes.length);
 for(const [id,r] of recipes.entries()){
  assert.ok(r.minutes>0&&r.minutes<=60);
  assert.ok(r.ingredients.length>=3&&r.ingredients.every(v=>v.length===4&&v.every(q=>q.trim())));
  assert.ok(r.ingredients.some(v=>v[0]===r.protein[0]));
  assert.equal(r.steps.length,4);
  if(r.cuisine==='fusion')assert.ok(pair(r.pairing)&&r.pairing.every(v=>v.includes(' × ')),r.name[0]);
  assert.ok([r.name,r.protein,...r.steps,r.allergens].every(pair));
  assert.doesNotMatch(JSON.stringify(r),/undefined|with \.|用调味|。。/);
  if(id<12)assert.equal(r.slot,Math.floor(id/4));
  if(r.diet==='p')assert.doesNotMatch(r.ingredients.map(v=>v[0]).join(),/鸡蛋|鱼|虾|牛肉|猪肉|鸡肉|希腊酸奶|奶酪/);
  if(r.ingredients.some(v=>v[0].includes('花生')))assert.match(r.allergens[0],/花生/);
  if(r.ingredients.some(v=>v[0]==='鸡蛋'))assert.match(r.allergens[0],/蛋/);
 }
});

test('all cuisines and diets offer real options in every slot, cycling once through every eligible recipe',()=>{
 const counts={cn:205,west:50,fusion:45};
 assert.equal(Object.keys(regions).length,16);
 for(const [cuisine,count] of Object.entries(counts)){
  assert.equal(recipes.filter(r=>r.cuisine===cuisine).length,count);
  for(const flavour of Object.keys(subgroups(cuisine)||{all:1}))for(const diet of ['any','vegetarian','plant']){
   const s={...profile,cuisine,flavour,diet};
   const week=mealWeek(s,day);
   for(let i=0;i<3;i++){
    const valid=recipes.flatMap((r,k)=>r.slot===i&&r.cuisine===cuisine&&(flavour==='all'||r.flavour===flavour)&&
     (diet==='any'||r.diet==='p'||diet==='vegetarian'&&r.diet==='v')?[k]:[]);
    assert.ok(valid.length>=1,[cuisine,flavour,diet,i].join('/'));
    if(diet==='any'&&['sn','gd','sc','hn'].includes(flavour))assert.equal(valid.length,7);
    assert.deepEqual(new Set(mealPool(s,i)),new Set(valid));
    assert.equal(new Set(week.map(ids=>ids[i])).size,Math.min(7,valid.length));
    const cycle=Array.from({length:valid.length},(_,n)=>menuFor(s,dayAt(day,n))[i]);
    assert.deepEqual(new Set(cycle),new Set(valid));
    assert.equal(menuFor(s,dayAt(day,valid.length))[i],cycle[0]);
    let state=s;
    for(const [n,id] of cycle.entries()){
     const chosen=menuFor(state,day);
     assert.equal(chosen[i],id);assert.equal(mealOffset(s,day,i,id),n);
     for(let j=0;j<3;j++)if(i!==j)assert.equal(chosen[j],week[0][j]);
     state={...s,rotation:nextMenu(state,i)};
    }
   }
   const selected={...s,rotation:nextMenu(s),meals:[week[0][0],-1,-1]};
   const locked=structuredClone(selected),preview=mealWeek(selected,day);
   assert.equal(preview.length,7);
   assert.equal(preview[0][0],week[0][0]);
   assert.equal(nextMenu(selected)[0],selected.rotation[0]);
   for(let n=1;n<7;n++){
    const date=dayAt(day,n);
    assert.deepEqual(preview[n],menuFor(resetDay(selected,date),date));
   }
   assert.deepEqual(selected,locked);
  }
 }
});

test('cross-style choices are for today only, respect diet and preserve the other two meals',()=>{
 const tomorrow=dayAt(day,1),s={...profile,cuisine:'cn',flavour:'sn',diet:'plant'};
 const m={...s,mealChoices:[-1,273,-1]},week=mealWeek(m,day),regular=mealWeek(s,day);
 assert.deepEqual(week[0],[regular[0][0],273,regular[0][2]]);
 assert.deepEqual(week.slice(1),regular.slice(1));
 assert.equal(mealOffset(s,day,1,273),-1);
 assert.deepEqual(menuFor({...s,mealChoices:[-1,275,-1]},day),regular[0]);
 assert.deepEqual(menuFor(resetDay(m,tomorrow),tomorrow),regular[1]);
 assert.equal(resetDay(m,tomorrow).mealChoices,undefined);
 const swaps={...s,rotation:nextMenu(s)};
 assert.deepEqual(mealWeek(swaps,day)[1],menuFor(s,dayAt(day,2)));
 assert.ok(recipes[276].ingredients.some(row=>row[3]==='60 g drained'));
 assert.match(recipes[259].steps[0][0],/整片/);
});


test('every strength lift has a plain-language cue, thumbnail and equipment metadata',async()=>{
 const {readFile}=await import('node:fs/promises');
 const {cues}=await import('../dist/quick-cues.mjs');
 const {equipmentName}=await import('../dist/gear.mjs');
 const css=await readFile(new URL('../dist/lifts.css',import.meta.url),'utf8');
 assert.deepEqual(Object.keys(cues).sort(),Object.keys(movements).sort());
 assert.equal(Object.keys(movements).length,135);
 const total=Object.values(movements);
 assert.equal(total.filter(m=>m.gear==='gym').length,67);
 for(const k of Object.keys(groups)){
  const lifts=total.filter(m=>m.group===k);
  assert.ok(lifts.length>=12&&lifts.length<=19);
  assert.ok(lifts.filter(m=>m.gear==='gym'&&m.level==='new').length>=3);
 }
 for(const [key,m] of Object.entries(movements)){
  assert.ok(pair(cues[key]),key);assert.ok(equipmentName(m)&&equipmentName(m,true));
  assert.ok(css.includes('[data-lift-thumb="'+key+'"]'));
 }
 assert.ok(movements.bridge.aliases.includes('仰卧臀桥'));
});
