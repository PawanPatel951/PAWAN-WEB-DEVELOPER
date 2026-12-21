// Shared HTTP protocol for the private admin API. No secrets are exposed to Vite clients.
import { timingSafeEqual } from 'node:crypto';
export const COOKIE_NAME='pawan_admin_session';
export const SESSION_SECONDS=8*60*60;
export const MAX_BODY=512_000;
export const ACTIONS=new Set(['status','requestOtp','verifyOtp','loginKey','load','saveSection','uploadImage','logout']);
export const ok=(payload={})=>({status:200,success:true,...payload});
export const fail=(status,error)=>({status,success:false,error});
export const equal=(a,b)=>{
  const x=Buffer.from(String(a||'')),y=Buffer.from(String(b||''));
  return x.length===y.length&&timingSafeEqual(x,y);
};
export function getCookie(headers={}){
  const value=String(headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(COOKIE_NAME+'='))?.slice(COOKIE_NAME.length+1);
  return /^[a-f0-9]{64}$/.test(value||'')?value:'';
}
export function checkRequest(event,{local=false}={}){
  const h=Object.fromEntries(Object.entries(event.headers||{}).map(([k,v])=>[k.toLowerCase(),String(v||'')]));
  if(event.httpMethod!=='POST')return {error:fail(405,'POST required.')};
  if(event.isBase64Encoded)return {error:fail(400,'JSON required.')};
  const host=h.host||'',origin=h.origin||'';
  try{
    const u=new URL(origin);
    if(u.host!==host||u.origin!==origin||(!local&&u.protocol!=='https:')||(local&&!['http:','https:'].includes(u.protocol))||h['sec-fetch-site']==='cross-site')return {error:fail(403,'Request origin not allowed.')};
  }catch{return {error:fail(403,'Request origin not allowed.')};}
  if(!/^application\/json(?:;|$)/i.test(h['content-type']||''))return {error:fail(415,'JSON required.')};
  if(Buffer.byteLength(event.body||'')>MAX_BODY)return {error:fail(413,'Request is too large.')};
  try{
    const body=JSON.parse(event.body||'{}');
    if(!body||typeof body!=='object'||Array.isArray(body)||!ACTIONS.has(body.action))return {error:fail(400,'Invalid admin action.')};
    return {body,token:getCookie(h)};
  }catch{return {error:fail(400,'Invalid JSON.')};}
}
export function response(result,{local=false,clear=false}={}){
  const {status=500,sessionToken,...payload}=result;
  const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Pragma':'no-cache','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'};
  if(sessionToken&&/^[a-f0-9]{64}$/.test(sessionToken)){
    headers['Set-Cookie']=COOKIE_NAME+'='+sessionToken+'; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age='+SESSION_SECONDS+(local?'':'; Secure');
  }else if(clear||status===401){
    headers['Set-Cookie']=COOKIE_NAME+'=; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=0'+(local?'':'; Secure');
  }
  return {statusCode:status,headers,body:JSON.stringify(payload)};
}
