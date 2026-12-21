// Private admin protocol. All actions require a server-only bridge key;
// authenticated content actions also require an unexpired session.
const ADMIN_AUTH = {rate:'ADMIN_RATE_V6_',keyRate:'ADMIN_KEY_RATE_V6_',challenge:'ADMIN_OTP_V6_',session:'ADMIN_SESSION_V6_'};
const ADMIN_SESSION_MS=8*60*60*1000;
function bytesHex_(bytes){return bytes.map(b=>('0'+(b&255).toString(16)).slice(-2)).join('');}
function hashAuth_(value){return bytesHex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,String(value),Utilities.Charset.UTF_8));}
function hmacAuth_(value,key){return bytesHex_(Utilities.computeHmacSha256Signature(String(value),key,Utilities.Charset.UTF_8));}
function equalAuth_(a,b){
  a=String(a||'');b=String(b||'');let diff=a.length^b.length;
  for(let i=0;i<Math.max(a.length,b.length);i++)diff|=(a.charCodeAt(i)||0)^(b.charCodeAt(i)||0);
  return diff===0;
}
function authOk_(payload){return Object.assign({status:200,success:true},payload||{});}
function authFail_(status,error){return {status:status,success:false,error:error};}
function getAuthState_(props,key){try{return JSON.parse(props.getProperty(key)||'null');}catch{return null;}}
function setAuthState_(props,key,data){props.setProperty(key,JSON.stringify(data));}
function validAdminEmail_(email){return typeof email==='string'&&email.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);}
function normalEmail_(email){return typeof email==='string'&&email.length<=254?email.trim().toLowerCase():'';}
function adminAccounts_(props){
  const accounts=getAuthState_(props,'ADMIN_ACCOUNTS_V6');
  if(!Array.isArray(accounts)||accounts.length!==2||accounts.some(a=>!a||!validAdminEmail_(a.email)||!/^[a-f0-9]{32}$/.test(a.salt)||!/^[a-f0-9]{64}$/.test(a.hash))||accounts[0].email===accounts[1].email)return [];
  return accounts;
}
function authConfig_(props){
  const bridge=String(props.getProperty('ADMIN_BRIDGE_KEY')||'');
  const accounts=adminAccounts_(props);
  if(!/^[a-f0-9]{64}$/i.test(bridge)||accounts.length!==2)return null;
  return {bridge:bridge,accounts:accounts.map(a=>Object.assign({},a,{fingerprint:hashAuth_(a.email+':'+a.salt+':'+a.hash+':'+bridge)}))};
}
function stateKey_(kind,email){return ADMIN_AUTH[kind]+hashAuth_(email).slice(0,24);}
function accountFor_(config,email){return config.accounts.find(a=>equalAuth_(a.email,normalEmail_(email)));}
function sessionValid_(props,token,config,now){
  if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))return null;
  const hashed=hashAuth_(token);
  return config.accounts.find(a=>{const session=getAuthState_(props,stateKey_('session',a.email));return !!(session&&session.expires>now&&equalAuth_(session.hash,hashed)&&equalAuth_(session.config,a.fingerprint));})||null;
}
function randomAuth_(purpose,key){return hmacAuth_(purpose+':'+Utilities.getUuid()+':'+Utilities.getUuid()+':'+Date.now(),key);}
function requestOtp_(body,props,config,now){
  const account=accountFor_(config,body.email);
  if(!account)return authFail_(401,'Email is not authorized.');
  const rateKey=stateKey_('rate',account.email),otpKey=stateKey_('challenge',account.email);
  const previous=getAuthState_(props,rateKey)||{attempts:[],sent:0};
  const attempts=(previous.attempts||[]).filter(t=>now-t<15*60*1000);
  if(attempts.length>=5)return authFail_(429,'Too many requests. Try again in 15 minutes.');
  if(previous.sent&&now-previous.sent<60*1000)return authFail_(429,'Please wait 60 seconds before requesting another OTP.');
  attempts.push(now);
  const id=randomAuth_('challenge:'+account.email,config.bridge);
  const digest=randomAuth_('otp:'+id,config.bridge);
  const code=String(parseInt(digest.slice(0,12),16)%1000000).padStart(6,'0');
  setAuthState_(props,otpKey,{id:id,hash:hmacAuth_(id+':'+code,config.bridge),expires:now+5*60*1000,attempts:0,config:account.fingerprint});
  setAuthState_(props,rateKey,{attempts:attempts,sent:now});
  try {
    if(MailApp.getRemainingDailyQuota()<1)throw new Error('Mail quota unavailable');
    MailApp.sendEmail({to:account.email,subject:'Pawan Portfolio — Admin verification code',body:'Your one-time admin code is: '+code+'\n\nIt expires in 5 minutes. Do not share this code. If you did not request it, ignore this email.',name:'Pawan Portfolio'});
  } catch (_) {
    props.deleteProperty(otpKey);
    return authFail_(503,'OTP email could not be sent. Check MailApp authorization and daily quota.');
  }
  return authOk_({challengeId:id,expiresIn:300,mode:'google'});
}
function verifyOtp_(body,props,config,now){
  if(typeof body.challengeId!=='string'||!/^[a-f0-9]{64}$/.test(body.challengeId))return authFail_(401,'OTP expired or invalid. Start again.');
  let account=null,challenge=null;
  for(const a of config.accounts){
    const c=getAuthState_(props,stateKey_('challenge',a.email));
    if(c&&equalAuth_(c.id,body.challengeId)){account=a;challenge=c;break;}
  }
  if(!account||challenge.expires<=now||!equalAuth_(challenge.config,account.fingerprint))return authFail_(401,'OTP expired or invalid. Start again.');
  const otpKey=stateKey_('challenge',account.email);
  challenge.attempts=(Number(challenge.attempts)||0)+1;
  if(!/^\d{6}$/.test(String(body.otp||''))||!equalAuth_(challenge.hash,hmacAuth_(challenge.id+':'+String(body.otp||''),config.bridge))){
    if(challenge.attempts>=5){props.deleteProperty(otpKey);return authFail_(429,'Too many incorrect codes. Request a new OTP.');}
    setAuthState_(props,otpKey,challenge);return authFail_(401,'Incorrect OTP.');
  }
  return signIn_(props,config,account,now);
}
function signIn_(props,config,account,now){
  props.deleteProperty(stateKey_('challenge',account.email));
  const token=randomAuth_('session:'+account.email,config.bridge);
  setAuthState_(props,stateKey_('session',account.email),{hash:hashAuth_(token),expires:now+ADMIN_SESSION_MS,config:account.fingerprint});
  return authOk_({authenticated:true,email:account.email,mode:'google',sessionToken:token});
}
function keyAttempts_(props,email,now){
  return (getAuthState_(props,stateKey_('keyRate',email))||[]).filter(t=>now-t<15*60*1000);
}
function keySalt_(body,props,config,now){
  const account=accountFor_(config,body.email);
  if(!account)return authFail_(401,'Email or secret key is incorrect.');
  if(keyAttempts_(props,account.email,now).length>=5)return authFail_(429,'Too many secret key attempts. Try again in 15 minutes.');
  return authOk_({salt:account.salt});
}
function loginKey_(body,props,config,now){
  const account=accountFor_(config,body.email);
  if(!account)return authFail_(401,'Email or secret key is incorrect.');
  const attempts=keyAttempts_(props,account.email,now),key=stateKey_('keyRate',account.email);
  if(attempts.length>=5)return authFail_(429,'Too many secret key attempts. Try again in 15 minutes.');
  attempts.push(now);setAuthState_(props,key,attempts);
  const proof=typeof body.keyProof==='string'&&/^[a-f0-9]{64}$/.test(body.keyProof)?body.keyProof:'';
  if(!equalAuth_(proof,account.hash))return authFail_(401,'Email or secret key is incorrect.');
  props.deleteProperty(key);
  return signIn_(props,config,account,now);
}
function rowsRevision_(rows){
  return hashAuth_(JSON.stringify(rows.map(r=>[r.id,r.revision,r.order,r.enabled,r.data])));
}
function uiRows_(rows){
  return rows.map(r=>Object.assign({id:String(r.id),_enabled:r.enabled},r.data));
}
function loadAdminData_(){
  const ss=db_(),data={},revisions={};
  SECTIONS.forEach(section=>{
    const rows=readRows_(ss,section);
    data[section]=uiRows_(rows);
    revisions[section]=rowsRevision_(rows);
  });
  return {data:data,revisions:revisions};
}
function saveAdminSection_(body){
  if(SECTIONS.indexOf(body.section)<0||!Array.isArray(body.rows)||body.rows.length>100)return authFail_(400,'Invalid section.');
  const section=body.section,ss=db_(),sheet=ss.getSheetByName(section),old=readRows_(ss,section);
  if(!equalAuth_(body.revision,rowsRevision_(old)))return authFail_(409,'Section changed in Google Sheets. Refresh before saving.');
  const single=SINGLE.indexOf(section)>=0;
  if(single&&(body.rows.length!==1||body.rows[0]._enabled===false))return authFail_(400,'This section must stay visible.');
  const ids=Object.create(null);
  let values;
  try{
    values=body.rows.map((row,i)=>{
      if(!row||typeof row!=='object'||Array.isArray(row)||!row.id||!/^[-A-Za-z0-9_]{1,80}$/.test(String(row.id))||Object.prototype.hasOwnProperty.call(ids,String(row.id)))throw new Error('Invalid or duplicate record ID.');
      const id=String(row.id);ids[id]=true;
      const data=clean_(section,row);
      return [id,single||row._enabled!==false,i+1,JSON.stringify(data),Utilities.getUuid(),new Date()];
    });
  }catch(error){return authFail_(400,error.message||'Invalid record.');}
  // Validate every record before any write. Only the selected sheet is changed.
  const oldCount=Math.max(0,sheet.getLastRow()-1);
  if(values.length){
    const needed=values.length+1-sheet.getMaxRows();
    if(needed>0)sheet.insertRowsAfter(sheet.getMaxRows(),needed);
    sheet.getRange(2,1,values.length,1).setNumberFormat('@');
    sheet.getRange(2,1,values.length,6).setValues(values);
  }
  if(oldCount>values.length)sheet.getRange(values.length+2,1,oldCount-values.length,6).clearContent();
  SpreadsheetApp.flush();CacheService.getScriptCache().remove('portfolio-public-v2');
  const fresh=readRows_(ss,section);
  return authOk_({data:uiRows_(fresh),revision:rowsRevision_(fresh),message:'Published to Google Sheets. Public website refresh may take a few minutes.'});
}
function doPost(e){
  try {
    const raw=e&&e.postData&&e.postData.contents;
    if(typeof raw!=='string'||raw.length>512000)return json_(authFail_(400,'Invalid request.'));
    let body;try{body=JSON.parse(raw);}catch{return json_(authFail_(400,'Invalid JSON.'));}
    if(!body||typeof body!=='object'||Array.isArray(body))return json_(authFail_(400,'Invalid request.'));
    const props=PropertiesService.getScriptProperties();
    const bridge=String(props.getProperty('ADMIN_BRIDGE_KEY')||'');
    if(!/^[a-f0-9]{64}$/i.test(bridge)||typeof body.bridgeKey!=='string'||body.bridgeKey.length!==64||!equalAuth_(body.bridgeKey,bridge))return json_(authFail_(403,'Access denied.'));
    const lock=LockService.getScriptLock();
    if(!lock.tryLock(15000))return json_(authFail_(503,'Admin is busy. Try again.'));
    try{
      const config=authConfig_(props);
      if(!config)return json_(authFail_(503,'Open Portfolio CMS → Admin settings in your Google Sheet first.'));
      const now=Date.now(),action=body.action,account=sessionValid_(props,body.sessionToken,config,now);
      if(action==='status')return json_(authOk_({authenticated:!!account,mode:'google',...(account?{email:account.email}:{})}));
      if(action==='requestOtp')return json_(requestOtp_(body,props,config,now));
      if(action==='verifyOtp')return json_(verifyOtp_(body,props,config,now));
      if(action==='keySalt')return json_(keySalt_(body,props,config,now));
      if(action==='loginKey')return json_(loginKey_(body,props,config,now));
      if(action==='logout'){if(account)props.deleteProperty(stateKey_('session',account.email));return json_(authOk_({authenticated:false}));}
      if(!account)return json_(authFail_(401,'Session expired. Log in again.'));
      if(action==='load')return json_(authOk_(Object.assign({email:account.email,mode:'google'},loadAdminData_())));
      if(action==='saveSection')return json_(saveAdminSection_(body));
      if(action==='uploadImage')return json_(uploadImage_(body,props));
      return json_(authFail_(400,'Invalid action.'));
    }finally{lock.releaseLock();}
  }catch(_){return json_(authFail_(503,'Admin backend unavailable. Check Apps Script setup.'));}
}
