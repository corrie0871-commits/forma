export const emit=detail=>window.dispatchEvent(new CustomEvent('forma-event',{detail}));
export const storage={
 read(key,fallback=null){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}},
 write(key,data){try{localStorage.setItem(key,JSON.stringify(data));return true}catch{return false}}
};
export async function request(route,method='GET',data,csrf){
 const response=await fetch('/api/'+route,{method,credentials:'same-origin',signal:AbortSignal.timeout(route==='coach'?25000:12000),
  headers:{...(data?{'Content-Type':'application/json'}:{}),...(csrf?{'X-CSRF-Token':csrf}:{})},body:data?JSON.stringify(data):undefined});
 const result=await response.json();
 if(!response.ok)throw Object.assign(new Error(result.error),{status:response.status});
 return result;
}
export function accountStore(onStatus){
 let current=null,tail=Promise.resolve(),pending=0,failed=null;
 const status=()=>failed?'error':pending?'saving':'saved';
 return {
  get user(){return current},
  status,
  replace(user){current=user;failed=null;onStatus(status())},
  async wait(){await tail;if(failed)throw failed},
  api(route,method,data){return request(route,method,data,current?.csrf)},
  push(state){
   const owner=current,snapshot=structuredClone(state);
   pending++;onStatus(status());
   tail=tail.then(async()=>{
    if(failed||owner!==current)return false;
    try{
     const res=await request('state','PUT',{state:snapshot,version:owner.version,day:owner.day},owner.csrf);
     owner.version=res.version;
     owner.history=[{...res.state,day:res.day},...owner.history.filter(x=>x.day!==res.day)].slice(0,35);
     return true;
    }catch(e){failed=e;return false}
   }).finally(()=>{pending--;onStatus(status())});
   return tail;
  }
 };
}
