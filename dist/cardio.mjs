// A planned slot and its actual session share an id. Only the log counts as activity.
export const activities={
 treadmillrun:['跑步机跑步','Treadmill run'],treadmill:['跑步机快走','Treadmill walk'],
 elliptical:['椭圆机','Elliptical'],stepmill:['楼梯机','Stair climber'],spin:['动感单车','Indoor cycling'],
 erg:['划船机','Rowing machine'],ski:['滑雪机','Ski erg'],climber:['垂直攀爬机','Vertical climber'],
 upright:['直立健身车','Upright bike'],recumbent:['卧式健身车','Recumbent bike'],airbike:['风阻单车','Air bike'],
 run:['户外跑步','Outdoor run'],walk:['户外快走','Brisk walk'],bike:['户外骑行','Outdoor cycling'],
 swim:['游泳','Swimming'],rope:['跳绳','Jump rope'],other:['其他有氧','Other cardio']
};
export const maxEntries=10;
export const newId=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>x.toString(16).padStart(2,'0')).join('');
export const cardioMinutes=items=>(items||[]).reduce((sum,item)=>sum+item.minutes,0);
export const trainingMinutes=row=>(row?.done.includes('move')?row.sessionMinutes||0:0)+cardioMinutes(row?.cardioLog);
export const outstanding=(s,date)=>(s.cardioSchedule?.[date]||[]).filter(p=>!s.cardioLog?.some(r=>r.id===p.id));
export function validCardio(s,day,last){
 const seen=new Map(),logged=new Set();
 const valid=(e,actual)=>e&&typeof e==='object'&&!Array.isArray(e)&&
  Object.keys(e).every(k=>['id','key','minutes'].includes(k)||actual&&k==='distance')&&
  typeof e.id==='string'&&/^[0-9a-f]{16}$/.test(e.id)&&typeof e.key==='string'&&Object.hasOwn(activities,e.key)&&
  Number.isInteger(e.minutes)&&e.minutes>=1&&e.minutes<=720&&
  (e.distance===undefined||Number.isFinite(e.distance)&&e.distance>=0.01&&e.distance<=999&&Number(e.distance.toFixed(2))===e.distance);
 const schedule=s.cardioSchedule===undefined?{}:s.cardioSchedule;
 if(!schedule||typeof schedule!=='object'||Array.isArray(schedule)||Object.keys(schedule).length>7)return false;
 for(const [date,items] of Object.entries(schedule)){
  if(!/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||
    day&&(date<day||date>last)||!Array.isArray(items)||!items.length||items.length>maxEntries||!items.every(e=>valid(e,false))||cardioMinutes(items)>1440)return false;
  for(const e of items){
   if(seen.has(e.id))return false;
   seen.set(e.id,{date,key:e.key});
  }
 }
 const logs=s.cardioLog===undefined?[]:s.cardioLog;
 if(!Array.isArray(logs)||logs.length>maxEntries)return false;
 for(const e of logs){
  if(!valid(e,true)||logged.has(e.id))return false;
  logged.add(e.id);
  const slot=seen.get(e.id);
  if(slot&&(day&&slot.date!==day||slot.key!==e.key))return false;
 }
 return trainingMinutes(s)<=1440;
}
