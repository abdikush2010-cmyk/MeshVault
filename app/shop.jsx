'use client';
import { useLocale } from './locale';
import { languages } from './translations';
import { returnFromProduct } from './motion';

import Link from 'next/link';
import { usePathname, useSearchParams, useRouter } from 'next/navigation';
import { Suspense, createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, Box, CheckCircle2, ChevronDown, House, Monitor, MessageCircle, LayoutGrid, ShoppingBag, UserRound } from 'lucide-react';
import { products as baseProducts, categories, categorySlugs } from './catalog';

const Shop = createContext(null);
export const useShop = () => useContext(Shop);

const navigation = [
  ['/catalog','Каталог',LayoutGrid],
  ['/cart','Корзина',ShoppingBag],
  ['/profile','Профиль',UserRound],
];

function SupportLink({active,unread}){
  const {t}=useLocale();
  return <Link href="/support" className="support-button" aria-label={t("Поддержка")+(unread?' · '+t('Непрочитанные сообщения')+' '+unread:'')} aria-current={active?'page':undefined}>
    <span className="dock-icon"><MessageCircle size={22}/>
    {unread>0&&<b className="dock-count" key={unread} aria-hidden="true">{unread>9?'9+':unread}</b>}</span>
  </Link>;
}

function Brand({onNavigate}){return <Link href="/catalog" className="brand" onNavigate={onNavigate}><span className="wordmark">Mesh<span>Vault</span></span></Link>}

const categoryIcons=[LayoutGrid,House,Monitor,Box];

export function NavigationStrip({active,label,children}){
  const {locale}=useLocale();
  const strip=useRef(null);
  const track=useRef(null);

  useLayoutEffect(()=>{
    const row=track.current;
    const tab=row.querySelector('[aria-current="page"]');
    const scroller=strip.current;
    function measure(){
      row.style.setProperty('--tab-left',tab.offsetLeft+'px');
      row.style.setProperty('--tab-width',tab.offsetWidth+'px');
      row.dataset.measured='';
    }
    measure();
    const edge=scroller.scrollLeft;
    const end=edge+scroller.clientWidth;
    if(tab.offsetLeft<edge||tab.offsetLeft+tab.offsetWidth>end){
      scroller.scrollTo({left:tab.offsetLeft+(tab.offsetWidth-scroller.clientWidth)/2,
        behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }
    const observer=new ResizeObserver(measure);
    observer.observe(row);
    for(const link of row.querySelectorAll('a'))observer.observe(link);
    return ()=>observer.disconnect();
  },[active,locale]);

  return <nav ref={strip} className="category-strip" aria-label={label}>
    <div ref={track} className="category-track">{children}<span className="category-indicator" aria-hidden="true"/></div>
  </nav>;
}

function CatalogNavigation(){
  const {t}=useLocale();
  const params=useSearchParams();
  const current=Math.max(0,categorySlugs.indexOf(params.get('category')));

  return <NavigationStrip active={current} label={t("Категории каталога")}>
      {categories.map((label,index)=>{
        const next=new URLSearchParams(params.toString());
        if(index)next.set('category',categorySlugs[index]);
        else next.delete('category');
        const query=next.toString();
        const Icon=categoryIcons[index];
        return <Link key={label} href={query?'/catalog?'+query:'/catalog'} scroll={false} aria-current={current===index?'page':undefined}><Icon size={17} aria-hidden="true"/>{t(label)}</Link>;
      })}
  </NavigationStrip>;
}

function LanguageSelect(){
  const {locale,t}=useLocale();
  const router=useRouter();
  return <span className="language-picker"><select className="language-select" aria-label={t('Язык')} value={locale} onChange={event=>{
    document.cookie='meshvault_locale='+event.target.value+'; Path=/; Max-Age=31536000; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');
    router.refresh();
  }}>
    {Object.entries(languages).map(([code,name])=><option key={code} value={code} lang={code} aria-label={name}>{code.toUpperCase()}</option>)}
  </select><ChevronDown size={13} aria-hidden="true"/></span>;
}

export function ShopShell({children,products,accountId}){
  const {locale,t}=useLocale();
  const path = usePathname();
  const router=useRouter();
  useEffect(()=>{
    if(typeof navigator.vibrate!=='function')return;
    function vibrateOnTap(event){
      if(event.pointerType!=='touch'&&!event.sourceCapabilities?.firesTouchEvents)return;
      const control=event.target instanceof Element&&event.target.closest('button, a[href], select, summary, [role="button"]');
      if(!control||control.matches(':disabled, [aria-disabled="true"]'))return;
      navigator.vibrate(12);
    }
    document.addEventListener('click',vibrateOnTap);
    return ()=>document.removeEventListener('click',vibrateOnTap);
  },[]);

  const isProduct = path.startsWith('/catalog/');
  const isCheckout = path==='/checkout';
  const isSupport = path==='/support';
  const isAdmin = path==='/admin';
  const supportReturn=useRef('/catalog');
  useEffect(()=>{
    if(!isSupport)supportReturn.current=path;
  },[path,isSupport]);
  const [cart,setCart] = useState({});
  const [ready,setReady] = useState(false);
  const [unread,setUnread]=useState(0);
  useEffect(()=>{
    if(!accountId)return;
    let request;
    async function sync(){
      if(document.hidden)return;
      request?.abort();
      const controller=new AbortController();
      request=controller;
      try{
        const response=await fetch('/api/support',{signal:controller.signal,cache:'no-store'});
        if(response.status===401&&!controller.signal.aborted)setUnread(0);
        if(response.ok){
          const {unread}=await response.json();
          if(!controller.signal.aborted)setUnread(unread);
        }
      }catch{}
    }
    sync();
    const timer=setInterval(sync,4000);
    window.addEventListener('support-read',sync);
    document.addEventListener('visibilitychange',sync);
    return ()=>{
      request?.abort();
      clearInterval(timer);
      window.removeEventListener('support-read',sync);
      document.removeEventListener('visibilitychange',sync);
    };
  },[path,accountId]);
  const [notice,setNotice] = useState(null);
  const [noticeLeaving,setNoticeLeaving] = useState(false);
  useEffect(()=>{
    try {
      const state = JSON.parse(localStorage.getItem('meshvault:v1') || '{}');
      setCart(Object.fromEntries(products.flatMap(({id})=>Number.isInteger(state.cart?.[id])&&state.cart[id]>0&&state.cart[id]<=20?[[id,state.cart[id]]]:[])));
    } catch {}
    setReady(true);
  },[]);
  useEffect(()=>{
    if(ready){try {localStorage.setItem('meshvault:v1',JSON.stringify({cart}));} catch {}}
  },[cart,ready]);
  useEffect(()=>{
    if(!notice)return;
    const fade=setTimeout(()=>setNoticeLeaving(true),2200);
    const remove=setTimeout(()=>setNotice(null),2420);
    return ()=>{clearTimeout(fade);clearTimeout(remove);};
  },[notice]);
  const count=Object.values(cart).reduce((sum,q)=>sum+q,0);
  const cartHasItems=path==='/cart'&&ready&&products.some(({id})=>cart[id]);
  const countLabel=count>9?'9+':count;
  function change(id,delta){
    setCart(current=>{
      const next={...current};
      const quantity=Math.min(20,(next[id]||0)+delta);
      if(quantity>0) next[id]=quantity; else delete next[id];
      return next;
    });
  }
  function notify(text){
    setNoticeLeaving(false);
    setNotice({text});
  }
  function add(product){
    if(cart[product.id])return;
    setCart(current=>current[product.id]?current:{...current,[product.id]:1});
    notify(t('Добавлено в корзину')+': '+t(product.name));
  }
  function active(href){return path===href||path.startsWith(href+'/')||(href==='/cart'&&path==='/checkout');}

  const activeTab=navigation.findIndex(([href])=>active(href));
  function navigateBack(event){
    if(!isProduct)return;
    event.preventDefault();
    returnFromProduct({path,navigate:(href,options)=>router.push(href,options)});
  }
  return <Shop.Provider value={{products,cart,ready,change,add,notify,clear:()=>setCart({})}}>
    <div className={isAdmin?"workspace workspace-admin":isSupport?"workspace workspace-chat":(isProduct||isCheckout)?"workspace workspace-with-buy":cartHasItems?"workspace workspace-with-buy workspace-with-stacked-docks":"workspace workspace-with-dock"}>
      <header className="topbar"><div className="topbar-inner">
        {isAdmin?<Link href="/profile" className="header-back"><ArrowLeft size={17}/>{t('Профиль')}</Link>:isSupport?<Link href={supportReturn.current} className="header-back"><ArrowLeft size={17}/>{t('Назад')}</Link>:path!=='/catalog'&&<Link href={isCheckout?"/cart":"/catalog"} onNavigate={navigateBack} className={isProduct||isCheckout?"header-back":"header-back desktop-back"}><ArrowLeft size={17}/>{t(isCheckout?(locale==='ru'?'В корзину':'Назад в корзину'):'Каталог')}</Link>}
        <Brand onNavigate={navigateBack}/>
        <div className="topbar-end"><LanguageSelect/>{!isAdmin&&<div className="desktop-actions">
          <Link className="header-icon" href="/cart" aria-label={t('Корзина, товаров: ')+count} aria-current={active('/cart')?'page':undefined}><ShoppingBag size={20}/>{count>0&&<b aria-hidden="true">{countLabel}</b>}</Link>
          <Link className="header-icon" href="/profile" aria-label={t("Мой профиль")} aria-current={active('/profile')?'page':undefined}><UserRound size={20}/></Link>
          <SupportLink active={active('/support')} unread={accountId?unread:0}/>
        </div>}
        </div>{!isProduct&&!isSupport&&!isCheckout&&!isAdmin&&<div className="mobile-dock"><nav className="shop-nav" data-selected={activeTab>=0} style={{"--dock-index":Math.max(0,activeTab)}} aria-label={t("Разделы магазина")}>
          {navigation.map(([href,label,Icon])=><Link href={href} key={href} aria-label={href==='/cart' ? t('Корзина, товаров: ')+count : undefined} aria-current={active(href)?'page':undefined}><span className="dock-icon"><Icon size={19}/>{href==='/cart'&&count>0&&<b key={count} className="dock-count" aria-hidden="true">{countLabel}</b>}</span><span>{t(label)}</span></Link>)}
        </nav><SupportLink active={active('/support')} unread={accountId?unread:0}/></div>}
      </div>{path==='/catalog'&&<Suspense><CatalogNavigation/></Suspense>}</header>
      <main className={path==='/catalog'?'content catalog-content':isProduct?'content product-content':isSupport?'content support-screen':'content'} key={path}>{children}</main>
    </div>
    {notice&&<div className="toast" data-leaving={noticeLeaving} role="status"><CheckCircle2 size={18}/>{notice.text}</div>}
  </Shop.Provider>;
}

export function Preview({product,className='',decorative=false}){
  const {t}=useLocale();
  const index=baseProducts.findIndex(item=>item.id===product.id);
  return <div role={decorative?undefined:"img"} aria-label={decorative?undefined:t(product.name)} aria-hidden={decorative||undefined} className={'preview '+className+(product.image||index<0?' preview-custom':'')} style={{backgroundColor:product.color,backgroundPosition:(index%3)*50+'% '+Math.floor(index/3)*100+'%'}}>
    {product.image&&<img src={product.image} alt="" loading="lazy" referrerPolicy="no-referrer"/>}
  </div>;
}




























