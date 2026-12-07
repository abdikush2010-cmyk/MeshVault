'use client';
import { useEffect, useRef } from 'react';

export const reduceMotion=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let catalogVisit;

function waitForPhoto(selector,prepare){
  let stop;
  const found=new Promise(resolve=>{
    function finish(photo){
      observer.disconnect();
      clearTimeout(timer);
      resolve(photo);
    }
    function find(){
      const photo=document.querySelector(selector);
      if(!photo)return;
      prepare(photo);
      finish(photo);
    }
    const observer=new MutationObserver(find);
    observer.observe(document.body,{childList:true,subtree:true});
    const timer=setTimeout(()=>finish(null),650);
    stop=()=>finish(null);
    find();
  });
  return {found,stop};
}

function crossfadePhoto({source,selector,prepare,navigate}){
  const root=document.documentElement;
  if(!source||!document.startViewTransition||reduceMotion()||root.hasAttribute('data-product-transition'))return false;
  let destination;
  root.dataset.productTransition='';
  source.style.viewTransitionName='product-photo';

  const transition=document.startViewTransition(async()=>{
    const wait=waitForPhoto(selector,photo=>{
      prepare(photo);
      photo.style.viewTransitionName='product-photo';
    });
    try{
      navigate();
      destination=await wait.found;
      if(!destination)transition.skipTransition();
    }finally{wait.stop();}
  });
  const cleanup=()=>{
    delete root.dataset.productTransition;
    source.style.removeProperty('view-transition-name');
    destination?.style.removeProperty('view-transition-name');
  };
  transition.finished.then(cleanup,cleanup);
  return true;
}

export function transitionToProduct({source,href,navigate}){
  if(location.pathname==='/catalog'){
    catalogVisit={product:href,href:location.pathname+location.search,top:window.scrollY};
  }
  return crossfadePhoto({
    source,selector:'[data-product-route="'+href+'"] .detail-image',navigate,
    prepare:()=>window.scrollTo({top:0,behavior:'instant'}),
  });
}

export function returnFromProduct({path,navigate}){
  const visit=catalogVisit?.product===path?catalogVisit:null;
  const href=visit?.href||'/catalog';
  const source=document.querySelector('.product-content .detail-image');
  const selector='.catalog-content [data-product-id="'+CSS.escape(path.slice('/catalog/'.length))+'"] .product-media';
  const prepare=photo=>{
    window.scrollTo({top:visit?.top||0,behavior:'instant'});
    const box=photo.getBoundingClientRect();
    const header=document.querySelector('.topbar')?.getBoundingClientRect().bottom||0;
    if(box.bottom<=header||box.top>=window.innerHeight){
      const top=window.scrollY+box.top-header-Math.max(0,(window.innerHeight-header-box.height)/2);
      window.scrollTo({top,behavior:'instant'});
    }
  };
  const move=()=>navigate(href,{scroll:false});
  if(crossfadePhoto({source,selector,prepare,navigate:move}))return;
  if(visit){
    waitForPhoto(selector,prepare);
    move();
  }else navigate(href);
}
export function Reveal({children,className}){
  const element=useRef(null);
  useEffect(()=>{
    const node=element.current;
    if(!node||reduceMotion()||!('IntersectionObserver' in window))return;
    if(node.getBoundingClientRect().top<window.innerHeight)return;
    const observer=new IntersectionObserver(entries=>{
      if(!entries[0].isIntersecting)return;
      node.animate([{opacity:.65},{opacity:1}],
        {duration:440,easing:'cubic-bezier(.22,1,.36,1)'});
      observer.disconnect();
    },{threshold:.08});
    observer.observe(node);
    return ()=>observer.disconnect();
  },[]);
  return <div className={className} ref={element}>{children}</div>;
}




