export const gearLabels={
 gym:['健身房','Gym'],dumbbell:['哑铃','Dumbbells'],band:['弹力带','Bands'],body:['徒手','Bodyweight']
};
export const machineLabels={
 machine:['固定器械','Machines'],cable:['绳索 / 龙门架','Cable machines'],smith:['史密斯机','Smith machine'],
 barbell:['杠铃','Barbell'],bench:['哑铃 + 训练凳','Dumbbells + bench'],kettlebell:['壶铃','Kettlebell'],
 ball:['健身球','Stability ball'],station:['训练架','Support station'],plate:['挂片式器械','Plate loaded'],
 rack:['深蹲架','Power rack'],landmine:['地雷架','Landmine'],functional:['功能训练','Functional training'],cardio:['有氧器械','Cardio']
};
export const equipmentName=(m,en=false)=>(machineLabels[m.equipment]||gearLabels[m.gear])[Number(en)];
export const planLevel={new:['入门','Beginner'],regular:['进阶','Intermediate']};
export function exerciseImage(key){
 return '<span class="lift-thumb" data-lift-thumb="'+key+'" aria-hidden="true"></span>';
}
export function gearOptions(en){
 return Object.fromEntries(Object.entries({...gearLabels,...Object.fromEntries(Object.entries(machineLabels).filter(([k])=>k!=='cardio'))}).map(([k,v])=>[k,v[Number(en)]]));
}
