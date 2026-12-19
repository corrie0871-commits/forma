import {test} from 'node:test';
import assert from 'node:assert/strict';
import {machines,drills,zones,cardio,stationMatches} from '../dist/equipment.mjs';
import {clubKeys} from '../dist/club-poses.mjs';
import {movements,groups,buildPlan,fresh,availableLifts,dayAt} from '../dist/engine.mjs';
import {pose,len,sub} from '../dist/poses.mjs';
import {anatomy} from '../dist/anatomy.mjs';
import {validateState} from '../server/main.mjs';
import {readFile} from 'node:fs/promises';

test('six gym zones cover all 98 equipment demos exactly once with bilingual search and real thumbnails',async()=>{
 const css=await readFile(new URL('../dist/lifts.css',import.meta.url),'utf8');
 const ids=machines.flatMap(station=>station.keys);
 assert.equal(machines.length,56);assert.equal(ids.length,98);assert.equal(new Set(ids).size,98);
 assert.deepEqual(ids.sort(),Object.keys(drills).filter(k=>['dumbbell','gym'].includes(drills[k].gear)).sort());
 assert.deepEqual(new Set(machines.map(m=>m.zone)),new Set(Object.keys(zones)));
 for(const m of machines){
  for(const term of m.name)assert.ok(stationMatches(m,term));
  for(const key of m.keys){
   const d=drills[key];assert.equal(d.steps.length,3);assert.ok(anatomy[key].primary.length);
   assert.ok(css.includes('[data-lift-thumb="'+key+'"]'));
   assert.ok(stationMatches(m,d.name[0])&&stationMatches(m,d.name[1]));
  }
 }
 for(const [term,key] of [['龙门架','cablefly'],['蝴蝶机','pecdeck'],['TRX','suspension'],['六角杠','trapdead'],['SkiErg','ski'],['卧式单车','recumbent']]){
  assert.ok(machines.some(m=>stationMatches(m,term)&&m.keys.includes(key)));
 }
 assert.equal(Object.keys(cardio).length,10);
 for(const k in cardio)assert.ok(!availableLifts('gym','regular').includes(k));
});
test('gym templates stay on equipment for every focus, level and variant, and preserve a bodyweight override',()=>{
 const anchor='2026-12-17';
 for(const focus of ['full',...Object.keys(groups)])for(const level of ['new','regular'])for(const variant of [0,1,2]){
  const state={...fresh(),gear:'gym',focus,variant,level,anchor,configured:true};
  for(let n=0;n<21;n++){
   const p=buildPlan(state,dayAt(anchor,n));if(p.kind!=='strength')continue;
   for(const item of p.moves.slice(1,4)){
    const m=movements[item.key];assert.equal(m.gear,'gym');assert.notEqual(item.key,'hipin');
    if(level==='new')assert.equal(m.level,'new');
   }
  }
  const fallback=buildPlan({...state,bodyOnly:true},anchor);
  for(const item of fallback.moves.slice(1,4))assert.equal(movements[item.key].gear,'body');
 }
 for(const key of clubKeys)if(!cardio[key]){
  const s={...fresh(),gear:'gym',level:'regular',configured:true,anchor,moveIds:['warm',key,'chestpress','pulldown','cool']};
  assert.deepEqual(validateState(s),s);
 }
});
test('three fly rigs have bilateral arcs, cable eyes and moving weight stacks',()=>{
 for(const key of ['cablefly','pecdeck','dbfly']){
  const start=pose(key,0),end=pose(key,.5);
  assert.ok(Math.abs(start.limbs[0].grip[0])-Math.abs(end.limbs[0].grip[0])>.36);
  for(const [i,l] of start.limbs.entries()){
   const reach=len(sub(l.grip,l.shoulder));
   for(let n=0;n<=20;n++){
    const p=pose(key,n/20),hand=p.limbs[i];
    assert.ok(Math.abs(len(sub(hand.grip,hand.shoulder))-reach)<.006);
    if(key==='cablefly')assert.ok(p.props.some(o=>o.mat==='wire'&&Math.abs(len(sub(o.b,hand.grip))-.137)<.001));
   }
  }
  if(key==='dbfly')assert.ok(len(sub(end.limbs[0].grip,end.limbs[1].grip))>.162);
  else{
   const plate=p=>p.props.filter(o=>o.kind==='box'&&o.mat==='metal'&&o.size[0]===.27);
   assert.equal(plate(end).length,key==='cablefly'?2:1);
   assert.ok(plate(end)[0].p[1]>plate(start)[0].p[1]+.08);
  }
 }
});
test('club models preserve limb lengths, alternate pedals and keep the wheel on the floor',()=>{
 for(const key of clubKeys)for(let i=0;i<=24;i++){
  const p=pose(key,i/24);assert.ok(p.props.length>1,key);
  for(const l of p.limbs){
   for(const [a,b,dist] of [['hip','knee',.401],['knee','foot',.410],['shoulder','elbow',.252],['elbow','wrist',.228]])
    assert.ok(Math.abs(len(sub(l[a],l[b]))-dist)<.012,key+' '+a);
   if(key==='abwheel')assert.ok(Math.abs(l.grip[1]-.113)<.003);
  }
  if(['spin','upright','airbike','recumbent'].includes(key)){
   const [a,b]=p.limbs.map(l=>l.pedal);
   assert.ok(Math.abs(Math.hypot(a[1]-b[1],a[2]-b[2])-.288)<.001,key);
  }
 }
});
