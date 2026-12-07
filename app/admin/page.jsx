import Link from 'next/link';
import { basename } from 'node:path';
import { redirect } from 'next/navigation';
import { ArrowUpRight, ChevronDown, MapPin, Package, Phone, Plus, Star } from 'lucide-react';
import { deliveryMapUrl } from '../delivery-location.mjs';
import { getLocale } from '../get-locale';
import { siteDateFormatter } from '../site-date';
import { currentUser } from '../account-store';
import { dbAll } from '../persistence.mjs';
import { getProducts } from '../catalog-store';
import { categories, money, salePrice } from '../catalog';
import { readOrders } from '../order-store.mjs';
import { conversations, importTicketHistory } from '../support-store';
import { Disclosure } from '../disclosure';
import { SupportInbox } from '../support/chat';
import { Preview } from '../shop';
import { changeOrderStatus, deleteProduct, deleteReview, saveProduct } from './actions';
import { adminTabs } from './sections';
import { EmptyState } from '../empty-state';
import { ProductPhotoInput } from './product-photo-input';
import { AdminSavedNotice } from './saved-notice';
import { AdminTabs } from './tabs';

export async function generateMetadata(){
  const {t}=await getLocale();
  return {title:t('Админ-панель')+' — MeshVault'};
}

const statuses={pending:'Ожидает выполнения',processing:'В работе',shipped:'Передан курьеру',completed:'Получен',cancelled:'Отменён'};

function ProductForm({product,t}){
  return <form action={saveProduct} className="order-form admin-product-form">
    {product?<input type="hidden" name="editId" value={product.id}/>:<label>{t('Код товара')}<input name="id" required minLength={2} maxLength={48} pattern={String.raw`[a-z0-9][a-z0-9\-]+`} placeholder="desk-stand"/></label>}
    <div className="form-row"><label>{t('Название')}<input name="name" defaultValue={product?.name} required minLength={2} maxLength={100}/></label>
    <label>{t('Цена, сум')}<input name="price" type="number" defaultValue={product?.price} min={1} max={100000000} required/></label></div>
    <div className="form-row"><label>{t('Категория')}<select name="category" defaultValue={product?.category||1}>{categories.slice(1).map((label,index)=><option key={label} value={index+1}>{t(label)}</option>)}</select></label>
    <label>{t('Скидка, %')}<input name="discount" type="number" defaultValue={product?.discount??0} min={0} max={99} step={1}/></label></div>
    <label>{t('Размер')}<input name="size" defaultValue={product?.size} maxLength={60} required/></label>
    <label>{t('Описание')}<textarea name="description" defaultValue={product?.description} rows={3} maxLength={1500} required/></label>
    <fieldset className="admin-photo-fields">
      <legend>{t('Фото товара')}</legend>
      <ProductPhotoInput/>
      <label>{t('Или ссылка на фото')}<input name="image" defaultValue={product?.image?.startsWith('/api/product-image/')?'':product?.image} maxLength={1000} placeholder="https://…"/></label>
      <small>{t('JPG, PNG или WebP, до 5 МБ.')}</small>
    </fieldset>
    <label className="admin-checkbox"><input name="hidden" type="checkbox" defaultChecked={product?.hidden}/> {t('Скрыть из каталога')}</label>
    <button className="primary">{t(product?'Сохранить товар':'Добавить товар')}</button>
  </form>;
}

function OrderCard({entry,products,t,locale,date}){
  const {path,order}=entry;
  const status=Object.hasOwn(statuses,order.status)?order.status:'pending';
  const map=deliveryMapUrl(order.location);
  return <article id={'order-'+order.number} className="surface admin-order">
    <header className="admin-record-header">
      <div><h3>№ {order.number}</h3><time dateTime={order.date}>{date.format(new Date(order.date))}</time></div>
      <span className="admin-status-tag" data-status={status}>{t(statuses[status])}</span>
    </header>
    <dl className="admin-order-details">
      <div><dt>{t('Клиент')}</dt><dd>{order.name}</dd>{order.phone&&<dd><a href={'tel:'+order.phone.replace(/[^+\d]/g,'')}><Phone size={14} aria-hidden="true"/>{order.phone}</a></dd>}</div>
      {(order.address||map)&&<div><dt>{t('Адрес доставки')}</dt>{order.address&&<dd>{order.address}</dd>}
        {map&&<dd><a className="text-link" href={map} target="_blank" rel="noreferrer"><MapPin size={15} aria-hidden="true"/>{t('Открыть в Google Картах')}</a></dd>}
      </div>}
    </dl>
    {order.items.length?<ul className="admin-order-items">{order.items.map(item=>{
      const product=products.find(product=>product.id===item.id);
      return <li key={item.id}>
        <span className="admin-thumb">{product?<Preview product={product} decorative/>:<Package size={17} aria-hidden="true"/>}</span>
        <span>{t(item.name)}</span><small>× {item.quantity}</small>
      </li>;
    })}</ul>:<p className="admin-description">{order.description}</p>}
    {order.total!=null&&<div className="admin-order-total"><span>{t('Итого')}</span><strong>{money(order.total,locale)}</strong></div>}
    <form action={changeOrderStatus} className="admin-status">
      <input type="hidden" name="id" value={basename(path,'.json')}/>
      <label><span>{t('Статус заказа')}</span><span className="admin-status-field"><select name="status" defaultValue={status}>
        {Object.entries(statuses).map(([value,label])=><option key={value} value={value}>{t(label)}</option>)}
      </select><ChevronDown size={16} aria-hidden="true"/></span></label>
      <button className="primary">{t('Обновить статус')}</button>
    </form>
  </article>;
}

function ReviewCard({review,product,media,t,date}){
  return <article className="surface admin-review">
    <header className="admin-record-header">
      <div className="admin-review-product">
        {product&&<span className="admin-thumb"><Preview product={product} decorative/></span>}
        <div><h3>{product?t(product.name):review.product_id}</h3><small>{review.name} · <time dateTime={review.created_at}>{date.format(new Date(review.created_at))}</time></small></div>
      </div>
      <span className="admin-rating" aria-label={t('Оценка')+' '+review.rating+' / 5'}><Star size={16} aria-hidden="true"/>{review.rating} / 5</span>
    </header>
    <blockquote>{review.body}</blockquote>
    {media.length>0&&<div className="admin-review-media">{media.map(item=>{
      const source='/api/review-media/'+item.id;
      return item.mime.startsWith('video/')?<video key={item.id} src={source} controls preload="metadata" aria-label={t('Видео отзыва')}/>
        :<a key={item.id} href={source} target="_blank" rel="noreferrer"><img src={source} alt={t('Фото отзыва')} loading="lazy"/></a>;
    })}</div>}
    <Disclosure label={t('Удаление отзыва')}><form action={deleteReview} className="admin-review-delete">
      <input type="hidden" name="product" value={review.product_id}/><input type="hidden" name="user" value={review.user_id}/>
      <button className="secondary danger-action">{t('Удалить отзыв и вложения')}</button>
    </form></Disclosure>
  </article>;
}

export default async function Admin({searchParams}){
  const user=await currentUser();
  if(user?.role!=='admin')redirect('/profile');
  const [{locale,t},{tab:requested,error}]=await Promise.all([getLocale(),searchParams]);
  const tab=Object.hasOwn(adminTabs,requested)?requested:'dashboard';
  const date=siteDateFormatter(locale,{dateStyle:'short',timeStyle:'short'});
  const products=tab==='messages'||tab==='dashboard'?[]:await getProducts({includeHidden:true,includeDeleted:tab!=='products'});
  const records=tab==='dashboard'||tab==='orders'?await readOrders():[];
  const orders=records.filter(({order})=>order.kind!=='support').sort((a,b)=>b.order.date.localeCompare(a.order.date));
  if(tab==='dashboard'||tab==='messages')await importTicketHistory();
  const threads=tab==='dashboard'||tab==='messages'?await conversations():[];
  const reviews=tab==='reviews'?await dbAll('SELECT reviews.*, users.name FROM reviews JOIN users ON users.id=reviews.user_id ORDER BY created_at DESC'):[];
  const reviewMedia=tab==='reviews'?await dbAll('SELECT id,product_id,user_id,mime FROM review_media ORDER BY rowid'):[];
  const completed=orders.filter(({order})=>order.status==='completed');
  const metrics=tab==='dashboard'?[
    ['orders','Новые заказы',orders.filter(({order})=>!order.status||order.status==='pending').length],
    ['messages','Открытые диалоги',threads.filter(thread=>!thread.closed).length],
    ['orders','Сумма полученных заказов',money(completed.reduce((sum,{order})=>sum+(order.total||0),0),locale)],
  ]:[];

  return <section className={tab==='messages'?'admin-area admin-messenger':'admin-area'}>
    <AdminTabs tab={tab}/>
    <div className="admin-content">
      <header className="admin-section-heading"><h1>{t(tab==='dashboard'?'Админ-панель':adminTabs[tab])}</h1></header>
      <AdminSavedNotice/>
      {error&&<p className="admin-feedback" role="alert">{t(error==='delete'?'Не удалось удалить товар.':error==='photo'?'Выберите JPG, PNG или WebP размером до 5 МБ.':error==='product'?'Проверьте поля товара. Для нового товара нужны уникальный код и фото.':'Не удалось обновить статус заказа.' )}</p>}
      {tab==='dashboard'&&<div className="admin-dashboard">
        <section aria-labelledby="admin-overview">
          <h2 id="admin-overview">{t('Сводка магазина')}</h2>
          <div className="admin-metrics">{metrics.map(([key,label,value])=>
            <Link href={'/admin?tab='+key} key={label} className="surface admin-metric">
              <span>{t(label)}</span><ArrowUpRight size={17} aria-hidden="true"/><strong>{value}</strong>
            </Link>)}</div>
        </section>
        <section className="surface admin-recent" aria-labelledby="admin-recent-orders">
          <header><h2 id="admin-recent-orders">{t('Последние заказы')}</h2><Link href="/admin?tab=orders" className="text-link">{t('Все заказы')}</Link></header>
          {orders.length?<ul>{orders.slice(0,5).map(({path,order})=>{
            const status=Object.hasOwn(statuses,order.status)?order.status:'pending';
            return <li key={path}><Link href={'/admin?tab=orders#order-'+order.number}>
              <span><strong>№ {order.number}</strong><small>{order.name} · {date.format(new Date(order.date))}</small></span>
              <span className="admin-status-tag" data-status={status}>{t(statuses[status])}</span>
            </Link></li>;
          })}</ul>:<p>{t('Заказов пока нет')}</p>}
        </section>
      </div>}
      {tab==='orders'&&<div className="admin-records">
        {!orders.length&&<EmptyState inline icon={Package} title={t('Заказов пока нет')}/>}
        {orders.map(entry=><OrderCard key={entry.path} entry={entry} products={products} t={t} locale={locale} date={date}/>)}
      </div>}
      {tab==='products'&&<div className="admin-records admin-products">
        <Disclosure className="surface admin-new-product" key={error||'new-product'} initiallyOpen={error==='product'||error==='photo'} label={<><Plus size={19} aria-hidden="true"/>{t('Добавить товар')}</>}><ProductForm t={t}/></Disclosure>
        {products.map(product=><Disclosure key={product.id} className="surface admin-product" label={<>
          <span className="admin-thumb"><Preview product={product} decorative/></span>
          <span className="admin-product-copy"><strong>{t(product.name)}</strong><small>{t(categories[product.category])}</small></span>
          <span className="admin-product-price">{product.hidden?t('Скрыт'):money(salePrice(product),locale)}{!product.hidden&&product.discount>0&&<small>−{product.discount}%</small>}</span>
        </>}>
          <ProductForm product={product} t={t}/>
          <details className="admin-product-delete">
            <summary>{t('Удалить товар')}</summary>
            <form action={deleteProduct}>
              <input type="hidden" name="id" value={product.id}/>
              <p>{t('Товар исчезнет из каталога. Прошлые заказы сохранятся.')}</p>
              <button className="secondary danger-action">{t('Подтвердить удаление')}</button>
            </form>
          </details>
        </Disclosure>)}
      </div>}
      {tab==='messages'&&<SupportInbox threads={threads}/>}
      {tab==='reviews'&&<div className="admin-records">
        {!reviews.length&&<EmptyState inline icon={Star} title={t('Отзывов пока нет.')}/>}
        {reviews.map(review=><ReviewCard key={review.product_id+':'+review.user_id} review={review}
          product={products.find(product=>product.id===review.product_id)}
          media={reviewMedia.filter(item=>item.product_id===review.product_id&&item.user_id===review.user_id)} t={t} date={date}/>)}
      </div>}
    </div>
  </section>;
}

