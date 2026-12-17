import {test} from 'node:test';
import assert from 'node:assert/strict';
import {exercises,movements} from '../dist/engine.mjs';
import {pose,sideOnly,duration,viewFor} from '../dist/poses.mjs';
import {camera,skin,matrices,regionStats} from '../dist/figure.mjs';
import {muscleLabels} from '../dist/anatomy.mjs';
import {count} from '../dist/figure-data.mjs';

test('every workout has a changing skinned pose or isometric force cue and a bounded camera',()=>{
 const keys=Object.keys(exercises);
 assert.equal(keys.length,135);
 for(const key of keys){
  const {angle,elevation}=viewFor(key);
  assert.ok(duration(key)>1500);
  assert.equal(sideOnly(key),!!movements[key]?.side,key);
  const stages=new Set();
  const cam=camera(key,angle,elevation,1.14);
  assert.ok(cam.scale.every(x=>x>0&&Number.isFinite(x)),key);
  for(const phase of [0,.125,.25,.5,.75,1]){
   const p=pose(key,phase);
   stages.add(JSON.stringify([p.H,p.limbs,p.props]));
   const m=matrices(p);
   assert.equal(m.length,17);
   assert.ok(m.every(row=>row.length===12&&row.every(Number.isFinite)),key);
   const data=skin(p);
   assert.equal(data.length,count*3);
   assert.ok(data.every(n=>Number.isFinite(n)&&Math.abs(n)<3),key);
  }
  assert.ok(stages.size>1,key);
 }
});
test('all named muscle regions have mapped vertices and a close-up view',()=>{
 assert.deepEqual(Object.keys(regionStats).sort(),Object.keys(muscleLabels).sort());
 for(const k in muscleLabels){
  assert.ok(regionStats[k]>25,k);
  const cam=camera('scaption',36,4,1.5,1,k);
  assert.ok(cam.centre.every(Number.isFinite)&&cam.scale[1]>1.4,k);
 }
});
test('lateral raise goes out, returns and stays below the shoulder, opposite limbs move together in bird dog',()=>{
 for(const s of [0,1]){
  const limb=(k,t)=>pose(k,t).limbs[s];
  const l=t=>limb('lateralraise',t);
  assert.deepEqual(l(1).wrist,l(0).wrist);
  assert.ok(Math.abs(l(.5).wrist[0])>Math.abs(l(0).wrist[0])+.3);
  assert.ok(l(.5).wrist[1]<=l(.5).shoulder[1]);
  const q=limb('birddog',.5);
  assert.notEqual(q.wrist[1]>.33,q.foot[1]>.33);
 }
});
