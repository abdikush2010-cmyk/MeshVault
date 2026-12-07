import { dbFirst, storage } from '../../../persistence.mjs';

export async function GET(request,{params}){
  const {id}=await params;
  const context=await storage();
  let file;
  if(context.kind==='cloudflare'){
    const object=await context.env.MEDIA.head(id);
    file=object?{mime:object.httpMetadata?.contentType||'application/octet-stream',size:object.size}:null;
  }else{
    file=await dbFirst('SELECT mime,length(data) AS size FROM review_media WHERE id=?',id);
  }
  if(!file)return new Response(null,{status:404});
  const headers={
    'Content-Type':file.mime,'X-Content-Type-Options':'nosniff',
    'Accept-Ranges':'bytes','Cache-Control':'public, max-age=60',
  };
  const range=request.headers.get('range');
  let start=0,end=file.size-1;
  if(range){
    const match=/^bytes=(\d*)-(\d*)$/.exec(range);
    if(match&&(match[1]||match[2])){
      start=match[1]?Number(match[1]):Math.max(0,file.size-Number(match[2]));
      if(match[1]&&match[2])end=Math.min(end,Number(match[2]));
    }
    if(!match||(!match[1]&&!match[2])||start>end){
      return new Response(null,{status:416,headers:{...headers,'Content-Range':'bytes */'+file.size}});
    }
    headers['Content-Range']='bytes '+start+'-'+end+'/'+file.size;
  }
  const count=end-start+1;
  headers['Content-Length']=String(count);
  if(context.kind==='cloudflare'){
    const object=await context.env.MEDIA.get(id,range?{range:{offset:start,length:count}}:undefined);
    if(!object)return new Response(null,{status:404});
    return new Response(object.body,{status:range?206:200,headers});
  }
  const {data}=await dbFirst('SELECT substr(data,?,?) AS data FROM review_media WHERE id=?',start+1,count,id);
  return new Response(data,{status:range?206:200,headers});
}
