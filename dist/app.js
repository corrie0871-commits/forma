import './metrics.mjs';
import {cuisines,regions,subgroups,cuisineOf,groupOf,recipeGroup,suitsDiet} from './cuisines.mjs';
import {cardioMinutes} from './cardio.mjs';
import {gearLabels,gearOptions,equipmentName,exerciseImage} from './gear.mjs';
import {storage,request,emit,accountStore} from './backend.js';
import {fresh,resetDay,goals,efforts,summary,today,dayAt,weekKind} from './base.mjs';
let cardioView,facility,planAlternatives,buildPlan,exercises,menuFor,movements,groups,recipes,candidates,availableLifts,updatePreferences,requiresPlanConfirmation,nextMove,mealPool,mealOffset,nextMenu,mealWeek;
let demo,cues,compareMarkup,openedDemo=false;
async function loadLibrary(){
 const [player,copy,gym,cardio]=await Promise.all([import('./player.mjs'),import('./quick-cues.mjs'),import('./gym-compare.mjs'),import('./cardio-view.mjs')]);
 cardioView=cardio.cardioView;
 compareMarkup=gym.compareMarkup;
 facility=await import('./equipment.mjs');
 demo=player.demo;cues=copy.cues;
 ({planAlternatives,buildPlan,exercises,menuFor,movements,groups,recipes,candidates,availableLifts,updatePreferences,requiresPlanConfirmation,nextMove,mealPool,mealOffset,nextMenu,mealWeek}=await import('./engine.mjs'));
}
const $=q=>document.querySelector(q), root=$('#app'), modal=$('#modal');
const params=new URLSearchParams(location.search);
let en=(params.get('lang')||storage.read('forma-locale','zh'))==='en';
const t=(zh,eng)=>en?eng:zh;
const esc=str=>String(str).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(n,size=46)=>`<span class="obj" style="--n:${n};--size:${size}px" aria-hidden="true"></span>`;
const arrow='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
const brand=()=>`<a class="logo" href="#discover" aria-label="FORMA">forma<span>.</span><small>${t('她形','STUDIO')}</small></a>`;
const button=(action,label,cls='',attr='')=>`<button type="button" class="${cls}" data-do="${action}" ${attr}>${label}</button>`;
const mainButton=(action,label)=>button(action,label+arrow,'primary');
const titles=()=>[t('今日计划','Today'),t('跟练','Train'),t('饮食','Food'),t('进展','Progress'),t('教练','Coach')];
const goalsText=()=>en?['Build strength','Build a habit','Improve stamina']:goals;
const kinds=()=>({strength:t('全身力量','Full-body strength'),walk:t('轻快步行','Walking intervals'),recovery:t('轻松恢复','Gentle recovery'),pause:t('暂停训练','Rest today')});
const gearText=()=>Object.fromEntries(Object.entries(gearLabels).map(([k,v])=>[k,v[+en]]));
const dietText=()=>({any:t('不限','All foods'),vegetarian:t('蛋奶素','Vegetarian'),plant:t('植物性','Plant-based')});
const effortText=()=>en?['Easy','Just right','Hard']:efforts;
const routes=['home','workout','food','health','coach'];
const route=()=>routes.includes(location.hash.slice(1))?location.hash.slice(1):'discover';
const minutes=m=>m+t(' 分钟',' min');
// Older accounts can lack gear. Leave existing choices and sessions untouched.
function defaultGym(saved={}){
 const result={...fresh(),...saved};
 if(!saved.gear&&!saved.configured&&!saved.anchor&&!saved.moveIds&&!saved.steps)result.gear='gym';
 return result;
}
let day=today(),guest=storage.read('forma-local-v1',{}),rows=guest.rows||[],state=guest.state?{...fresh(),...(guest.day===day?guest.state:resetDay(guest.state,day))}:defaultGym();
let guestSnapshot=JSON.stringify(guest),guestConflict=false;
function staleGuest(){
 return !cloud.user&&JSON.stringify(storage.read('forma-local-v1',{}))!==guestSnapshot;
}
function conflictNotice(){
 show(t('另一页面更新了记录','Another tab updated your log'),hint(t('本页修改尚未保存。请先导出需要保留的内容，刷新后再记录。','Changes in this tab were not saved. Export a copy if needed, then refresh and try again.'))+mainButton('reload',t('刷新最新记录','Refresh records'))+button('export',t('导出本页记录','Export this tab’s log'),'text'));
}
let durationPicked=false,selected=state.minutes,config=null,busy=true,localOK=true,stopMotion=()=>{},timerHandle,clock,noticeHandle,chatLog=[],waiting=false,modalCleanup=()=>{},viewVersion=0;
function notify(text){clearTimeout(noticeHandle);$('#notice').textContent=text;$('#notice').classList.add('on');noticeHandle=setTimeout(()=>$('#notice').classList.remove('on'),3500)}
const statusLabel=()=>!cloud.user?guestConflict?t('记录有冲突 · 点此处理','Conflict · review'):localOK?t('保存在此浏览器','Saved on this device'):t('临时模式 · 无法本地保存','Temporary · storage unavailable'):({saved:t('云端已保存','Synced'),saving:t('正在同步…','Syncing…'),error:t('未同步 · 点此处理','Not synced · review')})[cloud.status()];
const cloud=accountStore(status=>{document.querySelectorAll('[data-sync]').forEach(el=>el.textContent=statusLabel());if(status==='error')notify(t('更改未同步。请打开账户查看或导出未保存的记录。','Sync failed. Open your account to review or export pending changes.'))});
const plan=()=>buildPlan(state,day,rows);
const errText=e=>!en&&e.status?e.message:({400:'Check your entries and try again.',401:'Check your login or recovery details.',403:'Please check consent or sign in again.',409:'Account or data conflict. Reload or choose a different name.',429:'Please try again later.',502:'The coach is unavailable. Try again later.'}[e.status]||t('暂时连接不上，请稍后重试。','Connection failed. Please try again.'));
function persist(){
 rows=[{day,...structuredClone(state)},...rows.filter(r=>r.day!==day)].slice(0,35);
 if(cloud.user)return cloud.push(state);
 if(staleGuest()){
  guestConflict=true;
  queueMicrotask(conflictNotice);
  return Promise.resolve(false);
 }
 const data={state,day,rows};
 localOK=storage.write('forma-local-v1',data);
 if(localOK)guestSnapshot=JSON.stringify(data);
 if(!localOK)notify(t('设备未允许存储，关闭页面后更改将丢失。','Storage unavailable. Changes will be lost on close.'));
 return Promise.resolve(localOK);
}
function useUser(data){cloud.replace(data);state=data.history.length?{...fresh(),...data.state}:defaultGym(data.state);rows=data.history;day=data.day;selected=state.minutes;chatLog=[]}
function show(title,body,kind=''){
 closeDialog();modal.className=kind;
 modal.innerHTML=`<div class="dialog-top"><h2 id="dialog-title">${title}</h2>${button('close','×','close','aria-label="'+t('关闭','Close')+'"')}</div>${body}<p class="error" role="alert"></p>`;
 modal.showModal();modal.scrollTop=0;
}
let backFromProgram;
function closeDialog(){
 backFromProgram=null;
 modalCleanup();modalCleanup=()=>{};
 if(modal.open){
  if(modal.matches('.motion-card,.program-view')){
   const url=new URL(location.href);
   if(url.searchParams.has('exercise')||url.searchParams.has('program')){
    url.searchParams.delete('exercise');url.searchParams.delete('program');url.searchParams.delete('gear');
    history.replaceState({},'',url);
   }
  }
  if(modal.classList.contains('directory')){
   const u=new URL(location.href);u.searchParams.delete('equipment');history.replaceState({},'',u);
  }
  modal.close();
 }
 modal.querySelectorAll('forma-motion').forEach(el=>el.remove());
 document.dispatchEvent(new Event('forma-view'));
}
modal.addEventListener('cancel',e=>{e.preventDefault();(backFromProgram||closeDialog)()});
let revealToday=false;
function go(page){revealToday=page==='workout';closeDialog();const changed=route()!==page;if(changed)history.pushState({},'','#'+page);render(changed)}
function optionSet(name,label,options,current){
 return `<fieldset><legend>${label}</legend><div class="choices">${Object.entries(options).map(([v,l])=>`<label><input type="radio" name="${name}" value="${v}" ${String(current)===v?'checked':''} required><span>${l}</span></label>`).join('')}</div></fieldset>`;
}
function navTools(){
 return `<div class="tools">${button('lang',t('EN','中文'),'lang','aria-label="'+t('Switch to English','切换中文')+'"')}${button('account',cloud.user?t('我的账户','Account'):t('登录','Sign in'),'signin')}</div>`;
}
function footer(){
 return `<footer><div>${brand()}<span>© 2026 FORMA Coach</span></div><div><a href="/guide.html${en?'?lang=en':''}">${t('使用指南','Guide')}</a><a href="/privacy.html${en?'?lang=en':''}">${t('隐私说明','Privacy')}</a>${button('analytics',t('统计偏好','Analytics'))}</div></footer>`;
}
const picture=`<img class="photo" width="1536" height="1024" fetchpriority="high" src="assets/strength-1536.webp" srcset="assets/strength-800.webp 800w,assets/strength-1536.webp 1536w" sizes="100vw" alt="">`;
function landing(){
 return `<div class="landing"><section class="hero">${picture}<canvas aria-hidden="true"></canvas>
 <header>${brand()}<nav><a href="#workout">${t('健身房 3D','Gym 3D')}</a><a href="#home">${t('我的计划','My plan')}</a><a href="#food">${t('饮食灵感','Nutrition')}</a><a href="#coach">${t('AI 教练','AI coach')}</a></nav>${navTools()}</header>
 <main class="copy"><div class="eyebrow"><i></i> FORMA &nbsp; / &nbsp; MOVE WITH PURPOSE</div>
 <h1>${t('今天，<br>练出<span>力量。</span>','Strength on<br><span>your time.</span>')}</h1>
 <p>${t('从健身房器械入手，<br>跟着 3D 示范练好每个动作。','Compare gym equipment in 3D.<br>Build your strength routine.')}</p>
 <div ${state.done.includes('move')?'hidden':''} class="duration" role="group" aria-label="${t('训练时长','Duration')}">${['15','25','35'].map(m=>button('duration-'+m,minutes(m),'','aria-pressed="'+(m===selected)+'"')).join('')}</div>
 ${mainButton('generate',state.done.includes('move')?t('查看今日记录','View today’s log'):state.configured?t('查看今天的安排','See today’s plan'):t('生成今日训练','Build my workout'))}
 <a href="#workout" class="gc-hero-link"><i>3D</i>${t('对比健身房器械','Compare gym equipment')}${arrow}</a></main>
</section>
 <section class="method wrap"><div class="section-title"><div><div class="eyebrow">THE FORMA METHOD</div><h2>${t('计划，跟着你变。','Made for real life.')}</h2></div><p>${t('时间、器械、精力都可以变。<br>从今天适合你的那一步开始。','Adjust your time, equipment and energy.<br>Start with what works today.')}</p></div>
 <div class="features">${[[1,'workout','力量训练','Strength','按部位选计划，跟着 3D 示范练习，点亮目标肌肉看发力位置。','Choose a focus, follow a 3D demonstration and inspect the muscles involved.'],[2,'food','一日三餐','Everyday meals','从 300 道中式、西式和融合菜中搭配三餐，查看食材用量、热量和七日餐单。','Plan a week with 300 Chinese, Western and fusion recipes, portions and calories.'],[3,'health','每周回顾','Weekly review','回看自己完成的训练、睡眠和饮食记录，决定下周练多少。','Review your activity, sleep and meal logs before planning the week ahead.']].map(([n,url,z,e,desc,eng])=>`<a href="#${url}">${icon(n,122)}<h3>${t(z,e)} ${arrow}</h3><p>${t(desc,eng)}</p></a>`).join('')}</div></section>
 <section class="faq wrap"><h2>${t('开始之前','Before you start')}</h2><div>${[
 [t('没有运动基础也能用吗？','Is this beginner friendly?'),t('可以从 15 分钟徒手练习开始，累了可以暂停。孕产期、有伤病或运动限制时，请先获得专业建议。','Start with a short bodyweight session. Seek professional guidance first if pregnant, postpartum, injured or restricted.')],
 [t('我的数据保存在哪里？','Where do my records go?'),t('游客记录仅保存在这个浏览器。登录后可确认导入本地计划，在其他设备继续。','Guest records stay in this browser. After signing in you can choose to import your plan and sync across devices.')],
 [t('会自动替我改计划吗？','Can the coach change my plan?'),t('临时调整由你确认。训练感受用于推荐下一次的组数和次数，你可以随时换动作或休息。','You approve same-day edits. Previous effort guides suggested sets and repetitions. Swap a move or rest at any time.')]
 ].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>${footer()}</div>`;
}
function workspace(){
 const r=route(),current=routes.indexOf(r);
 return `<div class="workspace"><header>${brand()}<nav aria-label="${t('主要导航','Main navigation')}">${routes.map((p,i)=>`<a href="#${p}" ${p===r?'aria-current="page"':''}>${icon(i,32)}${titles()[i]}</a>`).join('')}</nav>${navTools()}</header>
 <main class="wrap"><div class="bar"><span>${day.replaceAll('-',' / ')} &nbsp; · &nbsp; ${titles()[current]}</span>${button('account',statusLabel(),'quiet','data-sync')}</div>
 ${[homeView,workoutView,foodView,healthView,coachView][current]()}</main>${footer()}</div>`;
}
function render(scroll=false){
 stopMotion();stopMotion=()=>{};const rev=++viewVersion;
 document.documentElement.lang=t('zh-CN','en');
 document.querySelector('link[rel="canonical"]').href='https://formacoach.top/'+(en?'?lang=en':'');
 document.querySelector('meta[name="description"]').content=t('选好时间和器械，免费生成 15、25 或 35 分钟女性健身房或居家训练。免注册跟练，按感受调整动作，查看每周进展与中英文饮食搭配。','Build a free 15, 25 or 35 minute gym or home workout for women. Start without an account, adjust exercises, plan meals and track weekly progress.');
 document.title=t('FORMA 她形 · 女性力量训练与饮食计划','FORMA · Strength training & nutrition for women');
 if(route()!=='discover'&&!buildPlan){
  root.innerHTML=`<main class="boot" role="status">${brand()}<p>${t('正在载入训练和餐单…','Loading workouts and meals…')}</p></main>`;
  loadLibrary().then(()=>{if(viewVersion===rev)render(scroll)}).catch(()=>{
   if(viewVersion===rev)root.innerHTML=`<main class="boot">${brand()}<p>${t('内容暂时无法加载，请检查网络。','Unable to load your library. Check your connection.')}</p>${button('reload',t('重试','Retry'),'black')}</main>`;
  });
  return;
 }
 root.innerHTML=route()==='discover'?landing():workspace();
 if(scroll)window.scrollTo(0,0);
 if(revealToday&&route()==='workout'){revealToday=false;$('#session-today')?.scrollIntoView({block:'start'})}
 if(!openedDemo&&route()==='workout'&&params.has('equipment')&&!busy){
  openedDemo=true;openDirectory(params.get('equipment'));
 }
 if(!openedDemo&&!busy&&route()==='workout'&&params.has('exercise')&&Object.hasOwn(facility.drills,params.get('exercise'))){
  openedDemo=true;
  const key=params.get('exercise');
  if(facility.cardio[key])shelf={slot:null,compare:true};else openShelf('lift');
  liftDetails(key);
 }
 if(!openedDemo&&!busy&&route()==='workout'&&params.has('program')&&(params.get('program')==='full'||Object.hasOwn(groups,params.get('program')))){
  openedDemo=true;void act('program-'+params.get('program')+'-'+(params.get('gear')||''));
 }
 if(!busy&&!openedDemo&&route()==='food'&&params.has('cookbook')){
  openedDemo=true;
  const value=params.get('cookbook'),style=Object.hasOwn(cuisines,value)?value:Object.hasOwn(regions,value)?'cn':cuisineOf(state);
  const u=new URL(location.href);u.searchParams.delete('cookbook');history.replaceState({},'',u);
  openShelf('meal',null,{cuisine:style,flavour:Object.hasOwn(regions,value)?value:'all'});
 }
 if(!busy&&!openedDemo&&['health','home','workout'].includes(route())&&['log','plan'].includes(params.get('cardio'))){
  openedDemo=true;const url=new URL(location.href);url.searchParams.delete('cardio');history.replaceState({},'',url);
  cardioUI().form(params.get('cardio')==='plan');
 }
 if(route()==='discover')import('./brand.js').then(m=>{if(viewVersion===rev)stopMotion=m.installMotion($('.hero canvas'))}).catch(()=>{});
}
const hint=(text)=>`<p class="hint">${text}</p>`;
function explain(p){
 if(p.paused)return t('你记录了不适，今天暂停跟练。出现胸痛、晕厥或严重呼吸困难，请立即寻求当地急救。','You reported discomfort. Pause training. Seek emergency help for chest pain, fainting or severe breathlessness.');
 if(p.tired)return t('今天精力偏低，改为舒适的轻活动，也可以完全休息。','Low energy today. Try gentle movement or take the day off.');
 if(p.kind==='recovery')return t('今天是计划恢复日。按舒适程度活动，完全休息也可以。','A planned recovery day. Move gently or take a full rest.');
 if(p.kind==='walk')return t('穿插轻快步行，保持能自然说话的节奏。','Walk at a pace that lets you talk comfortably.');
 const base=p.easier?t('上次感觉吃力，这次减少次数，只安排一组。','Your last session felt hard. Start with fewer reps and one set.'):p.progress?t('前两次力量训练都很轻松，今天每组可多尝试 1 次。','Your last two strength sessions felt easy. Try one extra rep per set.'):t('从能控制的幅度开始，组间按需休息。','Work in a comfortable range. Rest between sets as needed.');
 return (p.moves?.length&&state.focus&&state.focus!=='full'&&p.moves.some(m=>movements[m.key]?.group===state.focus)?t('重点练习','Focus on ')+muscleName(state.focus)+t('，也兼顾其他部位。','. '):'')+(state.short?t('只调整今天的时长。','Shortened for today only. '):'')+base;
}
function cardioUI(){
  return cardioView({state,day,rows,en,paused:state.ready==='pause',kinds:kinds(),button,minutes,show,submit,
   async save(next,planning,remove,date){
    state=next;
    const saved=persist();
    go(planning?'home':'health');
    const target=$(planning?'#cardio-today':'#cardio-history');
    if(planning&&date!==day&&target.querySelector('details'))target.querySelector('details').open=true;
    target.scrollIntoView({block:'nearest'});
    if(await saved)notify(remove?t('已移除','Removed'):planning?t('有氧计划已保存','Cardio plan saved'):t('有氧记录已保存','Cardio logged'));
   }
  });
}
function week(){
 const start=state.anchor||day;
 return `<div class="week">${Array.from({length:7},(_,i)=>{const date=dayAt(day,i),k=i?weekKind({...state,anchor:start},date):plan().kind;
 return `<div class="${i?'':'current'}"><span>${i?new Intl.DateTimeFormat(t('zh-CN','en'),{weekday:'short',timeZone:'UTC'}).format(new Date(date)):t('今天','Today')}</span><b>${date.slice(8)}</b><small>${!i&&state.done.includes('move')?t('已完成','Done'):{strength:t('力量','Lift'),walk:t('步行','Walk'),recovery:t('恢复','Rest'),pause:t('暂停','Pause')}[k]}</small>${state.cardioSchedule?.[date]?.length?'<small class="ca-flag">'+t('+ 有氧','+ Cardio')+'</small>':''}</div>`}).join('')}</div>`;
}
const programButton=()=>button('program',t('按部位选计划','Choose focus'),'outline program-link');
function homeView(){
 const p=plan(),done=state.done.includes('move'),logged=done?kinds()[state.workoutKind]||t('已记录训练','Logged session'):kinds()[p.kind];
 return `<div class="section-title"><h1>${t('今天的节奏','Your day')}</h1>${button('profile',t('调整计划','Edit plan'),'outline')}</div>
 <div class="today-grid"><section class="spotlight">${picture}<div><div class="eyebrow">FORMA &nbsp; / &nbsp; ${done?'COMPLETE':'TODAY'}</div><h2>${logged}</h2>
 <p>${done?[state.sessionMinutes?minutes(state.sessionMinutes):'',effortText()[efforts.indexOf(state.effort)]].filter(Boolean).join(' · '):p.paused?explain(p):minutes(p.mins)+' &nbsp; · &nbsp; '+(p.kind==='strength'?gearText()[p.gear]:t('轻活动','Light activity'))}</p>
 ${mainButton(p.paused?'checkin':'workout',p.paused?t('更新状态','Check in'):done?t('查看训练','Review session'):t('查看动作','See workout'))}</div></section>
 <section class="daily"><h2>${t('今天的行动','Daily actions')}</h2>${[['workout',1,logged,'move'],['food',2,t('记录一餐','Log a meal'),'meal'],['rest',7,t('留出放松时间','Make time to unwind'),'rest']].map(([a,n,l,k])=>button(a,icon(n)+l+'<strong>'+(state.done.includes(k)?'✓':k==='rest'?'+':'↗')+'</strong>','action-row')).join('')}
 <div class="action-row">${icon(6)}${t('饮水','Water')}<strong>${button('minus','−','','aria-label="'+t('少一杯','Remove a glass')+'"')} ${state.water} ${button('plus','+','','aria-label="'+t('加一杯','Add a glass')+'"')}</strong></div></section></div>
 ${cardioUI().todayCard()}
 <section class="slab"><div class="section-title"><h2>${t('未来七天','Next seven days')}</h2>${done?'':button('checkin',t('今天有点累？','Low energy?'),'quiet')}</div>${week()}${programButton()}${hint(done?t('今天已记录。调整偏好会用于之后的计划。','Today is logged. Changes apply to upcoming sessions.'):explain(p))}</section>
 <div class="footer-actions">${button('share',t('分享训练邀请','Invite a friend'),'outline')}${button('account',cloud.user?t('账户设置','Account settings'):t('登录以跨设备同步','Sign in to sync'),'outline')}</div>`;
}
const moveTitle=m=>exercises[m.key][+en],cue=m=>exercises[m.key][2+(+en)];
const dose=m=>m.sets?`${m.sets}${t(' 组 × ',m.sets===1?' set × ':' sets × ')}${m.reps}${movements[m.key]?.side?t(' 次/侧',' reps/side'):t(' 次',' reps')} · ${minutes(m.mins)}`:minutes(m.mins);
const safety=()=>t('时长包含休息，完成建议次数即可。疼痛、头晕或不舒服请停止。','Time includes rest. Stop once you reach the suggested reps. Stop for pain, dizziness or discomfort.');
function gearShortcut(){
 return `<div class="gear-shortcut"><b>${t('选器械，比较 3 套组合','Compare three routines')}</b>
 <div>${Object.entries(gearText()).map(([key,label])=>button('program-'+(state.focus||'full')+'-'+key,label,'','aria-pressed="'+(key===state.gear)+'"')).join('')}</div></div>`;
}
function directoryButton(){
 return button('directory',t('器械库','Equipment')+'<strong>'+facility.machines.length+'</strong>','library-link');
}
function workoutView(){
 const group=new URL(location.href).searchParams.get('compare')||(params.has('equipment')&&params.get('equipment')==='cardio'?'cardio':state.focus);
 return `<div class="section-title gc-heading"><h1>${t('健身房器械','Gym studio')}</h1><div>${directoryButton()}${button('jumpToday','<span class="gc-short">'+t('今日','Today')+'</span><span class="gc-long">'+t('今日训练','Today’s routine')+'</span> ↓','outline')}</div></div>
 ${compareMarkup(group,en)}
 ${cardioUI().todayCard()}
 <section class="workout-plan" id="session-today">${todayView()}</section>`;
}
function todayView(){
 const p=plan(),done=state.done.includes('move'),next=p.moves.findIndex(m=>!m.done);
 if(done)return `<div class="section-title"><h1>${t('今日训练记录','Today’s workout')}</h1></div><div class="split">
 <section class="focus">${icon(3,120)}<h2>${kinds()[state.workoutKind]||t('已完成','Complete')}</h2><p>${state.sessionMinutes?minutes(state.sessionMinutes):t('未记录时长','Time not recorded')}</p>${mainButton('health',t('查看进展','See progress'))}</section>
 <section class="moves"><h2>${t('训练感受','Effort')}</h2><p>${effortText()[efforts.indexOf(state.effort)]||t('未填写','Not recorded')}</p>
 ${hint(t('今天已记录。调整偏好会用于之后的计划。','Today is logged. Changes apply to upcoming sessions.'))}
 <div class="footer-actions">${allLifts()}${programButton()}${button('profile',t('调整后续计划','Edit future plan'),'outline')}${button('share',t('邀请朋友','Invite a friend'),'outline')}</div></section></div>`;
 const action=p.paused?'checkin':next<0?'finish':'begin';
 return `<div class="section-title train-head"><h1>${p.kind==='strength'&&Object.hasOwn(groups,state.focus)?muscleName(state.focus)+t('重点训练',' focus'):kinds()[p.kind]}</h1><div class="train-actions">${allLifts()}${programButton()}${button('profile',t('调整计划','Edit plan'),'outline')}</div></div>
 ${gearShortcut()}
 <div class="split"><section class="focus"><div class="eyebrow">FORMA / SESSION${p.kind==='strength'?'　·　'+gearText()[p.gear]+' / '+'ABC'[state.variant||0]:''}</div>
 ${p.kind==='strength'?`<div class="focus-lifts">${p.moves.slice(1,4).filter(m=>movements[m.key]).map(m=>button('preview-'+m.key,exerciseImage(m.key)+'<span>'+exercises[m.key][+en]+'</span>')).join('')}</div>`:icon(p.paused?7:1,145)}
 <h2>${p.paused?t('休息一下','Time to rest'):minutes(p.mins)}</h2>
 <p>${explain(p)}</p>
 ${mainButton(action,p.paused?t('更新状态','Check in'):next<0?t('记录训练感受','Finish & reflect'):next===0?t('开始跟练','Start session'):t('继续跟练','Resume session'))}
 ${!p.paused?button('checkin',p.mins===15?t('调整今天的状态或器械','Change energy or gear'):t('只有 15 分钟，或有点累？','Short on time or energy?'),'text'):''}</section>
 <section class="moves"><h2>${p.paused?t('先照顾好自己','Take care'):t('动作安排','Your routine')}</h2>
 ${p.kind==='strength'?`<p class="swap-hint">${t('点动作名看 3D 示范，点「换动作」从同部位挑选。','Tap a name for 3D. Select Swap to browse alternatives.')}</p>`:''}
 ${p.moves.map(moveLine).join('')}
 ${hint(p.paused?t('恢复前请先咨询合适的专业人士。','Seek professional guidance before resuming.'):safety())}
 ${!p.paused?button('finish',t('已自行练过？补记训练','Trained on your own? Log it'),'text'):button('home',t('回到今日计划','Back to today'),'text')}</section></div>`;
}
function adjustForm(pause=false){
 show(t('只调整今天','Just for today'),`<form id="adjust">${optionSet('ready',t('现在感觉如何？','How do you feel?'),{good:t('状态好','Ready'),low:t('精力不足','Low energy'),pause:t('身体不适','Unwell')},pause?'pause':state.ready||(state.adjusted?'low':'good'))}
 ${tick('short',t('今天只有 15 分钟','Only 15 minutes'),state.short)}${tick('bodyOnly',t('今天用徒手动作','Bodyweight today'),state.bodyOnly)}
 ${hint(t('不适时暂停跟练。如有已练动作，调整会重置今天的步骤。','Feeling unwell pauses training. Edits restart today’s steps.'))}${submit(t('确认调整','Apply changes'))}</form>`)
}
const tick=(name,label,checked=false,required=false)=>`<label class="tick"><input name="${name}" type="checkbox" ${checked?'checked':''} ${required?'required':''}><span>${label}</span></label>`;
const submit=label=>`<button class="primary" type="submit">${label} ${arrow}</button>`;
function preferences(){
 show(t('我的计划','My plan'),`<form id="prefs">
 ${optionSet('goal',t('目标','Goal'),goalsText(),goals.indexOf(state.goal))}
 ${optionSet('minutes',t('每次时长','Duration'),Object.fromEntries(['15','25','35'].map(m=>[m,minutes(m)])),state.minutes)}
 ${optionSet('frequency',t('每周活动天数','Active days per week'),{2:'2',3:'3',4:'4'},state.frequency)}
 ${optionSet('level',t('基础','Experience'),{new:t('刚开始','Beginner'),regular:t('规律训练','Regular')},state.level)}
 ${optionSet('gear',t('常用器械','Equipment'),gearText(),state.gear)}
 ${optionSet('focus',t('力量日重点部位','Strength-day focus'),{full:muscleName('full'),...groupOpts()},state.focus||'full')}
 ${optionSet('diet',t('饮食偏好','Food preference'),dietText(),state.diet)}
 ${hint(t('健身房计划会优先安排器械动作。更改设置前请确认可用的设备。','Gym plans prioritise machines and weights. Check what is available before you train.'))}
 ${submit(t('保存计划','Save plan'))}</form>`)
}
function changePlan(patch){
 if(state.done.includes('move'))return notify(t('今天的训练已记录。','Today’s session is already logged.'));
 state=updatePreferences(state,day,patch);persist();go('workout');
}
function guide(i){
 const m=plan().moves[i];if(!m)return;
 show(moveTitle(m),`<div class="guided"><div class="eyebrow">0${i+1} / 05 &nbsp; · &nbsp; ${dose(m)}</div>
 ${demo(m.key,'guide')}<p>${cue(m)}</p>
 ${movements[m.key]?`<details class="tip-panel"><summary>${muscleName(movements[m.key].group)} · ${t('动作要领与纠错','Technique and form checks')}</summary>${labeled(t('主要肌肉','Muscles'),tr(movements[m.key].muscles))}${labeled(t('纠正','Form'),tr(movements[m.key].avoid))}${labeled(t('简化','Easier'),tr(movements[m.key].easier))}</details>`:''}
 <div class="controls"><div class="dial"><strong id="timer"></strong></div>${button('pause',t('暂停','Pause'),'outline') }${mainButton('next-'+i,i===4?t('完成整理','Finish'):t('完成这一项','Complete step'))}</div>
 ${i?button('back-'+(i-1),t('上一个动作','Previous step'),'text'):''}
 ${hint(safety())}</div>`,'session');
 const total=m.mins*60000;clock={end:Date.now()+total,rest:total,running:true};
 function display(){
  if(clock.running)clock.rest=Math.max(0,clock.end-Date.now());
  const sec=Math.ceil(clock.rest/1000);
  $('#timer').textContent=[Math.floor(sec/60),sec%60].map(v=>String(v).padStart(2,'0')).join(':');
  $('.dial').style.setProperty('--arc',360*clock.rest/total+'deg');
  if(!sec){clearInterval(timerHandle);clock.running=false;const b=$('[data-do="pause"]');b.disabled=true;b.textContent=t('时间到','Time up')}
 }
 display();timerHandle=setInterval(display,200);modalCleanup=()=>clearInterval(timerHandle)
}
function finishForm(){
 if(plan().paused||state.done.includes('move'))return;
 show(t('今天练得怎么样？','How did that feel?'),`<form id="finish">${optionSet('effort',t('训练感受','Effort'),effortText(),-1)}
 <label>${t('实际训练分钟数','Actual minutes')}<input name="duration" type="number" min="1" max="60" required inputmode="numeric" placeholder="${t('计划为 ','Planned ')+minutes(plan().mins)}"></label>
 ${hint(t('只填本次主训练时长。有氧可在保存后单独记录。','Enter only this session. Log any extra cardio separately after saving.'))}${submit(t('保存本次训练','Save session'))}</form>`)
}
const tr=a=>a[+en],muscleName=k=>groups[k]?tr(groups[k]):t('全身','Full body');
const levelName=k=>k==='new'?t('入门','Beginner'):t('进阶','Intermediate');
const slotName=i=>[t('早餐','Breakfast'),t('午餐','Lunch'),t('晚餐','Dinner')][i];
const dietName=k=>({p:t('纯植物','Plant-based'),v:t('含蛋或奶','Egg or dairy'),a:t('肉类或水产','Meat or seafood')})[k];
const groupOpts=()=>Object.fromEntries(Object.keys(groups).map(g=>[g,muscleName(g)]));
const lab=(k,v)=>`<span class="tag" data-kind="${k}">${v}</span>`;
const labels=(m)=>lab('group',muscleName(m.group))+lab('gear',equipmentName(m,en))+lab('level',levelName(m.level));
const lines=steps=>`<ol class="instructions">${steps.map(pair=>`<li>${esc(tr(pair))}</li>`).join('')}</ol>`;
const labeled=(k,v)=>`<p class="fact"><b>${k}</b> ${esc(v)}</p>`;
function technique(key,full=true){
 const m=movements[key];
 if(!m)return `<p>${exercises[key][2+(+en)]}</p>`;
 return `<div class="technique">${full?`<div class="tags">${labels(m)}</div>`:''}
 ${labeled(t('主要参与肌肉','Muscles involved'),tr(m.muscles))}
 ${lines(m.steps)}
 ${labeled(t('常见错误与纠正','Form check'),tr(m.avoid))}
 ${labeled(t('降低难度','Easier option'),tr(m.easier))}
 ${m.side?hint(t('标注次数为每侧次数。两侧都做一次，才算一组。','Repetitions are per side. Do both sides to complete a set.')):''}</div>`
}
function moveLine(m,i){
 const data=movements[m.key];
 return `<div class="move"><b>${m.done?'✓':'0'+(i+1)}</b><details><summary>${data?`<span class="group-note">${muscleName(data.group)} · ${equipmentName(data,en)}</span>`:''}${moveTitle(m)} <span class="demo-badge">▷ 3D</span><small>${dose(m)}</small></summary>
 ${demo(m.key,'inline')}${technique(m.key,false)}${data&&!m.done?button('swap-'+i,t('快速换一个','Quick swap'),'outline'):''}
 </details>${m.done?'':button((data?'pick-':'swap-')+i,data?t('换动作','Swap'):t('换一个','Swap'),'quiet','aria-label="'+t('换一个动作，当前为 ','Swap exercise, currently ')+moveTitle(m)+'"')}</div>`
}
async function chooseMove(i,key,strict=false){
 if(today()!==day){notify(t('日期已变化，请刷新后再换动作。','The day changed. Reload before swapping.'));return}
 const p=plan();
 if(state.done.includes('move')||!(strict?planAlternatives(p,i):candidates(p,i)).includes(key)||p.moves[i].key===key)return;
 state.anchor||=day;state.configured=true;state.swaps=0;
 state.moveIds=p.moves.map((item,index)=>index===i?key:item.key);
 if(state.moveSchedule?.[day]){delete state.moveSchedule[day];if(!Object.keys(state.moveSchedule).length)delete state.moveSchedule}
 closeDialog();const saving=persist();render();if(await saving)notify(t('已换成 ','Switched to ')+exercises[key][+en]);
}
function allLifts(){
 return button('library',t('动作库','Exercises')+`<strong>${Object.keys(movements).length}</strong>`,'library-link');
}
let shelf=null;
const selectControl=(k,label,options,current)=>`<label class="filter-control"><span>${label}</span><select data-filter="${k}">${Object.entries(options).map(([val,l])=>`<option value="${val}" ${String(current)===val?'selected':''}>${l}</option>`).join('')}</select></label>`;
const dishes=()=>[0,1,2].map((i)=>{const id=state.meals?.[i];return recipes[id]?.slot===i?id:menuFor(state,day)[i]});
function openShelf(type,slot=null,selection={}){
 const lift=type==='lift',m=lift&&slot!==null?movements[plan().moves[slot]?.key]:null;
 shelf={type,slot,cuisine:cuisineOf(state),flavour:groupOf(state),...selection,query:'',group:m?.group||'all',gear:m?'mine':'all',level:'all',time:'all',meal:slot===null?'all':String(slot),scroll:0};
 drawShelf();
}
const gymFilters=()=>({cable:t('龙门架','Cables'),weights:t('哑铃','Dumbbells'),butterfly:t('蝴蝶机','Pec deck'),smith:t('史密斯机','Smith'),barbell:t('杠铃','Barbells'),machine:t('固定器械','Machines')});
function openDirectory(zone='all'){
 shelf={directory:true,slot:null,entry:null,scroll:0,query:'',zone:Object.hasOwn(facility.zones,zone)?zone:'all'};
 drawDirectory();
}
function drawDirectory(){
 const {entry,zone,query,scroll}=shelf;
 const title=entry?tr(entry.name):t('健身房器械库','Equipment library');
 if(entry){
  const items=entry.keys.map(k=>{const m=facility.drills[k];
   return button('lift-'+k,exerciseImage(k)+`<span><b>${tr(m.name)}</b><em>${tr(m.cue||cues[k])}</em><small>${muscleName(m.group)} · ${levelName(m.level)}</small></span>`+arrow,'result-row lift-entry');
  }).join('');
  show(title,button('allStations',t('← 全部器械','← All equipment'),'text back-link')+items,'directory library');return;
 }
 const tabs={all:['全部','All'],...facility.zones};
 const prompt=t('搜器械、动作或部位，如「划船」','Search equipment, exercise or muscle');
 show(title,`<input id="station-search" aria-label="${prompt}" type="search" placeholder="${prompt}" autocomplete="off" value="${esc(query)}">
  <div class="gym-filters gym-zones">${Object.entries(tabs).map(([k,v])=>button('zone-'+k,tr(v),'','aria-pressed="'+(zone===k)+'"')).join('')}</div>
  <div class="station-count" aria-live="polite"></div><div class="station-grid"></div>`,'directory');
 directoryResults();modal.scrollTop=scroll;
}
function directoryResults(){
 const items=facility.machines.filter(m=>(shelf.zone==='all'||shelf.zone===m.zone)&&facility.stationMatches(m,shelf.query));
 const n=items.reduce((sum,x)=>sum+x.keys.length,0);
 $('.station-count').textContent=t(items.length+' 种器械 · '+n+' 个 3D 动作',items.length+' stations · '+n+' 3D exercises');
 $('.station-grid').innerHTML=items.map(m=>button('station-'+m.keys[0],exerciseImage(m.keys[0])+`<b>${tr(m.name)}</b><small>${tr(facility.zones[m.zone])} · ${m.keys.length}${t(' 个动作',' in 3D')} ↗</small>`,'station-tile')).join('')||button('zone-all',t('没有匹配项，查看全部器械','No matches. Show all equipment'),'text');
}
function drawShelf(){
 const q=shelf,lift=q.type==='lift',slot=q.slot;
 const title=lift?t('力量动作库','Exercise library'):t('三餐食谱库','Recipe library');
 const prompt=lift?t('搜索动作或肌肉，如臀桥、股四头肌','Search movement or muscle'):t('搜菜名、食材或风味','Search dish, ingredient or style');
 const context=lift?(slot===null?t('按肌群和器械查找，点开查看动作分解。','Pick a muscle or equipment and open any movement.') :
 t('替换第 ','Replace step ')+(slot+1)+t(' 项 · ',' · ')+moveTitle(plan().moves[slot])):t('已按饮食偏好筛选 · ','Diet preference · ')+dietText()[state.diet];
 show(title,`<p class="library-intro">${context}</p>${lift?'':cuisinePicker(q,true)}
 ${lift?`<div class="gym-filters">${Object.entries(gymFilters()).map(([k,v])=>button('gymFilter-'+k,v,'','data-gym-filter="'+k+'" aria-pressed="'+(q.gear===k)+'"')).join('')}</div>`:''}
 <div class="shelf-controls"><input id="library-q" aria-label="${prompt}" autocomplete="off" type="search" placeholder="${prompt}" value="${esc(q.query)}">
 <div class="selectors">${lift?selectControl('group',t('训练部位','Muscle'),{all:t('全部肌群','All muscles'),...groupOpts()},q.group)+
 selectControl('gear',t('器械','Gear'),{all:t('全部器械','Any gear'),mine:t('适合我的','My plan'),...gearOptions(en),weights:gymFilters().weights+' + '+t('训练凳等','bench etc.'),butterfly:gymFilters().butterfly},q.gear)+
 selectControl('level',t('难度','Level'),{all:t('全部难度','Any level'),new:levelName('new'),regular:levelName('regular')},q.level):
 selectControl('meal',t('用餐时段','Meal'),slot===null?{all:t('全部餐次','All meals'),0:slotName(0),1:slotName(1),2:slotName(2)}:{[slot]:slotName(slot)},q.meal)+
 selectControl('time',t('预计用时','Prep & cook'),{all:t('不限时间','Any time'),15:t('15 分钟内','Up to 15 min'),20:t('20 分钟内','Up to 20 min'),30:t('30 分钟内','Up to 30 min')},q.time)}</div>
 <div class="line-count"><span id="library-total" aria-live="polite"></span>${button('filtersClear',t('重置筛选','Reset filters'),'quiet')}</div></div>
 <div id="results"></div>`,'library');
 listResults();modal.scrollTop=q.scroll;
}
function listResults(){
 const q=shelf,lift=q.type==='lift',p=plan(),query=q.query.toLocaleLowerCase().trim();
 const match=items=>items.flat(Infinity).join(' ').toLocaleLowerCase().includes(query);
 const suitable=availableLifts(p.gear,p.level),current=dishes(),chosen=p.moves.map(v=>v.key);
 for(const b of modal.querySelectorAll('[data-gym-filter]'))b.setAttribute('aria-pressed',String(b.dataset.gymFilter===q.gear));
 const result=lift?Object.entries(movements).filter(([key,m])=>
 (q.group==='all'||q.group===m.group)&&(q.level==='all'||q.level===m.level)&&
 (q.gear==='all'||q.gear==='weights'&&(m.gear==='dumbbell'||m.equipment==='bench')||q.gear==='butterfly'&&['pecdeck','reversepec'].includes(key)||q.gear===m.gear||q.gear===m.equipment||q.gear==='mine'&&suitable.includes(key)&&(p.gear!=='gym'||m.gear!=='body'))&&match([m.name,m.aliases||[],cues[key],m.muscles,groups[m.group],gearLabels[m.gear],equipmentName(m,true),equipmentName(m,false)])
 ).sort(([a],[b])=>Number(chosen.includes(a))-Number(chosen.includes(b))||Number(movements[b].gear===p.gear)-Number(movements[a].gear===p.gear)).map(([key,m])=>
 button('lift-'+key,`${exerciseImage(key)}<span><b>${esc(tr(m.name))}</b><em class="lift-hint">${esc(tr(cues[key]))}</em><small>${muscleName(m.group)} · ${equipmentName(m,en)} · ${levelName(m.level)}</small></span>${chosen.includes(key)?lab('selected',t('今日','Today')):arrow}`,'result-row lift-entry')):
 [0,1,2].filter(i=>q.meal==='all'||String(i)===q.meal).flatMap(i=>mealPool({...state,cuisine:q.cuisine,flavour:q.flavour},i)).filter(id=>{
  const r=recipes[id];return (q.time==='all'||r.minutes<=Number(q.time))&&match([r.name,recipeGroup(r),cuisines[r.cuisine],r.pairing||[],r.protein,r.ingredients.map(v=>v.slice(0,2)),r.name[0].replaceAll('番茄','西红柿').replaceAll('土豆','马铃薯').replaceAll('青菜','小白菜'),r.ingredients.map(v=>v[0].replaceAll('番茄','西红柿').replaceAll('土豆','马铃薯'))])
 }).map(id=>{const r=recipes[id];return button('recipe-'+id,`<span><b>${esc(tr(r.name))}</b>${r.pairing?`<em class="blend-note">${esc(tr(r.pairing))}</em>`:''}<small>${slotName(r.slot)} · ${tr(recipeGroup(r))} · ${minutes(r.minutes)} · ${calories(r.kcal)}</small></span>${current.includes(id)?lab('selected',t('今日','Today')):arrow}`,'result-row')});
 $('#library-total').textContent=String(result.length)+(lift?t(' 个动作',' exercises'):t(' 道食谱',' recipes'));
 $('#results').innerHTML=result.join('')||`<p class="empty">${t('没有匹配项。换个关键词，或重置筛选。','No matches. Try a different keyword or reset filters.')}</p>`;
}
modal.addEventListener('input',e=>{
 if(e.target.id==='station-search'){shelf.query=e.target.value;directoryResults()}
 if(e.target.id==='library-q'){shelf.query=e.target.value;listResults()}
});
modal.addEventListener('change',e=>{
 if(e.target.dataset.filter==='flavour'){shelf.flavour=e.target.value;shelf.scroll=0;listResults();return}
 if(e.target.dataset.filter){shelf[e.target.dataset.filter]=e.target.value;listResults()}
});
function returnToList(){
 if(shelf?.directory)return button('backDirectory',shelf.entry?'← '+tr(shelf.entry.name):t('← 返回器械库','← Back to equipment'),'text back-link');
 if(shelf?.compare)return button('close',t('← 返回器械对比','← Back to comparison'),'text back-link');
 if(modal.classList.contains('library'))shelf.scroll=modal.scrollTop;
 return button('shelfBack','← '+t('返回目录','Back to library'),'text back-link');
}
function liftDetails(key){
 const locationKey=facility.byKey[key];
 if(shelf?.directory&&!shelf.entry&&modal.classList.contains('directory'))shelf.scroll=modal.scrollTop;
 if(facility.cardio[key]){
  const m=facility.cardio[key];
  const explain=t('可加入未来七天的计划，或直接记录今天完成的有氧。','Schedule a session for the next seven days or log today’s cardio.');
  return show(tr(m.name),returnToList()+`<div class="demo-layout">${demo(key)}<div class="technique">
   <div class="tags">${lab('gear',tr(locationKey.name))}${lab('level',levelName(m.level))}</div>
   ${labeled(t('参与肌肉','Muscles involved'),tr(m.muscles))}${lines(m.steps)}
   ${labeled(t('动作纠正','Form check'),tr(m.avoid))}${labeled(t('降低难度','Easier option'),tr(m.easier))}
   ${hint(explain)}<div class="ca-actions">${cardioUI().toPlan(key)}${cardioUI().toLog(key)}</div>${hint(safety())}${button('directory-cardio',t('看全部有氧器械','Browse cardio')+arrow,'text')}</div></div>`,'article-dialog motion-card');
 }
 const m=movements[key],p=plan(),at=shelf.slot;
 const usable=p.kind==='strength'&&!state.done.includes('move');
 const sameGroup=shelf.compare||shelf.directory||at!==null;
 const free=[1,2,3].filter(i=>usable&&(sameGroup?planAlternatives(p,i):candidates(p,i)).includes(key)&&p.moves[i].key!==key);
 const present=p.moves.some(v=>v.key===key);
 const slotChoices=at===null?free:free.filter(i=>i===at);
 const reason=present?t('已在今天的计划中。','Already in today’s routine.'):
 !usable?t('当前为查阅模式。只有未完成的力量日可以加入动作。','Browse only. You can add a move on an unfinished strength day.'):
 !availableLifts(p.gear,p.level).includes(key)?t('这个动作与今天的器械或训练基础不匹配。请先确认实际条件，再调整计划。','This exercise does not match your current equipment or experience. Check your plan settings first.'):
 sameGroup?t('今天没有同部位的可替换动作，可以打开下方计划选择训练日。','No matching slot today. Open the plan below to choose a training day.'):t('今天没有可替换的力量动作。','No editable strength blocks remain today.');
 const slots=slotChoices.length?`<div class="replace-options"><h3>${t('换入今天的计划','Use today')}</h3>${slotChoices.map(i=>button('useMove-'+key+'-'+i,t('替换 ','Replace ')+moveTitle(p.moves[i])+arrow,'outline')).join('')}</div>`:hint(reason);
 show(tr(m.name),returnToList()+`<div class="demo-layout">${demo(key)}<div>${locationKey?`<p class="station-key">${tr(locationKey.name)} · ${tr(facility.zones[locationKey.zone])}</p>`:''}${technique(key)}${slots}${hint(safety())}
 ${button('program-'+m.group,muscleName(m.group)+t('训练计划',' program')+arrow,'text','data-gear="'+(shelf.compare||shelf.directory?'gym':m.gear)+'" data-station="'+key+'"')}</div></div>`,'article-dialog motion-card');
}
async function setDish(id){
 const r=recipes[id],slot=r.slot,offset=mealOffset(state,day,slot,id);
 if(!suitsDiet(r,state.diet)||state.meals?.[slot]>=0)return;
 if(offset>=0){state.rotation||=state.menu||[0,0,0];state.rotation[slot]=offset;delete state.menu}
 if(offset<0){state.mealChoices||=[-1,-1,-1];state.mealChoices[slot]=id}
 else if(state.mealChoices)state.mealChoices[slot]=-1;
 closeDialog();const saved=persist();render();if(await saved)notify(t('已换入','Updated ')+slotName(slot));
}
const calories=v=>v+t(' 千卡',' kcal');
function sources(r){
 const info=r.nutrition.map((v,j)=>`<li><b>${esc(tr(r.ingredients[j]))}</b> · ${v.source} ${esc(v.sourceId)} · ${calories(Math.round(v.kcalPer100g))} / 100 g<br>${esc(v.sourceName)}${tr(v.note)?'<br>'+esc(tr(v.note)):''}</li>`).join('');
 return `<details class="energy-source"><summary>${t('热量怎么算？查看食材来源','How calories are estimated')}</summary>
 <p>${t('按可食部分的克重和每 100 克能量计算，逐项取整后相加。液体按估算密度换算。带 * 的食材采用相近食品的数据。','Each edible weight is multiplied by the energy per gram and rounded before summing. Liquid densities are estimates. * indicates a similar food used as a proxy.')}</p>
 <ul>${info}</ul><p>© Food Standards Australia New Zealand · <a href="https://www.foodstandards.gov.au/science-data/food-nutrient-databases/afcd/data-files" target="_blank" rel="noopener noreferrer">AFCD 3</a> / <a href="https://www.foodstandards.gov.au/science-data/food-nutrient-databases/ausnut/data-files" target="_blank" rel="noopener noreferrer">AUSNUT 2023</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a> · <a href="https://fdc.nal.usda.gov/" target="_blank" rel="noopener noreferrer">USDA FoodData Central</a></p></details>`;
}
function recipeDetails(id,origin='shelf'){
 const r=recipes[id],slot=r.slot,logged=state.meals?.[slot]>=0,active=dishes()[slot]===id;
 const back=origin==='shelf'?returnToList():origin==='week'?button('weekMeals','← '+t('七日餐单','Weekly menu'),'text back-link'):'';
 const canSwap=suitsDiet(r,state.diet)&&!logged&&!active;
 const apply=canSwap?mainButton('useDish-'+id,t('换作今天的','Use for today’s ')+slotName(slot)):hint(active?t('这是今天的','Today’s ')+slotName(slot):t('如需更换，请先撤销今天这餐的记录。','Undo the logged meal before swapping.'));
 show(esc(tr(r.name)),`${back}<div class="tags">${lab('group',slotName(slot))}${lab('cuisine',tr(recipeGroup(r)))}${lab('gear',minutes(r.minutes))}${lab('level',dietName(r.diet))}</div>
 ${r.pairing?`<p class="blend-detail">${esc(tr(r.pairing))}</p>`:''}
 <div class="energy-head"><span>${t('每份估计热量','Estimated per serving')}</span><strong>≈ ${calories(r.kcal)}</strong></div>
 ${labeled(t('主要蛋白质来源','Main protein source'),tr(r.protein))}
 <h3>${t('食材 · 1 人份参考','Ingredients · one serving')}</h3>
 <ul class="portion-list">${r.ingredients.map((item,j)=>{
 const n=r.nutrition[j];
 return `<li><span>${esc(tr(item))}${n.approximate?' *':''}<small>${esc(item[2+(+en)])}${n.ml?' ≈ '+n.grams+t(' 克',' g'):''}</small></span><b>${calories(n.kcal)}</b></li>`}).join('')}</ul>
 ${sources(r)}
 ${labeled(t('过敏原提示','Allergen notes'),tr(r.allergens))}
 <h3>${t('制作步骤','Method')}</h3>${lines(r.steps)}
 ${hint(t('热量随品牌、用油和做法变化，不能作为个人摄入目标。备餐时间假定标注的熟食已备好。请核对包装、交叉接触和个人饮食要求。','Estimates vary with brands, oil and cooking methods. These are not individual intake goals. Timing assumes listed cooked ingredients are ready. Adjust portions and check labels, cross-contact and dietary needs.'))}
 ${apply}`,'article-dialog');
}
function weekMeals(){
 const week=mealWeek(state,day),small=[0,1,2].some(i=>mealPool(state,i).length<7);
 show(t('七日餐单','Weekly menu'),hint(cuisineLabel(state)+' · '+dietText()[state.diet])+ (small?hint(t('当前筛选下部分餐次不足 7 道，轮换一遍后会重复。','Some meals have fewer than seven options and repeat after a full cycle.')):'')+hint(t('同一风味内换餐，后续菜单跟着轮换。跨风味自选只替换今天这一餐。点菜名可看做法。','Swaps in this style shift your rotation. Other styles apply to today only. Select a dish for the method.'))+
 week.map((ids,n)=>`<div class="daymenu"><b>${n?dayAt(day,n).slice(5).replace('-',' / '):t('今天','Today')}</b>${ids.map((id,i)=>button('weekDish-'+id,`<small>${slotName(i)}</small><span>${esc(tr(recipes[id].name))}<em class="week-origin">${tr(recipeGroup(recipes[id]))}</em></span>${arrow}`,'result-row')).join('')}</div>`).join(''),'article-dialog')
}
function mealMark(i){
 const art=[
  '<path d="M3 17h26m-21 4h16m-12 4h8M9 17a7 7 0 0114 0M16 3v3M5 8l2 2m20-2-2 2"/>',
  '<circle cx="16" cy="16" r="7"/><path d="M16 2v4m0 20v4M2 16h4m20 0h4M6 6l3 3m14 14 3 3M26 6l-3 3M9 23l-3 3"/>',
  '<path d="M26 20A11 11 0 0112 6a11 11 0 1014 14zM23 4v8m-4-4h8m0 5v4m-2-2h4"/>'
 ];
 return `<svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${art[i]}</svg>`;
}
function cuisineLabel(s){
 const style=cuisineOf(s);
 return tr(subgroups(style)?.[groupOf(s)]||cuisines[style]);
}
function cuisinePicker(s,library=false){
 const style=cuisineOf(s),group=groupOf(s),groups=subgroups(style);
 const choices=Object.entries(cuisines).map(([k,v])=>button((library?'shelfStyle-':'foodStyle-')+k,tr(v),'','aria-pressed="'+(style===k)+'"')).join('');
 const tabs=`<div class="cuisine-tabs" role="group" aria-label="${t('菜式','Cuisine')}">${choices}</div>`;
 if(library)return `<div class="library-cuisine">${tabs}${groups?selectControl('flavour',style==='cn'?t('地区','Region'):t('搭配','Blend'),Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,tr(v)])),group):''}</div>`;
 const keys=groups?Object.keys(groups):[];
 const visible=keys.slice(0,5);
 if(groups&&!visible.includes(group))visible.push(group);
 const options=visible.map(k=>button('foodGroup-'+k,tr(groups[k]),'','aria-pressed="'+(group===k)+'"')).join('');
 const more=style==='cn'?button('foodRegions',t('更多地区','More')+' <span aria-hidden="true">⌄</span>','regions-open','aria-haspopup="dialog"'):'';
 return `<section class="cuisine-panel">
  ${tabs}
  ${groups?`<div class="flavour-options ${style}" role="group" aria-label="${t('选择风味','Choose a style')}">${options}${more}</div>`:''}
 </section>`;
}
function regionDialog(){
 const label=t('选择中餐地区','Chinese regions');
 const options=Object.entries(regions).map(([k,v])=>{
  const count=[0,1,2].reduce((n,i)=>n+mealPool({...state,cuisine:'cn',flavour:k},i).length,0);
  return button('foodGroup-'+k,'<b>'+tr(v)+'</b><small>'+count+t(' 道',' dishes')+'</small>','','aria-pressed="'+(groupOf(state)===k)+'"');
 }).join('');
 show(label,hint(t('按地方风味改编的家常做法，数量已按饮食偏好筛选。','Home adaptations by region, filtered by your dietary preference.'))+`<div class="region-grid">${options}</div>`,'region-dialog');
}
function restartRotation(){
 delete state.menu;delete state.mealChoices;delete state.rotation;
 for(const [slot,id] of (state.meals||[]).entries()){
  if(id<0)continue;
  const offset=mealOffset(state,day,slot,id);
  if(offset>0){state.rotation||=[0,0,0];state.rotation[slot]=offset}
 }
}
function changeCuisine(style,group){
 if(!Object.hasOwn(cuisines,style)||group!=='all'&&!Object.hasOwn(subgroups(style)||{},group))return;
 if(modal.open)closeDialog();
 if(cuisineOf(state)===style&&groupOf(state)===group)return;
 state.cuisine=style;state.flavour=group;restartRotation();
 update();
 const button=$('[data-do="foodGroup-'+group+'"]')||$('[data-do="foodStyle-'+style+'"]');
 button?.focus({preventScroll:true});
}
function foodView(){
 const ids=dishes();
 const counts=ids.map((_,i)=>mealPool(state,i).length);
 const locked=ids.every((_,i)=>state.meals?.[i]>=0||counts[i]<2&&!(state.mealChoices?.[i]>=0));
 return `<div class="section-title food-head"><h1>${t('今天吃什么','On the menu')}</h1>${button('shopping',t('采购清单','Grocery list'),'outline')}</div>
 ${cuisinePicker(state)}
 <div class="meal-tools"><div class="filters">${Object.entries(dietText()).map(([key,v])=>button('diet-'+key,v,'outline','aria-pressed="'+(state.diet===key)+'"')).join('')}</div>
 <div class="meal-links">${button('cookbook',t('食谱库','Recipes')+`<strong>${counts.reduce((a,b)=>a+b,0)}</strong>`,'library-link') }${button('weekMeals',t('七日餐单','Weekly menu'),'quiet') }${!locked?button('shuffle',t('换一组','Refresh menu'),'quiet'):''}</div></div>
 ${counts.some(n=>n<2)?hint(t('当前筛选下部分餐次只有一道菜。点「自选」可从其他风味搭配。','Some meals have one option. Browse other styles to mix and match.')):''}
 <section class="meals">${ids.map((id,i)=>{
 const logged=state.meals?.[i]>=0,r=recipes[id];
 return `<article class="plate plate-${i}">
 <div class="plate-head"><div class="eyebrow">${mealMark(i)} ${slotName(i)}</div><small>${minutes(r.minutes)}</small></div>
 <div class="dish-origin">${r.pairing?esc(tr(r.pairing)):tr(recipeGroup(r))}</div>
 <button type="button" data-do="readDish-${id}" class="recipe-title"><h2>${esc(tr(r.name))}</h2>${arrow}</button>
 <div class="plate-summary"><div class="plate-energy">≈ ${calories(r.kcal)} <small>/ ${t('份','serving')}</small></div>${lab('meal',dietName(r.diet))}<p>${esc(r.ingredients.slice(0,4).map(v=>tr(v)).join(t('、',', ')))}</p></div>
 <div class="meal-actions">${button('readDish-'+id,t('做法与食材热量','Method & calories'),'text') }${logged?'':button('browseDish-'+i,t('自选','Browse'),'text')}</div>
 <div class="meal-actions">${button('log-'+i,logged?t('已记录 · 撤销','Logged · Undo'):t('记录这餐','Log meal'),logged?'outline':'black')}${logged||counts[i]<2&&!(state.mealChoices?.[i]>=0)?'':button('dish-'+i,t('换一道','Swap'),'quiet')}</div></article>`}).join('')}</section>
 ${hint(t('每餐用量为一人份示例。已记录的餐食不会被换掉。过敏原提示见做法，请同时核对包装和交叉接触风险。','One-serving examples. Logged meals stay in place. Read the recipe, packaging and cross-contact warnings for allergens.'))}`
}
function shopping(){
 const groupsByItem=new Map();
 dishes().forEach((id,slot)=>{
  if(state.meals?.[slot]>=0)return;
  for(const item of recipes[id].ingredients){
   const key=tr(item);const qty=item[2+(+en)];
   const list=groupsByItem.get(key)||[];list.push(qty);groupsByItem.set(key,list);
  }
 });
 show(t('待备食材','Grocery list'),groupsByItem.size?hint(t('仅列今天尚未记录的餐食。相同食材按餐分别列量，熟重和生重请分开看。','Unlogged meals only. Repeated items show each portion separately. Check cooked and raw weights.'))+[...groupsByItem].map(([k,qty])=>tick('grocery',`<b>${esc(k)}</b><small>${qty.map(esc).join(' + ')}</small>`)).join(''):hint(t('今天的餐食已全部记录。','All meals logged.')),'shopping')
}
function healthView(){
 const s=summary(rows,day);
 return `<div class="section-title"><h1>${t('最近七天','Last seven days')}</h1>${button('record',t('记录身体状态','Log wellness'),'outline')}</div>
 <section class="slab"><div class="numbers">${[[s.minutes,t('训练分钟','Minutes')],[s.count,t('活动天数','Active days')],[s.mealDays,t('饮食记录天数','Meal days')],[s.sleep??'—',t('平均睡眠时长','Avg sleep (h)')]].map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>
 ${cardioUI().bars(s)}
 ${hint(t('按北京时间换日。每日训练分钟数。横线表示没有时长记录，平均睡眠只统计已填写的夜晚。','Daily training minutes (UTC+8). A dash means no time logged. Only recorded nights count toward average sleep.'))}</section>
 ${cardioUI().history()}
 <section class="slab"><h2>${t('腰围记录','Waist measurements')}</h2>${s.points.map(r=>`<p class="line">${r.day} <b>${Number(r.waist)} cm</b></p>`).join('')||hint(t('可选填。这里仅显示实际测量的记录。','Optional. Only recorded measurements appear here.'))}</section>
 <div class="footer-actions">${button('feedback',t('给个反馈','Give feedback'),'outline') }${button('export',t('导出我的记录','Export my records'),'outline') }${button('interest',t('了解 Plus','Explore Plus'),'outline')}</div>`
}
function coachView(){
 const signed=cloud.user;
 const enabled=signed?.aiConsent&&config?.aiEnabled;
 return `<div class="split coach"><section><div class="eyebrow">FORMA &nbsp; / &nbsp; COACH</div><h1>${t('今天，怎么练？','How’s today?')}</h1>
 <p>${t('点选一项，按今天的情况调整。','Choose a change for today.')}</p>
 <div class="stack">${[['time',5,'我只有 15 分钟','I have 15 minutes'],['body',1,'今天没带器械','No equipment today'],['tired',7,'今天有点累','I feel tired'],['food',2,'看看今天的搭配','Show me meal ideas']].map(([v,n,z,e])=>button('tip-'+v,icon(n,44)+t(z,e)+arrow,'action-row')).join('')}</div>
 ${button('unwell',t('身体不适，暂停训练','Feeling unwell? Pause training'),'text')}</section>
 <section class="slab chat">${icon(4,88)}<h2>${t('问问教练','Ask your coach')}</h2>
 <div class="history" role="log">${chatLog.map(r=>`<div class="${r.me?'mine':'reply'}"><small>${r.me?t('我','You'):r.source==='ai'?'AI · DeepSeek':r.source==='safety'?t('安全提示','Safety'):t('快速建议','Quick tip')}</small><p>${esc(r.answer)}</p>${r.action?button('tip-'+r.action,t('查看建议','Review suggestion'),'outline'):''}</div>`).join('')}</div>
 ${!signed?`<p>${t('免登录即可快速调整。登录后可以向教练提问。','Use quick edits freely. Sign in to ask a question.')}</p>${mainButton('account',t('登录提问','Sign in to ask'))}`:
 `<form id="chat"><textarea aria-label="${t('教练消息','Message')}" required name="message" maxlength="1000" placeholder="${t('例如，今晚加班，只有 15 分钟…','Working late, only 15 min…')}"></textarea>
 <button class="black" ${waiting?'disabled':''}>${waiting?t('正在回复…','Thinking…'):t('发送','Send')}</button></form>
 ${hint(enabled?t('开放问题会发给 DeepSeek，请勿输入敏感信息。对话不自动修改计划。','Open questions go to DeepSeek. Omit sensitive details. Changes require confirmation.'):t('当前仅提供规则建议，可提问时长、疲劳、器械或餐食。','Quick tips only. Ask about time, energy, equipment or meals.'))}
 ${config?.aiEnabled?button('ai',enabled?t('关闭 AI','Turn off AI'):t('开启 AI 对话','Enable AI chat'),'text'):''}`}
 ${hint(t('一般运动和饮食信息，不能替代医疗意见。','General fitness information only. Not medical advice.'))}</section></div>`;
}
function tip(k){
 if(k==='food')return go('food');
 if(state.done.includes('move'))return notify(t('今天已完成，明天再来。','Already finished for today.'));
 if(plan().paused)return adjustForm();
 const patch={body:{bodyOnly:true},tired:{ready:'low',adjusted:true},time:{short:true}}[k];
 if(!patch)return;
 const preview=buildPlan({...state,...patch},day,rows);
 show(t('调整今天的训练','Adjust today'),`<h3>${kinds()[preview.kind]} · ${minutes(preview.mins)} · ${gearText()[preview.gear]}</h3>
 ${hint(explain(preview))}${hint(t('保留原计划偏好，重置今天的跟练步骤。','Keep your usual preferences and reset today’s steps.'))}
 ${mainButton('apply-'+k,t('确认调整','Confirm change'))}`)
}
const checkPrivacy=()=>tick('consent',t('我已满 18 岁，并同意按','I am 18+ and agree to the ')+`<a href="/privacy.html${en?'?lang=en':''}" target="_blank" rel="noopener">${t('《隐私说明》','Privacy Notice')}</a>`+t('保存数据。','.'),false,true);
const providers=()=> (config?.oauthProviders||[]).filter(k=>['google','github'].includes(k)).map(k=>{
 const linked=cloud.user?.identities.includes(k),label=k==='google'?'Google':'GitHub';
 return button('oauth-'+k,(cloud.user?linked?t('已绑定 ','Linked '):t('绑定 ','Link '):t('使用 ','Continue with '))+label+(!cloud.user?t(' 登录',''):''),'outline',linked?'disabled':'')
}).join('');
function account(mode='login'){
 if(!cloud.user&&guestConflict)return conflictNotice();
 if(busy)return notify(t('正在连接账户…','Connecting…'));
 if(cloud.user){
  const failed=cloud.status()==='error';
  return show(t('我的账户','My account'),`<p>${esc(cloud.user.username)} · ${statusLabel()}</p>
  <div class="stack">${failed?hint(t('记录冲突或网络中断。请先导出本机未同步内容，重新载入会放弃这些更改。','Sync interrupted. Export your pending edits before reloading. Reload discards unsynced changes.'))+button('reload',t('重新载入云端记录','Reload from cloud'),'outline'):''}
  ${canImport()?button('import',t('导入今天的游客记录','Import today’s guest plan'),'black'):''}
  ${providers()}${config?.aiEnabled?button('ai',cloud.user.aiConsent?t('关闭 AI 对话','Disable AI chat'):t('开启 AI 对话','Enable AI chat'),'outline'):''}
  ${button('export',failed?t('导出未同步记录','Export pending changes'):t('导出账户数据','Export account data'),'outline')}
  ${button('analytics',t('统计偏好','Analytics preferences'),'outline') }
  ${button('logout',t('退出登录','Sign out'),'text',failed?'disabled':'')}</div>`)
 }
 const login=mode==='login',reg=mode==='register',title=login?t('登录','Sign in'):reg?t('免费注册','Create account'):t('重设密码','Reset password');
 show(title,`<form id="auth" data-mode="${mode}">
 <label>${t('用户名','Username')}<input required name="username" pattern="[a-zA-Z0-9_]{4,32}" minlength="4" maxlength="32" autocapitalize="none" autocomplete="username" placeholder="${t('4–32 位字母、数字或下划线','4–32 letters, digits or _')}"></label>
 ${mode==='recover'?`<label>${t('上次保存的恢复码','Saved recovery code')}<input required name="recovery" autocomplete="off"></label>`:''}
 <label>${login?t('密码','Password'):t('新密码','New password')}<input type="password" required name="password" minlength="12" maxlength="128" autocomplete="${login?'current-password':'new-password'}" placeholder="${t('至少 12 个字符','At least 12 characters')}"></label>
 ${reg?checkPrivacy():''}${submit(title)}
 ${login&&providers()?`<div class="oauth">${checkPrivacy().replace('required','')}<div class="stack">${providers()}</div></div>`:''}
 </form><div class="controls">${login?button('register',t('创建账户','Create account'),'text')+button('recover',t('忘记密码','Reset password'),'text'):button('account',t('返回登录','Back to sign in'),'text')}</div>
 ${!cloud.user&&rows.length?button('export',t('导出游客记录','Export guest data'),'text')+button('clearGuest',t('清空本机游客记录','Clear guest data'),'text'):''}`)
}
function importableGuest(){
 const local=storage.read('forma-local-v1');
 if(!local?.state||local.day>day)return;
 if(local.day===day)return local.state;
 const next=resetDay(local.state,day);
 // Carry an upcoming routine forward without copying yesterday's measurements.
 if(!next.moveSchedule&&!next.cardioSchedule)return;
 delete next.waist;next.meal=0;
 return next;
}
const canImport=()=>cloud.user?.version===0&&!!importableGuest();
function importOffer(){
 if(!canImport())return closeDialog();
 show(t('带上今天的进度？','Bring today’s progress?'),hint(t('将游客计划、自选动作、今天的有氧、饮食与身体记录复制到新账户。请确认是本人的记录。退出登录后本机副本仍可见，可在游客登录窗口清空。','Copy your guest plan, scheduled exercises and today’s cardio, meal and body logs to this new account. Confirm they are yours. Local copies remain visible after logout. Clear them from guest sign-in.'))+mainButton('importNow',t('确认导入','Import today'))+button('close',t('暂不导入','Skip'),'text'))
}
function analyticsOn(){try{return !navigator.globalPrivacyControl&&navigator.doNotTrack!=='1'&&localStorage.getItem('forma-analytics')==='yes'}catch{return false}}
function analytics(){
 show(t('统计偏好','Analytics preferences'),hint(t('可自愿分享使用事件，帮助改进产品。以随机浏览器标识统计访问、训练步骤、分享意向及反馈选项，保留最多 90 天，不包含身体数据、聊天或账户名。','Optional analytics use a random browser ID and actions like visits, training milestones, sharing and feedback for up to 90 days. No account names, health measurements or chat.'))+
 hint(analyticsOn()?t('当前已开启','Currently enabled'):t('当前关闭。尊重浏览器禁止跟踪信号。','Currently off. Browser privacy signals are respected.'))+
 button('analyticsYes',t('允许统计','Allow analytics'),'black')+button('analyticsNo',t('关闭统计','Turn off'),'text'))
}
function share(){
 const mins=[15,25,35].includes(plan().mins)?plan().mins:15;
 const url=new URL('/',location.origin);url.searchParams.set('time',mins);if(en)url.searchParams.set('lang','en');
 const title=t('今天，一起动起来。','Let’s move today.'),text=`FORMA · ${minutes(mins)} · ${t('从热身开始，按自己的节奏练。','Warm up and move at your own pace.')}`;
 show(t('邀请朋友','Invite a friend'),`<section class="invite">${icon(1,90)}<h2>${title}</h2><p>${text}</p></section>
 ${hint(t('链接仅包含训练时长和界面语言。','The link contains only duration and language.'))}<input readonly aria-label="${t('邀请链接','Invitation link')}" value="${esc(url.href)}"><div class="controls">${navigator.share?button('sendShare',t('系统分享','Share'),'black'):''}${button('copy',t('复制邀请','Copy invite'),'outline')}</div>`);
 emit('share_created');
}
function mark(key,value){state.done=state.done.filter(v=>v!==key);if(value)state.done.push(key)}
function fail(e){const out=modal.open&&modal.querySelector('.error');if(out)out.textContent=errText(e);else notify(errText(e))}
function recordForm(){
 show(t('今天的状态','Log wellness'),`<form id="wellness">
 <label>${t('昨晚睡眠（小时）','Sleep last night (h)')}<input name="sleep" type="number" min="0" max="24" step="0.1" inputmode="decimal" value="${state.sleep??''}"></label>
 <label>${t('今日腰围（厘米，可选）','Waist today (cm, optional)')}<input name="waist" type="number" min="30" max="250" step="0.1" inputmode="decimal" value="${state.measured?Number(state.waist):''}"></label>
 ${hint(t('留空可清除今天的该项记录。','Leave a field empty to clear it for today.'))}${submit(t('保存记录','Save log'))}</form>`)
}
async function onForm(f){
 const v=Object.fromEntries(new FormData(f));
 switch(f.id){
 case 'prefs':{
 const completed=state.done.includes('move');
 const next=updatePreferences(state,day,{goal:goals[Number(v.goal)],minutes:v.minutes,frequency:Number(v.frequency),gear:v.gear,focus:v.focus,diet:v.diet,level:v.level});
 if(requiresPlanConfirmation(state,next)&&f.dataset.pending!==JSON.stringify(v)){
  f.dataset.pending=JSON.stringify(v);
  const confirm=f.querySelector('[type=submit]');
  confirm.textContent=t('确认重排并保存','Confirm reset and save');
  $('.error').textContent=t('这会重置受影响的自选动作或未完成步骤。已完成的训练会保留。','This resets affected choices or steps. Completed sessions are kept.');
  confirm.focus();return;
 }
 state=next;selected=v.minutes;persist();emit('plan_created');go(completed?'home':'workout');return}
 case 'adjust':return changePlan({ready:v.ready,short:!!v.short,bodyOnly:!!v.bodyOnly,adjusted:v.ready==='low'});
 case 'finish':{
 const p=plan();if(p.paused||state.done.includes('move'))return;
 if(day!==today())return show(t('日期已变化','Date changed'),mainButton('reload',t('刷新日期','Reload')));
 if(cardioMinutes(state.cardioLog)+Number(v.duration)>1440){
  f.closest('dialog').querySelector('.error').textContent=t('当天训练时长不能超过 24 小时，请核对有氧记录。','Daily training cannot exceed 24 hours. Check your cardio log.');
  return;
 }
 state.anchor||=day;Object.assign(state,{effort:efforts[Number(v.effort)],workoutKind:p.kind,sessionMinutes:Number(v.duration),configured:true});
 mark('move',true);persist();go('health');emit('workout_finished');
 show(t('完成了，今天辛苦了。','That’s a wrap.'),`<div class="complete">${icon(3,110)}<h3>${minutes(state.sessionMinutes)} · ${effortText()[Number(v.effort)]}</h3></div>`+hint(t('下次力量训练会参考这次感受。','Your next strength session will reflect your effort.'))+button('cardioLog',t('＋ 再记一项有氧','＋ Add cardio'),'ca-after')+mainButton('close',t('查看进展','See progress'))+button(cloud.user?'share':'account',cloud.user?t('邀请朋友','Invite a friend'):t('登录以同步','Sign in to sync'),'text'));return}
 case 'wellness':
 for(const k of ['sleep','waist']){if(v[k]==='')delete state[k];else state[k]=Number(v[k])}
 state.measured=v.waist!=='';persist();closeDialog();render();return;
 case 'auth':{
 const mode=f.dataset.mode,user=await request(mode,'POST',{...v,adult:!!v.consent,consent:!!v.consent});
 useUser(user);go('home');if(mode==='register')emit('signup');
 if(user.recovery)show(t('请保存恢复码','Save your recovery code'),hint(t('只会显示一次。忘记密码时需要这串字符，请保存到安全位置。','Shown once. Save it securely to reset your password later.'))+`<code>${esc(user.recovery)}</code>`+mainButton('import',t('已保存','I saved it')));
 else importOffer();return}
 case 'chat':{
 const message=v.message.trim(),owner=cloud.user;if(!message||waiting||!owner)return;
 waiting=true;chatLog.push({me:true,answer:message});render();
 try{const r=await cloud.api('coach','POST',{message,lang:t('zh','en')});if(owner===cloud.user)chatLog.push(r)}
 catch(e){if(owner===cloud.user)chatLog.push({answer:e.status===403?t('请先开启 AI 对话，或使用快速调整。','Enable AI chat first or use a quick edit.'):errText(e)})}
 finally{waiting=false;if(route()==='coach'&&owner===cloud.user){render();$('.history').scrollTop=$('.history').scrollHeight}}return}
 }
}
document.addEventListener('submit',async e=>{
 e.preventDefault();const f=e.target,submitter=e.submitter;
 if(submitter)submitter.disabled=true;
 try{await onForm(f)}catch(e){fail(e)}finally{if(submitter)submitter.disabled=false}
});
function update(){persist();render()}
async function act(action,b){
 const [a,arg]=action.split('-'),i=Number(arg);
 if(['foodStyle','foodGroup','diet','dish','shuffle','useDish','log'].includes(a)&&day!==today()){
  return show(t('日期已变化','Date changed'),hint(t('请刷新后重新选择今天的餐食。','Reload and choose your meals for the new day.'))+mainButton('reload',t('刷新日期','Reload')));
 }
 if(routes.includes(a))return go(a);
 if(busy&&!['lang','duration','close','analytics'].includes(a)){
  const label=b.innerHTML;b.disabled=true;b.textContent=t('正在准备…','Preparing…');
  try{await ready}finally{b.innerHTML=label;b.disabled=false}if(busy)return
 }
 switch(a){
 case 'cardioLog':
 case 'cardioPlan':return cardioUI().form(a==='cardioPlan',b.dataset);
 case 'close':return (backFromProgram||closeDialog)();
 case 'program':{
  const rev=viewVersion;
  const {showProgram}=await import('./plan-view.mjs');
  if(rev!==viewVersion)return;
  backFromProgram=showProgram({state,day,rows,en,show,close:closeDialog,gearChoice:b?.dataset.gear||action.split('-')[2],station:b?.dataset.station,focus:arg||state.focus,apply:async next=>{
   if(day!==today()){
    show(t('日期已变化','The date has changed'),hint(t('跨天后训练日可能不同。请刷新查看新日期，再应用计划。','Please reload to review the new training dates before applying.'))+mainButton('reload',t('刷新日期','Reload')));
    return;
   }
   state=next;const saving=persist();go(state.done.includes('move')?'home':'workout');
   const ok=await saving;
   if(ok)notify(t('训练计划已更新','Training plan updated'));
  }});return;
 }
 case 'lang':en=!en;storage.write('forma-locale',t('zh','en'));{const u=new URL(location.href);u.searchParams.set('lang',t('zh','en'));history.replaceState({},'',u)}render();return;
 case 'duration':durationPicked=true;selected=arg;document.querySelectorAll('.duration button').forEach(el=>el.setAttribute('aria-pressed',el===b));return;
 case 'generate':
 if(state.done.includes('move')||state.configured&&selected===state.minutes)return go('workout');
 if((state.steps||state.swaps||state.moveIds?.some(Boolean))&&selected!==state.minutes)return show(t('更改时长？','Change duration?'),hint(t('今天的步骤会重置，选好的动作会保留。','Today’s steps will restart. Your chosen exercises will be kept.'))+mainButton('durationOK',t('确认更改','Confirm')));
 return act('durationOK',b);
 case 'durationOK':
 state.minutes=selected;state.anchor||=day;state.configured=true;state.short=false;state.steps=0;persist();emit('plan_created');return go('workout');
 case 'account':return account();
 case 'register':case 'recover':return account(a);
 case 'oauth':{
 const consent=!!$('#auth [name=consent]')?.checked;
 if(!cloud.user&&!consent){$('.error').textContent=t('请先确认成年及隐私说明。','Confirm age and privacy first.');return}
 await cloud.wait();const r=await cloud.api('oauth/'+arg+'/start','POST',{consent,adult:consent});location.assign(r.url);return}
 case 'logout':await cloud.wait();await cloud.api('logout','POST',{});location.replace('/'+(en?'?lang=en':''));return;
 case 'import':return importOffer();
 case 'importNow':{
 if(!canImport())return closeDialog();
 state={...fresh(),...structuredClone(importableGuest())};selected=state.minutes;
 const ok=await persist();closeDialog();render();if(ok)notify(t('今天的游客记录已导入','Today’s guest plan imported'));return}
 case 'reload':return location.reload();
 case 'clearGuest':return show(t('清空游客记录？','Clear guest data?'),hint(t('仅清除此浏览器的游客训练、饮食与身体记录，无法恢复。','This permanently removes guest records from this browser.'))+button('clearOK',t('确认清空','Confirm removal'),'black'));
 case 'clearOK':localStorage.removeItem('forma-local-v1');location.reload();return;
 case 'ai':
 if(!cloud.user.aiConsent)return show(t('开启 AI 对话？','Enable AI chat?'),hint(t('开放问题会发送到 DeepSeek 生成回复。不会附带账户或训练记录。请勿发送敏感信息。可以随时在账户中关闭。','Open questions go to DeepSeek without your account or workout history. Omit sensitive details. Disable anytime in your account.'))+mainButton('toggleAI',t('同意并开启','Agree and enable')));
 return act('toggleAI',b);
 case 'toggleAI':{const user=cloud.user,allowed=!user.aiConsent;await cloud.api('ai-consent','PUT',{allowed});user.aiConsent=allowed;closeDialog();render();notify(allowed?t('已开启 AI 对话','AI chat enabled'):t('已关闭 AI 对话','AI chat disabled'));return}
 case 'export':{
 let data={day,state,history:rows};if(cloud.user&&cloud.status()!=='error'){await cloud.wait();data=await cloud.api('export')}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='forma-'+day+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);return}
 case 'analytics':return analytics();
 case 'analyticsYes':case 'analyticsNo':
 localStorage.setItem('forma-analytics',a==='analyticsYes'?'yes':'no');window.dispatchEvent(new Event('forma-consent'));if(analyticsOn())emit('landing');closeDialog();notify(analyticsOn()?t('统计已开启','Analytics on'):t('统计已关闭','Analytics off'));return;
 case 'feedback':case 'interest':{
 const interest=a==='interest';
 return show(interest?'FORMA Plus':t('有帮助吗？','How was it?'),hint(interest?t('每月 29 元的四周进阶计划值得尝试吗？目前仅调查意向，不收款、不订阅。','Would you try four weeks of progressive training for CNY 29/month? Interest only. No payment or subscription.'):t('只收集你点选的反馈类别。','Only the feedback category is collected.'))+
 (analyticsOn()?(interest?button('vote-plus_interest',t('有兴趣','I’m interested'),'black'):['helpful','too_hard','confusing'].map((k,j)=>button('vote-'+k,[t('有帮助','Helpful'),t('太难了','Too hard'),t('看不懂','Confusing')][j],'outline')).join('')):hint(t('反馈统计当前关闭，开启后可回来提交。','Analytics are off. Opt in and return to submit.'))+button('analytics',t('统计偏好','Preferences'),'outline')))}
 case 'vote':emit(arg);closeDialog();notify(t('谢谢你的反馈','Thank you for the feedback'));return;
 case 'share':return share();
 case 'copy':case 'sendShare':{
 const link=modal.querySelector('input'),text=$('.invite p').textContent;
 if(a==='sendShare'){try{await navigator.share({title:'FORMA',text,url:link.value})}catch(e){if(e.name!=='AbortError')throw e}return}
 try{await navigator.clipboard.writeText(text+' '+link.value);b.textContent=t('已复制','Copied')}catch{link.select();$('.error').textContent=t('请长按选中的链接复制。','Copy the selected link manually.')}return}
 case 'profile':return preferences();
 case 'unwell':case 'checkin':return state.done.includes('move')?notify(t('今天已记录训练，若有不适请暂停运动。','Session logged. Rest if unwell.')):adjustForm(a==='unwell');
 case 'tip':return tip(arg);
 case 'apply':if(plan().paused)return adjustForm();return changePlan({time:{short:true},body:{bodyOnly:true},tired:{ready:'low',adjusted:true}}[arg]);
 case 'rest':mark('rest',!state.done.includes('rest'));return update();
 case 'plus':case 'minus':state.water=Math.max(0,Math.min(50,state.water+(a==='plus'?1:-1)));return update();
 case 'swap':{
  const p=plan(),current=p.moves[i].key;
  if(p.gear==='gym'&&movements[current]){
   const pool=candidates(p,i).filter(k=>movements[k].group===movements[current].group&&movements[k].gear!=='body');
   if(pool.length)return chooseMove(i,pool[(pool.indexOf(current)+1)%pool.length],true);
  }
  return chooseMove(i,nextMove(p,i));
 }
 case 'directory':return openDirectory(arg);
 case 'backDirectory':return drawDirectory();
 case 'station':{
  const entry=facility.byKey[arg];if(!entry)return;
  if(entry.keys.length===1)return liftDetails(arg);
  shelf.scroll=modal.scrollTop;shelf.entry=entry;return drawDirectory();
 }
 case 'allStations':shelf.entry=null;return drawDirectory();
 case 'zone':shelf.zone=arg;shelf.scroll=0;shelf.query='';return drawDirectory();
 case 'jumpToday':return $('#session-today').scrollIntoView({block:'start'});
 case 'gymFilter':{
  shelf.gear=shelf.gear===arg?'all':arg;
  shelf.scroll=0;drawShelf();return;
 }
 case 'library':return openShelf('lift');
 case 'preview':
  if(b?.closest('forma-compare'))shelf={type:'lift',slot:null,compare:true};
  else openShelf('lift');
  return liftDetails(arg);
 case 'pick':return openShelf('lift',i);
 case 'lift':return liftDetails(arg);
 case 'useMove':return chooseMove(Number(action.split('-')[2]),arg,shelf?.compare||shelf?.directory||shelf?.slot!=null);
 case 'filtersClear':Object.assign(shelf,{flavour:'all',group:'all',gear:'all',level:'all',meal:shelf.slot===null?'all':String(shelf.slot),time:'all',query:'',scroll:0});return drawShelf();
 case 'shelfBack':return drawShelf();
 case 'cookbook':return openShelf('meal');
 case 'foodStyle':if(cuisineOf(state)===arg)return;return changeCuisine(arg,'all');
 case 'foodGroup':return changeCuisine(cuisineOf(state),arg);
 case 'foodRegions':return regionDialog();
 case 'shelfStyle':
  if(!Object.hasOwn(cuisines,arg)||shelf.cuisine===arg)return;
  Object.assign(shelf,{cuisine:arg,flavour:'all',scroll:0});return drawShelf();
 case 'browseDish':return openShelf('meal',i);
 case 'recipe':return recipeDetails(i);
 case 'readDish':return recipeDetails(i,'today');
 case 'weekDish':return recipeDetails(i,'week');
 case 'weekMeals':return weekMeals();
 case 'useDish':return setDish(i);
 case 'shuffle':state.rotation=nextMenu(state);delete state.menu;delete state.mealChoices;return update();
 case 'begin':state.anchor||=day;state.configured=true;state.moveIds=plan().moves.map(m=>m.key);persist();if(!state.steps)emit('workout_started');return guide(plan().moves.findIndex(m=>!m.done));
 case 'pause':if(clock.running)clock.rest=Math.max(0,clock.end-Date.now());else clock.end=Date.now()+clock.rest;clock.running=!clock.running;b.textContent=clock.running?t('暂停','Pause'):t('继续','Resume');return;
 case 'back':return guide(i);
 case 'next':state.steps=(state.steps||0)|(1<<i);persist();render();return i===4?finishForm():guide(i+1);
 case 'finish':return finishForm();
 case 'diet':if(state.diet===arg)return;state.diet=arg;restartRotation();return update();
 case 'log':state.meals||=[-1,-1,-1];state.meals[i]=state.meals[i]>=0?-1:menuFor(state,day)[i];mark('meal',state.meals.some(v=>v>=0));return update();
 case 'dish':if(state.meals?.[i]>=0)return;state.rotation=nextMenu(state,i);delete state.menu;if(state.mealChoices)state.mealChoices[i]=-1;return update();
 case 'shopping':return shopping();
 case 'record':return recordForm();
 }
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button[data-do]');if(!b||b.disabled)return;
 const a=b.dataset.do;
 if(['oauth','importNow','logout','toggleAI','export'].includes(a.split('-')[0]))b.disabled=true;
 try{await act(a,b)}catch(e){fail(e)}finally{b.disabled=false}
});
addEventListener('hashchange',()=>{closeDialog();if(!busy||route()==='discover')render(true)});
addEventListener('beforeunload',e=>{if(cloud.status()!=='saved'){e.preventDefault();e.returnValue=''}});
function newDay(){
 if(day!==today()&&!busy&&cloud.status()==='saved'&&!modal.open){if(cloud.user){if(sessionStorage.getItem('forma-date-check')!==today()){sessionStorage.setItem('forma-date-check',today());location.reload()}}else{day=today();state=resetDay(state,day);render()}}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)newDay()});
setInterval(newDay,60000);
const durationParam=['15','25','35'].includes(params.get('time'))?params.get('time'):null;
if(durationParam)selected=durationParam;
if(route()==='discover')render();
emit('landing');
const ready=(async()=>{
 const [settings,me]=await Promise.allSettled([request('config'),request('me')]);
 config=settings.value;
 const chosen=selected;if(me.status==='fulfilled')useUser(me.value);
 if(durationParam||durationPicked)selected=chosen;
 busy=false;
 if(route()!=='discover'||cloud.user)render();
 const oauth=params.get('oauth');
 if(oauth){
  const u=new URL(location.href);u.searchParams.delete('oauth');history.replaceState({},'',u);
  if(!cloud.user||!['success','linked'].includes(oauth))notify(t('第三方登录未完成，请从登录窗口重试。','Sign-in incomplete. Try again from the account menu.'));
  else if(oauth==='success')importOffer();
 }
 if(me.status==='rejected'&&me.reason.status!==401)notify(t('暂时无法读取账户，当前使用本机游客模式。','Account unavailable. Using local guest mode.'));
})();
