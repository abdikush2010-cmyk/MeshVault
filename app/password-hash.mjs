const iterations=310000;
const saltBytes=salt=>Uint8Array.from(salt.match(/.{2}/g)||[],byte=>Number.parseInt(byte,16));

export async function passwordHash(password,salt){
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
  const hash=await crypto.subtle.deriveBits({name:'PBKDF2',salt:saltBytes(salt),iterations,hash:'SHA-256'},key,512);
  return Buffer.from(hash);
}
