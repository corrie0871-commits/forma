import {groups as primaryGroups} from './movements.mjs';
import {drills as movements,byKey} from './equipment.mjs';
const groups={...primaryGroups,cardio:['有氧','Cardio']};
const selections=new Map();
import {exerciseImage,planLevel,equipmentName} from './gear.mjs';
import {anatomy,muscleLabels} from './anatomy.mjs';
import {viewFor} from './poses.mjs';
import {cues} from './quick-cues.mjs';

export const trios={
 cardio:['treadmill','elliptical','erg'],
 chest:['cablefly','dbfly','pecdeck'],
 shoulders:['cablelateral','lateralraise','machinelateral'],
 back:['cablerow','barrow','machinerow'],
 arms:['cablecurl','dbconcentration','preachercurl'],
 glutes:['cablekick','barhip','hipmachine'],
 quads:['hacksquat','smithsquat','legpress'],
 hamstrings:['seatedcurl','lyingcurl','standingcurl'],
 calves:['standingcalf','calfmachine','calfpress'],
 core:['cablecrunch','abmachine','ballcrunch']
};
const differences={
 cablefly:['站姿 · 两侧绳索向前合拢','Stand and draw the cables together'],
 dbfly:['仰卧 · 双手画弧向上合拢','Lie back and arc the weights upward'],
 pecdeck:['坐姿 · 沿摆臂轨迹合拢','Sit and follow the hinged arms'],
 cablelateral:['单侧低滑轮，斜向上拉','Pull out from a low pulley'],
 lateralraise:['双手持铃，自由控制弧线','Guide the weights freely'],
 machinelateral:['坐稳，肘部带动软垫','Seated with elbow pads'],
 cablerow:['脚踩踏板，坐着拉绳索','Sit and pull against the cable'],
 barrow:['俯身稳定躯干，双手拉杠','Brace your torso and pull the bar'],
 machinerow:['胸口靠垫，向后拉把手','Rest your chest on the pad'],
 cablecurl:['低位滑轮，双手弯举','Curl from a low pulley'],
 dbconcentration:['单臂靠大腿内侧做弯举','Brace one arm on your thigh'],
 preachercurl:['双臂靠托垫做弯举','Curl with both upper arms supported'],
 cablekick:['踝带连绳索，向后伸腿','Extend the leg against an ankle strap'],
 barhip:['背靠训练凳，髋上托杠','Support the bar across your hips'],
 hipmachine:['肩背靠稳，髋部顶起软垫','Raise the hip pad with your hips'],
 hacksquat:['肩背贴垫，沿斜轨下蹲','Squat with back support on an incline'],
 smithsquat:['肩背托杠，沿导轨下蹲','Squat under the guided bar'],
 legpress:['背靠座椅，双脚推踏板','Sit back and press the platform'],
 seatedcurl:['坐姿 · 双脚向椅下勾','Curl both heels under the seat'],
 lyingcurl:['俯卧 · 脚跟勾向臀部','Lie face down and curl your heels'],
 standingcurl:['站姿 · 单腿交替勾起','Stand and curl one leg at a time'],
 standingcalf:['肩托负重，双脚踮起','Raise your heels under the shoulder pads'],
 calfmachine:['屈膝坐稳，顶起腿垫','Sit with bent knees and lift the pads'],
 calfpress:['膝盖角度稳定，前脚掌推','Press through the balls of the feet'],
 cablecrunch:['跪姿 · 向下卷起上身','Kneel and curl your torso down'],
 abmachine:['坐姿 · 沿器械轨迹卷腹','Sit and follow the lever'],
 ballcrunch:['仰卧 · 背靠球面小幅卷起','Lie back on the ball and curl up']
};
const labels={
 cablefly:['龙门架','Cable crossover'],dbfly:['哑铃 + 平凳','Dumbbells'],pecdeck:['蝴蝶机','Pec deck'],
 cablelateral:['龙门架','Cable tower'],machinelateral:['侧平举机','Lateral raise'],
 cablerow:['绳索划船机','Cable row'],machinerow:['胸托划船机','Row machine'],
 cablecurl:['龙门架','Cable tower'],dbconcentration:['哑铃','Dumbbell'],preachercurl:['弯举机','Curl machine'],
 cablekick:['龙门架','Cable tower'],hipmachine:['臀推机','Hip thrust'],hacksquat:['哈克深蹲机','Hack squat'],
 legpress:['腿举机','Leg press'],seatedcurl:['坐姿弯举机','Seated curl'],lyingcurl:['俯卧弯举机','Lying curl'],
 standingcurl:['站姿弯举机','Standing curl'],standingcalf:['站姿提踵机','Standing calf'],
 calfmachine:['坐姿提踵机','Seated calf'],calfpress:['腿举机','Leg press'],cablecrunch:['龙门架','Cable tower'],
 abmachine:['卷腹机','Ab machine'],reversepec:['蝴蝶机','Pec deck']
};
const tr=(en,pair)=>pair[+en];
export const catalog=group=>Object.keys(movements).filter(k=>movements[k].group===group&&['gym','dumbbell'].includes(movements[k].gear));
const arrow='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>';
const icon=(pause=false)=>`<svg width="19" height="19" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="${pause?'M4 3h4v14H4zM12 3h4v14h-4z':'M5 2l13 8-13 8z'}"/></svg>`;
const focusName=(key,en)=>tr(en,labels[key]||byKey[key]?.name||[equipmentName(movements[key]),equipmentName(movements[key],true)]);
const presets=['chest','shoulders','back','arms','glutes','quads','hamstrings','calves','core','cardio'];
const clips=group=>Object.hasOwn(trios,group)?group:'chest';
export function compareMarkup(group,en){
 const t=(a,b)=>en?b:a;
 return `<forma-compare data-focus="${clips(group)}">
  <div class="gc-filters" role="group" aria-label="${t('选择对比部位','Compare by muscle group')}">${presets.map(k=>`<button type="button" data-focus-key="${k}">${tr(en,groups[k])}</button>`).join('')}</div>
  <section class="gc-studio">
   <div class="gc-top"><span class="gc-brand"><i></i> 3D　/　${t('同步对比','COMPARE')}</span><span class="gc-muscle"></span>
    <button type="button" data-gc="view">${t('换视角','View')} ↻</button></div>
   <div class="gc-grid"></div>
   <div class="gc-transport">
    <button type="button" data-gc="toggle"></button>
    <input aria-label="${t('对比进度','Comparison timeline')}" type="range" min="0" max="1000" value="165">
    <button type="button" data-gc="speed">1×</button>
    <button type="button" data-gc="more">${t('换动作','Change')} ⇄</button>
   </div>
   <div class="gc-custom" hidden></div>
  </section>
  <div class="gc-footer"><span>${t('点器械看动作分解和发力部位','Select a station for technique and muscles')}</span><button type="button" data-gc="weekly"></button></div>
 </forma-compare>`;
}
class Compare extends HTMLElement{
 connectedCallback(){
  if(this.cleanup)return;
  const en=document.documentElement.lang==='en',t=(a,b)=>en?b:a;
  const q=s=>this.querySelector(s),grid=q('.gc-grid'),bar=q('input'),custom=q('.gc-custom');
  const abort=new AbortController(),{signal}=abort;
  let group=clips(this.dataset.focus),keys=[...(selections.get(group)||trios[group])],phase=.165,angle=0,speed=1;
  let contexts=[],factory,visible=false,token=0,last=0,revision=0,slow=false;
  custom.hidden=!selections.get('expanded');q('[data-gc=more]').setAttribute('aria-expanded',String(!custom.hidden));
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let playing=!media.matches&&!navigator.connection?.saveData;
  const dispose=()=>{for(const ctx of contexts)ctx?.dispose();contexts=[]};
  const stop=()=>{if(token)cancelAnimationFrame(token);token=last=0};
  const draw=()=>{
   if(!visible||signal.aborted||document.hidden||document.querySelector('dialog[open]'))return;
   for(const [i,ctx] of contexts.entries()){
    if(!ctx)continue;
    const view=viewFor(keys[i]);
    ctx.render({phase,zoom:1,region:null,angle:angle?[0,0,86,150][angle]:view.angle,elevation:angle===1?9:angle===2?12:view.elevation});
   }
   bar.value=String(Math.round(phase*1000));
  };
  const tick=ms=>{
   token=0;
   if(!visible||!playing||!contexts.length||document.hidden||document.querySelector('dialog[open]')||signal.aborted)return;
   if(!last||ms-last>=(slow?112:51)){
    if(last)phase=(phase+Math.min(165,ms-last)*speed/5100)%1;
    last=ms;draw();
   }
   token=requestAnimationFrame(tick);
  };
  const sync=()=>{
   stop();
   const btn=q('[data-gc=toggle]');
   btn.innerHTML=icon(playing);btn.setAttribute('aria-label',playing?t('暂停对比','Pause comparison'):t('播放对比','Play comparison'));
   q('[data-gc=speed]').textContent=speed+'×';
   draw();
   if(visible&&playing&&contexts.length&&!document.hidden)token=requestAnimationFrame(tick);
  };
  const hydrate=async()=>{
   if(!visible||signal.aborted||contexts.length||document.querySelector('dialog[open]'))return;
   const id=++revision;
   try{
    factory||=(await import('./figure.mjs')).renderer;
    if(!visible||signal.aborted||id!==revision||document.querySelector('dialog[open]'))return;
    contexts=[...grid.querySelectorAll('canvas')].map((canvas,i)=>{
     try{
      const ctx=factory(canvas,keys[i]);
      canvas.addEventListener('webglcontextlost',()=>{if(!signal.aborted&&canvas.isConnected){canvas.dataset.ready='false';playing=false;stop()}},{once:true});
      return ctx;
     }catch{return null}
    });
    slow=!!grid.querySelector('[data-renderer=software]');
    sync();
   }catch{stop()}
  };
  const options=()=>{
   const list=catalog(group);
   custom.innerHTML=keys.map((k,i)=>`<label><span>0${i+1}　${focusName(k,en)}</span><select data-slot="${i}">${list.map(key=>`<option value="${key}" ${key===k?'selected':keys.includes(key)?'disabled':''}>${tr(en,movements[key].name)} · ${tr(en,planLevel[movements[key].level])}</option>`).join('')}</select></label>`).join('');
  };
  const rebuild=()=>{
   ++revision;stop();
   this.dataset.focus=group;
   for(const b of this.querySelectorAll('[data-focus-key]'))b.setAttribute('aria-pressed',String(b.dataset.focusKey===group));
   const common=anatomy[keys[0]].primary.filter(k=>keys.every(id=>anatomy[id].primary.includes(k)));
   q('.gc-muscle').innerHTML=common.length?'<i></i>'+tr(en,muscleLabels[common[0]]):tr(en,groups[group]);
   const weekly=q('[data-gc=weekly]');weekly.dataset.do=group==='cardio'?'directory-cardio':'program-'+group+'-gym';
   weekly.innerHTML=(group==='cardio'?t('全部有氧器械','Cardio library'):tr(en,groups[group])+t('器械计划',' gym plan'))+arrow;
   grid.innerHTML=keys.map((k,i)=>{
    const m=movements[k];
    return `<button type="button" class="gc-card" data-do="preview-${k}" aria-label="${tr(en,m.name)} · ${t('查看 3D 动作分解','Open 3D technique')}">
     <span class="gc-name"><span>0${i+1}</span>${focusName(k,en)}${arrow}</span>
     <span class="gc-model">${exerciseImage(k)}<canvas aria-hidden="true"></canvas></span>
     <span class="gc-detail"><b>${tr(en,m.name)}</b><small>${tr(en,differences[k]||m.cue||cues[k])}</small></span></button>`;
   }).join('');
   dispose();options();hydrate();
  };
  const update=()=>{if(!contexts.length)hydrate();else sync()};
  const observer=new IntersectionObserver(entries=>{visible=entries.some(x=>x.isIntersecting);if(visible)update();else stop()});
  const resize=new ResizeObserver(()=>{if(visible)draw()});
  observer.observe(grid);resize.observe(grid);
  this.addEventListener('click',e=>{
   const btn=e.target.closest('button');if(!btn)return;
   const {gc,focusKey}=btn.dataset;
   if(focusKey){
    const url=new URL(location.href);url.searchParams.set('compare',focusKey);history.replaceState({},'',url);
    q('[data-gc=view]').textContent=t('换视角','View')+' ↻';
    group=focusKey;keys=[...(selections.get(group)||trios[group])];angle=0;phase=.165;rebuild();
    btn.scrollIntoView({block:'nearest',inline:'nearest'});return;
   }
   if(gc==='more'){
    custom.hidden=!custom.hidden;selections.set('expanded',!custom.hidden);btn.setAttribute('aria-expanded',String(!custom.hidden));
    if(!custom.hidden)custom.scrollIntoView({block:'nearest'});return;
   }
   if(gc==='toggle')playing=!playing;
   else if(gc==='speed')speed=speed===1?.5:speed===.5?.75:1;
   else if(gc==='view'){
    angle=(angle+1)%4;
    btn.textContent=[t('推荐视角','Best'),t('正面','Front'),t('侧面','Side'),t('背面','Back')][angle]+' ↻';
   }else return;
   sync();
  },{signal});
  this.addEventListener('change',e=>{
   const slot=Number(e.target.dataset.slot),key=e.target.value;
   if(![0,1,2].includes(slot)||!catalog(group).includes(key)||keys.includes(key))return;
   keys[slot]=key;selections.set(group,[...keys]);rebuild();q('[data-slot="'+slot+'"]').focus({preventScroll:true});
  },{signal});
  bar.addEventListener('input',()=>{phase=Number(bar.value)/1000;playing=false;sync()},{signal});
  media.addEventListener('change',()=>{if(media.matches){playing=false;sync()}},{signal});
  document.addEventListener('visibilitychange',update,{signal});
  document.addEventListener('forma-view',update,{signal});
  this.cleanup=()=>{abort.abort();observer.disconnect();resize.disconnect();stop();dispose();this.cleanup=null};
  rebuild();sync();
 }
 disconnectedCallback(){this.cleanup?.()}
}
if(!customElements.get('forma-compare'))customElements.define('forma-compare',Compare);
