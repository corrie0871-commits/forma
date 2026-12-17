import {applyRecommendation,exercises,groups,movements,recommend} from './engine.mjs';

const regions=['full',...Object.keys(groups)];
const labels={full:['全身','Full body'],...groups};
const kinds={strength:['力量训练','Strength'],walk:['轻快步行','Walking intervals'],recovery:['轻松恢复','Gentle recovery'],pause:['暂停训练','Rest today']};
const gear={body:['徒手','Bodyweight'],band:['弹力带','Resistance band'],dumbbell:['哑铃','Dumbbells']};
const arrow='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function showProgram({state,day,rows=[],en=false,show,apply,focus}){
 const t=(zh,english)=>en?english:zh,copy=pair=>escape(pair[Number(en)]);
 const minute=n=>n+t(' 分钟',' min');
 const weekday=new Intl.DateTimeFormat(t('zh-CN','en'),{weekday:'short',timeZone:'UTC'});
 const dateLabel=new Intl.DateTimeFormat(t('zh-CN','en'),{month:'short',day:'numeric',timeZone:'UTC'});
 let selected=regions.includes(focus)?focus:regions.includes(state.focus)?state.focus:'full';
 let index=0,preview,next,confirming=false,committing=false;
 function movement(m,i){
  const title=copy(exercises[m.key]),lift=movements[m.key];
  const reps=m.sets?m.sets+t(' 组 × ',m.sets===1?' set × ':' sets × ')+m.reps+
   (lift?.side?t(' 次/侧',' reps/side'):t(' 次',' reps')):'';
  const phase=i===0?t('热身','Warm-up'):i===4?t('整理','Cool-down'):lift?copy(groups[lift.group]):t('轻活动','Easy movement');
  return `<details class="pv-move">
   <summary><span class="pv-num">0${i+1}</span><span><b>${title}</b><small>${phase}${reps?' · '+reps:''}</small></span>
   <span class="pv-time">${minute(m.mins)}</span><i aria-hidden="true"></i></summary>
   <forma-motion data-key="${m.key}" data-mode="inline"></forma-motion>
   <p>${copy(exercises[m.key].slice(2))}</p>
  </details>`;
 }
 function routine(){
  const {day:date,plan}=preview.days[index];
  const logged=plan.completed;
  const heading=logged?t('训练已记录','Session logged'):copy(kinds[plan.kind]);
  const meta=logged?[state.workoutKind?copy(kinds[plan.kind]):'',plan.mins?minute(plan.mins):'']:
   [plan.kind==='strength'?copy(gear[plan.gear]):'',plan.mins?minute(plan.mins):''];
  const detail=logged?t('保留今天的实际记录，新的重点会用于之后的力量训练。','Today’s log stays intact. Your new focus applies to upcoming strength sessions.'):
   plan.paused?t('今天不安排训练。身体恢复且适合运动后再开始。','No training today. Resume only when you feel well and it is safe to exercise.'):
   plan.kind==='recovery'?t('可以完全休息，也可按舒适程度做下面的轻活动。','Take the day off or try these gentle movements if comfortable.'):
   t('点动作查看做法。时长包含休息，出现疼痛或头晕请停止。','Select a move for instructions. Time includes rest. Stop if you feel pain or dizziness.');
  return `<div class="pv-day-head"><h4>${heading}</h4><span>${meta.filter(Boolean).join(' · ')}</span></div>
    <p class="pv-note">${detail}</p><div class="pv-routine" aria-label="${date}">${plan.moves.map(movement).join('')}</div>`;
 }
 function dateButtons(){
  return preview.days.map(({day:date,plan},i)=>{
   const current=i===index,caption=i?weekday.format(new Date(date)):t('今天','Today');
   const kind=plan.completed?t('已完成','Logged'):copy(kinds[plan.kind]);
   const label=[caption,dateLabel.format(new Date(date)),kind,plan.mins?minute(plan.mins):''].filter(Boolean).join(' · ');
   const short=plan.completed?'✓':({strength:t('力量','Lift'),walk:t('步行','Walk'),recovery:t('恢复','Rest'),pause:t('暂停','Off')})[plan.kind];
   return `<button type="button" data-program-day="${i}" aria-pressed="${current}" aria-label="${label}" aria-controls="pv-session" title="${label}" class="pv-${plan.kind}">
     <small>${caption}</small><b>${Number(date.slice(-2))}</b><span aria-hidden="true">${short}</span></button>`;
  }).join('');
 }
 function redraw(){
  preview=recommend(state,day,rows,selected);
  next=applyRecommendation(state,day,selected);
  const caption=dateLabel.format(new Date(day))+' – '+dateLabel.format(new Date(preview.days.at(-1).day));
  for(const node of panel.querySelectorAll('[data-program-focus]')){
   node.setAttribute('aria-pressed',String(node.dataset.programFocus===selected));
  }
  panel.querySelector('.pv-preview').innerHTML=`
   <div class="pv-title"><h3 aria-live="polite" aria-atomic="true">${copy(preview.title)}</h3><span>${caption}</span></div>
   <p class="pv-why">${copy(preview.why)}</p>
   <div class="pv-week" role="group" aria-label="${t('选择预览日期','Preview a day')}">${dateButtons()}</div>
   <section id="pv-session" aria-live="polite">${routine()}</section>`;
  panel.querySelector('.pv-tip p').textContent=preview.tip[Number(en)];
  drawDock();
 }
 function drawDock(){
  const dock=panel.querySelector('.pv-dock');
  if(confirming){
   dock.innerHTML=`<p role="alert">${t('更换重点会重置今天的跟练步骤和已换动作，其他记录不变。','Changing focus resets today’s steps and exercise swaps. Other logs stay intact.')}</p>
    <div class="pv-row"><button type="button" data-program-cancel class="outline">${t('返回预览','Back')}</button>
    <button type="button" data-program-confirm class="primary">${t('重置并应用','Reset and apply')}</button></div>`;
   return;
  }
  const later=preview.days[0].plan.completed||preview.days[0].plan.kind!=='strength';
  const note=later?t('保留今天的安排，从下个力量日开始。','Today stays as it is. Start on your next strength day.'):
    t('预览不改变当前计划。','Your plan stays unchanged until you apply.');
  dock.innerHTML=`<p>${note}</p><button type="button" data-program-apply class="primary">${t('应用这份计划','Apply this plan')}${arrow}</button>`;
 }
 function commit(){
  if(committing)return;
  committing=true;
  const button=panel.querySelector('[data-program-confirm], [data-program-apply]');
  button.disabled=true;
  const failed=()=>{
   committing=false;
   button.disabled=false;
   if(panel.isConnected)panel.closest('dialog').querySelector('.error').textContent=t('未能应用计划，请重试。','Could not apply the plan. Please try again.');
  };
  try{Promise.resolve(apply(next)).catch(failed)}catch{failed()}
 }
 const chooser=regions.map(key=>`<button type="button" data-program-focus="${key}" aria-pressed="${selected===key}">${copy(labels[key])}</button>`).join('');
 show(t('一周训练方案','Your training week'),`
  <div class="pv-panel">
   <div class="pv-scroll">
    <div class="pv-options"><h3>${t('选择训练重点','Choose your focus')}</h3>
     <div class="pv-groups" role="group" aria-label="${t('训练部位','Muscle group')}">${chooser}</div></div>
    <div class="pv-preview"></div>
    <div class="pv-tip"><h4>${t('恢复与进阶','Recovery & progression')}</h4><p></p></div>
   </div>
   <div class="pv-dock"></div>
  </div>`,'program-view');
 const panel=document.querySelector('#modal .pv-panel');
 redraw();
 // This listener belongs to the temporary content node. Replacing the dialog
 // removes both the node and its listener without changing the host's handlers.
 panel.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button||button.disabled||committing)return;
  const data=button.dataset;
  if(data.programFocus!==undefined){
   if(!regions.includes(data.programFocus))return;
   selected=data.programFocus;
   confirming=false;redraw();return;
  }
  if(data.programDay!==undefined){
   const dayIndex=Number(data.programDay);
   if(!preview.days[dayIndex])return;
   index=dayIndex;
   for(const node of panel.querySelectorAll('[data-program-day]'))node.setAttribute('aria-pressed',String(node===button));
   panel.querySelector('#pv-session').innerHTML=routine();
   if(confirming){confirming=false;drawDock()}
   return;
  }
  if(data.programCancel!==undefined){
   confirming=false;drawDock();panel.querySelector('[data-program-apply]').focus();return;
  }
  if(data.programConfirm!==undefined&&confirming){commit();return}
  if(data.programApply!==undefined){
   const resets=Boolean((state.steps||state.swaps||state.moveIds?.some(Boolean))&&
    !next.steps&&!next.swaps&&!next.moveIds?.some(Boolean));
   if(!resets){commit();return}
   confirming=true;drawDock();panel.querySelector('[data-program-cancel]').focus();
  }
 });
}
