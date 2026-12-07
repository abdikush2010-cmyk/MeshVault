export function clean(value){return typeof value==='string'?value.trim():'';}
export function validPhone(value){
  const digits=value.replace(/\D/g,'');
  return /^\+?[\d ()-]{7,23}$/.test(value)&&digits.length===12&&digits.startsWith('998');
}

