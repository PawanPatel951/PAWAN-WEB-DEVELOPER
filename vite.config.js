import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { handler } from './netlify/functions/portfolio.mjs';
import {handler as resumeImage} from './netlify/functions/resume-image.mjs';
import { checkRequest,response,MAX_BODY,fail } from './server/admin-protocol.mjs';
import { googleAdmin,googleAdminConfig } from './server/google-admin.mjs';
function googleEditor(env) {
  return {
    name:'portfolio-local-editor',
    configureServer(server) {
      server.middlewares.use('/api/resume-image',async(req,res)=>{const query=Object.fromEntries(new URL(req.url,'http://localhost').searchParams);const result=await resumeImage({httpMethod:req.method,queryStringParameters:query});res.writeHead(result.statusCode,result.headers);res.end(result.isBase64Encoded?Buffer.from(result.body,'base64'):result.body);});
      server.middlewares.use('/api/portfolio',async(req,res)=>{
        const result=await handler({httpMethod:req.method});res.writeHead(result.statusCode,result.headers);res.end(result.body);
      });
      // No old unprotected /api/local-content write endpoint.
      server.middlewares.use('/api/local-content',(_req,res)=>{res.writeHead(410,{'Content-Type':'application/json'});res.end(JSON.stringify({success:false,error:'Use the authenticated /api/admin endpoint.'}));});
      server.middlewares.use('/api/admin',async(req,res)=>{
        const reply=result=>{res.writeHead(result.statusCode,result.headers);res.end(result.body);};
        const host=req.headers.host||'',peer=req.socket.remoteAddress||'';
        if(!/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)||!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(peer))return reply(response(fail(403,'Admin development server is localhost only.'),{local:true}));
        try{
          let body='';for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>MAX_BODY)return reply(response(fail(413,'Request too large.'),{local:true}));}
          const parsed=checkRequest({httpMethod:req.method,headers:req.headers,body},{local:true});
          if(parsed.error)return reply(response(parsed.error,{local:true}));
          const result=await googleAdmin(parsed.body,parsed.token,googleAdminConfig(env));
          return reply(response(result,{local:true,clear:parsed.body.action==='logout'&&result.success}));
        }catch{return reply(response(fail(500,'Admin request failed.'),{local:true}));}
      });
    }
  };
}
export default defineConfig(({mode,command})=>{
  const env={...process.env,...loadEnv(mode,process.cwd(),'')};
  if(env.GAS_PUBLIC_URL)process.env.GAS_PUBLIC_URL=env.GAS_PUBLIC_URL;
  return {plugins:[react(),googleEditor(env)],server:{host:'127.0.0.1'},build:{target:'es2022',cssMinify:true}};
});
