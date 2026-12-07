import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { EmptyState } from '../empty-state';
import { currentUser } from '../account-store';
import { getLocale } from '../get-locale';
import { SupportChat } from './chat';

export default async function Page(){
  const {t}=await getLocale();
  const user=await currentUser();
  return <>
    <div className="page-heading"><h1>{t('Поддержка')}</h1></div>
    {user?<SupportChat key={user.id} accountId={user.id}/>:<div className="chat-signin">
      <EmptyState icon={MessageCircle} title={t('Войдите в профиль.')}>
        <Link className="primary" href="/profile">{t('Войти')}</Link>
      </EmptyState>
    </div>}
  </>;
}
