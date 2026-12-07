import { randomUUID } from 'node:crypto';
import { dbAll, dbBatch, dbRun, storage } from './persistence.mjs';

export async function getProductReviews(productId,viewerId){
  const [rows,media]=await Promise.all([
    dbAll(`
    SELECT users.name, reviews.user_id, reviews.rating, reviews.body, reviews.created_at
    FROM reviews JOIN users ON users.id=reviews.user_id
    WHERE product_id=? ORDER BY created_at DESC
  `,productId),
    dbAll('SELECT id,user_id,mime FROM review_media WHERE product_id=? ORDER BY rowid',productId),
  ]);
  return {reviews:rows.map(row=>({
    author:row.name,rating:row.rating,body:row.body,date:row.created_at,own:row.user_id===viewerId,
    media:media.filter(item=>item.user_id===row.user_id).map(({id,mime})=>({id,mime})),
  }))};
}

export async function saveProductReview({productId,userId,rating,body,attachments,remove,editing}){
  const saved=await dbAll('SELECT id,mime FROM review_media WHERE product_id=? AND user_id=?',productId,userId);
  const retained=editing?saved.filter(item=>!remove.includes(item.id)):saved;
  const all=[...retained,...attachments];
  if(all.filter(file=>file.mime.startsWith('image/')).length>3||all.filter(file=>file.mime.startsWith('video/')).length>1)return 'limit';

  const reviewResult=editing
    ?await dbRun('UPDATE reviews SET rating=?,body=? WHERE product_id=? AND user_id=?',rating,body,productId,userId)
    :await dbRun('INSERT INTO reviews VALUES (?,?,?,?,?) ON CONFLICT(product_id,user_id) DO NOTHING',productId,userId,rating,body,new Date().toISOString());
  if(!reviewResult.changes)return 'missing';

  const context=await storage();
  const added=attachments.map(file=>({...file,id:randomUUID()}));
  if(context.kind==='cloudflare'){
    try{
      await Promise.all(added.map(file=>context.env.MEDIA.put(file.id,file.bytes,{httpMetadata:{contentType:file.mime}})));
    }catch(error){
      await Promise.all(added.map(file=>context.env.MEDIA.delete(file.id)));
      throw error;
    }
  }

  const commands=[
    ...(editing?remove.map(id=>({sql:'DELETE FROM review_media WHERE id=? AND product_id=? AND user_id=?',params:[id,productId,userId]})):[]),
    ...added.map(file=>({
      sql:context.kind==='local'
        ?'INSERT INTO review_media VALUES (?,?,?,?,?)'
        :'INSERT INTO review_media (id,product_id,user_id,mime) VALUES (?,?,?,?)',
      params:context.kind==='local'
        ?[file.id,productId,userId,file.mime,file.bytes]
        :[file.id,productId,userId,file.mime],
    })),
  ];
  try{
    await dbBatch(commands);
  }catch(error){
    if(context.kind==='cloudflare')await Promise.all(added.map(file=>context.env.MEDIA.delete(file.id)));
    throw error;
  }
  if(context.kind==='cloudflare'&&editing){
    await Promise.all(saved.filter(item=>remove.includes(item.id)).map(item=>context.env.MEDIA.delete(item.id)));
  }
  return 'saved';
}
