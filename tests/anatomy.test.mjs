import test from 'node:test';
import assert from 'node:assert/strict';
import { anatomy, muscleLabels } from '../dist/anatomy.mjs';
import { exercises, movements, groups, availableLifts } from '../dist/engine.mjs';

const sameKeys = (a,b) => assert.deepEqual(Object.keys(a).sort(), Object.keys(b).sort());
const has = (key, field, ...ids) => {
  for (const id of ids) assert.ok(anatomy[key][field].includes(id), key + ' missing ' + field + ' ' + id);
};

test('all guided exercises have a corresponding anatomy map and no obsolete keys', () => {
  sameKeys(anatomy, exercises);
});

test('every target and assisting highlight has a unique, known surface region per movement', () => {
  const referenced = new Set();
  for (const [key, map] of Object.entries(anatomy)) {
    assert.deepEqual(Object.keys(map).sort(), ['primary', 'secondary'], key);
    assert.ok(Array.isArray(map.primary) && map.primary.length > 0, key);
    assert.ok(Array.isArray(map.secondary), key);
    const ids = [...map.primary, ...map.secondary];
    assert.equal(new Set(ids).size, ids.length, key + ' repeats a region');
    for (const id of ids) {
      assert.equal(typeof id, 'string');
      assert.ok(Object.hasOwn(muscleLabels, id), key + ' points to unknown region ' + id);
      referenced.add(id);
    }
  }
  assert.deepEqual([...referenced].sort(), Object.keys(muscleLabels).sort());
});

test('each region has a distinct anatomical label in both interface languages', () => {
  const zh = new Set(), en = new Set();
  for (const [id, labels] of Object.entries(muscleLabels)) {
    assert.equal(labels.length, 2, id);
    assert.match(labels[0], /\p{Script=Han}/u);
    assert.match(labels[1], /[A-Za-z]/);
    assert.doesNotMatch(labels[1], /\p{Script=Han}/u);
    assert.ok(!zh.has(labels[0]) && !en.has(labels[1]), id);
    zh.add(labels[0]);
    en.add(labels[1]);
  }
});

test('the beginner dumbbell lateral raise highlights only the middle head as the target', () => {
  assert.ok(availableLifts('dumbbell','new').includes('lateralraise'));
  assert.deepEqual(anatomy.lateralraise.primary, ['deltMid']);
  assert.equal(muscleLabels.deltMid[0], '三角肌中束');
  has('lateralraise', 'secondary', 'supraspinatus');
  assert.deepEqual(anatomy.bandraise.primary, ['deltFront']);
  assert.deepEqual(anatomy.reversefly.primary, ['deltRear']);
  has('shoulderpress', 'primary', 'deltFront', 'deltMid');
  has('externalrotation', 'primary', 'externalRotators');
  has('wallslide', 'primary', 'serratus');
  assert.ok(!anatomy.bandraise.primary.includes('deltRear'));
});

test('similar names do not substitute the wrong muscle action', () => {
  has('row', 'primary', 'rhomboids', 'trapsMid');
  assert.ok(!anatomy.row.primary.includes('lats'));
  for (const key of ['bandrow', 'dumbrow']) {
    has(key, 'primary', 'lats');
    has(key, 'secondary', 'biceps');
  }
  has('band', 'primary', 'deltRear', 'trapsMid');
  has('bandcurl', 'primary', 'hamstrings');
  has('bandbiceps', 'primary', 'biceps');
  has('dumbbell', 'primary', 'gluteMax', 'hamstrings');
  has('press', 'primary', 'pecs');
  assert.ok(!anatomy.press.secondary.includes('triceps'), 'static palm press has no elbow extension');
  has('floorpress', 'secondary', 'triceps', 'deltFront');
  assert.deepEqual(anatomy.kneeextend.primary, ['quads']);
  assert.deepEqual(anatomy.kneeextend.secondary, []);
});

test('both calf muscles participate in standing raises and bent knees change the target', () => {
  for (const key of ['calf','loadedcalf','singlecalf']) has(key, 'primary', 'gastroc', 'soleus');
  for (const key of ['seatcalf','seatedload','bentcalf']) {
    assert.deepEqual(anatomy[key].primary, ['soleus']);
    has(key, 'secondary', 'gastroc');
  }
});

test('every training focus has a relevant highlight, including shoulder and scapular exercises', () => {
  const related = {
    quads:['quads'], glutes:['gluteMax','gluteMed'], hamstrings:['hamstrings'],
    calves:['gastroc','soleus'], chest:['pecs'], back:['rhomboids','trapsMid','trapsLower','lats','deltRear'],
    shoulders:['deltFront','deltMid','deltRear','externalRotators','serratus','supraspinatus'],
    arms:['triceps','biceps','brachialis','forearms'], core:['deepCore','obliques','abs','erectors'],
  };
  sameKeys(groups, related);
  for(const [key, m] of Object.entries(movements)) {
    if(key==='hipin'){assert.deepEqual(anatomy[key].primary,['adductors']);continue}
    assert.ok(anatomy[key].primary.some(id=>related[m.group].includes(id)), key + ' mismatch for ' + m.group);
  }
});

test('warm-up, walking and cool-down maps describe body areas only and remain separate from strength', () => {
  const nonLifts = Object.keys(exercises).filter(id=>!Object.hasOwn(movements,id)).sort();
  const light = [
    'warm','roll','heel','touch','swing','reach',
    'walk','side','march','shift','sway','stepback','knee','pace',
    'cool','release','breathe','ankle','slow',
  ];
  const cardio='treadmill spin upright recumbent airbike elliptical stepmill erg ski climber'.split(' ');
  assert.deepEqual(nonLifts, [...cardio,...light].sort());
  for(const id of cardio)assert.ok(!availableLifts('gym','regular').includes(id));
  for(const key of light) {
    assert.deepEqual(Object.keys(anatomy[key]).sort(), ['primary','secondary']);
    assert.ok(!availableLifts('body','regular').includes(key));
  }
  has('ankle','primary','tibialis','soleus','gastroc');
  has('roll','primary','trapsUpper');
  has('reach','primary','deltFront','serratus');
  has('knee','primary','hipFlexors');
});

test('gym leg presses use knee and hip extensors, unlike an isolated knee extension', () => {
  for (const key of ['legpress','singlepress','hacksquat','smithsquat','dbsplit']) {
    has(key, 'primary', 'quads', 'gluteMax');
  }
  assert.deepEqual(anatomy.legextension, anatomy.kneeextend);
  has('dbsplit','secondary','gluteMed');
  assert.ok(!anatomy.legextension.primary.includes('hamstrings'));
});

test('gym hip extension and hip abduction use distinct gluteal targets', () => {
  for (const key of ['hipmachine','glutekick','cablekick','barhip']) {
    assert.deepEqual(anatomy[key].primary,['gluteMax'],key);
    has(key,'secondary','hamstrings');
  }
  assert.deepEqual(anatomy.hipout.primary,['gluteMed']);
  has('kbsumo','primary','gluteMax','quads');
  has('kbsumo','secondary','adductors');
});

test('gym hamstring curls flex the knee while hinges extend the hip', () => {
  for (const key of ['seatedcurl','lyingcurl','standingcurl']) {
    assert.deepEqual(anatomy[key].primary,['hamstrings'],key);
    has(key,'secondary','gastroc');
  }
  for (const key of ['barrdl','cablepull','dbleg']) {
    has(key,'primary','hamstrings','gluteMax');
    has(key,'secondary','erectors');
  }
  has('dbleg','secondary','gluteMed');
  assert.ok(!anatomy.dbleg.secondary.includes('forearms'), 'the loaded hand is opposite the highlighted leg');
});

test('gym calf targets follow knee position even when seated on a leg press', () => {
  for (const key of ['calfpress','standingcalf','smithcalf','dbone','singlepresscalf']) {
    has(key,'primary','gastroc','soleus');
    assert.ok(!anatomy[key].primary.includes('quads'));
  }
  assert.deepEqual(anatomy.calfmachine, anatomy.seatcalf);
  assert.notDeepEqual(anatomy.calfpress.primary, anatomy.calfmachine.primary);
});

test('gym pressing uses elbow extension, while the chest fly and reverse fly target opposite sides', () => {
  for (const key of ['chestpress','inclinepress','dbbench','benchpress']) {
    has(key,'primary','pecs');
    has(key,'secondary','triceps','deltFront');
  }
  for (const key of ['pecdeck','cablefly']) {
    assert.deepEqual(anatomy[key].primary,['pecs'],key);
    assert.ok(!anatomy[key].secondary.includes('triceps'));
  }
  assert.deepEqual(anatomy.reversepec.primary,['deltRear']);
});

test('gym rows use scapular retraction and a straight-arm pulldown avoids highlighting biceps', () => {
  for (const key of ['machinerow','cablerow','barrow']) {
    has(key,'primary','lats','rhomboids');
    has(key,'secondary','trapsMid','biceps');
  }
  has('barrow','secondary','erectors');
  for (const key of ['pulldown','assistpull']) {
    has(key,'primary','lats');
    has(key,'secondary','biceps');
  }
  assert.deepEqual(anatomy.straightpull.primary,['lats']);
  assert.ok(!anatomy.straightpull.secondary.includes('biceps'));
});

test('gym shoulder equipment preserves deltoid head specificity', () => {
  for (const key of ['machinelateral','cablelateral']) {
    assert.deepEqual(anatomy[key].primary, ['deltMid'], key);
    has(key,'secondary','supraspinatus');
  }
  assert.deepEqual(anatomy.dbfront.primary,['deltFront']);
  has('machineohp','primary','deltFront','deltMid');
  has('machineohp','secondary','triceps');
  has('reversepec','primary','deltRear');
  has('facepull','primary','deltRear','trapsMid');
  has('facepull','secondary','externalRotators');
});

test('gym arm equipment maintains the distinction between elbow flexion and extension', () => {
  for (const key of ['preachercurl','cablecurl','barcurl','dbconcentration']) {
    has(key,'primary','biceps','brachialis');
    assert.ok(!anatomy[key].primary.includes('triceps'));
  }
  for (const key of ['tricepmachine','ropepush']) {
    assert.deepEqual(anatomy[key].primary,['triceps'],key);
  }
  assert.ok(!anatomy.ropepush.secondary.includes('pecs'));
});

test('gym core highlights distinguish flexion, anti-rotation, thigh lift and side bend', () => {
  for (const key of ['abmachine','cablecrunch','ballcrunch']) {
    assert.deepEqual(anatomy[key].primary,['abs'],key);
    has(key,'secondary','obliques');
  }
  has('pallof','primary','obliques','deepCore');
  assert.ok(!anatomy.pallof.primary.includes('pecs'));
  has('chairraise','primary','hipFlexors','abs');
  assert.deepEqual(anatomy.dbside.primary,['obliques']);
  has('dbside','secondary','erectors');
  assert.ok(!anatomy.dbside.secondary.includes('forearms'), 'the loaded hand is opposite the highlighted trunk side');
});
