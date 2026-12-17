import {lessons} from './equipment-lessons.mjs';
import {movements,groups} from './movements.mjs';
export const cardio=Object.fromEntries(Object.entries(lessons).filter(([,m])=>m.group==='cardio'));
export const drills={...movements,...cardio};
export const zones={
 fixed:['固定器械','Machines'],cable:['绳索区','Cables'],rack:['架与杠铃','Racks & bars'],
 weights:['自由重量','Free weights'],functional:['功能训练','Functional'],cardio:['有氧区','Cardio']
};
// Each station has a representative exercise and a list of compatible demos.
// A combined machine gets one entry, even when it supports multiple movements.
const entry=(zone,zh,en,ids,aliases='')=>({zone,name:[zh,en],keys:ids.split(' '),aliases});
export const machines=[
 entry('cable','龙门架','Dual pulley','cablefly cablelateral pallof cablekick cablepull cablecurl ropepush straightpull facepull cablecrunch','绳索 大飞鸟 小飞鸟 DAP functional trainer crossover cable pulley'),
 entry('weights','哑铃','Dumbbells','lateralraise dbfront dumbrow reversefly dbsplit dbone curl hammer goblet loadedbridge dumbbell loadedcalf seatedload floorpress squeezepress shoulderpress triceps suitcasemarch dbleg dbconcentration dbside','自由重量 dumbbell rack'),
 entry('fixed','蝴蝶机','Pec deck','pecdeck reversepec','夹胸机 飞鸟机 反向飞鸟 rear delt fly'),
 entry('fixed','坐姿腿举机','Leg press','legpress singlepress calfpress singlepresscalf','倒蹬机 腿推机'),
 entry('fixed','哈克深蹲机','Hack squat','hacksquat','哈克机'),
 entry('rack','史密斯机','Smith machine','smithsquat smithcalf','史密斯架'),
 entry('fixed','臀推机','Hip thrust','hipmachine','臀桥机'),
 entry('fixed','髋内收外展机','Hip adduction / abduction','hipout hipin','夹腿机 大腿内侧 外展机'),
 entry('fixed','站姿后蹬机','Glute kickback','glutekick'),
 entry('fixed','坐姿腿屈伸机','Leg extension','legextension','踢腿机'),
 entry('fixed','坐姿腿弯举机','Seated leg curl','seatedcurl'),
 entry('fixed','俯卧腿弯举机','Prone leg curl','lyingcurl'),
 entry('fixed','站姿腿弯举机','Standing leg curl','standingcurl'),
 entry('fixed','坐姿提踵机','Seated calf raise','calfmachine'),
 entry('fixed','站姿提踵机','Standing calf raise','standingcalf'),
 entry('fixed','腰带深蹲机','Belt squat','beltsquat','腰带蹲'),
 entry('fixed','坐姿推胸机','Chest press','chestpress','插片式推胸'),
 entry('fixed','上斜推胸机','Incline press','inclinepress'),
 entry('fixed','挂片推胸机','Plate-loaded press','platepress','挂片式'),
 entry('fixed','高位下拉机','Lat pulldown','pulldown','高拉背'),
 entry('fixed','胸托划船机','Chest-supported row','machinerow'),
 entry('cable','低位划船机','Low row','cablerow','坐姿绳索划船'),
 entry('fixed','引体 / 双杠辅助机','Assisted chin / dip','assistpull dipassist','辅助引体向上机 臂屈伸'),
 entry('fixed','坐姿上拉机','Pullover','pullover'),
 entry('fixed','推肩机','Shoulder press','machineohp'),
 entry('fixed','侧平举机','Lateral raise','machinelateral'),
 entry('fixed','弯举机','Preacher curl','preachercurl','牧师凳 二头'),
 entry('fixed','臂屈伸机','Triceps extension','tricepmachine','三头'),
 entry('fixed','坐姿卷腹机','Ab crunch','abmachine'),
 entry('rack','深蹲架','Power rack','racksquat boxsquat','力量架 自由深蹲 半框架 squat rack'),
 entry('rack','直杠与杠铃片','Olympic barbell','barrdl barrow barhip','奥杆 奥林匹克杠铃 barbell'),
 entry('rack','平板卧推架','Bench press rack','benchpress','杠铃卧推'),
 entry('rack','六角杠','Trap bar','trapdead','菱形杠 hex bar'),
 entry('rack','曲杆','EZ curl bar','barcurl','EZ杠 杠铃弯举'),
 entry('rack','地雷架','Landmine','landrow viking','T杠 炮筒 地雷管'),
 entry('weights','平板训练凳','Flat bench','dbfly dbbench wristcurl','哑铃凳'),
 entry('weights','上斜训练凳','Incline bench','inclinedb','可调节哑铃凳'),
 entry('weights','壶铃','Kettlebell','kbsumo'),
 entry('functional','罗马椅','Back extension bench','backextension','山羊挺身 45度背伸'),
 entry('functional','屈膝举腿架','Vertical knee raise','chairraise','支撑架'),
 entry('functional','悬挂训练带','Suspension straps','suspension','TRX 悬吊'),
 entry('functional','负重雪橇车','Weight sled','sledpush','推雪橇'),
 entry('functional','战绳','Battle ropes','battlerope','大绳'),
 entry('functional','健腹轮','Ab wheel','abwheel','腹肌轮'),
 entry('functional','药球','Medicine ball','wallball','实心球'),
 entry('functional','健身球','Stability ball','ballcrunch','瑜伽球 瑞士球'),
 entry('cardio','跑步机','Treadmill','treadmill'),
 entry('cardio','椭圆机','Elliptical','elliptical','太空漫步机 cross trainer'),
 entry('cardio','楼梯机','Stair climber','stepmill','爬楼机 登阶机 阶梯机 stairmaster'),
 entry('cardio','划船机','Rowing ergometer','erg','划船器 RowErg rower'),
 entry('cardio','滑雪机','Ski ergometer','ski','SkiErg'),
 entry('cardio','垂直攀爬机','Vertical climber','climber','攀登机'),
 entry('cardio','动感单车','Indoor cycle','spin','飞轮 spinning bike'),
 entry('cardio','直立健身车','Upright bike','upright','直立式单车'),
 entry('cardio','卧式健身车','Recumbent bike','recumbent','卧式单车'),
 entry('cardio','风阻单车','Air bike','airbike','风扇车 风阻车 assault bike')
];
export const byKey=Object.fromEntries(machines.flatMap(m=>m.keys.map(key=>[key,m])));
export const stationMatches=(station,query)=>{
 const q=query.toLowerCase().replace(/\s+/g,'');
 const list=[station.name,station.aliases,zones[station.zone],...station.keys.map(k=>{
  const m=drills[k];return [m.name,m.aliases,m.muscles,groups[m.group]];
 })];
 return list.flat(Infinity).join('').replace(/\s+/g,'').toLowerCase().includes(q);
};
