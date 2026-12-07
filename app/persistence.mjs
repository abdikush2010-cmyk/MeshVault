import { getCloudflareContext } from '@opennextjs/cloudflare';

async function getContext(){
  try{
    const context=await getCloudflareContext({async:true});
    if(!context.env.DB)throw new Error('The Cloudflare D1 binding "DB" is not configured.');
    if(!context.env.MEDIA)throw new Error('The Cloudflare R2 binding "MEDIA" is not configured.');
    return {kind:'cloudflare',env:context.env};
  }catch(error){
    if(!error.message.includes('getCloudflareContext')||!error.message.includes('without having called'))throw error;
    return null;
  }
}

export async function storage(){
  const context=process.env.MESHVAULT_ACCOUNTS_DIR?null:await getContext();
  if(context)return context;
  const {accounts}=await import('./database.mjs');
  return {kind:'local',db:accounts()};
}

function statement(context,sql,params){
  return context.env.DB.prepare(sql).bind(...params);
}

export async function dbAll(sql,...params){
  const context=await storage();
  if(context.kind==='local')return context.db.prepare(sql).all(...params);
  const {results}=await statement(context,sql,params).all();
  return results.map(row=>normalizeRow(row));
}

export async function dbFirst(sql,...params){
  const context=await storage();
  if(context.kind==='local')return context.db.prepare(sql).get(...params)||null;
  const row=await statement(context,sql,params).first();
  return row?normalizeRow(row):null;
}

export async function dbRun(sql,...params){
  const context=await storage();
  if(context.kind==='local'){
    const result=context.db.prepare(sql).run(...params);
    return {changes:result.changes,lastInsertRowid:result.lastInsertRowid};
  }
  const result=await statement(context,sql,params).run();
  return {changes:result.meta.changes,lastInsertRowid:result.meta.last_row_id};
}

export async function dbBatch(commands){
  if(!commands.length)return [];
  const context=await storage();
  if(context.kind==='cloudflare'){
    return context.env.DB.batch(commands.map(({sql,params=[]})=>statement(context,sql,params)));
  }
  const {db}=context;
  db.exec('BEGIN IMMEDIATE');
  try{
    const results=commands.map(({sql,params=[]})=>db.prepare(sql).run(...params));
    db.exec('COMMIT');
    return results;
  }catch(error){
    db.exec('ROLLBACK');
    throw error;
  }
}

function normalizeRow(row){
  if(Array.isArray(row.data))return {...row,data:Uint8Array.from(row.data)};
  return row;
}
