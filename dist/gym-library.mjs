// Original bilingual guidance. Movement IDs are persisted in user records.
// The order within a group favours low-complexity options for the first session.
// Equipment is separate from the gym filter. A dumbbell-only lift never requires a gym bench.
export const gymMovements={};
function section(group){
  return (id,equipment,level,side,name,aliases,muscles,start,work,reset,avoid,easier)=>{
    const gear=equipment==='dumbbell'?'dumbbell':'gym';
    gymMovements[id]={name,aliases,group,muscles,gear,...(gear==='gym'?{equipment}:{}),level,side,
      steps:[start,work,reset],avoid,easier};
  };
}
const quads=section('quads');
quads('legpress','machine','new',false,['坐姿腿举机','Seated leg press'],['坐姿腿推','坐姿蹬腿','倒蹬机','水平腿举','Leg press machine'],
 ['股四头肌、臀大肌','Quadriceps and gluteus maximus'],
 ['选轻档，调座椅让腰背和臀部贴垫。两脚与肩同宽踩踏板中部，膝盖朝脚尖方向。','Set a light load. Adjust the seat so your back and hips stay on the pad. Plant both feet shoulder-width apart mid-plate, knees tracking toes.'],
 ['呼气，全脚掌均匀推远踏板。腿接近伸直时停，膝盖留一点弯曲。','Exhale and press evenly through both feet. Stop just short of straight knees.'],
 ['吸气，慢慢屈膝回到脚跟不抬、臀部不卷起的位置。结束时轻放配重。','Inhale and bend the knees slowly. Stop before your heels or hips lift. Set the stack down gently to finish.'],
 ['膝盖别向内挤，也不要在回程让大腿压住腹部。','Keep the knees from collapsing inward. Do not force the thighs against the abdomen.'],
 ['减轻一档，缩短回程。仍难控制就改坐姿起立。','Reduce the weight and the return range, or practise standing from a chair.']);
quads('legextension','machine','new',false,['坐姿腿屈伸机','Machine leg extension'],['坐姿腿伸展','器械踢腿','伸腿机','腿屈伸','Leg extension'],
 ['股四头肌','Quadriceps'],
 ['膝关节侧面对准机器转轴，滚垫贴小腿前方、脚踝上方。靠稳椅背，握住把手。','Line the side of your knees up with the pivot. Rest the pad on the shins just above the ankles. Sit back and hold the handles.'],
 ['呼气，平稳抬起滚垫，直到膝盖接近伸直。大腿留在座面上。','Exhale and lift the roller smoothly until the knees are nearly straight. Keep both thighs on the seat.'],
 ['吸气，用约两秒放下小腿，回到舒适的起点。','Inhale and lower the shins over about two seconds to a comfortable start.'],
 ['别用脚猛踢或靠甩动上身带起重量。','Avoid kicking the pad or rocking the torso to lift the weight.'],
 ['先去掉阻力，在稳固椅上练习坐姿伸小腿。','Try unweighted knee extensions from a stable chair.']);
quads('singlepress','machine','new',true,['坐姿单腿腿举','Single-leg seated leg press'],['坐姿单腿腿举机','单腿蹬腿','单腿腿推','单腿倒蹬','单腿腿举'],
 ['股四头肌、臀大肌','Quadriceps and gluteus maximus'],
 ['只用允许单腿练习的水平腿举机，选最轻可控档。一脚正对同侧髋部踩稳，另一脚放在固定脚托。','Use a horizontal press approved for one leg. Select the lightest manageable load. Set one foot in line with its hip and the other on a fixed footrest.'],
 ['两侧臀部贴紧靠垫。呼气，用训练腿平稳推开，膝盖微弯即停。','Keep both hips on the pad. Exhale and press with the working leg, leaving a soft knee.'],
 ['吸气缓缓回收。配重完全落稳后再移脚换边。','Inhale on the slow return. Rest the stack fully before changing feet.'],
 ['骨盆若扭向一边，立即缩小幅度。不要把另一脚悬在轨道旁。','Shorten the range if the pelvis turns. Keep the free foot clear of the moving carriage.'],
 ['改为双脚腿举。最低档也难以控制就改坐姿起立。','Use both feet, or switch to chair stands if the lowest setting is too heavy.']);
quads('hacksquat','machine','regular',false,['哈克深蹲','Hack squat machine'],['哈克机深蹲','斜板深蹲机','哈克蹲'],
 ['股四头肌、臀大肌','Quadriceps and gluteus maximus'],
 ['先请教练演示锁扣。设好下限位，从空机试起，肩背贴垫，双脚在踏板上踩稳。','Have staff show you the locks. Set the safety stops and try the unloaded sled. Keep shoulders and back on the pads and plant both feet.'],
 ['轻推起滑架后按说明解锁。吸气，髋膝一起弯曲，下蹲到脚跟和臀部都不离垫。','Lift the sled slightly and release the locks as instructed. Inhale and bend hips and knees only as far as heels and hips stay supported.'],
 ['呼气推地站起，不顶直膝盖。结束时先锁好两侧，确认支架承重再离开。','Exhale and press up, stopping short of locked knees. Re-engage both catches and check they support the sled before exiting.'],
 ['不要在最低点反弹。空机过重或不会回锁时不要开始。','Never bounce out of the bottom. Skip it if the empty sled is too heavy or you cannot secure it.'],
 ['改用插片式坐姿腿举机的轻档。','Use a light setting on a selectorised seated leg press.']);
quads('smithsquat','smith','regular',false,['史密斯深蹲','Smith machine squat'],['史密斯机深蹲','固定轨道深蹲','Smith squat'],
 ['股四头肌、臀大肌','Quadriceps and gluteus maximus'],
 ['请教练示范挂钩和保护挡。空杆试位，杆靠在上背肌肉上，双脚站到能全脚掌着地的位置。','Ask a trainer to demonstrate hooks and stops. Test the empty bar across the upper back muscles, with both feet planted throughout the path.'],
 ['站直托稳杠，按机型解锁。吸气屈髋屈膝，沿轨道缓缓蹲到能保持背部稳定的高度。','Support and release the bar as instructed. Inhale and bend hips and knees, descending only while the back remains steady.'],
 ['呼气推地站起。结束时双侧挂钩都扣牢，确认杠已固定再迈开。','Exhale to stand. Finish by engaging both hooks and checking the bar is secure before stepping away.'],
 ['杠别压颈椎。轨道让身体别扭时，换动作，别勉强下蹲。','Keep the bar off the neck. If the fixed path feels awkward, choose another squat.'],
 ['改徒手浅蹲，先找到适合自己的蹲幅。','Practise a shallow bodyweight squat in a comfortable range.']);
quads('dbsplit','dumbbell','regular',true,['哑铃分腿蹲','Dumbbell split squat'],['哑铃箭步蹲','哑铃原地弓步蹲','负重分腿蹲'],
 ['股四头肌、臀大肌','Quadriceps and gluteus maximus'],
 ['两手各持轻哑铃垂在身侧。前后分腿站，左右留髋宽，后脚跟抬起。','Hold light dumbbells by your sides. Stagger the feet with a hip-width gap side to side and lift the rear heel.'],
 ['吸气，身体向下落，后膝朝向地面，前脚全脚掌踩稳。','Inhale and lower straight down, bringing the back knee toward the floor and keeping the front foot flat.'],
 ['呼气，前脚推地回到起点。先站稳再换前后脚。','Exhale and press through the front foot to rise. Regain balance before switching legs.'],
 ['别把两脚站成一条直线，也别让前膝内扣。','Avoid a tightrope stance and keep the front knee from turning inward.'],
 ['放下哑铃，扶固定台面做小幅分腿蹲。','Put down the weights and hold a fixed counter for a shorter split squat.']);

const glutes=section('glutes');
glutes('hipmachine','machine','new',false,['臀推机','Machine hip thrust'],['臀冲机','臀桥机','器械臀推','臀推训练器','Glute drive'],
 ['臀大肌、大腿后侧肌群','Gluteus maximus and hamstrings'],
 ['选轻阻力，按说明固定腰带或软垫在髋部折痕处，避开小腹。肩背靠稳，双脚踩实踏板。','Set a light load. Secure the belt or pad over the hip creases, away from the abdomen. Support the upper back and plant both feet.'],
 ['呼气，两脚压稳，收紧臀部抬髋，到肩、髋、膝接近一条线就停。','Exhale, press through the feet and squeeze the glutes. Stop when shoulders, hips and knees roughly align.'],
 ['吸气慢慢降髋。结束时按说明锁定机器，确认无拉力再松开腰带。','Inhale and lower the hips slowly. Park the machine as instructed and release the belt only after the load is off.'],
 ['不要用挺腰换高度。抬到顶时让肋骨和骨盆保持对齐。','Do not arch the lower back for extra height. Keep ribs over the pelvis at the top.'],
 ['用自身体重，在垫上做小幅臀桥。','Try a short bodyweight bridge on a mat.']);
glutes('hipout','machine','new',false,['坐姿髋外展机','Seated hip abduction machine'],['坐姿开腿','外展机','臀外展','坐姿腿外展'],
 ['臀中肌、臀小肌','Gluteus medius and minimus'],
 ['选轻档，双腿外侧贴在软垫上，垫子避开膝关节。双脚放稳，背部靠好。','Set a light load. Place the pads outside the thighs, clear of the knee joints. Support the feet and sit against the backrest.'],
 ['呼气，两腿向外慢慢打开，骨盆保持正对前方。','Exhale and press the thighs apart gradually, keeping your pelvis facing forward.'],
 ['在舒适位置停一拍，吸气抵住回拉，慢慢合拢。','Pause in a comfortable position. Inhale and bring the legs back together under control.'],
 ['不要用手推腿或前后晃动身体。','Do not push on the thighs with your hands or rock the torso.'],
 ['缩小打开的距离，或做侧卧蚌式开合。','Use a smaller opening or try a side-lying clamshell.']);
glutes('glutekick','machine','new',true,['站姿后蹬机','Standing glute kickback machine'],['后蹬腿机','臀部后踢机','器械后抬腿','后蹬训练器'],
 ['臀大肌、大腿后侧肌群','Gluteus maximus and hamstrings'],
 ['面向器械，胸腹贴支撑垫、双手握稳。支撑膝微屈，训练脚踩在后蹬踏板中心。','Face the machine with the torso supported and hands on the grips. Soften the standing knee and centre the working foot on the moving plate.'],
 ['呼气，从髋部向后蹬出一小段，保持两侧髋骨朝前。','Exhale and drive the foot back a short distance from the hip. Keep both hip points facing forward.'],
 ['吸气缓慢收腿。踏板和配重回稳后再换脚。','Inhale and guide the leg back. Wait for the plate and stack to settle before switching feet.'],
 ['腰向前塌或身体转开时，停止后蹬并减小幅度。','Shorten the press if the back arches or the pelvis turns.'],
 ['去掉负重，扶台面做站姿后抬腿。','Hold a fixed counter for an unweighted standing hip extension.']);
glutes('cablekick','cable','regular',true,['绳索后踢腿','Cable glute kickback'],['龙门架后踢腿','拉力器后抬腿','绳索后蹬腿'],
 ['臀大肌','Gluteus maximus'],
 ['将脚踝绑带扣好并接低位滑轮。面对器械扶稳固定架，膝盖微松，腰背自然。','Clip a secure ankle cuff to a low pulley. Face the machine, hold the fixed frame, soften both knees and keep the spine neutral.'],
 ['呼气，让绑带侧大腿向后移动一小段，脚跟随腿后移。','Exhale and move the cuffed thigh a short way back, letting the heel follow.'],
 ['吸气，慢慢收回脚踝。配重落下再解扣换腿。','Inhale and bring the ankle back slowly. Rest the stack before unclipping and changing sides.'],
 ['别朝外甩腿或用腰把脚抬高。检查绳索不蹭支撑脚。','Do not swing out or arch to reach higher. Keep the cable clear of the standing foot.'],
 ['卸下绑带，扶墙后抬腿。','Remove the cuff and practise supported hip extensions.']);
glutes('barhip','barbell','regular',false,['杠铃臀推','Barbell hip thrust'],['杠铃臀冲','负重臀推','杠铃靠凳臀桥'],
 ['臀大肌、大腿后侧肌群','Gluteus maximus and hamstrings'],
 ['固定长凳，肩胛下缘靠凳边。用护垫隔开杠与髋部，双手扶杆。初次练习请教练协助就位和卸杠。','Secure a bench and rest the lower edges of the shoulder blades on it. Pad the bar over the hip creases and steady it with both hands. Get help setting up and unloading.'],
 ['双脚压地，呼气收臀抬髋，到躯干与大腿接近一条线。下巴微收。','Press through both feet and exhale to lift the hips until the torso and thighs align. Tuck the chin slightly.'],
 ['吸气慢降，保持杠铃居中。最后让杠铃稳定落在支撑上再退出。','Inhale and lower slowly, keeping the bar centred. Finish with the bar resting securely before moving away.'],
 ['长凳滑动、杠压腹部或不能安全脱身时不要开始。','Do not start if the bench slides, the bar presses on the abdomen or you lack a safe exit.'],
 ['在地垫上先练无负重臀桥。','Practise an unloaded floor bridge first.']);
glutes('kbsumo','kettlebell','regular',false,['壶铃宽距深蹲','Kettlebell sumo squat'],['壶铃相扑深蹲','壶铃宽站距深蹲'],
 ['臀大肌、股四头肌、大腿内收肌','Gluteus maximus, quadriceps and adductors'],
 ['双手握轻壶铃，垂在两腿间。双脚比肩略宽，脚尖自然向外。','Hold a light kettlebell with both hands between the thighs. Stand slightly wider than shoulder width, toes comfortably out.'],
 ['吸气，髋膝一起弯曲，壶铃垂直下降，膝盖跟着脚尖方向走。','Inhale and bend hips and knees together. Let the bell travel vertically as knees follow toes.'],
 ['呼气推地，髋膝一起伸展，站直时让壶铃保持安静。','Exhale to stand by extending the hips and knees together. Keep the bell still.'],
 ['不必让壶铃触地。背部开始弯曲就减小蹲幅。','The bell need not touch the floor. Shorten the squat before the back rounds.'],
 ['先放下壶铃，做徒手宽距浅蹲。','Put the bell down and try a shallow wide-stance squat.']);

const hamstrings=section('hamstrings');
hamstrings('seatedcurl','machine','new',false,['坐姿腿弯举','Seated leg curl'],['坐式腿弯举机','坐姿勾腿','坐姿腿后屈','坐姿屈腿'],
 ['大腿后侧肌群（腘绳肌）','Hamstrings'],
 ['膝盖侧面对准机器转轴。将大腿压垫固定在膝盖上方，滚垫靠小腿后侧、脚踝上方。','Align the knees with the pivot. Secure the thigh pad above the knees and place the roller behind the lower legs just above the ankles.'],
 ['靠稳椅背，呼气，脚跟向座椅下方勾回。','Sit back and exhale as you draw the heels under the seat.'],
 ['停一拍，吸气慢慢伸回小腿，回到膝盖微弯的位置。','Pause, then inhale and straighten the legs gradually, leaving a slight knee bend.'],
 ['别让臀部离座，也别用脚跟猛撞滚垫。','Keep the hips seated. Do not jerk the heels into the pad.'],
 ['减轻重量，或扶墙空手交替后勾腿。','Reduce the load or practise supported standing leg curls.']);
hamstrings('lyingcurl','machine','new',false,['俯卧腿弯举','Lying leg curl'],['俯卧腿弯举机','趴姿勾腿','俯卧屈腿','Prone leg curl'],
 ['大腿后侧肌群（腘绳肌）','Hamstrings'],
 ['俯卧握稳把手，髋部贴垫，双膝对准转轴。滚垫在小腿下段，避开脚跟。','Lie face down holding the handles. Keep the hips supported and knees aligned with the pivot. Set the roller low on the calves, off the heels.'],
 ['呼气，弯曲膝盖，脚跟向臀部靠近，髋部不抬起。','Exhale and bend the knees, bringing heels toward the hips without lifting the pelvis.'],
 ['吸气，控制滚垫缓缓下降，膝盖接近伸直时停。','Inhale and guide the roller down slowly, stopping just before the knees straighten.'],
 ['别靠拱腰把滚垫甩高。垫面压迫腹部时换坐姿。','Avoid arching to swing the roller higher. Switch to seated curls if the pad presses on the abdomen.'],
 ['用最轻档缩小弯曲幅度，或做仰卧脚跟压地。','Try the lowest setting over a shorter range, or use supine heel digs.']);
hamstrings('standingcurl','machine','new',true,['站姿单腿弯举机','Standing single-leg curl machine'],['站姿腿弯举','站姿单腿后勾','站姿勾腿机'],
 ['大腿后侧肌群（腘绳肌）','Hamstrings'],
 ['靠稳机器，握好把手。训练腿膝盖对准转轴，脚踝上方的小腿后侧贴滚垫。','Lean into the support and hold the grips. Align the working knee with the pivot and rest the back of the lower leg on the roller above the ankle.'],
 ['稳住大腿，呼气弯膝，让脚跟向后上方移动。','Keep the thigh still. Exhale and bend the knee so the heel travels up and back.'],
 ['吸气慢放至起点。待配重落稳，按机器说明换腿。','Inhale and lower to the start. Set the weight down before changing legs as instructed.'],
 ['不要把整条大腿往后甩，腰背保持稳定。','Avoid swinging the whole thigh back. Keep the trunk still.'],
 ['先离开机器，扶固定台面做无负重勾腿。','Step away from the machine and practise unweighted curls holding a counter.']);
hamstrings('barrdl','barbell','regular',false,['杠铃罗马尼亚硬拉','Barbell Romanian deadlift'],['杠铃RDL','罗马尼亚硬拉','RDL','Barbell RDL'],
 ['大腿后侧肌群、臀大肌','Hamstrings and gluteus maximus'],
 ['从合适高度的架上取轻杠，握距略宽于腿，杠在大腿前。站稳，膝盖微弯。','Take a light bar from a rack set at a suitable height. Grip just outside the thighs and stand tall with knees soft.'],
 ['吸气，臀部向后推，杠贴腿下降。大腿后侧开始拉紧、背部仍平稳时停。','Inhale and send the hips back. Keep the bar close to the legs and stop at hamstring tension while the spine remains neutral.'],
 ['呼气，脚掌压地，臀部向前回到站直位置。收好杠后再松手。','Exhale and press through the feet, bringing the hips forward to stand. Rack the bar securely before releasing it.'],
 ['不要弯腰追求杠铃触地，也不要站起后向后仰。','Do not round the back to touch the floor or lean back at the top.'],
 ['用徒手俯身挺髋练习把臀部送向身后的墙。','Practise an unloaded hip hinge by reaching the hips toward a wall behind you.']);
hamstrings('cablepull','cable','regular',false,['绳索胯下拉','Cable pull-through'],['绳索拉胯','绳索臀拉','龙门架胯下拉','Cable pull through'],
 ['大腿后侧肌群、臀大肌','Hamstrings and gluteus maximus'],
 ['长绳接低位滑轮。背对机器，绳从两腿间穿过，双手各握一端，向前小步走到绳刚好绷紧。','Attach a long rope low. Face away, hold one end in each hand between the legs and step forward until the cable is just taut.'],
 ['膝盖微弯，吸气向后送臀，双臂自然随绳向后移动，腰背平稳。','Soften the knees. Inhale and push the hips back, allowing straight arms to follow the rope between the legs.'],
 ['呼气，收臀站直。结束时握稳绳子，小步退回至配重落稳。','Exhale and extend the hips to stand. Finish by stepping back carefully until the stack settles, still holding the rope.'],
 ['不要用手臂把绳提向胸口。绳子磨腿或站不稳就停。','Do not lift the rope toward the chest. Stop if the cable rubs the legs or pulls you off balance.'],
 ['先做徒手俯身挺髋，再试最轻阻力。','Practise a bodyweight hinge before trying the lightest resistance.']);
hamstrings('dbleg','dumbbell','regular',true,['扶物单腿哑铃硬拉','Supported single-leg dumbbell deadlift'],['单手扶架单腿哑铃硬拉','哑铃单腿硬拉','单腿罗马尼亚硬拉','单腿RDL'],
 ['大腿后侧肌群、臀大肌、臀中肌','Hamstrings, gluteus maximus and gluteus medius'],
 ['支撑腿同侧手扶牢固台面，另一手拿轻哑铃。支撑膝微弯，另一脚向后点地。','Hold a sturdy counter on the standing-leg side. Carry a light dumbbell in the opposite hand. Soften the standing knee and tap the other toes behind you.'],
 ['吸气向后送臀，上身前倾，后腿随身体向后抬一点。哑铃靠近支撑腿。','Inhale and hinge forward as the free leg reaches slightly back. Keep the dumbbell close to the standing leg.'],
 ['呼气，支撑脚压地，缓慢站直。放稳哑铃，调换手脚再练。','Exhale and press through the standing foot to rise. Put the weight down before changing hands and legs.'],
 ['髋部别向外翻。失去平衡就让后脚尖落地。','Keep the pelvis square. Touch the rear toes down if balance falters.'],
 ['不拿哑铃，后脚尖全程点地，做前后脚俯身挺髋。','Drop the load and keep the back toes down for a kickstand hinge.']);

const calves=section('calves');
calves('calfpress','machine','new',false,['腿举机提踵','Seated leg press calf raise'],['坐姿腿举机提踵','坐姿蹬脚尖','腿推机练小腿','Calf press'],
 ['腓肠肌、比目鱼肌','Gastrocnemius and soleus'],
 ['仅用允许提踵、有专用防滑前掌托和限位的水平腿举机。设轻档，前脚掌完整踩稳，膝盖微弯。','Only use a horizontal press approved for calf raises with a dedicated non-slip foot support and stops. Set a light load, support the full balls of the feet and soften the knees.'],
 ['背和臀贴垫，呼气，前脚掌平稳向前推，脚跟随之抬起，膝盖角度不变。','Keep back and hips supported. Exhale and press through the balls of the feet, raising the heels without changing the knee angle.'],
 ['吸气，慢慢落跟回中立位，不强压脚踝。配重落稳再移脚。','Inhale and lower the heels slowly to neutral without forcing a stretch. Rest the weight before moving your feet.'],
 ['不要只用脚趾挂在踏板边，也不要用普通斜板腿举机代替。','Do not balance on your toes at the edge of a plate or substitute a standard angled sled.'],
 ['器械不合适就坐在稳固椅子上，两脚平放做提踵。','If the machine is unsuitable, sit on a stable chair with feet flat and lift both heels.']);
calves('calfmachine','machine','new',false,['坐姿提踵机','Seated calf raise machine'],['坐式提踵','坐姿练小腿','坐姿小腿机','坐姿踮脚机'],
 ['比目鱼肌、腓肠肌','Soleus and gastrocnemius'],
 ['坐稳，前脚掌完整踩在防滑脚托上，软垫压在大腿末端、膝盖上方。先熟悉锁扣。','Sit with the balls of both feet fully on the non-slip support. Position the pads on the thighs above the knees. Learn the latch first.'],
 ['轻抬脚跟，按说明解锁。呼气，脚跟均匀上抬，在舒适高度停一拍。','Lift the heels slightly to release the catch as instructed. Exhale and raise both heels evenly. Pause at a comfortable height.'],
 ['吸气缓慢落跟到舒适位置。结束时先扣回安全挡，再把大腿移出。','Inhale and lower slowly to a comfortable position. Re-engage the catch before sliding your thighs out.'],
 ['不要把软垫压在膝盖骨上，也别让脚踝向两边倒。','Keep pressure off the kneecaps. Avoid rolling the ankles outward.'],
 ['坐在椅上不加负重，练习慢抬慢落。','Practise slow seated heel raises on a chair without weight.']);
calves('standingcalf','machine','new',false,['站姿提踵机','Standing calf raise machine'],['站式提踵','器械踮脚','站姿练小腿','小腿训练机'],
 ['腓肠肌、比目鱼肌','Gastrocnemius and soleus'],
 ['把肩垫调整到合适高度。最轻档试做，双肩在垫下，前脚掌踩稳防滑台，握紧把手。','Adjust the shoulder pads and try the lowest setting. Stand under the pads with the balls of the feet secure on the non-slip block and hold the handles.'],
 ['膝盖微松，呼气同时抬脚跟，身体直线上升。','Keep the knees soft. Exhale and rise vertically by lifting both heels.'],
 ['吸气慢慢落跟，不追求深度。按说明让配重落稳后退出。','Inhale and lower without forcing extra depth. Park the load as instructed before stepping out.'],
 ['别耸肩硬扛，也别屈膝借力弹起。肩颈受压就换坐姿。','Do not shrug into the pads or bounce with the knees. Switch to seated raises if neck or shoulder pressure is uncomfortable.'],
 ['扶墙做站姿徒手提踵，两脚跟只抬一点。','Hold a wall for short, unweighted calf raises.']);
calves('smithcalf','smith','regular',false,['史密斯提踵','Smith machine calf raise'],['史密斯机站姿提踵','史密斯踮脚','Smith calf raise'],
 ['腓肠肌、比目鱼肌','Gastrocnemius and soleus'],
 ['请教练调好保护挡和挂钩，空杆放在上背肌肉上。双脚踩平地，不另垫杠铃片。','Have a trainer set the stops and hooks. Rest the empty bar on the upper back muscles. Stand on level flooring without loose plates underfoot.'],
 ['托稳杠并解锁，双膝略松。呼气，缓慢抬起双脚跟，保持身体在杆下。','Support the bar and unhook it. Soften the knees. Exhale and slowly lift the heels while staying under the bar.'],
 ['吸气，让脚跟轻触地面。练完挂牢双侧钩，检查稳固再退出。','Inhale and touch the heels gently to the floor. Secure both hooks and check the bar before stepping out.'],
 ['别踮到脚趾尖。空杆也难控制时换徒手练习。','Do not roll onto the tips of the toes. Switch to bodyweight if the empty bar is difficult to control.'],
 ['扶固定台面做无负重双脚提踵。','Use both feet and a fixed counter without load.']);
calves('dbone','dumbbell','regular',true,['单手哑铃单腿提踵','Single-leg dumbbell calf raise'],['单腿哑铃踮脚','单脚哑铃提踵','负重单腿提踵'],
 ['腓肠肌、比目鱼肌','Gastrocnemius and soleus'],
 ['训练腿同侧手提轻哑铃，另一手扶固定台面。在平地让另一脚略离地。','Hold a light dumbbell on the working side and a fixed counter with the other hand. On level ground, lift the free foot slightly.'],
 ['呼气，训练脚前掌内外均匀压地，缓慢抬起脚跟。','Exhale and press evenly through the ball of the working foot as the heel rises slowly.'],
 ['吸气，慢慢把脚跟落回地面。放稳哑铃后换手换脚。','Inhale and return the heel to the floor slowly. Set the weight down before switching sides.'],
 ['别斜着身体借力，也别用手把自己拉高。','Do not lean into the weight or pull yourself up with the supporting hand.'],
 ['放下哑铃，改双脚扶墙踮脚。','Remove the load and do supported two-leg raises.']);
calves('singlepresscalf','machine','regular',true,['腿举机单腿提踵','Single-leg press calf raise'],['坐姿腿举机单腿提踵','单脚蹬小腿','单腿腿推机提踵'],
 ['腓肠肌、比目鱼肌','Gastrocnemius and soleus'],
 ['仅在明确允许单腿提踵的水平机上，设好限位和轻阻力。训练脚前掌放稳专用托，另一脚放固定踏板。','Use only a horizontal machine approved for single-leg calf raises. Set stops and low resistance. Secure the working forefoot on its dedicated support and the other foot on a fixed rest.'],
 ['保持髋部贴垫、膝盖微松。呼气，用单脚前掌推开，抬跟停一拍。','Keep the hips supported and knee soft. Exhale, press through one forefoot and pause with the heel raised.'],
 ['吸气回到中立位。配重完全落稳后才换边。','Inhale back to neutral. Wait until the stack rests fully before switching feet.'],
 ['若脚掌打滑、膝盖反弓或髋部歪斜，立即安全放回配重。','Park the weight if the foot slips, knee hyperextends or hips twist.'],
 ['优先改坐姿徒手双脚提踵。','Switch to seated, unweighted two-leg heel raises.']);

const chest=section('chest');
chest('chestpress','machine','new',false,['坐姿推胸机','Seated chest press machine'],['器械推胸','坐姿胸推','固定器械卧推','Chest press'],
 ['胸大肌、肱三头肌、三角肌前束','Pectoralis major, triceps and front deltoids'],
 ['调座椅让把手对准胸部中间。双脚踩稳，肩背贴垫，手腕与前臂成直线。','Adjust the seat so the grips line up with mid-chest. Plant the feet, support the upper back and keep wrists straight.'],
 ['呼气向前推，肘部略低于肩，手臂将伸直时停。','Exhale and press forward with elbows below the shoulders. Stop just short of straight arms.'],
 ['吸气缓慢回收，肘部回到身体两侧，肩前不被拉扯。','Inhale and return slowly until the elbows are beside the torso, without strain at the front of the shoulders.'],
 ['不要抬肩或让腰背离开靠垫。','Avoid shrugging or arching away from the backrest.'],
 ['换更轻一档，或改靠墙俯卧撑。','Reduce the weight or do wall push-ups.']);
chest('pecdeck','machine','new',false,['蝴蝶机夹胸','Pec deck fly'],['器械夹胸','坐姿夹胸','蝴蝶机飞鸟','Machine chest fly'],
 ['胸大肌、三角肌前束','Pectoralis major and front deltoids'],
 ['把手调到胸高，起始位置在身体两侧。肩背贴垫，双肘稍弯。','Set the grips at chest height with the start position beside the torso. Support the back and soften the elbows.'],
 ['呼气，像抱一只大球，沿弧线把把手带到胸前。','Exhale and bring the handles together in an arc, as if hugging a large ball.'],
 ['吸气，保持肘部弯曲角度不变，慢慢打开到肩膀舒适处。','Inhale and reopen slowly without changing the elbow angle. Stop within a comfortable shoulder range.'],
 ['不要为了拉得更开让肘部落到背后，也别碰撞把手。','Do not force the elbows behind the torso or slam the handles together.'],
 ['把起始挡位调得靠前，或用胸前双掌对推。','Move the starting position forward or practise a standing palm press.']);
chest('inclinepress','machine','new',false,['上斜推胸机','Incline chest press machine'],['上斜器械推胸','上胸推举机','上斜胸推'],
 ['胸大肌上部、三角肌前束、肱三头肌','Upper pectorals, front deltoids and triceps'],
 ['坐稳后让把手对准上胸，肩背贴斜垫。握稳把手，手肘稍低于肩膀。','Adjust the handles to upper chest height and rest against the inclined pad. Keep the elbows slightly below the shoulders.'],
 ['呼气，沿机器轨道斜向前上方推，把手始终与前臂对齐。','Exhale and follow the machine path up and forward, keeping the wrists stacked over the forearms.'],
 ['吸气，缓缓回到上胸两侧，肘部不向身后过度伸展。','Inhale and return to either side of the upper chest without drawing the elbows far behind you.'],
 ['若头部向前探或下背拱起，减轻重量并重调座椅。','If the head juts forward or the back arches, reduce the load and reset the seat.'],
 ['改轻档水平推胸，先熟悉平稳推回的节奏。','Use a light horizontal chest press to practise a steady press and return.']);
chest('dbbench','bench','regular',false,['平板哑铃卧推','Flat dumbbell bench press'],['哑铃卧推','哑铃平板推胸','平凳哑铃推胸'],
 ['胸大肌、肱三头肌、三角肌前束','Pectoralis major, triceps and front deltoids'],
 ['用固定平凳及轻哑铃，必要时请同伴递送。躺稳，双脚踩地，哑铃在胸两侧，前臂竖直。','Use a stable flat bench and light dumbbells. Ask for a handoff if needed. Lie back, plant the feet and hold the weights beside the chest with vertical forearms.'],
 ['呼气把哑铃推到胸部上方，手腕平直，两只哑铃不用相碰。','Exhale and press over the chest. Keep wrists straight and leave space between the weights.'],
 ['吸气，肘部斜向下放，降到肩前舒适的位置。结束请同伴接稳，或安全收回大腿再坐起。','Inhale and lower with the elbows angled in. Stop before shoulder strain. Have a spotter take the weights or guide them securely to the thighs as you sit up.'],
 ['不要把手肘完全张向两旁，或从凳边丢下哑铃。','Avoid flaring the elbows straight out or dropping the weights beside the bench.'],
 ['不用训练凳，换轻哑铃做地板卧推。','Use lighter dumbbells for a floor press without a bench.']);
chest('benchpress','barbell','regular',false,['杠铃卧推','Barbell bench press'],['平板杠铃卧推','杠铃平推','平板卧推'],
 ['胸大肌、肱三头肌、三角肌前束','Pectoralis major, triceps and front deltoids'],
 ['使用带保护杆的卧推架。请熟悉卧推的同伴保护，先空杆试限位。脚踩稳、臀背贴凳，拇指环握杠铃。','Use a bench rack with safety arms and a competent spotter. Test the stops with an empty bar. Plant both feet, support hips and upper back and wrap thumbs around the bar.'],
 ['在保护下出杠至胸部上方。吸气，控制杠铃落向胸部中下方，手腕在肘部上方。','With assistance, unrack over the chest. Inhale and lower under control toward the mid-to-lower chest, wrists above elbows.'],
 ['呼气平稳推回，练完请同伴协助回架。确认两边挂稳再松手。','Exhale and press up smoothly. Have the spotter help re-rack and check both sides before letting go.'],
 ['不弹胸、不压向颈部。没有保护条件或不会回架就换动作。','Never bounce off the chest or lower toward the neck. Choose another lift without suitable protection and a safe re-rack.'],
 ['先用坐姿推胸机，熟悉肩背稳定和手腕位置。','Try a seated chest press to practise stable shoulders and neutral wrists.']);
chest('cablefly','cable','regular',false,['龙门架夹胸','Cable crossover fly'],['站姿绳索夹胸','Standing cable chest fly','绳索飞鸟','拉力器夹胸','Cable crossover'],
 ['胸大肌、三角肌前束','Pectoralis major and front deltoids'],
 ['双侧滑轮同高，接近胸部。选轻阻力，一手一柄，双脚前后站稳，双肘微弯。','Set both pulleys near chest height. Choose light resistance, take one handle per hand and use a staggered stance with soft elbows.'],
 ['呼气，手臂像抱球一样从两侧向胸前合拢。','Exhale and sweep the arms together in front of the chest as if hugging a ball.'],
 ['吸气慢慢打开，肘部到身体两侧即停。结束时靠近滑轮，配重落下再松手。','Inhale and open to the sides of the torso. Finish by moving toward the pulleys and resting the stacks before releasing the grips.'],
 ['不要前冲借力，也不要用双肩硬拉过大的后伸幅度。','Do not lunge forward or stretch the shoulders far behind the body.'],
 ['改用有靠背的蝴蝶机，小幅合拢。','Use a supported pec deck over a smaller arc.']);

const back=section('back');
back('pulldown','machine','new',false,['高位下拉','Lat pulldown'],['坐姿高位下拉','背阔肌下拉','高拉背机','宽握下拉','Lat pull down'],
 ['背阔肌、大圆肌、肱二头肌','Latissimus dorsi, teres major and biceps'],
 ['调好大腿压垫，双脚踩地。正握横杆，双手略宽于肩，胸口微抬。','Secure the thigh pad and plant both feet. Take an overhand grip a little wider than the shoulders and lift the chest slightly.'],
 ['呼气，双肘往下拉向身体两侧，让横杆靠近上胸，不必碰到。','Exhale and drive both elbows down beside your ribs, bringing the bar toward the upper chest without forcing contact.'],
 ['吸气，缓慢伸臂回到头顶，肩膀自然上移，配重不撞击。','Inhale and reach overhead slowly. Let the shoulders rise naturally without allowing the stack to slam.'],
 ['横杆始终在头前，不拉向后颈，也不大幅后仰。','Keep the bar in front of the head. Never pull behind the neck or lean far back.'],
 ['减轻配重，或俯卧空手做向后拉肘。','Lighten the stack or try a prone elbow pull without resistance.']);
back('machinerow','machine','new',false,['坐姿划船机（胸托）','Chest-supported machine row'],['坐姿划船机','器械划船','胸托划船','坐姿拉背机','Seated row machine'],
 ['背阔肌、菱形肌、斜方肌中部','Latissimus dorsi, rhomboids and middle trapezius'],
 ['调座椅让胸口贴稳胸垫，把手约在下胸高度。双脚踩稳，手臂向前伸。','Set the seat so the chest rests on the pad and handles sit near the lower chest. Plant the feet and reach forward.'],
 ['呼气，双肘沿身体两侧向后拉，把手带到肋骨旁。','Exhale and draw both elbows back beside the body, bringing the handles toward the ribs.'],
 ['吸气，慢慢把手臂伸回，胸口始终不离垫。','Inhale and extend the arms gradually, keeping the chest supported.'],
 ['别用身体向后仰带动把手。双肩放松，不耸到耳边。','Do not pull by leaning away from the pad. Keep the shoulders away from the ears.'],
 ['先用最轻配重，只做小幅夹背。','Start at the lightest load with a small shoulder-blade squeeze.']);
back('cablerow','cable','new',false,['坐姿绳索划船','Seated cable row'],['坐姿拉力器划船','低位划船','窄握划船','龙门架坐姿划船'],
 ['背阔肌、菱形肌、肱二头肌','Latissimus dorsi, rhomboids and biceps'],
 ['在低位划船站坐好，双脚抵稳脚托，膝微屈。双手握窄柄，背部自然伸直。','Sit at a low-row station. Brace both feet on the supports, soften the knees and hold a close-grip handle with a neutral back.'],
 ['呼气，让肘部沿肋骨向后滑，把手拉近上腹部，停一拍。','Exhale and slide the elbows past the ribs, drawing the handle toward the upper abdomen. Pause briefly.'],
 ['吸气，手臂慢慢伸长，肩胛骨自然向前，身体不随绳子前倒。','Inhale and reach out slowly. Allow the shoulder blades to glide forward without folding the torso.'],
 ['不要前后摇晃或过度挺腰来拉更重的配重。','Avoid rocking or overextending the lower back to pull a heavier stack.'],
 ['改用带胸垫的坐姿划船机。','Switch to a chest-supported machine row.']);
back('assistpull','machine','regular',false,['辅助引体向上机','Machine-assisted pull-up'],['助力引体向上','辅助引体','引体向上辅助机','Assisted chin-up machine'],
 ['背阔肌、肱二头肌、斜方肌下部','Latissimus dorsi, biceps and lower trapezius'],
 ['按图示选择足够助力，常见机型配重越大助力越多。握稳把手，按说明逐膝登上移动垫。','Choose ample assistance using the diagram. On many models more weight means more help. Hold both grips and mount the moving pad one knee at a time as shown.'],
 ['呼气，让手肘朝下，胸口向把手方向上移，颈部保持自然。','Exhale and pull the elbows down, lifting the chest toward the handles with a neutral neck.'],
 ['吸气有控制地下降。结束时握稳扶手，逐脚踩回固定台阶，控制跪垫回升。','Inhale and descend under control. Keep hold of the grips as you step onto the fixed steps and guide the pad back up.'],
 ['不要跳上跪垫或突然离垫。身体摇摆时增加助力。','Never jump onto the pad or step off abruptly. Increase assistance if you swing.'],
 ['不会安全上下设备时改做高位下拉。','Choose lat pulldowns if mounting or dismounting feels uncertain.']);
back('straightpull','cable','regular',false,['绳索直臂下拉','Straight-arm cable pulldown'],['直臂下压','龙门架直臂下拉','直臂下拉'],
 ['背阔肌、大圆肌','Latissimus dorsi and teres major'],
 ['滑轮设在高位，握好直杆或绳端，后退半步，屈髋略前倾，手肘微弯。','Set a high pulley. Hold a bar or rope, step back slightly, hinge forward and keep a soft bend at the elbows.'],
 ['呼气，手臂沿弧线压向大腿，肘部角度基本不变。','Exhale and sweep the arms down toward the thighs, keeping the elbow angle almost unchanged.'],
 ['吸气慢慢回到肩部舒适的高度，腰背保持原位。','Inhale and reverse the arc to a comfortable shoulder height without moving the lower back.'],
 ['别弯肘做成手臂下压，也别借上身下沉带动重量。','Avoid turning it into a bent-elbow pushdown or dropping your torso to shift the load.'],
 ['减轻阻力，让手臂从胸前较低的位置开始。','Reduce resistance and start with the hands lower in front of the chest.']);
back('barrow','barbell','regular',false,['杠铃俯身划船','Bent-over barbell row'],['俯身杠铃划船','杠铃划船','正握杠铃划船'],
 ['背阔肌、菱形肌、斜方肌中部、竖脊肌','Latissimus dorsi, rhomboids, middle trapezius and spinal erectors'],
 ['从架上取轻杠，双手正握略宽于肩。膝微弯，臀部后移，上身前倾，背部保持自然。','Take a light bar from a rack with an overhand grip just outside shoulder width. Soften the knees and hinge forward with a neutral spine.'],
 ['呼气，双肘向后拉，让杠铃靠近上腹部，躯干角度不变。','Exhale and draw the elbows back to pull the bar toward the upper abdomen without changing the torso angle.'],
 ['吸气，缓缓放回双臂垂直的位置。全组结束站直后把杠放回架上。','Inhale and lower the bar until the arms hang down. Finish the set by standing tall and re-racking.'],
 ['腰背开始弯曲或每次都要起身借力时，先放回杠铃。','Re-rack if the back starts to round or the torso rises to propel each rep.'],
 ['改用胸托划船机，减轻腰背维持姿势的负担。','Use a chest-supported row to reduce demands on the lower back.']);

const shoulders=section('shoulders');
shoulders('machineohp','machine','new',false,['坐姿推肩机','Machine shoulder press'],['推肩机','器械肩推','坐姿推举机','肩部推举'],
 ['三角肌前束和中束、肱三头肌','Front and lateral deltoids, triceps'],
 ['调座高，让把手约在肩膀两侧。背靠垫、双脚踩稳，手腕对着前臂，肘部稍向前。','Adjust the seat so the grips are near shoulder height. Sit back, plant the feet and keep wrists over forearms with elbows slightly forward.'],
 ['呼气，沿轨道平稳向上推，在能稳住腰背的高度停下。','Exhale and press along the guide path, stopping where you can keep the back supported.'],
 ['吸气，缓缓降到起点，不把手肘压到身后。','Inhale and return slowly without forcing the elbows behind the body.'],
 ['不要挺腰借力。肩前夹痛时停止，不强行推过头顶。','Avoid arching to lift. Stop if the shoulder pinches rather than forcing an overhead reach.'],
 ['改为坐姿徒手上举，只到舒适高度。','Practise a seated overhead reach without resistance in a comfortable range.']);
shoulders('machinelateral','machine','new',false,['坐姿侧平举机','Machine lateral raise'],['侧平举机','器械侧平举','肩外展机','肩部侧举'],
 ['三角肌中束、冈上肌','Lateral deltoids and supraspinatus'],
 ['按图示调座椅，转轴接近肩关节，外侧软垫贴上臂靠近肘部的位置。','Adjust the seat as shown so the pivot is near the shoulder joint and pads rest on the outer upper arms just above the elbows.'],
 ['呼气，双肘带着软垫向两侧抬起，最多到肩高。','Exhale and guide the pads out to the sides with your elbows. Stop at or below shoulder height.'],
 ['吸气，控制软垫慢慢靠回身体两侧。','Inhale and slowly guide the pads back to your sides.'],
 ['不要先耸肩再抬手臂。前臂不用用力顶住把手。','Avoid leading with a shrug or pushing hard against the grips with your forearms.'],
 ['减轻阻力，或空手斜向前抬臂。','Reduce the load or raise empty hands slightly forward of the sides.']);
shoulders('reversepec','machine','new',false,['反向蝴蝶机飞鸟','Reverse pec deck fly'],['蝴蝶机反向飞鸟','反向夹胸','器械反向飞鸟','后束飞鸟','Machine reverse fly'],
 ['三角肌后束、菱形肌、斜方肌中部','Rear deltoids, rhomboids and middle trapezius'],
 ['切换到反向飞鸟挡，面对靠垫坐稳。胸口贴垫，双手前伸握柄，手肘略弯。','Choose the reverse-fly setting and sit facing the pad. Support the chest and reach forward to grip the handles with soft elbows.'],
 ['呼气，双臂向两侧打开，到上臂接近身体两侧平面为止。','Exhale and open both arms out to the sides until the upper arms roughly align with the torso.'],
 ['吸气，保持肘部角度，缓慢将把手送回胸前。','Inhale and bring the handles forward slowly without changing the bend in your elbows.'],
 ['不要挺胸离垫、甩手或把手肘拉到背后。','Keep the chest on the pad. Avoid swinging the hands or pulling the elbows behind the back.'],
 ['用最轻档做半程，或改站姿夹背。','Try a half-range rep at the lightest setting, or practise standing shoulder-blade squeezes.']);
shoulders('cablelateral','cable','regular',true,['单臂绳索侧平举','Single-arm cable lateral raise'],['龙门架侧平举','单手绳索侧平举','单臂侧平举'],
 ['三角肌中束、冈上肌','Lateral deltoid and supraspinatus'],
 ['侧对低位滑轮，用离机器较远的手握单柄。绳在身前，另一手扶固定架，双脚站稳。','Stand side-on to a low pulley. Take the handle in the far hand, cable in front, and steady yourself on the fixed frame with the near hand.'],
 ['手肘微弯，呼气，把手臂向侧前方抬起，不高过肩。','Keep a soft elbow. Exhale and raise the arm out and slightly forward, no higher than the shoulder.'],
 ['吸气控制回程，手停在大腿前。配重落稳后转身换手。','Inhale and lower toward the front of the thigh. Rest the stack before turning to repeat on the other side.'],
 ['不要靠侧歪身体或猛甩手腕拉起配重。','Avoid leaning sideways or flicking the wrist to start the lift.'],
 ['先做徒手斜前方抬臂，练稳躯干。','Practise a bodyweight scaption raise with a still torso.']);
shoulders('facepull','cable','regular',false,['绳索面拉','Cable face pull'],['龙门架面拉','绳索拉脸','面拉','Rope face pull'],
 ['三角肌后束、肩外旋肌群、斜方肌中部','Rear deltoids, shoulder external rotators and middle trapezius'],
 ['将长绳扣在眼睛高度，检查连接扣已闭合。双手握绳端，后退至绳子微紧，前后脚站稳。','Attach a rope at eye level and check the clip is closed. Hold both ends, step back until the cable is just taut and stagger the feet.'],
 ['呼气，向脸两侧拉开绳端，肘部略低于肩，双手停在耳朵前方。','Exhale and draw the rope ends apart toward either side of the face, elbows just below the shoulders and hands stopping in front of the ears.'],
 ['吸气，手臂向前缓慢伸回。身体站稳后才让配重落下。','Inhale and reach the arms forward slowly. Maintain your footing as you lower the stack.'],
 ['连接扣不能撞向脸部。不要后仰或强行把手扭到身后。','Keep the clip away from the face. Do not lean back or force the hands behind the head.'],
 ['减轻配重，改为从胸高位置向两侧轻拉。','Lower the load and try a gentle outward pull at chest height.']);
shoulders('dbfront','dumbbell','regular',false,['双哑铃前平举','Two-dumbbell front raise'],['哑铃前平举','双臂哑铃前举','哑铃前举'],
 ['三角肌前束、胸大肌上部','Front deltoids and upper pectorals'],
 ['两手各提轻哑铃放在大腿前，掌心相对。双膝微弯，腹部轻收。','Hold light dumbbells in front of the thighs with palms facing in. Soften the knees and gently brace the trunk.'],
 ['呼气，双臂同时向前抬，手肘留一点弯曲，最高到肩水平。','Exhale and raise both arms forward together, elbows slightly bent. Stop at or below shoulder height.'],
 ['吸气，用两秒把哑铃缓慢放回大腿前方。','Inhale and take two seconds to lower the weights in front of the thighs.'],
 ['避免后仰甩起哑铃或耸肩追求高度。','Avoid swinging backward or shrugging to lift higher.'],
 ['先放下哑铃，交替抬起空手。','Set the weights down and alternate unweighted arm raises.']);

const arms=section('arms');
arms('preachercurl','machine','new',false,['坐姿弯举机','Machine preacher curl'],['弯举机','牧师凳弯举机','二头弯举机','器械二头弯举','托臂弯举'],
 ['肱二头肌、肱肌','Biceps and brachialis'],
 ['调整座椅让上臂贴托垫，肘关节对准转轴。握稳把手，手腕保持平直。','Adjust the seat until the upper arms rest on the pad and the elbows line up with the pivot. Grip the handles with straight wrists.'],
 ['呼气弯肘，前臂带动把手向肩膀靠近，上臂不离开托垫。','Exhale and bend the elbows, bringing the grips toward the shoulders while keeping the upper arms supported.'],
 ['吸气慢放，肘部将要完全伸直时停下。','Inhale and lower gradually, stopping just short of straight elbows.'],
 ['不要让重量在最低点猛拉手肘，也不要靠卷手腕提起把手。','Do not let the load yank the elbows at the bottom or curl the wrists to lift the handles.'],
 ['改最轻重量和较短行程，或练双手对抗弯举。','Try the lowest load over a shorter range, or use a self-resisted curl.']);
arms('tricepmachine','machine','new',false,['坐姿臂屈伸机','Seated dip machine'],['器械臂屈伸','坐姿下压机','三头下压机','双杠下压机','Machine triceps press'],
 ['肱三头肌，胸大肌和三角肌前束辅助','Triceps, assisted by pectorals and front deltoids'],
 ['背靠垫坐稳，按机型固定大腿。握住身体两侧的下压把手，肘部向后，肩膀放松。','Sit against the backrest and secure the thigh support if present. Grip the dip handles beside the body, elbows pointing back and shoulders relaxed.'],
 ['呼气，向下推把手，肘部接近伸直就停，臀部压稳座椅。','Exhale and press the handles down until the elbows are nearly straight. Keep the hips on the seat.'],
 ['吸气，慢慢屈肘，让把手回到身体两侧，前肩不受拉扯。','Inhale and bend the elbows slowly. Stop the handles beside the torso before the front of the shoulders feels stretched.'],
 ['不要用整个上身压把手，或让手肘过度向后移。','Avoid leaning your whole body onto the handles or forcing the elbows far behind the torso.'],
 ['改为轻阻力绳索下压，肘部只在身侧活动。','Use a light cable pushdown with the elbows beside the torso.']);
arms('ropepush','cable','new',false,['绳索下压','Rope triceps pushdown'],['绳索臂屈伸','高位绳索下压','三头下压','绳索三头下压','Tricep pushdown'],
 ['肱三头肌','Triceps'],
 ['绳把接高位滑轮。面对器械，双手各握一端，手肘贴近腰侧，前臂大致水平。','Attach a rope high. Face the pulley, hold one end in each hand and keep the elbows by the waist with forearms roughly level.'],
 ['呼气，伸肘把绳端压向两侧大腿，接近伸直时轻轻分开双手。','Exhale and extend the elbows toward the thighs, separating the rope ends gently near the bottom.'],
 ['吸气，慢慢屈肘回到前臂接近水平的位置。','Inhale and bend the elbows gradually until the forearms are near horizontal.'],
 ['上臂别前后甩，也不要把身体重量压在绳子上。','Keep the upper arms still and avoid leaning your weight onto the rope.'],
 ['减轻一档，或不接滑轮做双手对抗伸臂。','Lower the weight or practise self-resisted elbow extensions.']);
arms('cablecurl','cable','regular',false,['低位直杆弯举','Low cable bar curl'],['绳索弯举','龙门架直杆弯举','低位弯举','直杆二头弯举'],
 ['肱二头肌、肱肌','Biceps and brachialis'],
 ['直杆接低位滑轮，掌心向上，握距约肩宽。站稳，肘部靠近身体两侧。','Attach a straight bar to the low pulley. Take a shoulder-width underhand grip and stand tall with elbows beside the torso.'],
 ['呼气，把直杆向胸前弯举，肩膀保持放松。','Exhale and curl the bar toward the chest, keeping the shoulders relaxed.'],
 ['吸气，慢慢伸肘把杆放回大腿前，手腕与前臂保持一线。','Inhale and lower toward the thighs, keeping the wrists aligned with the forearms.'],
 ['不要把上臂向前抬，也不要用腰后仰摆动。','Avoid driving the upper arms forward or swinging the back.'],
 ['直杆让腕部别扭时，换可自由转动的单柄并降低阻力。','If the bar strains the wrists, switch to a light rotating single handle.']);
arms('barcurl','barbell','regular',false,['曲杆弯举','EZ-bar curl'],['曲杠弯举','EZ杠弯举','杠铃二头弯举','EZ bar biceps curl'],
 ['肱二头肌、肱肌、肱桡肌','Biceps, brachialis and brachioradialis'],
 ['选轻曲杆，双手对称握在斜把处，掌心斜向上。双脚分开站稳，手肘靠近腰侧。','Use a light EZ bar. Hold matching angled sections with palms turned partly upward. Plant the feet and keep elbows by your sides.'],
 ['呼气，双肘同时弯曲，把曲杆举向胸前。','Exhale and bend both elbows together, bringing the bar toward the chest.'],
 ['吸气，保持肘部位置，缓缓放回大腿前方。','Inhale and return the bar toward the thighs while holding the elbow position.'],
 ['别用髋部前顶或弯折手腕把杆甩高。','Avoid driving the hips forward or bending the wrists to swing the bar up.'],
 ['若空曲杆也重，改两只轻哑铃做锤式弯举。','If the empty bar is too heavy, use two light dumbbells for hammer curls.']);
arms('dbconcentration','dumbbell','regular',true,['坐姿哑铃集中弯举','Seated concentration curl'],['哑铃集中弯举','坐姿单臂弯举','哑铃托臂弯举','专注弯举'],
 ['肱二头肌、肱肌','Biceps and brachialis'],
 ['坐在稳固、不带轮子的椅子上，双脚分开。略前倾，一手握轻哑铃，上臂后侧靠同侧大腿内侧。','Sit on a sturdy chair without wheels and spread the feet. Hinge forward slightly. Rest the back of the working upper arm against the inner thigh while holding a light dumbbell.'],
 ['呼气，掌心向上，平稳弯肘把哑铃带向肩前。','Exhale and curl the dumbbell toward the shoulder with the palm up.'],
 ['吸气，慢慢放下到肘部微弯。放稳哑铃后换手。','Inhale and lower to a soft elbow. Put the dumbbell down safely before switching arms.'],
 ['大腿不向上顶手臂，躯干别跟着转动。','Do not push the arm up with the thigh or twist the torso.'],
 ['拿更轻的哑铃，或用另一只手提供少量阻力。','Choose a lighter dumbbell or provide gentle resistance with the opposite hand.']);

const core=section('core');
core('abmachine','machine','new',false,['坐姿卷腹机','Seated abdominal crunch machine'],['器械卷腹','腹肌训练机','坐姿收腹机','Ab crunch machine'],
 ['腹直肌、腹斜肌','Rectus abdominis and obliques'],
 ['按机器图示调座椅和胸垫，双脚放稳。轻握把手，背部得到支撑，颈部放松。','Follow the diagram to set the seat and chest pad. Plant the feet, hold the grips lightly and start with a supported back and relaxed neck.'],
 ['呼气，收紧腹部，让下方肋骨向骨盆靠近，小幅卷起身体。','Exhale and draw the lower ribs toward the pelvis in a small controlled curl.'],
 ['吸气抵住回拉，慢慢回到起点，不向后过伸腰部。','Inhale and resist the return, stopping at the starting position without arching backward.'],
 ['不要用手臂拉把手或把下巴压向胸口。','Avoid pulling on the handles or pressing the chin into the chest.'],
 ['改最轻阻力，或仰卧屈膝做脚跟前滑。','Use the lowest resistance or try supine heel slides.']);
core('pallof','cable','new',true,['站姿绳索抗旋转推','Standing cable Pallof press'],['帕洛夫推','抗旋转推举','绳索抗旋转','Pallof press','帕罗夫推'],
 ['腹斜肌、腹横肌、臀中肌','Obliques, transversus abdominis and gluteus medius'],
 ['滑轮调到胸高。侧对机器，双手把单柄握在胸前，双脚略宽于髋，小步侧移到绳刚绷紧。','Set the pulley at chest height. Stand sideways with feet just wider than the hips. Hold one handle at the chest with both hands and step out until the cable is taut.'],
 ['呼气，把手向正前方推一小段，保持胸口、骨盆和膝盖朝前，停一拍。','Exhale and press a short way straight ahead. Pause with the chest, hips and knees facing forward.'],
 ['吸气收回胸前。走回滑轮旁放稳配重，再转身用另一侧对着机器。','Inhale and return to the chest. Step in to rest the stack before turning the other side toward the pulley.'],
 ['身体不跟着绳索转动。若被拉歪，靠近机器并调轻阻力。','Resist turning toward the cable. If pulled off-centre, move closer and reduce the load.'],
 ['双手只离胸口几厘米，或改仰卧单膝向外打开。','Press only a few centimetres, or try a bent-knee fallout on a mat.']);
core('cablecrunch','cable','regular',false,['跪姿绳索卷腹','Kneeling cable crunch'],['高位绳索卷腹','龙门架卷腹','跪姿下拉卷腹'],
 ['腹直肌、腹斜肌','Rectus abdominis and obliques'],
 ['绳把扣好高位滑轮，面对机器在软垫上跪稳。双手在额头两侧握住绳端，绳子不绕颈。','Attach a rope high and kneel facing the pulley on a padded surface. Hold the rope ends beside the forehead, never around the neck.'],
 ['髋部基本不动，呼气把下方肋骨向骨盆卷近，手臂只负责稳住绳把。','Keep the hips nearly still. Exhale to curl the lower ribs toward the pelvis while the hands simply secure the rope.'],
 ['吸气慢慢展开躯干到起点，配重落稳后再放开绳把。','Inhale and slowly uncurl to the start. Rest the stack before releasing the rope.'],
 ['不要把臀部坐到脚跟上，也别用双手往下扯头。','Do not sit back onto the heels or pull down on the head with the hands.'],
 ['若跪姿不舒服，换坐姿卷腹机最轻档。','If kneeling is uncomfortable, use a seated crunch machine at its lowest setting.']);
core('chairraise','station','regular',false,['支撑架屈膝举腿','Captain’s chair knee raise'],['罗马椅支撑抬膝','罗马椅举腿','船长椅抬膝','双杠支撑提膝','Vertical knee raise'],
 ['腹直肌、髂腰肌、腹斜肌','Rectus abdominis, hip flexors and obliques'],
 ['选择带靠背和前臂垫的举腿架，踩固定踏步就位。前臂均匀压垫，握稳把手，肩膀远离耳朵。','Use a knee-raise station with a back pad and forearm supports. Mount from the fixed steps. Press evenly through both forearms, hold the grips and keep shoulders down.'],
 ['背部靠稳，呼气屈膝上抬。末段骨盆轻轻向后倾，像把尾骨向前卷起一小点。','Support the back, exhale and raise bent knees. Finish with a slight backward pelvic tilt, curling the tailbone gently forward.'],
 ['吸气缓慢落腿，躯干稳定后再重复。结束时双脚踩稳固定踏步再松手。','Inhale and lower slowly. Settle the body before repeating. Return both feet to the fixed steps before releasing the grips.'],
 ['不要摆腿借力或耸肩悬挂。这里使用举腿支撑架，不使用俯卧背伸凳。','Avoid swinging or hanging from shrugged shoulders. Use a supported knee-raise station, not a back-extension bench.'],
 ['改仰卧屈膝，双脚轮流轻轻离地。','Lie on a mat with knees bent and lift one foot slightly at a time.']);
core('ballcrunch','ball','new',false,['健身球卷腹','Stability ball crunch'],['瑜伽球卷腹','瑞士球卷腹','平衡球卷腹','Swiss ball crunch'],
 ['腹直肌、腹斜肌','Rectus abdominis and obliques'],
 ['选择完好、尺寸合适的防爆球，在防滑地面靠墙限位。请同伴稳球，坐好后再向前小步走至腰背有支撑，双脚分开踩实。','Use an intact, appropriately sized anti-burst ball on a non-slip floor with a wall limiting roll. With a helper, sit securely, then walk forward in small steps until the lower back is supported and both feet are planted wide.'],
 ['双臂交叉放胸前，呼气收腹，肩背只抬起一小段，球保持不动。','Cross arms over the chest. Exhale and curl the shoulders up a short way while keeping the ball still.'],
 ['吸气慢慢回到背部受支撑的位置，不向后过伸。结束时请同伴稳球再坐起。','Inhale and return to a supported back without extending past neutral. Have your helper steady the ball as you sit up.'],
 ['如果球滑动、双脚不稳或身边没人协助，改在垫上练习。','Switch to the mat if the ball rolls, your feet slip or no helper is available.'],
 ['仰卧屈膝，双脚踩垫，做小幅脚跟前滑。','Lie on a mat with knees bent and feet planted for short heel slides.']);
core('dbside','dumbbell','regular',true,['单手哑铃体侧屈','Single-dumbbell side bend'],['哑铃侧屈','哑铃体侧弯','负重侧弯','单手哑铃侧弯'],
 ['腹斜肌、腰方肌，竖脊肌协助稳定','Obliques and quadratus lumborum, with spinal erectors stabilising'],
 ['一手提很轻的哑铃，另一手放在髋部。双脚与髋同宽，身体正对前方。','Hold one very light dumbbell and place the other hand on the hip. Set the feet hip-width apart and face forward.'],
 ['吸气，向持铃侧缓缓侧弯一小段。哑铃沿腿外侧下移，另一侧腰腹控制下降。','Inhale and bend slightly toward the weight. Slide the dumbbell down the outer thigh while the opposite side of the trunk controls the descent.'],
 ['呼气，用对侧腰腹发力回到正中。放稳哑铃再换手。','Exhale and use the opposite side of the trunk to return to upright. Set the dumbbell down before changing hands.'],
 ['髋部不往旁边顶，不扭腰、不追求手碰膝盖。','Avoid shifting the hips, twisting or trying to reach the knee with the hand.'],
 ['不拿重量，手指沿裤缝只下滑几厘米。','Use no weight and slide the fingertips just a few centimetres down the seam of the trousers.']);

chest('dbfly','bench','regular',false,['平板哑铃飞鸟','Flat bench dumbbell fly'],['哑铃夹胸','平凳飞鸟','仰卧哑铃飞鸟','哑铃飞鸟夹胸','Dumbbell fly','Dumbbell chest fly'],
 ['胸大肌、三角肌前束','Pectoralis major and front deltoids'],
 ['选轻哑铃，仰卧在稳固平凳上，脚踩实。请同伴协助递铃，掌心相对，铃在胸上方。肘微弯，慢慢向两侧打开至舒适位置。','Use light dumbbells on a stable flat bench with feet planted. Ask for a handoff. Start over the chest, palms inward. Soften the elbows and open the arms slowly within a comfortable range.'],
 ['呼气，双臂沿原弧线向上合拢，像抱住一棵树，哑铃停在胸口上方，保持间距。','Exhale and sweep both arms up in a hugging arc. Stop over your chest with a gap between the weights.'],
 ['吸气，保持肘部角度，沿弧线缓慢打开，上臂到躯干高度或更早就停。结束时先回到上方，请同伴接稳。','Inhale and reopen in a slow arc with a steady elbow angle. Stop at torso level or sooner. Finish over the chest and ask a spotter to take the weights.'],
 ['别把手肘降到凳面以下，也不要把动作做成屈肘推举。','Avoid dropping your elbows below the bench or bending them into a press.'],
 ['先减重并缩小打开的幅度，或选带靠背的蝴蝶机。','Use lighter weights and a shorter arc, or use a supported pec deck.']);
