'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from '../locale';

export function Reply({ticket}){
  const {t}=useLocale();
  const router=useRouter();
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  async function submit(event){
    event.preventDefault();
    const form=event.currentTarget;
    const body=new FormData(form).get('body');
    setBusy(true);setError('');
    try{
      const response=await fetch('/api/support',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ticket,body})});
      if(!response.ok){setError((await response.json()).error);return;}
      form.reset();
      router.refresh();
    }catch{setError('Не удалось отправить запрос. Повторите попытку.');}
    finally{setBusy(false);}
  }
  return <form className="order-form ticket-reply" onSubmit={submit}>
    <label>{t('Сообщение')}<textarea name="body" required maxLength={1200} rows={2}/></label>
    {error&&<p role="alert">{t(error)}</p>}
    <button className="secondary" disabled={busy}>{t(busy?'Отправляем…':'Отправить сообщение')}</button>
  </form>;
}
