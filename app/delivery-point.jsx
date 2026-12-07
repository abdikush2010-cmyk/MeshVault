'use client';

import { Map, MapPin } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { parseDeliveryPoint, deliveryMapUrl, formatDeliveryPoint, tashkentCenter } from './delivery-location.mjs';
import { useLocale } from './locale';
import { DeliveryMap } from './delivery-map';

export function DeliveryPoint(){
  const {locale,t}=useLocale();
  const [address,setAddress]=useState('');
  const [selected,setSelected]=useState(null);
  const [results,setResults]=useState([]);
  const [open,setOpen]=useState(false);
  const [streetChosen,setStreetChosen]=useState(false);
  const inputRef=useRef(null);
  const [status,setStatus]=useState('');
  const [mapCenter,setMapCenter]=useState(null);
  const [locationStatus,setLocationStatus]=useState('');
  const [resolving,setResolving]=useState(false);
  const map=deliveryMapUrl(parseDeliveryPoint(selected?.location));

  useEffect(()=>{
    const query=address.trim();
    if(selected||streetChosen||query.length<2)return;
    const controller=new AbortController();
    const timer=setTimeout(async ()=>{
      try{
        const response=await fetch('/api/delivery-address',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({query,locale}),
          signal:controller.signal,
        });
        if(!response.ok)throw new Error();
        const {results}=await response.json();
        if(controller.signal.aborted)return;
        setResults(results);
        if(!results.length)setStatus('Адрес не найден. Проверьте улицу и номер дома.');
      }catch{
        if(!controller.signal.aborted)setStatus('Поиск адреса недоступен. Попробуйте ещё раз.');
      }
    },120);
    return ()=>{clearTimeout(timer);controller.abort();};
  },[address,locale,selected,streetChosen]);

  function openMap(){
    const point=parseDeliveryPoint(selected?.location);
    setOpen(false);
    setLocationStatus('');
    setMapCenter(point?{...point,zoom:17}:{...tashkentCenter,zoom:12});
  }

  async function confirmPoint(point){
    setMapCenter(null);
    setResolving(true);
    setLocationStatus('');
    try{
      const location=formatDeliveryPoint(point);
      const response=await fetch('/api/delivery-address',{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location,locale}),
      });
      if(response.status===422){setLocationStatus('Выберите точку в Ташкенте.');return;}
      if(!response.ok)throw new Error();
      const result=await response.json();
      const label=result.address||t('Точка на карте')+' · '+t('Ташкент');
      setSelected({location:result.location,address:label});
      setAddress(label);
      setStreetChosen(false);
      setResults([]);
      setOpen(false);
    }catch{
      setLocationStatus('Не удалось сохранить точку. Попробуйте ещё раз.');
    }finally{setResolving(false);}
  }

  return <div className="delivery-point">
    <div className="delivery-search" onBlur={event=>{
      if(!event.currentTarget.contains(event.relatedTarget))setOpen(false);
    }}>
      <label>{t('Адрес доставки')} · {t('Ташкент')}
        <input ref={inputRef} value={address} required readOnly={resolving} maxLength={180} autoComplete="off" spellCheck={false}
          placeholder={t('Улица и номер дома')}
          onFocus={()=>setOpen(true)}
          onChange={event=>{setAddress(event.target.value);setSelected(null);setStreetChosen(false);setResults([]);setStatus('');setOpen(true);}}
          onKeyDown={event=>{
            if(event.key==='Escape')setOpen(false);
            if(event.key==='ArrowDown'&&results.length&&!selected){
              event.preventDefault();
              event.currentTarget.closest('.delivery-search').querySelector('.delivery-results button')?.focus();
            }
            if(event.key==='Enter'&&!selected&&!event.nativeEvent.isComposing)event.preventDefault();
          }}/>
      </label>
      {open&&!selected&&!streetChosen&&address.trim().length>=2&&<div className="delivery-suggestions">
        {results.length>0?<ul className="delivery-results" aria-label={t('Выберите свой адрес из списка.')}>
          {results.map(result=><li key={result.address}>
            <button type="button" onClick={()=>{
              setResults([]);
              if(result.location){setSelected(result);setAddress(result.address);setOpen(false);return;}
              setStreetChosen(true);
              setAddress(result.street+' ');
              inputRef.current?.focus();
            }}>
              <MapPin size={17} aria-hidden="true"/><span>{result.address}</span>
            </button>
          </li>)}
        </ul>:<p className="delivery-suggestion-status" role="status">{t(status||'Ищем адрес…')}</p>}
        {results.length>0&&<p className="delivery-attribution"><a href="https://www.openstreetmap.org/copyright" rel="noreferrer" target="_blank">© OpenStreetMap</a></p>}
      </div>}
    </div>
    <button type="button" className="secondary delivery-map-button" onClick={openMap} disabled={resolving}>
      <Map size={16} aria-hidden="true"/>{t('Выбрать на карте')}
    </button>
    {resolving&&<p role="status">{t('Проверяем точку…')}</p>}
    {locationStatus&&<p role="status">{t(locationStatus)}</p>}
    {mapCenter&&<DeliveryMap initialPoint={mapCenter} onClose={()=>setMapCenter(null)} onConfirm={confirmPoint}/>}
    {streetChosen&&<p role="status">{t('Добавьте номер дома.')}</p>}
    <input type="hidden" name="location" value={selected?.location||''}/>
    <input type="hidden" name="address" value={selected?.address||''}/>
    {selected&&<div className="delivery-actions">
      <a className="text-link" href={map} target="_blank" rel="noreferrer"><MapPin size={17} aria-hidden="true"/>{t('Проверить на карте')}</a>
    </div>}

  </div>;
}
