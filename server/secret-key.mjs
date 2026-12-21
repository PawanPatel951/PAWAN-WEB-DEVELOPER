// User-selected secret keys use a salted, slow verifier; never store the raw key.
import {pbkdf2,randomBytes} from 'node:crypto';
import {promisify} from 'node:util';
const derive=promisify(pbkdf2);
export const SALT_PATTERN=/^[a-f0-9]{32}$/;
export const HASH_PATTERN=/^[a-f0-9]{64}$/;
export const createSalt=()=>randomBytes(16).toString('hex');
export const validSecret=key=>typeof key==='string'&&key.length>=12&&key.length<=256;
export async function secretProof(key,salt){
  if(!validSecret(key)||!SALT_PATTERN.test(salt||''))return '';
  return (await derive(key,Buffer.from(salt,'hex'),600000,32,'sha256')).toString('hex');
}
