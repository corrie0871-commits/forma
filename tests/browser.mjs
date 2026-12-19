// Run with "node --test tests/browser.mjs" and Playwright + Chrome installed.
// The fixture serves a standalone, in-memory local site without production
// credentials. Block every outbound browser request that is not on its origin.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {randomBytes} from 'node:crypto';
import {createServer} from 'node:net';
import {once} from 'node:events';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {readFile} from 'node:fs/promises';
import {createApp} from '../server/main.mjs';

const require=createRequire(import.meta.url);
const {chromium}=require(require.resolve('playwright',{paths:[
 import.meta.dirname,join(homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node')
]}));

async function fixture(t){
 const probe=createServer();
 probe.listen(0,'127.0.0.1');
 await once(probe,'listening');
 const port=probe.address().port,origin='http://127.0.0.1:'+port;
 await new Promise(resolve=>probe.close(resolve));
 const app=createApp({origin,dbPath:':memory:',production:false,dataKey:randomBytes(32).toString('hex'),
  aiBaseUrl:'',aiKey:'',aiModel:'',oauth:{},adminKey:''});
 let browser;
 t.after(async()=>{
  await browser?.close();
  const ending=app.close();
  app.server.closeAllConnections();
  await ending;
 });
 app.server.listen(port,'127.0.0.1');
 await once(app.server,'listening');
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking']});
 return {origin,browser,db:app.db};
}

for(const mobile of [false,true])test((mobile?'Mobile 390×844':'Desktop 1440×900')+' · workout, sync, coaching and privacy',async t=>{
 const {browser,origin,db}=await fixture(t);
 const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:900},
  isMobile:mobile,hasTouch:mobile,locale:'zh-CN',reducedMotion:'reduce',serviceWorkers:'block'});
 const errors=[],blocked=[],metrics=[],stages=[];
 await context.route('**/*',async route=>{
  const url=new URL(route.request().url());
  if(url.origin!==origin){blocked.push(url.origin);return route.abort()}
  return route.continue();
 });
 const page=await context.newPage();
 page.setDefaultTimeout(4500);
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',res=>{
  const {pathname}=new URL(res.url());
  if(res.status()>=400&&!(pathname==='/api/me'&&res.status()===401))errors.push(pathname+' '+res.status());
  if(pathname==='/api/metrics')metrics.push(res.request().postDataJSON());
 });
 const $=selector=>page.locator(selector);
 const btn=(key,scope='')=>$(scope+' [data-do="'+key+'"]').first();
 const click=(key,scope)=>btn(key,scope).click();
 const submit=id=>$('#'+id+' button[type=submit]').click();
 const choose=(name,value)=>$('#modal label:has(input[name="'+name+'"][value="'+value+'"])').click();
 const go=async name=>{
  await $('header nav a[href="#'+name+'"]').first().click();
  await page.waitForURL(url=>url.hash==='#'+name);
 };
 const close=()=>click('close','#modal');
 const stage=async label=>{
  stages.push(label);
  const extra=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  assert.ok(extra<=1,label+' horizontal overflow '+extra+'px');
 };
 const cloud=async()=>{
  await $('[data-sync]').filter({hasText:/云端已保存|Synced/}).first().waitFor();
  const res=await context.request.get(origin+'/api/me');
  assert.equal(res.status(),200);
  return (await res.json()).state;
 };
 const guest=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('forma-local-v1')).state);
 const account=()=>click('account','header');
 const username=mobile?'qa_mobile':'qa_desktop',password='Local-only-pass-2026';
 async function credentials(){
  await $('#auth [name=username]').fill(username);await $('#auth [name=password]').fill(password);
 }
 const sensitive=new RegExp(username+'|'+password+'|73[.]6|7[.]4|waist|sleep|effort|consent|knee|膝盖','i');
 t.after(()=>t.diagnostic(JSON.stringify({stages,errors,blocked,events:metrics.map(d=>d.action)})));
 await page.goto(origin+'/');
 await btn('generate').waitFor();
 await stage('landing');
 assert.equal(await btn('duration-15').getAttribute('aria-pressed'),'true');
 assert.equal(await page.evaluate(()=>localStorage.getItem('forma-metrics-id')),null);
 if(mobile){
  await click('analytics','footer');
  await Promise.all([page.waitForResponse('**/api/metrics'),click('analyticsYes','#modal')]);
  assert.equal(metrics[0].action,'landing');
 }
 await click('duration-35');await click('generate');
 await btn('begin').waitFor();
 await stage('generated');
 assert.equal(await $('.move').count(),5);
 assert.equal((await guest()).minutes,'35');
 await click('profile');
 await choose('gear','band');await choose('frequency','4');await choose('level','regular');await choose('diet','plant');await submit('prefs');
 assert.equal((await guest()).gear,'band');
 await go('coach');await click('tip-time');
 assert.equal((await guest()).short,false);
 await click('apply-time','#modal');await btn('begin').waitFor();
 assert.equal((await guest()).minutes,'35');
 assert.equal((await guest()).short,true);
 await go('coach');await click('tip-body');await click('apply-body','#modal');await btn('begin').waitFor();
 assert.equal((await guest()).bodyOnly,true);
 await go('coach');await click('unwell');assert.equal(await $('#adjust [name=ready]:checked').inputValue(),'pause');await submit('adjust');await btn('checkin').waitFor();
 assert.equal(await btn('begin').count(),0);
 assert.equal(await $('.move').count(),0);
 await click('checkin');await choose('ready','good');await submit('adjust');await btn('begin').waitFor();
 const first=await $('.move summary').first().innerText();
 await click('swap-0');assert.notEqual(await $('.move summary').first().innerText(),first);
 await click('begin');
 await stage('guided');
 assert.match(await $('#timer').innerText(),/^\d{2}:\d{2}$/);
 await click('pause');assert.match(await btn('pause').innerText(),/继续/);
 await click('pause');await click('next-0');await close();await page.reload();
 await btn('begin').waitFor();assert.equal((await guest()).steps,1);
 await click('begin');
 for(let i=1;i<5;i++)await click('next-'+i,'#modal');
 await choose('effort','1');await $('#finish [name=duration]').fill('14');await submit('finish');
 await $('#modal .complete').waitFor();
 assert.equal((await guest()).steps,31);assert.equal((await guest()).sessionMinutes,14);
 await stage('workout finished');
 await click('account','#modal');await click('register','#modal');await credentials();
 await $('#auth [name=consent]').check();await submit('auth');
 await $('#modal code').waitFor();
 assert.ok((await $('#modal code').innerText()).length>=32);
 await click('import','#modal');await btn('importNow','#modal').waitFor();
 assert.equal((await cloud()).sessionMinutes,undefined);
 await click('importNow','#modal');await $('#modal').waitFor({state:'hidden'});
 assert.equal((await cloud()).sessionMinutes,14);
 await page.reload();assert.equal((await cloud()).sessionMinutes,14);
 await stage('registration and import');
 await click('plus');await click('plus');await click('rest');
 const actions=await cloud();assert.equal(actions.water,2);assert.ok(actions.done.includes('rest'));
 await go('food');
 const dish=await $('.meals h2').first().innerText();
 await click('dish-0');
 const substitute=await $('.meals h2').first().innerText();
 assert.notEqual(substitute,dish);
 await click('log-0');await click('diet-any');await click('foodStyle-fusion');await click('foodGroup-local');
 assert.equal(await $('.meals h2').first().innerText(),substitute);
 await click('shopping');assert.ok(await $('#modal [name=grocery]').count());await close();
 const food=await cloud();assert.equal(food.cuisine,'fusion');assert.equal(food.flavour,'local');assert.ok(food.meals[0]>=0);assert.ok(food.done.includes('meal'));
 await stage('food');
 await go('health');await click('record');
 await $('#wellness [name=sleep]').fill('7.4');await $('#wellness [name=waist]').fill('73.6');await submit('wellness');
 const health=await cloud();assert.equal(health.sleep,7.4);assert.equal(health.waist,73.6);
 assert.deepEqual(await $('.numbers b').allTextContents(),['14','1','1','7.4']);
 await stage('wellness');
 const [download]=await Promise.all([page.waitForEvent('download'),click('export')]);
 const archive=JSON.parse(await readFile(await download.path(),'utf8'));
 assert.deepEqual(archive.state,health);assert.equal(archive.history.length,1);
 assert.ok(!JSON.stringify(archive).includes(password));
 await go('coach');
 const ask=async message=>{
  await $('#chat textarea').fill(message);
  const [res]=await Promise.all([page.waitForResponse('**/api/coach'),$('#chat button').click()]);
  return res.json();
 };
 assert.equal((await ask('今天膝盖疼，只有15分钟')).source,'safety');
 await $('.history .reply').first().waitFor();
 assert.equal((await ask('今天吃什么')).action,'food');
 assert.deepEqual(await cloud(),health);
 await stage('coach');
 await click('lang','header');
 assert.equal(await $('html').getAttribute('lang'),'en');
 await $('header nav a[href="#home"]').click();await btn('share').waitFor();
 await click('share');
 const invite=await $('#modal input[readonly]').inputValue();
 assert.equal(invite,origin+'/?time=15&lang=en');
 assert.doesNotMatch(await $('#modal').innerText()+invite,sensitive);
 // Inspect what would be copied without touching the host clipboard or sharing externally.
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
  writeText:async text=>{window.testClipboard=text}
 }}));
 await click('copy','#modal');
 const copied=await page.evaluate(()=>window.testClipboard);
 assert.ok(copied.endsWith(invite));assert.doesNotMatch(copied,sensitive);
 await close();
 const recipient=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
 await recipient.route('**/*',async route=>{
  const url=new URL(route.request().url());
  if(url.origin!==origin){blocked.push(url.origin);return route.abort()}
  return route.continue();
 });
 await recipient.addInitScript(()=>{
  localStorage.setItem('forma-analytics','yes');
  Object.defineProperty(navigator,'globalPrivacyControl',{value:true});
 });
 const friend=await recipient.newPage();
 friend.on('pageerror',e=>errors.push(e.message));
 friend.on('request',req=>{if(new URL(req.url()).pathname==='/api/metrics')errors.push('analytics despite GPC')});
 await friend.goto(invite);await friend.locator('[data-do=generate]').waitFor();
 assert.equal(await friend.locator('html').getAttribute('lang'),'en');
 assert.equal(await friend.locator('[data-do=duration-15]').getAttribute('aria-pressed'),'true');
 assert.equal(await friend.evaluate(()=>localStorage.getItem('forma-local-v1')),null);
 assert.equal(await friend.evaluate(()=>localStorage.getItem('forma-metrics-id')),null);
 assert.equal((await recipient.request.get(origin+'/api/me')).status(),401);
 assert.doesNotMatch(await friend.locator('body').innerText(),new RegExp(username+'|'+password+'|73[.]6|7[.]4|膝盖','i'));
 await recipient.close();
 await stage('English and private invite');
 if(!mobile){
  assert.equal(metrics.length,0);assert.equal(db.prepare('SELECT count(*) n FROM usage_events').get().n,0);
  await click('analytics','footer');await Promise.all([page.waitForResponse('**/api/metrics'),click('analyticsYes','#modal')]);
 }
 await Promise.all([page.waitForResponse('**/api/metrics'),click('share')]);
 await close();
 await click('analytics','footer');await click('analyticsNo','#modal');
 assert.equal(await page.evaluate(()=>localStorage.getItem('forma-metrics-id')),null);
 const before=metrics.length;await click('share');await close();
 await account();await click('logout','#modal');await page.waitForURL(origin+'/?lang=en');
 await btn('generate').waitFor();await account();await credentials();await submit('auth');
 await btn('share').waitFor();assert.deepEqual(await cloud(),health);
 await page.reload();assert.deepEqual(await cloud(),health);
 assert.equal(await $('html').getAttribute('lang'),'en');
 await go('coach');
 assert.equal((await ask('My chest hurts and I have 15 minutes')).source,'safety');
 assert.equal((await ask('No equipment today')).action,'body');
 assert.deepEqual(await cloud(),health);
 assert.equal(metrics.length,before);
 assert.ok(metrics.some(d=>d.action==='share_created'));
 for(const data of metrics){
  assert.deepEqual(Object.keys(data).sort(),['action','optIn','visitor']);
  assert.equal(data.optIn,true);assert.doesNotMatch(JSON.stringify(data),sensitive);
 }
 if(mobile)for(const name of ['plan_created','workout_started','workout_finished','signup'])assert.ok(metrics.some(d=>d.action===name),name);
 await stage('logout, login and analytics revocation');
 assert.deepEqual(errors,[]);
 assert.deepEqual(blocked,[]);
});
test('motion loads with WebGL, remains optional and fits narrow, landscape and tablet screens',async t=>{
 const {browser,origin}=await fixture(t);
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(origin+'/');
 await page.locator('.hero canvas').waitFor();
 const available=await page.evaluate(()=>!!document.createElement('canvas').getContext('webgl'));
 if(available){
  await page.waitForFunction(()=>document.querySelector('canvas').width>=390,null,{timeout:4000});
  await page.mouse.click(32,185);
  await page.locator('.ripple').waitFor({timeout:1500});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('canvas').waitFor({state:'hidden',timeout:1500});
 }else t.diagnostic('WebGL unavailable, checking fallback and layouts');
 for(const [width,height] of [[320,640],[375,667],[390,844],[430,932],[768,1024],[844,390],[1024,768],[1440,900]]){
  await page.setViewportSize({width,height});
  const target=page.locator('[data-do="generate"]');
  const pos=await target.boundingBox();
  assert.ok(pos.y+pos.height<=height,'CTA below fold at '+width+' × '+height);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
 }
 await page.goto(origin+'/?lang=en');
 await page.locator('[data-do="generate"]').click();
 await page.locator('[data-do="finish"]').click();
 await page.locator('[name=effort][value="2"]').check();
 await page.locator('[name=duration]').fill('9');await page.locator('#finish button[type=submit]').click();
 await page.locator('#modal .primary[data-do=close]').click();
 await page.locator('a[href="#workout"]').first().click();
 assert.equal(await page.locator('.move').count(),0);
 assert.match(await page.locator('.focus').innerText(),/9 min/);
 assert.deepEqual(errors,[]);
});

for(const width of [320,390,1440])test('Library and meal planner · '+width+'px',async t=>{
 const {origin,browser}=await fixture(t);
 const mobile=width<600,en=width===320;
 const context=await browser.newContext({viewport:{width,height:mobile?844:900},isMobile:mobile,
  hasTouch:mobile,locale:en?'en-AU':'zh-CN',reducedMotion:'reduce',serviceWorkers:'block'});
 await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(5500);
 const $=s=>page.locator(s),tap=k=>$('[data-do="'+k+'"]:visible').first().click();
 const layout=async()=>assert.ok(await page.evaluate(()=>{
  const d=document.querySelector('dialog[open]');
  return document.documentElement.scrollWidth<=innerWidth+1&&(!d||d.scrollWidth<=d.clientWidth+1);
 }));
 const row=$('.move summary').nth(1);
 const visibleMeals=()=>$('.recipe-title h2').allTextContents();
 await page.goto(origin+'/?lang='+(en?'en':'zh')+'#workout');
 await tap('library');await layout();
 assert.equal(await $('#results button').count(),135);
 await $('[data-filter=group]').selectOption('glutes');
 await $('[data-filter=gear]').selectOption('body');
 await $('[data-filter=level]').selectOption('new');
 assert.ok(await $('#results button').count()>=3);
 await $('#library-q').fill('no_matches_123');assert.equal(await $('#results button').count(),0);
 await $('#library-q').fill(en?'glute bridge':'仰卧臀桥');
 await tap('lift-bridge');await layout();
 assert.equal(await $('#modal .instructions li').count(),3);
 assert.match(await $('#modal').innerText(),/常见错误|Form check/);
 await tap('shelfBack');assert.equal(await $('[data-filter=group]').inputValue(),'glutes');
 await tap('lift-bridge');await tap('useMove-bridge-1');
 await page.reload();await row.waitFor();
 assert.match(await row.innerText(),/臀桥|Glute bridge/);
 await row.click();await layout();
 assert.ok((await row.boundingBox()).width>155);
 assert.ok((await $('.move details[open] .technique').boundingBox()).width>250);
 await tap('pick-1');
 assert.equal(await $('[data-filter=gear]').inputValue(),'mine');await tap('close');
 const variants=new Set();
 for(let k=0;k<4;k++){variants.add(await row.innerText());if(k)await row.click();await tap('swap-1')}
 assert.equal(variants.size,4);
 await tap('profile');await $('#prefs label:has(input[name=focus][value=core])').click();
 await $('#prefs button[type=submit]').click();
 await $('#prefs[data-pending] button[type=submit]').click();
 assert.match(await $('.moves').innerText(),/核心|Core/);
 await tap('begin');await tap('next-0');await $('#modal details summary').click();await layout();
 assert.match(await $('#modal').innerText(),/简化|Easier/);
 await tap('close');await tap('checkin');await $('#adjust label:has(input[value=pause])').click();
 await $('#adjust button[type=submit]').click();await tap('library');await tap('lift-bridge');
 assert.equal(await $('#modal [data-do^=useMove]').count(),0);await tap('close');
 await $('header nav a[href="#food"]').first().click();await tap('cookbook');await layout();
 assert.equal(await $('#results button').count(),205);
 await $('[data-filter=meal]').selectOption('0');assert.equal(await $('#results button').count(),67);
 await $('[data-filter=time]').selectOption('15');
 const quick=await $('#results button').count();assert.ok(quick>0&&quick<67);await tap('shelfStyle-west');
 await tap('recipe-0');assert.equal(await $('#modal .instructions li').count(),4);
 assert.ok(await $('#modal .portion-list li').count()>=3);
 assert.match(await $('#modal').innerText(),/过敏原|Allergen/);await layout();await tap('close');
 await tap('diet-vegetarian');assert.equal(await $('[data-do=cookbook] strong').textContent(),'126');
 await tap('diet-plant');assert.equal(await $('[data-do=cookbook] strong').textContent(),'80');
 await tap('cookbook');assert.equal(await $('#results button').count(),80);
 assert.equal(await $('#results [data-do=recipe-0]').count(),0);await tap('close');
 const before=await visibleMeals();
 await tap('browseDish-1');assert.equal(await $('#results button').count(),31);
 const id=/彩椒豆腐盖饭|Pepper & tofu rice/.test(before[1])?44:6;
 await $('#library-q').fill(en?'tofu':'豆腐');
 await tap('recipe-'+id);await tap('useDish-'+id);
 const after=await visibleMeals();assert.notEqual(after[1],before[1]);assert.equal(after[0],before[0]);assert.equal(after[2],before[2]);
 await page.reload();await $('.recipe-title').first().waitFor();assert.deepEqual(await visibleMeals(),after);
 await tap('shopping');await layout();assert.match(await $('#modal').innerText(),/北豆腐|嫩豆腐|Firm tofu|Soft tofu/);
 await tap('close');await tap('log-1');await tap('shuffle');
 assert.equal((await visibleMeals())[1],after[1]);await tap('weekMeals');await layout();
 const weekly=await $('.daymenu button span').allTextContents();
 assert.equal(weekly.length,21);assert.equal(new Set(weekly).size,21);
 await $('.daymenu button').first().click();await $('#modal [data-do=weekMeals]').click();await tap('close');
 await tap('foodStyle-fusion');await tap('foodGroup-local');await layout();
 assert.equal((await visibleMeals())[1],after[1]);await tap('log-1');
 await tap('diet-any');await tap('foodStyle-cn');await tap('foodGroup-sn');await tap('foodStyle-cn');
 assert.equal(await $('[data-do=cookbook] strong').textContent(),'21');
 await tap('weekMeals');await layout();assert.equal(new Set(await $('.daymenu .week-origin').allTextContents()).size,1);
 assert.equal(new Set(await $('.daymenu button span').allTextContents()).size,21);await tap('close');
 await tap('foodRegions');await layout();assert.equal(await $('.region-grid button').count(),16);
 await $('.region-grid [data-do=foodGroup-yn]').click();assert.equal(await $('[data-do=cookbook] strong').textContent(),'9');
 const china=await visibleMeals();await tap('browseDish-1');await tap('shelfStyle-fusion');
 await $('[data-filter=flavour]').selectOption('eastwest');await tap('recipe-275');await tap('useDish-275');
 const mixed=await visibleMeals();
 assert.equal(mixed[0],china[0]);assert.notEqual(mixed[1],china[1]);assert.equal(mixed[2],china[2]);
 await page.reload();await $('.recipe-title').first().waitFor();assert.deepEqual(await visibleMeals(),mixed);
 await tap('log-1');await tap('foodStyle-west');assert.equal((await visibleMeals())[1],mixed[1]);
 assert.equal(await $('[data-do=cookbook] strong').textContent(),'50');await layout();
 await page.goto(origin+'/?cookbook=fusion#food');
 await $('#results button').first().waitFor();assert.equal(await $('#results button').count(),45);
 await $('[data-filter=flavour]').selectOption('local');assert.equal(await $('#results button').count(),12);
 await tap('close');assert.equal(await $('[data-do=foodStyle-west]').getAttribute('aria-pressed'),'true');
 assert.deepEqual(errors,[]);
});

for(const width of [320,390,1280])test('3D player, weekly plan and ingredient details · '+width+'px',async t=>{
 const {browser,origin}=await fixture(t);
 const mobile=width<700,english=width===320;
 const page=await browser.newPage({viewport:{width,height:english?640:840},isMobile:mobile,hasTouch:mobile,reducedMotion:english?'reduce':'no-preference'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(7500);
 if(english)await page.addInitScript(()=>{
  const original=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(k,...a){return k.includes('webgl')?null:original.call(this,k,...a)};
 });
 const $=q=>page.locator(q),click=q=>$(q).first().click();
 const fit=async()=>{
  assert.ok(await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open],dialog[open] .pv-scroll,dialog[open] forma-motion')].every(el=>el.scrollWidth<=el.clientWidth+1)));
 };
 const player='#modal forma-motion',action=name=>click(player+' [data-player='+name+']');
 const ready='#modal canvas[data-ready=true]';
 await page.goto(origin+'/?exercise=lateralraise&lang='+(english?'en':'zh')+'#workout');
 await $(ready).waitFor();await fit();
 const engine=await $(ready).getAttribute('data-renderer');
 t.diagnostic(engine);
 if(english)assert.equal(engine,'software');
 const range=$(player+' input[type=range]');
 if(english)await action('play');
 const value=await range.inputValue();
 await page.waitForFunction(v=>document.querySelector('#modal forma-motion input').value!==v,value);
 await action('play');await action('speed');
 assert.equal(await $(player+' [data-player=speed]').textContent(),'0.5×');
 await action('step1');assert.equal(await range.inputValue(),'490');
 const target=player+' .main-muscle [data-region=deltMid]';
 assert.equal(await $(target).textContent(),english?'Middle deltoid':'三角肌中束');
 await click(target);assert.ok(await range.isDisabled());
 await action('view3');assert.ok(await range.isEnabled());
 await $(ready).press('ArrowLeft');
 assert.equal(await $(player+' .motion-views [aria-pressed=true]').count(),0);
 await action('home');await action('plus');await action('minus');
 await click('#modal [data-do=program-shoulders]');
 await $('[data-program-focus=shoulders][aria-pressed=true]').waitFor();
 assert.equal(await $('[data-program-day]').count(),7);
 assert.equal(await $('[data-program-focus]').count(),10);
 await fit();
 await click('[data-program-day="1"]');await click('[data-program-day="0"]');
 await click('[data-program-focus=glutes]');await click('.pv-move summary');
 await $('#modal .pv-move[open] canvas').scrollIntoViewIfNeeded();
 await $('#modal .pv-move[open] canvas[data-ready=true]').waitFor();
 await click('[data-program-apply]');
 await page.reload();
 await $('[data-do=program]').first().waitFor();await click('[data-do=program]');
 await $('[data-program-focus=glutes][aria-pressed=true]').waitFor();await click('#modal .close');
 await page.goto(origin+'/?exercise=clam#workout');
 await $(ready).waitFor();await action('mirror');
 assert.equal(await $(player+' [data-player=mirror]').getAttribute('aria-pressed'),'true');
 await click('#modal .close');
 await click('[data-do=begin]');await $(ready).waitFor();await fit();
 await click('#modal [data-do=pause]');await click('#modal .close');
 await page.goto(origin+'/#food');
 await $('.plate-energy').first().waitFor();assert.equal(await $('.plate-energy').count(),3);
 await click('.recipe-title');
 const total=Number((await $('.energy-head strong').textContent()).match(/\d+/)[0]);
 const rows=await $('.portion-list li b').allTextContents();
 assert.equal(total,rows.reduce((s,v)=>s+parseInt(v,10),0));
 assert.equal(await $('#modal .instructions li').count(),4);
 await click('.energy-source summary');await fit();
 assert.equal(await $('.energy-source li').count(),rows.length);
 assert.deepEqual(errors,[]);
});

test('all 164 default camera views render motion and visible target pixels on a phone',async t=>{
 const {browser,origin}=await fixture(t);
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(origin+'/#workout');
 await page.waitForSelector('.move');
 const checks=await page.evaluate(async()=>{
  const {exercises}=await import('/engine.mjs');
  const {renderer}=await import('/figure.mjs');
  const {viewFor}=await import('/poses.mjs');
  const out=[],flat=document.createElement('canvas');
  flat.width=318;flat.height=266;
  const ctx=flat.getContext('2d',{willReadFrequently:true});
  for(const key of Object.keys(exercises)){
   const el=document.createElement('canvas');
   el.style.cssText='width:318px;height:266px';document.body.append(el);
   const r=renderer(el,key),{angle,elevation}=viewFor(key);
   const hashes=new Set();let red=0;
   for(const phase of [0,.25,.49,.8]){
    r.render({phase,angle,elevation,zoom:1});
    ctx.clearRect(0,0,318,266);ctx.drawImage(el,0,0,318,266);
    const data=ctx.getImageData(0,0,318,266).data;
    let n=0,h=17;
    for(let i=0;i<data.length;i+=4)if(data[i+3]>25){
     if(data[i]>data[i+1]*2.25&&data[i]>100)n++;
     h=(Math.imul(h,31)+data[i]+i)|0;
    }
    hashes.add(h);red=Math.max(red,n);
   }
   out.push({key,red,frames:hashes.size});r.dispose();el.remove();
  }
  return out;
 });
 assert.equal(checks.length,164);
 assert.deepEqual(checks.filter(c=>c.frames<2||c.red<5),[]);
 assert.deepEqual(errors,[]);
});

for(const [width,lang] of [[320,'en'],[390,'zh'],[1280,'zh']])test('Equipment, all focus variants, guided swaps and saved previews · '+width,async t=>{
 const {browser,origin}=await fixture(t);
 const page=await browser.newPage({viewport:{width,height:width===320?640:844},reducedMotion:'reduce',isMobile:width<600,hasTouch:width<600});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(7000);
 const $=q=>page.locator(q).first(),click=q=>$(q).click();
 const fit=async()=>assert.ok(await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open],.pv-pick,.pv-scroll,.pv-list,.pv-panel,.pv-study,.pv-options')].every(el=>el.scrollWidth<=el.clientWidth+1)));
 const prefs=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('forma-local-v1'))?.state);
 await page.goto(origin+'/?program=shoulders&gear=gym&lang='+lang+'#workout');
 await $('[data-program-gear=gym][aria-pressed=true]').waitFor();
 assert.equal(await prefs(),undefined);
 for(const key of ['full','quads','glutes','hamstrings','calves','back','chest','arms','core','shoulders']){
  await click('[data-program-focus='+key+']');
  const combos=await page.locator('[data-program-variant]>span').allInnerTexts();
  assert.equal(new Set(combos).size,3,key);
  assert.match(await $('[data-program-browse]').innerText(),key==='full'?/135/:/1[2-9]/);
  await fit();
 }
 await click('[data-program-variant="1"]');await click('[data-program-browse]');
 assert.equal(await page.locator('.pv-study-link').count(),7);
 await click('[data-pick-filter=all]');
 assert.equal(await page.locator('.pv-study-link').count(),15);
 await click('[data-pick-filter=gym]');
 assert.equal(await page.locator('.pv-study-link').count(),7);
 await click('[data-pick-demo=machinelateral]');
 await $('.pv-study canvas[data-ready=true]').waitFor();
 assert.ok(await $('.pv-study [data-region=deltMid]').isVisible());await fit();
 await page.keyboard.press('Escape');await $('[data-pick-back]').waitFor();
 await click('dialog .close');await click('[data-program-swap="1"]');
 await click('[data-pick-demo=machinelateral]');await click('[data-pick-use="1"]');
 await $('[data-block="1"] [data-lift-thumb=machinelateral]').waitFor();await fit();
 await click('dialog .close');await click('[data-program-keep]');
 assert.equal(await prefs(),undefined);
 await click('[data-program-day="2"]');await click('[data-program-swap="1"]');
 const later=await $('[data-pick-use]').getAttribute('data-choice');
 await click('[data-pick-use]');await click('[data-program-apply]');
 await $('.focus-lifts [data-lift-thumb=machinelateral]').waitFor();
 const saved=await prefs();
 assert.equal(saved.gear,'gym');assert.equal(saved.variant,1);
 assert.equal(saved.moveIds[1],'machinelateral');
 assert.equal(Object.values(saved.moveSchedule)[0][0],later);
 await page.reload();await $('.focus-lifts [data-lift-thumb=machinelateral]').waitFor();
 await click('[data-do=program]');await click('[data-program-day="2"]');
 assert.equal(await $('[data-block="1"] .lift-thumb').getAttribute('data-lift-thumb'),later);
 await click('#modal .close');await click('[data-do=library]');
 await $('[data-filter=gear]').selectOption('cable');await fit();
 assert.ok(await page.locator('.lift-entry').count()>5);
 await $('[data-filter=gear]').selectOption('all');await $('#library-q').fill('倒蹬机');
 await $('[data-do=lift-legpress] .lift-hint').waitFor();
 await click('#modal .close');await page.goto(origin+'/');
 await click('[data-do=duration-35]');await click('[data-do=generate]');await click('[data-do=durationOK]');
 await $('.focus-lifts').waitFor();assert.deepEqual((await prefs()).moveIds,saved.moveIds);
 assert.deepEqual(errors,[]);
});

test('a rest day opens on the next editable session and a dated guest selection imports without yesterday’s logs',async t=>{
 const {browser,origin}=await fixture(t);
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 page.setDefaultTimeout(6000);
 const $=q=>page.locator(q).first(),click=q=>$(q).click();
 await page.goto(origin+'/#workout');await $('.move').waitFor();
 const expected=await page.evaluate(async()=>{
  const {today,dayAt,fresh,recommend,planAlternatives,replacePlannedMove}=await import('/engine.mjs');
  const day=dayAt(today(),-1),s={...fresh(),focus:'back',gear:'gym',anchor:day,configured:true};
  const next=recommend(s,day).days[2];
  const key=planAlternatives(next.plan,1)[0],state=replacePlannedMove(s,day,[],next.day,1,key);
  Object.assign(state,{done:['move'],steps:31,sleep:7.2,water:3,waist:65});
  localStorage.setItem('forma-local-v1',JSON.stringify({state,day,rows:[{...state,day}]}));
  return state.moveSchedule;
 });
 await page.reload();await click('[data-do=program]');
 await $('[data-program-day="1"][aria-pressed=true]').waitFor();await $('[data-program-swap="1"]').waitFor();
 await click('#modal .close');await click('header [data-do=account]');await click('[data-do=register]');
 await $('#auth [name=username]').fill('qa_guest');await $('#auth [name=password]').fill('local-demo-guest-1234');
 await $('#auth [name=consent]').check();await click('#auth button[type=submit]');
 await click('#modal [data-do=import]');await click('[data-do=importNow]');
 await $('#modal').waitFor({state:'hidden'});
 const {state}=await (await page.request.get(origin+'/api/me')).json();
 assert.deepEqual(state.moveSchedule,expected);assert.deepEqual(state.done,[]);assert.equal(state.water,0);
 assert.equal(state.waist,undefined);assert.equal(state.sleep,undefined);assert.equal(state.steps,undefined);
});

test('a storage error never shows a successful save',async t=>{
 const {browser,origin}=await fixture(t);
 const page=await browser.newPage({reducedMotion:'reduce'});page.setDefaultTimeout(6000);
 await page.addInitScript(()=>{Storage.prototype.setItem=()=>{throw Error('Storage blocked')}});
 await page.goto(origin+'/?lang=zh&program=chest&gear=gym#workout');
 await page.locator('[data-program-apply]').click();await page.locator('#modal').waitFor({state:'hidden'});
 assert.match(await page.locator('#notice').textContent(),/未允许存储/);
 assert.match(await page.locator('[data-sync]').textContent(),/临时模式/);
});

for(const [width,lang] of [[320,'en'],[390,'zh'],[1280,'zh']])test('Gym directory and synchronised 3D comparisons · '+width,async t=>{
 const {browser,origin}=await fixture(t);
 const page=await browser.newPage({viewport:{width,height:width===320?640:844},hasTouch:width<640,isMobile:width<640,reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',err=>errors.push(err.message));page.setDefaultTimeout(7400);
 const $=s=>page.locator(s).first(),click=s=>$(s).click();
 const fit=async()=>assert.ok(await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open],.gc-studio,.station-grid,.gc-custom,.gc-top,.gc-transport')].every(el=>el.scrollWidth<=el.clientWidth+2)));
 const shown=()=>page.waitForFunction(()=>document.querySelectorAll('forma-compare canvas[data-ready=true]').length===3);
 const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('forma-local-v1'))?.state);
 const url=origin+'/?lang='+lang;
 if(width===320)await page.addInitScript(()=>{
  const method=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(key,...args){return key.startsWith('webgl')?null:method.call(this,key,...args)};
 });
 await page.goto(url+'&compare=chest#workout');await shown();await fit();
 assert.deepEqual(await page.locator('.gc-card').evaluateAll(list=>list.map(b=>b.dataset.do)),['preview-cablefly','preview-dbfly','preview-pecdeck']);
 assert.deepEqual(await page.locator('.focus-lifts .lift-thumb').evaluateAll(list=>list.map(el=>el.dataset.liftThumb)),['legpress','chestpress','pulldown']);
 await click('[data-gc=toggle]');await page.waitForFunction(()=>document.querySelector('forma-compare input').value!=='165');
 await click('[data-gc=toggle]');await click('[data-gc=speed]');assert.equal(await $('[data-gc=speed]').innerText(),'0.5×');
 await click('[data-gc=view]');await click('[data-gc=more]');await fit();
 await $('[data-slot="0"]').selectOption('inclinedb');await shown();
 assert.equal(await $('[data-slot="1"] option[value=inclinedb]').evaluate(o=>o.disabled),true);
 await click('.gc-card[data-do=preview-pecdeck]');await $('#modal canvas[data-ready=true]').waitFor();await fit();
 assert.equal(await page.locator('#modal [data-do^=useMove]').count(),1);
 assert.ok(await $('#modal [data-do=useMove-pecdeck-2]').isVisible());
 await click('#modal .close');await shown();
 for(const key of ['shoulders','arms','back','core','glutes','quads','hamstrings','calves','cardio','chest']){
  await click('[data-focus-key='+key+']');await shown();await fit();
  assert.equal(await $('forma-compare').getAttribute('data-focus'),key);
  assert.ok(await page.locator('[data-slot="0"] option').count()>=3);
 }
 assert.equal(await $('[data-slot="0"]').inputValue(),'inclinedb');
 await click('[data-do=directory]');await fit();
 assert.equal(await page.locator('.station-tile').count(),56);
 await $('#station-search').fill('TRX');await click('[data-do=station-suspension]');
 await $('#modal forma-motion[data-key=suspension] canvas[data-ready=true]').waitFor();await click('[data-do=backDirectory]');
 assert.equal(await $('#station-search').inputValue(),'TRX');
 await click('[data-do=zone-cardio]');await fit();
 assert.equal(await page.locator('.station-tile').count(),10);
 await click('[data-do=station-erg]');await $('#modal forma-motion[data-key=erg] canvas[data-ready=true]').waitFor();
 assert.equal(await page.locator('#modal [data-do^=useMove]').count(),0);
 await click('#modal [data-player=step1]');await click('[data-do=backDirectory]');await click('[data-do=zone-cable]');
 await click('[data-do=station-cablefly]');assert.equal(await page.locator('.directory .lift-entry').count(),10);
 await click('[data-do=lift-cablefly]');await $('#modal canvas[data-ready=true]').waitFor();await click('[data-do=backDirectory]');
 await click('[data-do=allStations]');await click('[data-do=zone-functional]');await fit();await click('#modal .close');
 assert.equal(await saved(),undefined);
 await click('[data-do=preview-pecdeck]');await click('[data-do=useMove-pecdeck-2]');
 assert.equal((await saved()).moveIds[2],'pecdeck');
 await shown();assert.equal(await $('[data-slot="0"]').inputValue(),'inclinedb');
 await page.reload();await $('.focus-lifts [data-lift-thumb=pecdeck]').waitFor();
 await page.goto(url+'&equipment=cardio#workout');await $('.directory .station-tile').waitFor();
 assert.equal(await page.locator('.station-tile').count(),10);
 await click('#modal .close');await shown();
 await page.goto(url+'&exercise=airbike#workout');await $('#modal forma-motion[data-key=airbike] canvas[data-ready=true]').waitFor();
 assert.equal((await saved()).moveIds[2],'pecdeck');
 assert.deepEqual(errors,[]);
});

test('a gym preview preserves existing home preferences and requires an explicit plan change',async t=>{
 const {browser,origin}=await fixture(t);
 const page=await browser.newPage({reducedMotion:'reduce'});page.setDefaultTimeout(5600);
 await page.goto(origin+'/');
 await page.evaluate(async()=>{
  const {today,fresh}=await import('/base.mjs');
  localStorage.setItem('forma-local-v1',JSON.stringify({day:today(),state:{...fresh(),configured:true,anchor:today(),gear:'body'},rows:[]}));
 });
 await page.goto(origin+'/?equipment=cardio#workout');
 const click=s=>page.locator(s).first().click();
 await click('#modal .close');
 await click('[data-focus-key=chest]');await click('.gc-card[data-do=preview-pecdeck]');
 assert.equal(await page.locator('[data-do^=useMove]').count(),0);
 await click('#modal [data-station=pecdeck]');
 const opts=page.locator('.pv-station');assert.match(await opts.innerText(),/蝴蝶机/);
 if(await opts.locator('[data-add-station]').count())await click('[data-add-station]');
 assert.ok(await page.locator('[data-block] [data-lift-thumb=pecdeck]').count());
 const prefs=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('forma-local-v1')).state.gear);
 assert.equal(await prefs(),'body');await click('[data-program-apply]');
 await page.locator('#modal').waitFor({state:'hidden'});assert.equal(await prefs(),'gym');
});

test('mobile logs a strength workout plus a treadmill run, corrects it and keeps both on refresh',async t=>{
 const {browser,origin}=await fixture(t),page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 const $=s=>page.locator(s),click=s=>$(s).first().click(),errors=[];
 page.setDefaultTimeout(5600);page.on('pageerror',e=>errors.push(e.message));
 const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('forma-local-v1')).state);
 const submit=()=>click('#cardio-entry button[type=submit]');
 await page.goto(origin+'/?cardio=plan#home');
 await $('#cardio-entry').waitFor();await submit();await $('.ca-done').waitFor();
 assert.equal((await saved()).cardioLog,undefined);
 await page.goto(origin+'/#workout');await click('[data-do=begin]');
 for(let i=0;i<5;i++)await click('#modal [data-do=next-'+i+']');
 await click('#finish label:has(input[name=effort][value="1"])');
 await $('#finish [name=duration]').fill('25');await click('#finish [type=submit]');
 await click('#modal .ca-after');
 assert.equal(await $('#cardio-entry [name=key]').inputValue(),'treadmillrun');
 await $('#cardio-entry [name=distance]').fill('4.5');
 assert.match(await $('.ca-caption').innerText(),/55/);
 await submit();await page.reload();await $('.ca-day').waitFor();
 assert.deepEqual((await $('.numbers b').allTextContents()).slice(0,2),['55','1']);
 assert.deepEqual(await $('.ca-day .ca-entry b').allTextContents(),['全身力量','跑步机跑步']);
 assert.match(await $('.ca-day').innerText(),/4.5 km/);
 assert.equal((await saved()).steps,31);
 await click('.ca-edit');await click('[data-minutes="45"]');await submit();
 assert.equal(await $('.bars b').last().innerText(),'70');
 await click('.ca-add');await $('#cardio-entry [name=key]').selectOption('spin');await click('[data-minutes="10"]');await submit();
 assert.equal(await $('.bars b').last().innerText(),'80');
 assert.equal((await saved()).cardioLog.length,2);
 await click('.ca-edit');await click('.ca-remove');await click('.ca-confirm');
 assert.equal(await $('.bars b').last().innerText(),'35');
 await page.goto(origin+'/#home');await click('.ca-done');await submit();
 assert.equal(await $('.bars b').last().innerText(),'65');
 assert.equal((await saved()).sessionMinutes,25);
 // Correct the type on an already linked log, then link it back without adding any time.
 const existing=(await saved()).cardioLog[1].id;
 for(const activity of ['bike','treadmillrun']){
  await $('.ca-edit').last().click();
  await $('#cardio-entry [name=key]').selectOption(activity);await submit();
  assert.equal(await $('.bars b').last().innerText(),'65');
  assert.equal((await saved()).cardioLog[1].id===existing,activity==='treadmillrun');
 }
 await page.goto(origin+'/#home');await $('#cardio-today').waitFor();
 assert.equal(await $('.ca-done').count(),0);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
 assert.deepEqual(errors,[]);
});

test('weekly cardio drafts follow date and variant, standalone sessions match selected planned minutes',async t=>{
 const {browser,origin}=await fixture(t),page=await browser.newPage({viewport:{width:320,height:640},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 page.setDefaultTimeout(5600);
 const $=s=>page.locator(s),click=s=>$(s).first().click();
 const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('forma-local-v1')));
 await page.goto(origin+'/?lang=en&program=full#workout');
 await click('[data-program-day="0"]');await click('.pv-cardio summary');
 await $('.pv-cardio select').selectOption('swim');await $('.pv-cardio input').fill('60');
 await click('[data-ca-add]');await click('[data-program-variant="1"]');
 await click('[data-program-day="1"]');await click('.pv-cardio summary');
 await $('.pv-cardio select').selectOption('erg');await $('.pv-cardio input').fill('25');
 await click('[data-program-day="0"]');await click('.pv-cardio summary');
 await $('.pv-cardio select').selectOption('bike');await $('.pv-cardio input').fill('15');
 assert.equal(await page.evaluate(()=>document.querySelector('#modal').scrollWidth-document.querySelector('#modal').clientWidth),0);
 assert.equal(await saved(),null);
 await click('[data-program-apply]');await $('#modal').waitFor({state:'hidden'});
 const {state,day}=await saved();
 assert.deepEqual(state.cardioSchedule[day].map(e=>e.minutes),[60,15]);
 assert.equal(Object.keys(state.cardioSchedule).length,2);
 await page.goto(origin+'/#health');await click('.ca-add');
 assert.equal(await $('#cardio-entry [name=duration]').inputValue(),'60');
 await $('#cardio-entry [name=key]').selectOption('bike');
 assert.equal(await $('#cardio-entry [name=duration]').inputValue(),'15');
 await click('#cardio-entry [type=submit]');
 assert.deepEqual((await $('.numbers b').allTextContents()).slice(0,2),['15','1']);
 assert.deepEqual((await saved()).state.done,[]);
 assert.equal((await saved()).state.cardioLog[0].id,state.cardioSchedule[day][1].id);
 await page.goto(origin+'/?exercise=erg#workout');await click('#modal [data-do=cardioLog]');
 assert.equal(await $('#cardio-entry [name=key]').inputValue(),'erg');
 await click('#modal .close');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
});

test('a stale guest tab cannot silently replace another tab’s training log',async t=>{
 const {browser,origin}=await fixture(t),context=await browser.newContext({reducedMotion:'reduce'});
 const a=await context.newPage(),b=await context.newPage();
 for(const page of [a,b])page.setDefaultTimeout(5600);
 await a.goto(origin+'/?cardio=log#health');await b.goto(origin+'/?cardio=plan#home');
 await b.locator('#cardio-entry').waitFor();
 await a.locator('#cardio-entry [type=submit]').click();
 await b.locator('#cardio-entry [type=submit]').click();
 await b.locator('#modal [data-do=reload]').waitFor();
 await a.reload();
 assert.equal(await a.locator('.numbers b').first().innerText(),'30');
});

test('signed-in cardio-only day syncs without scheduling untouched defaults or leaking paused dates',async t=>{
 const {browser,origin}=await fixture(t);
 const page=await browser.newPage({viewport:{width:1280,height:860},reducedMotion:'reduce'});
 page.setDefaultTimeout(6000);
 const $=s=>page.locator(s),click=s=>$(s).first().click();
 const request=page.context().request;
 const signed=await request.post(origin+'/api/register',{headers:{Origin:origin},data:{username:'cardio_member',password:'not-a-real-password-2026',adult:true,consent:true}});
 assert.equal(signed.status(),200);
 const account=async()=>await (await request.get(origin+'/api/me')).json();
 const save=async s=>{
  const writing=page.waitForResponse(r=>r.url()===origin+'/api/state'&&r.request().method()==='PUT');
  await click(s);assert.equal((await writing).status(),200);
 };
 await page.goto(origin+'/?program=full#workout');
 await click('.pv-cardio summary');await save('[data-program-apply]');
 assert.equal((await account()).state.cardioSchedule,undefined);
 await click('#cardio-today [data-do=cardioPlan]');await save('#cardio-entry [type=submit]');
 await click('.ca-done');await $('#cardio-entry [name=duration]').fill('28');
 await save('#cardio-entry [type=submit]');
 await page.reload();await $('.ca-day').waitFor();
 assert.deepEqual((await $('.numbers b').allTextContents()).slice(0,2),['28','1']);
 const data=await account();
 assert.deepEqual(data.state.done,[]);
 assert.equal(data.history[0].cardioLog[0].minutes,28);
 assert.equal(data.state.cardioSchedule[data.day][0].minutes,30);
 await page.goto(origin+'/#coach');await click('[data-do=unwell]');await save('#adjust button[type=submit]');
 await click('#cardio-today [data-do=cardioPlan]');
 assert.equal(await $('#cardio-entry select[name=date] option').count(),6);
 assert.notEqual(await $('#cardio-entry select[name=date]').inputValue(),data.day);
});

test('food choices cannot be written into the previous day after midnight',async t=>{
 const {browser,origin}=await fixture(t),page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 page.setDefaultTimeout(5000);
 await page.clock.setFixedTime(new Date('2026-12-19T15:59:00Z'));
 await page.goto(origin+'/?lang=zh#food');
 const tap=key=>page.locator('[data-do="'+key+'"]:visible').first().click();
 await tap('foodGroup-sn');await tap('shuffle');await tap('weekMeals');
 const preview=await page.locator('.daymenu').nth(1).locator('button').evaluateAll(rows=>rows.map(r=>r.dataset.do.split('-')[1]));
 await tap('close');await tap('browseDish-1');await tap('shelfStyle-fusion');await tap('recipe-275');
 const stored=()=>page.evaluate(()=>localStorage.getItem('forma-local-v1'));
 const previous=await stored();
 await page.clock.setFixedTime(new Date('2026-12-19T16:01:00Z'));
 await tap('useDish-275');
 await page.locator('#modal [data-do=reload]').waitFor();
 assert.equal(await stored(),previous);
 await tap('reload');await page.locator('.recipe-title').first().waitFor();
 const actual=await page.locator('.recipe-title').evaluateAll(rows=>rows.map(r=>r.dataset.do.split('-')[1]));
 assert.deepEqual(actual,preview);
});
