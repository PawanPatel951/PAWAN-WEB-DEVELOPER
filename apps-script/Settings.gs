// Only the verified owner in the bound spreadsheet can open or save this dialog.
// In a public execute-as-owner web app the bound spreadsheet context is unavailable.
const ADMIN_DEFAULT_EMAILS=['pawanpatelrj19@gmail.com','pawanpatelcollege@gmail.com'];
function settingsOwner_(){
  const ss=SpreadsheetApp.getActiveSpreadsheet(),props=PropertiesService.getScriptProperties();
  const owner=props.getProperty('ADMIN_EMAIL'),email=normalEmail_(Session.getActiveUser().getEmail());
  if(!ss||ss.getId()!==props.getProperty('SPREADSHEET_ID')||!owner||!email||!equalAuth_(normalEmail_(owner),email))throw new Error('Open the bound spreadsheet using its configured owner account.');
  return props;
}
function showAdminSettings(){
  settingsOwner_();
  SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutputFromFile('AdminSettings').setWidth(560).setHeight(660),'Portfolio admin settings');
}
function getAdminSettings(){
  const props=settingsOwner_();
  const lock=LockService.getScriptLock();lock.waitLock(15000);
  try{
    let bridge=props.getProperty('ADMIN_BRIDGE_KEY')||'';
    if(!/^[a-f0-9]{64}$/i.test(bridge)){
      bridge=(Utilities.getUuid()+Utilities.getUuid()).replace(/-/g,'').toLowerCase();
      props.setProperty('ADMIN_BRIDGE_KEY',bridge);
    }
    const accounts=adminAccounts_(props);
    return {accounts:accounts.length?accounts.map(a=>({email:a.email,hasKey:true})):ADMIN_DEFAULT_EMAILS.map(email=>({email:email,hasKey:false})),bridge:bridge,url:ScriptApp.getService().getUrl()||'',ready:accounts.length===2,revision:hashAuth_(JSON.stringify(accounts))};
  }finally{lock.releaseLock();}
}
function saveAdminSettings(input){
  const props=settingsOwner_();
  if(!input||!Array.isArray(input.accounts)||input.accounts.length!==2)throw new Error('Enter exactly two admin accounts.');
  const lock=LockService.getScriptLock();lock.waitLock(15000);
  try{
    const previous=adminAccounts_(props);
    if(!equalAuth_(input.revision,hashAuth_(JSON.stringify(previous))))throw new Error('Settings changed. Close and reopen this dialog.');
    const emails=[];
    const accounts=input.accounts.map(row=>{
      const email=normalEmail_(row&&row.email);
      if(!validAdminEmail_(email)||emails.includes(email))throw new Error('Enter two different valid email addresses.');
      emails.push(email);
      if(row.salt||row.hash){
        if(!/^[a-f0-9]{32}$/.test(row.salt||'')||!/^[a-f0-9]{64}$/.test(row.hash||''))throw new Error('Invalid secret key verifier.');
        return {email:email,salt:row.salt,hash:row.hash};
      }
      const old=previous.find(a=>a.email===email);
      if(!old)throw new Error('Set a secret key for every new email.');
      return old;
    });
    setAuthState_(props,'ADMIN_ACCOUNTS_V6',accounts);
    props.setProperty('ADMIN_AUTH_VERSION','6');
    // Revoke sessions and OTP challenges when the owner edits credentials.
    const affected=[...new Set(previous.concat(accounts).map(a=>a.email))];
    affected.forEach(email=>Object.keys(ADMIN_AUTH).forEach(kind=>props.deleteProperty(stateKey_(kind,email))));
    ['ADMIN_SECRET_HASH','ADMIN_SECRET_SALT','ADMIN_LOGIN_EMAIL','ADMIN_RATE_V5','ADMIN_KEY_RATE_V5','ADMIN_OTP_V5','ADMIN_SESSION_V5'].forEach(k=>props.deleteProperty(k));
    return {success:true,message:'Saved both Google admin accounts. Sign in on your portfolio again.'};
  }finally{lock.releaseLock();}
}
