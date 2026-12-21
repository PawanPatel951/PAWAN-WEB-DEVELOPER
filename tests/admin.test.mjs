import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,randomBytes,randomUUID,createHmac,webcrypto} from 'node:crypto';
import fs from 'node:fs';
import vm from 'node:vm';
import {createSalt,secretProof} from '../server/secret-key.mjs';
import {checkRequest,response} from '../server/admin-protocol.mjs';
import {googleAdmin,googleAdminConfig} from '../server/google-admin.mjs';
const original=JSON.parse(fs.readFileSync(new URL('../src/data/portfolio.json',import.meta.url),'utf8'));
const emails=['pawanpatelrj19@gmail.com','pawanpatelcollege@gmail.com'],key=['test-only-key-'+randomBytes(16).toString('hex'),'second-only-key-'+randomBytes(16).toString('hex')],salt=[createSalt(),createSalt()],hash=await Promise.all(key.map((k,i)=>secretProof(k,salt[i])));
const accounts=emails.map((email,i)=>({email,salt:salt[i],hash:hash[i]}));
function googleHarness(configured=true){
  const bridge=randomBytes(32).toString('hex'),properties=new Map([['ADMIN_EMAIL',emails[0]],['ADMIN_BRIDGE_KEY',bridge],['SPREADSHEET_ID','test-sheet']]);
  if(configured)properties.set('ADMIN_ACCOUNTS_V6',JSON.stringify(accounts));
  const sheets=new Map(Object.entries(original).map(([k,rows])=>[k,[['ID','Enabled','Sort order','Content JSON','Revision','Updated at'],...rows.map((row,i)=>{const {id,...data}=row;return [String(id),true,i+1,JSON.stringify(data),randomUUID(),new Date()];})]]));
  const sheetFor=k=>({getLastRow:()=>sheets.get(k).length,getMaxRows:()=>100,insertRowsAfter:()=>{},getRange:(r,c,n,m)=>({
    getValues:()=>sheets.get(k).slice(r-1,r-1+n).map(x=>x.slice(c-1,c-1+m)),
    setNumberFormat:()=>{},setValues:values=>{const entries=sheets.get(k);for(let i=0;i<values.length;i++)entries[r-1+i]=values[i].slice();},
    clearContent:()=>sheets.get(k).splice(r-1,n)
  })});
  const files=[],mail=[],cache=new Map(),props={getProperty:k=>properties.get(k)||null,setProperty:(k,v)=>properties.set(k,v),deleteProperty:k=>properties.delete(k)};
  let activeEmail=emails[0],bound=true;
  const ctx=vm.createContext({
    console,Utilities:{getUuid:randomUUID,DigestAlgorithm:{SHA_256:'sha256'},Charset:{UTF_8:'utf8'},computeDigest:(_alg,value)=>[...createHash('sha256').update(value).digest()],computeHmacSha256Signature:(v,k)=>[...createHmac('sha256',k).update(v).digest()],base64Decode:v=>[...Buffer.from(v,'base64')],newBlob:(bytes,mime,name)=>({bytes,mime,name})},
    PropertiesService:{getScriptProperties:()=>props},
    LockService:{getScriptLock:()=>({tryLock:()=>true,waitLock:()=>{},hasLock:()=>true,releaseLock:()=>{}})},
    DriveApp:{Access:{ANYONE_WITH_LINK:'anyone'},Permission:{VIEW:'view'},createFolder:()=>({getId:()=> 'test-folder',createFile:blob=>{const file={blob,shared:false,getId:()=> 'test-image-id-123456',setSharing(a,p){this.shared=a==='anyone'&&p==='view';},setTrashed(){this.trashed=true;}};files.push(file);return file;}}),getFolderById:()=>{throw Error('Mock folder recreated');}},
    MailApp:{getRemainingDailyQuota:()=>50,sendEmail:m=>mail.push(m)},
    Session:{getActiveUser:()=>({getEmail:()=>activeEmail})},
    ScriptApp:{getService:()=>({getUrl:()=> 'https://script.google.com/macros/s/example/exec'})},
    SpreadsheetApp:{getActiveSpreadsheet:()=>bound?{getId:()=> 'test-sheet'}:null,openById:()=>({getSheetByName:sheetFor}),flush:()=>{}},
    CacheService:{getScriptCache:()=>({get:k=>cache.get(k),put:(k,v)=>cache.set(k,v),remove:k=>cache.delete(k)})},
    ContentService:{MimeType:{JSON:'JSON'},createTextOutput:value=>({value,setMimeType(){return this;}})}
  });
  for(const name of ['Seed.gs','Code.gs','Auth.gs','Settings.gs','Uploads.gs'])vm.runInContext(fs.readFileSync(new URL('../apps-script/'+name,import.meta.url),'utf8'),ctx);
  const call=(body,includeBridge=true)=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify({...body,...(includeBridge?{bridgeKey:bridge}:{})})}}).value);
  const request=async(_url,options)=>{const body=JSON.parse(options.body);assert.equal(body.bridgeKey,bridge);assert.equal(body.secretKey,undefined);return {ok:true,json:async()=>call(body)};};
  const settings=()=>JSON.parse(JSON.stringify(ctx.getAdminSettings()));
  return {call,mail,files,properties,settings,save:payload=>ctx.saveAdminSettings(payload),as:(email,isBound)=>{activeEmail=email;bound=isBound},publicData:()=>JSON.parse(ctx.doGet({parameter:{}}).value),request,config:{url:'https://script.google.com/macros/s/example/exec',bridge}};
}
test('Owner Google Sheet dialog provisions only two distinct emails; no plaintext or hash returned',()=>{
 const h=googleHarness(false);
 const initial=h.settings();
 assert.deepEqual(initial.accounts.map(a=>a.email),emails);
 assert.equal(initial.ready,false);
 assert.throws(()=>h.save({revision:initial.revision,accounts:[accounts[0],accounts[0]]}),/different/);
 assert.equal(h.save({revision:initial.revision,accounts}).success,true);
 const result=h.settings();
 assert.equal(result.ready,true);
 assert.ok(result.accounts.every(a=>a.hasKey&&!a.hash&&!a.salt));
 assert.ok(!JSON.stringify([...h.properties]).includes(key[0]));
 h.as(emails[1],true);assert.throws(()=>h.settings(),/owner/);
 h.as(emails[0],false);assert.throws(()=>h.save({revision:result.revision,accounts}),/owner/);
});
test('Google email OTP is restricted to both allowed emails, independent challenges and sessions',()=>{
 const h=googleHarness();
 assert.equal(h.call({action:'requestOtp',email:'other@example.com'}).status,401);
 assert.equal(h.mail.length,0);
 assert.equal(h.call({action:'requestOtp',email:emails[0]},false).status,403);
 const first=h.call({action:'requestOtp',email:emails[0]});
 const second=h.call({action:'requestOtp',email:emails[1]});
 assert.equal(first.success,true);assert.equal(second.success,true);assert.deepEqual(h.mail.map(m=>m.to),emails);
 assert.equal(h.call({action:'requestOtp',email:emails[0]}).status,429);
 const codes=h.mail.map(m=>m.body.match(/code is: (\d{6})/)[1]);
 assert.equal(h.call({action:'verifyOtp',challengeId:first.challengeId,otp:'invalid'}).status,401);
 const one=h.call({action:'verifyOtp',challengeId:first.challengeId,otp:codes[0]}),two=h.call({action:'verifyOtp',challengeId:second.challengeId,otp:codes[1]});
 assert.equal(one.email,emails[0]);assert.equal(two.email,emails[1]);
 assert.equal(h.call({action:'load',sessionToken:one.sessionToken}).success,true);
 assert.equal(h.call({action:'load',sessionToken:two.sessionToken}).success,true);
 assert.equal(h.call({action:'logout',sessionToken:one.sessionToken}).success,true);
 assert.equal(h.call({action:'load',sessionToken:one.sessionToken}).status,401);
 assert.equal(h.call({action:'load',sessionToken:two.sessionToken}).success,true);
 assert.equal(h.call({action:'verifyOtp',challengeId:second.challengeId,otp:codes[1]}).status,401);
});
test('Secret key derives from Google salt, independent for each email, no OTP',async()=>{
 const h=googleHarness();
 const one=await googleAdmin({action:'loginKey',email:emails[0],secretKey:key[0]},'',h.config,h.request);
 assert.equal(one.success,true);assert.equal(one.email,emails[0]);
 const wrong=await googleAdmin({action:'loginKey',email:emails[1],secretKey:key[0]},'',h.config,h.request);
 assert.equal(wrong.status,401);
 const two=await googleAdmin({action:'loginKey',email:emails[1],secretKey:key[1]},'',h.config,h.request);
 assert.equal(two.success,true);assert.equal(two.email,emails[1]);assert.equal(h.mail.length,0);
 assert.equal(h.call({action:'keySalt',email:emails[0]},false).status,403);
 assert.equal(h.call({action:'keySalt',email:'other@example.com'}).status,401);
 assert.equal(h.call({action:'load'}).status,401);
 const loaded=h.call({action:'load',sessionToken:two.sessionToken});
 const rows=loaded.data.projects;rows[0]._enabled=false;
 assert.equal(h.call({action:'saveSection',sessionToken:two.sessionToken,section:'projects',revision:loaded.revisions.projects,rows}).success,true);
 assert.equal(h.publicData().data.projects.length,4);
 assert.equal(h.call({action:'saveSection',sessionToken:two.sessionToken,section:'projects',revision:loaded.revisions.projects,rows}).status,409);
 const settings=h.settings();
 assert.equal(h.save({revision:settings.revision,accounts:[{email:emails[0]},accounts[1]]}).success,true);
 assert.equal(h.call({action:'load',sessionToken:two.sessionToken}).status,401);
});
test('Secret attempt limit is independent per account',()=>{
 const h=googleHarness();
 for(let i=0;i<5;i++)assert.equal(h.call({action:'loginKey',email:emails[0],keyProof:'bad'}).status,401);
 assert.equal(h.call({action:'keySalt',email:emails[0]}).status,429);
 assert.equal(h.call({action:'loginKey',email:emails[0],keyProof:hash[0]}).status,429);
 assert.equal(h.call({action:'loginKey',email:emails[1],keyProof:hash[1]}).success,true);
 assert.equal(h.call({action:'requestOtp',email:emails[0]}).success,true);
});
test('Google dialog Web Crypto and server verifier agree',async()=>{
 const derivedKey=await webcrypto.subtle.importKey('raw',new TextEncoder().encode(key[0]),'PBKDF2',false,['deriveBits']);
 const bits=await webcrypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:Buffer.from(salt[0],'hex'),iterations:600000},derivedKey,256);
 assert.equal(Buffer.from(bits).toString('hex'),hash[0]);
});
test('Production Google config only requires URL and bridge; strict browser POST and cookie',()=>{
 const cfg=googleAdminConfig({GAS_PUBLIC_URL:'https://script.google.com/macros/s/example/exec',ADMIN_BRIDGE_KEY:randomBytes(32).toString('hex')});assert.ok(cfg);assert.equal(cfg.salt,undefined);
 const headers={host:'portfolio.example',origin:'https://portfolio.example','content-type':'application/json'};
 const event={httpMethod:'POST',headers,body:JSON.stringify({action:'status'})};
 assert.equal(checkRequest(event).body.action,'status');
 assert.equal(checkRequest({...event,headers:{...headers,origin:'https://other.example'}}).error.status,403);
 assert.equal(checkRequest({...event,httpMethod:'GET'}).error.status,405);
 assert.equal(checkRequest({...event,body:'{"action":"keySalt"}'}).error.status,400);
 const result=response({status:200,success:true,sessionToken:randomBytes(32).toString('hex')});
 assert.match(result.headers['Set-Cookie'],/HttpOnly; SameSite=Strict.*Secure/);assert.equal(JSON.parse(result.body).sessionToken,undefined);
});

test('Authenticated uploads accept optimized JPEG only and share only new file',async()=>{
  const h=googleHarness();const img=Buffer.from([255,216,255,224,0,10,255,217]).toString('base64');
  assert.equal(h.call({action:'uploadImage',image:img}).status,401);
  const login=h.call({action:'loginKey',email:emails[0],keyProof:hash[0]});
  assert.equal(h.call({action:'uploadImage',image:Buffer.from('not an image').toString('base64'),sessionToken:login.sessionToken}).status,400);
  const uploaded=await googleAdmin({action:'uploadImage',image:img},login.sessionToken,h.config,h.request);
  assert.equal(uploaded.success,true);assert.match(uploaded.url,/^https:\/\/drive.google.com\/thumbnail\?id=/);
  assert.equal(h.files.length,1);assert.equal(h.files[0].shared,true);assert.equal(h.files[0].blob.mime,'image/jpeg');
});
test('Project reorder persists numeric row order; optional resume builder preserves old rows',()=>{
  const h=googleHarness(),token=h.call({action:'loginKey',email:emails[0],keyProof:hash[0]}).sessionToken;
  const load=h.call({action:'load',sessionToken:token});assert.equal(load.data.resume[0].builder,undefined);
  const rows=load.data.projects;rows.unshift(rows.pop());
  assert.equal(h.call({action:'saveSection',section:'projects',rows,revision:load.revisions.projects,sessionToken:token}).success,true);
  assert.equal(h.publicData().data.projects[0].id,rows[0].id);
  const hero=load.data.hero[0],contact=load.data.contact[0],resume=load.data.resume[0];
  resume.builder={template:'modern',color:'#51368b',font:'sans',pageSize:'a4',textSize:100,personal:{name:hero.name,role:hero.role,email:contact.email,phone:contact.phone,location:contact.location,github:contact.github,linkedin:contact.linkedin,photo:hero.portrait},skills:[{title:'Frontend',names:['React']}],education:[],certificates:[],extraExperience:[],extras:''};
  const result=h.call({action:'saveSection',section:'resume',rows:[resume],revision:load.revisions.resume,sessionToken:token});
  assert.equal(result.success,true);assert.equal(h.publicData().data.resume[0].builder.template,'modern');
  resume.builder.color='javascript:alert(1)';
  assert.equal(h.call({action:'saveSection',section:'resume',rows:[resume],revision:result.revision,sessionToken:token}).status,400);
});
