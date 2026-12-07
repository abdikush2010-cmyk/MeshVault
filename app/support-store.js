import { readOrders } from './order-store.mjs';
import { dbAll, dbBatch, dbFirst, dbRun } from './persistence.mjs';

let ticketImport;
export function importTicketHistory(){
  ticketImport??=migrateTickets().catch(error=>{ticketImport=undefined;throw error;});
  return ticketImport;
}

async function migrateTickets(){
  const tickets=(await readOrders()).map(({order})=>order)
    .filter(order=>order.kind==='support'&&order.userId);
  if(!tickets.length)return;
  const commands=[];
  for(const ticket of tickets){
    commands.push({
      sql:`INSERT OR IGNORE INTO chat_messages(user_id,sender,body,created_at,legacy_key)
        SELECT id,?,?,?,? FROM users WHERE id=?`,
      params:['customer',ticket.description,ticket.date,'ticket:'+ticket.number,ticket.userId],
    });
    const replies=await dbAll('SELECT * FROM support_messages WHERE ticket_id=? ORDER BY id',ticket.number);
    for(const reply of replies){
      commands.push({
        sql:`INSERT OR IGNORE INTO chat_messages(user_id,sender,body,created_at,legacy_key)
          SELECT id,?,?,?,? FROM users WHERE id=?`,
        params:[reply.sender,reply.body,reply.created_at,'reply:'+reply.id,ticket.userId],
      });
    }
  }
  for(let offset=0;offset<commands.length;offset+=75){
    await dbBatch(commands.slice(offset,offset+75));
  }
}

// A closure hides prior messages while preserving their IDs and import keys.
const cutoff="COALESCE((SELECT through_id FROM chat_closed WHERE user_id=users.id),0)";

export async function conversations(){
  const rows=await dbAll(`SELECT users.id,users.name,last.body,last.created_at,last.id<=${cutoff} AS closed
    FROM users JOIN chat_messages AS last ON last.id=(
      SELECT id FROM chat_messages WHERE user_id=users.id ORDER BY (id>${cutoff}) DESC,created_at DESC,id DESC LIMIT 1
    ) ORDER BY last.created_at DESC,last.id DESC`);
  return rows.map(row=>({...row}));
}

export async function messages(userId){
  const through=(await dbFirst('SELECT through_id FROM chat_closed WHERE user_id=?',userId))?.through_id??0;
  const history=await dbAll('SELECT id,sender,body,created_at FROM chat_messages WHERE user_id=? AND id>? ORDER BY created_at,id',userId,through);
  return {messages:history,through,closed:history.length===0};
}

export async function closeChat(userId){
  await dbRun(`INSERT INTO chat_closed(user_id,through_id)
    SELECT user_id,MAX(id) FROM chat_messages WHERE user_id=? GROUP BY user_id
    ON CONFLICT(user_id) DO UPDATE SET through_id=MAX(through_id,excluded.through_id)`,userId);
}

export async function unreadMessages(userId){
  return (await dbFirst(`SELECT COUNT(*) AS total FROM chat_messages
    WHERE user_id=? AND sender='staff' AND id>MAX(
      COALESCE((SELECT last_id FROM chat_read WHERE user_id=?),0),
      COALESCE((SELECT through_id FROM chat_closed WHERE user_id=?),0)
    )`,userId,userId,userId)).total;
}

export async function markMessagesRead(userId,through){
  await dbRun(`INSERT INTO chat_read(user_id,last_id)
    SELECT ?,COALESCE(MAX(id),0) FROM chat_messages WHERE user_id=? AND sender='staff' AND id<=?
    ON CONFLICT(user_id) DO UPDATE SET last_id=MAX(last_id,excluded.last_id)`,userId,userId,through);
}

export async function sendMessage(userId,sender,body){
  return dbFirst(`INSERT INTO chat_messages(user_id,sender,body,created_at)
    SELECT id,?,?,? FROM users WHERE id=? AND (?='customer' OR EXISTS(
      SELECT 1 FROM chat_messages WHERE user_id=users.id AND id>${cutoff}
    )) RETURNING id,sender,body,created_at`,
    sender,body,new Date().toISOString(),userId,sender);
}
