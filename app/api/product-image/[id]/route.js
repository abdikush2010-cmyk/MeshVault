import { dbFirst, storage } from '../../../persistence.mjs';

export async function GET(request,{params}){
  const {id}=await params;
  const context=await storage();
  if(context.kind==='cloudflare'){
    const file=await context.env.MEDIA.get(id);
    if(!file)return new Response(null,{status:404});
    return new Response(file.body,{headers:{
      'Content-Type':file.httpMetadata?.contentType||'application/octet-stream',
      'X-Content-Type-Options':'nosniff',
      'Cache-Control':'public, max-age=86400',
    }});
  }
  const file=await dbFirst('SELECT data,mime FROM product_images WHERE id=?',id);
  if(!file)return new Response(null,{status:404});
  return new Response(file.data,{headers:{
    'Content-Type':file.mime,
    'X-Content-Type-Options':'nosniff',
    'Cache-Control':'public, max-age=86400',
  }});
}
