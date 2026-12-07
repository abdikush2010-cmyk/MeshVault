import { numberLocale } from './translations';

const timeZone='Asia/Tashkent';
const uzbekMonths=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];

export function siteDateFormatter(locale,{dateStyle,timeStyle}){
  if(locale!=='uz')return new Intl.DateTimeFormat(numberLocale[locale],{dateStyle,timeStyle,timeZone});
  const parts=new Intl.DateTimeFormat('en-GB',{year:'numeric',month:'numeric',day:'numeric',timeZone});
  const time=timeStyle&&new Intl.DateTimeFormat('en-GB',{timeStyle,timeZone});
  return {
    format(value){
      if(!dateStyle)return time.format(value);
      const fields=Object.fromEntries(parts.formatToParts(value).map(({type,value})=>[type,value]));
      const date=Number(fields.day)+'-'+uzbekMonths[Number(fields.month)-1]+', '+fields.year;
      return time?date+' · '+time.format(value):date;
    }
  };
}
