'use client';

import { ArrowLeft, ArrowUp, LoaderCircle, MessageCircle } from 'lucide-react';
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocale } from '../locale';
import { siteDateFormatter } from '../site-date';

const endpoint='/api/support';
const faq=[
  ['Сколько стоит доставка?','Доставка по Ташкенту стоит 30 000 сум. При заказе от 500 000 сум доставка бесплатна.'],
  ['Где посмотреть статус заказа?','Статус заказа доступен в профиле в разделе «Мои заказы».'],
  ['Где появится ответ поддержки?','Ответ появится в чате на этой странице.'],
];

export function SupportChat({customer,accountId,name,onBack}){
  const {locale,t}=useLocale();
  const [messages,setMessages]=useState([]);
  const [loaded,setLoaded]=useState(false);
  const [closed,setClosed]=useState(true);
  const [through,setThrough]=useState(0);
  const [faqMessages,setFaqMessages]=useState({through:0,items:[]});
  const [draft,setDraft]=useState('');
  const draftKey=accountId?'meshvault:support-draft:'+accountId:null;
  useEffect(()=>{
    if(!draftKey)return;
    try{setDraft((localStorage.getItem(draftKey)||'').slice(0,1200));}catch{}
  },[draftKey]);

  function updateDraft(value){
    setDraft(value);
    if(!draftKey)return;
    try{
      if(value)localStorage.setItem(draftKey,value);
      else localStorage.removeItem(draftKey);
    }catch{}
  }
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const [revision,refresh]=useState(0);
  const history=useRef(null);
  const [outgoing,setOutgoing]=useState(null);
  const initialMessageId=useRef(null);
  function sendOnEnter(event){
    if(event.key!=='Enter'||event.shiftKey||event.ctrlKey||event.altKey||event.metaKey||event.nativeEvent.isComposing)return;
    event.preventDefault();
    if(!event.repeat&&!busy&&draft.trim())event.currentTarget.form.requestSubmit();
  }
  const date=siteDateFormatter(locale,{dateStyle:'long'});
  const time=siteDateFormatter(locale,{timeStyle:'short'});

  useEffect(()=>{
    const controller=new AbortController();
    let running=false;
    async function sync(){
      if(running||document.hidden||controller.signal.aborted)return;
      running=true;
      try{
        const query=customer?'customer='+encodeURIComponent(customer):'chat';
        const response=await fetch(endpoint+'?'+query,{signal:controller.signal,cache:'no-store'});
        if(!response.ok)return;
        const data=await response.json();
        if(controller.signal.aborted)return;
        if(initialMessageId.current===null){
          initialMessageId.current=data.messages.reduce((latest,message)=>Math.max(latest,message.id),0);
        }
        setMessages(data.messages);
        setClosed(data.closed);
        setThrough(data.through);
        setLoaded(true);
        if(!customer&&data.unread&&!document.hidden){
          const through=data.messages.reduce((last,message)=>message.sender==='staff'?Math.max(last,message.id):last,0);
          if(through){
            const read=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({through}),signal:controller.signal});
            if(read.ok)window.dispatchEvent(new Event('support-read'));
          }
        }
      }catch{}finally{running=false;}
    }
    sync();
    const timer=setInterval(sync,4000);
    document.addEventListener('visibilitychange',sync);
    return ()=>{
      controller.abort();
      clearInterval(timer);
      document.removeEventListener('visibilitychange',sync);
    };
  },[customer,revision]);

  const localMessages=faqMessages.through===through?faqMessages.items:[];
  const pendingFaq=faqMessages.through===through?faqMessages.pending:null;
  useEffect(()=>{
    if(!pendingFaq)return;
    const timer=setTimeout(()=>{
      const reply={...pendingFaq,created_at:new Date().toISOString()};
      setFaqMessages(current=>current.pending===pendingFaq
        ?{through,items:[...current.items,reply]}:current);
    },900);
    return ()=>clearTimeout(timer);
  },[pendingFaq,through]);

  const visibleMessages=localMessages.length?[...messages,...localMessages].sort((a,b)=>a.created_at.localeCompare(b.created_at)):messages;
  const lastId=visibleMessages.at(-1)?.id;
  useEffect(()=>{
    const list=history.current;
    if(list)list.scrollTop=list.scrollHeight;
  },[lastId,pendingFaq,through]);

  useLayoutEffect(()=>{
    if(!outgoing||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const list=history.current;
    const bubble=list?.querySelector('[data-message-id="'+outgoing.id+'"]');
    if(!bubble)return;
    list.scrollTop=list.scrollHeight;
    const timing={duration:330,easing:'cubic-bezier(.2,.75,.25,1)'};
    const shifts=[];
    for(const [element,top] of outgoing.previousPositions){
      if(element.parentElement!==list)continue;
      const offset=top-element.getBoundingClientRect().top;
      if(Math.abs(offset)<1)continue;
      shifts.push(element.animate([
        {transform:'translateY('+offset+'px)'},
        {transform:'translateY(0)'},
      ],timing));
    }
    const destination=bubble.getBoundingClientRect();
    const text=bubble.querySelector('p').getBoundingClientRect();
    const floating=bubble.cloneNode(true);
    const color=getComputedStyle(bubble).backgroundColor;
    floating.setAttribute('aria-hidden','true');
    Object.assign(floating.style,{
      position:'fixed',inset:'auto',left:destination.left+'px',top:destination.top+'px',
      width:destination.width+'px',maxWidth:'none',margin:0,zIndex:20,pointerEvents:'none',
    });
    document.body.append(floating);
    bubble.style.visibility='hidden';
    const animation=floating.animate([
      {transform:'translate('+(outgoing.x-text.left)+'px,'+(outgoing.y-text.top)+'px)',backgroundColor:'transparent',opacity:.75},
      {backgroundColor:color,opacity:1,offset:.7},
      {transform:'translate(0,0)',backgroundColor:color,opacity:1},
    ],timing);
    const finish=()=>{
      floating.remove();
      bubble.style.visibility='';
    };
    animation.finished.then(finish,finish);
    return ()=>{
      animation.cancel();
      shifts.forEach(shift=>shift.cancel());
      finish();
    };
  },[outgoing]);

  function selectQuestion(question,answer){
    const selected={id:'faq-question',sender:'customer',body:t(question),created_at:new Date().toISOString()};
    const pending={id:'faq-answer',sender:'faq',body:t(answer)};
    setFaqMessages(current=>current.through===through&&current.items.length
      ?current:{through,items:[selected],pending});
  }

  async function close(){
    setBusy(true);
    setError('');
    try{
      const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'close',customer})});
      if(!response.ok){setError('Не удалось отправить запрос. Повторите попытку.');return;}
      const data=await response.json();
      setMessages(data.messages);
      setClosed(data.closed);
      setThrough(data.through);
      updateDraft('');
      refresh(value=>value+1);
    }catch{setError('Не удалось отправить запрос. Повторите попытку.');}
    finally{setBusy(false);}
  }

  async function submit(event){
    event.preventDefault();
    if(busy||!draft.trim())return;
    const input=event.currentTarget.querySelector('textarea');
    const inputRect=input.getBoundingClientRect();
    const style=getComputedStyle(input);
    const origin={x:inputRect.left+parseFloat(style.paddingLeft),y:inputRect.top+parseFloat(style.paddingTop)};
    setBusy(true);
    setError('');
    try{
      const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({customer,body:draft})});
      const data=await response.json();
      if(!response.ok){setError(data.error||'Не удалось отправить запрос. Повторите попытку.');return;}
      {
        const list=history.current;
        const previousPositions=[];
        if(list&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
          const viewport=list.getBoundingClientRect();
          for(const element of list.children){
            const {top,bottom}=element.getBoundingClientRect();
            if(bottom>viewport.top&&top<viewport.bottom)previousPositions.push([element,top]);
          }
        }
        setOutgoing({id:data.message.id,...origin,previousPositions});
      }
      setMessages(current=>current.some(message=>message.id===data.message.id)?current:[...current,data.message]);
      updateDraft('');
      refresh(value=>value+1);
    }catch{setError('Не удалось отправить запрос. Повторите попытку.');}
    finally{setBusy(false);}
  }

  return <section className={customer?"support-chat customer-chat staff-chat":"support-chat customer-chat"} aria-label={t('Чат с поддержкой')}>
    {customer&&<header className="chat-conversation-header">
      {onBack&&<button className="inbox-back" type="button" onClick={onBack} aria-label={t('Назад к диалогам')}><ArrowLeft size={21}/></button>}
      <span className="chat-avatar" aria-hidden="true">{name.trim().slice(0,1).toUpperCase()}</span>
      <div className="chat-conversation-title">
        <h2>{name}</h2>
        {loaded&&<small>{t(closed?'Диалог закрыт':'Диалог открыт')}</small>}
      </div>
      {loaded&&!closed&&<button className="secondary chat-close" type="button" disabled={busy} onClick={close}>{t('Закрыть диалог')}</button>}
    </header>}
    <div className="chat-history" ref={history} role="log" aria-label={t('Сообщения')} aria-busy={!loaded}>
      {loaded&&!customer&&!localMessages.length&&!messages.some(message=>message.sender==='customer')&&<div className="chat-faq-options" data-empty={visibleMessages.length===0}>
        <strong>{t('Часто задаваемые вопросы')}</strong>
        <div>{faq.map(([question,answer])=><button type="button" key={question}
          onClick={()=>selectQuestion(question,answer)}>{t(question)}</button>)}</div>
      </div>}
      {!visibleMessages.length&&(!loaded||customer)&&<div className="chat-empty"><MessageCircle size={26} aria-hidden="true"/>{t(loaded?'Сообщений пока нет.':'Загрузка…')}</div>}
      {visibleMessages.map((message,index)=>{
        const own=message.sender===(customer?'staff':'customer');
        const sender=own?'Вы':message.sender==='faq'?'Автоответ FAQ':customer?'Клиент':'Поддержка';
        const timestamp=new Date(message.created_at);
        const day=date.format(timestamp);
        const startsDay=index===0||date.format(new Date(visibleMessages[index-1].created_at))!==day;
        return <Fragment key={message.id}>
          {startsDay&&<span className="chat-day">{day}</span>}
          <div className="chat-message" data-message-id={message.id} data-own={own} data-new={message.id!==outgoing?.id&&(typeof message.id==='string'||(initialMessageId.current!==null&&message.id>initialMessageId.current))}>
            <strong>{t(sender)}</strong>
            <p>{message.body}{' '}<time dateTime={message.created_at}>{time.format(timestamp)}</time></p>
          </div>
        </Fragment>;
      })}
      {pendingFaq&&<div className="chat-message chat-typing" role="status" aria-label={t('Готовим автоответ…')}>
        <span aria-hidden="true"><i/><i/><i/></span>
      </div>}
    </div>
    <form className="chat-composer" onSubmit={submit}>
      {(!customer||!closed)&&<>
        <textarea aria-label={t('Сообщение')} placeholder={t('Сообщение')} rows={1} maxLength={1200}
          value={draft} readOnly={busy} onKeyDown={sendOnEnter} onChange={event=>updateDraft(event.target.value)}/>
        <button type="submit" className="support-button customer-chat-send" disabled={busy||!draft.trim()} aria-label={t('Отправить сообщение')}>{busy?<LoaderCircle className="chat-send-spinner" size={20} aria-hidden="true"/>:<ArrowUp size={21} aria-hidden="true"/>}</button>
      </>}
      {error&&<p role="alert">{t(error)}</p>}
    </form>
  </section>;
}

export function SupportInbox({threads:initialThreads}){
  const {locale,t}=useLocale();
  const [threads,setThreads]=useState(initialThreads);
  const [selected,setSelected]=useState('');
  useEffect(()=>{
    const controller=new AbortController();
    async function sync(){
      if(document.hidden)return;
      try{
        const response=await fetch(endpoint+'?inbox',{signal:controller.signal,cache:'no-store'});
        if(response.ok)setThreads((await response.json()).threads);
      }catch{}
    }
    const timer=setInterval(sync,4000);
    return ()=>{clearInterval(timer);controller.abort();};
  },[]);
  const active=threads.find(thread=>thread.id===selected);
  const date=siteDateFormatter(locale,{timeStyle:'short'});
  return <div className="support-inbox" data-selected={Boolean(active)}>
    <div className="chat-threads" aria-label={t('Диалоги')}>
      {threads.length===0&&<p>{t('Сообщений пока нет.')}</p>}
      {threads.map(thread=><button type="button" key={thread.id} aria-pressed={selected===thread.id}
        onClick={()=>setSelected(thread.id)}>
        <span className="chat-avatar" aria-hidden="true">{thread.name.trim().slice(0,1).toUpperCase()}</span>
        <span className="chat-thread-text"><strong>{thread.name}</strong><span>{thread.closed?t('Диалог закрыт'):thread.body}</span></span>
        <time dateTime={thread.created_at}>{date.format(new Date(thread.created_at))}</time>
      </button>)}
    </div>
    {active?<div className="inbox-conversation">
      <SupportChat key={active.id} customer={active.id} name={active.name} onBack={()=>setSelected('')}/>
    </div>:<div className="inbox-placeholder"><MessageCircle size={28} aria-hidden="true"/>{t('Выберите диалог')}</div>}
  </div>;
}
