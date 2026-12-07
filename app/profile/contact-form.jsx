'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PhoneInput } from './phone-input';
import { useLocale } from '../locale';
import { useShop } from '../shop';

export function ContactForm({phone}){
  const {t}=useLocale();
  const router=useRouter();
  const {notify}=useShop();
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  async function submit(event){
    event.preventDefault();
    const data=new FormData(event.currentTarget);
    setBusy(true);setError('');
    try{
      const response=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'contact',phone:data.get('phone')})});
      if(!response.ok){setError((await response.json()).error);return;}
      notify(t('Номер телефона сохранён.'));
      router.refresh();
    }catch{setError('Не удалось отправить запрос. Повторите попытку.');}
    finally{setBusy(false);}
  }
  return <form id="profile-contact" className="surface order-form profile-contact" onSubmit={submit}>
    <h2>{t('Контактные данные')}</h2>
    <label>{t('Телефон')}<PhoneInput value={phone}/></label>
    {error&&<p role="alert">{t(error)}</p>}
    <button className="primary" disabled={busy}>{t(busy?'Подождите…':'Сохранить изменения')}</button>
  </form>;
}

