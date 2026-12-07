'use client';
import { useLayoutEffect, useRef, useState } from 'react';

function localDigits(value){
  const digits=value.replace(/\D/g,'');
  return (value.trim().startsWith('+998')||(digits.length>9&&digits.startsWith('998'))
    ? digits.slice(3)
    : digits).slice(0,9);
}

function format(digits){
  if(!digits)return '';
  let value='('+digits.slice(0,2);
  if(digits.length>2)value+=') '+digits.slice(2,5);
  if(digits.length>5)value+='-'+digits.slice(5,7);
  if(digits.length>7)value+='-'+digits.slice(7,9);
  return value;
}

export function PhoneInput({value=''}){
  const [digits,setDigits]=useState(()=>localDigits(value));
  const input=useRef(null);
  const cursor=useRef(null);

  useLayoutEffect(()=>{
    if(cursor.current===null)return;
    const field=input.current;
    let position=0,remaining=cursor.current;
    while(position<field.value.length&&remaining>0){
      if(/\d/.test(field.value[position]))remaining--;
      position++;
    }
    field.setSelectionRange(position,position);
    cursor.current=null;
  },[digits]);

  return <span className="phone-field">
    <span className="phone-prefix" aria-hidden="true">+998&nbsp;</span>
    <input ref={input} type="tel" autoComplete="tel-national" inputMode="numeric" required
      pattern={String.raw`[\s\S]{14}`} value={format(digits)} placeholder="(12) 345-67-89"
      onChange={event=>{
        const field=event.target;
        const next=localDigits(field.value);
        if(next!==digits){
          let before=field.value.slice(0,field.selectionStart).replace(/\D/g,'').length;
          if(field.value.trim().startsWith('+998')||field.value.replace(/\D/g,'').length>9&&field.value.replace(/\D/g,'').startsWith('998'))before-=3;
          cursor.current=Math.min(Math.max(before,0),next.length);
          setDigits(next);
        }
      }}/>
    <input type="hidden" name="phone" value={digits?'+998 '+format(digits):''}/>
  </span>;
}

