import Link from 'next/link';
import { ArrowUpRight, Package } from 'lucide-react';
import { siteDateFormatter } from '../site-date';
import { getLocale } from '../get-locale';
import { currentUser } from '../account-store';
import { dbAll } from '../persistence.mjs';
import { getUserOrders, isCompletedPurchase } from '../order-store.mjs';
import { money } from '../catalog';
import { getProducts } from '../catalog-store';
import { ContactForm } from './contact-form';
import { Preview } from '../shop';
import { EmptyState } from '../empty-state';
import { ProfileForm } from './profile-form';

const orderLabels={pending:'Ожидает выполнения',processing:'В работе',shipped:'Передан курьеру',completed:'Получен',cancelled:'Отменён'};

export async function generateMetadata(){
  const {t}=await getLocale();
  return {title:t('Профиль')+' — MeshVault'};
}

export default async function Profile(){
  const {locale,t}=await getLocale();
  const user=await currentUser();
  const [products,orders,reviewRows]=await Promise.all([
    getProducts({includeHidden:true,includeDeleted:true}),
    user?getUserOrders(user.id):[],
    user?dbAll('SELECT product_id FROM reviews WHERE user_id=?',user.id):[],
  ]);
  const reviewed=new Set(reviewRows.map(row=>row.product_id));
  const date=siteDateFormatter(locale,{dateStyle:'medium'});

  return <>
    <div className="page-heading">
      <h1>{t('Мой профиль')}</h1>
      {user&&<div className="profile-identity">
        <p>{user.name} · {user.email}</p>
        <div className="profile-actions">
          {user.role==='admin'&&<Link className="admin-profile-link" href="/admin">{t('Админ-панель')}</Link>}
          <ProfileForm logout/>
        </div>
      </div>}
    </div>
    {user?<>
      <div className="profile-panels">
      <ContactForm phone={user.phone}/>
      <section className="surface purchase-history" aria-labelledby="my-orders">
      <div className="profile-heading"><h2 id="my-orders">{t('Мои заказы')}</h2></div>
      {orders.length?<div className="order-history">
        {orders.map(order=>{
          const completed=isCompletedPurchase(order);
          return <article key={order.number} className="surface history-card">
            <div className="history-header">
              <div><h3>№ {order.number}</h3><time dateTime={order.date}>{date.format(new Date(order.date))}</time></div>
              {order.kind==='catalog'&&<span className="order-state" data-received={completed}>{t(orderLabels[order.status]||orderLabels.pending)}</span>}
            </div>
            {order.items.length?<ul className="history-items">{order.items.map(item=>{
              const product=products.find(p=>p.id===item.id);
              const href=product&&!product.hidden&&!product.deleted?'/catalog/'+item.id:null;
              return <li key={item.id} className="history-item">
                {href?<Link href={href} className="history-photo" aria-label={t(item.name)}><Preview product={product} decorative/></Link>:<div className="history-photo history-placeholder">{product?<Preview product={product} decorative/>:<Package size={20}/>}</div>}
                <div className="history-item-info">
                  {href?<Link href={href}>{t(item.name)}</Link>:<span>{t(item.name)}</span>}
                  <small>{money(item.price,locale)} × {item.quantity}</small>
                </div>
                {completed&&href&&<Link className="history-review" href={href+'#reviews'}>{t(reviewed.has(item.id)?'Мой отзыв':'Оставить отзыв')}<ArrowUpRight size={15}/></Link>}
              </li>;
            })}</ul>:<p>{t('Индивидуальная печать')}</p>}
            {order.total!==null&&<div className="history-total between"><span>{t('Итого')}</span><strong>{money(order.total,locale)}</strong></div>}
          </article>;
        })}
      </div>:<EmptyState inline icon={Package} title={t('Заказов пока нет')}><Link href="/catalog" className="text-link">{t('В каталог')}</Link></EmptyState>}
    </section></div></>:<div className="profile-auth"><ProfileForm/></div>}
  </>;
}





