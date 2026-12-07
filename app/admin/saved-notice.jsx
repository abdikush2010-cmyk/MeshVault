'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLocale } from '../locale';
import { useShop } from '../shop';

export function AdminSavedNotice(){
  const saved=useSearchParams().get('saved');
  const {t}=useLocale();
  const {notify}=useShop();
  const message=t(saved==='deleted'?'Товар удалён.':'Изменения сохранены.');

  useEffect(()=>{
    if(!saved)return;
    const url=new URL(window.location.href);
    if(!url.searchParams.has('saved'))return;
    url.searchParams.delete('saved');
    window.history.replaceState(null,'',url);
    notify(message);
  },[saved,message,notify]);

  return null;
}
