'use client';
import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export function Disclosure({label,children,className='',initiallyOpen=false}){
  const id=useId();
  const [open,setOpen]=useState(initiallyOpen);
  return <div className={'disclosure '+className} data-open={open}>
    <button type="button" className="disclosure-trigger" aria-expanded={open} aria-controls={id}
      onClick={()=>setOpen(value=>!value)}>
      <span className="disclosure-label">{label}</span>
      <span className="disclosure-chevron"><ChevronDown size={17} aria-hidden="true"/></span>
    </button>
    <div id={id} className="disclosure-panel" inert={!open}>
      <div className="disclosure-body">{children}</div>
    </div>
  </div>;
}
