import { createHash, randomBytes, scrypt as derive, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { cookies } from 'next/headers';
import { dbFirst, dbRun } from './persistence.mjs';
import { passwordHash } from './password-hash.mjs';

const scrypt = promisify(derive);
export const sessionCookie = 'meshvault_session';
export const sessionSeconds = 60 * 60 * 24 * 14;
export { passwordHash };

async function legacyPasswordHash(password,salt){
  return scrypt(password,salt,64);
}

export async function passwordMatches(password,user){
  const expected=user?Buffer.from(user.password,'hex'):Buffer.alloc(64);
  const actual=user?.password_scheme==='scrypt'
    ?await legacyPasswordHash(password,user.salt)
    :await passwordHash(password,user?.salt||'meshvault-missing-account');
  return timingSafeEqual(expected,actual)&&Boolean(user);
}

const tokenHash=token=>createHash('sha256').update(token).digest('hex');
export async function currentUser(){
  const token=(await cookies()).get(sessionCookie)?.value;
  if(!token||!/^[a-f0-9]{64}$/.test(token))return null;
  return await dbFirst('SELECT users.id, users.name, users.email, users.phone, users.role FROM sessions JOIN users ON users.id=sessions.user_id WHERE token=? AND expires>?',tokenHash(token),Date.now());
}

export async function revokeSession(){
  const token=(await cookies()).get(sessionCookie)?.value;
  if(token)await dbRun('DELETE FROM sessions WHERE token=?',tokenHash(token));
}

export async function createSession(userId){
  await dbRun('DELETE FROM sessions WHERE expires<=?',Date.now());
  const token=randomBytes(32).toString('hex');
  await dbRun('INSERT INTO sessions VALUES (?,?,?)',tokenHash(token),userId,Date.now()+sessionSeconds*1000);
  return token;
}



