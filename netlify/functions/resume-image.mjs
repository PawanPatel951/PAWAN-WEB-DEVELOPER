// Fetch only a public Google Drive thumbnail for client-side PDF photo conversion.
const MAX=1_200_000;
export async function handler(event){
  const id=event.queryStringParameters?.id||'',rk=event.queryStringParameters?.resourcekey||'';
  const bad=(statusCode,body)=>({statusCode,headers:{'Content-Type':'text/plain','Cache-Control':'no-store'},body});
  if(event.httpMethod!=='GET'||!/^[A-Za-z0-9_-]{10,100}$/.test(id)||(rk&&!/^[A-Za-z0-9_-]{5,150}$/.test(rk)))return bad(400,'Invalid image ID');
  try{
    const r=await fetch('https://drive.google.com/thumbnail?id='+encodeURIComponent(id)+'&sz=w800'+(rk?'&resourcekey='+encodeURIComponent(rk):''),{redirect:'follow',signal:AbortSignal.timeout(10000)});
    const type=r.headers.get('Content-Type')?.split(';')[0]||'';
    if(!r.ok||!/^image\/(jpeg|png|webp)$/.test(type)||Number(r.headers.get('content-length')||0)>MAX)return bad(404,'Image unavailable');
    const reader=r.body.getReader(),chunks=[];let bytes=0;
    while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>MAX){await reader.cancel();return bad(413,'Image too large');}chunks.push(Buffer.from(value));}
    return {statusCode:200,headers:{'Content-Type':type,'Cache-Control':'public, max-age=3600','X-Content-Type-Options':'nosniff'},isBase64Encoded:true,body:Buffer.concat(chunks).toString('base64')};
  }catch{return bad(502,'Image unavailable');}
}
