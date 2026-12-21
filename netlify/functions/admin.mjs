import { checkRequest,response } from '../../server/admin-protocol.mjs';
import { googleAdmin,googleAdminConfig } from '../../server/google-admin.mjs';
export async function handler(event){
  const parsed=checkRequest(event);
  if(parsed.error)return response(parsed.error);
  // Local/console OTP mode is intentionally not available in a production function.
  const {body,token}=parsed;
  const result=await googleAdmin(body,token,googleAdminConfig());
  return response(result,{clear:body.action==='logout'&&result.success});
}
