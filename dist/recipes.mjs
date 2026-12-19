import {extendKitchen} from './kitchen.mjs';
import {pairings} from './fusion-menus.mjs';
import {nutritionFor} from './nutrition.mjs';
// Each index is a persisted meal ID. Append new entries, never regroup this array.
// Original single-serving examples. Times assume the cooked staples listed are ready.
// Format references (servings, ingredients, steps, substitutions):
// https://sweat.com/blogs/nutrition/katie-martin-high-protein-yoghurt-bowl
// https://www.nike.com/at/en/a/baked-salmon-bowl-recipe
// Food groups and safety guidance:
// https://www.eatforhealth.gov.au/guidelines/australian-guide-healthy-eating/description
// https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures
// https://www.food.gov.uk/safety-hygiene/cooking-your-food
// https://www.fda.gov/food/buy-store-serve-safe-food/food-allergies-what-you-need-know
const labels = {
  soy:['大豆','soy'],milk:['乳','milk'],egg:['蛋','egg'],fish:['鱼','fish'],shell:['甲壳类（虾）','crustaceans (shrimp)'],
  rye:['黑麦（含麸质）','rye (gluten)'],wheat:['小麦（含麸质）','wheat (gluten)'],oats:['燕麦（注意麸质交叉接触）','oats (check for gluten cross-contact)'],
  buck:['荞麦','buckwheat'],sesame:['芝麻','sesame'],peanut:['花生','peanuts'],walnut:['核桃','walnuts'],
  almond:['杏仁','almonds'],mustard:['芥末','mustard'],pulse:['豆类','pulses'],seed:['南瓜籽','pumpkin seeds'],kiwi:['奇异果','kiwi'],avocado:['牛油果','avocado']
};
const items={};
const pair=(zh,en)=>[zh,en];
function add(key,zh,en,measure,allergies='',extra={}) {
  items[key]={name:pair(zh,en),qty:measure.label,measure,hazards:allergies.split(' ').filter(Boolean),...extra};
}
const mass=(value,zh,en)=>({value,unit:'g',label:pair(zh,en)});
const raw=n=>mass(n,n+' 克，生重',n+' g raw');
const dry=n=>mass(n,n+' 克，干重',n+' g dry');
const cooked=n=>mass(n,n+' 克，熟重',n+' g cooked');
const g=n=>mass(n,n+' 克',n+' g');
const ml=n=>({value:n,unit:'ml',label:pair(n+' 毫升',n+' ml')});
const drained=n=>mass(n,n+' 克，沥干重',n+' g drained');
const eggs=mass(100,'2 枚，约 100 克去壳生重','2 eggs, about 100 g raw without shells');
const hot=pair('准备刚煮熟的主食，趁热拨松，保温待用。','Fluff the freshly cooked grain with a fork and keep hot.');
const boil=pair('用一锅沸水按包装时间煮熟面条，尝一根确认无硬芯，沥干备用。','Boil the noodles in a pot of water as directed on the pack. Test for a tender centre, then drain.');
const toast=pair('把面包放入干锅，两面各烘约 1 分钟，边缘微脆时取出。','Toast the bread in a dry pan for about 1 minute per side, until crisp at the edges.');
const root=pair('将刚蒸熟的土豆切成约 2 厘米的小块，趁热盛盘。','Cut the freshly steamed potato into 2 cm pieces and place on a plate while hot.');
const grain=(key,cn,en,qty,prep,allergy='')=>add(key,cn,en,qty,allergy,{prep});
grain('oats','燕麦片','Rolled oats',dry(45),pair('燕麦加水，小火搅煮约 5 分钟，按包装说明煮至软稠。','Simmer oats in the measured water for about 5 minutes, stirring until soft and thick. Follow the pack cooking time.'),'oats');
grain('bread','纯植物全麦面包','Vegan wholegrain bread',mass(70,'2 片，约 70 克','2 slices, about 70 g'),toast,'wheat');
grain('rye','纯植物小麦黑麦面包','Vegan wheat and rye bread',mass(75,'2 片，约 75 克','2 slices, about 75 g'),toast,'wheat rye');
grain('wrap','纯植物全麦薄饼','Vegan wholemeal tortilla',mass(65,'1 张，约 65 克','1 large wrap, about 65 g'),pair('在干锅中把熟薄饼两面各加热约 20 秒，盖住保软。','Warm the ready-to-eat tortilla for about 20 seconds on each side in a dry pan. Cover to keep flexible.'),'wheat');
grain('pita','纯植物全麦口袋饼','Vegan wholemeal pita',mass(75,'1 个，约 75 克','1 pita, about 75 g'),pair('熟口袋饼用干锅两面各热 30 秒，切成两半撑开。','Warm the baked pita for 30 seconds on each side in a dry pan. Halve and open both pockets.'),'wheat');
grain('rice','米饭','Steamed rice',cooked(150),hot);
grain('brown','糙米饭','Brown rice',cooked(150),hot);
grain('black','黑米糙米饭','Black and brown rice',cooked(145),pair('把刚煮熟的黑米饭 70 克和糙米饭 75 克拌匀，趁热盛入碗里。','Toss 70 g of freshly cooked black rice with 75 g of freshly cooked brown rice and serve warm.'));
grain('millet','小米饭','Millet',cooked(150),hot);
grain('quinoa','藜麦','Quinoa',cooked(145),hot);
grain('corn','甜玉米粒','Sweetcorn kernels',cooked(150),pair('将刚煮熟的甜玉米粒沥干，趁热盛入碗中。','Drain the freshly cooked sweetcorn kernels and place in a bowl while warm.'));
grain('sweet','红薯','Sweet potato',cooked(180),pair('刚蒸熟的红薯稍放凉，去皮切成约 2 厘米的小块。','Let the freshly steamed sweet potato cool briefly. Peel and cut into 2 cm chunks.'));
grain('potato','土豆','Potato',cooked(190),root);
grain('soba','小麦荞麦面','Wheat and buckwheat noodles',dry(65),boil,'wheat buck');
grain('noodle','无蛋小麦面','Egg-free wheat noodles',dry(65),boil,'wheat');
grain('vermicelli','纯米粉','Rice vermicelli',dry(65),boil);
grain('pasta','无蛋全麦螺旋面','Egg-free wholewheat fusilli',dry(70),boil,'wheat');
grain('penne','无蛋通心粉','Egg-free penne',dry(70),boil,'wheat');
grain('cous','全麦库斯库斯','Wholewheat couscous',cooked(150),hot,'wheat');
grain('pumpkin','南瓜小米饭','Pumpkin millet',cooked(170),pair('将 120 克熟小米饭与 50 克熟南瓜块拌匀，不另加油。','Fold 50 g of cooked pumpkin into 120 g of cooked millet without adding oil.'));
const protein=(key,cn,en,qty,diet,allergy,zhStep,enStep)=>add(key,cn,en,qty,allergy,{diet,prep:pair(zhStep,enStep)});
protein('yog','巴氏奶原味希腊酸奶','Plain Greek yogurt made with pasteurised milk',g(170),'v','milk','酸奶从冰箱取出，搅至顺滑。','Take the yogurt from the fridge and stir until smooth.');
protein('curd','巴氏奶茅屋奶酪（素食凝乳酶）','Pasteurised vegetarian cottage cheese',g(120),'v','milk','取 120 克冷藏茅屋奶酪，用干净的叉子拌匀。','Stir the 120 g portion of chilled cottage cheese with a clean fork.');
protein('soy','无糖熟豆乳','Unsweetened pasteurised soy milk',ml(230),'p','soy','取可直接饮用的熟豆乳，摇匀后倒出。','Shake the ready-to-drink soy milk before pouring.');
protein('syog','无糖纯植物豆乳酸奶','Plain unsweetened soy yogurt',g(190),'p','soy','冷藏豆乳酸奶取出，轻轻拌匀。','Take the soy yogurt from the fridge and stir gently.');
protein('egg','鸡蛋','Eggs',eggs,'v','egg','鸡蛋打散，不粘锅小火翻炒至完全凝固，中心达到 71°C。','Beat the eggs and scramble over low heat in a nonstick pan until fully set and 71°C in the centre.');
protein('boilegg','鸡蛋','Eggs',eggs,'v','egg','鸡蛋冷水下锅，水沸后煮约 10–12 分钟至蛋白蛋黄都凝固。用清洁冷水降温，剥壳切片。','Cover eggs with cold water. Bring to a boil and cook for about 10–12 minutes until yolks and whites are firm. Cool briefly, peel and slice.');
protein('tofu','北豆腐','Firm tofu',drained(150),'p','soy','豆腐切小方块，用不粘锅中火翻煎 5–7 分钟至两面微黄、内外热透。','Cube the tofu and cook in a nonstick pan over medium heat for 5–7 minutes, turning until golden and hot throughout.');
protein('soft','嫩豆腐','Soft tofu',drained(170),'p','soy','嫩豆腐切大块，在微沸的水中轻煮约 4 分钟至热透，用漏勺捞出。','Cut tofu into chunks, simmer in water for about 4 minutes until hot throughout and lift out with a slotted spoon.');
protein('ed','去壳毛豆','Shelled edamame',raw(110),'p','soy','去壳毛豆放入沸水，按包装说明煮至完全熟透，再捞出沥干。','Boil the shelled edamame following the packet directions until fully cooked, then drain.');
for(const [key,cn,en] of [
  ['chick','鹰嘴豆','Chickpeas'],['lentil','小扁豆','Lentils'],['white','白芸豆','Cannellini beans'],
  ['red','红腰豆','Kidney beans'],['bean','黑豆','Black beans']
]){
  protein(key,'即食罐装'+cn,'Ready-to-eat canned '+en.toLowerCase(),drained(130),'p','pulse',
    '选用已熟的罐装'+cn+'，用饮用水冲洗后沥干。','Rinse the fully cooked canned '+en.toLowerCase()+' with drinking water and drain.');
}
const separate='生熟分板，接触生肉或海鲜后洗手，熟食换干净餐具。';
const keepApart='Separate raw and cooked foods. Wash hands after raw meat or seafood and use clean utensils for cooked food. ';
protein('chicken','去皮鸡胸肉','Skinless chicken breast',raw(125),'a','',separate+'鸡胸肉切薄条，不粘锅中火煎 6–9 分钟，中途翻面。用食物温度计确认最厚处达到 74°C。',keepApart+'Slice chicken into thin strips and pan-sear in a nonstick pan over medium heat for 6–9 minutes, turning. Check the thickest piece reaches 74°C with a food thermometer.');
protein('turkey','火鸡肉末','Ground turkey',raw(120),'a','',separate+'火鸡肉末用不粘锅中火炒散约 7–9 分钟，温度计测中心达到 74°C。',keepApart+'Break up turkey in a nonstick pan over medium heat for 7–9 minutes. Verify 74°C in the centre with a food thermometer.');
protein('beef','瘦牛肉末','Lean ground beef',raw(110),'a','',separate+'牛肉末放入热的不粘锅，中火炒散 6–8 分钟，用温度计测中心达到 71°C。',keepApart+'Crumble beef into a hot nonstick pan. Stir over medium heat for 6–8 minutes, checking for 71°C in the centre with a food thermometer.');
protein('pork','瘦猪肉末','Lean ground pork',raw(110),'a','',separate+'猪肉末入不粘锅，中火翻炒约 7–9 分钟，用温度计测中心达到 71°C。',keepApart+'Break up pork in a nonstick pan over medium heat for 7–9 minutes. Verify 71°C in the centre with a food thermometer.');
protein('cod','去刺鳕鱼片','Boneless cod fillet',raw(140),'a','fish',separate+'鳕鱼检查去刺，放耐热盘，水开后蒸约 8–12 分钟。最厚处用温度计测到 63°C，再夹成大块。',keepApart+'Check cod for bones. Steam on a heatproof plate over boiling water for 8–12 minutes. Verify 63°C at the thickest point with a thermometer, then flake.');
protein('salmon','去刺三文鱼柳','Boneless salmon fillet',raw(130),'a','fish',separate+'检查鱼刺，鱼柳用不粘锅中火每面煎约 4–6 分钟。用温度计确认最厚处达到 63°C，再分成小块。',keepApart+'Check for bones, then sear in a nonstick pan over medium heat for 4–6 minutes per side. Check for 63°C in the thickest part with a thermometer, then flake.');
protein('shrimp','去壳去肠线虾仁','Peeled, deveined shrimp',raw(125),'a','shell',separate+'虾仁放入沸水煮约 3–5 分钟，直到中心也呈珠白色、不透明、肉质紧实，捞出。',keepApart+'Boil the shrimp for about 3–5 minutes until firm, pearly and opaque through the centre. Drain.');
protein('tuna','水浸淡色金枪鱼罐头','Canned light tuna in spring water',drained(95),'a','fish','现开即食金枪鱼罐头，沥干后用叉子分成小块。','Open and drain the ready-to-eat tuna, then flake with a fork.');
protein('sardine','水浸沙丁鱼罐头','Canned sardines in spring water',drained(95),'a','fish','即食沙丁鱼沥干，检查并去掉硬刺，用叉子轻轻分开。','Drain the ready-to-eat sardines, check for hard bones and gently separate with a fork.');
// Produce entries include the actual preparation needed for a single serving.
for(const [key,cn,en,n,cut,prep] of [
 ['blue','蓝莓','Blueberries',75,'沥干','drain well'],
 ['banana','香蕉','Banana',100,'剥皮切片','peel and slice'],
 ['orange','橙子','Orange',120,'去皮分瓣，去籽','peel, segment and remove seeds'],
 ['apple','苹果','Apple',100,'去核切丁','core and dice'],
 ['pear','梨','Pear',110,'去核切薄片','core and thinly slice'],
 ['kiwi','奇异果','Kiwi',90,'去皮切片','peel and slice'],
 ['berry','草莓','Strawberries',95,'去蒂切片','hull and slice'],
 ['mango','芒果','Mango',100,'去核去皮切丁','peel, remove the stone and dice'],
 ['peach','桃子','Peach',110,'去核切薄片','remove the stone and thinly slice'],
 ['avocado','牛油果','Avocado',55,'去皮去核后压成泥','peel, pit and mash'],
 ['tom','番茄','Tomato',120,'切小块','cut into small wedges'],
 ['cherry','小番茄','Cherry tomatoes',95,'纵切成四瓣','quarter lengthwise'],
 ['cuke','黄瓜','Cucumber',100,'切薄片','slice thinly'],
 ['lettuce','生菜','Lettuce',60,'沥干撕小片','drain and tear into small pieces'],
 ['radish','樱桃萝卜','Radishes',55,'去蒂切薄片','trim and thinly slice'],
 ['purple','紫甘蓝','Red cabbage',65,'去硬梗后切细丝','remove the tough core and shred finely'],
 ['carrot','胡萝卜','Carrot',75,'去皮切细丝','peel and shred'],
 ['pepper','彩椒','Bell pepper',95,'去籽切细条','seed and slice into thin strips'],
 ['broc','西兰花','Broccoli',110,'切小朵，沸水煮约 3 分钟至嫩，沥干','cut into florets, boil for about 3 minutes until tender and drain'],
 ['bok','小青菜','Bok choy',100,'纵切，沸水煮约 2 分钟至熟，沥干','halve lengthwise, boil for about 2 minutes until tender and drain'],
 ['spin','菠菜','Spinach',90,'去根，沸水煮约 1 分钟至软，沥干','trim roots, boil for about 1 minute until wilted and drain'],
 ['mush','鲜蘑菇','Button mushrooms',90,'切片，用不粘锅翻炒约 6 分钟至全熟','slice and sauté in a nonstick pan for about 6 minutes until fully cooked'],
 ['shi','鲜香菇','Fresh shiitake',70,'去硬梗切片，沸水煮约 8 分钟至全熟','remove woody stems, slice and boil for about 8 minutes until fully cooked'],
 ['napa','大白菜','Napa cabbage',120,'切细条，沸水煮约 3 分钟至软','shred and boil for about 3 minutes until tender'],
 ['zuc','西葫芦','Courgette',115,'切半月片，用不粘锅翻炒约 4 分钟至软','cut into half-moons and sauté in a nonstick pan for about 4 minutes until tender'],
 ['cauli','花椰菜','Cauliflower',120,'切小朵，沸水煮约 5 分钟至嫩，沥干','cut into florets, boil for about 5 minutes until tender and drain'],
 ['aub','茄子','Aubergine',140,'切条，水开后蒸约 9 分钟至软','cut into strips and steam over boiling water for about 9 minutes until tender'],
 ['pea','青豌豆','Green peas',70,'按包装说明用沸水煮熟，沥干','boil as directed on the pack until fully cooked and drain'],
 ['asparagus','芦笋','Asparagus',100,'切掉硬根，切段，沸水煮 3 分钟至熟','trim woody ends, cut into lengths and boil for about 3 minutes until tender'],
 ['squash','南瓜','Squash',105,'去皮切小丁，水开后蒸约 10 分钟至软','peel, dice and steam over boiling water for about 10 minutes until tender']
]) add(key,cn,en,raw(n),key==='pea'?'pulse':['kiwi','avocado'].includes(key)?key:'',{produce:pair(cn+cut,en+' — '+prep)});
const amount=(n,unit)=>unit==='ml'?ml(n):g(n);
for(const [key,cn,en,n,unit,hazard] of [
 ['oil','橄榄油','Olive oil',5,'ml'],['lemon','柠檬汁','Lemon juice',10,'ml'],['lime','青柠汁','Lime juice',8,'ml'],
 ['vinegar','米醋','Rice vinegar',8,'ml'],['tamari','纯大豆酱油（不含小麦）','Wheat-free tamari',5,'ml','soy'],
 ['sesoil','芝麻油','Sesame oil',3,'ml','sesame'],['sesame','熟芝麻','Toasted sesame seeds',5,'g','sesame'],
 ['pb','纯花生酱','Smooth peanut butter',12,'g','peanut'],['tahini','纯芝麻酱','Tahini',12,'g','sesame'],
 ['walnut','烤核桃碎','Chopped roasted walnuts',12,'g','walnut'],['almond','烤杏仁片','Toasted flaked almonds',12,'g','almond'],
 ['seed','熟南瓜籽','Roasted pumpkin seeds',10,'g','seed'],['cinnamon','肉桂粉','Ground cinnamon',0.5,'g'],
 ['pep','黑胡椒粉','Black pepper',0.5,'g'],['paprika','烟熏甜椒粉','Smoked sweet paprika',1,'g'],['cumin','孜然粉','Ground cumin',1,'g'],
 ['ginger','鲜姜末','Finely grated ginger',4,'g'],['onion','葱花','Sliced spring onion',5,'g'],['dill','切碎的莳萝','Chopped dill',3,'g'],
 ['parsley','欧芹碎','Chopped parsley',4,'g'],['mint','鲜薄荷碎','Chopped fresh mint',3,'g'],['basil','罗勒碎','Chopped basil',4,'g'],
 ['oregano','干牛至','Dried oregano',1,'g'],['mustard','芥末籽酱','Wholegrain mustard',5,'g','mustard'],
 ['turmeric','姜黄粉','Ground turmeric',0.5,'g'],['water','饮用水','Drinking water',180,'ml'],['soup','煮汤用水','Drinking water for soup',320,'ml'],['sauce','温饮用水','Warm drinking water',15,'ml']
]) add(key,cn,en,amount(n,unit),hazard);
// Ingredient names are reused in the last step so swaps in the catalogue stay readable.
function englishList(parts) {
  const names=parts.map(x=>x.name[1].toLowerCase());
  return names.length<2?names.join(''):names.slice(0,-1).join(', ')+' and '+names.at(-1);
}
function finishFor(method,base,source,produce,garnish) {
  const sauce=garnish.map(x=>x.name[0]).join('、'), seasoning=englishList(garnish);
  const side=produce.map(x=>x.name[0]).join('、'), vegetables=englishList(produce);
  const proteinName=source.name[0].replace(/^(即食罐装|去壳去肠线|去刺|去皮|去壳|巴氏奶|水浸淡色|水浸)/,'').replace('罐头','').split('（')[0];
  const main=source.name[1].replace(/^(Ready-to-eat canned |Skinless |Boneless |Pasteurised vegetarian |Canned light |Canned )/,'').replace(' in spring water','').toLowerCase();
  const grainName=base.name[0], staple=base.name[1].toLowerCase();
  switch(method) {
    case 'oats':return pair('燕麦稍晾后拌入酸奶，放上'+side+'，撒上'+sauce+'。','Cool the oats slightly. Stir in the yogurt and top with '+vegetables+' and '+seasoning+'.');
    case 'bowl':return pair(grainName+'铺底，放上'+proteinName+'和'+side+'，用'+sauce+'调味，拌匀趁热吃。','Spoon the warm '+staple+' into a bowl. Layer on the '+main+' and '+vegetables+'. Season with '+seasoning+' and toss while warm.');
    case 'plate':return pair('将'+sauce+'拌入'+proteinName+'，搭配'+grainName+'和'+side+'装盘。','Toss the '+main+' with '+seasoning+'. Serve with the '+staple+' and '+vegetables+'.');
    case 'toast':return pair('把'+proteinName+'分到两片吐司上，加'+side+'，用'+sauce+'调味，多余配菜另放盘边。','Divide the '+main+' between the slices of toast. Add '+vegetables+' and finish with '+seasoning+'. Serve any extra filling alongside.');
    case 'pocket':return pair('将'+proteinName+'、'+side+'与'+sauce+'拌匀，分别填入两半口袋饼，余下馅料配在旁边。','Mix the '+main+' with '+vegetables+'. Season with '+seasoning+'. Fill both pita halves and serve any extra filling alongside.');
    case 'wrap':return pair(proteinName+'、'+side+'与'+sauce+'拌匀，沿饼中央铺一条，两侧折入，卷紧后切半，多余的馅料配在旁边。','Combine the '+main+' with '+vegetables+'. Season with '+seasoning+'. Spoon a strip down the middle of the wrap, tuck in the sides, roll tightly and halve. Serve extra filling alongside.');
    case 'salad':return pair('将'+sauce+'放在大碗底搅匀。放入其余食材，用两把勺子轻轻翻拌，趁新鲜吃。','Stir together '+seasoning+' in a large bowl. Add the remaining ingredients and toss gently with two spoons. Serve immediately.');
    case 'pan':return pair('用不粘锅中火翻炒'+side+'约 1 分钟。加入'+grainName+'和'+proteinName+'，用'+sauce+'调味，翻炒约 2 分钟至热透。','Stir-fry '+vegetables+' in a nonstick pan over medium heat for 1 minute. Fold in the '+staple+' and '+main+'. Season with '+seasoning+' and toss for 2 minutes until hot throughout.');
    case 'soup':return pair('将量好的水和'+sauce+'煮沸，放入'+side+'和'+proteinName+'煮约 3 分钟。再加'+grainName+'煮 1 分钟至全锅热透。','Bring the measured water to a boil with '+seasoning+'. Add '+vegetables+' and the cooked '+main+'. Simmer for 3 minutes, then add the cooked '+staple+' for 1 minute until piping hot.');
    case 'stew':return pair('将番茄和'+sauce+'入小锅，中火压炒出汁。加入其余食材和标注的饮用水，盖上小火炖约 8 分钟至汤汁略稠。','Cook tomato and '+seasoning+' in a small pot over medium heat, crushing to release the juices. Add the remaining ingredients and the measured water, cover and simmer for about 8 minutes until slightly thickened.');
    case 'sauce':return pair('把'+sauce+'与温水调成顺滑酱汁。面条铺底，放上'+proteinName+'和'+side+'，淋酱拌开。','Whisk '+seasoning+' with warm water until smooth. Top the noodles with '+main+' and '+vegetables+', then toss with the sauce.');
    default:throw new Error('Missing recipe instructions: '+method);
  }
}
export const recipes=[];
function meal(slot,name,en,minutes,method,keys,zhFinish,enFinish) {
  const ids=keys.split(' ');
  if(method==='oats'||method==='stew')ids.push('water');
  if(method==='soup')ids.push('soup');
  if(method==='sauce')ids.push('sauce');
  const parts=ids.map(key=>items[key]);
  const nutrition=ids.map((key,i)=>nutritionFor(key,parts[i].measure));
  const kcal=nutrition.reduce((sum,item)=>sum+item.kcal,0);
  const [base,source]=parts;
  const garnish=parts.slice(2).filter(x=>!x.produce&&!x.diet&&x!==items.water&&x!==items.soup&&x!==items.sauce);
  const produce=parts.filter(x=>x.produce);
  const hazards=[...new Set(parts.flatMap(x=>x.hazards))].map(k=>labels[k]);
  const prep=pair('用流动清水洗净蔬果和鲜香料，按可食部称量。'+produce.map(x=>x.produce[0]).join('。')+'。','Rinse produce and fresh herbs under running water. Weigh edible portions. '+produce.map(x=>x.produce[1]).join('. ')+'.');
  const allergens=hazards.length?pair(hazards.map(x=>x[0]).join('、')+'。另核对包装及交叉接触。',hazards.map(x=>x[1]).join(', ')+'. Check labels and cross-contact.'):pair('仍需核对个人过敏原、包装及交叉接触。','Check your own allergens, product labels and cross-contact risks.');
  const finish=zhFinish?pair(zhFinish,enFinish):finishFor(method,base,source,produce,garnish);
  recipes.push({slot,nutrition,kcal,diet:source.diet,name:pair(name,en),ingredients:parts.map(x=>[...x.name,...x.qty]),steps:[prep,[...base.prep],[...source.prep],finish],minutes,protein:[...source.name],allergens});
}
const b=(...x)=>meal(0,...x), l=(...x)=>meal(1,...x), d=(...x)=>meal(2,...x);
// IDs 0–11 are retained from the first version of the planner.
b('酸奶燕麦蓝莓杯','Blueberry yogurt oats',12,'oats','oats yog blue','把煮好的燕麦铺在浅盘上晾至温热。用杯子交替装入燕麦和酸奶，最后铺蓝莓，现做现吃。','Spread the cooked oats on a plate to cool slightly. Layer oats and yogurt in a glass, top with blueberries and serve immediately.');
b('全麦鸡蛋三明治','Egg toast with tomato',12,'toast','bread egg tom pep','番茄沥去多余汁水。把炒蛋、番茄和黑胡椒夹入面包，轻压后对角切开。','Drain excess tomato juice. Sandwich the scrambled eggs, tomato and pepper between the bread slices. Press lightly and cut diagonally.');
b('香蕉燕麦豆乳碗','Banana oat bowl',12,'oats','oats soy banana','把一半香蕉压成泥拌入热燕麦，分次倒入豆乳至喜欢的稠度。放上其余香蕉，剩余豆乳配餐喝。','Mash half the banana into the warm oats. Stir in enough soy milk for your preferred texture. Top with the other slices and drink any remaining milk alongside.');
b('红薯毛豆早餐盘','Sweet potato & edamame',15,'plate','sweet ed orange lime');
l('香煎鸡肉糙米碗','Chicken rice bowl',20,'bowl','brown chicken broc oil lemon');
l('番茄鸡蛋荞麦面','Tomato & egg noodles',22,'soup','soba egg tom bok onion');
l('彩椒豆腐盖饭','Pepper & tofu rice',22,'pan','rice tofu pepper mush tamari','彩椒和蘑菇入不粘锅炒 2 分钟，加入豆腐，淋酱油炒匀，盖在热饭上。','Stir-fry peppers and mushrooms for 2 minutes in a nonstick pan. Toss with tofu and tamari, then spoon over hot rice.');
l('鹰嘴豆藜麦沙拉','Chickpea quinoa salad',10,'salad','quinoa chick cuke oil lemon parsley');
d('清蒸鱼配时蔬','Steamed fish & greens',22,'plate','rice cod bok carrot ginger sesoil','胡萝卜丝用沸水焯 1 分钟，与青菜摆在米饭旁。把姜末和芝麻油放在熟鱼上，再蒸 1 分钟。','Blanch the shredded carrot for 1 minute and plate with the greens and rice. Top the cooked fish with ginger and sesame oil and steam for 1 more minute.');
d('菌菇鸡蛋烩饭','Mushroom & egg rice',20,'pan','rice egg mush spin water pep','蘑菇和水煮沸，加热饭小火煮约 4 分钟至略稠，拌入菠菜与熟鸡蛋，热透后撒黑胡椒。','Bring the mushrooms and water to a boil. Simmer with rice for 4 minutes until thickened. Fold in spinach and cooked eggs, heat through and season with pepper.');
d('番茄扁豆炖菜','Tomato lentil stew',18,'stew','potato lentil tom bok cumin');
d('豆腐蔬菜汤面','Tofu noodle soup',28,'soup','noodle soft napa shi ginger');
// 12–37 · breakfast. Additional time is needed if cooked grains or tubers are not ready.
b('苹果肉桂豆乳燕麦','Apple cinnamon soy oats',12,'oats','oats syog apple cinnamon walnut','将一半苹果丁和肉桂拌入温燕麦，勺背轻压出香气。铺上豆乳酸奶、剩余苹果和核桃碎。','Press half the apple and the cinnamon into the warm oats with the back of a spoon. Top with soy yogurt, the remaining apple and walnuts.');
b('青柠黑豆牛油果卷','Lime, black bean & avocado wrap',10,'wrap','wrap bean avocado tom lime cumin','用青柠汁、孜然和牛油果拌黑豆，略压碎。薄饼铺馅，放番茄，左右折入后卷起。剩下的馅可作配菜。','Mash the beans loosely with lime, cumin and avocado. Spread some over the wrap and add tomato. Tuck in the sides, roll and serve extra filling alongside.');
b('白芸豆番茄罗勒吐司','White bean bruschetta',10,'toast','bread white cherry basil oil','白芸豆加橄榄油压成粗泥，抹在烤面包上。小番茄和罗勒拌匀，堆在豆泥上。','Mash the beans roughly with olive oil and spread on the toast. Toss the tomatoes with basil and spoon them on top.');
b('姜黄豆腐菠菜小米饭','Turmeric tofu & spinach millet',17,'pan','millet tofu spin cherry turmeric oil','用锅铲把热豆腐压碎。橄榄油和姜黄入锅，拌炒豆腐、菠菜和小番茄约 2 分钟，配热小米饭。','Break the hot tofu into crumbs with a spatula. Add olive oil and turmeric, cook with the spinach and tomatoes for 2 minutes and serve over millet.');
b('芒果豆乳藜麦碗','Mango soy yogurt quinoa',8,'plate','quinoa syog mango seed','把热藜麦铺在浅碗里稍晾。压碎一半芒果拌进豆乳酸奶，浇在藜麦上，撒芒果丁和熟南瓜籽。','Spread quinoa in a shallow bowl to cool slightly. Mash half the mango into the soy yogurt, spoon over quinoa and finish with mango cubes and pumpkin seeds.');
b('烤红薯配烟香鹰嘴豆','Smoky chickpea sweet potato',12,'plate','sweet chick pepper paprika oil','红薯块用不粘锅干烘至边缘上色。加橄榄油、鹰嘴豆、彩椒、烟熏甜椒粉，中火翻炒 3–4 分钟至热透。','Dry-toast the sweet potato pieces in a nonstick pan until browned at the edges. Add olive oil, chickpeas, pepper strips and paprika. Toss over medium heat for 3–4 minutes until hot.');
b('芝麻毛豆黑米饭团','Sesame edamame rice bites',18,'plate','black ed cuke carrot sesame vinegar','毛豆用叉子粗压，和米醋、芝麻一起拌入热黑米饭。稍凉后用干净饭勺压成小团，配黄瓜和胡萝卜丝立即吃。','Crush the edamame lightly. Stir into the hot rice with vinegar and sesame seeds. Once comfortable to handle, use clean spoons to shape small mounds. Serve immediately with cucumber and carrot.');
b('梨香花生酱燕麦粥','Pear & peanut butter porridge',12,'oats','oats soy pear pb','把花生酱用少量豆乳调开，拌入刚煮好的燕麦。铺上梨片，剩余豆乳配餐喝。','Loosen the peanut butter with a splash of soy milk and stir it through the cooked oats. Top with sliced pear and serve the rest of the milk alongside.');
b('薄荷小扁豆口袋饼','Minted lentil pita',12,'pocket','pita lentil cuke radish mint lemon oil');
b('草莓杏仁酸奶燕麦','Strawberry almond yogurt oats',12,'oats','oats yog berry almond');
b('桃子奶酪黑麦脆吐司','Peach cottage cheese rye toast',8,'toast','rye curd peach cinnamon','在吐司上厚抹茅屋奶酪。桃片在干锅里每面烘约 30 秒，码在奶酪上，撒肉桂粉。','Spread cottage cheese thickly on the toast. Warm the peach slices in a dry pan for about 30 seconds per side, arrange over the cheese and dust with cinnamon.');
b('鸡蛋牛油果口袋饼','Egg & avocado pita',20,'pocket','pita boilegg avocado lettuce lemon pep','鸡蛋切小块，用牛油果、柠檬汁和黑胡椒拌成馅。口袋饼先铺生菜再填馅，余下馅料另盛。','Chop the eggs and fold them into avocado, lemon juice and pepper. Line the pita halves with lettuce, fill them and serve any extra salad alongside.');
b('南瓜小米菌菇炒蛋','Mushroom eggs with pumpkin millet',18,'pan','pumpkin egg mush spin onion oil');
b('奇异果酸奶黑米杯','Kiwi & yogurt black rice cup',9,'plate','black yog kiwi walnut','把新鲜黑米饭摊薄晾至温热，盛入杯中。铺上酸奶、奇异果和核桃，拌匀即食。','Spread the fresh rice thinly until just warm, then spoon into a cup. Layer with yogurt, kiwi and walnuts. Stir and eat immediately.');
b('番茄莳萝奶酪玉米盘','Tomato dill corn with cottage cheese',10,'salad','corn curd cherry cuke dill pep','玉米与番茄、黄瓜拌匀，放上茅屋奶酪，用莳萝和黑胡椒调味。','Combine the corn, tomatoes and cucumber. Top with cottage cheese, dill and black pepper.');
b('青菜葱香鸡蛋米粉','Scallion egg rice noodle soup',20,'soup','vermicelli egg bok carrot onion sesoil');
b('金枪鱼黄瓜全麦卷','Tuna cucumber breakfast wrap',10,'wrap','wrap tuna cuke lettuce mustard lemon');
b('火鸡肉末彩椒土豆锅','Turkey & pepper potato hash',20,'pan','potato turkey pepper onion paprika oil','土豆加橄榄油在不粘锅里煎 3 分钟，放彩椒和熟火鸡肉末翻炒 2 分钟。撒烟熏甜椒粉和葱花。','Brown the potato in olive oil in a nonstick pan for 3 minutes. Stir in peppers and cooked turkey for another 2 minutes. Add paprika and spring onion.');
b('沙丁鱼柠檬番茄吐司','Lemony sardine toast',10,'toast','bread sardine tom lemon parsley');
b('鸡肉南瓜小米粥','Chicken & pumpkin millet soup',20,'soup','pumpkin chicken spin ginger','鸡肉用两把干净叉子拆丝。南瓜小米饭加所列水和姜末煮沸，转小火煮 5 分钟。加鸡丝和菠菜，煮至热透。','Shred the cooked chicken with two clean forks. Bring the millet, measured water and ginger to a boil, then simmer for 5 minutes. Add chicken and spinach, heating through.');
b('三文鱼牛油果黑麦吐司','Salmon avocado rye toast',21,'toast','rye salmon avocado lemon dill','牛油果加柠檬汁拌匀，抹在面包上。把熟三文鱼块放在上面，最后撒莳萝。','Mix the avocado with lemon and spread over toast. Top with cooked salmon flakes and scatter over the dill.');
b('鲜虾青菜玉米碗','Shrimp, bok choy & sweetcorn bowl',15,'bowl','corn shrimp bok carrot ginger sesoil');
b('孜然牛肉早餐口袋饼','Cumin beef breakfast pita',18,'pocket','pita beef lettuce tom cumin lime');
b('猪肉香菇热汤面','Pork & shiitake breakfast noodles',30,'soup','noodle pork shi bok ginger tamari');
b('鸡肉苹果芥末全麦卷','Apple mustard chicken wrap',20,'wrap','wrap chicken apple purple mustard lemon');
b('鳕鱼白菜糙米汤饭','Cod & cabbage brown rice soup',22,'soup','brown cod napa onion ginger');
// 38–63 · lunch
l('花生豆腐黄瓜米粉','Peanut tofu rice noodles',20,'sauce','vermicelli tofu cuke carrot pb lime');
l('柠檬白豆通心粉','Lemon white bean penne',20,'salad','penne white cherry spin lemon oil basil','白豆和菠菜趁热拌进刚沥干的通心粉。小番茄稍压出汁，加入柠檬汁、油和罗勒，连汁拌入。','Fold the beans and spinach into the freshly drained penne. Crush the tomatoes lightly, mix with lemon juice, oil and basil, then toss everything together with the juices.');
l('黑豆南瓜孜然饭','Cumin black bean & squash rice',20,'pan','brown bean squash pepper cumin oil');
l('番茄鹰嘴豆炖小米','Chickpea tomato millet stew',19,'stew','millet chick tom carrot paprika');
l('姜香毛豆炒荞麦面','Ginger edamame soba',23,'pan','soba ed napa ginger tamari sesoil');
l('红腰豆玉米青柠沙拉','Kidney bean & lime corn salad',10,'salad','corn red cherry purple lime oil parsley');
l('蒸茄子芝麻豆腐拌面','Sesame aubergine tofu noodles',28,'sauce','noodle soft aub cuke tahini vinegar');
l('彩椒小扁豆全麦卷','Lentil pepper wrap',12,'wrap','wrap lentil pepper lettuce lemon cumin oil','把一半小扁豆与柠檬汁、油、孜然压成泥，抹在薄饼上。生菜和彩椒铺底，放剩余扁豆，折边卷紧。','Mash half the lentils with lemon, oil and cumin and spread on the wrap. Layer with lettuce, peppers and remaining lentils. Fold in the edges and roll snugly.');
l('芦笋姜黄豆腐库斯库斯','Turmeric tofu & asparagus couscous',18,'pan','cous tofu asparagus cherry turmeric oil');
l('番茄罗勒奶酪螺旋面','Tomato basil cottage cheese fusilli',16,'salad','pasta curd cherry basil pep oil','小番茄与油和罗勒轻拌。螺旋面沥干后稍晾，拌入一半奶酪。铺番茄和剩余奶酪，撒黑胡椒。','Toss the tomatoes with oil and basil. Let the drained fusilli cool slightly, fold in half the cheese, then add tomatoes, remaining cheese and pepper.');
l('莳萝鸡蛋土豆沙拉','Dill egg potato salad',21,'salad','potato boilegg cuke radish dill mustard oil');
l('菠菜炒蛋糙米碗','Spinach egg & brown rice bowl',16,'bowl','brown egg spin carrot tamari sesame','把鸡蛋炒成大块，菠菜挤去多余水分。糙米饭上码入菠菜、胡萝卜丝和炒蛋，淋酱油，撒芝麻。','Keep the scrambled eggs in large curds. Squeeze excess water from the spinach. Layer it over brown rice with the carrot and eggs, drizzle with tamari and sprinkle with sesame.');
l('香菇青菜鸡蛋汤粉','Mushroom egg noodle soup',25,'soup','vermicelli egg shi bok onion ginger');
l('甜椒蛋香藜麦炒饭','Pepper & egg quinoa skillet',16,'pan','quinoa egg pepper pea oil pep');
l('芥末苹果奶酪口袋饼','Apple mustard cottage cheese pita',12,'pocket','pita curd apple purple mustard walnut');
l('薄荷酸奶配南瓜鹰嘴豆','Mint yogurt with squash & chickpeas',18,'plate','cous yog squash cuke chick mint lemon','使用已熟的罐装鹰嘴豆，冲洗沥干。酸奶加薄荷、柠檬汁拌成酱。库斯库斯、南瓜、黄瓜和鹰嘴豆装盘，蘸酱吃。','Rinse and drain the fully cooked canned chickpeas. Mix yogurt with mint and lemon. Plate the couscous, squash, cucumber and chickpeas with the dip.');
l('柠檬三文鱼芦笋藜麦','Lemon salmon & asparagus quinoa',22,'bowl','quinoa salmon asparagus cherry lemon dill');
l('青柠虾仁彩椒卷','Lime shrimp & pepper wrap',17,'wrap','wrap shrimp pepper lettuce avocado lime');
l('牛肉茄子酱香盖饭','Aubergine & beef rice bowl',24,'pan','rice beef aub ginger tamari onion','将熟茄子与牛肉末放回锅中，加入姜末和酱油。翻炒约 2 分钟，让茄子吸入酱汁，浇在热饭上撒葱花。','Return the cooked aubergine and beef to the pan with ginger and tamari. Toss for 2 minutes so the aubergine absorbs the juices. Spoon over rice and finish with spring onion.');
l('番茄火鸡肉酱通心粉','Turkey tomato penne',26,'pan','penne turkey tom zuc oregano oil','用橄榄油炒番茄和牛至，压出汁小火煮约 4 分钟。加西葫芦、熟火鸡肉末与通心粉，翻匀热透。','Cook tomatoes and oregano in olive oil, crushing to release the juices. Simmer for 4 minutes. Fold in courgette, cooked turkey and penne, then heat through.');
l('花生鸡肉拌荞麦面','Peanut chicken soba',25,'sauce','soba chicken cuke purple pb vinegar');
l('沙丁鱼番茄土豆煨锅','Sardine potato tomato stew',20,'stew','potato sardine tom spin paprika');
l('青菜猪肉末米粉','Pork & greens rice noodles',20,'pan','vermicelli pork bok carrot ginger sesoil');
l('黄瓜金枪鱼黑米饭','Cucumber tuna black rice bowl',10,'bowl','black tuna cuke avocado sesame vinegar');
l('鳕鱼南瓜小米暖沙拉','Warm cod & pumpkin millet salad',21,'salad','pumpkin cod cherry lettuce parsley lemon oil');
l('孜然鸡肉花椰菜口袋饼','Cumin chicken cauliflower pita',23,'pocket','pita chicken cauli tom cumin lemon');
// 64–89 · dinner
d('白豆南瓜烩糙米','Squash & white bean brown rice',23,'pan','brown white squash spin water pep','将一半南瓜压泥，与水和白豆一起煮开。加入糙米饭和剩余南瓜，小火搅煮 4 分钟，拌入菠菜和黑胡椒。','Mash half the squash and bring to a boil with the water and white beans. Stir in brown rice and the rest of the squash. Simmer for 4 minutes, then fold in spinach and pepper.');
d('暖香红腰豆番茄锅','Spiced kidney bean tomato pot',20,'stew','sweet red tom pepper cumin paprika');
d('罗勒鹰嘴豆全麦螺旋面','Basil chickpea fusilli',22,'pan','pasta chick zuc cherry oil basil','小番茄加橄榄油用中火煮 3 分钟，以勺背压出汁。倒入鹰嘴豆、西葫芦和螺旋面，拌至热透，离火撒罗勒。','Soften tomatoes in olive oil over medium heat for 3 minutes and crush with a spoon. Add chickpeas, courgette and fusilli. Toss until hot, then finish with basil off the heat.');
d('香菇毛豆小米汤饭','Shiitake edamame millet soup',25,'soup','millet ed shi napa onion ginger');
d('姜香豆腐西兰花饭','Ginger tofu broccoli rice',18,'pan','rice tofu broc carrot ginger tamari','用姜末和酱油给热豆腐调味，加入胡萝卜丝、西兰花翻炒 2 分钟。搭配热米饭。','Season the warm tofu with grated ginger and tamari. Stir-fry with carrots and broccoli for 2 minutes, then serve over rice.');
d('青柠黑豆藜麦彩椒碗','Black bean & lime quinoa bowl',12,'bowl','quinoa bean pepper avocado lime cumin');
d('芝麻酱拌豆腐荞麦面','Tahini tofu soba',23,'sauce','soba tofu spin radish tahini lemon');
d('烟香花椰菜小扁豆沙拉','Smoky cauliflower & lentil salad',17,'salad','cous lentil cauli cherry paprika lemon oil');
d('番茄鸡蛋小米煲','Tomato egg millet pot',18,'stew','millet egg tom pea onion');
d('藜麦芦笋鸡蛋沙拉','Asparagus egg quinoa salad',22,'salad','quinoa boilegg asparagus radish mustard oil lemon');
d('青菜炒蛋芝麻面','Sesame egg noodles with greens',19,'pan','noodle egg bok pepper sesoil sesame');
d('茅屋奶酪土豆碗','Cottage cheese potato bowl',18,'plate','potato curd broc cherry dill pep','用叉子将热土豆略压碎，先放西兰花和小番茄，再铺奶酪。撒莳萝和黑胡椒，趁热拌匀。','Lightly crush the hot potatoes with a fork. Layer with broccoli, tomatoes and cottage cheese, then add dill and pepper. Toss while warm.');
d('南瓜菠菜鸡蛋米粉汤','Squash spinach egg noodle soup',28,'soup','vermicelli egg squash spin ginger');
d('鹰嘴豆酸奶红薯盘','Chickpea yogurt sweet potato plate',12,'plate','sweet yog cuke chick paprika lemon','把即食罐装鹰嘴豆冲洗沥干，拌入烟熏甜椒粉。黄瓜与酸奶、柠檬汁做成蘸酱。红薯和鹰嘴豆装盘配酱。','Rinse and drain the ready-to-eat chickpeas. Toss them with paprika. Stir the cucumber and lemon into the yogurt to make a dip. Serve with sweet potato and chickpeas.');
d('鸡蛋番茄菠菜通心粉','Egg & tomato spinach penne',22,'pan','penne egg tom spin oregano oil','番茄和橄榄油同锅中火煮 3 分钟至出汁。依次拌入通心粉、菠菜和熟鸡蛋，撒入牛至加热 1 分钟。','Cook tomatoes in olive oil for 3 minutes over medium heat to release their juices. Stir in the penne, spinach and cooked eggs. Add oregano and heat through for 1 minute.');
d('姜葱三文鱼黑米碗','Ginger scallion salmon rice',21,'bowl','black salmon bok ginger onion tamari');
d('南瓜虾仁螺旋面','Shrimp & squash fusilli',28,'pan','pasta shrimp squash spin oil pep','将一半熟南瓜和橄榄油压成泥，拌入刚沥干的热面。加入虾仁、菠菜和其余南瓜，小火翻热，撒黑胡椒。','Mash half the squash with the olive oil and coat the freshly drained pasta. Add shrimp, spinach and the remaining squash, warm over low heat and add pepper.');
d('牛肉番茄土豆汤','Beef tomato potato soup',23,'soup','potato beef tom carrot onion pep');
d('鸡肉芝麻酱拌米粉','Tahini chicken rice noodles',23,'sauce','vermicelli chicken carrot cuke tahini lime');
d('姜香猪肉白菜烩饭','Ginger pork & cabbage rice',29,'pan','rice pork napa shi tamari ginger water','用水、姜末和酱油煮开汤底。放熟肉末、白菜和香菇，拌入米饭再煮 3 分钟至浓稠。','Bring the water, ginger and tamari to a boil. Add the cooked pork, cabbage and shiitake. Stir in the rice and simmer for 3 minutes until thickened.');
d('莳萝鳕鱼配红薯芦笋','Dill cod with sweet potato & asparagus',23,'plate','sweet cod asparagus dill lemon oil');
d('香料火鸡藜麦锅','Spiced turkey quinoa skillet',21,'pan','quinoa turkey pepper pea cumin paprika oil');
d('柠檬金枪鱼白豆通心粉','Lemon tuna & white bean penne',20,'salad','penne tuna cherry white lemon parsley oil','即食白豆冲洗沥干，用柠檬汁和橄榄油拌匀。加温热的通心粉、番茄和金枪鱼轻轻翻拌，撒欧芹。','Rinse and drain the ready-to-eat white beans and dress with lemon and olive oil. Gently toss with warm penne, tomatoes and tuna, then scatter with parsley.');
d('沙丁鱼番茄小米饭','Sardine tomato millet bowl',14,'bowl','millet sardine tom cuke basil pep','在不粘锅里将番茄翻炒约 3 分钟至出汁。加入沙丁鱼，轻轻翻热，撒罗勒和胡椒。盛在小米饭上，配黄瓜片。','Cook the tomato in a nonstick pan for 3 minutes until juicy. Fold in the sardines and warm through with basil and pepper. Spoon over millet and serve with cucumber.');
d('鲜虾白菜荞麦汤面','Shrimp & napa soba soup',23,'soup','soba shrimp napa carrot ginger sesoil');
d('香草鸡肉西葫芦库斯库斯','Herbed chicken & courgette couscous',23,'bowl','cous chicken zuc cherry parsley lemon oil','用柠檬汁、欧芹和橄榄油调成汁。热库斯库斯与西葫芦、小番茄拌匀，铺上鸡肉条，均匀淋汁。','Whisk the lemon juice with parsley and olive oil. Toss warm couscous with courgette and tomatoes. Top with chicken strips and spoon over the dressing.');

// IDs 90–95 balance the cycles for all three preferences, including plant-based.
b('香菇鸡丝汤粉','Shiitake chicken rice noodle soup',28,'soup','vermicelli chicken shi bok ginger onion',
 '熟鸡肉撕成细丝。把姜末、香菇与汤用水煮开，放入鸡丝和青菜煮 2 分钟。加入煮好的米粉，煮至热透，撒葱花。',
 'Shred the cooked chicken. Bring the ginger, mushrooms and measured water to a boil. Add chicken and greens for 2 minutes. Stir in cooked noodles, heat through and top with spring onion.');
b('黑椒牛肉红薯盘','Black pepper beef with sweet potato',18,'plate','sweet beef cherry lettuce pep oil',
 '热红薯块用叉子略压扁，淋橄榄油，撒黑胡椒。铺上热牛肉末，搭配生菜和切好的小番茄。',
 'Flatten the warm sweet potato pieces lightly with a fork, drizzle with olive oil and season with black pepper. Top with the cooked beef and serve with lettuce and quartered tomatoes.');
l('芥末鸡蛋花椰菜暖沙拉','Cauliflower, egg & mustard salad',24,'salad','potato boilegg cauli cuke mustard dill oil',
 '大碗里调匀芥末籽酱、莳萝和橄榄油。先拌入温热的土豆和花椰菜，再加入黄瓜，最后铺上鸡蛋片。',
 'Mix mustard, dill and olive oil in a bowl. Toss in the warm potatoes and cauliflower, fold in cucumber and layer the sliced eggs on top.');
l('南瓜牛肉黑米拌饭','Squash and beef black rice bowl',25,'bowl','black beef squash spin sesame tamari',
 '把一半蒸软的南瓜压成泥，与酱油拌入熟牛肉末，翻炒 1 分钟至热透。铺在黑米饭上，配菠菜和其余南瓜，撒芝麻。',
 'Mash half the squash, stir into the cooked beef with tamari and heat through for 1 minute. Spoon over the rice, arrange the spinach and remaining squash alongside and sprinkle with sesame.');
d('番茄毛豆焖荞麦面','Tomato and edamame soba',22,'pan','soba ed tom zuc oil basil',
 '用橄榄油中火炒番茄 3 分钟，压出汁。拌入熟毛豆、西葫芦和荞麦面，盖上锅盖小火焖 2 分钟至热透，拌入罗勒。',
 'Cook the tomatoes in olive oil over medium heat for 3 minutes, crushing to release the juice. Fold in the cooked edamame, courgette and noodles. Cover and cook on low for 2 minutes until hot throughout. Stir in basil.');
d('柠檬莳萝奶酪藜麦碗','Lemon dill cottage cheese quinoa',16,'bowl','quinoa curd asparagus cuke lemon dill',
 '将莳萝和柠檬汁拌入茅屋奶酪。把芦笋和黄瓜拌入温藜麦，最后放上调味奶酪，现做现吃。',
 'Mix the dill and lemon juice into the cottage cheese. Toss the asparagus and cucumber with warm quinoa. Spoon the cheese on top and serve immediately.');
extendKitchen({recipes,items,labels,add,raw,dry,cooked,g,ml,drained,pair,hot,boil});
for(const r of recipes)if(r.cuisine==='fusion')r.pairing=pairings[r.name[0]];
