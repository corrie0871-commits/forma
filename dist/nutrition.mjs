// © Food Standards Australia New Zealand. Adapted energy values from AFCD Release 3
// and AUSNUT 2023, CC BY 4.0. USDA FoodData Central SR Legacy, public domain.
// Sources, file hashes, mapping assumptions and conversion rules: docs/NUTRITION.md.
// Values below are kJ per 100 g for FSANZ and kcal per 100 g for USDA.
export const energySources = {
  oats: ["AFCD","F006143","Oats, rolled, uncooked",1564],
  bread: ["AFCD","F001553","Bread, from wholemeal flour",993],
  rye: ["AUSNUT","F001431","Bread, rye, dark, commercial",967],
  wrap: ["AUSNUT","F001411","Bread, flat wrap or tortilla, wholemeal, commercial",1122],
  pita: ["AFCD","F001404","Bread, flat (pita or Lebanese), wholemeal, commercial",1074],
  rice: ["AFCD","F007661","Rice, white, boiled or rice cooker, no added salt",659],
  brown: ["AFCD","F007641","Rice, brown, boiled, no added salt",693],
  black: ["AFCD","F007641","Rice, brown, boiled, no added salt",693],
  millet: ["AFCD","F005690","Millet, boiled, no added fat or salt",487],
  quinoa: ["AFCD","F007596","Quinoa, cooked in water, no added salt",432],
  corn: ["AFCD","F003201","Corn, kernels, purchased frozen, boiled, drained",452],
  sweet: ["AFCD","F009034","Sweet potato, orange flesh, peeled, fresh, boiled, drained",294],
  potato: ["AFCD","F007320","Potato, pale skin, peeled, boiled, drained",258],
  soba: ["AFCD","F006043","Noodle, soba, dry",1503],
  noodle: ["USDA","168908","Noodles, japanese, somen, dry",356],
  vermicelli: ["USDA","169742","Rice noodles, dry",364],
  pasta: ["AFCD","F006465","Pasta, wholemeal wheat flour, dry",1404],
  penne: ["AFCD","F006458","Pasta, white wheat flour, dry",1458],
  cous: ["AFCD","F003235","Couscous, boiled, no added fat or salt",677],
  pumpkin: ["AFCD","F005690","Millet, boiled, no added fat or salt",487],
  yog: ["USDA","171304","Yogurt, Greek, plain, whole milk",97],
  curd: ["AFCD","F002435","Cheese, cottage",556],
  soy: ["USDA","175215","Soymilk (all flavors), unsweetened, with added calcium, vitamins A and D",33],
  syog: ["AUSNUT","F009879","Yoghurt, soy based, natural",301],
  egg: ["AFCD","F003729","Egg, chicken, whole, raw",533],
  boilegg: ["AFCD","F003729","Egg, chicken, whole, raw",533],
  tofu: ["AFCD","F009176","Tofu (soy bean curd), firm, as purchased",543],
  soft: ["AUSNUT","F009183","Tofu (soy bean curd), silken or soft, as purchased",225],
  ed: ["USDA","169282","Soybeans, green, raw",147],
  chick: ["AFCD","F002880","Chickpea, canned, drained",474],
  lentil: ["AUSNUT","F010192","Lentil, canned",385],
  white: ["AUSNUT","F000423","Bean, haricot or cannellini, canned, drained",404],
  red: ["AFCD","F000448","Bean, red kidney, canned, drained",441],
  bean: ["AUSNUT","F010188","Bean, black, canned, drained",585],
  chicken: ["AFCD","F002594","Chicken, breast, lean flesh, raw",412],
  turkey: ["AUSNUT","F010386","Turkey, mince, raw",618],
  beef: ["AFCD","F000666","Beef, mince, lower fat, raw ",541],
  pork: ["USDA","169190","Pork, ground, 96% lean / 4% fat, raw",121],
  cod: ["USDA","171955","Fish, cod, Atlantic, raw",82],
  salmon: ["AFCD","F007827","Salmon, Atlantic, fillet, raw",965],
  shrimp: ["AFCD","F007433","Prawn, flesh, raw (green)",381],
  tuna: ["USDA","173709","Fish, tuna, light, canned in water, drained solids (Includes foods for USDA's Food Distribution Program)",86],
  sardine: ["AUSNUT","F007979","Sardine, canned in water, drained",712],
  blue: ["AFCD","F001290","Blueberry, raw",203],
  banana: ["AFCD","F000262","Banana, cavendish, peeled, raw",399],
  orange: ["AFCD","F006277","Orange, peeled, raw",174],
  apple: ["AFCD","F000110","Apple, red skin, unpeeled, raw",242],
  pear: ["AFCD","F006601","Pear, green skin, unpeeled, raw",248],
  kiwi: ["AFCD","F004816","Kiwifruit, green (hayward), peeled, raw",230],
  berry: ["AFCD","F008952","Strawberry, raw",132],
  mango: ["AFCD","F005299","Mango, peeled, raw",224],
  peach: ["AFCD","F006573","Peach, yellow, unpeeled, raw",161],
  avocado: ["AFCD","F000162","Avocado, hass, raw",653],
  tom: ["AFCD","F009193","Tomato, common, raw",73],
  cherry: ["AFCD","F009190","Tomato, cherry, raw",90],
  cuke: ["AFCD","F003320","Cucumber, common, unpeeled, raw",50],
  lettuce: ["AFCD","F005191","Lettuce, cos, raw",72],
  radish: ["AFCD","F007606","Radish, red skinned, unpeeled, raw",62],
  purple: ["AFCD","F002006","Cabbage, red, raw",128],
  carrot: ["AFCD","F002276","Carrot, mature, peeled, fresh, raw",145],
  pepper: ["AFCD","F002247","Capsicum, red, fresh, raw",115],
  broc: ["AFCD","F001905","Broccoli, fresh, raw",134],
  bok: ["AFCD","F001301","Bok choy, raw",79],
  spin: ["AFCD","F008761","Spinach, Mature English, fresh, raw",82],
  mush: ["AFCD","F005946","Mushroom, common, fresh, raw",114],
  shi: ["USDA","169242","Mushrooms, shiitake, raw",34],
  napa: ["AFCD","F001996","Cabbage, Chinese, raw",44],
  zuc: ["AFCD","F009775","Zucchini, green skin, fresh, unpeeled, raw",69],
  cauli: ["AFCD","F002378","Cauliflower, fresh, raw",102],
  aub: ["AFCD","F003761","Eggplant, unpeeled, fresh, raw",85],
  pea: ["AFCD","F006536","Pea, green, fresh, raw",311],
  asparagus: ["AFCD","F000155","Asparagus, green, raw",88],
  squash: ["AFCD","F007555","Pumpkin, peeled, fresh, raw",144],
  oil: ["AFCD","F006177","Oil, olive",3695],
  lemon: ["AFCD","F004726","Juice, lemon",111],
  lime: ["AFCD","F004729","Juice, lime",117],
  vinegar: ["AFCD","F009498","Vinegar (except balsamic vinegar)",65],
  tamari: ["USDA","174278","Soy sauce made from soy (tamari)",60],
  sesoil: ["AFCD","F006187","Oil, sesame",3700],
  sesame: ["USDA","170151","Seeds, sesame seeds, whole, roasted and toasted",565],
  pb: ["AFCD","F006579","Peanut butter, smooth & crunchy, no added sugar or salt",2628],
  tahini: ["AFCD","F009076","Tahini, sesame seed pulp",2717],
  walnut: ["AFCD","F006116","Nut, walnut, raw, unsalted",2904],
  almond: ["AFCD","F006082","Nut, almond, with skin, roasted, unsalted",2462],
  seed: ["USDA","170557","Seeds, pumpkin and squash seed kernels, roasted, without salt",574],
  cinnamon: ["AFCD","F002963","Cinnamon, dried, ground",1004],
  pep: ["AFCD","F006618","Pepper, black, ground",1156],
  paprika: ["AFCD","F006316","Paprika, dry powder",1311],
  cumin: ["AFCD","F003327","Cumin (cummin) seed, dried, ground",1782],
  ginger: ["AFCD","F004213","Ginger, peeled, fresh, raw",132],
  onion: ["AFCD","F006250","Onion, spring, fresh, raw",127],
  dill: ["AFCD","F003509","Dill, fresh, raw",170],
  parsley: ["AFCD","F006321","Parsley, continental, fresh, raw",150],
  mint: ["AFCD","F005700","Mint, fresh, raw",225],
  basil: ["AFCD","F000396","Basil, green, fresh, raw",94],
  oregano: ["AFCD","F006281","Oregano, dried",1096],
  mustard: ["USDA","172234","Mustard, prepared, yellow",60],
  turmeric: ["AFCD","F009335","Turmeric, dried, ground",1219],
  water: ["AFCD","F009527","Water, tap",0],
  soup: ["AFCD","F009527","Water, tap",0],
  sauce: ["AFCD","F009527","Water, tap",0],
  squashCooked: ["AFCD","F007554","Pumpkin, peeled, fresh, boiled, drained",150]
};
const proxies = {
  bread: ["采用普通全麦面包条目，植物配方会有差异。","Wholemeal bread proxy. Vegan formulations vary."],
  rye: ["以深色黑麦面包近似小麦黑麦混合配方。","Dark rye bread stands in for the wheat–rye blend."],
  wrap: ["采用全麦薄饼条目，品牌和植物配方影响结果。","Commercial wholemeal wrap proxy. Vegan formulations vary."],
  pita: ["采用常规全麦口袋饼条目。","Standard wholemeal pita used for the vegan version."],
  black: ["黑米和糙米混合饭按熟糙米估算，实际比例及吸水率会改变结果。","Cooked brown rice approximates the blend. Grain ratio and water absorption vary."],
  corn: ["用冷冻后煮熟、沥干的玉米粒估算。","Based on boiled, drained kernels from frozen corn."],
  sweet: ["用去皮煮熟的橙心红薯近似蒸红薯。","Boiled, peeled orange sweet potato approximates steamed."],
  potato: ["用去皮水煮浅皮土豆近似蒸土豆。","Boiled peeled pale-skin potato approximates steamed."],
  noodle: ["以干小麦素面近似无蛋小麦面。","Dry wheat somen approximates egg-free wheat noodles."],
  cous: ["使用普通熟库斯库斯近似全麦版本。","Standard cooked couscous approximates wholewheat."],
  pumpkin: ["按熟小米饭 120 克加熟南瓜 50 克，无额外油。","Assumes 120 g cooked millet with 50 g cooked pumpkin and no added oil."],
  yog: ["按全脂原味希腊酸奶估算，脂肪含量因品牌而异。","Assumes plain whole-milk Greek yogurt. Fat content varies by brand."],
  curd: ["以普通茅屋奶酪近似素食凝乳酶版本。","Standard cottage cheese stands in for the vegetarian-rennet version."],
  soy: ["参照强化无糖豆乳。按一杯 240 毫升约 243 克换算。","Fortified unsweetened soy milk proxy. Uses 243 g per 240 ml cup."],
  syog: ["按原味豆乳酸奶估算，无糖配方会有差别。","Natural soy yogurt proxy. Unsweetened formulations vary."],
  lentil: ["使用罐装小扁豆条目，沥干程度会改变结果。","Canned lentils proxy. The degree of draining affects energy density."],
  pork: ["采用瘦肉比例 96% 的生猪肉末。","Assumes raw ground pork with 96% lean meat."],
  cod: ["按生大西洋鳕鱼估算。","Assumes raw Atlantic cod."],
  salmon: ["按生大西洋三文鱼估算。","Assumes raw Atlantic salmon."],
  pepper: ["按新鲜红色彩椒估算。","Fresh red bell pepper represents mixed colours."],
  vinegar: ["采用普通非香醋类食醋，不含调味米醋额外加入的糖。","General vinegar proxy. Extra sugar in seasoned rice vinegar is excluded."],
  walnut: ["用无盐生核桃近似无额外油的烤核桃。","Raw unsalted walnuts approximate dry-roasted walnuts."],
  paprika: ["用普通红椒粉近似烟熏甜椒粉。","Ground paprika approximates smoked sweet paprika."],
  mustard: ["以调制黄芥末酱近似芥末籽酱。","Prepared yellow mustard approximates wholegrain mustard."]
};
// [source, grams per ml]. USDA weights use 240 ml/cup and 5 ml/tsp.
const density = {
  soy: ["USDA 175215 · 243 g / 240 ml",1.0125],
  oil: ["AFCD F006177",0.92],
  lemon: ["AFCD F004726",1.05],
  lime: ["AFCD F004729",1.05],
  vinegar: ["AFCD F009498",1.01],
  tamari: ["USDA 174278 · 6 g / 5 ml",1.2],
  sesoil: ["AFCD F006187",0.92],
  water: ["AFCD F009527",1],
  soup: ["AFCD F009527",1],
  sauce: ["AFCD F009527",1]
};
const energy = ([source,,,value]) => source === 'USDA' ? value : value / 4.184;

// Mass and cooking state come from structured recipe measures, never parsed UI text.
export function nutritionFor(key, measure) {
  const entry = energySources[key];
  if (!entry || !measure || !Number.isFinite(measure.value) || measure.value <= 0)
    throw new TypeError('Missing energy record or weight for ' + key);
  const [source,sourceId,sourceName] = entry;
  const liquid = measure.unit === 'ml';
  if (liquid !== Object.hasOwn(density,key) || !['g','ml'].includes(measure.unit))
    throw new TypeError('Unexpected measure for ' + key);
  const grams = Math.round(measure.value * (liquid ? density[key][1] : 1) * 100) / 100;
  let kcalPer100g = energy(entry);
  let components;
  if (key === 'pumpkin') {
    const cookedSquash = energySources.squashCooked;
    const weight = Math.round(grams * 50 / 170 * 100) / 100;
    components = [
      {source,sourceId,sourceName,grams:grams-weight,kcalPer100g},
      {source:cookedSquash[0],sourceId:cookedSquash[1],sourceName:cookedSquash[2],grams:weight,kcalPer100g:energy(cookedSquash)}
    ];
    kcalPer100g = components.reduce((sum,c) => sum + c.grams * c.kcalPer100g, 0) / grams;
  }
  return {key, grams, kcal:Math.round(grams*kcalPer100g/100), kcalPer100g, source,sourceId,sourceName,
    approximate:Object.hasOwn(proxies,key), note:proxies[key] || ['',''],
    ...(liquid ? {ml:measure.value, density:density[key][1], densitySource:density[key][0]} : {}),
    ...(components ? {components} : {})};
}
