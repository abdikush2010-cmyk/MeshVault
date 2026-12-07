import { randomBytes, randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { passwordHash } from '../app/password-hash.mjs';
import { generateAdminPassword } from './admin-password.mjs';

const email=(process.argv[2]||'admin@meshvault.local').trim().toLowerCase();
if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))throw Error('Provide a valid admin email.');

const password=generateAdminPassword();
const salt=randomBytes(16).toString('hex');
const hash=(await passwordHash(password,salt)).toString('hex');
const id=randomUUID();
const quote=value=>"'"+value.replace(/'/g,"''")+"'";
const sql=[
  "DELETE FROM sessions WHERE user_id=(SELECT id FROM users WHERE role='admin' ORDER BY rowid LIMIT 1);",
  `UPDATE users SET email=${quote(email)},name='MeshVault Admin',salt='${salt}',password='${hash}',password_scheme='pbkdf2',role='admin' WHERE id=(SELECT id FROM users WHERE role='admin' ORDER BY rowid LIMIT 1);`,
  `INSERT INTO users (id,email,name,salt,password,role,password_scheme) SELECT '${id}',${quote(email)},'MeshVault Admin','${salt}','${hash}','admin','pbkdf2' WHERE NOT EXISTS (SELECT 1 FROM users WHERE role='admin');`,
].join('\n');

const directory=join(process.cwd(),'.meshvault');
mkdirSync(directory,{recursive:true});
const suffix=Date.now().toString(36);
const sqlPath=join(directory,'admin-setup-'+suffix+'.sql');
const credentialsPath=join(directory,'cloud-admin-access-'+suffix+'.txt');
writeFileSync(sqlPath,sql,{flag:'wx',mode:0o600});

try{
  writeFileSync(credentialsPath,'MeshVault Cloudflare admin\nEmail: '+email+'\nPassword: '+password+'\n',{flag:'wx',mode:0o600});
  execFileSync(process.execPath,[
    join(process.cwd(),'node_modules','wrangler','bin','wrangler.js'),
    'd1','execute','meshvault','--remote','--file',sqlPath,
  ],{stdio:'inherit'});
  console.log('Cloudflare admin configured. Credentials file: '+credentialsPath);
}catch(error){
  rmSync(credentialsPath,{force:true});
  throw error;
}finally{
  rmSync(sqlPath,{force:true});
}
