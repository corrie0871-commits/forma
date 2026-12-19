import {test} from 'node:test';
import assert from 'node:assert/strict';
import {setImmediate as flush} from 'node:timers/promises';

test('client metrics require opt-in, omit credentials, respect privacy signals and discard queued events on revocation',async t=>{
 const storage=new Map(),sent=[],browser=new EventTarget(),signals={}
 const fake={
  window:browser,navigator:signals,
  localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
  fetch:async(path,request)=>sent.push({path,request,data:JSON.parse(request.body)})
 }
 for(const [key,value] of Object.entries(fake)){
  const before=Object.getOwnPropertyDescriptor(globalThis,key)
  Object.defineProperty(globalThis,key,{configurable:true,value})
  t.after(()=>before?Object.defineProperty(globalThis,key,before):delete globalThis[key])
 }
 const fire=detail=>browser.dispatchEvent(new CustomEvent('forma-event',{detail}))
 const consent=value=>{storage.set('forma-analytics',value);browser.dispatchEvent(new Event('forma-consent'))}
 await import('../dist/metrics.mjs')
 fire('landing');await flush()
 assert.equal(storage.size,0);assert.equal(sent.length,0)
 consent('yes')
 fire('unrecognised');fire({action:'landing',page:'health'});fire('constructor')
 fire('landing');fire('plan_created');fire('workout_started')
 await flush()
 assert.deepEqual(sent.map(x=>x.data.action),['landing','plan_created','workout_started'])
 const id=storage.get('forma-metrics-id')
 assert.ok(id)
 for(const {path,request,data} of sent){
  assert.equal(path,'/api/metrics')
  assert.equal(request.referrerPolicy,'no-referrer')
  assert.equal(request.credentials,'omit')
  assert.deepEqual(data,{visitor:id,action:data.action,optIn:true})
 }
 fire('workout_finished');consent('no')
 assert.equal(storage.has('forma-metrics-id'),false)
 consent('yes');fire('landing');await flush()
 assert.equal(sent.length,4);assert.notEqual(sent[3].data.visitor,id)
 signals.doNotTrack='1';fire('landing');await flush()
 assert.equal(storage.has('forma-metrics-id'),false)
 signals.doNotTrack='0';signals.globalPrivacyControl=true;fire('landing');await flush()
 assert.equal(sent.length,4)
 signals.globalPrivacyControl=false;fire('landing');await flush()
 assert.equal(sent.length,5)
 storage.set('forma-analytics','no')
 browser.dispatchEvent(Object.assign(new Event('storage'),{key:'forma-analytics'}))
 assert.equal(storage.has('forma-metrics-id'),false)
 fire('landing');await flush()
 assert.equal(sent.length,5)
})
