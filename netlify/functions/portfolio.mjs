const TTL=60_000;
let cached=null, expires=0, pending=null;
const jsonHeaders={'Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff'};
const ok=data=>({statusCode:200,headers:{...jsonHeaders,'Cache-Control':'public, max-age=30, stale-while-revalidate=120','Netlify-CDN-Cache-Control':'public, s-maxage=60, stale-while-revalidate=120'},body:JSON.stringify(data)});
const fail=(statusCode,error)=>({statusCode,headers:{...jsonHeaders,'Cache-Control':'no-store'},body:JSON.stringify({success:false,error})});
async function load(url){
  const response=await fetch(url,{redirect:'follow',signal:AbortSignal.timeout(8000)});
  if(!response.ok)throw new Error('CMS unavailable');
  const json=await response.json();
  if(!json.success||!json.data||typeof json.data!=='object'||Array.isArray(json.data))throw new Error('Invalid CMS response');
  cached=json;expires=Date.now()+TTL;return json;
}
export async function handler(event){
  if(event.httpMethod!=='GET')return fail(405,'Read only');
  const url=process.env.GAS_PUBLIC_URL;
  if(!url||!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url))return fail(503,'CMS not configured');
  if(cached&&Date.now()<expires)return ok(cached);
  try{
    if(!pending)pending=load(url).finally(()=>{pending=null;});
    return ok(await pending);
  }catch{return cached?ok(cached):fail(502,'CMS unavailable');}
}
