import { randomBytes, randomUUID } from 'node:crypto';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { accounts } from '../app/database.mjs';
import { passwordHash } from '../app/password-hash.mjs';
import { generateAdminPassword } from './admin-password.mjs';

const email=(process.argv[2]||'admin@meshvault.local').trim().toLowerCase();
if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))throw Error('Provide a valid admin email.');
const db=accounts();
if(db.prepare('SELECT id FROM users WHERE email=?').get(email))throw Error('An account already exists with this email.');
const password=generateAdminPassword();
const salt=randomBytes(16).toString('hex');
const hash=(await passwordHash(password,salt)).toString('hex');
const path=join(process.cwd(),'.meshvault','admin-access.txt');
mkdirSync(dirname(path),{recursive:true});
writeFileSync(path,'MeshVault admin\nEmail: '+email+'\nPassword: '+password+'\n',{flag:'wx',mode:0o600});
try{
  db.prepare("INSERT INTO users (id,email,name,salt,password,role,password_scheme) VALUES (?,?,?,?,?,'admin','pbkdf2')")
    .run(randomUUID(),email,'MeshVault Admin',salt,hash);
}catch(error){rmSync(path,{force:true});throw error;}
console.log('Created an administrator. Credentials file: '+path);

