'use client';

import Link from 'next/link';
import { LayoutDashboard, ShoppingBag, Package, MessageCircle, Star } from 'lucide-react';
import { NavigationStrip } from '../shop';
import { useLocale } from '../locale';

import { adminTabs } from './sections';
const icons={dashboard:LayoutDashboard,orders:ShoppingBag,products:Package,messages:MessageCircle,reviews:Star};

export function AdminTabs({tab}){
  const {t}=useLocale();
  return <NavigationStrip active={tab} label={t('Разделы админ-панели')}>
    {Object.entries(adminTabs).map(([key,label])=>{
      const Icon=icons[key];
      return <Link key={key} aria-current={tab===key?'page':undefined} href={'/admin?tab='+key} scroll={false}>
        <Icon size={17} aria-hidden="true"/>{t(label)}
      </Link>;
    })}
  </NavigationStrip>;
}
