'use client';

import { useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { useLocale } from '../locale';

export function ProductPhotoInput(){
  const {t}=useLocale();
  const [file,setFile]=useState('');
  return <label className="product-photo-picker">
    <input className="visually-hidden" name="photo" type="file" accept="image/jpeg,image/png,image/webp"
      onChange={event=>setFile(event.target.files[0]?.name||'')}/>
    <span className="secondary"><ImagePlus size={17} aria-hidden="true"/>{t('Выбрать фото')}</span>
    {file&&<small aria-live="polite">{file}</small>}
  </label>;
}
