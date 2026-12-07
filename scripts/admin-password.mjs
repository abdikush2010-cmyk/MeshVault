import { randomInt } from 'node:crypto';

const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*+-_';

export function generateAdminPassword(length=16){
  return Array.from({length},()=>alphabet[randomInt(alphabet.length)]).join('');
}
