'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ImagePlus, Pencil, Star, X } from 'lucide-react';
import { useLocale } from './locale';
import { EmptyState } from './empty-state';
import { siteDateFormatter } from './site-date';

const ratings=[1,2,3,4,5];
const mediaUrl=id=>'/api/review-media/'+id;

function Stars({rating}){
  return ratings.map(value=><Star key={value} size={15} fill={rating>=value?'currentColor':'none'} aria-hidden="true"/>);
}

function Media({attachments,onRemove}){
  const {t}=useLocale();
  if(!attachments.length)return null;
  return <ul className="review-media">{attachments.map(({id,mime})=><li key={id}>
    {mime.startsWith('video/')?<video src={mediaUrl(id)} controls playsInline preload="metadata" aria-label={t('Видео к отзыву')}/>:
      <a href={mediaUrl(id)} target="_blank" rel="noopener noreferrer"><img src={mediaUrl(id)} alt={t('Фото к отзыву')} loading="lazy"/></a>}
    {onRemove&&<button className="media-remove" type="button" aria-label={t('Убрать вложение')} onClick={()=>onRemove(id)}><X size={16}/></button>}
  </li>)}</ul>;
}

function ReviewForm({productId,existing,onSaved,onCancel}){
  const {t}=useLocale();
  const router=useRouter();
  const [rating,setRating]=useState(existing?.rating||0);
  const [hover,setHover]=useState(0);
  const [body,setBody]=useState(existing?.body||'');
  const [attachments,setAttachments]=useState(existing?.media||[]);
  const [files,setFiles]=useState([]);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');

  function chooseFiles(event){
    const chosen=[...files,...event.target.files];
    event.target.value='';
    const types=[...attachments.map(file=>file.mime),...chosen.map(file=>file.type)];
    if(chosen.some(file=>file.size>(file.type.startsWith('video/')?20:5)*1024*1024)||
      types.filter(type=>type.startsWith('image/')).length>3||types.filter(type=>type.startsWith('video/')).length>1||types.length>4){
      setError('Можно прикрепить до 3 фото и 1 видео. Фото до 5 МБ, видео до 20 МБ.');
      return;
    }
    setFiles(chosen);setError('');
  }

  async function submit(event){
    event.preventDefault();
    if(!rating||busy)return;
    setError('');setBusy(true);
    const form=new FormData();
    form.set('productId',productId);form.set('rating',rating);form.set('body',body);
    for(const file of files)form.append('media',file);
    for(const file of existing?.media||[])if(!attachments.includes(file))form.append('remove',file.id);
    try{
      const response=await fetch('/api/reviews',{method:existing?'PATCH':'POST',body:form});
      if(!response.ok){setError((await response.json()).error);return;}
      router.refresh();
      onSaved(existing?'Изменения сохранены.':'Отзыв опубликован.');
    }catch{setError('Не удалось отправить запрос. Повторите попытку.');}
    finally{setBusy(false);}
  }

  return <form className="order-form review-form" onSubmit={submit}>
    <h3>{t(existing?'Редактировать отзыв':'Оставить отзыв')}</h3>
    <fieldset><legend>{t('Оценка')}</legend><div className="star-picker" onPointerLeave={()=>setHover(0)}>
      {ratings.map(value=><label key={value} onPointerEnter={event=>{if(event.pointerType==='mouse')setHover(value);}}>
        <input type="radio" required name="rating" value={value} aria-label={value+' / 5'} checked={rating===value} onChange={()=>setRating(value)}/>
        <span data-lit={(hover||rating)>=value}><Star size={25} aria-hidden="true"/></span>
      </label>)}
    </div></fieldset>
    <label>{t('Ваш отзыв')}<textarea rows={3} required minLength={5} maxLength={1000} value={body} onChange={event=>setBody(event.target.value)}/></label>
    <Media attachments={attachments} onRemove={id=>setAttachments(current=>current.filter(item=>item.id!==id))}/>
    {!!files.length&&<ul className="pending-media">{files.map((file,index)=><li key={file.name+':'+index}><span>{file.name}</span><button type="button" aria-label={t('Убрать вложение')+': '+file.name} onClick={()=>setFiles(current=>current.filter((_,i)=>i!==index))}><X size={16}/></button></li>)}</ul>}
    <label className="review-upload"><ImagePlus size={18}/><span>{t('Добавить фото или видео')}</span><input type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" multiple onChange={chooseFiles}/></label>
    <p className="review-media-help">{t('Можно прикрепить до 3 фото и 1 видео. Фото до 5 МБ, видео до 20 МБ.')}</p>
    {error&&<p className="error" role="alert">{t(error)}</p>}
    <div className="review-actions">
      <button className="primary" disabled={busy}>{t(busy?'Отправляем…':existing?'Сохранить изменения':'Опубликовать отзыв')}</button>
      {existing&&<button type="button" className="secondary" disabled={busy} onClick={onCancel}>{t('Отмена')}</button>}
    </div>
  </form>;
}

export function Reviews({productId,reviews,canReview}){
  const {locale,t}=useLocale();
  const [editing,setEditing]=useState(false);
  const [status,setStatus]=useState('');
  const own=reviews.find(review=>review.own);
  const formatter=siteDateFormatter(locale,{dateStyle:'medium'});

  return <section id="reviews" className="reviews" aria-labelledby="reviews-title">
    <h2 id="reviews-title" className="subheading">{t('Отзывы')}</h2>
    <div className="surface review-panel">
      {!reviews.length?<EmptyState inline title={t('Отзывов пока нет.')}/>:<ul className="review-list">{reviews.map((review,index)=><li key={review.date+':'+index}>
        <div className="between"><strong>{review.author}</strong><time dateTime={review.date}>{formatter.format(new Date(review.date))}</time></div>
        <span className="review-score" role="img" aria-label={t('Оценка')+': '+review.rating+' / 5'}><Stars rating={review.rating}/></span>
        <p>{review.body}</p>
        <Media attachments={review.media}/>
        {review.own&&canReview&&!editing&&<button type="button" className="text-link review-edit" onClick={()=>{setEditing(true);setStatus('');}}><Pencil size={15}/>{t('Редактировать отзыв')}</button>}
      </li>)}</ul>}
      {status&&<p role="status">{t(status)}</p>}
      {canReview&&(editing||(!own&&!status))&&<ReviewForm productId={productId} existing={editing?own:null} onCancel={()=>setEditing(false)} onSaved={message=>{setStatus(message);setEditing(false);}}/>}
    </div>
  </section>;
}


