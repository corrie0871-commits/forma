# FORMA 动作库与安全核对

## 0.8 健身房器械

器械库按用途和机型分组，双功能器械共用一个条目。六个区共 56 项、98 个可互动的 3D 演示，每个动作有中英文要领。完整映射由 `dist/equipment.mjs` 维护，`tests/equipment.test.mjs` 验证覆盖和重名。全站 135 个力量动作中，67 个使用健身房器械，21 个使用哑铃，35 个徒手，12 个使用弹力带。另有 10 个有氧示范和 19 个热身、步行及恢复动作。器械演示采用统一比例的原创示意模型，未覆盖市场上的全部品牌、机型和配件，未逐台经过真人动作捕捉或教练审定。

[Life Fitness 商用目录](https://www.lifefitness.com/en-us/catalog)、[Technogym 挂片系列](https://www.technogym.com/en-US/category/pure-strength/)、[Concept2 训练设备](https://www.concept2.com/products)和 [Rogue 地雷架](https://www.roguefitness.com/landmines)用于核对分区和结构。夹胸对比参考[双滑轮](https://shop.lifefitness.com/products/life-fitness-dual-adjustable-pulley)、[蝴蝶机](https://shop.lifefitness.com/products/axiom-series-pectoral-fly-rear-deltoid)与 [ACE 平板飞鸟](https://www.acefitness.org/resources/everyone/exercise-library/21/lying-chest-fly/)。逐项参考链接见 `dist/equipment-lessons.mjs`。图形、动作逻辑与教学文字均为站内实现。

- 收录髋内收供按名称选择，主肌标注为大腿内收肌，不用作自动股四头肌训练。罗马椅背伸按髋伸动作列入臀部。雪橇按每一步计次，战绳按双臂同时起落一次计次。
- 有氧器械支持加入周计划或手动记录，播放教学不会计入训练时长。跑步机教学为快走，跑步可独立记录。同步播放用于对比活动轨迹，不能用作处方、推荐踏频或功率依据。设备型号不同，现场教学和机身说明优先。

## 0.7 动作索引

该版保留原有 62 个动作的编号和顺序，其中 51 个调整中文显示名。新增 54 个动作，每个部位 6 个。合计 116 个力量动作，包含徒手 35 个、弹力带 12 个、仅需哑铃与日常支撑物的动作 21 个、需健身房设备的动作 48 个。热身、步行和整理另计。

## 怎样选动作

先看能否安全完成准备、动作和收尾三个环节。第一次使用器械时，请健身房人员示范座椅、限位、配重、锁扣和退出方法。先用轻阻力试一次，确认能平稳完成和回位。滑轮路径、卡扣和空机重量随机型而异，以现场铭牌和操作说明为准。没有相应机型、必要协助或安全保护就换动作。

“入门”表示动作较易控制，仍需要了解设备。练习时自然呼吸，一般用力时呼气、回程时吸气。出现疼痛、眩晕或其他不适立即停止。孕产期、伤病、术后或已被限制运动的人应先取得专业建议。图示表达主要训练区域与部分协同肌，不能预测个人发力比例、局部减脂或实际效果。

| 训练部位 | 三个入门器械选择 | 特别注意 |
| --- | --- | --- |
| 大腿前侧 | 坐姿腿举机、坐姿腿屈伸机、坐姿单腿腿举 | 单腿版只使用可单侧训练的水平机。腿伸展时膝盖和转轴对齐。 |
| 臀部 | 臀推机、坐姿髋外展机、站姿后蹬机 | 臀推时腰带或软垫压在髋折痕，避开小腹。外展时骨盆正对前方。 |
| 大腿后侧 | 坐姿腿弯举、俯卧腿弯举、站姿单腿弯举机 | 弯举让膝盖弯曲。罗马尼亚硬拉从髋部折叠，动作分开说明。 |
| 小腿 | 腿举机提踵、坐姿提踵机、站姿提踵机 | 腿举机提踵只用允许该动作、具备专用防滑前脚掌托及安全限位的水平设备。没有合适机器就改椅上踮脚。 |
| 胸部 | 坐姿推胸机、蝴蝶机夹胸、上斜推胸机 | 杠铃卧推要求安全架和熟悉保护方法的同伴。平板哑铃卧推需要训练凳。 |
| 背部 | 高位下拉、坐姿划船机（胸托）、坐姿绳索划船 | 下拉在头前进行。划船分胸托固定轨迹和绳索两种。 |
| 肩部 | 坐姿推肩机、坐姿侧平举机、反向蝴蝶机飞鸟 | 正向夹胸和反向飞鸟要切换机型设置和坐向。肩部不适时不要强行抬高。 |
| 手臂 | 坐姿弯举机、坐姿臂屈伸机、绳索下压 | 坐姿臂屈伸机指向下推两侧把手的坐姿双杠型。绳索下压主要靠伸肘。 |
| 核心 | 坐姿卷腹机、站姿绳索抗旋转推、健身球卷腹 | 健身球需防滑、限位并有人协助。没有条件就用垫上降阶版。跪姿绳索卷腹归为进阶。 |

### 容易弄错的名称

- 搜“髋铰链”或“硬拉”可以找到对应变式。徒手动作展示为“徒手俯身挺髋”，哑铃和弹力带动作使用常见的“罗马尼亚硬拉”名称。动作不要求手或器械触地。
- “提踵”在徒手版本注明“踮脚”。坐姿提踵机屈膝支撑，坐姿腿举机提踵则保持膝盖接近伸直。两者的受力提示有区别。
- “支撑架屈膝举腿”使用有前臂垫和背垫的支撑架。部分场馆称“罗马椅”，因此保留搜索词。不要在俯卧背伸凳上模仿。屈膝上抬末段稍向前卷尾骨。
- “单手哑铃体侧屈”向持铃侧小幅弯曲，对侧腹斜肌和腰方肌控制下降并回正。单腿哑铃硬拉则由训练腿对侧的手拿哑铃。图示的一侧指主要训练侧。
- 每个动作包含动作名称、涉及肌群、三个步骤、常见错误和简单替代，中英文各一份。单侧动作的建议次数按每侧计。换边时先卸掉拉力或放稳重量。

## 内容取舍依据

以下是实际查阅的资料和采用范围。中文展示名、英文口令、替代动作和级别为 FORMA 的编辑判断。没有逐项翻译其他产品的课程，也没有获得这些机构对产品的背书。

| 参考资料 | 采用范围 |
| --- | --- |
| [Keep 臀部训练文章](https://keep.com/blogs/news/you-dont-have-short-legs-you-just-have-a-low-hip-line) | 比较髋伸展和侧向训练的组织方式。只采用动作分类思路，不沿用体形评价或效果承诺。未获得完整的中文版 App 动作库。 |
| [Hevy 官方动作库与搜索说明](https://www.hevyapp.com/features/exercise-library/) | 训练区域、器械和动作名并行检索。保留“高位下拉”“蝴蝶机”“RDL”等常用搜索入口。 |
| [ACE 坐姿腿举](https://www.acefitness.org/resources/everyone/exercise-library/154/seated-leg-press/)和 [ACE 坐姿划船](https://www.acefitness.org/resources/everyone/exercise-library/48/seated-row/) | 靠背支撑、脚掌接触、控制回程、膝盖不反弓和避免靠躯干摆动。 |
| [ACE 罗马尼亚硬拉](https://www.acefitness.org/resources/everyone/exercise-library/317/romanian-deadlift/)和 [ACE 哑铃卧推](https://www.acefitness.org/resources/everyone/exercise-library/19/chest-press/) | 硬拉以髋部折叠为主，负重贴近腿部。卧推保留稳定支点和协助交接哑铃的提示。 |
| [MuscleWiki 小腿器械动作](https://musclewiki.com/exercises/calves/machine)及[坐姿提踵示范](https://musclewiki.com/exercise/machine-seated-calf-raises) | 区分腿举机、坐姿与站姿。对踏板接触、机器限位和退出方法另作保守限制。 |
| [MuscleWiki 夹胸](https://musclewiki.com/exercise/machine-pec-fly?model=f)、[反向飞鸟](https://musclewiki.com/exercise/machine-reverse-fly?model=f)、[托臂弯举](https://musclewiki.com/exercise/machine-seated-plate-loaded-preacher-curl)及[绳索核心动作](https://musclewiki.com/exercises/obliques/cables) | 区分肩关节方向、肘部活动、抗旋转推和主动扭转，明确握把及起始位置。 |
| [Mayo Clinic 力量训练要领](https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/weight-training/art-20045842)和[健身球卷腹示范](https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/fitness-ball/vid-20084755) | 采用可控重量、自然呼吸及对动作稳定性的提示。设备具体安全条件另依场馆说明确认。 |

## 数据维护与回归

- `dist/movements.mjs` 保留旧键，按原顺序定义原动作，再合并 `dist/gym-library.mjs` 的新增动作。更名时将旧中文名保留为 `aliases` 第一个元素。中英文标题用 `name[0]`、`name[1]`。新动作编号仅使用小写英文字母，不能覆盖旧编号。
- `gear` 用于区分徒手、弹力带、哑铃和健身房。只有 `gym` 设置 `equipment`。本版含固定器械 26、绳索 11、杠铃 5、史密斯 2，壶铃、训练凳、支撑架、健身球各 1。
- `level` 为 `new` 或 `regular`。每部位新增 3 个入门器械动作和 3 个进阶动作。升降阶由用户选择，不能据此推断用户能承受哪一档配重。
- 在仓库根执行 `node --test tests/library.test.mjs tests/engine.test.mjs tests/programs.test.mjs tests/variants.test.mjs tests/anatomy.test.mjs`，覆盖名称与动作字段、周排程、器械筛选、单日替换及解剖分区。自动化测试只验证内容结构和程序逻辑，未做真人动作测评、实体机型兼容性测试或医学评估。

## 新增动作索引

下表按稳定 ID 排列。同一训练区的排序不代表优劣次序。

| 区域 | ID | 中文 | English | 器械 | 级别 | 计数 |
| --- | --- | --- | --- | --- | --- | --- |
| 大腿前侧 | legpress | 坐姿腿举机 | Seated leg press | machine | 入门 | 整体 |
| 大腿前侧 | legextension | 坐姿腿屈伸机 | Machine leg extension | machine | 入门 | 整体 |
| 大腿前侧 | singlepress | 坐姿单腿腿举 | Single-leg seated leg press | machine | 入门 | 每侧 |
| 大腿前侧 | hacksquat | 哈克深蹲 | Hack squat machine | machine | 进阶 | 整体 |
| 大腿前侧 | smithsquat | 史密斯深蹲 | Smith machine squat | smith | 进阶 | 整体 |
| 大腿前侧 | dbsplit | 哑铃分腿蹲 | Dumbbell split squat | dumbbell | 进阶 | 每侧 |
| 臀部 | hipmachine | 臀推机 | Machine hip thrust | machine | 入门 | 整体 |
| 臀部 | hipout | 坐姿髋外展机 | Seated hip abduction machine | machine | 入门 | 整体 |
| 臀部 | glutekick | 站姿后蹬机 | Standing glute kickback machine | machine | 入门 | 每侧 |
| 臀部 | cablekick | 绳索后踢腿 | Cable glute kickback | cable | 进阶 | 每侧 |
| 臀部 | barhip | 杠铃臀推 | Barbell hip thrust | barbell | 进阶 | 整体 |
| 臀部 | kbsumo | 壶铃宽距深蹲 | Kettlebell sumo squat | kettlebell | 进阶 | 整体 |
| 大腿后侧 | seatedcurl | 坐姿腿弯举 | Seated leg curl | machine | 入门 | 整体 |
| 大腿后侧 | lyingcurl | 俯卧腿弯举 | Lying leg curl | machine | 入门 | 整体 |
| 大腿后侧 | standingcurl | 站姿单腿弯举机 | Standing single-leg curl machine | machine | 入门 | 每侧 |
| 大腿后侧 | barrdl | 杠铃罗马尼亚硬拉 | Barbell Romanian deadlift | barbell | 进阶 | 整体 |
| 大腿后侧 | cablepull | 绳索胯下拉 | Cable pull-through | cable | 进阶 | 整体 |
| 大腿后侧 | dbleg | 扶物单腿哑铃硬拉 | Supported single-leg dumbbell deadlift | dumbbell | 进阶 | 每侧 |
| 小腿 | calfpress | 腿举机提踵 | Seated leg press calf raise | machine | 入门 | 整体 |
| 小腿 | calfmachine | 坐姿提踵机 | Seated calf raise machine | machine | 入门 | 整体 |
| 小腿 | standingcalf | 站姿提踵机 | Standing calf raise machine | machine | 入门 | 整体 |
| 小腿 | smithcalf | 史密斯提踵 | Smith machine calf raise | smith | 进阶 | 整体 |
| 小腿 | dbone | 单手哑铃单腿提踵 | Single-leg dumbbell calf raise | dumbbell | 进阶 | 每侧 |
| 小腿 | singlepresscalf | 腿举机单腿提踵 | Single-leg press calf raise | machine | 进阶 | 每侧 |
| 胸部 | chestpress | 坐姿推胸机 | Seated chest press machine | machine | 入门 | 整体 |
| 胸部 | pecdeck | 蝴蝶机夹胸 | Pec deck fly | machine | 入门 | 整体 |
| 胸部 | inclinepress | 上斜推胸机 | Incline chest press machine | machine | 入门 | 整体 |
| 胸部 | dbbench | 平板哑铃卧推 | Flat dumbbell bench press | bench | 进阶 | 整体 |
| 胸部 | benchpress | 杠铃卧推 | Barbell bench press | barbell | 进阶 | 整体 |
| 胸部 | cablefly | 站姿绳索夹胸 | Standing cable chest fly | cable | 进阶 | 整体 |
| 背部 | pulldown | 高位下拉 | Lat pulldown | machine | 入门 | 整体 |
| 背部 | machinerow | 坐姿划船机（胸托） | Chest-supported machine row | machine | 入门 | 整体 |
| 背部 | cablerow | 坐姿绳索划船 | Seated cable row | cable | 入门 | 整体 |
| 背部 | assistpull | 辅助引体向上机 | Machine-assisted pull-up | machine | 进阶 | 整体 |
| 背部 | straightpull | 绳索直臂下拉 | Straight-arm cable pulldown | cable | 进阶 | 整体 |
| 背部 | barrow | 杠铃俯身划船 | Bent-over barbell row | barbell | 进阶 | 整体 |
| 肩部 | machineohp | 坐姿推肩机 | Machine shoulder press | machine | 入门 | 整体 |
| 肩部 | machinelateral | 坐姿侧平举机 | Machine lateral raise | machine | 入门 | 整体 |
| 肩部 | reversepec | 反向蝴蝶机飞鸟 | Reverse pec deck fly | machine | 入门 | 整体 |
| 肩部 | cablelateral | 单臂绳索侧平举 | Single-arm cable lateral raise | cable | 进阶 | 每侧 |
| 肩部 | facepull | 绳索面拉 | Cable face pull | cable | 进阶 | 整体 |
| 肩部 | dbfront | 双哑铃前平举 | Two-dumbbell front raise | dumbbell | 进阶 | 整体 |
| 手臂 | preachercurl | 坐姿弯举机 | Machine preacher curl | machine | 入门 | 整体 |
| 手臂 | tricepmachine | 坐姿臂屈伸机 | Seated dip machine | machine | 入门 | 整体 |
| 手臂 | ropepush | 绳索下压 | Rope triceps pushdown | cable | 入门 | 整体 |
| 手臂 | cablecurl | 低位直杆弯举 | Low cable bar curl | cable | 进阶 | 整体 |
| 手臂 | barcurl | 曲杆弯举 | EZ-bar curl | barbell | 进阶 | 整体 |
| 手臂 | dbconcentration | 坐姿哑铃集中弯举 | Seated concentration curl | dumbbell | 进阶 | 每侧 |
| 核心 | abmachine | 坐姿卷腹机 | Seated abdominal crunch machine | machine | 入门 | 整体 |
| 核心 | pallof | 站姿绳索抗旋转推 | Standing cable Pallof press | cable | 入门 | 每侧 |
| 核心 | cablecrunch | 跪姿绳索卷腹 | Kneeling cable crunch | cable | 进阶 | 整体 |
| 核心 | chairraise | 支撑架屈膝举腿 | Captain’s chair knee raise | station | 进阶 | 整体 |
| 核心 | ballcrunch | 健身球卷腹 | Stability ball crunch | ball | 入门 | 整体 |
| 核心 | dbside | 单手哑铃体侧屈 | Single-dumbbell side bend | dumbbell | 进阶 | 每侧 |
