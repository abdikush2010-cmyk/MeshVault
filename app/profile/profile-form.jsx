'use client';
import { PhoneInput } from './phone-input';
import { useLocale } from "../locale";
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function ProfileForm({logout=false}){
  const {t}=useLocale();
  const router=useRouter();
  const [register,setRegister]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  async function submit(event){
    event.preventDefault();
    setBusy(true);setError('');
    const fields=Object.fromEntries(new FormData(event.currentTarget));
    try{
      const response=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...fields,action:logout?'logout':register?'register':'login'})});
      const data=await response.json();
      if(!response.ok){setError(data.error);return;}
      router.refresh();
    }catch{setError("Не удалось отправить запрос. Повторите попытку.");}
    finally{setBusy(false);}
  }
  return <form className={logout?'profile-logout':'surface order-form profile-form'} onSubmit={submit}>
    {!logout&&<>
      <div className="auth-switch" data-register={register} role="group" aria-label={t("Вход или регистрация")}>
        <button type="button" aria-pressed={!register} onClick={()=>{setRegister(false);setError('');}}>{t("Вход")}</button>
        <button type="button" aria-pressed={register} onClick={()=>{setRegister(true);setError('');}}>{t("Регистрация")}</button>
      </div>
      {register&&<label>{t("Имя")}<input name="name" minLength={2} maxLength={80} required autoComplete="name"/></label>}
      {register&&<label>{t("Телефон")}<PhoneInput/></label>}
      <label>{t("Email")}<input name="email" type="email" maxLength={254} required autoComplete="username"/></label>
      <label>{t("Пароль")}<input key={register?'new':'current'} name="password" type="password" minLength={register?8:1} maxLength={128} required autoComplete={register?'new-password':'current-password'}/></label>
    </>}
    {error&&<p className="error" role="alert">{t(error)}</p>}
    <button className={logout?'logout-text':'primary'} disabled={busy}>{busy?t("Подождите…"):logout?t("Выйти"):register?t("Создать аккаунт"):t("Войти")}</button>
  </form>;
}




