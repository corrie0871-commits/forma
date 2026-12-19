# FORMA 每份食材与热量估算

这套数据覆盖 300 道食谱，早餐、午餐和晚餐各 100 道。食谱内共有 1,987 条食材用量，按 147 个食材键匹配。炒蛋和水煮蛋使用同一份去壳生蛋数据，饮用水、汤用水和调酱用水分列。南瓜小米饭另引用一个熟南瓜条目。**热量只用于理解菜单构成，不能据此判断个人应该摄入多少。**

## 如何读数

- 每行是一个成年人一份食谱所用的可食部分。蔬果、肉类和海鲜按食材标注的生重计，不包括果核、硬皮、蛋壳、鱼刺和虾壳。食谱时长假定列为熟重的主食已备好。
- 干面和燕麦按干料计算，吸水后不重复计入热量。米饭、藜麦、薯类和熟玉米按烹调后重量估算。罐头按可食固体沥干重。两枚鸡蛋按去壳生重合计约 100 克，两种烹调方式都不再额外计一次熟蛋。
- 液体保留原来的毫升数。先用下表的密度换算到克，保留两位小数，再参与计算。小数只为方便复算，普通量杯达不到这个精度。
- 澳新资料使用每 100 克**含膳食纤维的能量**。每项千卡按“克数 × 千焦每百克 ÷ 100 ÷ 4.184”计算。USDA 使用营养素编号 1008 的每百克千卡值。每项四舍五入至整数后求和，保证页面上的各行相加等于食谱总数。微量调味料可能显示 0 千卡。
- 使用者实际吃掉的分量、品牌配方、原料品种、脂肪比例、吸水或失水、沥干程度、剩余的油和酱汁都会改变结果。默认吃完整份列出的食材，不额外计入未列出的油、糖、酱料或饮料。食材总克数不等于最终出锅重量。
- 匹配表中 37 个键附有近似说明。相同食品类别也存在差异。没有固定误差百分比或个体达标承诺。过敏提示不能排除未列出的过敏原或生产、餐具交叉接触，具体以本人情况及产品包装为准。

## 数据来源与授权

© Food Standards Australia New Zealand. 澳新条目取自 [AFCD Release 3 官方下载页](https://www.foodstandards.gov.au/science-data/food-nutrient-databases/afcd/data-files)及 [AUSNUT 2023 官方下载页](https://www.foodstandards.gov.au/science-data/food-nutrient-databases/ausnut/data-files)。依据 [FSANZ 版权说明](https://www.foodstandards.gov.au/legal-policies/copyright)与 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，本项目选取食物名称、公共编号、含膳食纤维的能量与比重，按所列食谱的重量换算并添加中文说明。改编和食谱由 FORMA 负责，FSANZ 未对产品作出背书。

美国条目来自 U.S. Department of Agriculture, Agricultural Research Service, [FoodData Central](https://fdc.nal.usda.gov/)，SR Legacy 2018 年 4 月版。采用[公开下载的 CSV](https://fdc.nal.usda.gov/download-datasets/)，按 FDC ID 连接食物、营养素和份量表。[USDA 声明数据属于公共领域](https://fdc.nal.usda.gov/faq/)。可通过 FDC ID 在 FoodData Central 查询原始条目。

| 文件与取值位置 | 核对下载内容的 SHA-256 |
| --- | --- |
| [AFCD Nutrient profiles](https://www.foodstandards.gov.au/sites/default/files/2025-12/AFCD%20Release%203%20-%20Nutrient%20profiles.xlsx) 第 2 张表，A 列编号、D 列名称、E 列每百克千焦 | `14cb3e73dbf58987b440e6299624c0fefd7a4e61591fc1f753995d9534e0efc9` |
| [AFCD Food Details](https://www.foodstandards.gov.au/sites/default/files/2025-12/AFCD%20Release%203%20-%20Food%20Details.xlsx) 第 2 张表，A 列编号、I 列比重 | `69aa096c45cb0699db60a9c544442312e9ff09af587b99c42dc78bc26f689629` |
| [AUSNUT Food nutrient profiles](https://www.foodstandards.gov.au/sites/default/files/2025-09/AUSNUT%202023%20-%20Food%20nutrient%20profiles.xlsx?v=20250903) 第 2 张表，B 列编号、D 列名称、E 列每百克千焦 | `374650afc59951009d5ddf48fe35f712467458eb07eef513ea9f54c8f110f317` |
| [USDA SR Legacy](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip) 的 food、food_nutrient 和 food_portion 表 | `b80817294b8850530aaedf2e515c02593b1824f763a0ff356e5c2081643e6fd0` |

## 毫升、克与混合主食

| 食材 | 示例体积 | 克数 | 依据 |
| --- | ---: | ---: | --- |
| 橄榄油 | 5 ml | 4.6 | AFCD F006177，比重 0.92 |
| 芝麻油 | 3 ml | 2.76 | AFCD F006187，比重 0.92 |
| 柠檬汁 | 10 ml | 10.5 | AFCD F004726，比重 1.05 |
| 青柠汁 | 8 ml | 8.4 | AFCD F004729，比重 1.05 |
| 米醋 | 8 ml | 8.08 | AFCD F009498，比重 1.01 |
| 纯大豆酱油 | 5 ml | 6 | USDA 174278，1 美制标签茶匙重 6 克 |
| 无糖熟豆乳 | 230 ml | 232.88 | USDA 175215，1 美制标签杯重 243 克 |
| 饮用水、汤用水、调酱用水 | 180 / 320 / 15 ml | 180 / 320 / 15 | AFCD F009527，比重 1 |

杯和茶匙采用 [FDA 食品标签度量换算](https://www.fda.gov/regulatory-information/search-fda-guidance-documents/guidance-industry-guidelines-determining-metric-equivalents-household-measures)的每杯 240 ml、每茶匙 5 ml。厨房操作优先依照食谱写出的毫升数，不使用不明容量的杯勺。

- 南瓜小米饭使用 120 克熟小米饭（AFCD F005690，每百克 487 kJ）与 50 克熟南瓜（AFCD F007554，每百克 150 kJ），合计约 158 千卡。先合成两部分，再对这一行取整。
- 黑米糙米饭使用 70 克熟黑米与 75 克熟糙米。未在选用的数据源中找到直接对应的熟黑米条目，两部分均按熟糙米 AFCD F007641 估算。此项保留近似标识。
- 以香煎鸡肉糙米碗为例，150 克熟糙米饭约 248 千卡、125 克生鸡胸肉约 123 千卡、110 克生西兰花约 35 千卡、5 毫升橄榄油约 41 千卡、10 毫升柠檬汁约 3 千卡，按显示值合计 450 千卡。

## 操作安全与适用范围

依照 [FoodSafety.gov 食品中心温度表](https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures)核查动物性食材。禽肉及禽肉末达到 74°C，绞牛肉与绞猪肉达到 71°C，鱼排最厚处达到 63°C。虾肉煮至珠白、不透明且紧实。鸡蛋彻底凝固，混合蛋料理按 71°C 检查。实际加热时间随厚度和设备变化，肉类以温度计为准。生熟用具分开，接触生肉、海鲜和鸡蛋后洗手。所有罐头豆均为已熟即食品，不能直接替换成生干豆。

参考 [FDA 食物过敏资料](https://www.fda.gov/food/buy-store-serve-safe-food/food-allergies-what-you-need-know)检查常见过敏原，另提示荞麦、奇异果、芥末等。内容核对不等于厨房实测、过敏原检测或营养师个体评估。

## 开发与复核

- 每个 `recipes[id].nutrition[i]` 对应同位置的 `ingredients[i]`。主要字段为 `grams`、`kcal`、`kcalPer100g`、`source`、`sourceId`、`sourceName`、`approximate` 与双语 `note`。液体带 `ml`、`density` 和 `densitySource`。混合主食若带 `components`，核对时以全部组成条目为准。每份总和为 `recipes[id].kcal`。
- 旧菜份量见 `dist/recipes.mjs`。新增菜谱按顺序追加到 `dist/regional-menus.mjs` 和 `dist/fusion-menus.mjs`，食材与计量覆盖规则见 `dist/kitchen.mjs`。现有编号必须固定，增加条目时先为新记录分配稳定编号，再作扩展。替换绑定食材时，同时更新 `dist/nutrition.mjs` 的来源、近似说明及液体比重。旧食谱编号被用户记录引用，不可重新排序。
- 在项目根目录运行 `node --test tests/nutrition.test.mjs tests/library.test.mjs tests/engine.test.mjs`。离线测试校验编号、每行标签和克数、数据源、混合主食、边界情况、食安提示与总和。正式更新数据还要下载上表文件，检查摘要和单位，按食材映射复算。不要把查不到的食材当作零千卡。
- 0.10.0 核对 USDA SR Legacy 的归档摘要及所有 USDA 引用的名称和能量（46 个新键）。按已存澳新食物表和 USDA 原表用 Python Decimal 独立复算 1,987 行与 300 个总和，均与应用一致。该验证只针对这版数据，日常测试不会联网，也不向外部传输用户记录。

## 食材匹配清单

每个食材键列一次，克数和千卡为示例。不同菜谱中的用量可不同。下表每百克数值使用来源原单位，不要把澳新千焦直接当成千卡。每道菜的显示值来自所列食材克数，若显示为组合，使用上文混合算法。

| 食材与键 | 来源编号 | 原表每百克 | 一人份克数 | 该项千卡 | 近似说明 |
| --- | --- | ---: | ---: | ---: | --- |
| 燕麦片 (oats) | AFCD F006143 | 1564 kJ | 45 | 168 | — |
| 巴氏奶原味希腊酸奶 (yog) | USDA 171304 | 97 kcal | 170 | 165 | 按全脂原味希腊酸奶估算，脂肪含量因品牌而异。 |
| 蓝莓 (blue) | AFCD F001290 | 203 kJ | 75 | 36 | — |
| 饮用水 (water) | AFCD F009527 | 0 kJ | 180 | 0 | — |
| 纯植物全麦面包 (bread) | AFCD F001553 | 993 kJ | 70 | 166 | 采用普通全麦面包条目，植物配方会有差异。 |
| 鸡蛋 (egg) | AFCD F003729 | 533 kJ | 100 | 127 | — |
| 番茄 (tom) | AFCD F009193 | 73 kJ | 120 | 21 | — |
| 黑胡椒粉 (pep) | AFCD F006618 | 1156 kJ | 0.5 | 1 | — |
| 无糖熟豆乳 (soy) | USDA 175215 | 33 kcal | 232.88 | 77 | 参照强化无糖豆乳。按一杯 240 毫升约 243 克换算。 |
| 香蕉 (banana) | AFCD F000262 | 399 kJ | 100 | 95 | — |
| 红薯 (sweet) | AFCD F009034 | 294 kJ | 180 | 126 | 用去皮煮熟的橙心红薯近似蒸红薯。 |
| 去壳毛豆 (ed) | USDA 169282 | 147 kcal | 110 | 162 | — |
| 橙子 (orange) | AFCD F006277 | 174 kJ | 120 | 50 | — |
| 青柠汁 (lime) | AFCD F004729 | 117 kJ | 8.4 | 2 | — |
| 糙米饭 (brown) | AFCD F007641 | 693 kJ | 150 | 248 | — |
| 去皮鸡胸肉 (chicken) | AFCD F002594 | 412 kJ | 125 | 123 | — |
| 西兰花 (broc) | AFCD F001905 | 134 kJ | 110 | 35 | — |
| 橄榄油 (oil) | AFCD F006177 | 3695 kJ | 4.6 | 41 | — |
| 柠檬汁 (lemon) | AFCD F004726 | 111 kJ | 10.5 | 3 | — |
| 小麦荞麦面 (soba) | AFCD F006043 | 1503 kJ | 65 | 233 | — |
| 小青菜 (bok) | AFCD F001301 | 79 kJ | 100 | 19 | — |
| 葱花 (onion) | AFCD F006250 | 127 kJ | 5 | 2 | — |
| 煮汤用水 (soup) | AFCD F009527 | 0 kJ | 320 | 0 | — |
| 米饭 (rice) | AFCD F007661 | 659 kJ | 150 | 236 | — |
| 北豆腐 (tofu) | AFCD F009176 | 543 kJ | 150 | 195 | — |
| 彩椒 (pepper) | AFCD F002247 | 115 kJ | 95 | 26 | 按新鲜红色彩椒估算。 |
| 鲜蘑菇 (mush) | AFCD F005946 | 114 kJ | 90 | 25 | — |
| 纯大豆酱油（不含小麦） (tamari) | USDA 174278 | 60 kcal | 6 | 4 | — |
| 藜麦 (quinoa) | AFCD F007596 | 432 kJ | 145 | 150 | — |
| 即食罐装鹰嘴豆 (chick) | AFCD F002880 | 474 kJ | 130 | 147 | — |
| 黄瓜 (cuke) | AFCD F003320 | 50 kJ | 100 | 12 | — |
| 欧芹碎 (parsley) | AFCD F006321 | 150 kJ | 4 | 1 | — |
| 去刺鳕鱼片 (cod) | USDA 171955 | 82 kcal | 140 | 115 | 按生大西洋鳕鱼估算。 |
| 胡萝卜 (carrot) | AFCD F002276 | 145 kJ | 75 | 26 | — |
| 鲜姜末 (ginger) | AFCD F004213 | 132 kJ | 4 | 1 | — |
| 芝麻油 (sesoil) | AFCD F006187 | 3700 kJ | 2.76 | 24 | — |
| 菠菜 (spin) | AFCD F008761 | 82 kJ | 90 | 18 | — |
| 土豆 (potato) | AFCD F007320 | 258 kJ | 190 | 117 | 用去皮水煮浅皮土豆近似蒸土豆。 |
| 即食罐装小扁豆 (lentil) | AUSNUT F010192 | 385 kJ | 130 | 120 | 使用罐装小扁豆条目，沥干程度会改变结果。 |
| 孜然粉 (cumin) | AFCD F003327 | 1782 kJ | 1 | 4 | — |
| 无蛋小麦面 (noodle) | USDA 168908 | 356 kcal | 65 | 231 | 以干小麦素面近似无蛋小麦面。 |
| 嫩豆腐 (soft) | AUSNUT F009183 | 225 kJ | 170 | 91 | — |
| 大白菜 (napa) | AFCD F001996 | 44 kJ | 120 | 13 | — |
| 鲜香菇 (shi) | USDA 169242 | 34 kcal | 70 | 24 | — |
| 无糖纯植物豆乳酸奶 (syog) | AUSNUT F009879 | 301 kJ | 190 | 137 | 按原味豆乳酸奶估算，无糖配方会有差别。 |
| 苹果 (apple) | AFCD F000110 | 242 kJ | 100 | 58 | — |
| 肉桂粉 (cinnamon) | AFCD F002963 | 1004 kJ | 0.5 | 1 | — |
| 烤核桃碎 (walnut) | AFCD F006116 | 2904 kJ | 12 | 83 | 用无盐生核桃近似无额外油的烤核桃。 |
| 纯植物全麦薄饼 (wrap) | AUSNUT F001411 | 1122 kJ | 65 | 174 | 采用全麦薄饼条目，品牌和植物配方影响结果。 |
| 即食罐装黑豆 (bean) | AUSNUT F010188 | 585 kJ | 130 | 182 | — |
| 牛油果 (avocado) | AFCD F000162 | 653 kJ | 55 | 86 | — |
| 即食罐装白芸豆 (white) | AUSNUT F000423 | 404 kJ | 130 | 126 | — |
| 小番茄 (cherry) | AFCD F009190 | 90 kJ | 95 | 20 | — |
| 罗勒碎 (basil) | AFCD F000396 | 94 kJ | 4 | 1 | — |
| 小米饭 (millet) | AFCD F005690 | 487 kJ | 150 | 175 | — |
| 姜黄粉 (turmeric) | AFCD F009335 | 1219 kJ | 0.5 | 1 | — |
| 芒果 (mango) | AFCD F005299 | 224 kJ | 100 | 54 | — |
| 熟南瓜籽 (seed) | USDA 170557 | 574 kcal | 10 | 57 | — |
| 烟熏甜椒粉 (paprika) | AFCD F006316 | 1311 kJ | 1 | 3 | 用普通红椒粉近似烟熏甜椒粉。 |
| 黑米糙米饭 (black) | AFCD F007641 | 693 kJ | 145 | 240 | 黑米和糙米混合饭按熟糙米估算，实际比例及吸水率会改变结果。 |
| 熟芝麻 (sesame) | USDA 170151 | 565 kcal | 5 | 28 | — |
| 米醋 (vinegar) | AFCD F009498 | 65 kJ | 8.08 | 1 | 采用普通非香醋类食醋，不含调味米醋额外加入的糖。 |
| 梨 (pear) | AFCD F006601 | 248 kJ | 110 | 65 | — |
| 纯花生酱 (pb) | AFCD F006579 | 2628 kJ | 12 | 75 | — |
| 纯植物全麦口袋饼 (pita) | AFCD F001404 | 1074 kJ | 75 | 193 | 采用常规全麦口袋饼条目。 |
| 樱桃萝卜 (radish) | AFCD F007606 | 62 kJ | 55 | 8 | — |
| 鲜薄荷碎 (mint) | AFCD F005700 | 225 kJ | 3 | 2 | — |
| 草莓 (berry) | AFCD F008952 | 132 kJ | 95 | 30 | — |
| 烤杏仁片 (almond) | AFCD F006082 | 2462 kJ | 12 | 71 | — |
| 纯植物小麦黑麦面包 (rye) | AUSNUT F001431 | 967 kJ | 75 | 173 | 以深色黑麦面包近似小麦黑麦混合配方。 |
| 巴氏奶茅屋奶酪（素食凝乳酶） (curd) | AFCD F002435 | 556 kJ | 120 | 159 | 以普通茅屋奶酪近似素食凝乳酶版本。 |
| 桃子 (peach) | AFCD F006573 | 161 kJ | 110 | 42 | — |
| 鸡蛋 (boilegg) | AFCD F003729 | 533 kJ | 100 | 127 | — |
| 生菜 (lettuce) | AFCD F005191 | 72 kJ | 60 | 10 | — |
| 南瓜小米饭 (pumpkin) | AFCD F005690 + F007554 | 组合 | 170 | 158 | 按熟小米饭 120 克加熟南瓜 50 克，无额外油。 |
| 奇异果 (kiwi) | AFCD F004816 | 230 kJ | 90 | 49 | — |
| 甜玉米粒 (corn) | AFCD F003201 | 452 kJ | 150 | 162 | 用冷冻后煮熟、沥干的玉米粒估算。 |
| 切碎的莳萝 (dill) | AFCD F003509 | 170 kJ | 3 | 1 | — |
| 纯米粉 (vermicelli) | USDA 169742 | 364 kcal | 65 | 237 | — |
| 水浸淡色金枪鱼罐头 (tuna) | USDA 173709 | 86 kcal | 95 | 82 | — |
| 芥末籽酱 (mustard) | USDA 172234 | 60 kcal | 5 | 3 | 以调制黄芥末酱近似芥末籽酱。 |
| 火鸡肉末 (turkey) | AUSNUT F010386 | 618 kJ | 120 | 177 | — |
| 水浸沙丁鱼罐头 (sardine) | AUSNUT F007979 | 712 kJ | 95 | 162 | — |
| 去刺三文鱼柳 (salmon) | AFCD F007827 | 965 kJ | 130 | 300 | 按生大西洋三文鱼估算。 |
| 去壳去肠线虾仁 (shrimp) | AFCD F007433 | 381 kJ | 125 | 114 | — |
| 瘦牛肉末 (beef) | AFCD F000666 | 541 kJ | 110 | 142 | — |
| 瘦猪肉末 (pork) | USDA 169190 | 121 kcal | 110 | 133 | 采用瘦肉比例 96% 的生猪肉末。 |
| 紫甘蓝 (purple) | AFCD F002006 | 128 kJ | 65 | 20 | — |
| 温饮用水 (sauce) | AFCD F009527 | 0 kJ | 15 | 0 | — |
| 无蛋通心粉 (penne) | AFCD F006458 | 1458 kJ | 70 | 244 | — |
| 南瓜 (squash) | AFCD F007555 | 144 kJ | 105 | 36 | — |
| 即食罐装红腰豆 (red) | AFCD F000448 | 441 kJ | 130 | 137 | — |
| 茄子 (aub) | AFCD F003761 | 85 kJ | 140 | 28 | — |
| 纯芝麻酱 (tahini) | AFCD F009076 | 2717 kJ | 12 | 78 | — |
| 全麦库斯库斯 (cous) | AFCD F003235 | 677 kJ | 150 | 243 | 使用普通熟库斯库斯近似全麦版本。 |
| 芦笋 (asparagus) | AFCD F000155 | 88 kJ | 100 | 21 | — |
| 无蛋全麦螺旋面 (pasta) | AFCD F006465 | 1404 kJ | 70 | 235 | — |
| 青豌豆 (pea) | AFCD F006536 | 311 kJ | 70 | 52 | — |
| 西葫芦 (zuc) | AFCD F009775 | 69 kJ | 115 | 19 | — |
| 干牛至 (oregano) | AFCD F006281 | 1096 kJ | 1 | 3 | — |
| 花椰菜 (cauli) | AFCD F002378 | 102 kJ | 120 | 29 | — |
| 蒜末 (garlic) | USDA 169230 | 149 kcal | 5 | 7 | — |
| 鲜红辣椒碎 (chili) | USDA 170106 | 40 kcal | 5 | 2 | — |
| 干辣椒粉 (chillies) | USDA 170932 | 318 kcal | 1 | 3 | 按干红辣椒粉估算，品种辣度有别。 |
| 白胡椒粉 (wpep) | USDA 170933 | 296 kcal | 0.5 | 1 | — |
| 菜籽油 (canola) | USDA 172336 | 884 kcal | 5 | 44 | — |
| 白砂糖 (sugar) | USDA 169655 | 387 kcal | 3 | 12 | — |
| 玉米淀粉 (starch) | USDA 169698 | 381 kcal | 4 | 15 | — |
| 无盐熟花生碎 (peanuts) | USDA 173806 | 587 kcal | 12 | 70 | — |
| 香菜碎 (cilantro) | USDA 169997 | 23 kcal | 5 | 1 | — |
| 莲藕 (lotus) | USDA 169250 | 74 kcal | 110 | 81 | — |
| 白萝卜 (daikon) | USDA 168451 | 18 kcal | 120 | 22 | — |
| 芋头 (taro) | USDA 169308 | 112 kcal | 135 | 151 | — |
| 冬瓜 (winter) | USDA 170069 | 13 kcal | 170 | 22 | — |
| 洋葱 (onions) | USDA 170000 | 40 kcal | 65 | 26 | — |
| 绿豆芽 (sprout) | USDA 169957 | 30 kcal | 95 | 29 | — |
| 韭菜 (chives) | USDA 169994 | 30 kcal | 65 | 20 | 用细香葱近似韭菜。 |
| 芹菜 (celery) | USDA 169988 | 14 kcal | 90 | 13 | — |
| 包菜 (cabbage) | USDA 169975 | 25 kcal | 135 | 34 | — |
| 荷兰豆 (snow) | USDA 170010 | 42 kcal | 100 | 42 | — |
| 青椒 (green) | USDA 170427 | 20 kcal | 110 | 22 | — |
| 金针菇 (enoki) | USDA 169382 | 37 kcal | 95 | 35 | — |
| 平菇 (oyster) | USDA 168580 | 33 kcal | 110 | 36 | — |
| 西洋菜 (cress) | USDA 170068 | 11 kcal | 100 | 11 | — |
| 芥菜 (mustardleaf) | USDA 169256 | 27 kcal | 105 | 28 | — |
| 熟板栗仁 (chestnut) | USDA 170166 | 153 kcal | 65 | 99 | 按煮熟或蒸熟的板栗仁估算。 |
| 瘦牛肉片 (slice) | USDA 171757 | 121 kcal | 115 | 139 | 瘦牛肉片按去脂牛后腿肉估算。 |
| 猪里脊 (loin) | USDA 168249 | 109 kcal | 115 | 125 | — |
| 瘦羊腿肉 (lamb) | USDA 172576 | 135 kcal | 115 | 155 | — |
| 去刺鲈鱼柳 (bass) | USDA 171948 | 97 kcal | 145 | 141 | 用条纹鲈鱼近似常见鲈鱼。 |
| 熟红小豆 (adzuki) | USDA 173728 | 128 kcal | 125 | 160 | — |
| 熟黑豆 (blackbean) | USDA 173735 | 132 kcal | 125 | 165 | — |
| 糯米饭 (sticky) | USDA 169711 | 97 kcal | 100 | 97 | — |
| 绿豆粉丝 (glass) | USDA 174258 | 351 kcal | 15 | 53 | — |
| 中筋面粉 (flour) | USDA 169761 | 364 kcal | 50 | 182 | — |
| 粘米粉 (riceflour) | USDA 169714 | 366 kcal | 65 | 238 | — |
| 玉米面 (cornmeal) | USDA 169697 | 362 kcal | 55 | 199 | — |
| 无蛋小麦面皮 (wrapper) | USDA 172802 | 291 kcal | 80 | 233 | 用馄饨皮的能量估算无蛋面皮，按包装核对成分。 |
| 熟大麦仁 (barley) | USDA 170285 | 123 kcal | 150 | 185 | — |
| 原味腐乳 (fermented) | USDA 174280 | 116 kcal | 10 | 12 | 按普通腐乳估算，品牌和酱汁会有差异。 |
| 纯植物咖喱粉 (curry) | USDA 170924 | 325 kcal | 2 | 7 | 使用一般咖喱粉数据，配方有差异。 |
| 纯植物米味噌 (miso) | USDA 172442 | 198 kcal | 10 | 20 | 以普通味噌近似米味噌，需核对配方。 |
| 无糖绿茶汤 (greenTea) | USDA 171917 | 1 kcal | 120 | 1 | — |
| 原味椰浆 (coconut) | USDA 170172 | 230 kcal | 40 | 92 | 按生椰肉加水压榨的椰浆估算，浓度因产品而异。 |
| 郫县豆瓣酱（纯植物） (beanpaste) | USDA 172442 | 198 kcal | 8 | 16 | 以味噌近似豆瓣酱，辣油和品牌会改变估计。 |
| 花椒粉 (peppercorn) | USDA 170931 | 251 kcal | 0.5 | 1 | 花椒采用黑胡椒能量粗估，两者是不同香料。 |
| 原味豆豉 (douchi) | USDA 174280 | 116 kcal | 8 | 9 | 豆豉以发酵豆腐近似，含水量和品牌影响较大。 |
