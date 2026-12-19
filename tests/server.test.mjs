import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes,randomUUID} from 'node:crypto';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createApp,validateState} from '../server/main.mjs';
import {movements} from '../dist/movements.mjs';
const origin='http://127.0.0.1:8787',key=randomBytes(32).toString('hex');
async function fixture(t,extra={}){const app=createApp({dataKey:key,origin,dbPath:':memory:',aiBaseUrl:'',aiKey:'',aiModel:'',...extra});await new Promise(r=>app.server.listen(0,'127.0.0.1',r));t.after(()=>app.close());const url='http://127.0.0.1:'+app.server.address().port;return {...app,url,client:()=>{let cookie='',csrf='';return async(route,method='GET',body,headers={})=>{const res=await fetch(url+'/api/'+route,{method,headers:{Origin:origin,'Content-Type':'application/json',Cookie:cookie,'X-CSRF-Token':csrf,...headers},body:body?JSON.stringify(body):undefined});if(res.headers.get('set-cookie'))cookie=res.headers.get('set-cookie').split(';')[0];const data=await res.json();if(data.csrf)csrf=data.csrf;return {status:res.status,data,headers:res.headers}}}}}
const registration=(username)=>({username,password:'secure-test-password-2026',adult:true,consent:true});
test('registration, durable state, isolation, optimistic conflict, csrf, logout',async t=>{const f=await fixture(t);const a=f.client(),b=f.client();assert.equal((await a('me')).status,401);const ar=await a('register','POST',registration('alice'));const br=await b('register','POST',registration('betty'));assert.equal(ar.status,200);assert.equal(br.status,200);assert.equal(ar.data.state.water,0);assert.ok(ar.data.recovery);assert.match(ar.headers.get('set-cookie'),/HttpOnly/);const update={state:{...ar.data.state,water:2,waist:'71.5'},version:0,day:ar.data.day};assert.equal((await a('state','PUT',update,{'X-CSRF-Token':'wrong'})).status,403);assert.equal((await a('state','PUT',update,{Origin:'https://evil.invalid'})).status,403);assert.equal((await a('state','PUT',update)).status,200);assert.equal((await a('state','PUT',update)).status,409);assert.equal((await b('me')).data.state.water,0);assert.equal((await a('me')).data.state.water,2);const exported=await a('export');assert.equal(exported.data.history.length,1);assert.ok(!JSON.stringify(exported.data).includes('secure-test'));assert.equal((await a('logout','POST')).status,200);assert.equal((await a('me')).status,401);assert.equal((await a('login','POST',registration('alice'))).status,200);assert.equal((await a('me')).data.state.water,2)});
test('invalid payloads, adult gate, no unconfigured model claims, safety intercept',async t=>{const f=await fixture(t),a=f.client();assert.equal((await a('register','POST',{...registration('adult'),adult:false})).status,400);const r=await a('register','POST',registration('adult'));assert.equal((await a('state','PUT',{state:{...r.data.state,water:-1},version:0,day:r.data.day})).status,400);assert.equal((await a('state','PUT',{state:{...r.data.state,goal:'<script>alert(1)</script>'},version:0,day:r.data.day})).status,400);const pain=await a('coach','POST',{message:'训练时胸痛'});assert.equal(pain.data.source,'safety');assert.equal(pain.data.action,null);assert.equal((await a('coach','POST',{message:'只有15分钟'})).data.action,'time');assert.equal((await a('coach','POST',{message:'你好'})).data.source,'rules');assert.equal((await a('me')).data.state.minutes,r.data.state.minutes);const staticResp=await fetch(f.url+'/.env');assert.equal(staticResp.status,404);assert.ok(staticResp.headers.get('content-security-policy'))});
test('new day resets tasks but preserves preferences; stale date rejected',async t=>{let current=new Date('2026-10-28T12:00:00Z');const f=await fixture(t,{now:()=>current}),a=f.client();const r=await a('register','POST',registration('daily'));await a('state','PUT',{state:{...r.data.state,done:['move'],water:5,minutes:'15'},version:0,day:r.data.day});current=new Date('2026-10-29T12:00:00Z');const next=await a('me');assert.equal(next.data.state.water,0);assert.deepEqual(next.data.state.done,[]);assert.equal(next.data.state.minutes,'15');assert.equal(next.data.history.length,1);assert.equal((await a('state','PUT',{state:next.data.state,version:next.data.version,day:r.data.day})).status,409)});
test('recovery invalidates sessions; deleting account cascades all records',async t=>{const f=await fixture(t),a=f.client(),b=f.client();const r=await a('register','POST',registration('recover'));assert.equal((await b('recover','POST',{...registration('recover'),recovery:'wrong'})).status,401);const reset=await b('recover','POST',{...registration('recover'),password:'another-secure-password',recovery:r.data.recovery});assert.equal(reset.status,200);assert.notEqual(reset.data.recovery,r.data.recovery);assert.equal((await a('me')).status,401);assert.equal((await b('account','DELETE',{password:'another-secure-password'})).status,200);assert.equal(f.db.prepare('SELECT COUNT(*) n FROM users').get().n,0);assert.equal(f.db.prepare('SELECT COUNT(*) n FROM sessions').get().n,0);assert.equal(f.db.prepare('SELECT COUNT(*) n FROM records').get().n,0);assert.equal(f.db.prepare('SELECT COUNT(*) n FROM audit').get().n,0)});
test('restart retains encrypted records',async t=>{const dir=mkdtempSync(path.join(os.tmpdir(),'forma-test-')),dbPath=path.join(dir,'test.sqlite');t.after(()=>rmSync(dir,{recursive:true,force:true}));const first=await fixture(t,{dbPath});const a=first.client();const r=await a('register','POST',registration('persistent'));await a('state','PUT',{state:{...r.data.state,waist:'82.7'},version:0,day:r.data.day});assert.ok(!first.db.prepare('SELECT payload FROM records').get().payload.includes('82.7'));const second=await fixture(t,{dbPath});const b=second.client();const login=await b('login','POST',registration('persistent'));assert.equal(login.data.state.waist,'82.7');assert.equal(login.data.history.length,1)});
test('production requires encryption key and https',()=>{assert.throws(()=>createApp({dataKey:'bad',dbPath:':memory:'}),/DATA_KEY/);assert.throws(()=>createApp({production:true,dataKey:key,origin:'http://example.com',dbPath:':memory:'}),/HTTPS/);assert.throws(()=>validateState({}),/任务/)});

test('analytics protects reports and counts distinct browsers, clicks and real registrations',async t=>{
 let current=new Date('2026-12-01T10:00:00Z');const adminKey=randomBytes(32).toString('hex'),{url,db}=await fixture(t,{adminKey,now:()=>current})
 const headers={authorization:'Basic '+Buffer.from('admin:'+adminKey).toString('base64')}
 for(const route of ['/admin','/api/admin/metrics'])assert.equal((await fetch(url+route)).status,401)
 assert.equal((await fetch(url+'/admin',{headers})).status,200)
 await fetch(url+'/api/register',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({username:'metric_test',password:'long-test-password',adult:true,consent:true})}).then(r=>assert.equal(r.status,200))
 const visitor=randomUUID(),other=randomUUID()
 const post=(action,extra={},headers={})=>fetch(url+'/api/metrics',{method:'POST',headers:{origin,'content-type':'application/json',...headers},body:JSON.stringify({visitor,action,optIn:true,...extra})})
 assert.equal((await post('landing',{optIn:false})).status,403)
 assert.equal((await post('landing',{},{dnt:'1'})).status,403)
 assert.equal((await post('landing',{}, {'sec-gpc':'1'})).status,403)
 assert.equal((await post('landing',{page:'health'})).status,400)
 assert.equal((await post('unrecognized')).status,400)
 for(const a of ['landing','landing','plan_created','workout_started','workout_finished','workout_finished'])assert.equal((await post(a)).status,200)
 for(const a of ['landing','workout_started','plan_created','plus_interest'])assert.equal((await post(a,{visitor:other})).status,200)
 db.prepare('INSERT INTO traffic VALUES(?,?,?,?,?)').run('2026-12-01','historic','discover','hero',2)
 const report=async()=>await (await fetch(url+'/api/admin/metrics?days=30',{headers})).json()
 const d=await report()
 assert.equal(d.source,'preview');assert.deepEqual([d.accounts,d.registrations],[1,1]);assert.equal(d.actions[0].action,'hero');assert.equal(d.actions[0].clicks,2)
 assert.deepEqual(d.funnel,{landing:2,plan_created:2,workout_started:1,workout_finished:1})
 assert.equal(d.summary.find(x=>x.action==='workout_finished').total,2)
 assert.equal(d.summary.find(x=>x.action==='plus_interest').visitors,1)
 assert.equal(JSON.stringify(d).includes(visitor),false)
 assert.equal(db.prepare('SELECT count(*) n FROM usage_events WHERE visitor=?').get(visitor).n,0)
 assert.equal(d.retention[0].eligible,0)
 current=new Date('2026-12-02T10:00:00Z')
 await post('landing')
 current=new Date('2026-12-08T10:00:00Z')
 await post('landing',{visitor:other})
 assert.deepEqual((await report()).retention,[{offset:1,eligible:2,returned:1},{offset:7,eligible:2,returned:1}])
 const today=await (await fetch(url+'/api/admin/metrics?days=1',{headers})).json()
 assert.deepEqual(today.retention,[{offset:1,eligible:0,returned:0},{offset:7,eligible:2,returned:1}])
 current=new Date('2027-03-15T10:00:00Z')
 await post('landing')
 assert.equal(db.prepare('SELECT count(*) n FROM usage_events').get().n,1)
 assert.equal(db.prepare('SELECT count(*) n FROM traffic').get().n,1)
})

test('plan preferences survive a Beijing day boundary; daily overrides only remain in history',async t=>{
 let current=new Date('2026-12-16T15:59:00Z')
 const f=await fixture(t,{now:()=>current}),client=f.client()
 const a=(await client('register','POST',registration('planner'))).data
 const profile={cuisine:'cn',flavour:'sn',rotation:[0,1,0],level:'regular',gear:'dumbbell',diet:'plant',frequency:4,anchor:'2026-12-16',configured:true,waist:'66.0'}
 const daily={short:true,ready:'low',steps:31,swaps:13,menu:[0,2,6],meals:[96,273,106],mealChoices:[-1,273,-1],sessionMinutes:20,workoutKind:'walk',effort:'刚刚好',sleep:6.5,measured:true,bodyOnly:true}
 const state={...a.state,...profile,...daily,adjusted:true,water:1,done:['move','meal']}
 const put=(state)=>client('state','PUT',{version:a.version,day:a.day,state})
 for(const bad of [{cuisine:'fake'},{cuisine:'fusion',flavour:'sn'},{flavour:'__proto__'},{flavour:[]},{rotation:[0,5,-1]},{mealChoices:[0,2,1]},{meals:[300,-1,-1]},{gear:'cable'},{level:'x'},{frequency:'4'},{anchor:'2026-02-30'},{anchor:0},{meals:[1,2]},{menu:[-1,0,1]},{meals:[0,1,101]},{meals:[1,'2',3]},{swaps:32},{steps:-1},{sessionMinutes:61},{measured:'yes'},{waist:[66]}]){
  assert.equal((await put({...state,...bad})).status,400)
 }
 assert.equal((await put(state)).status,200)
 current=new Date('2026-12-16T16:01:00Z')
 const next=(await client('me')).data
 assert.equal(next.day,'2026-12-17')
 assert.deepEqual(next.state,{...a.state,...profile})
 assert.deepEqual(next.history,[{...state,day:a.day}])
 assert.equal((await put(state)).status,409)
})

test('session bootstrap loads only 35 recent snapshots while export includes older years',async t=>{
 const f=await fixture(t),client=f.client()
 const a=(await client('register','POST',registration('archive'))).data
 await client('state','PUT',{version:a.version,day:a.day,state:a.state})
 const sample=f.db.prepare('SELECT * FROM daily').get()
 const insert=f.db.prepare('INSERT INTO daily VALUES(?,?,?)')
 for(let i=1;i<370;i++)insert.run(sample.user_id,new Date(Date.parse(a.day)-i*86400000).toISOString().slice(0,10),sample.payload)
 assert.equal((await client('me')).data.history.length,35)
 const old=(await client('export')).data.history
 assert.equal(old.length,370);assert.equal(old[0].day,a.day);assert.equal(old.at(-1).day,new Date(Date.parse(a.day)-369*86400000).toISOString().slice(0,10))
})

test('bilingual coaching prioritises safety and keeps daily proposals separate from saved data',async t=>{
 const f=await fixture(t),client=f.client()
 const before=(await client('register','POST',registration('bilingual'))).data
 for(const [message,action,source='rules'] of [['No equipment today','body'],['Only 15 minutes','time'],['I am tired','tired'],['What should I eat?','food'],['I am 15 years old',null,'safety'],['My chest hurts but I have 15 minutes',null,'safety'],['I did 15 reps',null],['I am pregnant and tired',null,'safety'],['今天很累，没时间','tired'],['我只有十五分钟','time']]){
  const out=(await client('coach','POST',{message,lang:'en'})).data
  assert.equal(out.source,source);assert.equal(out.action,action);assert.match(out.answer,/[a-z]/i)
 }
 assert.deepEqual((await client('me')).data.state,before.state)
})

test('static cache revalidation does not expose account data',async t=>{
 const {url}=await fixture(t)
 const index=await fetch(url+'/'),tag=index.headers.get('etag')
 assert.ok(tag);assert.match(index.headers.get('cache-control'),/no-cache/)
 const head=await fetch(url+'/',{method:'HEAD'})
 assert.equal(head.headers.get('etag'),tag);assert.equal(await head.text(),'')
 const next=await fetch(url+'/',{headers:{'if-none-match':tag}})
 assert.equal(next.status,304);assert.equal(await next.text(),'')
 const image=await fetch(url+'/assets/strength-800.webp',{method:'HEAD'})
 assert.equal(image.status,200);assert.equal(image.headers.get('content-type'),'image/webp')
 assert.match(image.headers.get('cache-control'),/max-age=86400/)
 assert.equal((await fetch(url+'/assets/strength-800.webp',{headers:{'if-none-match':image.headers.get('etag')}})).status,304)
 const me=await fetch(url+'/api/me',{headers:{'if-none-match':tag}})
 assert.equal(me.status,401);assert.match(me.headers.get('cache-control'),/no-store/)
 assert.equal((await fetch(url+'/%ZZ')).status,400)
})

test('model access needs consent and never forwards saved history, identity or earlier messages',async t=>{
 const calls=[]
 const f=await fixture(t,{
  aiBaseUrl:'https://api.deepseek.com',aiKey:'example-test-only',aiModel:'test',
  aiFetch:async(url,options)=>{
   calls.push({url,options,body:JSON.parse(options.body)})
   if(calls.length===2)throw Error('simulated provider outage')
   return Response.json({choices:[{message:{content:'Start with a warm-up.'}}]})
  }
 })
 const client=f.client()
 const user=(await client('register','POST',registration('private_test'))).data
 const state={...user.state,waist:'63.7',sleep:7.25}
 assert.equal((await client('state','PUT',{version:user.version,day:user.day,state})).status,200)
 const chat=message=>client('coach','POST',{message,lang:'en'})
 const agree=allowed=>client('ai-consent','PUT',{allowed})
 assert.equal((await chat('What is a warm-up?')).status,403)
 assert.equal((await agree(true)).status,200)
 assert.equal((await chat('I feel dizzy')).data.source,'safety')
 assert.equal((await chat('No equipment today')).data.action,'body')
 assert.equal(calls.length,0)
 const reply=await chat('What is a warm-up?')
 assert.equal(reply.data.source,'ai')
 assert.equal(reply.data.action,null)
 const [first]=calls
 assert.equal(first.url,'https://api.deepseek.com/chat/completions')
 assert.equal(first.options.redirect,'error')
 assert.equal(first.body.messages.length,2)
 assert.match(first.body.messages[0].content,/English/)
 assert.deepEqual(first.body.messages[1],{role:'user',content:'What is a warm-up?'})
 assert.doesNotMatch(first.options.body,/private_test|63\.7|7\.25|dizzy|equipment today|example-test-only/)
 assert.equal((await chat('Can you explain a cool-down?')).status,502)
 assert.doesNotMatch(calls[1].options.body,/What is a warm-up/)
 assert.equal((await agree(false)).status,200)
 assert.equal((await chat('Why stretch?')).status,403)
 assert.equal(calls.length,2)
 assert.deepEqual((await client('me')).data.state,state)
 assert.doesNotMatch(JSON.stringify((await client('export')).data),/What is a warm-up|explain a cool-down/)
})

test('privacy-v4 and 15 minutes apply to new password and OAuth accounts without rewriting previous choices',async t=>{
 const f=await fixture(t,{
  oauth:{github:{clientId:'demo',clientSecret:'mock'}},
  oauthFetch:async url=>Response.json(url.includes('/access_token')?{access_token:'mock'}:{id:12345})
 })
 const user=f.client(),account=registration('prior_account')
 const first=(await user('register','POST',account)).data
 assert.equal(first.state.minutes,'15')
 const consent=username=>f.db.prepare('SELECT consent FROM users WHERE username=?').get(username).consent
 assert.equal(consent(account.username),'privacy-v4')
 f.db.prepare('UPDATE users SET consent=? WHERE username=?').run('privacy-v1',account.username)
 const old={...first.state,minutes:'25'}
 assert.equal((await user('state','PUT',{state:old,version:first.version,day:first.day})).status,200)
 await user('logout','POST')
 assert.deepEqual((await user('login','POST',account)).data.state,old)
 assert.equal(consent(account.username),'privacy-v1')
 const start=await fetch(f.url+'/api/oauth/github/start',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({adult:true,consent:true})})
 const state=new URL((await start.json()).url).searchParams.get('state')
 const callback=await fetch(f.url+'/api/oauth/github/callback?code=mock&state='+state,{redirect:'manual',headers:{cookie:start.headers.get('set-cookie').split(';')[0]}})
 assert.equal(callback.status,303)
 const cookie=callback.headers.getSetCookie().find(c=>c.startsWith('forma=')).split(';')[0]
 const oauth=await (await fetch(f.url+'/api/me',{headers:{cookie}})).json()
 assert.equal(oauth.state.minutes,'15')
 assert.equal(consent(oauth.username),'privacy-v4')
})

test('browser account queue and planner round-trip daily changes with version checks and the same day boundary',async t=>{
 const {fresh,goals,efforts,buildPlan,menuFor,resetDay,summary}=await import('../dist/engine.mjs')
 const {request,accountStore}=await import('../dist/backend.js')
 let current=new Date('2026-12-16T15:50:00Z'),cookie=''
 const f=await fixture(t,{now:()=>current}),http=globalThis.fetch
 t.mock.method(globalThis,'fetch',async(path,options)=>{
  const resp=await http(f.url+path,{...options,headers:{...options.headers,origin,cookie}})
  const next=resp.headers.get('set-cookie')
  if(next)cookie=next.split(';')[0]
  return resp
 })
 const cloud=accountStore(()=>{})
 const user=await request('register','POST',registration('engine_sync'))
 cloud.replace(user)
 const p={...fresh(),...user.state}
 assert.deepEqual(p,fresh())
 Object.assign(p,{configured:true,anchor:user.day,frequency:4,goal:goals[2],gear:'band',level:'regular',diet:'plant',minutes:'35',waist:'76.5',ready:'good',focus:'back'})
 const steps=buildPlan(p,user.day)
 Object.assign(p,{moveIds:steps.moves.map(m=>m.key),steps:31,swaps:3,sessionMinutes:steps.mins,workoutKind:steps.kind,effort:efforts[1],measured:true,done:['move']})
 const first=cloud.push(p)
 Object.assign(p,{menu:[2,1,0],sleep:7.5,water:3})
 p.meals=menuFor(p,user.day)
 p.done.push('meal')
 const second=cloud.push(p)
 assert.deepEqual(await Promise.all([first,second]),[true,true])
 await cloud.wait()
 assert.equal(cloud.status(),'saved')
 assert.equal(user.version,2)
 const account=await cloud.api('me')
 assert.deepEqual(account.state,p)
 assert.deepEqual(account.history,user.history)
 const stats=summary(account.history,user.day)
 assert.deepEqual([stats.minutes,stats.count,stats.strength,stats.sleep,stats.mealDays],[35,1,1,'7.5',1])
 current=new Date('2026-12-16T16:00:01Z')
 assert.equal(await cloud.push(p),false)
 await assert.rejects(cloud.wait(),{status:409})
 const next=await request('me')
 cloud.replace(next)
 assert.deepEqual(next.state,resetDay(p))
 assert.deepEqual(next.history,account.history)
 assert.equal(cloud.status(),'saved')
})

test('startup refuses to mix keys on an existing database and leaves the original data usable',async t=>{
 const dir=mkdtempSync(path.join(os.tmpdir(),'forma-upgrade-')),dbPath=path.join(dir,'data.sqlite')
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 const app=createApp({dbPath,origin,dataKey:key,production:false})
 await new Promise(r=>app.server.listen(0,'127.0.0.1',r))
 const account=registration('preserved_account')
 try{
  const response=await fetch('http://127.0.0.1:'+app.server.address().port+'/api/register',{
   method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify(account)
  })
  assert.equal(response.status,200)
 }finally{await app.close()}
 assert.throws(()=>createApp({dbPath,origin,dataKey:randomBytes(32).toString('hex'),production:false}),/cannot be decrypted/)
 const reopened=await fixture(t,{dbPath})
 const login=await reopened.client()('login','POST',account)
 assert.equal(login.status,200);assert.equal(login.data.username,account.username)
})

test('optional exercise choices and training focus round-trip, reject invalid keys and keep legacy swaps intact',async t=>{
 let clock=new Date('2026-12-16T15:58:00Z')
 const f=await fixture(t,{now:()=>clock}),client=f.client(),account=registration('choice_import')
 const {state,version,day}=(await client('register','POST',account)).data
 const push=(value,v=version)=>client('state','PUT',{state:value,version:v,day})
 const legacy={...state,swaps:21,minutes:'25'}
 assert.equal((await push(legacy)).status,200)
 assert.deepEqual((await client('me')).data.state,legacy)
 const v=version+1,moveIds=['warm','squat','','deadbug','cool']
 const next={...legacy,moveIds,focus:'hamstrings',menu:[0,99,100],meals:[-1,0,100]}
 for(const field of [
  {focus:'FULL'},{focus:'unknown'},{focus:' chest'},{focus:null},{focus:['full']},{focus:{value:'full'}},
  {moveIds:null},{moveIds:'warm'},{moveIds:{0:'warm',length:5}},{moveIds:[]},{moveIds:moveIds.slice(0,4)},
  {moveIds:[...moveIds,'']},{moveID:moveIds},{moveIdsExtra:[]},{constructor:{}},JSON.parse('{"__proto__":{"focus":"core"}}'),
  ...['WARM','warm ','warm\n','wárm','ｗａｒｍ','wa_rm','warm1','notamovement','constructor','__proto__','toString',
   'x'.repeat(41),'../warm','<svg>',{},['warm'],1,true,null].map(key=>({moveIds:['','','','',key]}))
 ]){
  const result=await push({...next,...field},v)
  assert.equal(result.status,400,JSON.stringify(field))
 }
 assert.throws(()=>validateState({...next,moveIds:new Array(5)}),e=>e.status===400)
 assert.equal((await client('me')).data.version,v)
 assert.deepEqual((await client('me')).data.state,legacy)
 assert.equal(f.db.prepare("SELECT count(*) n FROM audit WHERE kind='state_updated'").get().n,1)
 for(const focus of ['full','quads','glutes','hamstrings','calves','chest','back','shoulders','arms','core']){
  assert.equal(validateState({...state,focus,moveIds:['','','','','']}).focus,focus)
 }
 for(const id of [...Object.keys(movements),'warm','roll','side','walk','march','release','cool','heel','touch','swing','reach','breathe','ankle','slow','stepback','knee','pace','shift','sway']){
  assert.equal(validateState({...state,moveIds:['',id,'','','']}).moveIds[1],id)
 }
 assert.equal((await push(next,v)).status,200)
 for(const {payload} of f.db.prepare('SELECT payload FROM records UNION ALL SELECT payload FROM daily').all()){
  assert.doesNotMatch(payload,/moveIds|hamstrings|deadbug/)
 }
 await client('logout','POST')
 assert.deepEqual((await client('login','POST',account)).data.state,next)
 clock=new Date('2026-12-16T16:02:00Z')
 const morning=(await client('me')).data
 assert.deepEqual(morning.state,{...state,minutes:'25',focus:'hamstrings'})
 assert.deepEqual(morning.history,[{...next,day}])
 assert.deepEqual((await client('export')).data.history,morning.history)
 assert.equal((await push(next,v+1)).status,409)
})

test('future strength choices survive sign-in and rollover, expire, and cannot overwrite completed work',async t=>{
 const {fresh,buildPlan,recommend,planAlternatives,replacePlannedMove}=await import('../dist/engine.mjs')
 let now=new Date('2028-02-28T10:10:00Z')
 const {client,db}=await fixture(t,{now:()=>now})
 const api=client(),account=registration('training_calendar')
 const first=(await api('register','POST',account)).data
 const day=first.day
 const state={...fresh(),anchor:day,focus:'arms',variant:1,gear:'body',configured:true}
 const future=recommend(state,day,[]).days[2]
 const key=planAlternatives(future.plan,1)[0]
 const draft=replacePlannedMove(state,day,[],future.day,1,key)
 const valid=draft.moveSchedule[future.day]
 const put=(state,version=0,when=day)=>api('state','PUT',{state,version,day:when})
 for(const patch of [{variant:3},{variant:'0'},{variant:null},{variant:true},{gear:'machines'},
  {moveSchedule:[]},{moveSchedule:'bad'},{moveSchedule:null},{moveSchedule:JSON.parse('{"__proto__":[]}')},
  ...['2028-02-27','2028-02-29','2028-02-30','2028-03-06','invalid'].map(date=>({moveSchedule:{[date]:valid}})),
  ...[null,{},[key,key,key],valid.slice(1),[...valid,'curl'],['warm',...valid.slice(1)],['curl',...valid.slice(1)],
   ['chair',...valid.slice(1)],['__proto__',...valid.slice(1)]].map(value=>({moveSchedule:{[future.day]:value}}))]){
  const result=await put({...draft,...patch})
  assert.equal(result.status,400,JSON.stringify(patch))
 }
 assert.equal((await put(draft)).status,200)
 const payload=db.prepare('SELECT payload FROM records').get().payload
 assert.doesNotMatch(payload,/moveSchedule|variant|2028-03-01/)
 await api('logout','POST')
 assert.deepEqual((await api('login','POST',account)).data.state,draft)
 now=new Date('2028-03-01T10:10:00Z')
 const today=(await api('me')).data
 assert.equal(today.day,future.day);assert.equal(today.state.variant,1)
 assert.equal(buildPlan(today.state,today.day,today.history).moves[1].key,key)
 const moveIds=buildPlan(today.state,today.day,today.history).moves.map(m=>m.key)
 const underway={...today.state,moveIds,steps:3}
 assert.equal((await put(underway,today.version,today.day)).status,200)
 const modified=moveIds.slice();modified[1]=future.plan.moves[1].key
 assert.equal((await put({...underway,moveIds:modified},today.version+1,today.day)).status,409)
 const completed={...underway,done:['move'],steps:31,workoutKind:'strength',sessionMinutes:14,effort:'刚刚好'}
 assert.equal((await put(completed,today.version+1,today.day)).status,200)
 for(const change of [{done:[]},{sessionMinutes:27},{steps:0},{moveIds:modified},{workoutKind:'walk'}]){
  assert.equal((await put({...completed,...change},today.version+2,today.day)).status,409)
 }
 const later={...completed,focus:'chest',variant:2,gear:'gym',water:4}
 delete later.moveSchedule
 assert.equal((await put(later,today.version+2,today.day)).status,200)
 now=new Date('2028-03-02T10:10:00Z')
 const after=(await api('me')).data
 assert.equal(after.state.variant,2);assert.equal(after.state.gear,'gym')
 assert.equal(after.state.moveIds,undefined);assert.equal(after.state.moveSchedule,undefined)
 assert.deepEqual(after.history[0].moveIds,moveIds)
 assert.equal(after.history[0].sessionMinutes,14)
 assert.deepEqual(after.history.at(-1).moveSchedule,draft.moveSchedule)
})

test('mixed cardio and strength sync, export, version conflicts, corrections and overnight rollover',async t=>{
 const {summary,dayAt}=await import('../dist/base.mjs');
 let now=new Date('2026-12-31T15:00:00Z');
 const f=await fixture(t,{now:()=>now}),client=f.client();
 const user=(await client('register','POST',registration('cardio_sync'))).data;
 const day=user.day,tomorrow=dayAt(day,1);
 const put=(state,version,date=day)=>client('state','PUT',{state,version,day:date});
 const run={id:'aaaaaaaaaaaaaaaa',key:'treadmillrun',minutes:30},ride={id:'bbbbbbbbbbbbbbbb',key:'spin',minutes:20};
 const plan={...user.state,cardioSchedule:{[day]:[run],[tomorrow]:[ride]}};
 assert.equal((await put(plan,0)).status,200);
 const lift={...plan,sessionMinutes:25,workoutKind:'strength',done:['move'],effort:'刚刚好'};
 assert.equal((await put(lift,1)).status,200);
 const mixed={...lift,cardioLog:[{...run,distance:4.5}]};
 assert.equal((await put(mixed,2)).status,200);
 assert.equal((await put(mixed,2)).status,409);
 assert.equal((await put(lift,3)).status,409);
 assert.equal((await put({...mixed,sessionMinutes:55},3)).status,409);
 assert.equal((await put({...mixed,cardioLog:[run,run]},3)).status,400);
 const me=(await client('me')).data;
 assert.deepEqual(me.state,mixed);
 assert.equal(summary(me.history,day).minutes,55);
 assert.equal((await client('export')).data.history[0].cardioLog[0].distance,4.5);
 assert.ok(!f.db.prepare('SELECT payload FROM records').get().payload.includes('treadmillrun'));
 assert.equal((await put({...mixed,cardioLog:[]},3)).status,200);
 assert.equal((await put(mixed,4)).status,200);
 now=new Date('2026-12-31T16:00:05Z');
 const next=(await client('me')).data;
 assert.deepEqual(next.state.cardioSchedule,{[tomorrow]:[ride]});
 assert.equal(next.state.cardioLog,undefined);
 assert.equal(next.state.sessionMinutes,undefined);
 assert.equal((await put({...next.state,cardioLog:[ride]},next.version,tomorrow)).status,200);
 const stats=summary((await client('me')).data.history,tomorrow);
 assert.deepEqual([stats.minutes,stats.cardio,stats.count,stats.strength],[75,50,2,1]);
});
