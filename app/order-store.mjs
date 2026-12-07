import { randomUUID } from 'node:crypto';
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { dbAll, dbFirst, dbRun, storage } from './persistence.mjs';

export const ordersFolder=()=>process.env.MESHVAULT_DATA_DIR || join(process.cwd(),'.meshvault','orders');

export async function readOrders(){
  const context=await storage();
  if(context.kind==='cloudflare'){
    const records=await dbAll('SELECT id,data FROM orders');
    return records.map(({id,data})=>({id,path:id,order:JSON.parse(data)}));
  }
  const folder=ordersFolder();
  let files;
  try{files=await readdir(folder);}catch(error){if(error.code==='ENOENT')return [];throw error;}
  const entries=await Promise.all(files.filter(file=>/^[a-f0-9-]{36}\.json$/.test(file)).map(async file=>{
    const path=join(folder,file);
    const order=await readFile(path,'utf8').then(JSON.parse).catch(()=>null);
    return order?{id:file.slice(0,-5),path,order}:null;
  }));
  return entries.filter(Boolean);
}

export async function createOrder(id,order){
  const context=await storage();
  if(context.kind==='cloudflare'){
    const result=await dbRun('INSERT OR IGNORE INTO orders(id,data) VALUES (?,?)',id,JSON.stringify(order));
    const existing=await dbFirst('SELECT data FROM orders WHERE id=?',id);
    return {created:Boolean(result.changes),order:existing?JSON.parse(existing.data):null};
  }
  const folder=ordersFolder();
  const path=join(folder,id+'.json');
  await mkdir(folder,{recursive:true});
  try{
    await writeFile(path,JSON.stringify(order,null,2),{flag:'wx'});
    return {created:true,order};
  }catch(error){
    if(error.code!=='EEXIST')throw error;
    const existing=await readFile(path,'utf8').then(JSON.parse).catch(()=>null);
    return {created:false,order:existing};
  }
}

export async function updateOrder(id,order){
  const context=await storage();
  if(context.kind==='cloudflare'){
    const result=await dbRun('UPDATE orders SET data=? WHERE id=?',JSON.stringify(order),id);
    if(!result.changes)throw new Error('The requested order does not exist.');
    return;
  }
  const path=join(ordersFolder(),id+'.json');
  const temporary=path+'.'+randomUUID()+'.tmp';
  try{
    await writeFile(temporary,JSON.stringify(order,null,2),{flag:'wx'});
    await rename(temporary,path);
  }finally{await rm(temporary,{force:true});}
}

export async function getUserOrders(userId){
  const entries=await readOrders();
  return entries.map(({order})=>order)
    .filter(order=>order.userId===userId&&order.kind!=='support')
    .sort((a,b)=>b.date.localeCompare(a.date));
}

export function isCompletedPurchase(order){
  return order.kind==='catalog'&&order.status==='completed';
}

export async function hasPurchasedProduct(userId,productId){
  const orders=await getUserOrders(userId);
  return orders.some(order=>isCompletedPurchase(order)&&order.items.some(item=>item.id===productId));
}
