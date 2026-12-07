import { randomBytes, randomUUID } from 'node:crypto';
import { clean, validPhone } from '../../contact';
import { NextResponse } from 'next/server';
import { currentUser, createSession, passwordHash, passwordMatches, revokeSession, sessionCookie, sessionSeconds } from '../../account-store';
import { dbFirst, dbRun } from '../../persistence.mjs';

export async function POST(request){
  const fail=(message,status)=>NextResponse.json({error:message},{status});
  const origin=request.headers.get('origin');
  const protocol=request.headers.get('x-forwarded-proto') || request.nextUrl.protocol.slice(0,-1);
  const host=request.headers.get('host');
  if(origin && origin!==protocol+'://'+host)return fail('Недопустимый источник запроса.',403);
  const body=await request.json().catch(()=>null);
  const cookieOptions={httpOnly:true,sameSite:'lax',secure:protocol==='https',path:'/'};
  const success=(token,maxAge)=>{
    const response=NextResponse.json({ok:true});
    response.cookies.set(sessionCookie,token,{...cookieOptions,maxAge});
    return response;
  };
  if(body?.action==='logout'){
    await revokeSession();
    return success('',0);
  }
  const phone=clean(body?.phone);
  if(body?.action==='contact'){
    const user=await currentUser();
    if(!user)return fail('Войдите в профиль.',401);
    if(!validPhone(phone))return fail('Проверьте номер телефона.',400);
    await dbRun('UPDATE users SET phone=? WHERE id=?',phone,user.id);
    return NextResponse.json({ok:true});
  }
  const email=typeof body?.email==='string'?body.email.trim().toLowerCase():'';
  const name=typeof body?.name==='string'?body.name.trim():'';
  const password=typeof body?.password==='string'?body.password:'';
  const register=body?.action==='register';
  if((!register&&body?.action!=='login')||!/^\S+@[^@\s]+\.[^@\s]+$/.test(email)||email.length>254||password.length<1||password.length>128)return fail('Проверьте email и пароль.',400);
  const now=Date.now();
  await dbRun('DELETE FROM login_limits WHERE expires<=?',now);
  const limit=await dbFirst('SELECT attempts FROM login_limits WHERE email=?',email);
  if(limit?.attempts>=8)return fail('Слишком много попыток. Попробуйте через 15 минут.',429);
  await dbRun('INSERT INTO login_limits VALUES (?,1,?) ON CONFLICT(email) DO UPDATE SET attempts=attempts+1',email,now+900000);
  let id;
  if(register){
    if(name.length<2||name.length>80||password.length<8)return fail('Укажите имя и пароль длиной от 8 символов.',400);
    if(!validPhone(phone))return fail('Проверьте номер телефона.',400);
    id=randomUUID();
    const salt=randomBytes(16).toString('hex');
    const hash=(await passwordHash(password,salt)).toString('hex');
    const result=await dbRun("INSERT INTO users (id,email,name,salt,password,phone,password_scheme) VALUES (?,?,?,?,?,?,'pbkdf2') ON CONFLICT(email) DO NOTHING",id,email,name,salt,hash,phone);
    if(!result.changes)return fail('Этот email уже зарегистрирован.',409);
  }else{
    const user=await dbFirst('SELECT * FROM users WHERE email=?',email);
    if(!await passwordMatches(password,user))return fail('Неверный email или пароль.',401);
    id=user.id;
  }
  await dbRun('DELETE FROM login_limits WHERE email=?',email);
  await revokeSession();
  return success(await createSession(id),sessionSeconds);
}


