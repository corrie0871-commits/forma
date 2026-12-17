import test from 'node:test';
import assert from 'node:assert/strict';
import { anatomy, muscleLabels } from '../dist/anatomy.mjs';
import { exercises, movements, groups, availableLifts } from '../dist/engine.mjs';

const sameKeys = (a,b) => assert.deepEqual(Object.keys(a).sort(), Object.keys(b).sort());
const has = (key, field, ...ids) => {
  for (const id of ids) assert.ok(anatomy[key][field].includes(id), key + ' missing ' + field + ' ' + id);
};

test('all guided exercises have an anatomy map, with no obsolete keys or duplicate highlights', () => {
  sameKeys(anatomy, exercises);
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
  assert.deepEqual(nonLifts, light.sort());
  for(const key of light) {
    assert.deepEqual(Object.keys(anatomy[key]).sort(), ['primary','secondary']);
    assert.ok(!availableLifts('body','regular').includes(key));
  }
  has('ankle','primary','tibialis','soleus','gastroc');
  has('roll','primary','trapsUpper');
  has('reach','primary','deltFront','serratus');
  has('knee','primary','hipFlexors');
});
