import {newId,activities,cardioMinutes,maxEntries} from './cardio.mjs';
import {options} from './cardio-view.mjs';
import {cues} from './quick-cues.mjs';
import {exercises,groups,movements,recommend,variants,planAlternatives,
 replacePlannedMove,requiresPlanConfirmation,updatePreferences,availableLifts} from './engine.mjs';
import {gearLabels as gear,equipmentName,planLevel,exerciseImage} from './gear.mjs';
const regions=['full',...Object.keys(groups)];
const labels={full:['全身','Full body'],...groups};
const kinds={strength:['力量训练','Strength'],walk:['轻快步行','Walking intervals'],recovery:['轻松恢复','Gentle recovery'],pause:['暂停训练','Rest today']};
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arrow='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
export function showProgram({state,day,rows=[],en=false,show,apply,focus,gearChoice,station,close}){
 const t=(zh,english)=>en?english:zh,copy=pair=>escape(pair[Number(en)]);
 const minute=n=>n+t(' 分钟',' min');
 const weekday=new Intl.DateTimeFormat(t('zh-CN','en'),{weekday:'short',timeZone:'UTC'});
 const dateLabel=new Intl.DateTimeFormat(t('zh-CN','en'),{month:'short',day:'numeric',timeZone:'UTC'});
 let selected=regions.includes(focus)?focus:regions.includes(state.focus)?state.focus:'full';
 let gearId=Object.hasOwn(gear,gearChoice)?gearChoice:state.gear||'body';
 let variation=state.variant||0,index=-1,preview,next,discard=false,confirming=false,committing=false,picker=null,staged=null;
 const drafts=new Map();
 const cardio=structuredClone(state.cardioSchedule||{});
 let cardioInput=false;
 const cardioEdited=()=>JSON.stringify(cardio)!==JSON.stringify(state.cardioSchedule||{});
 const logged=id=>state.cardioLog?.some(e=>e.id===id);
 const candidate=Object.hasOwn(movements,station)?movements[station]:null;
 const tag=()=>[selected,gearId,variation].join('/');
 const create=(v=variation)=>updatePreferences(state,day,{gear:gearId,focus:selected,variant:v});
 const current=()=>preview.days[index];
 const name=k=>copy(exercises[k]);
 const displayDay=()=>dateLabel.format(new Date(current().day));
 const units=parts=>parts.filter(Boolean).map(x=>'<span>'+x+'</span>').join('');
 const groupKeys=()=>Object.keys(movements).filter(k=>selected==='full'||movements[k].group===selected);
 const chip=(id,label,key,active)=>`<button type="button" data-program-${id}="${key}" aria-pressed="${active}">${label}</button>`;
 const chips=(id,dict,chosen)=>Object.entries(dict).map(([k,pair])=>chip(id,copy(pair),k,k===chosen)).join('');
 show(t('一周训练计划','Weekly workout plan'),`<div class="pv-panel">
  <div class="pv-scroll">
   <div class="pv-options">
    <h3>${t('练哪里','Body focus')}</h3>
    <div class="pv-groups" role="group" aria-label="${t('训练部位','Muscle group')}">${chips('focus',labels,selected)}</div>
    <h3>${t('用什么练','Equipment')}</h3>
    <div class="pv-groups pv-gear" role="group" aria-label="${t('训练器械','Equipment')}">${chips('gear',gear,gearId)}</div>
    <button type="button" class="pv-browse" data-program-browse></button>
   </div>
   <div class="pv-station" hidden></div><div class="pv-preview"></div>
   <div class="pv-tip"><h4>${t('恢复与进阶','Recovery and progression')}</h4><p></p></div>
  </div>
  <div class="pv-dock"></div>
  <section class="pv-pick" hidden></section>
 </div>`,'program-view');
 const panel=document.querySelector('#modal .pv-panel'),find=q=>panel.querySelector(q),pickPanel=find('.pv-pick');
 const scroll=find('.pv-scroll');
 function movement(m,i){
  const lift=movements[m.key],options=planAlternatives(current().plan,i);
  const reps=m.sets?m.sets+t(' 组 × ',m.sets===1?' set × ':' sets × ')+m.reps+(lift?.side?t(' 次/侧','/side'):t(' 次',' reps')):'';
  const phase=i===0?t('热身','Warm-up'):i===4?t('整理','Cool-down'):lift?copy(groups[lift.group]):t('轻活动','Easy movement');
  const showSwap=options.length>0&&!m.done;
  return `<div class="pv-item${showSwap?' has-change':''}" data-block="${i}">
   <details class="pv-move"><summary>
    ${lift?exerciseImage(m.key):'<span class="pv-num">0'+(i+1)+'</span>'}
    <span><b>${name(m.key)}</b><small>${units([phase,lift&&equipmentName(lift,en),reps,minute(m.mins),m.done&&t('已完成','Done')])}</small></span>
    <span class="pv-open">3D</span></summary>
    <forma-motion data-key="${m.key}" data-mode="inline"></forma-motion>
    <p>${copy(exercises[m.key].slice(2))}</p>${lift?'<p>'+copy(lift.avoid)+'</p>':''}</details>
    ${showSwap?`<button type="button" class="pv-change" data-program-swap="${i}" aria-label="${t('替换','Replace ')+name(m.key)}">${t('换动作','Swap')} <b>${options.length}</b></button>`:''}
  </div>`;
 }
 function dayCardio(date,paused){
  const items=cardio[date]||[];
  if(paused&&!items.length)return '';
  return `<div class="pv-cardio">
   ${items.map(item=>`<div><span>${copy(activities[item.key])} · ${minute(item.minutes)}</span>
    ${logged(item.id)?t('已记录','Logged'):`<button type="button" data-ca-remove="${item.id}">${t('移除','Remove')}</button>`}</div>`).join('')}
   ${paused||items.length>=maxEntries||cardioMinutes(items)>=1440?'':`<details><summary>＋ ${t('安排有氧','Plan cardio')}<span>${t('可选','Optional')}</span></summary>
     <div class="pv-ca-fields"><select aria-label="${t('有氧项目','Activity')}">${options('treadmillrun',en)}</select>
      <label><input type="number" inputmode="numeric" min="1" max="${Math.min(720,1440-cardioMinutes(items))}" step="1" value="${Math.min(30,1440-cardioMinutes(items))}" required>${t('分钟','min')}</label>
      <button type="button" data-ca-add>${t('添加','Add')}</button></div>
     <small>${t('点「添加」可继续安排其他项目。应用计划后一起保存。','Choose Add to schedule more activities. Apply the plan to save.')}</small></details>`}
  </div>`;
 }
 function routine(){
  const {day:date,plan}=current(),logged=plan.completed;
  const heading=logged?t('已完成训练','Session logged'):copy(kinds[plan.kind]);
  const meta=[plan.kind==='strength'&&!logged?copy(gear[plan.gear]):'',plan.mins?minute(plan.mins):''];
  const detail=logged?t('今天的记录会保留，新安排从下次力量训练开始。','Today’s log is preserved. Your selection applies to upcoming sessions.'):
   plan.paused?t('有不适时先暂停，恢复后再练。','Pause until you feel well and it is safe to train.'):
   plan.kind==='recovery'?t('今天可以休息，或按舒适程度做下面的轻活动。','Rest or try gentle movement, only if comfortable.'):
   plan.kind==='strength'?t('点名称看 3D 示范，点「换动作」自己挑。时长包含休息。','Tap a name for 3D. Swap any available move. Times include rest.'):
   t('按能轻松说话的节奏走，不舒服就停下。','Walk at a conversational pace and stop if uncomfortable.');
  return `<div class="pv-day-head"><h4>${displayDay()} · ${heading}</h4><span>${meta.filter(Boolean).join(' · ')}</span></div>
   <p class="pv-note">${detail}</p>${dayCardio(date,plan.paused)}<div class="pv-routine" aria-label="${date}">${plan.moves.map(movement).join('')}</div>`;
 }
 function dateButtons(){
  return preview.days.map(({day:date,plan},i)=>{
   const caption=i?weekday.format(new Date(date)):t('今天','Today');
   const kind=plan.completed?t('已完成','Logged'):copy(kinds[plan.kind]);
   const extra=cardioMinutes(cardio[date]);
   const label=[caption,dateLabel.format(new Date(date)),kind,plan.mins?minute(plan.mins):'',extra?t('有氧 ','Cardio ')+minute(extra):''].filter(Boolean).join(' · ');
   const short=plan.completed?'✓':({strength:t('力量','Lift'),walk:t('步行','Walk'),recovery:t('恢复','Rest'),pause:t('暂停','Off')})[plan.kind];
   return `<button type="button" data-program-day="${i}" aria-pressed="${i===index}" aria-label="${label}" aria-controls="pv-session" title="${label}" class="pv-${plan.kind}">
     <small>${caption}</small><b>${Number(date.slice(-2))}</b><span aria-hidden="true">${short}${extra?' +':''}</span></button>`;
  }).join('');
 }
 function combos(){
  return variants.map((v,i)=>{
   const preset=i===variation?next:drafts.get([selected,gearId,i].join('/'))||create(i);
   const options=recommend(preset,day,rows).days;
   const d=options.find(d=>d.plan.kind==='strength'&&!d.plan.completed);
   const list=d?.plan.moves.slice(1,4)||[];
   return `<button type="button" data-program-variant="${i}" aria-pressed="${variation===i}">
    <b>${'ABC'[i]}</b><span>${list.length?units(list.map(m=>name(m.key))):copy(v.title)}</span><i aria-hidden="true">${variation===i?'✓':''}</i></button>`;
  }).join('');
 }
 // Keep a viewed station explicit. A comparison never silently changes ability or a saved week.
 function stationTarget(){
  if(!candidate||candidate.group!==selected||gearId!=='gym')return null;
  for(const [dateIndex,{plan}] of preview.days.entries()){
   if(plan.kind!=='strength'||plan.completed||plan.paused||plan.gear!=='gym')continue;
   if(plan.moves.some(m=>m.key===station&&!m.done))return {dateIndex,present:true};
   const slot=[1,2,3].find(i=>planAlternatives(plan,i).includes(station));
   if(slot)return {dateIndex,slot};
  }
  return null;
 }
 function describeStation(){
  const box=find('.pv-station');
  box.hidden=!candidate||candidate.group!==selected||gearId!=='gym';
  if(box.hidden)return;
  const target=stationTarget();
  const note=!target?candidate.level==='regular'&&next.level!=='regular'?
   t('进阶动作。请先在「调整计划」核对训练基础。','Intermediate. Check your experience in Edit plan.'):
   t('本周没有适合的空位。','No matching slot is available this week.'):
   dateLabel.format(new Date(preview.days[target.dateIndex].day))+(target.present?t(' · 已在预览中',' · In preview'):
   t(' · 可替换',' · Replace ')+name(preview.days[target.dateIndex].plan.moves[target.slot].key));
  box.innerHTML=exerciseImage(station)+'<span><b>'+name(station)+'</b><small>'+note+'</small></span>'+
   (target?.slot?'<button type="button" data-add-station>'+t('换入预览','Preview swap')+'</button>':'');
 }
 function redraw(){
  next=drafts.get(tag())||create();preview=recommend(next,day,rows);
  describeStation();
  const caption=dateLabel.format(new Date(day))+' – '+dateLabel.format(new Date(preview.days.at(-1).day));
  for(const node of panel.querySelectorAll('[data-program-focus],[data-program-gear]')){
   node.setAttribute('aria-pressed',String(node.dataset.programFocus===selected||node.dataset.programGear===gearId));
  }
  const d=preview.days.find(d=>d.plan.kind==='strength'&&!d.plan.completed);
  if(index<0)index=Math.max(0,preview.days.indexOf(d));
  const firstLabel=d?dateLabel.format(new Date(d.day)):'';
  find('.pv-browse').innerHTML=`<span>${selected==='full'?t('查看全部动作','Browse exercises'):t('查看','All ')+copy(labels[selected])+t('全部动作',' exercises')} · ${groupKeys().length}</span>${arrow}`;
  find('.pv-preview').innerHTML=`
   <div class="pv-title"><h3 aria-live="polite">${copy(labels[selected])}${t(' · 选一套动作',' · Choose a routine')}</h3><span>${copy(planLevel[next.level])} · ${minute(next.minutes)}</span></div>
   <div class="pv-overline">${t('下次力量训练','Next strength day')} · ${firstLabel}${next.bodyOnly&&index===0?t(' · 今天仅徒手',' · Bodyweight today'):selected==='full'?'':t('　含其他部位的辅助动作',' · Includes supporting exercises')}</div>
   <div class="pv-combos" role="group" aria-label="${t('三套组合','Three routines')}">${combos()}</div>
   <details class="pv-reason"><summary>${t('为什么这样安排','Why this plan')}</summary><p class="pv-why">${copy(preview.why)}</p></details>
   <div class="pv-week" role="group" aria-label="${caption}">${dateButtons()}</div>
   <section id="pv-session" aria-live="polite">${routine()}</section>`;
  find('.pv-tip p').textContent=preview.tip[Number(en)];
  drawDock();
 }
 function drawDock(){
  const dock=find('.pv-dock');
  if(discard){
   dock.innerHTML=`<p role="alert">${t('计划还没保存，放弃这次修改吗？','Discard unsaved changes to your plan?')}</p>
    <div class="pv-row"><button type="button" data-program-keep class="primary">${t('继续编辑','Keep editing')}</button>
     <button type="button" data-program-discard class="outline">${t('放弃修改','Discard')}</button></div>`;
   return;
  }
  if(confirming){
   dock.innerHTML=`<p role="alert">${t('这次更改会重置受影响的跟练步骤或自选动作。已完成的训练记录会保留。','This change resets affected steps or exercise choices. Completed workouts are kept.')}</p>
    <div class="pv-row"><button type="button" data-program-cancel class="outline">${t('返回预览','Back')}</button>
     <button type="button" data-program-confirm class="primary">${t('重置并应用','Reset and apply')}</button></div>`;
   return;
  }
  const note=(cardioEdited()||cardioInput?t('有氧已修改，待应用','Cardio changes pending'):drafts.has(tag())?t('已换动作，待应用','Changes pending'):t('预览中','Preview'))+' · '+copy(labels[selected])+' / '+copy(gear[gearId])+' / '+'ABC'[variation];
  dock.innerHTML=`<p>${note}</p><button type="button" data-program-apply class="primary">${t('应用这份计划','Apply this plan')}${arrow}</button>`;
 }
 function commit(){
  if(committing)return;
  committing=true;
  find('[data-program-confirm], [data-program-apply]').disabled=true;
  const failed=()=>{
   committing=false;confirming=false;drawDock();
   if(panel.isConnected)panel.closest('dialog').querySelector('.error').textContent=t('未能应用计划，请重试。','Could not apply the plan. Please try again.');
  };
  try{Promise.resolve(apply(cardioEdited()?{...next,cardioSchedule:cardio}:next)).catch(failed)}catch{failed()}
 }
 let returnButton,originalScroll=0;
 function closePicker(){
  pickPanel.hidden=true;pickPanel.replaceChildren();picker=null;staged=null;
  scroll.hidden=false;find('.pv-dock').hidden=false;scroll.scrollTop=originalScroll;
  returnButton?.focus({preventScroll:true});
 }
 function openPicker(slot,trigger){
  returnButton=trigger;originalScroll=scroll.scrollTop;
  const {plan}=current(),active=slot===null?null:plan.moves[slot];
  const keys=active?planAlternatives(plan,slot):groupKeys().sort((a,b)=>
   Number(movements[b].gear===gearId)-Number(movements[a].gear===gearId));
  const available=availableLifts(plan.gear,plan.level);
  picker={slot,keys,filter:gearId==='gym'&&keys.some(k=>movements[k].gear==='gym')?'gym':'all',available,active,offset:0};
  staged=null;scroll.hidden=true;find('.pv-dock').hidden=true;pickPanel.hidden=false;
  renderPicker();pickPanel.querySelector('button').focus({preventScroll:true});
 }
 function possibleSlots(k){
  if(picker.slot!==null)return [picker.slot];
  return [1,2,3].filter(i=>planAlternatives(current().plan,i).includes(k));
 }
 function renderPicker(){
  const {keys,active,filter}=picker;
  const heading=active?t('换掉','Replace ')+name(active.key):copy(labels[selected])+t('动作库',' exercises');
  const title=staged?name(staged):heading;
  const back=staged?t('返回列表','Back to list'):t('返回计划','Back to plan');
  const top=`<div class="pv-pick-head"><button type="button" data-pick-back>← ${back}</button><h3>${title}</h3><small>${displayDay()}</small></div>`;
  if(staged){
   const m=movements[staged],vacant=possibleSlots(staged);
   const note=!picker.available.includes(staged)?t('请核对器械和训练基础，这个动作暂不适合当前设置。','Check your equipment and level. This exercise is unavailable for your current settings.'):
    current().plan.moves.some(x=>x.key===staged)?t('当天已有这个动作。','Already selected for this day.'):
    t('请先选一个有该部位练习的力量日。','Select a strength day with a matching muscle group.');
   pickPanel.innerHTML=top+`<div class="pv-study"><p>${equipmentName(m,en)} · ${copy(groups[m.group])} · ${copy(planLevel[m.level])}</p>
    <forma-motion data-key="${staged}" data-mode="lesson"></forma-motion>
    <p><b>${t('动作提醒','Form check')}</b>　${copy(m.avoid)}</p>
    <p><b>${t('降低难度','Easier option')}</b>　${copy(m.easier)}</p></div>
    <div class="pv-use">${vacant.length?vacant.map(i=>`<button type="button" class="primary" data-pick-use="${i}" data-choice="${staged}">${t('替换','Replace ')+name(current().plan.moves[i].key)}</button>`).join(''):note}</div>`;
   pickPanel.scrollTop=0;return;
  }
  const list=keys.filter(k=>filter==='all'||movements[k].gear===filter);
  const options=Object.entries(gear).filter(([k])=>keys.some(key=>movements[key].gear===k));
  const prefix=active?t('仅显示同部位、符合器械与难度的动作。','Same muscle group, filtered for your equipment and level.'):t('所有难度均可看示范。只能换入符合当前计划的动作。','Preview any level. Swaps follow your equipment and experience.');
  pickPanel.innerHTML=top+`<div class="pv-pick-content"><p class="pv-note">${prefix}</p>
   ${options.length>1?`<div class="pv-pick-filters">${[['all',t('全部','All')],...options.map(([k,l])=>[k,copy(l)])].map(([k,l])=>`<button type="button" data-pick-filter="${k}" aria-pressed="${filter===k}">${l}</button>`).join('')}</div>`:''}
   <div class="pv-list">${list.map(k=>{
    const m=movements[k],valid=possibleSlots(k);
    return `<div><button type="button" class="pv-study-link" data-pick-demo="${k}">${exerciseImage(k)}
     <span><b>${name(k)}</b><em class="lift-hint">${copy(cues[k])}</em><small>${equipmentName(m,en)} · ${copy(planLevel[m.level])} · 3D</small></span></button>
     ${active&&valid.length?`<button type="button" class="outline" data-pick-use="${valid[0]}" data-choice="${k}">${t('选用','Use')}</button>`:`<button type="button" data-pick-demo="${k}">${valid.length?t('可替换','Swap'):t('看示范','View')} ›</button>`}</div>`;
   }).join('')}</div></div>`;
  pickPanel.scrollTop=picker.offset;
 }
 function captureCardio(){
  const date=current().day,items=cardio[date]||[],input=find('.pv-cardio input');
  if(!input||current().plan.paused||items.length>=maxEntries)return false;
  if(!input.checkValidity()){
   find('.pv-cardio details').open=true;
   input.reportValidity();return false;
  }
  cardio[date]=[...items,{id:newId(),key:find('.pv-cardio select').value,minutes:Number(input.value)}];
  cardioInput=false;return true;
 }
 panel.addEventListener('input',event=>{
  if(event.target.closest('.pv-ca-fields')){
   cardioInput=true;discard=false;confirming=false;drawDock();
  }
 });
 panel.addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button||button.disabled||committing)return;
  const data=button.dataset;
  if(picker){
   if(data.pickBack!==undefined){
    if(!staged)return closePicker();
    staged=null;renderPicker();return;
   }
   if(data.pickDemo){picker.offset=pickPanel.scrollTop;staged=data.pickDemo;renderPicker();return}
   if(data.pickFilter){picker.filter=data.pickFilter;picker.offset=0;renderPicker();return}
   if(data.pickUse!==undefined){
    confirming=false;discard=false;
    const slot=Number(data.pickUse);
    next=replacePlannedMove(next,day,rows,current().day,slot,data.choice);
    drafts.set(tag(),next);
    closePicker();redraw();scroll.scrollTop=originalScroll;
    const block=find('[data-block="'+slot+'"]');
    block?.scrollIntoView({block:'nearest'});block?.classList.add('pv-changed');return;
   }
   return;
  }
  if(data.programDiscard!==undefined&&discard)return close();
  if(data.programKeep!==undefined){discard=false;drawDock();find('[data-program-apply]').focus();return}
  if(discard){discard=false;drawDock()}
  if(data.caAdd===undefined&&cardioInput&&data.programCancel===undefined){
   if(!captureCardio())return;
   find('.pv-week').innerHTML=dateButtons();
   find('#pv-session').innerHTML=routine();drawDock();
  }
  if(data.caAdd!==undefined||data.caRemove){
   const date=current().day,items=cardio[date]||[];
   if(data.caRemove){
    cardio[date]=items.filter(p=>logged(p.id)||p.id!==data.caRemove);
    if(!cardio[date].length)delete cardio[date];
   }else{
    if(!captureCardio())return;
   }
   confirming=false;const top=scroll.scrollTop;redraw();scroll.scrollTop=top;
   find('.pv-cardio summary')?.focus({preventScroll:true});return;
  }
  if(data.addStation!==undefined){
   const target=stationTarget();if(!target?.slot)return;
   index=target.dateIndex;confirming=false;
   next=replacePlannedMove(next,day,rows,current().day,target.slot,station);
   drafts.set(tag(),next);redraw();
   find('[data-block="'+target.slot+'"]').scrollIntoView({block:'nearest'});return;
  }
  if(data.programBrowse!==undefined)return openPicker(null,button);
  if(data.programSwap!==undefined)return openPicker(Number(data.programSwap),button);
  if(data.programFocus!==undefined||data.programVariant!==undefined||data.programGear!==undefined){
   if(data.programFocus)selected=data.programFocus;
   if(data.programGear)gearId=data.programGear;
   if(data.programVariant!==undefined)variation=Number(data.programVariant);
   confirming=false;index=-1;
   const y=scroll.scrollTop;redraw();scroll.scrollTop=y;
   if(data.programVariant!==undefined)find('[data-program-variant="'+variation+'"]').focus({preventScroll:true});
   return;
  }
  if(data.programDay!==undefined){
   index=Number(data.programDay);
   for(const el of panel.querySelectorAll('[data-program-day]'))el.setAttribute('aria-pressed',String(Number(el.dataset.programDay)===index));
   find('#pv-session').innerHTML=routine();confirming=false;drawDock();return;
  }
  if(data.programCancel!==undefined){confirming=false;drawDock();find('[data-program-apply]').focus();return}
  if(data.programConfirm!==undefined&&confirming){commit();return}
  if(data.programApply!==undefined){
   if(!requiresPlanConfirmation(state,next)){commit();return}
   confirming=true;drawDock();find('[data-program-cancel]').focus();
  }
 });
 redraw();
 return ()=>{
  if(picker){find('[data-pick-back]').click();return}
  if(!drafts.size&&!cardioInput&&!cardioEdited())return close();
  discard=true;confirming=false;drawDock();find('[data-program-keep]').focus();
 };
}
