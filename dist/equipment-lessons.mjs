// Original bilingual coaching for the variants named below. Machine designs differ.
// Follow the model's placard for catches, mounting and dismounting. Muscle regions
// represent selected targets and helpers, not measured recruitment or calorie use.
// Manufacturer setup and movement references:
// https://www.lifefitness.com/en-gb/catalog/strength-training/selectorized/axiom-series-hip-abductor-adductor
// https://www.lifefitness.com/en-us/catalog/strength-training/plate-loaded/plate-loaded-iso-lateral-chest-back
// https://shop.lifefitness.com/products/hammer-strength-select-assist-dip-chin
// https://www.panattasport.com/en/freeweight-one/pullover-machine/
// https://www.roguefitness.com/theindex/gear-how-tos/the-rogue-rhino-monster-belt-squat
// https://www.roguefitness.com/gb/theindex/movement-library/landmine-training-for-power-balance-and-core-strength
// https://www.trxtraining.com/blogs/news/trx-soccer-workout
// https://support.lifefitness.com/hc/en-us/articles/42814055083031-Life-Fitness-Atmos-Treadmill-How-to-Use-the-Emergency-Stop-and-Prevent-Child-Use
// https://www.lifefitness.com/en-us/catalog/cardio/stair-climbers-stepper-machines/powermill-climber
// https://spinning.com/pages/getting-started/spinning-program-faqs
// https://assaultfitness.com/bikes/assault-bike-pro-x/
// https://static.precor.com/precor-at-home/legacy/305379-101_UBK_600_Getting_Started_Guide_010119_ENU.pdf
// https://static.precor.com/precor-at-home/legacy/304383-101_rev_A_EFX_700_Line_Getting_Started_Guide_090816_ENU.pdf
// https://www.concept2.com/training/rowing-technique
// https://www.concept2.com/training/skierg-technique
// https://versaclimber.com/wp-content/uploads/2021/09/LX-Manual-2021.pdf
// Exercise libraries and coaching references:
// https://www.strengthlog.com/squat/  https://www.strengthlog.com/box-squat/
// https://www.strengthlog.com/trap-bar-deadlift-with-low-handles/
// https://www.strengthlog.com/back-extension/  https://www.strengthlog.com/dumbbell-incline-press/
// https://www.strengthlog.com/kneeling-ab-wheel-roll-out/  https://www.strengthlog.com/dumbbell-wrist-curl/
// https://www.acefitness.org/resources/pros/expert-articles/5616/6-functional-strength-and-conditioning-exercises-you-re-not-using-with-your-clients/
// https://www.acefitness.org/resources/everyone/exercise-library/376/asynchronous-waves/ (setup only; here both arms move together)

function lesson(group, equipment, level, primary, secondary, name, aliases, muscles, cue, setup, work, returnStep, avoid, easier) {
  return {name, aliases, group, level, side:false, muscles, steps:[setup, work, returnStep],
    avoid, easier, gear:'gym', equipment, cue, primary, secondary};
}
const cardio = (...args) => lesson('cardio', 'cardio', ...args);

export const lessons = {
  // Keep the inner-thigh movement in the thigh filter. It does not target the quads.
  hipin: lesson('quads','machine','new',['adductors'],[],
    ['坐姿髋内收机','Seated hip adduction'],['髋内收机','夹腿机','坐姿夹腿','大腿内侧','Hip adductor machine'],
    ['大腿内收肌群','Inner thigh muscles'],
    ['双腿向中间夹，慢慢打开。','Squeeze in and open slowly.'],
    ['选内收模式和轻档。靠稳椅背，脚放脚托，软垫贴在膝盖上方的大腿内侧。','Select adduction and a light load. Sit back with feet on the rests and pads against the inner thighs just above the knees.'],
    ['从舒适的开度开始，呼气，用两侧大腿把软垫平稳夹向中间。','Start at a comfortable width. Exhale and bring the pads together evenly with both thighs.'],
    ['控制双腿慢慢打开，轻微牵拉时就停。结束后按图示合拢支架再起身。','Open slowly until you feel a gentle stretch. Use the marked release to bring the supports in before getting up.'],
    ['别靠弹震把腿打开，也别用膝关节顶垫。','Avoid bouncing into a stretch or pressing directly on the knee joints.'],
    ['减小起始开度，或坐在椅上用两腿轻夹软垫。','Narrow the starting position or squeeze a cushion gently between your thighs on a chair.']),

  racksquat: lesson('quads','rack','regular',['quads','gluteMax'],['adductors','erectors','abs'],
    ['深蹲架杠铃深蹲','Barbell back squat in a rack'],['杠铃背蹲','自由深蹲','高杠深蹲','Squat rack','High-bar squat'],
    ['股四头肌、臀大肌','Quadriceps and gluteus maximus'],
    ['杠放上背，两脚均匀蹬地。','Rest the bar on your upper back and push evenly through both feet.'],
    ['先用轻杠试蹲，保护杆调到略低于最低杠位。面朝挂钩，杠落在上背肌肉上，站起后小步退开。','Test the safeties just below your lowest bar position with a light bar. Face the hooks, rest the bar on your upper back, stand and step back.'],
    ['收紧躯干，髋膝一起弯，膝盖顺着脚尖方向。蹲到脚掌能踩稳、背部能保持自然的位置。','Brace and bend hips and knees together. Track the knees over the toes and stop while the feet stay planted and the spine stays neutral.'],
    ['蹬地站起，肩和髋一起上升。结束时走向挂钩，确认两端放稳再松手。','Stand with hips and shoulders rising together. Walk forward and check both hooks support the bar before letting go.'],
    ['别把杠压在颈椎上，也别在没有安全保护时挑战重量。','Keep the bar off the neck. Avoid heavy attempts without properly set safeties.'],
    ['先徒手深蹲，再用训练轻杠练习出架和回架。','Start with bodyweight squats, then practise unracking and reracking a training bar.']),

  trapdead: lesson('glutes','barbell','regular',['gluteMax','quads'],['hamstrings','erectors','forearms'],
    ['六角杠硬拉','Trap bar deadlift'],['六角杠','菱形杠硬拉','陷阱杠硬拉','Hex bar deadlift'],
    ['臀大肌、股四头肌','Gluteus maximus and quadriceps'],
    ['站在杠中央，两侧同时离地。','Centre yourself and lift both sides together.'],
    ['确认两端等重并锁紧。站进杠中央，把手对准脚掌中部，屈髋屈膝握住把手正中。','Secure equal loads on both sides. Stand inside with handles over midfoot. Bend at the hips and knees to grip each handle at its centre.'],
    ['手臂自然伸直，躯干收紧。双脚用力踩地，髋膝一起伸直，站直即停。','Keep the arms long and brace. Push the floor away, extending hips and knees together until upright.'],
    ['臀部向后送，弯膝把杠轻放回地面。等两端停稳再开始下一次。','Send the hips back, bend the knees and lower the bar gently. Let both sides settle before the next lift.'],
    ['别弯腰猛提，也别站起后继续向后挺腰。','Avoid jerking with a rounded back or leaning back at the top.'],
    ['选较轻的高把位六角杠，或先徒手练屈髋。','Use a lighter trap bar with high handles or rehearse the hip hinge without weight.']),

  landrow: lesson('back','landmine','regular',['lats','trapsMid','rhomboids'],['biceps','deltRear','erectors'],
    ['地雷架双手 T 杠划船','Two-hand landmine T-bar row'],['T杠划船','T杆划船','地雷管划船','Landmine row','T-bar row'],
    ['背阔肌、斜方肌中束、菱形肌','Lats, middle trapezius and rhomboids'],
    ['上身稳住，肘朝后拉。','Hold your torso still and draw your elbows back.'],
    ['确认杠端固定、双手把和杠片锁牢。背对固定端跨站在杠两侧，屈髋屈膝握把，轻提离地。','Check the pivot, two-hand attachment and plate collar. Face away from the pivot, straddle the bar, bend hips and knees and lift the handle clear.'],
    ['保持背部自然、上身前倾角度不变，肘贴近两侧，把手拉向下肋。','Keep a neutral spine and a steady forward lean. Pull the handle toward the lower ribs with elbows close to the sides.'],
    ['慢慢伸臂，保持躯干稳定。做完后再屈髋屈膝，把杠放稳。','Straighten the arms slowly without moving your trunk. Bend the hips and knees to set the bar down after the set.'],
    ['不用挺腰或抬头甩起杠片，留意杠片与胸口的距离。','Avoid throwing the weight up with your back or neck. Keep the plate clear of your chest.'],
    ['减少杠片，或改做有胸垫支撑的坐姿划船。','Remove plates or use a chest-supported seated row.']),

  backextension: lesson('glutes','station','regular',['gluteMax','hamstrings'],['erectors','deepCore'],
    ['45° 罗马椅背伸','45° back extension'],['罗马椅挺身','俯身挺身','山羊挺身','45度背伸','Hyperextension bench'],
    ['臀大肌和腘绳肌伸髋，竖脊肌稳定背部','Glutes and hamstrings extend the hips while spinal erectors stabilise the back'],
    ['从髋折叠，身体成直线就停。','Hinge at the hips and stop in line with your legs.'],
    ['把垫子上沿调到髋部折痕下方，固定脚踝，脚掌踩稳。双臂交叉放在胸前。','Set the pad just below the hip crease. Secure the ankles, plant the feet and cross the arms over the chest.'],
    ['膝盖微松，背部保持自然，从髋部慢慢向前折叠，直到大腿后侧有轻微牵拉感。','Soften the knees. Hinge forward slowly with a neutral spine until the backs of your thighs feel a gentle stretch.'],
    ['收紧臀部，把上身抬到肩、髋、脚踝大致成一直线，再缓慢下放。','Squeeze the glutes to bring shoulders, hips and ankles roughly in line, then lower slowly.'],
    ['不要抬头甩腰或把上身抬过腿的延长线。','Avoid whipping the head up or arching past the line of your legs.'],
    ['徒手只降一小段，或先在地面练臀桥。','Use a short unweighted range or start with a floor bridge.']),

  platepress: lesson('chest','plate','regular',['pecs'],['triceps','deltFront'],
    ['挂片式坐姿推胸机','Plate-loaded seated chest press'],['挂片推胸','片载推胸机','分动式推胸','Plate-loaded press'],
    ['胸大肌','Pectoralis major'],
    ['左右等重，手腕对齐前臂。','Load both sides evenly and keep wrists in line with forearms.'],
    ['先试空机，按需两侧等量挂片并固定。调座椅让握把与胸部中段齐平，双脚踩实。','Test the unloaded arms first. Secure equal plates if needed. Adjust the seat so the handles sit at mid-chest and plant both feet.'],
    ['背部贴垫，肘略低于肩，手腕保持直。呼气，同时向前推，直到肘接近伸直。','Keep the back supported, elbows below the shoulders and wrists straight. Exhale and press both handles forward until the arms are nearly straight.'],
    ['缓慢收回至肩前舒适的位置。结束时将两侧杠臂轻放在限位上。','Return to a comfortable shoulder position. Set both arms gently on their stops at the end.'],
    ['别耸肩、抬臀或强拉手肘到身体后方。','Avoid shrugging, lifting the hips or forcing the elbows behind the torso.'],
    ['空机仍偏重时，换用能调到更轻档的插销式推胸机。','If the empty arms feel heavy, use a selectorised chest press with a lighter setting.']),

  beltsquat: lesson('quads','machine','regular',['quads','gluteMax'],['adductors','soleus'],
    ['腰带深蹲机','Belt squat machine'],['腰带蹲','负重腰带深蹲','Belt squat'],
    ['股四头肌、臀大肌','Quadriceps and gluteus maximus'],
    ['腰带落在髋部，站稳再解锁。','Fit the belt around your hips and stand firmly before releasing the catch.'],
    ['先认清安全扣。把腰带围在髋部，扣好正下方的连接链。两脚跨在牵引点两侧，轻扶把手。','Locate the safety catch. Fit the belt around the hips and secure the chain beneath you. Straddle the attachment point and hold the handles lightly.'],
    ['站起承重，按机身图示解锁。缓慢屈髋屈膝下蹲，脚掌踩实，膝盖朝脚尖方向。','Stand to take the load and release the catch as shown on the machine. Squat slowly with feet planted and knees following the toes.'],
    ['双脚蹬地站直。最后一次站稳后重新锁定，确认重量已被支架托住再解开腰带。','Push through both feet to stand. After the last rep, re-engage the catch and check that it supports the load before unfastening the belt.'],
    ['不要把腰带勒在腹部，也别带着拉力解扣。','Keep the belt off the abdomen and never unclip it under tension.'],
    ['先请场馆人员演示锁扣，再用最轻负荷小幅下蹲。','Ask staff to demonstrate the catch and practise a shallow squat at the lowest load.']),

  pullover: lesson('back','machine','new',['lats'],['pecs','triceps'],
    ['坐姿上拉机','Seated machine pullover'],['上拉机','器械上拉','背阔肌上拉机','Pullover machine'],
    ['背阔肌为主，胸大肌协助','Lats with assistance from the chest'],
    ['肘沿弧线向下，肋骨不外翻。','Sweep the elbows down without flaring your ribs.'],
    ['选轻档，调座椅让肩部对准器械转轴。靠稳背垫，按图示把双肘放上肘垫，握住把手。','Choose a light load and align the shoulders with the pivot. Sit against the backrest, place the elbows on the pads as shown and take the grips.'],
    ['保持肘部弯曲角度基本不变，用上臂沿弧线把肘垫向身体前下方压。','Keep the elbow angle nearly fixed and sweep the upper arms in an arc down in front of the body.'],
    ['缓慢回到肩部舒适的高度，腰背保持贴垫。做完让器械回稳再松手。','Return slowly to a comfortable shoulder height with the back supported. Let the machine settle before releasing the grips.'],
    ['别用腰部后仰换幅度，也不要让器械把肩膀猛拉向后。','Avoid arching the back for extra range or letting the machine pull your shoulders back abruptly.'],
    ['调小起始角度，或从轻阻力的直臂下拉开始。','Shorten the starting range or practise light straight-arm pulldowns.']),

  viking: lesson('shoulders','landmine','regular',['deltFront','triceps'],['deltMid','serratus','trapsUpper','pecs'],
    ['地雷架双手推举','Two-hand landmine Viking press'],['维京推举','地雷管推举','地雷杆推肩','Viking press','Landmine press'],
    ['三角肌前束、肱三头肌','Front deltoids and triceps'],
    ['沿杠的弧线斜向前推。','Press diagonally along the arc of the bar.'],
    ['检查地雷架、双把手和卡扣。面朝固定端，从肩高托架上双手接稳把手，双脚前后错开。','Check the pivot, twin handles and collars. Face the anchor, take the handles from a shoulder-height stand and stagger your feet.'],
    ['双膝微弯，腹部收紧。把手沿弧线向前上方推，让肩胛骨随手臂自然上转。','Soften the knees and brace. Press forward and up in an arc, letting the shoulder blades rotate upward.'],
    ['肘接近伸直就停，慢慢回到肩前。结束时把杠放稳在托架上。','Stop just shy of straight arms. Lower to the shoulders and set the bar securely on its stand after the set.'],
    ['避免挺腰、蹬腿冲起，或从地面猛翻到肩上。','Avoid arching, driving with the legs or swinging the bar up from the floor.'],
    ['没有合适的起始托架时，改用轻档坐姿推肩机。','Use a light seated shoulder press if a suitable starting stand is unavailable.']),

  inclinedb: lesson('chest','bench','regular',['pecs'],['deltFront','triceps'],
    ['上斜哑铃卧推','Incline dumbbell bench press'],['上斜卧推','哑铃上斜推胸','上胸卧推','Incline dumbbell press'],
    ['胸大肌上部','Upper chest'],
    ['凳背略抬高，前臂接近竖直。','Use a low incline and keep the forearms near vertical.'],
    ['把凳背调至约 30° 并锁好。坐稳，哑铃放在大腿上，借大腿辅助躺靠，把哑铃带至上胸两侧。','Lock the backrest at about 30°. Sit with the dumbbells on your thighs and guide them to either side of the upper chest as you lean back.'],
    ['脚掌踩稳，肩背和臀部贴凳，手腕对准手肘。把哑铃向上推至肩膀上方。','Plant the feet and keep the upper back and hips supported. Stack wrists over elbows and press the weights above the shoulders.'],
    ['控制下放到肩部舒适的位置。结束时把哑铃带回大腿并坐起，必要时请人协助。','Lower within a comfortable shoulder range. Bring the weights back to your thighs as you sit up, with spotter help if needed.'],
    ['别把肘抬到与肩平齐，也别向两侧扔哑铃。','Avoid flaring the elbows level with your shoulders or dropping weights to the sides.'],
    ['先用轻哑铃，或换上斜推胸机练习推的路线。','Use smaller dumbbells or practise the path on an incline chest press machine.']),

  dipassist: lesson('arms','machine','regular',['triceps'],['pecs','deltFront'],
    ['辅助双杠臂屈伸机','Assisted dip machine'],['辅助双杠','助力双杠臂屈伸','双杠下压','Assisted dips'],
    ['肱三头肌，胸大肌和三角肌前束协助','Triceps, assisted by the chest and front deltoids'],
    ['身体近直立，助力越大越轻松。','Stay nearly upright. More assistance makes the dip easier.'],
    ['按标牌选足够助力，站上固定踏台并握紧双杠。双膝依次压住活动跪垫，稳住身体。','Choose ample assistance as marked. Stand on the fixed steps, hold both bars and place one knee at a time on the moving pad.'],
    ['躯干近直立，肘向后弯，缓慢下沉，肩前感到拉扯之前就停。','Keep the torso almost upright. Bend the elbows back and descend slowly, stopping before strain at the front of the shoulders.'],
    ['向下推双杠把身体撑起。结束时握稳把手，逐脚回到固定踏台，控制跪垫上升。','Press the bars down to rise. Keep your grip and step back onto the fixed steps one foot at a time, controlling the pad as it rises.'],
    ['不要耸肩下沉过深，也别跳下让跪垫弹回。','Avoid shrugging into a deep dip or jumping off and letting the pad spring up.'],
    ['增加助力并缩短下沉距离，或换轻档绳索下压。','Increase assistance and shorten the dip, or try light cable pressdowns.']),

  abwheel: lesson('core','functional','regular',['abs'],['obliques','deepCore','lats','serratus'],
    ['跪姿健腹轮','Kneeling ab wheel rollout'],['腹肌轮','健腹轮前滚','跪姿滚轮','Ab roller'],
    ['腹直肌，腹斜肌协助稳定躯干','Rectus abdominis with the obliques stabilising the trunk'],
    ['腰不塌，向前滚一小段就回。','Roll a short distance without letting the lower back sag.'],
    ['双膝跪在软垫上，轮子放在防滑地面、肩膀正下方。握住两侧把手，收紧腹部和臀部。','Kneel on a pad with the wheel on a non-slip floor under the shoulders. Hold both handles and brace the abdomen and glutes.'],
    ['手臂伸长，肩和髋一起向前移动。腰背能保持稳定时才继续向前滚。','Reach long and move shoulders and hips forward together. Roll only while the lower back stays steady.'],
    ['呼气，保持腹部张力，把轮子拉回肩下，让肩髋一起回到起点。','Exhale and keep the core engaged as you draw the wheel under the shoulders, returning shoulders and hips together.'],
    ['别让腰向下陷，也别只把臀部猛坐回脚跟。','Avoid a sagging back or snapping the hips back toward the heels.'],
    ['面朝墙跪近一点，用墙限制滚动距离。仍不稳可改跪姿平板。','Kneel close to a wall to limit the roll, or try a plank from the knees.']),

  sledpush: lesson('quads','functional','regular',['quads','gluteMax'],['gastroc','soleus','triceps','deepCore'],
    ['负重雪橇车推行','Weighted sled push'],['负重雪橇车','推雪橇','推雪橇车','雪橇推','Prowler push'],
    ['股四头肌、臀大肌，小腿协助蹬地','Quadriceps and glutes, with the calves assisting push-off'],
    ['短步向前，每落一步算一次。','Take short steps. Count each footfall as one.'],
    ['确认前方有空的雪橇专用道，先试空车。握住两侧高把手，手臂伸长，身体从脚踝向前倾。','Check for a clear sled lane and test the empty sled. Grip the high handles with long arms and lean forward from the ankles.'],
    ['稳住躯干，双脚交替向后蹬地，用短而均匀的步子推动车。每落一步计一次。','Brace and push the ground back with alternating legs. Use short, even steps and count each footfall once.'],
    ['在跑道尽头前减速，等车完全停稳再起身松手。','Slow down well before the end of the lane. Let the sled stop before standing upright and letting go.'],
    ['别塌腰或大跨步冲刺，前方有人立即停下。','Avoid a sagging back or long sprint strides. Stop if anyone enters the lane.'],
    ['去掉杠片，缩短距离。空车仍推不动就扶墙交替踏步。','Remove plates and shorten the distance. If the empty sled is too heavy, march against a wall.']),

  battlerope: lesson('shoulders','functional','regular',['deltFront'],['deltRear','trapsUpper','forearms','abs','quads'],
    ['战绳双臂同步波浪','Double-arm battle rope waves'],['战绳','甩绳','战绳双手波浪','双臂甩战绳','Battle ropes'],
    ['肩部带动，前臂、腹部和大腿协助稳定','Shoulders drive the waves while forearms, abs and thighs stabilise'],
    ['双手同起同落，一起一落算一次。','Move both hands together. One rise and fall is one rep.'],
    ['检查锚点和绳身，清空周围。两手各握一端，绳子略松，双脚与肩同宽，屈髋微蹲。','Check the anchor and ropes and clear the area. Take one end in each hand with a little slack. Stand shoulder-width apart in a shallow squat.'],
    ['肘微弯，两手同时抬起再向下甩，让两道波浪向锚点传递。一起一落计一次。','With soft elbows, lift both hands and snap them down together to send two waves toward the anchor. Count one rise and fall as a rep.'],
    ['保持顺畅呼吸，腿和躯干稳定。逐渐减小波幅，绳子停稳再放下。','Breathe steadily and keep the trunk and legs stable. Make smaller waves until the ropes settle, then put them down.'],
    ['别耸肩、仰腰或让绳子缠到手腕、脚踝。','Avoid shrugging or arching. Keep rope loops clear of wrists and ankles.'],
    ['换轻绳、减小波幅，每几次就停下重新站稳。','Choose lighter ropes and smaller waves. Pause after a few reps to reset.']),

  wallball: lesson('quads','functional','new',['quads','gluteMax'],['adductors','abs','biceps'],
    ['药球抱胸深蹲','Medicine ball chest-hold squat'],['双手持药球贴胸深蹲','药球深蹲','抱球深蹲','Medicine ball squat','Wall ball squat hold'],
    ['股四头肌、臀大肌','Quadriceps and gluteus maximus'],
    ['球全程贴胸，只深蹲，不抛球。','Keep the ball at the chest throughout. No throw.'],
    ['选能轻松抱稳的药球，双手从两侧托住，贴近胸口。双脚约肩宽，脚尖自然略向外。','Choose a ball you can hold easily. Cradle it at your chest with both hands. Stand about shoulder-width apart with toes turned out slightly.'],
    ['髋膝同时弯曲，膝盖朝脚尖方向，脚掌压稳地面。蹲到躯干仍能稳定的位置。','Bend hips and knees together, tracking the knees over the toes. Keep the feet planted and lower only while the trunk stays steady.'],
    ['呼气，蹬地站起。球留在胸前，站稳后再开始下一次。','Exhale and push the floor away to stand. Keep the ball close and settle before the next rep.'],
    ['别把球举过头或抛向墙面，也别让球遮住视线。','Do not lift the ball overhead or throw it at a wall. Keep your view clear.'],
    ['先放下球，对着身后的稳固高凳做徒手深蹲。','Set down the ball and squat to a stable high bench behind you.']),

  suspension: lesson('back','functional','new',['lats','rhomboids','trapsMid'],['biceps','deltRear','abs'],
    ['悬挂训练带划船','Suspension strap row'],['悬挂划船','TRX划船','吊带划船','TRX row','Suspension trainer'],
    ['背阔肌、菱形肌、斜方肌中束','Lats, rhomboids and middle trapezius'],
    ['从头到脚保持一条直线。','Keep a straight line from head to heels.'],
    ['确认训练带锚点可靠、两侧等长，轻拉试稳。面对锚点，双脚防滑踩稳，握把小幅后倾。','Check the anchor, equalise the straps and test the hold. Face the anchor, plant your feet on a non-slip surface and lean back slightly with both grips.'],
    ['伸直手臂拉紧带子。保持身体成直线，双肘向后拉，把胸口带向把手。','Start with arms long and straps taut. Keep the body straight and pull the elbows back to bring your chest toward the handles.'],
    ['缓慢伸臂回到起点，带子始终有张力。结束时向后走小步回到直立。','Extend the arms slowly and keep tension in the straps. Take small steps away from the anchor to finish upright.'],
    ['别塌腰、伸脖子够把手，或突然松开训练带。','Avoid sagging at the hips, reaching with your neck or suddenly releasing the straps.'],
    ['把脚向远离锚点的方向挪，让身体更直立。','Move the feet farther from the anchor to make your body more upright.']),

  boxsquat: lesson('quads','rack','regular',['quads','gluteMax'],['adductors','erectors','abs'],
    ['箱式杠铃深蹲','Barbell box squat'],['箱式深蹲','杠铃箱蹲','坐箱深蹲','Box squat'],
    ['股四头肌、臀大肌','Quadriceps and gluteus maximus'],
    ['轻坐到箱上，躯干继续收紧。','Sit softly on the box and stay braced.'],
    ['把稳固防滑的箱子放在架内身后，先徒手试位置。设好保护杆，杠架在上背，面向挂钩出架后小步退到箱前。','Place a stable non-slip box behind you inside the rack. Test it unweighted. Set safeties, rest the bar on the upper back facing the hooks and step back to the box.'],
    ['收紧腹部，髋向后、膝顺脚尖。慢慢坐到箱面，短暂停一下，双脚保持踩实。','Brace, sit back and track the knees over the toes. Settle gently onto the box and pause with both feet planted.'],
    ['保持躯干稳定，双脚蹬地站起。结束时向前走，将杠稳放在两侧挂钩上。','Keep the torso firm and push through both feet to stand. Walk forward and secure the bar on both hooks after the set.'],
    ['不要向后摔坐、摇晃借力或坐下后放松腰背。','Avoid dropping onto the box, rocking for momentum or relaxing the back at the bottom.'],
    ['先用较高的箱子徒手练习，确认每次都能稳稳坐到。','Practise without a bar on a taller box until you can sit down consistently.']),

  wristcurl: lesson('arms','bench','new',['forearms'],[],
    ['坐姿哑铃手腕弯举','Seated dumbbell wrist curl'],['腕弯举','哑铃腕屈伸','掌心向上腕弯举','Wrist flexion'],
    ['前臂屈肌群','Forearm flexors'],
    ['前臂放稳，只有手腕在动。','Support the forearms and move only the wrists.'],
    ['坐稳在训练凳上，两手各握一只轻哑铃，掌心向上。前臂贴在大腿上，手腕刚好伸出膝盖。','Sit on a bench with a light dumbbell in each hand, palms up. Rest the forearms on the thighs with wrists just beyond the knees.'],
    ['指尖始终包住握柄，双腕轻轻向上弯，前臂不离开大腿。','Keep your fingers around the handles. Curl both wrists up gently without lifting the forearms from the thighs.'],
    ['慢慢把手腕放低到舒适位置，停稳后再卷起。','Lower the wrists slowly within a comfortable range and pause before curling again.'],
    ['别甩动手肘、强压手腕，或把哑铃滚到指尖。','Avoid swinging the elbows, forcing the wrists down or rolling weights onto the fingertips.'],
    ['先空手做小幅腕屈，再逐步换成轻哑铃。','Use a short range without weights, then progress to light dumbbells.']),

  // Cardio entries teach setup and pacing. They are not strength prescriptions.
  treadmill: cardio('new',['quads','gluteMax','gastroc','soleus'],['tibialis','hamstrings','gluteMed'],
    ['跑步机快走','Brisk treadmill walk'],['跑步机','室内快走','健走','Treadmill walking'],
    ['大腿、臀部和小腿交替发力','Thighs, glutes and calves work with each stride'],
    ['夹好安全夹，慢起步，停稳再下。','Attach the safety clip, start slowly and wait for a full stop.'],
    ['确认停止键位置，安全夹夹在衣服上。站在两侧固定踏板上，扶稳后以最低速度启动。','Locate Stop and attach the safety clip to your clothing. Stand on the fixed side rails, hold the handrails and start at the lowest speed.'],
    ['低速踏上跑带，先走稳再逐渐提速。视线向前，步幅自然，保持能说完整句子的节奏。','Step onto the slow belt. Once steady, build speed gradually. Look ahead and use a natural stride at a pace that allows full sentences.'],
    ['先减速慢走，再按停止键，等跑带完全停稳后取下安全夹并下机。','Slow to an easy walk and press Stop. Wait for the belt to stop completely before removing the clip and stepping off.'],
    ['不要跳上快速移动的跑带，或在跑带运动时转身。','Never jump onto a fast-moving belt or turn around while it is moving.'],
    ['坡度调平，降低速度，或改在平地上步行。','Set the incline to flat and reduce the speed, or walk on level ground.']),

  spin: cardio('regular',['quads','gluteMax'],['hamstrings','soleus','gastroc'],
    ['动感单车','Indoor cycling bike'],['飞轮单车','动感自行车','Spin bike','Spinning'],
    ['股四头肌、臀大肌','Quadriceps and glutes'],
    ['保留踩踏阻力，先让飞轮停下。','Keep resistance on the pedals and stop the flywheel before dismounting.'],
    ['调好并锁紧车座，脚踏到底时膝盖略弯。调高手把至舒适位置，固定双脚，先找到刹车。','Lock the saddle where the knee stays slightly bent at the bottom. Set the bars at a comfortable height, secure both feet and locate the brake.'],
    ['坐姿起步，保留能控制飞轮的阻力。双手轻扶，膝盖朝前，髋部不左右摇晃。','Start seated with enough resistance to control the flywheel. Keep a light grip, knees tracking forward and hips steady.'],
    ['逐渐放慢，按机身说明使用阻力旋钮或刹车。飞轮和脚踏完全停稳后再解脚带。','Slow gradually and use the resistance control or brake as marked. Wait for the flywheel and pedals to stop before freeing your feet.'],
    ['别零阻力高速空踩，也不要在飞轮转动时突然抽脚。','Avoid spinning fast without resistance or pulling a foot out while the flywheel turns.'],
    ['全程坐姿，降低转速，保留足够阻力让脚踏可控。','Stay seated and reduce cadence while keeping enough resistance for control.']),

  upright: cardio('new',['quads','gluteMax'],['hamstrings','gastroc','soleus'],
    ['直立健身车','Upright exercise bike'],['立式健身车','直立单车','固定自行车','Upright bike'],
    ['股四头肌、臀大肌','Quadriceps and glutes'],
    ['踩到底时膝微弯，骨盆保持稳定。','Keep a soft knee at the bottom and the pelvis steady.'],
    ['锁好车座高度，脚掌前部对准踏板轴心并固定脚带。踏板到最低点时，膝盖仍稍弯。','Lock the seat height. Centre the balls of the feet over the pedal axles and secure the straps. Keep a slight knee bend at the bottom.'],
    ['坐稳轻握车把，从低阻力开始，双膝沿脚尖方向均匀转动，肩颈放松。','Sit tall with a light grip. Start at low resistance and pedal evenly with knees tracking the toes and shoulders relaxed.'],
    ['逐渐放慢踏频，结束程序。等踏板停下再松开脚带，握稳车把下车。','Reduce cadence and end the programme. Wait for the pedals to stop, release the straps and hold the bars as you dismount.'],
    ['如果每踩一圈臀部就左右晃，停下重新检查座高。','If your hips rock with every turn, stop and recheck the saddle height.'],
    ['选手动模式，用低阻力、短时段适应节奏。','Use manual mode and short, easy bouts at low resistance.']),

  recumbent: cardio('new',['quads','gluteMax'],['hamstrings','soleus'],
    ['卧式健身车','Recumbent exercise bike'],['靠背健身车','卧式单车','坐式脚踏车','Recumbent bike'],
    ['股四头肌、臀大肌','Quadriceps and glutes'],
    ['背靠稳，最远处的膝盖留一点弯。','Keep the back supported and a slight bend at the farthest pedal position.'],
    ['坐到底靠稳背垫，调节并锁定座椅前后距离。脚踏最远时膝盖仍略弯，双脚固定好。','Sit fully against the backrest. Adjust and lock the seat so the knee stays slightly bent at the farthest point. Secure both feet.'],
    ['从轻阻力开始，脚掌沿圆周平稳蹬踏，肩膀放松，膝盖与脚尖对齐。','Start with light resistance. Pedal in smooth circles, keeping the shoulders relaxed and knees in line with the toes.'],
    ['降低转速，结束程序，踏板停稳后解开脚带。握住固定扶手再起身。','Slow down and end the programme. Release the straps after the pedals stop and use the fixed supports to stand.'],
    ['别向前滑坐、伸脚尖够踏板，或把膝盖完全蹬直。','Avoid sliding forward, reaching with the toes or locking out the knees.'],
    ['停稳后调近座椅，以双脚能平顺转动、不挤膝为准。','Once stopped, bring the seat closer if needed so you can pedal smoothly without crowding the knees.']),

  airbike: cardio('regular',['quads','gluteMax','pecs','lats'],['triceps','biceps','deltFront','abs'],
    ['风阻单车','Air bike'],['风阻车','风扇单车','风阻自行车','Fan bike','Assault bike'],
    ['腿臀踩踏，胸背交替推拉','Legs and glutes pedal while chest and back alternate pushing and pulling'],
    ['脚踩手推拉，转得越快阻力越大。','Pedal and push-pull together. Speed increases air resistance.'],
    ['调好并锁稳座高，踩到底膝盖略弯。握住两侧活动把手，脚放在脚踏上，确认周围无人。','Lock the saddle at a height that leaves a soft knee at the bottom. Grip the moving handles, place feet on the pedals and check for clearance.'],
    ['低速起步，双腿踩踏的同时，两手顺着把手交替推拉。维持能平稳说话的速度。','Start slowly. Let the hands alternate pushing and pulling with the pedals. Choose a pace that allows comfortable speech.'],
    ['慢慢减少手脚用力，始终控制把手和踏板。待联动部件完全停稳后再下车。','Ease off gradually while controlling the handles and pedals. Wait for all linked parts to stop before getting off.'],
    ['不要起步就冲刺，也别把手脚伸向风扇或运动连杆。','Do not sprint from the start. Keep hands and feet clear of the fan and moving linkages.'],
    ['把转速降下来，先做几次轻松的完整推拉后停稳休息。','Slow the cadence and try a few easy push-pull cycles before stopping to rest.']),

  elliptical: cardio('new',['quads','gluteMax'],['hamstrings','soleus','gastroc'],
    ['椭圆机','Elliptical trainer'],['椭圆仪','交叉训练机','Cross trainer','Elliptical'],
    ['股四头肌、臀大肌，小腿协助','Quadriceps and glutes with help from the calves'],
    ['先踩低踏板，再顺着轨迹滑动。','Step onto the lower pedal first and follow the glide.'],
    ['扶住固定把手，先踩较低的一侧踏板，另一脚再上。两脚掌放在踏板中间，选低阻力。','Hold the fixed grips and step onto the lower pedal first. Bring the other foot up, centre both feet and select low resistance.'],
    ['上身直立，向前平稳画椭圆，膝盖朝向脚尖。节奏稳定后再握活动把手配合推拉。','Stay tall and glide forward smoothly with knees following the toes. Once steady, add the moving handles for a push-pull action.'],
    ['逐步减速，换握固定把手。踏板完全停稳后，一脚一脚下机。','Slow gradually and return to the fixed grips. Once the pedals stop, step off one foot at a time.'],
    ['别踮脚弹跳或把全身重量压在活动把手上。','Avoid bouncing on the toes or hanging your weight on the moving handles.'],
    ['先只握固定把手，降低阻力和坡度。','Use fixed grips only and reduce the resistance and incline.']),

  stepmill: cardio('regular',['quads','gluteMax'],['gastroc','soleus','gluteMed'],
    ['楼梯机','Revolving stair climber'],['爬楼机','旋转楼梯机','登阶机','Stair climber','StepMill'],
    ['股四头肌、臀大肌和小腿','Quadriceps, glutes and calves'],
    ['一步一阶，先把整只脚踩稳。','Take one step at a time and plant the whole foot.'],
    ['确认停止键和急停位置。楼梯静止时扶稳两侧，从辅助踏板登上台阶，选最低速度。','Locate Stop and the emergency stop. With the stairs still, use the handrails and access steps to get on. Select the lowest speed.'],
    ['视线向前下方，每次上一阶。尽量让整个脚掌落在阶面上，手轻扶，身体保持直立。','Look slightly ahead and down. Step one stair at a time, placing as much of the foot on the tread as possible. Keep a light grip and stay tall.'],
    ['提前降速，按停止键，继续随台阶缓慢踏步直到停稳，再扶好把手下机。','Slow down in advance and press Stop. Keep stepping as the stairs slow to a halt, then use the rails to dismount.'],
    ['不要倒走、跳阶或把体重挂在扶手上。鞋尖远离台阶缝隙。','Avoid walking backwards, skipping steps or hanging from the rails. Keep toes clear of gaps.'],
    ['最低速度仍跟不上时，改在低矮固定台阶上扶栏练习。','If the lowest speed is too fast, practise on a low fixed step with a rail.']),

  erg: cardio('regular',['quads','gluteMax','lats'],['hamstrings','trapsMid','biceps','erectors'],
    ['划船机','Indoor rowing machine'],['赛艇测功仪','有氧划船机','风阻划船机','RowErg','Rower'],
    ['大腿和臀部驱动，背部和手臂完成拉桨','Thighs and glutes drive the stroke, with back and arms finishing the pull'],
    ['蹬腿、展髋、拉手，回程倒过来。','Drive with legs, body, then arms. Reverse the order to recover.'],
    ['坐稳滑座，脚带压在前脚掌最宽处。双臂伸直，髋部略前倾，滑到小腿接近垂直。','Sit on the sliding seat and strap across the widest part of each forefoot. Reach with long arms, hinge slightly forward and slide until the shins are nearly vertical.'],
    ['先蹬腿，再从髋部把上身打开到略向后倾，最后屈肘把手柄拉到下肋，手腕保持平直。','Push through the legs, then open at the hips to a slight backward lean. Finish by bending the elbows to draw the handle to the lower ribs with flat wrists.'],
    ['先伸臂、再从髋部前倾，手柄过膝后弯腿慢慢滑回。完成后把手柄放回托架再松脚带。','Straighten the arms, hinge forward, then bend the knees after the handle clears them. Slide back slowly. Dock the handle before releasing the foot straps.'],
    ['不要一开始就用手猛拉，回程也别让膝盖挡住手柄。','Avoid pulling early with the arms or letting the knees block the handle on recovery.'],
    ['先用轻松节奏缩短滑程，逐步练熟出力和回程顺序。','Slow down and shorten the slide while learning the drive and recovery sequence.']),

  ski: cardio('regular',['lats','abs','triceps'],['gluteMax','quads','obliques'],
    ['滑雪机双杖下拉','Ski ergometer double-pole pull'],['滑雪机','滑雪测功仪','滑雪模拟机','SkiErg','Ski trainer'],
    ['背阔肌、腹直肌和肱三头肌','Lats, rectus abdominis and triceps'],
    ['先收腹折髋，再把手拉到大腿两侧。','Brace and hinge first, then finish with the hands beside the thighs.'],
    ['面对机器站稳，两脚约肩宽，膝盖微弯。两手各握一柄，起点略高于眼睛，肘自然弯曲。','Face the machine with feet shoulder-width apart and knees soft. Hold a handle in each hand just above eye level with elbows comfortably bent.'],
    ['收腹，臀部略向后送，上身从髋部前倾。双手顺势一起下拉，屈膝缓冲，手柄停在大腿两侧。','Engage the abdomen and hinge forward as the hips move back slightly. Pull both handles down together, softening the knees and finishing beside the thighs.'],
    ['慢慢站高，让手柄受控回到眼睛上方。结束时引导两侧拉绳收回，停稳再放手。','Stand tall slowly and guide the handles back above eye level. At the end, guide both cords back under control before letting go.'],
    ['别只靠手臂硬拽，也别把每次下拉做成深蹲。','Avoid pulling with the arms alone or turning each stroke into a deep squat.'],
    ['放慢节奏，减小前倾幅度，用轻松的短行程熟悉路线。','Reduce the pace and hinge depth. Practise with short, easy strokes.']),

  climber: cardio('regular',['quads','gluteMax','lats'],['biceps','gastroc','soleus','abs'],
    ['垂直攀爬机','Vertical climber'],['攀爬机','爬梯机','垂直登山机','VersaClimber','Vertical climbing machine'],
    ['腿臀蹬踏，背部和手臂协助攀拉','Legs and glutes step while the back and arms assist the climb'],
    ['从小步开始，顺着器械联动。','Start with short steps and follow the machine linkage.'],
    ['扶稳固定扶手上机，踩稳并固定双脚。按机身说明调好活动握把，确保手臂上伸时仍能轻松握住。','Use the fixed rails to mount and secure both feet. Adjust the moving grips as marked so you can reach the top of the stroke comfortably.'],
    ['身体靠近机架，双脚交替轻踩，让双手随把手联动。先用短行程，整个过程中平稳呼吸。','Stay close to the frame. Step gently from foot to foot and let the linked handles guide your arms. Use a short range and breathe evenly.'],
    ['逐渐缩小步幅直到踏板停止，握回固定扶手，解开脚带后逐脚下机。','Shorten the steps until the pedals stop. Hold the fixed rails, release the straps and step off one foot at a time.'],
    ['不要让把手或踏板撞到行程尽头，别用手臂悬挂全身体重。','Avoid hitting the travel stops or hanging your full weight from the handles.'],
    ['先用最短可控步幅。若仍难配合，可改扶栏登低台阶。','Start with the shortest controlled stride. If coordination is difficult, try a low fixed step with a rail.']),
};
