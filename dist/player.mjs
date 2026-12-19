import {anatomy,muscleLabels} from './anatomy.mjs';
import {viewFor,duration} from './poses.mjs';
import {exercises} from './engine.mjs';
import {drills as movements} from './equipment.mjs';
const reverse=new Set('trapsUpper trapsMid trapsLower rhomboids supraspinatus externalRotators lats erectors triceps gluteMax gluteMed hamstrings gastroc soleus deltRear'.split(' '));
const icon=body=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" aria-hidden="true">${body}</svg>`;
const play=icon('<path d="M6 3.5v17L20 12Z" fill="currentColor"/>'),pause=icon('<path d="M8 5v14M16 5v14" stroke-width="3.5"/>');
const spin=icon('<path d="M4 9a9 6 0 1 0 5-3M4 4v5h5"/><path d="M12 3v18" opacity=".5" stroke-dasharray="1 4"/>');
const home=icon('<path d="M4 11a8 8 0 1 1 2 6M4 5v6h6"/>');
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const l10n=(a,b)=>document.documentElement.lang==='en'?b:a;
const button=(action,content,label='')=>`<button type="button" data-player="${action}" ${label?'aria-label="'+label+'" title="'+label+'"':''}>${content}</button>`;
export function demo(key,mode='lesson'){
 return `<forma-motion data-key="${key}" data-mode="${mode}"></forma-motion>`;
}

class MotionPlayer extends HTMLElement {
 connectedCallback(){
  if(this.initialized)return;
  this.initialized=true;
  const key=this.dataset.key,move=movements[key],t=l10n,en=document.documentElement.lang==='en',id=+en;
  if(!anatomy[key])return;
  const v=viewFor(key),muscles=anatomy[key],guide=this.dataset.mode==='guide';
  const label=r=>muscleLabels[r][id];
  const field=(ids,primary)=>!ids.length?'':`<div class="muscle-row ${primary?'main-muscle':'assist-muscle'}">
   <span><i></i>${primary?move?t('主练','Target'):t('活动','Movement'):move?t('协同','Assist'):t('其他','Other')}</span>
   <div>${ids.map(r=>`<button type="button" data-region="${r}" aria-pressed="false">${label(r)}</button>`).join('')}</div></div>`;
  const start=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cfg={phase:start?.49:.075,angle:v.angle,elevation:v.elevation,zoom:1,region:null,mirrored:false};
  let playing=!start,speed=1,inView=false,context=null,loading=false,frame=0,last=0,drag,step=-1;
  const abort=new AbortController(),signal=abort.signal;
  this.setAttribute('role','group');this.setAttribute('aria-label',t('三维动作演示','3D exercise demonstration'));
  this.innerHTML=`<div class="motion-surface">
   <div class="motion-tag"><i></i>3D &nbsp; / &nbsp; <b></b></div>
   <div class="motion-help">${spin}<span>${t('拖动旋转','Drag to rotate')}</span></div>
   <div class="motion-stage">
   <canvas role="img" tabindex="0" aria-label="${exercises[key][id]} · ${t('三维动作演示，可用方向键旋转视角','3D demonstration, use arrow keys to rotate')}"></canvas>
   <span class="motion-load" role="status">${t('正在载入 3D…','Loading 3D…')}</span>
   ${move?.side?`<button type="button" class="motion-mirror" data-player="mirror" aria-pressed="false">${t('⇄ 换边','⇄ Switch side')}</button>`:''}
   <div class="motion-zoom">${button('plus','＋',t('放大','Zoom in'))}${button('minus','−',t('缩小','Zoom out'))}</div>
   </div>
   <div class="motion-transport">
   ${button('play',play,t('播放演示','Play demonstration'))}
   <input type="range" min="0" max="1000" step="1" value="0" aria-label="${t('演示进度','Demonstration position')}">
   ${button('speed','1×',t('播放速度','Playback speed'))}
   ${button('home',home,t('重置视角','Reset view'))}
   </div>
   <div class="motion-views">${[t('推荐','Best'),t('正面','Front'),t('侧面','Side'),t('背面','Back')].map((name,i)=>button('view'+i,name)).join('')}</div>
  </div>
  <div class="motion-areas">${field(muscles.primary,true)}${field(muscles.secondary,false)}</div>
  <div class="motion-foot">${t('点肌肉名看局部。颜色表示解剖示意，非个人实测。','Tap a muscle to inspect it. Colours illustrate anatomy, not measured activity.')}</div>
  ${move&&!guide?`<div class="phase-buttons">${[t('准备','Set up'),t('动作','Move'),t('还原','Return')].map((title,n)=>button('step'+n,'0'+(n+1)+' '+title)).join('')}</div><div class="phase-line"></div>`:''}`;
  const $=q=>this.querySelector(q),canvas=$('canvas'),range=$('input'),msg=$('.motion-load'),stage=$('.motion-stage'),caption=$('.phase-line'),status=$('.motion-tag b');
  const control=a=>$('[data-player="'+a+'"]');
  const slow=()=>canvas.dataset.renderer==='software';
  const redraw=()=>{
   if(!context||signal.aborted)return;
   context.render(cfg);
   msg.hidden=true;
   const idx=cfg.phase<.10?0:cfg.phase<=(['press','heeldig'].includes(key)?.77:.54)?1:2;
   range.value=Math.round(1000*cfg.phase);range.style.setProperty('--fill',(cfg.phase*100)+'%');
   if(step!==idx){
    step=idx;
    status.textContent=cfg.region?t('肌肉定位','Muscle view'):move?[t('准备','Set up'),['press','heeldig'].includes(key)?t('保持','Hold'):t('动作','Move'),t('还原','Return')][idx]:t('轻活动','Movement');
    if(caption){
     caption.textContent=cfg.region?label(cfg.region)+t(' · 以站姿显示解剖位置。点播放返回动作。',' · Shown standing for clarity. Press play to resume the exercise.'):move.steps[idx][id];
     for(let i=0;i<3;i++)control('step'+i).setAttribute('aria-pressed',String(!cfg.region&&i===idx));
    }
   }
  };
  const tick=ms=>{
   frame=0;
   if(!inView||document.hidden||!playing||cfg.region||!context||signal.aborted||(!guide&&document.querySelector('dialog[open]')&&!this.closest('dialog')))return;
   if(!last||ms-last>=(slow()?75:31)){
    if(last)cfg.phase=(cfg.phase+Math.min(120,ms-last)*speed/duration(key))%1;
    last=ms;redraw();
   }
   frame=requestAnimationFrame(tick);
  };
  const sync=()=>{
   const run=playing&&!cfg.region;
   const b=control('play'),alt=run?t('暂停演示','Pause demonstration'):t('播放演示','Play demonstration');
   b.innerHTML=run?pause:play;b.title=alt;b.setAttribute('aria-label',alt);
   control('speed').textContent=speed+'×';range.disabled=!!cfg.region;
   control('speed').disabled=!!cfg.region;
   if(frame)cancelAnimationFrame(frame);frame=0;last=0;step=-1;
   if(inView)redraw();if(run&&inView&&!document.hidden&&context)frame=requestAnimationFrame(tick);
  };
  const setView=n=>{
   cfg.angle=[v.angle,0,90,180][n];cfg.elevation=n===0?v.elevation:6;
   cfg.zoom=1;cfg.region=null;
   for(const b of this.querySelectorAll('[data-region]'))b.setAttribute('aria-pressed','false');
   for(let i=0;i<4;i++)control('view'+i).setAttribute('aria-pressed',String(n===i));
  };
  const unselect=()=>{for(let i=0;i<4;i++)control('view'+i).setAttribute('aria-pressed','false')};
  const load=async()=>{
   if(context||loading||signal.aborted)return;
   loading=true;
   try{
    const {renderer}=await import('./figure.mjs');
    if(signal.aborted||!inView)return;
    context=renderer(canvas,key);sync();
   }catch{
    msg.hidden=false;msg.textContent=t('演示暂不可用，请查看下方步骤。','Demo unavailable. Read the instructions below.');
    this.dataset.unavailable='true';
   }finally{loading=false}
  };
  const appear=entries=>{
   inView=entries.some(entry=>entry.isIntersecting&&entry.intersectionRatio>0);
   if(inView&&!context)load();else if(inView)sync();else if(frame){cancelAnimationFrame(frame);last=frame=0}
  };
  const observer=new IntersectionObserver(appear,{threshold:[0,.01]});
  observer.observe(canvas);
  const resize=new ResizeObserver(()=>{if(inView)redraw()});resize.observe(stage);
  this.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   const a=b.dataset.player,r=b.dataset.region;
   if(a==='mirror'){
    if(cfg.region)setView(0);
    cfg.mirrored=!cfg.mirrored;
    b.setAttribute('aria-pressed',String(cfg.mirrored));
   }else if(r){
    if(cfg.region===r)setView(0);
    else{
     unselect();cfg.region=r;cfg.zoom=1;cfg.elevation=3;
     cfg.angle=reverse.has(r)?(r==='gluteMed'?138:164):r==='deltMid'?47:r==='obliques'||r==='serratus'?55:12;
     for(const item of this.querySelectorAll('[data-region]'))item.setAttribute('aria-pressed',String(item===b));
    }
   }else if(a==='play'){
    if(cfg.region){setView(0);playing=true}else playing=!playing;
   }else if(a==='speed')speed=speed===1?.5:speed===.5?.75:1;
   else if(a==='plus'||a==='minus')cfg.zoom=clamp(cfg.zoom*(a==='plus'?1.24:1/1.24),.72,2.45);
   else if(a==='home')setView(0);
   else if(a?.startsWith('view'))setView(+a.at(-1));
   else if(a?.startsWith('step')){
    if(cfg.region)setView(0);
    cfg.phase=[.025,.49,.83][+a.at(-1)];playing=false;
   }else return;
   sync();
  },{signal});
  range.addEventListener('input',()=>{playing=false;cfg.phase=+range.value/1000;sync()},{signal});
  canvas.addEventListener('pointerdown',e=>{
   if(!e.isPrimary)return;
   drag=[e.clientX,e.clientY,cfg.angle,cfg.elevation];
   canvas.setPointerCapture(e.pointerId);
  },{signal});
  canvas.addEventListener('pointermove',e=>{
   if(!drag||!e.isPrimary)return;
   const dx=e.clientX-drag[0],dy=e.clientY-drag[1];if(Math.abs(dx)+Math.abs(dy)<4)return;
   unselect();cfg.angle=drag[2]-dx*220/Math.max(200,canvas.clientWidth);
   cfg.elevation=clamp(drag[3]+dy*.36,-24,78);redraw();
  },{signal});
  canvas.addEventListener('lostpointercapture',()=>{drag=null},{signal});
  canvas.addEventListener('keydown',e=>{
   if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight',' '].includes(e.key))return;
   e.preventDefault();
   if(e.key===' '){control('play').click();return}
   unselect();cfg.angle+=e.key==='ArrowLeft'?-15:e.key==='ArrowRight'?15:0;
   cfg.elevation=clamp(cfg.elevation+(e.key==='ArrowUp'?10:e.key==='ArrowDown'?-10:0),-24,78);redraw();
  },{signal});
  document.addEventListener('visibilitychange',sync,{signal});
  document.addEventListener('forma-view',sync,{signal});
  canvas.addEventListener('webglcontextlost',e=>{
   if(signal.aborted)return;
   e.preventDefault();playing=false;sync();msg.hidden=false;msg.textContent=t('图形暂停，请重新打开演示。','Graphics paused. Reopen this demo.');
  },{signal});
  setView(0);
  this.clean=()=>{abort.abort();observer.disconnect();resize.disconnect();if(frame)cancelAnimationFrame(frame);context?.dispose();context=null};
 }
 disconnectedCallback(){this.clean?.();this.initialized=false}
}
if(!customElements.get('forma-motion'))customElements.define('forma-motion',MotionPlayer);
