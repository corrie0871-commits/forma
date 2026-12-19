import {activities,cardioMinutes,trainingMinutes,maxEntries,newId,outstanding,validCardio} from './cardio.mjs';
import {dayAt,today} from './base.mjs';
import {exerciseImage} from './gear.mjs';

export function options(key,en){
 return Object.entries(activities).map(([id,pair])=>`<option value="${id}" ${key===id?'selected':''}>${pair[+en]}</option>`).join('');
}
const pulse='<svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M2 12h5l3-9 4 18 3-9h5"/></svg>';
function thumb(key){
 const machine=key==='treadmillrun'?'treadmill':key;
 return ['run','walk','bike','swim','rope','other'].includes(machine)?'<span class="ca-symbol">'+pulse+'</span>':exerciseImage(machine);
}
export function cardioView({state,day,rows,en,paused,kinds,button,minutes,show,submit,save}){
 const t=(cn,eng)=>en?eng:cn;
 const dateText=date=>date===day?t('今天','Today'):new Intl.DateTimeFormat(t('zh-CN','en'),{month:'short',day:'numeric',weekday:'short',timeZone:'UTC'}).format(new Date(date));
 const label=key=>activities[key][+en];
 const logs=state.cardioLog||[],plans=state.cardioSchedule||{},pending=outstanding(state,day);
 const newLog=t('记录有氧','Log cardio'),newPlan=t('安排有氧','Plan cardio');
 const toPlan=(key='')=>button('cardioPlan',newPlan,'outline',`data-key="${key}"`);
 const toLog=(key='')=>button('cardioLog','＋ '+newLog,'ca-add',`data-key="${key}"`);
 function entry(item,date,planned=false){
  const isToday=date===day;
  const booked=plans[date]?.find(x=>x.id===item.id);
  const action=planned?'cardioPlan':'cardioLog';
  const detail=[planned?t('计划','Planned'):null,minutes(item.minutes),item.distance?item.distance+' km':null,
   !planned&&booked?t('计划 ','Target ')+minutes(booked.minutes):null].filter(Boolean).join(' · ');
  const attrs=`data-date="${date}" data-id="${item.id}"`;
  return `<div class="ca-entry">${thumb(item.key)}<div><b>${label(item.key)}</b><small>${detail}</small></div>
    ${planned||isToday?button(action,t('修改','Edit'),'ca-edit',attrs+' aria-label="'+t('修改','Edit ')+label(item.key)+'"'):''}
    ${planned&&isToday&&!paused?button('cardioLog',t('记为完成','Log it'),'ca-done',attrs):''}</div>`;
 }
 function todayCard(){
  const upcoming=Object.keys(plans).filter(d=>d>day).sort();
  const summary=logs.length?t('有氧已完成 ','Cardio logged · ')+minutes(cardioMinutes(logs))+(state.done.includes('move')?t('　今日合计 ',' · Total today ')+minutes(trainingMinutes(state)):''):
   pending.length?t('待完成 ','Planned · ')+minutes(cardioMinutes(pending)):t('可以单独练，也可以接在力量训练之后。','Log a standalone session or add one after strength.');
  return `<section class="slab ca-card" id="cardio-today"><div class="ca-head"><div class="ca-summary"><span class="ca-symbol">${pulse}</span><div><h2>${t('今日有氧','Today’s cardio')}</h2><p>${paused?t('今天先休息，仍可补记已完成的有氧。','Rest today. You can still log previous activity.'):summary}</p></div></div>
   <div class="ca-actions">${toPlan()}${toLog()}</div></div>
   ${pending.map(p=>entry(p,day,true)).join('')}${logs.map(e=>entry(e,day)).join('')}
   ${upcoming.length?`<details class="ca-upcoming"><summary>${t('接下来的有氧计划','Upcoming cardio')} · ${dateText(upcoming[0])}　${label(plans[upcoming[0]][0].key)}</summary>
    ${upcoming.map(d=>'<h3>'+dateText(d)+'</h3>'+plans[d].map(p=>entry(p,d,true)).join('')).join('')}</details>`:''}</section>`;
 }
 function history(){
  const recent=rows.filter(r=>r.day<=day&&r.day>=dayAt(day,-6)&&(r.done.includes('move')||r.cardioLog?.length)).sort((a,b)=>b.day.localeCompare(a.day));
  return `<section class="slab ca-card" id="cardio-history"><div class="ca-head"><h2>${t('训练记录','Training log')}</h2>${toLog()}</div>
    ${recent.map(r=>`<section class="ca-day"><h3>${dateText(r.day)}<span>${t('合计 ','Total ')+minutes(trainingMinutes(r))}</span></h3>
     ${r.done.includes('move')?`<div class="ca-entry"><span class="ca-symbol ca-main"><svg aria-hidden="true" width="27" height="27" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 12h20M4 9v6m3-9v12m10-12v12m3-9v6"/></svg></span><div><b>${kinds[r.workoutKind]||t('主训练','Main session')}</b><small>${r.sessionMinutes?minutes(r.sessionMinutes):t('未填写时长','Duration unavailable')}</small></div></div>`:''}
     ${(r.cardioLog||[]).map(e=>entry(e,r.day)).join('')}</section>`).join('')||`<p class="ca-empty">${t('最近七天还没有记录。练完后在这里记录项目和时长。','No sessions in the last seven days. Add your activity and duration here.')}</p>`}</section>`;
 }
 function bars(stats){
  const values=Array.from({length:7},(_,i)=>{
   const date=dayAt(day,i-6),row=rows.find(r=>r.day===date);
   return {date,total:trainingMinutes(row),cardio:cardioMinutes(row?.cardioLog)};
  });
  const max=Math.max(60,...values.map(x=>x.total));
  return `<div class="ca-legend"><span>${t('主训练','Main session')} · ${minutes(stats.minutes-stats.cardio)}</span><span>${t('有氧','Cardio')} · ${minutes(stats.cardio)}${stats.cardioCount?' / '+stats.cardioCount+t(' 次',stats.cardioCount===1?' session':' sessions'):''}</span></div>
   <div class="bars ca-bars">${values.map(({date,total,cardio})=>`<div title="${date} · ${t('有氧','Cardio')} ${minutes(cardio)}"><b>${total||'—'}</b><i style="--height:${total?Math.max(3,total/max*125):2}px"><span style="height:${total?100*cardio/total:0}%"></span></i><small>${date.slice(5).replace('-','/')}</small></div>`).join('')}</div>`;
 }
 function form(planning,{id,key,date}={}){
  const when=planning?date||dayAt(day,paused?1:0):day;
  const slot=plans[when]?.find(e=>e.id===id);
  const editing=planning?slot:logs.find(e=>e.id===id);
  const item=editing||slot||(!planning&&pending.find(e=>!key||e.key===key));
  const choice=item?.key||key||'treadmillrun';
  const linked=!!item&&!planning&&plans[day]?.some(e=>e.id===item.id);
  const title=editing?(planning?t('修改有氧计划','Edit cardio plan'):t('修改有氧记录','Edit cardio log')):planning?newPlan:newLog;
  const dateOptions=Array.from({length:7},(_,i)=>dayAt(day,i)).filter(d=>!paused||d!==day||when===day);
  const duration=item?.minutes??30;
  show(title,`<form id="cardio-entry">
   ${planning?`<label>${t('训练日期','Training day')}<select name="date">${dateOptions.map(d=>`<option value="${d}" ${d===when?'selected':''}>${dateText(d)} · ${d.slice(5).replace('-','/')}</option>`).join('')}</select></label>`:
   `<p class="ca-context">${t('今天','Today')} · ${day.slice(5).replace('-','/')}${state.done.includes('move')?'　'+(kinds[state.workoutKind]||t('主训练','Main session'))+' '+minutes(state.sessionMinutes||0):''}</p>`}
   <label>${t('有氧项目','Activity')}<span class="ca-select"><span class="ca-preview">${thumb(choice)}</span><select name="key">${options(choice,en)}</select></span></label>
   <label>${planning?t('计划时长（分钟）','Planned minutes'):t('实际时长（分钟）','Actual minutes')}<input type="number" name="duration" required min="1" max="720" step="1" inputmode="numeric" value="${duration}"></label>
   <div class="ca-times">${[10,20,30,45].map(m=>`<button type="button" data-minutes="${m}" aria-pressed="${duration===m}">${minutes(m)}</button>`).join('')}</div>
   ${planning?'':`<label>${t('距离（公里，选填）','Distance (km, optional)')}<input name="distance" type="number" step="0.01" min="0.01" max="999" inputmode="decimal" value="${editing?.distance??''}" placeholder="${t('例如 4.5','e.g. 4.5')}"></label>`}
   <p class="ca-caption" aria-live="polite"></p>
   ${submit(editing?t('保存修改','Save changes'):planning?t('加入计划','Add to plan'):t('保存有氧记录','Save cardio'))}
   ${editing?`<button type="button" class="ca-remove">${planning?t('移出计划','Remove from plan'):t('删除这条有氧记录','Delete this session')}</button>`:''}
   </form>`,'ca-dialog');
  const f=document.querySelector('#cardio-entry'),fields=f.elements;
  function match(){
   if(planning)return editing;
   const selected=fields.key.value;
   if(item?.key===selected)return item;
   // When correcting an activity, adopt a pending slot or release the old slot.
   return pending.find(e=>e.key===selected)||(linked?undefined:editing);
  }
  let customDuration=false;
  function refresh(event){
   if(event?.target===fields.duration)customDuration=true;
   if(event?.target===fields.key&&!customDuration&&!editing&&!planning)fields.duration.value=match()?.minutes??30;
   const m=Number(fields.duration.value),target=match();
   f.querySelector('.ca-preview').innerHTML=thumb(fields.key.value);
   for(const preset of f.querySelectorAll('[data-minutes]'))preset.setAttribute('aria-pressed',Number(preset.dataset.minutes)===m);
   f.querySelector('.ca-caption').textContent=planning?t('只加入计划，完成后再记录实际时长。','Planned time won’t count until you log it.'):
    (linked&&editing&&target?.id!==editing.id?t('原计划将恢复待完成。','The original plan will reopen. '):'')+
    (target&&plans[day]?.some(p=>p.id===target.id)?t('对应计划 ','Matches plan · ')+minutes(plans[day].find(p=>p.id===target.id).minutes)+' · ':'')+
    (fields.duration.validity.valid?t('保存后今日合计 ','Today’s total after saving · ')+minutes(trainingMinutes(state)-(editing?.minutes||0)+m)+t('。','. '):'')+
    t('请勿重复计算已记录的时间。','Exclude minutes already logged.');
  }
  f.addEventListener('input',refresh);refresh();
  for(const b of f.querySelectorAll('[data-minutes]'))b.onclick=()=>{customDuration=true;fields.duration.value=b.dataset.minutes;refresh()};
  function commit(remove=false){
   const next=structuredClone(state),date=planning?fields.date.value:day;
   if(day!==today())return show(t('日期已变化','Date changed'),button('reload',t('刷新后再记录','Reload before saving'),'outline'));
   const fail=msg=>f.closest('dialog').querySelector('.error').textContent=msg;
   const target=match();
   const record={id:target?.id||newId(),key:fields.key.value,minutes:Number(fields.duration.value)};
   if(!planning&&fields.distance.value!=='')record.distance=Number(fields.distance.value);
   if(planning){
    if(!remove&&paused&&date===day)return fail(t('今天已暂停，请选其他日期。','Paused today. Select a different day.'));
    const schedule=next.cardioSchedule??={};
    if(editing){
     schedule[when]=schedule[when].filter(p=>p.id!==editing.id);
     if(!schedule[when].length)delete schedule[when];
    }
    if(!remove)(schedule[date]??=[]).push(record);
   }else{
    next.cardioLog=logs.filter(e=>e.id!==editing?.id);
    if(!remove)next.cardioLog.splice(editing?logs.indexOf(editing):logs.length,0,record);
   }
   if((planning?next.cardioSchedule[date]:next.cardioLog)?.length>maxEntries)return fail(t('一天最多可以添加 10 项有氧。','Limit of 10 activities per day.'));
   if(!validCardio(next,day,dayAt(day,6)))return fail(t('请检查时长和距离，一天总时长不能超过 24 小时。','Check time and distance. The daily total cannot exceed 24 hours.'));
   return save(next,planning,remove,date);
  }
  f.onsubmit=e=>{e.preventDefault();e.stopPropagation();if(!f.isConnected)return;void commit()};
  if(editing)f.querySelector('.ca-remove').onclick=()=>{
   show(planning?t('移出有氧计划？','Remove planned session?'):t('删除这条有氧记录？','Delete this session?'),
    `<p>${dateText(when)} · ${label(editing.key)} · ${minutes(editing.minutes)}</p><div class="ca-actions">${button('close',t('取消','Cancel'),'outline')}<button type="button" class="ca-confirm">${t('确认移除','Confirm removal')}</button></div>`,'ca-dialog');
   document.querySelector('.ca-confirm').onclick=()=>commit(true);
  };
 }
 return {form,todayCard,history,bars,toPlan,toLog};
}
