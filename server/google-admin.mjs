import {fail,ok} from './admin-protocol.mjs';
import {secretProof,SALT_PATTERN} from './secret-key.mjs';
const GOOGLE_URL=/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/;
export function googleAdminConfig(env=process.env){
  const url=env.ADMIN_GAS_URL||env.GAS_PUBLIC_URL||'',bridge=env.ADMIN_BRIDGE_KEY||'';
  return GOOGLE_URL.test(url)&&/^[a-f0-9]{64}$/i.test(bridge)?{url,bridge}:null;
}
export async function googleAdmin(body,token,config,request=fetch){
  if(!config)return fail(503,'Connect your website from Google Sheet → Portfolio CMS → Admin settings.');
  if(body.action==='status'&&!token)return ok({authenticated:false,mode:'google'});
  // Only this server receives the bridge. Never forward untrusted arbitrary fields.
  const payload={action:body.action,bridgeKey:config.bridge,sessionToken:token};
  async function send(data){
    const r=await request(config.url,{method:'POST',redirect:'follow',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(20_000)});
    if(!r.ok)return fail(502,'Google CMS is unavailable.');
    const result=await r.json();
    if(!result||typeof result.success!=='boolean'||![200,400,401,403,409,429,500,503].includes(result.status))return fail(502,'Google CMS returned an invalid response. Check deployment.');
    return result;
  }
  try{
    if(body.action==='requestOtp')payload.email=body.email;
    if(body.action==='loginKey'){
      // Salt and verifier live in Google only; no terminal setup or server-side salt env required.
      const saltResult=await send({action:'keySalt',bridgeKey:config.bridge,email:body.email});
      if(!saltResult.success)return fail(saltResult.status,saltResult.error);
      if(!SALT_PATTERN.test(saltResult.salt||''))return fail(502,'Google admin settings are invalid. Re-save your secret key in Google Sheets.');
      payload.email=body.email;payload.keyProof=await secretProof(body.secretKey,saltResult.salt);
    }
    if(body.action==='uploadImage'){if(typeof body.image!=='string'||body.image.length>440000||! /^[A-Za-z0-9+/]+={0,2}$/.test(body.image))return fail(400,'Choose a valid image.');payload.image=body.image;}
    if(body.action==='verifyOtp'){payload.challengeId=body.challengeId;payload.otp=body.otp;}
    if(body.action==='saveSection'){payload.section=body.section;payload.rows=body.rows;payload.revision=body.revision;}
    const result=await send(payload);
    if(!['verifyOtp','loginKey'].includes(body.action)||!result.success)delete result.sessionToken;
    delete result.salt;
    return result;
  }catch{return fail(502,'Could not connect to Google CMS. Check the deployment and try again.');}
}
