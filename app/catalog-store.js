import { products } from './catalog';
import { dbAll, dbBatch, storage } from './persistence.mjs';

export async function getProducts({includeHidden=false,includeDeleted=false}={}){
  const catalog=new Map(products.map(product=>[product.id,product]));
  const changes=await dbAll('SELECT data FROM product_changes ORDER BY rowid');
  for(const {data} of changes){
    const product=JSON.parse(data);
    catalog.set(product.id,product);
  }
  return [...catalog.values()].filter(product=>(includeDeleted||!product.deleted)&&(includeHidden||!product.hidden));
}

export async function writeProduct(product,photo){
  const imageId=product.image?.match(/^\/api\/product-image\/([a-f0-9-]{36})$/)?.[1]||'';
  const context=await storage();
  const previousImages=await dbAll('SELECT id FROM product_images WHERE product_id=?',product.id);
  if(context.kind==='cloudflare'&&photo){
    await context.env.MEDIA.put(imageId,photo.bytes,{httpMetadata:{contentType:photo.mime}});
  }
  const commands=[
    {sql:'DELETE FROM product_images WHERE product_id=? AND id<>?',params:[product.id,imageId]},
    ...(photo?[{
      sql:context.kind==='local'
        ?'INSERT INTO product_images(id,product_id,mime,data) VALUES (?,?,?,?)'
        :'INSERT INTO product_images(id,product_id,mime) VALUES (?,?,?)',
      params:context.kind==='local'
        ?[imageId,product.id,photo.mime,photo.bytes]
        :[imageId,product.id,photo.mime],
    }]:[]),
    {sql:'INSERT INTO product_changes VALUES (?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data',params:[product.id,JSON.stringify(product)]},
  ];
  try{
    await dbBatch(commands);
  }catch(error){
    if(context.kind==='cloudflare'&&photo)await context.env.MEDIA.delete(imageId);
    throw error;
  }
  if(context.kind==='cloudflare'){
    await Promise.all(previousImages.filter(({id})=>id!==imageId).map(({id})=>context.env.MEDIA.delete(id)));
  }
}
