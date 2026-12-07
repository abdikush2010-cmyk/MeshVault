import { currentUser } from '../../account-store';
import { clean } from '../../contact';
import { closeChat, conversations, importTicketHistory, markMessagesRead, messages, sendMessage, unreadMessages } from '../../support-store';

export async function GET(request){
  const user=await currentUser();
  if(!user)return Response.json({unread:0},{status:401});
  await importTicketHistory();
  const query=request.nextUrl.searchParams;
  if(query.has('inbox')){
    if(user.role!=='admin')return Response.json({}, {status:403});
    return Response.json({threads:await conversations()});
  }
  const customer=query.get('customer');
  if(customer){
    if(user.role!=='admin')return Response.json({}, {status:403});
    return Response.json(await messages(customer));
  }
  return Response.json({
    unread:await unreadMessages(user.id),
    ...(query.has('chat')?await messages(user.id):{})
  });
}

export async function POST(request){
  const protocol=request.headers.get('x-forwarded-proto')||request.nextUrl.protocol.slice(0,-1);
  const origin=request.headers.get('origin');
  if(origin&&origin!==protocol+'://'+request.headers.get('host'))return Response.json({error:'Недопустимый источник запроса.'},{status:403});
  const user=await currentUser();
  if(!user)return Response.json({error:'Войдите в профиль.'},{status:401});
  const input=await request.json().catch(()=>null);
  if(Number.isSafeInteger(input?.through)&&input.through>0){
    await markMessagesRead(user.id,input.through);
    return Response.json({unread:await unreadMessages(user.id)});
  }
  const customer=clean(input?.customer);
  if(customer&&user.role!=='admin')return Response.json({}, {status:403});
  if(input?.action==='close'){
    if(user.role!=='admin'||!customer)return Response.json({}, {status:403});
    await importTicketHistory();
    await closeChat(customer);
    return Response.json(await messages(customer));
  }
  const body=clean(input?.body);
  if(!body||body.length>1200)return Response.json({error:'Напишите сообщение до 1200 символов.'},{status:400});
  await importTicketHistory();
  const message=await sendMessage(customer||user.id,customer?'staff':'customer',body);
  if(!message)return Response.json({error:'Диалог закрыт.'},{status:409});
  return Response.json({message},{status:201});
}
