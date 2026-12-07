import { randomUUID } from 'node:crypto';
import { deliveryCost, salePrice } from '../../catalog';
import { getProducts } from '../../catalog-store';
import { clean, validPhone } from '../../contact';
import { isNearTashkent, parseDeliveryPoint } from '../../delivery-location.mjs';
import { currentUser } from '../../account-store';
import { createOrder } from '../../order-store.mjs';
export const runtime = 'nodejs';

export async function POST(request) {
  const origin=request.headers.get('origin');
  const protocol=request.headers.get('x-forwarded-proto')||request.nextUrl.protocol.slice(0,-1);
  if(origin&&origin!==protocol+'://'+request.headers.get('host'))return Response.json({error:'Недопустимый источник запроса.'},{status:403});
  const input = await request.json().catch(() => null);
  const user=await currentUser();
  if(!user)return Response.json({error:'Войдите в профиль.'},{status:401});
  if(!validPhone(user.phone))return Response.json({error:'Добавьте телефон в профиле.'},{status:400});
  const {id:userId,name,phone}=user;
  const products=await getProducts();
  const description = clean(input?.description);
  const address = clean(input?.address);
  const custom = ['custom','support'].includes(input?.kind);
  const delivery = custom ? null : 'courier';
  const requestId = clean(input?.requestId);
  const invalid = message => Response.json({error:message}, {status:400});
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(requestId)) return invalid('Обновите страницу и повторите попытку.');
  const location=custom?null:parseDeliveryPoint(input?.location);
  let items = [];
  if (custom) {
    if (description.length < 10 || description.length > 1200) return invalid('Добавьте описание задачи от 10 до 1200 символов.');
  } else {
    if (input?.kind !== 'catalog' || address.length > 240) return invalid('Проверьте адрес доставки.');
    if(!location||!address)return invalid('Найдите и выберите адрес доставки.');
    if(!isNearTashkent(location))return invalid('Выберите точку в Ташкенте.');
    if (!Array.isArray(input.items) || !input.items.length || input.items.length > products.length) return invalid('Добавьте товары в корзину.');
    for (const entry of input.items) {
      const product = products.find(product => product.id === entry?.id);
      if (!product || items.some(item => item.id === product.id) || !Number.isInteger(entry.quantity) || entry.quantity < 1 || entry.quantity > 20) return invalid('Проверьте количество товаров.');
      items.push({id:product.id, name:product.name, price:salePrice(product), quantity:entry.quantity});
    }
  }
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const confirmation = {number:randomUUID().slice(0,8).toUpperCase(), total:custom ? null : subtotal + deliveryCost(delivery, subtotal)};
  const data = { ...confirmation, userId, date:new Date().toISOString(), kind:input.kind, status:'pending', name, phone, description:custom ? description : '', delivery, address:delivery === 'courier' ? address : '', location, items };
  try {
    const saved=await createOrder(requestId,data);
    if(!saved.order)return Response.json({error:'Заказ обрабатывается. Повторите попытку.'},{status:503});
    if(saved.created)return Response.json(confirmation,{status:201});
    if(saved.order.userId!==userId||saved.order.kind!==input.kind)return Response.json({error:'Откройте форму заново.'},{status:409});
    return Response.json({number:saved.order.number,total:saved.order.total});
  } catch (error) {
    return Response.json({error:'Не удалось сохранить заявку. Повторите попытку.'},{status:500});
  }
}






