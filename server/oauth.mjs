import {randomBytes,createHash,randomUUID} from 'node:crypto';
const random=()=>randomBytes(32).toString('base64url');
const digest=s=>createHash('sha256').update(s).digest('hex');
const providers={
 google:{authorize:'https://accounts.google.com/o/oauth2/v2/auth',token:'https://oauth2.googleapis.com/token',profile:'https://openidconnect.googleapis.com/v1/userinfo',scope:'openid profile'},
 github:{authorize:'https://github.com/login/oauth/authorize',token:'https://github.com/login/oauth/access_token',profile:'https://api.github.com/user',scope:''}
};
export function setupOAuth({db,origin,prod,session,newSession,body,json,transaction,createUser,options={}}){
 db.exec(`CREATE TABLE IF NOT EXISTS identities(provider TEXT NOT NULL,subject TEXT NOT NULL,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,PRIMARY KEY(provider,subject),UNIQUE(user_id,provider));
 CREATE TABLE IF NOT EXISTS oauth_flows(state TEXT PRIMARY KEY,browser TEXT NOT NULL,provider TEXT NOT NULL,verifier TEXT NOT NULL,session_id TEXT,expires INTEGER NOT NULL);`);
 const config=options.oauth??Object.fromEntries(Object.keys(providers).map(p=>[p,{clientId:process.env[p.toUpperCase()+'_CLIENT_ID'],clientSecret:process.env[p.toUpperCase()+'_CLIENT_SECRET']}]));
 const enabled=Object.keys(providers).filter(p=>config[p]?.clientId&&config[p]?.clientSecret);
 const fetcher=options.oauthFetch??fetch;
 const cookieName=prod?'__Host-forma-oauth':'forma-oauth';
 const cookie=(value,age)=>`${cookieName}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${prod?'; Secure':''}`;
 const identities=id=>db.prepare('SELECT provider FROM identities WHERE user_id=?').all(id).map(r=>r.provider);
 const redirect=(res,result)=>{res.writeHead(303,{Location:'/?oauth='+result+'#home','Cache-Control':'no-store','Referrer-Policy':'no-referrer'});res.end()};
 async function request(url,init){const r=await fetcher(url,{...init,signal:AbortSignal.timeout(15000),redirect:'error'});if(!r.ok)throw Error('provider');return r.json()}
 async function handle(req,res,url){
  const m=url.pathname.match(/^\/api\/oauth\/(google|github)\/(start|callback)$/);if(!m)return false;
  const [,provider,action]=m,p=providers[provider],c=config[provider];
  if(!enabled.includes(provider)){json(res,503,{error:'该登录方式尚未配置'});return true}
  const callback=origin+'/api/oauth/'+provider+'/callback';
  if(action==='start'){
   if(req.method!=='POST'){json(res,405,{error:'请从登录页面开始'});return true}
   const b=await body(req),auth=session(req);
   if(auth&&req.headers['x-csrf-token']!==auth.csrf){json(res,403,{error:'请刷新后重新绑定'});return true}
   if(!auth&&(b.adult!==true||b.consent!==true)){json(res,400,{error:'请先确认成年及数据保存说明'});return true}
   const state=random(),browser=random(),verifier=random();
   db.prepare('DELETE FROM oauth_flows WHERE expires<?').run(Date.now());
   db.prepare('INSERT INTO oauth_flows VALUES(?,?,?,?,?,?)').run(digest(state),digest(browser),provider,verifier,auth?.id??null,Date.now()+600000);
   const target=new URL(p.authorize);target.search=new URLSearchParams({client_id:c.clientId,redirect_uri:callback,response_type:'code',scope:p.scope,state,code_challenge:createHash('sha256').update(verifier).digest('base64url'),code_challenge_method:'S256',...(provider==='google'?{prompt:'select_account'}:{})}).toString();
   res.setHeader('Set-Cookie',cookie(browser,600));json(res,200,{url:target.href});return true;
  }
  if(req.method!=='GET'){json(res,405,{error:'不支持的方法'});return true}
  res.setHeader('Set-Cookie',cookie('',0));
  const state=url.searchParams.get('state')??'',browser=(req.headers.cookie??'').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='))?.slice(cookieName.length+1)??'';
  const flow=db.prepare('SELECT * FROM oauth_flows WHERE state=?').get(digest(state));
  if(!flow||flow.provider!==provider||flow.browser!==digest(browser)||flow.expires<Date.now()){redirect(res,'expired');return true}
  db.prepare('DELETE FROM oauth_flows WHERE state=?').run(flow.state);
  if(url.searchParams.has('error')){redirect(res,'cancelled');return true}
  const code=url.searchParams.get('code');if(!code||code.length>4096){redirect(res,'failed');return true}
  try{
   const tokens=await request(p.token,{method:'POST',headers:{Accept:'application/json','Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:c.clientId,client_secret:c.clientSecret,code,redirect_uri:callback,grant_type:'authorization_code',code_verifier:flow.verifier})});
   if(typeof tokens.access_token!=='string'||tokens.error)throw Error('token');
   const profile=await request(p.profile,{headers:{Authorization:'Bearer '+tokens.access_token,Accept:'application/json','User-Agent':'FORMA-Coach'}});
   const subject=provider==='google'?profile.sub:(Number.isSafeInteger(profile.id)?String(profile.id):null);
   if(typeof subject!=='string'||!subject||subject.length>255)throw Error('identity');
   let userId;
   transaction(()=>{
    const identity=db.prepare('SELECT user_id FROM identities WHERE provider=? AND subject=?').get(provider,subject);
    if(flow.session_id){
     const existing=db.prepare('SELECT user_id FROM sessions WHERE id=? AND expires>?').get(flow.session_id,Date.now());
     if(!existing)throw Error('session');
     if(identity&&identity.user_id!==existing.user_id)throw Error('already_linked');
     userId=existing.user_id;
     if(!identity)db.prepare('INSERT INTO identities VALUES(?,?,?)').run(provider,subject,userId);
    }else if(identity)userId=identity.user_id;
    else{userId=randomUUID();createUser(userId,'forma_'+randomBytes(8).toString('hex'));db.prepare('INSERT INTO identities VALUES(?,?,?)').run(provider,subject,userId)}
   });
   newSession(userId,res);const current=res.getHeader('Set-Cookie');res.setHeader('Set-Cookie',[current,cookie('',0)]);redirect(res,flow.session_id?'linked':'success');
  }catch{redirect(res,'failed')}
  return true;
 }
 return {enabled,identities,handle};
}
