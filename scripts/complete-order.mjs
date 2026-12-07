import { randomUUID } from 'node:crypto';
import { rename, rm, writeFile } from 'node:fs/promises';
import { readOrders } from '../app/order-store.mjs';

const number=process.argv[2]?.toUpperCase();
if(!number||!/^[0-9A-F]{8}$/.test(number)){
  console.error('Usage: npm run order:complete -- ORDER_NUMBER');
  process.exit(1);
}
const matches=(await readOrders()).filter(({order})=>order.number===number&&order.kind==='catalog');
if(matches.length!==1){
  console.error('Expected exactly one catalog order with that number.');
  process.exit(1);
}
const {path,order}=matches[0];
if(order.status==='completed'){
  console.log('Order '+number+' is already completed.');
}else{
  const temporary=path+'.'+randomUUID()+'.tmp';
  try{
    await writeFile(temporary,JSON.stringify({...order,status:'completed'},null,2),{flag:'wx'});
    await rename(temporary,path);
  }finally{await rm(temporary,{force:true});}
  console.log('Order '+number+' marked completed.');
}
