import { cookies, headers } from 'next/headers';
import { languages, translate } from './translations';

function detectLocale(acceptLanguage){
  const preferences=acceptLanguage.split(',').map(entry=>{
    const [tag,...parameters]=entry.trim().toLowerCase().split(';');
    const weight=parameters.map(value=>value.trim()).find(value=>value.startsWith('q='));
    return {language:tag.trim().split('-')[0],quality:weight===undefined?1:Number(weight.slice(2))};
  });
  return preferences
    .filter(({language,quality})=>Object.hasOwn(languages,language)&&quality>0&&quality<=1)
    .sort((a,b)=>b.quality-a.quality)[0]?.language ?? 'ru';
}

export async function getLocale(){
  const preferred=(await cookies()).get('meshvault_locale')?.value;
  const locale=Object.hasOwn(languages,preferred)
    ? preferred
    : detectLocale((await headers()).get('accept-language') ?? '');
  return {locale,t:text=>translate(locale,text)};
}
