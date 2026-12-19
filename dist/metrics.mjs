import {events} from './metrics-labels.mjs';

// Consent is read on each event, including when another tab revokes it.
const consentKey='forma-analytics', idKey='forma-metrics-id';
function enabled(){
 try {
  if (navigator.doNotTrack==='1' || navigator.globalPrivacyControl || localStorage.getItem(consentKey)!=='yes') {
   localStorage.removeItem(idKey);
   return false;
  }
  return true;
 } catch {return false}
}
// Preserve order when a plan follows consent immediately. Dropped requests are
// never retried and a revoked identifier cannot be reused by a pending event.
let queue=Promise.resolve();
function send({detail:action}){
 if(typeof action!=='string'||!Object.hasOwn(events,action)||!enabled())return;
 try{
  let visitor=localStorage.getItem(idKey);
  if(!visitor){visitor=crypto.randomUUID();localStorage.setItem(idKey,visitor)}
  queue=queue.then(()=>{
   if(!enabled()||visitor!==localStorage.getItem(idKey))return;
   return fetch('/api/metrics',{
    method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,
    signal:AbortSignal.timeout?.(5000),
    headers:{'Content-Type':'application/json'},body:JSON.stringify({visitor,action,optIn:true})
   });
  }).catch(()=>{});
 }catch{/* Private storage unavailable. Leave analytics off. */}
}
enabled();
window.addEventListener('forma-consent',enabled);
window.addEventListener('storage',e=>{if(e.key===consentKey||!e.key)enabled()});
window.addEventListener('forma-event',send);
