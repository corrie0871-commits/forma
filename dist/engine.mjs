// The planner is deterministic. No profile or history is sent to a model.
export const goals=['提升力量与线条','建立规律运动习惯','改善体能与精神状态'];
export const efforts=['轻松','刚刚好','有些吃力'];
export const dayAt=(day,n)=>new Date(Date.parse(day)+n*86400000).toISOString().slice(0,10);
export const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export const fresh=()=>({done:[],water:0,goal:goals[0],minutes:'15',adjusted:false,meal:0,level:'new',gear:'body',diet:'any',frequency:3});
export function resetDay(s){
 const {goal,minutes,meal,waist,level,gear,diet,frequency,anchor,configured}=s;
 return {...fresh(),goal,minutes,meal,waist,level,gear,diet,frequency,anchor,configured};
}
export function weekKind(s,day){
 const offset=Math.max(0,Math.floor((Date.parse(day)-Date.parse(s.anchor||day))/86400000))%7;
 const slots={2:[0,3],3:[0,2,4],4:[0,2,4,6]}[s.frequency||3];
 if(!slots.includes(offset))return 'recovery';
 if(offset===6||s.goal===goals[2]&&offset===2||s.goal===goals[1]&&offset===4)return 'walk';
 return 'strength';
}
export const exercises={
 warm:['轻松踏步热身','Warm-up march','从慢走开始，双臂自然摆动，逐渐加大步幅。','Start slowly, swing your arms and gradually lengthen your stride.'],
 roll:['肩部绕环与慢走','Shoulder circles & walk','小幅向后绕肩，放松颈部，再慢慢走动。','Make small backward circles, relax your neck and walk slowly.'],
 chair:['椅子坐站','Chair sit-to-stand','使用无轮稳固椅，双脚踩实。身体稍前倾，缓缓站起再轻坐。','Use a stable, non-rolling chair. Plant your feet, lean forward slightly, stand and sit softly.'],
 squat:['徒手浅蹲','Shallow squat','双脚与髋同宽，臀部向后，膝盖朝脚尖方向，只蹲到舒服的位置。','Feet hip-width apart. Sit back with knees tracking toes. Use a comfortable range.'],
 push:['墙面俯卧撑','Wall push-up','双手与肩齐高撑墙。身体保持一条直线，弯肘靠近墙面再推回。','Hands on a wall at shoulder height. Keep a straight line, bend elbows and press back.'],
 press:['站姿合掌推压','Standing palm press','掌心在胸前轻推 3 秒再放松，保持呼吸，避免耸肩。','Gently press your palms together at chest level for 3 seconds, release and keep breathing.'],
 row:['站姿肩胛后收','Standing scapular squeeze','屈肘向后拉，轻轻收拢肩胛骨，停一秒再放松。','Bend elbows and draw them back. Squeeze your shoulder blades briefly, then release.'],
 band:['弹力带拉开','Band pull-apart','检查弹力带完好。双手在胸前持带，慢慢向两侧拉开，再控制回位。','Check the band first. Hold it at chest height, draw hands apart slowly, then return with control.'],
 dumbbell:['轻哑铃髋铰链','Light dumbbell hinge','用能轻松控制的重量，双膝微屈。臀部向后，背部自然，哑铃沿大腿下移，再站直。','Use a comfortable weight. Soften knees, send hips back, keep a neutral spine and slide weights along thighs, then stand.'],
 hinge:['徒手髋铰链','Bodyweight hinge','膝盖微屈，双手扶髋，向后推髋并保持背部自然，再缓缓站直。','Soften knees, rest hands on hips, send hips back with a neutral spine and slowly stand.'],
 calf:['站姿提踵','Calf raises','扶稳墙面，缓慢抬起脚跟，停一下再控制落下。','Hold a wall for balance, lift heels gradually, pause, then lower slowly.'],
 side:['左右并步','Side steps','左右各走一步，膝盖微屈，放松肩膀，保持能交谈的速度。','Step to one side and back, knees soft. Keep a pace that lets you talk.'],
 walk:['舒适步行','Comfortable walk','选择平坦安全的地方，小步走动，可随时放慢或休息。','Walk on level ground with short strides. Slow down or rest whenever needed.'],
 march:['原地踏步','March in place','双脚交替轻抬，落地要轻，必要时扶墙。','Lift one foot at a time. Land softly and use a wall for support if needed.'],
 release:['慢走与肩部放松','Easy walk & shoulder release','轻松走几步，慢慢抬肩再放松，不要憋气。','Walk gently, raise and release the shoulders and breathe freely.'],
 cool:['舒缓整理','Cool down','放慢速度，自然呼吸，轻柔活动手脚，舒适即可。','Gradually slow down, breathe naturally and gently move your hands and feet.'],
};
export function buildPlan(s,day,history=[]){
 const recent=history.filter(r=>r.day<day&&r.day>=dayAt(day,-14)&&r.done.includes('move')&&r.workoutKind!=='recovery').sort((a,b)=>b.day.localeCompare(a.day));
 const scheduled=weekKind(s,day);
 const tired=s.ready==='low'||s.adjusted,paused=s.ready==='pause';
 const kind=paused?'pause':tired?'recovery':scheduled;
 const gear=s.bodyOnly?'body':s.gear||'body';
 const easier=recent[0]?.effort===efforts[2], progress=recent.length>=2&&recent.slice(0,2).every(r=>r.effort===efforts[0]&&r.workoutKind==='strength');
 const mins=paused?0:kind==='recovery'||s.short?15:Number(s.minutes);
 const weekly=Math.floor(Math.max(0,Date.parse(day)-Date.parse(s.anchor||day))/604800000);
 const alt=(weekly+(recent.length%2))%2;
 const sets=mins===15||easier?1:mins===35&&s.level==='regular'?3:2;
 const reps=(s.level==='regular'?10:8)+(progress?1:0)-(easier?2:0);
 const group=gear==='band'?['band','row']:gear==='dumbbell'?['dumbbell','hinge']:['row','hinge'];
 const strength=[alt?['squat','chair']:['chair','squat'],['push','press'],group];
 if(s.goal===goals[1])strength[0]=['calf','squat'];
 if(s.goal===goals[2])strength[1]=['side','march'];
 const blocks=kind==='strength'?strength:kind==='walk'?[['walk','march'],['side','walk'],['march','side']]:[['walk','march'],['release','roll'],['walk','side']];
 const pairs=[['warm','roll'],...blocks,['cool','release']];
 const lengths={15:[3,3,3,3,3],25:[5,5,6,5,4],35:[5,8,8,9,5]};
 const moves=paused?[]:pairs.map((pair,i)=>{
  const key=pair[(s.swaps>>i)&1];
  const strengthBlock=kind==='strength'&&i>0&&i<4&&!['side','march','walk'].includes(key);
  return {key,mins:lengths[mins][i],sets:strengthBlock?sets:0,reps:strengthBlock?reps:0,done:!!(s.steps&(1<<i))};
 });
 return {kind,scheduled,gear,mins,moves,progress,easier,tired,paused};
}
// Fixed IDs ensure a meal logged before a preference change keeps its original name.
export const meals=[
 ['酸奶燕麦蓝莓杯','Blueberry yogurt oats','燕麦、原味酸奶、蓝莓','Oats, plain yogurt, blueberries','v'],
 ['全麦鸡蛋三明治','Egg toast with tomato','全麦面包、鸡蛋、番茄','Wholegrain bread, eggs, tomato','v'],
 ['香蕉燕麦豆乳碗','Banana oat bowl','燕麦、无糖豆乳、香蕉','Oats, unsweetened soy milk, banana','p'],
 ['红薯毛豆早餐盘','Sweet potato & edamame','红薯、毛豆、橙子','Sweet potato, edamame, orange','p'],
 ['香煎鸡肉糙米碗','Chicken rice bowl','鸡肉、糙米、西兰花、橄榄油','Chicken, brown rice, broccoli, olive oil','a'],
 ['番茄鸡蛋荞麦面','Tomato & egg noodles','荞麦面、番茄、鸡蛋、青菜','Buckwheat noodles, tomato, eggs, greens','v'],
 ['彩椒豆腐盖饭','Pepper & tofu rice','米饭、豆腐、彩椒、蘑菇','Rice, tofu, peppers, mushrooms','p'],
 ['鹰嘴豆藜麦沙拉','Chickpea quinoa salad','鹰嘴豆、藜麦、黄瓜、橄榄油','Chickpeas, quinoa, cucumber, olive oil','p'],
 ['清蒸鱼配时蔬','Steamed fish & greens','鱼、米饭、青菜、胡萝卜','Fish, rice, greens, carrots','a'],
 ['菌菇鸡蛋烩饭','Mushroom & egg rice','米饭、鸡蛋、菌菇、菠菜','Rice, eggs, mushrooms, spinach','v'],
 ['番茄扁豆炖菜','Tomato lentil stew','扁豆、番茄、土豆、青菜','Lentils, tomato, potato, greens','p'],
 ['豆腐蔬菜汤面','Tofu noodle soup','小麦面、豆腐、白菜、香菇','Wheat noodles, tofu, cabbage, shiitake','p']
];
export function menuFor(s,day){
 return [0,1,2].map(i=>{
  const pool=[0,1,2,3].map(j=>4*i+j).filter(id=>s.diet==='plant'?meals[id][4]==='p':s.diet==='vegetarian'?meals[id][4]!=='a':true);
  return pool[((s.menu?.[i]||0)+Math.floor(Date.parse(day)/86400000)+(s.meal||0))%pool.length];
 });
}
export function summary(rows,day){
 const period=rows.filter(r=>r.day<=day&&r.day>=dayAt(day,-6)),active=period.filter(r=>r.done.includes('move')),sleep=period.filter(r=>typeof r.sleep==='number');
 return {count:active.length,minutes:active.reduce((a,r)=>a+(r.sessionMinutes||0),0),mealDays:period.filter(r=>r.done.includes('meal')).length,
  strength:active.filter(r=>r.workoutKind==='strength').length,sleep:sleep.length?(sleep.reduce((a,r)=>a+r.sleep,0)/sleep.length).toFixed(1):null,
  points:rows.filter(r=>r.day<=day&&r.measured&&r.waist).sort((a,b)=>a.day.localeCompare(b.day)).slice(-8)};
}
