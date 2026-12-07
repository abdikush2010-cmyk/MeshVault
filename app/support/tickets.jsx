import { Disclosure } from '../disclosure';
import { Reply } from './reply';
import { getLocale } from '../get-locale';
import { siteDateFormatter } from '../site-date';

export async function Tickets({tickets,admin=false}){
  const {locale,t}=await getLocale();
  const formatter=siteDateFormatter(locale,{dateStyle:'short',timeStyle:'short'});
  if(!tickets.length)return <p>{t('Обращений пока нет.')}</p>;
  return <div className="ticket-list">{tickets.map(ticket=><Disclosure className="surface" key={ticket.number} label={<><strong>№ {ticket.number}</strong> <span>{admin?ticket.name:ticket.messages.length?t('Есть сообщения'):t('Обращение')}</span></>}>
    <div className="ticket-message"><strong>{ticket.name}</strong><time>{formatter.format(new Date(ticket.date))}</time><p>{ticket.description}</p></div>
    {ticket.messages.map(message=><div className="ticket-message" data-staff={message.sender==='staff'} key={message.id}>
      <strong>{message.sender==='staff'?t('Поддержка'):ticket.name}</strong><time>{formatter.format(new Date(message.created_at))}</time><p>{message.body}</p>
    </div>)}
    <Reply ticket={ticket.number}/>
  </Disclosure>)}</div>;
}

