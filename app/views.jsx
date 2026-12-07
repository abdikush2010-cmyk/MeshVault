'use client';
import { useLocale } from "./locale";
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Box, Check, CheckCircle2, ChevronDown, Package, Ruler, Search, ShoppingBag, ArrowDownUp, Trash2 } from 'lucide-react';
import { categories, money, deliveryCost, matchesQuery, salePrice } from './catalog';
import { validPhone } from './contact';
import { EmptyState as Empty } from './empty-state';
import { DeliveryPoint } from './delivery-point';
import { Disclosure } from './disclosure';
import { LoadingFrame } from './loading-frame';
import { Preview, useShop } from './shop';
import { reduceMotion, Reveal, transitionToProduct } from './motion';

function Heading({title,children}){return <div className="page-heading"><h1>{title}</h1>{children&&<p>{children}</p>}</div>}

function ProductPrice({product,className}){
  const {locale}=useLocale();
  const price=salePrice(product);
  return <span className="product-pricing">
    <strong className={className}>{money(price,locale)}</strong>
    {price<product.price&&<del>{money(product.price,locale)}</del>}
  </span>;
}

function Card({product:p}){
  const router=useRouter();
  const photo=useRef(null);
  const href='/catalog/'+p.id;
  const {locale,t}=useLocale();
  return <article className="product-card" data-product-id={p.id}>
    <Link href={href} className="product-card-link" onNavigate={event=>{
      if(transitionToProduct({source:photo.current,href,navigate:()=>router.push(href,{scroll:false})}))event.preventDefault();
    }}>
      <div ref={photo} className="product-media"><Preview product={p} decorative/></div>
      <div className="product-copy">
        <h2>{t(p.name)}</h2>
        <ProductPrice product={p} className="product-price"/>
      </div>
    </Link>
  </article>;
}

export function Catalog({initialCategory=0,query:initialQuery=""}){
  const {locale,t}=useLocale();
  const router=useRouter();
  const [sort,setSort]=useState('');
  const grid=useRef(null);
  const previousPositions=useRef(null);
  const results=useRef(null);
  const previousCategory=useRef(initialCategory);

  useLayoutEffect(()=>{
    const changed=previousCategory.current!==initialCategory;
    previousCategory.current=initialCategory;
    if(!changed||reduceMotion()||!results.current)return;
    const animation=results.current.animate([{opacity:.65},{opacity:1}],
      {duration:200,easing:'ease-out'});
    return ()=>animation.cancel();
  },[initialCategory]);

  const [query,setQuery]=useState(initialQuery);
  const gridAnimations=useRef([]);

  function captureGrid(){
    if(reduceMotion())return;
    previousPositions.current=new Map(
      Array.from(grid.current?.children??[],card=>[card.dataset.productId,{
        rect:card.getBoundingClientRect(),
        opacity:Number(getComputedStyle(card).opacity),
      }])
    );
  }

  function sortProducts(event){
    captureGrid();
    setSort(event.target.value);
  }

  function searchProducts(event){
    captureGrid();
    setQuery(event.target.value);
  }

  useLayoutEffect(()=>{
    const previous=previousPositions.current;
    previousPositions.current=null;
    const running=gridAnimations.current;
    gridAnimations.current=[];
    for(const animation of running)animation.cancel();
    if(!previous||reduceMotion())return;
    const animate=(element,keyframes,duration)=>gridAnimations.current.push(element.animate(keyframes,{
      duration,easing:'cubic-bezier(.22,1,.36,1)',
    }));
    if(!grid.current){
      if(results.current)animate(results.current,[{opacity:.5},{opacity:1}],200);
      return;
    }
    for(const card of grid.current.children){
      const from=previous.get(card.dataset.productId);
      if(!from){
        animate(card,[{opacity:0},{opacity:1}],240);
        continue;
      }
      const to=card.getBoundingClientRect();
      const x=from.rect.left-to.left,y=from.rect.top-to.top;
      if(x||y||from.opacity<1)animate(card,[
        {transform:'translate('+x+'px,'+y+'px)',opacity:from.opacity},
        {transform:'translate(0,0)',opacity:1},
      ],250);
    }
  },[sort,query,initialCategory]);
  const {products}=useShop();
  const entries=products.filter(p=>(!initialCategory||p.category===initialCategory)&&matchesQuery(p,query,locale));
  if(sort)entries.sort((a,b)=>sort==='asc'?salePrice(a)-salePrice(b):salePrice(b)-salePrice(a));
  function reset(){captureGrid();setSort('');setQuery('');if(initialCategory||initialQuery)router.replace('/catalog',{scroll:false});}

  return <>
    <h1 className="visually-hidden">{t("Каталог 3D-печати")}</h1>
    <div className="catalog-toolbar">
      <label className="search catalog-search">
        <Search size={18} aria-hidden="true"/>
        <input type="search" aria-label={t("Поиск по каталогу")} placeholder={t("Поиск по каталогу")} maxLength={100} value={query} onChange={searchProducts}/>
      </label>
      <label className="sort"><ArrowDownUp size={16} aria-hidden="true"/><select aria-label={t("Сортировка")} value={sort} onChange={sortProducts}><option value="">{t("Сортировка")}</option><option value="asc">{t("Сначала дешевле")}</option><option value="desc">{t("Сначала дороже")}</option></select><ChevronDown size={15} aria-hidden="true"/></label></div>
    <div ref={results}>{entries.length?<div className="product-grid catalog-grid" ref={grid}>{entries.map(p=><Card key={p.id} product={p}/>)}</div>:<Empty icon={Search} title={t("Модели не найдены")}><button className="secondary" onClick={reset}>{t("Показать все модели")}</button></Empty>}</div>
  </>;
}

function PurchaseDock({children,checkout=false}){
  return createPortal(<div className={checkout?"purchase-dock checkout-dock":"purchase-dock"}>{children}</div>,document.body);
}

export function Product({product:p,reviews}){
  const {locale,t}=useLocale();

  const {products,cart,add,ready}=useShop();
  const action=cart[p.id]
    ?<Link className="purchase-action purchase-added" href="/cart"><Check size={19}/>{t('Уже в корзине')}</Link>
    :<button type="button" className="purchase-action" onClick={()=>add(p)}><ShoppingBag size={19}/>{t('В корзину')}</button>;
  return <>
    <div className="product-layout" data-product-route={'/catalog/'+p.id}><div className="detail-image" style={{backgroundColor:p.color}}><Preview product={p}/></div>
      <div className="surface detail-copy"><div className="meta">{t(categories[p.category])}</div><Heading title={t(p.name)}/><p>{t(p.description)}</p>
        <dl className="specs"><div><dt><Ruler size={18}/> {t("Размер")}</dt><dd>{locale==='ru'?p.size:p.size.replace('мм','mm')}</dd></div></dl>
        <div className="detail-purchase">
          <ProductPrice product={p} className="detail-price"/>
          {ready&&<div className="purchase-inline">{action}</div>}
        </div>
      </div></div>
    {ready&&<PurchaseDock>{action}</PurchaseDock>}
    <Reveal>{reviews}</Reveal>
    <Reveal><h2 className="subheading">{t("Другие модели")}</h2><div className="product-grid related-grid">{products.filter(item=>item.id!==p.id).slice(0,3).map(item=><Card key={item.id} product={item}/>)}</div></Reveal>
  </>;
}

function useSelection(){
  const shop=useShop();
  const items=shop.products.filter(({id})=>shop.cart[id]);
  const subtotal=items.reduce((sum,p)=>sum+salePrice(p)*shop.cart[p.id],0);
  return {...shop,items,subtotal};
}

export function Cart(){
  const {locale,t}=useLocale();
  const {items,subtotal,cart,change,ready}=useSelection();
  const checkoutAction=<Link href="/checkout" className="purchase-action">{t('Оформить заказ')}<ArrowRight size={19}/></Link>;
  return <section className="basket-page">
    <Heading title={t('Корзина')}/>
    {!ready ? <LoadingFrame label={t('Открываем корзину…')}/> : !items.length ?
      <Empty icon={ShoppingBag} title={t('Корзина пуста')}><Link href="/catalog" className="primary">{t('Перейти в каталог')}</Link></Empty> :
      <><div className="split basket-layout">
        <ul className="basket-list">{items.map(p=>{
          const quantity=cart[p.id];
          return <li className="basket-item" key={p.id}>
            <Link href={'/catalog/'+p.id} className="basket-photo" aria-label={t(p.name)}><Preview product={p} decorative/></Link>
            <div className="basket-item-info">
              <Link href={'/catalog/'+p.id} className="basket-title">{t(p.name)}</Link>
              <small>{money(salePrice(p),locale)}{t(' / шт.')}</small>
            </div>
            <button className="basket-remove" aria-label={t('Удалить: ')+t(p.name)} onClick={()=>change(p.id,-quantity)}><Trash2 size={17}/></button>
            <div className="quantity basket-quantity">
              <button aria-label={t('Уменьшить: ')+t(p.name)} disabled={quantity===1} onClick={()=>change(p.id,-1)}>−</button>
              <span className="quantity-value" key={quantity}>{quantity}</span>
              <button aria-label={t('Увеличить: ')+t(p.name)} disabled={quantity>=20} onClick={()=>change(p.id,1)}>+</button>
            </div>
            <strong className="basket-item-total amount-change" key={quantity}>{money(salePrice(p)*quantity,locale)}</strong>
          </li>;
        })}</ul>
        <aside className="surface basket-summary">
          <h2><span className="basket-summary-icon"><ShoppingBag size={20} aria-hidden="true"/></span>{t('Итого за товары')}</h2>
          <strong className="basket-total amount-change" key={subtotal}>{money(subtotal,locale)}</strong>
          <div className="purchase-inline">{checkoutAction}</div>
        </aside>
      </div><PurchaseDock checkout>{checkoutAction}</PurchaseDock></>}
  </section>;
}


export function OrderForm({custom=false,support=false,contact,history}){
  const {locale,t}=useLocale();
  const {items,subtotal,cart,clear,ready}=useSelection();
  const router=useRouter();
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const [confirmation,setConfirmation]=useState(null);
  const requestId=useRef(null);
  const pending=useRef(false);
  const hasPhone=Boolean(contact&&validPhone(contact.phone));
  const shipping=deliveryCost('courier',subtotal);
  async function submit(event){
    event.preventDefault();
    if(pending.current)return;
    pending.current=true;setBusy(true);setError('');
    const fields=Object.fromEntries(new FormData(event.currentTarget));
    try{
      requestId.current??=crypto.randomUUID();
      const response=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...fields,kind:support?'support':custom?'custom':'catalog',requestId:requestId.current,items:items.map(({id})=>({id,quantity:cart[id]}))})});
      const result=await response.json();
      if(!response.ok){setError(result.error||"Не удалось отправить заявку.");return;}
      setConfirmation(result);
      if(!custom)clear();
      if(support)router.refresh();
    }catch{setError("Не удалось отправить заявку. Повторите попытку.");}
    finally{pending.current=false;setBusy(false);}
  }
  const submitOrder=<button type="submit" form="checkout-order" className="purchase-action" disabled={busy}>
    {busy?t("Отправляем…"):t("Отправить заявку")}<ArrowRight size={17}/>
  </button>;
  const confirmationCard=confirmation&&<Empty icon={CheckCircle2} title={t("Заявка принята")}><p>{t("Номер заявки ")}<strong>{confirmation.number}</strong>{!support&&t(". Свяжемся по указанному телефону.")}</p><Link className="primary" href="/catalog">{t("В каталог")}</Link></Empty>;
  if(confirmation&&!support)return confirmationCard;
  if(!custom&&!ready)return <LoadingFrame label={t("Загружаем заказ…")} variant="checkout"/>;
  if(!custom&&!items.length)return <section className="basket-page"><Heading title={t("Оформление заказа")}/><Empty icon={Package} title={t("Добавьте товары для оформления")}><Link href="/catalog" className="primary">{t("В каталог")}</Link></Empty></section>;

  return <>
    <Heading title={support?t("Поддержка"):custom?t("Печать на заказ"):t("Оформление заказа")}>{support?t("Напишите нам, если нужна помощь с товаром или заказом"):custom?t("Опишите задачу, чтобы мы могли рассчитать стоимость"):t("Доставка")}</Heading>
    <div className={support?"split support-layout":"split"}><div className="request-column">{confirmationCard||<form id={custom?undefined:"checkout-order"} className="surface order-form" onSubmit={submit}><h2>{support?t("Обращение"):custom?t("Контакты и проект"):t("Контактные данные")}</h2>
      {hasPhone?<dl className="checkout-contact">
        <div><dt>{t('Имя')}</dt><dd>{contact.name}</dd></div>
        <div><dt>{t('Телефон')}</dt><dd>{contact.phone}</dd></div>
      </dl>:<p><Link className="text-link" href={contact?'/profile#profile-contact':'/profile'}>{t(contact?'Добавьте телефон в профиле.':'Войдите в профиль.')}</Link></p>}
      {hasPhone&&(custom
        ? <label>{support?t("Ваш вопрос"):t("Описание проекта")}<textarea name="description" rows={6} required minLength={10} maxLength={1200} placeholder={support?t("Опишите вопрос и укажите номер заказа, если он есть"):t("Деталь, размеры, количество, ссылка на STL или 3MF")}/></label>
        : <DeliveryPoint/>)}
      {error&&<p className="error" role="alert">{t(error)}</p>}
      {hasPhone&&(custom?<button className="primary" disabled={busy}>{busy?t("Отправляем…"):t("Отправить заявку")}<ArrowRight size={17}/></button>
        :<PurchaseDock>{submitOrder}</PurchaseDock>)}
    </form>}{history}</div>
    <aside className="surface summary">{support?<><h2>FAQ</h2>
      <Disclosure className="faq-item" label={t("Сколько стоит доставка?")}><p>{t("Доставка по Ташкенту стоит 30 000 сум. При заказе от 500 000 сум доставка бесплатна.")}</p></Disclosure>
      <Disclosure className="faq-item" label={t("Где посмотреть статус заказа?")}><p>{t("Статус заказа доступен в профиле в разделе «Мои заказы».")}</p></Disclosure>
      <Disclosure className="faq-item" label={t("Где появится ответ поддержки?")}><p>{t("Ответ появится в разделе «Мои обращения» на этой странице. Там же можно продолжить переписку.")}</p></Disclosure></>:custom?<><Box size={22}/><h2>{t("Что указать в заявке")}</h2><p>{t("Размеры, количество и назначение детали. Если модель готова, добавьте ссылку на STL или 3MF.")}</p></>:<><h2>{t("Ваш заказ")}</h2>{items.map(p=><div className="between" key={p.id}><span>{t(p.name)} × {cart[p.id]}</span><b>{money(salePrice(p)*cart[p.id],locale)}</b></div>)}<div className="between"><span>{t("Доставка")}</span><b>{shipping?money(shipping,locale):t("Бесплатно")}</b></div><div className="between summary-total"><strong>{t("Итого")}</strong><strong>{money(subtotal+shipping,locale)}</strong></div>{hasPhone&&<div className="purchase-inline">{submitOrder}</div>}</>}</aside></div>
  </>;
}































