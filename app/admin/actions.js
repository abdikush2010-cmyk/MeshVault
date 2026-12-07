'use server';
import { randomUUID } from 'node:crypto';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { currentUser } from '../account-store';
import { getProducts, writeProduct } from '../catalog-store';
import { categories } from '../catalog';
import { clean } from '../contact';
import { detectImageMime } from '../image-mime.mjs';
import { readOrders, updateOrder } from '../order-store.mjs';
import { dbAll, dbBatch, storage } from '../persistence.mjs';

async function requireAdmin(){
  const user=await currentUser();
  if(user?.role!=='admin')redirect('/profile');
}

const refresh=()=>revalidatePath('/', 'layout');
const productError=()=>redirect('/admin?tab=products&error=product');

export async function saveProduct(form){
  await requireAdmin();
  const file=form.get('photo');
  let photo;
  if(file instanceof File&&file.size){
    if(file.size>5*1024*1024)redirect('/admin?tab=products&error=photo');
    const bytes=Buffer.from(await file.arrayBuffer());
    const mime=detectImageMime(bytes);
    if(!mime)redirect('/admin?tab=products&error=photo');
    photo={bytes,mime};
  }
  const editId=clean(form.get('editId'));
  const items=await getProducts({includeHidden:true,includeDeleted:true});
  const previous=items.find(item=>item.id===editId);
  const id=editId||clean(form.get('id')).toLowerCase();
  const name=clean(form.get('name'));
  const price=Number(form.get('price'));
  const category=Number(form.get('category'));
  const discount=Number(form.get('discount')??0);
  const size=clean(form.get('size'));
  const description=clean(form.get('description'));
  const image=photo?'/api/product-image/'+randomUUID():clean(form.get('image'))||previous?.image||'';
  const imageOkay=/^\/(?!\/)[a-z0-9/_%.-]+$/i.test(image)||/^https:\/\/[^\s"'<>\\]+$/i.test(image);
  if(!/^[a-z0-9][a-z0-9-]{1,47}$/.test(id)||(!editId&&items.some(item=>item.id===id))||(editId&&(!previous||previous.deleted))||
    name.length<2||name.length>100||!Number.isSafeInteger(price)||price<1||price>100_000_000||
    !Number.isInteger(category)||category<1||category>=categories.length||!Number.isInteger(discount)||discount<0||discount>99||!size||size.length>60||
    !description||description.length>1500||(image&&!imageOkay)||(!previous&&!image)||image.length>1000)productError();
  await writeProduct({...previous,id,name,price,category,discount,size,description,image,hidden:form.get('hidden')==='on',color:previous?.color||'#edf0e9'},photo);
  refresh();
  redirect('/admin?tab=products&saved=1');
}

export async function deleteProduct(form){
  await requireAdmin();
  const id=clean(form.get('id'));
  const product=(await getProducts({includeHidden:true})).find(item=>item.id===id);
  if(!product)redirect('/admin?tab=products&error=delete');
  await writeProduct({...product,hidden:true,deleted:true});
  refresh();
  redirect('/admin?tab=products&saved=deleted');
}

export async function changeOrderStatus(form){
  await requireAdmin();
  const id=clean(form.get('id'));
  const status=clean(form.get('status'));
  if(!['pending','processing','shipped','completed','cancelled'].includes(status))redirect('/admin?tab=orders&error=order');
  const entry=(await readOrders()).find(({id:orderId,order})=>orderId===id&&order.kind!=='support');
  if(!entry)redirect('/admin?tab=orders&error=order');
  await updateOrder(entry.id,{...entry.order,status});
  refresh();
  redirect('/admin?tab=orders&saved=1');
}

export async function deleteReview(form){
  await requireAdmin();
  const product=clean(form.get('product'));
  const user=clean(form.get('user'));
  const context=await storage();
  const media=await dbAll('SELECT id FROM review_media WHERE product_id=? AND user_id=?',product,user);
  await dbBatch([
    {sql:'DELETE FROM review_media WHERE product_id=? AND user_id=?',params:[product,user]},
    {sql:'DELETE FROM reviews WHERE product_id=? AND user_id=?',params:[product,user]},
  ]);
  if(context.kind==='cloudflare')await Promise.all(media.map(item=>context.env.MEDIA.delete(item.id)));
  refresh();
  redirect('/admin?tab=reviews&saved=1');
}
