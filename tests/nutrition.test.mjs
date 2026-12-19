import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {recipes} from '../dist/recipes.mjs';
import {nutritionFor,energySources} from '../dist/nutrition.mjs';

test('96 stable meal IDs, bilingual ingredient labels and serving estimates stay aligned',()=>{
  assert.equal(recipes.length,300);
  const ids=recipes.slice(0,96).map(r=>[r.name,r.slot,r.diet]);
  assert.equal(createHash('sha256').update(JSON.stringify(ids)).digest('hex'),
    '60795a252f96436098be15f377385277b3914d64d575e7ad3024b2756c7e1185');
  const keys=new Set();
  let count=0;
  for(const [id,r] of recipes.entries()){
    assert.equal(r.ingredients.length,r.nutrition.length);
    assert.equal(r.steps.length,4);
    for(const [i,row] of r.nutrition.entries()){
      count++;keys.add(row.key);
      const [zh,en,amount,amountEn]=r.ingredients[i];
      const item=id+'/'+zh;
      assert.ok(zh && en && row.sourceName && row.sourceId,item);
      assert.ok(row.grams>0&&Number.isFinite(row.grams),item);
      const amountZH=Number(amount.match(/([\d.]+) (?:克|毫升)/)[1]);
      const value=Number(amountEn.match(/([\d.]+) (?:g|ml)\b/)[1]);
      assert.equal(amountZH,value,item);
      if(amountEn.endsWith('ml')){
        assert.ok(row.densitySource);
        assert.equal(row.ml,value);
        assert.equal(Math.round(row.ml*row.density*100)/100,row.grams,item);
      }else assert.equal(row.grams,value,item);
      const [source,sourceId,sourceName,energy]=energySources[row.key];
      assert.deepEqual([row.source,row.sourceId,row.sourceName],[source,sourceId,sourceName],item);
      assert.ok(['AFCD','AUSNUT','USDA'].includes(source));
      assert.match(sourceId,source==='USDA'?/^\d{6}$/:/^F\d{6}$/);
      assert.ok(Number.isInteger(row.kcal)&&row.kcal>=0,item);
      if(row.approximate)assert.ok(row.note.length===2 && row.note.every(s=>s.trim()),item);
      if(row.key!=='pumpkin'){
        const divisor=source==='USDA'?100:418.4;
        assert.equal(row.kcal,Math.round(energy*row.grams/divisor),item);
      }
      assert.equal(row.kcal,Math.round(row.kcalPer100g*row.grams/100),item);
    }
    assert.equal(r.kcal,r.nutrition.reduce((sum,entry)=>sum+entry.kcal,0),String(id));
  }
  assert.equal(count,1987);
  assert.equal(keys.size,147);
});

test('independent food-table samples distinguish cooked, dry, raw, edible, drained and composite weights',()=>{
  const find=key=>recipes.flatMap(x=>x.nutrition).find(i=>i.key===key);
  for(const [key,g,expected,record] of [
    ['oats',45,168,'F006143'],['egg',100,127,'F003729'],['boilegg',100,127,'F003729'],
    ['rice',150,236,'F007661'],['vermicelli',65,237,'169742'],['chick',130,147,'F002880'],
    ['tuna',95,82,'173709'],['chicken',125,123,'F002594'],['soy',232.88,77,'175215'],
    ['oil',4.6,41,'F006177'],['sesoil',2.76,24,'F006187'],['lime',8.4,2,'F004729'],
    ['lemon',10.5,3,'F004726'],['tamari',6,4,'174278'],['vinegar',8.08,1,'F009498'],
    ['water',180,0,'F009527'],['soup',320,0,'F009527'],['sauce',15,0,'F009527']
  ]){
    const n=find(key);
    assert.deepEqual([n.grams,n.kcal,n.sourceId],[g,expected,record],key);
  }
  const mix=find('pumpkin');
  assert.deepEqual(mix.components.map(i=>[i.sourceId,i.grams]),[['F005690',120],['F007554',50]]);
  assert.equal(mix.kcal,Math.round((487*1.2+150*0.5)/4.184));
  assert.equal(mix.grams,mix.components.reduce((s,c)=>s+c.grams,0));
  assert.equal(recipes[0].kcal,369);
  assert.equal(recipes[4].kcal,450);
  assert.equal(recipes[95].kcal,346);
});

test('reject missing references or incompatible units instead of emitting zero calories',()=>{
  assert.throws(()=>nutritionFor('unknown',{value:10,unit:'g'}),TypeError);
  for(const bad of [undefined,null,{value:0,unit:'ml'},{value:1,unit:'g'},{value:NaN,unit:'ml'},{value:-2,unit:'ml'}])
    assert.throws(()=>nutritionFor('oil',bad),TypeError);
  assert.throws(()=>nutritionFor('apple',{value:5,unit:'ml'}),TypeError);
});

test('food safety cues and allergen warnings remain alongside every applicable recipe',()=>{
  for(const r of recipes){
    const all=r.steps.flat().join(' ');
    for(const {key} of r.nutrition){
      if(['turkey','chicken'].includes(key))assert.match(all,/74°C/);
      if(['beef','pork','egg','loin','slice','lamb'].includes(key))assert.match(all,/71°C/);
      if(['cod','salmon','bass'].includes(key))assert.match(all,/63°C/);
      if(key==='shrimp')assert.match(all,/opaque/);
      if(key==='boilegg')assert.match(all,/yolks and whites are firm/);
      if(['egg','boilegg'].includes(key))assert.match(r.allergens[1],/egg/);
      if(['tofu','soft','tamari','ed','syog','soy','miso','fermented','douchi','beanpaste'].includes(key))assert.match(r.allergens[1],/soy/);
      if(['sesame','sesoil','tahini'].includes(key))assert.match(r.allergens[1],/sesame/);
      if(['yog','curd'].includes(key))assert.match(r.allergens[1],/milk/);
      if(['cod','salmon','sardine','tuna','bass'].includes(key))assert.match(r.allergens[1],/fish/);
    }
  }
});
