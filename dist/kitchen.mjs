// Each row specifies a single dish and its cooking instructions.
// The first two keys are the staple and primary protein. A colon overrides portion size.
import {regionalMenus} from './regional-menus.mjs';
import {fusionMenus} from './fusion-menus.mjs';
import {nutritionFor} from './nutrition.mjs';
import {regions,fusionKinds} from './cuisines.mjs';

export function extendKitchen({recipes,items,labels,add,raw,dry,cooked,g,ml,drained,pair,hot,boil}){
 const newFood=(key,cn,en,measure,hazards='',meta={})=>add(key,cn,en,measure,hazards,meta);
 const staple=(key,cn,en,qty,prep,hazards='')=>newFood(key,cn,en,qty,hazards,{prep});
 staple('sticky','糯米饭','Sticky rice',cooked(155),hot);
 staple('barley','熟大麦仁','Cooked pearl barley',cooked(150),hot,'barley');
 staple('glass','绿豆粉丝','Mung bean vermicelli',dry(60),boil,'pulse');
 staple('flour','中筋面粉','Plain wheat flour',dry(65),pair('面粉过筛，将标好的水分次加入，拌至看不见干粉，静置 5 分钟。','Sift the flour. Mix in the measured water gradually until no dry patches remain. Rest 5 minutes.'),'wheat');
 staple('riceflour','粘米粉','Rice flour',dry(65),pair('粘米粉加所列清水搅成稀浆，静置 5 分钟，再搅匀。','Whisk rice flour with the measured water. Rest 5 minutes and stir again.'));
 staple('cornmeal','玉米面','Fine cornmeal',dry(55),pair('玉米面加所列冷水调开，搅至没有干粉团。','Whisk the cornmeal into the measured cold water until smooth.'));
 staple('wrapper','无蛋小麦面皮','Egg-free wheat wrappers',g(80),pair('选用无蛋小麦面皮，按张分开，用干净湿布盖住防干。','Separate the egg-free wheat skins and keep them covered with a clean damp cloth.'),'wheat');
 labels.barley=pair('大麦（含麸质）','barley (gluten)');labels.chestnut=pair('板栗','chestnut');labels.coconut=pair('椰子','coconut');
 const protein=(key,cn,en,qty,diet,allergy,zh,eng)=>newFood(key,cn,en,qty,allergy,{diet,prep:pair(zh,eng)});
 for(const [key,cn,en] of [['slice','瘦牛肉片','Lean beef strips'],['loin','猪里脊','Pork tenderloin'],['lamb','瘦羊腿肉','Lean lamb leg']]){
  protein(key,cn,en,raw(115),'a','','生熟分板。'+cn+'逆纹切薄片，热不粘锅摊开，两面煎熟，最厚处达到 71°C，换干净盘子盛出。','Use separate boards. Slice the '+en.toLowerCase()+' thinly across the grain. Sear both sides in a hot nonstick pan to 71°C at the thickest point. Transfer to a clean plate.');
 }
 protein('bass','去刺鲈鱼柳','Boneless sea bass',raw(145),'a','fish','生熟分板。检查去刺，水开后将鱼柳放入蒸锅，蒸约 8–12 分钟至最厚处 63°C，换干净餐具。','Keep raw fish separate. Check for bones. Steam 8–12 minutes over boiling water to 63°C at the thickest point. Use clean utensils.');
 for(const [key,cn,en] of [['adzuki','熟红小豆','Cooked adzuki beans'],['blackbean','熟黑豆','Cooked black beans']]){
  protein(key,cn,en,cooked(125),'p','pulse','取已完全煮软的无糖'+cn+'，沥水称重，小火翻热至中心 74°C。','Use fully cooked, tender, unsweetened beans. Drain before weighing. Reheat gently to 74°C.');
 }
 for(const [key,cn,en,n,cut,method,hazard] of [
  ['lotus','莲藕','Lotus root',110,'去皮切薄片，沸水煮 5 分钟至熟','peel, slice thinly and boil for 5 minutes until tender'],
  ['daikon','白萝卜','Daikon',120,'去皮切细丝','peel and shred'],
  ['taro','芋头','Taro',135,'戴手套去皮，切小丁，蒸约 20 分钟至中心完全软熟','wear gloves to peel, dice and steam about 20 minutes until thoroughly soft'],
  ['winter','冬瓜','Winter melon',170,'去皮去瓤切薄片','peel, deseed and thinly slice'],
  ['onions','洋葱','Onion',65,'去外皮切细丝','peel and slice thinly'],
  ['sprout','绿豆芽','Mung bean sprouts',95,'沸水煮至完全熟透，沥水','boil until thoroughly cooked and drain','pulse'],
  ['chives','韭菜','Garlic chives',65,'切段，入热锅炒至熟软','cut into lengths and sauté until cooked'],
  ['celery','芹菜','Celery',90,'去粗筋切细段','remove tough strings and slice','celery'],
  ['cabbage','包菜','Green cabbage',135,'撕小片，去硬芯','tear into pieces and discard the core'],
  ['snow','荷兰豆','Snow peas',100,'去筋，沸水煮熟后沥干','remove strings, boil until cooked and drain','pulse'],
  ['green','青椒','Green pepper',110,'去籽切条','deseed and slice'],
  ['enoki','金针菇','Enoki mushrooms',95,'去根分小束，沸水煮至全熟热透','trim, separate and boil until thoroughly cooked'],
  ['oyster','平菇','Oyster mushrooms',110,'撕条，热锅炒约 6 分钟至完全熟透','tear into strips and sauté for about 6 minutes until fully cooked'],
  ['cress','西洋菜','Watercress',100,'去根，沸水煮至完全熟透','trim and cook thoroughly in boiling water'],
  ['mustardleaf','芥菜','Mustard greens',105,'切段，沸水煮至熟软','slice and boil until tender','mustard']
 ])newFood(key,cn,en,raw(n),hazard||'',{produce:pair(cn+cut,en+' — '+method)});
 labels.celery=pair('芹菜','celery');
 for(const [key,cn,en,n,hazard] of [
  ['garlic','蒜末','Minced garlic',5],['chili','鲜红辣椒碎','Chopped red chilli',5],['chillies','干辣椒粉','Ground red chilli',1],
  ['wpep','白胡椒粉','White pepper',0.5],['canola','菜籽油','Canola oil',5],['sugar','白砂糖','Sugar',3],['starch','玉米淀粉','Cornstarch',4],
  ['peanuts','无盐熟花生碎','Chopped roasted peanuts',12,'peanut'],['cilantro','香菜碎','Chopped coriander',5],
  ['chestnut','熟板栗仁','Steamed chestnuts',65,'chestnut'],['fermented','原味腐乳','Plain fermented tofu',10,'soy'],
  ['curry','纯植物咖喱粉','Plant-based curry powder',2,'mustard'],['miso','纯植物米味噌','Vegan rice miso',10,'soy'],
  ['greenTea','无糖绿茶汤','Brewed green tea',120],['coconut','原味椰浆','Unsweetened coconut milk',40,'coconut'],
  ['beanpaste','郫县豆瓣酱（纯植物）','Vegan Pixian chilli bean paste',8,'wheat pulse soy'],['peppercorn','花椒粉','Sichuan pepper',0.5],
  ['douchi','原味豆豉','Fermented black soybeans',8,'soy']
 ])newFood(key,cn,en,g(n),hazard||'');
 const measures={raw,dry,cooked,drained,g,ml};
 function portion(spec){
  const [key,size]=spec.split(':'),item=items[key];
  if(key==='lettuce'&&size==='wrap')return {...item,key,produce:pair('生菜沥干，保留整片用来包饭','Drain the lettuce and keep the leaves whole for wrapping')};
  if(!item)throw Error('Missing item '+spec);
  if(!size)return {...item,key};
  const unit=item.measure.unit==='ml'?'ml':item.qty[0].includes('生重')?'raw':item.qty[0].includes('沥干重')?'drained':item.qty[0].includes('干重')?'dry':item.qty[0].includes('熟重')?'cooked':'g';
  const measure=measures[unit](Number(size));
  return {...item,key,measure,qty:measure.label};
 }
 // Old IDs must remain addressable by the history and grocery views.
 const home=[3,5,6,8,9,11,18,24,27,31,33,35,37,42,44,49,50,56,58,60,67,68,72,74,76,79,81,83,88,90,93];
 const blended=[15,19,25,38,40,41,51,61,64,70,78,80,82,87,94];
 recipes.forEach((r,id)=>{
  r.cuisine=home.includes(id)?'cn':blended.includes(id)?'fusion':'west';
  r.flavour=r.cuisine==='cn'?'home':r.cuisine==='fusion'?([38,61,70,82].includes(id)?'asia':'eastwest'):'all';
 });
 for(const [cuisine,menus] of [['cn',regionalMenus],['fusion',fusionMenus]]){
  for(const [flavour,data] of Object.entries(menus)){
   if(!Object.hasOwn(cuisine==='cn'?regions:fusionKinds,flavour))throw Error(flavour);
   for(const row of data.trim().split('\n')){
    const [type,title,english,time,keys,zh,en,baseZh,baseEn,sourceZh,sourceEn]=row.split('|');
    const parts=keys.split(' ').map(portion),[base,protein]=parts;
    const slot='bld'.indexOf(type);
    if(slot<0||!zh||!en||!protein.diet||(!base.prep&&!baseZh)||new Set(parts.map(p=>p.key)).size!==parts.length)throw Error(title);
    const nutrition=parts.map(x=>nutritionFor(x.key,x.measure));
    const diets=parts.map(p=>p.diet),diet=diets.includes('a')?'a':diets.includes('v')?'v':'p';
    const hazards=[...new Set(parts.flatMap(x=>x.hazards))].map(k=>labels[k]);
    const produce=parts.filter(p=>p.produce);
    const prep=pair('洗净蔬果和鲜香料，按可食部称重。'+produce.map(p=>p.produce[0]+'。').join(''),
     'Wash produce and herbs. Weigh edible portions. '+produce.map(p=>p.produce[1]+'.').join(' '));
    const allergens=pair((hazards.length?hazards.map(x=>x[0]).join('、')+'。':'')+'请核对配料及交叉接触。',
      (hazards.length?hazards.map(x=>x[1]).join(', ')+'. ':'')+'Check ingredient labels and cross-contact.');
    recipes.push({slot,cuisine,flavour,diet,name:pair(title,english),minutes:Number(time),protein:protein.name,allergens,
     ingredients:parts.map(x=>[...x.name,...x.qty]),steps:[prep,baseZh?pair(baseZh,baseEn):base.prep,sourceZh?pair(sourceZh,sourceEn):protein.prep,pair(zh,en)],
     nutrition,kcal:nutrition.reduce((sum,n)=>sum+n.kcal,0)});
   }
  }
 }
}
