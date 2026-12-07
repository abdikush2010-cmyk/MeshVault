import { detectImageMime } from '../../image-mime.mjs';
import { currentUser } from '../../account-store';
import { hasPurchasedProduct } from '../../order-store.mjs';
import { getProducts } from '../../catalog-store';
import { saveProductReview } from '../../review-store';

const mediaLimit='Можно прикрепить до 3 фото и 1 видео. Фото до 5 МБ, видео до 20 МБ.';
const badFormat='Поддерживаются фото JPG, PNG, WebP и видео MP4 или WebM.';
const MiB=1024*1024;

function detectMime(bytes){
  const image=detectImageMime(bytes);
  if(image)return image;
  if(bytes.toString('ascii',4,8)==='ftyp')return 'video/mp4';
  if(bytes.subarray(0,4).equals(Buffer.from([26,69,223,163]))&&bytes.subarray(4,128).includes(Buffer.from('webm')))return 'video/webm';
  return '';
}

async function readMultipart(request){
  const reader=request.body.getReader();
  const chunks=[];
  let size=0;
  for(;;){
    const {done,value}=await reader.read();
    if(done)break;
    size+=value.byteLength;
    if(size>36*MiB){await reader.cancel();return null;}
    chunks.push(value);
  }
  return new Response(new Blob(chunks),{headers:{'Content-Type':request.headers.get('content-type')}}).formData();
}

async function save(request,editing){
  const fail=(error,status)=>Response.json({error},{status});
  const protocol=request.headers.get('x-forwarded-proto') || request.nextUrl.protocol.slice(0,-1);
  const origin=request.headers.get('origin');
  if(origin&&origin!==protocol+'://'+request.headers.get('host'))return fail('Недопустимый источник запроса.',403);
  const user=await currentUser();
  if(!user)return fail('Войдите, чтобы оставить отзыв.',401);

  const multipart=request.headers.get('content-type')?.startsWith('multipart/form-data');
  const form=multipart?await readMultipart(request).catch(()=>null):null;
  if(multipart&&!form)return fail(mediaLimit,400);
  const input=form?Object.fromEntries(form):await request.json().catch(()=>null);
  const body=typeof input?.body==='string'?input.body.trim():'';
  const rating=form?Number(input.rating):input?.rating;
  if(!(await getProducts({includeHidden:true})).some(product=>product.id===input?.productId))return fail('Модели не найдены',404);
  if(!Number.isInteger(rating)||rating<1||rating>5||body.length<5||body.length>1000){
    return fail('Выберите оценку и напишите от 5 до 1000 символов.',400);
  }

  if(!await hasPurchasedProduct(user.id,input.productId))return fail('Отзыв доступен после получения товара.',403);

  const attachments=[];
  const files=form?.getAll('media')||[];
  if(files.length>4)return fail(mediaLimit,400);
  for(const file of files){
    if(typeof file==='string'||file.size>20*MiB)return fail(mediaLimit,400);
    const bytes=Buffer.from(await file.arrayBuffer());
    const mime=detectMime(bytes);
    if(!mime)return fail(badFormat,400);
    if(mime.startsWith('image/')&&file.size>5*MiB)return fail(mediaLimit,400);
    attachments.push({mime,bytes});
  }

  const remove=(form?.getAll('remove')||[]).filter(id=>typeof id==='string'&&id.length===36);
  const result=await saveProductReview({productId:input.productId,userId:user.id,rating,body,attachments,remove,editing});
  if(result==='missing')return editing?fail('Отзыв не найден.',404):fail('Вы уже оставили отзыв об этом товаре.',409);
  if(result==='limit')return fail(mediaLimit,400);
  return Response.json({ok:true},{status:editing?200:201});
}

export const POST=request=>save(request,false);
export const PATCH=request=>save(request,true);


