'use client';

import { MapPin, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { isNearTashkent } from './delivery-location.mjs';
import { useLocale } from './locale';

const googleKey=process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
let googleLibrary;

export function DeliveryMap({initialPoint,onClose,onConfirm}){
  const {locale,t}=useLocale();
  const dialog=useRef(null);
  const container=useRef(null);
  const [point,setPoint]=useState(initialPoint);
  const [ready,setReady]=useState(false);
  const [failed,setFailed]=useState(false);

  useEffect(()=>{
    dialog.current.showModal();
  },[]);

  useEffect(()=>{
    let stopped=false;
    let dispose;
    const target=container.current;
    const center={lat:initialPoint.latitude,lng:initialPoint.longitude};
    async function initialize(){
      if(googleKey){
        try{
          googleLibrary??=import('@googlemaps/js-api-loader').then(({setOptions,importLibrary})=>{
            setOptions({key:googleKey,language:locale,region:'UZ'});
            return importLibrary('maps');
          });
          const {Map}=await googleLibrary;
          if(stopped)return;
          const map=new Map(target,{center,zoom:initialPoint.zoom,disableDefaultUI:true,zoomControl:true,clickableIcons:false});
          const move=map.addListener('center_changed',()=>{
            const current=map.getCenter();
            if(current)setPoint({latitude:current.lat(),longitude:current.lng()});
          });
          const click=map.addListener('click',event=>{if(event.latLng)map.panTo(event.latLng);});
          const tiles=map.addListener('tilesloaded',()=>{clearTimeout(timeout);setFailed(false);setReady(true);});
          dispose=()=>{move.remove();click.remove();tiles.remove();};
          return;
        }catch{
          if(stopped)return;
          target.replaceChildren();
        }
      }
      try{
        const L=await import('leaflet');
        if(stopped)return;
        const map=L.map(target,{scrollWheelZoom:true,zoomControl:true}).setView([center.lat,center.lng],initialPoint.zoom);
        const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
          maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
        });
        let tileFailed=false;
        tiles.on('loading',()=>{tileFailed=false;setFailed(false);setReady(false);});
        tiles.on('tileerror',()=>{tileFailed=true;});
        tiles.on('load',()=>{clearTimeout(timeout);setFailed(tileFailed);setReady(!tileFailed);});
        tiles.addTo(map);
        map.on('move',()=>{
          const next=map.getCenter();
          setPoint({latitude:next.lat,longitude:next.lng});
        });
        map.on('click',event=>map.panTo(event.latlng));
        dispose=()=>map.remove();
      }catch{
        if(!stopped)setFailed(true);
      }
    }
    const timeout=setTimeout(()=>setFailed(true),12000);
    initialize();
    return ()=>{stopped=true;clearTimeout(timeout);dispose?.();};
  },[initialPoint,locale]);

  const inArea=isNearTashkent(point);
  return <dialog ref={dialog} className="delivery-map-dialog" aria-labelledby="delivery-map-heading" onCancel={onClose}>
    <header><h2 id="delivery-map-heading">{t('Точка доставки')}</h2>
      <button type="button" className="delivery-map-close" onClick={onClose} aria-label={t('Закрыть')}><X size={21}/></button>
    </header>
    <p>{t('Нажмите на дом или переместите карту под метку.')}</p>
    <div className="delivery-map-frame">
      <div ref={container} className="delivery-map-canvas" aria-label={t('Карта Ташкента')}/>
      {ready&&<MapPin className="delivery-map-pin" size={36} aria-hidden="true"/>}
      {!ready&&<p className="delivery-map-state" role="status">{t(failed?'Не удалось открыть карту.':'Загрузка…')}</p>}
    </div>
    {!inArea&&<p role="status">{t('Выберите точку в Ташкенте.')}</p>}
    <button type="button" className="primary" disabled={!ready||!inArea} onClick={()=>onConfirm(point)}>{t('Подтвердить точку')}</button>
  </dialog>;
}
