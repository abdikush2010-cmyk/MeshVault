import { currentUser } from '../../account-store';
import { formatDeliveryPoint, isNearTashkent, parseDeliveryPoint } from '../../delivery-location.mjs';

const isTashkent=city=>/^(toshkent|tashkent|ташкент)$/i.test(city?.trim()||'');
const cityLabel={ru:'Ташкент',en:'Tashkent',uz:'Toshkent'};
const genericWords=new Set(['street','avenue','road','улица','ул','проспект','дом','kochasi','shoh','yoli','kocha','kucha']);
function streetWords(value){
  return value.toLowerCase().replace(/[‘’ʻʼ'`]/g,'').replace(/kh/g,'h').replace(/q/g,'k')
    .match(/[\p{L}\d]+/gu)?.filter(word=>!genericWords.has(word))||[];
}

function matchesStreet(input,street){
  const requested=streetWords(input);
  const mapped=streetWords(street);
  return requested.length===0||requested.every(word=>mapped.some(name=>name.startsWith(word)));
}

async function photon(path,params,request){
  const response=await fetch('https://photon.komoot.io/'+path+'/?'+params,{
    cache:'no-store',signal:AbortSignal.any([request.signal,AbortSignal.timeout(6500)])
  });
  if(!response.ok)throw new Error('Address provider unavailable');
  return (await response.json()).features;
}

async function reverse(input,city,request){
  const point=parseDeliveryPoint(input.location);
  if(!point||!isNearTashkent(point))return Response.json({outside:true},{status:422});
  let address=null;
  try{
    const features=await photon('reverse',new URLSearchParams({
      lat:point.latitude,lon:point.longitude,limit:'5',...(input.locale==='en'?{lang:'en'}:{})
    }),request);
    const nearby=features.filter(({properties:p})=>p.countrycode==='UZ'&&isTashkent(p.city));
    if(!nearby.length&&features.some(({properties:p})=>p.city||p.countrycode!=='UZ'))return Response.json({outside:true},{status:422});
    const property=nearby[0]?.properties;
    if(property?.street&&property.housenumber&&nearby[0].geometry.type==='Point'){
      const [longitude,latitude]=nearby[0].geometry.coordinates;
      const meters=Math.hypot((latitude-point.latitude)*111000,(longitude-point.longitude)*84000);
      if(meters<=30)address=[property.street+' '+property.housenumber,property.district,city].filter(Boolean).join(', ');
    }
  }catch{}
  return Response.json({address,location:formatDeliveryPoint(point)});
}

export async function POST(request){
  if(!await currentUser())return Response.json({}, {status:401});
  const input=await request.json().catch(()=>null);
  const city=Object.hasOwn(cityLabel,input?.locale)?cityLabel[input.locale]:cityLabel.ru;
  if(typeof input?.location==='string')return reverse(input,city,request);
  const query=typeof input?.query==='string'?input.query.trim():'';
  if(query.length<2||query.length>180)return Response.json({results:[]},{status:400});
  // OSM indexes this road by its Uzbek name.
  const lookup=query.replace(/^малая\s+кольцевая(?:\s+(?:автодорога|дорога))?(?=$|[\s,])/i,'Kichik Halqa');
  const number=lookup.match(/\b(\d[\dA-Za-zА-Яа-я/-]*)\s*$/)?.[1];
  const requestedStreet=number?lookup.slice(0,lookup.lastIndexOf(number)):lookup;
  const params=new URLSearchParams({q:lookup+', Tashkent',countrycode:'UZ',limit:'16'});
  if(input?.locale==='en')params.set('lang','en');
  try{
    const features=await photon('api',params,request);
    const results=new Map();
    for(const feature of features){
      const p=feature.properties;
      if(p.countrycode!=='UZ'||!isTashkent(p.city)||feature.geometry.type!=='Point')continue;
      const [longitude,latitude]=feature.geometry.coordinates;
      if(!Number.isFinite(latitude)||!Number.isFinite(longitude))continue;
      const house=Boolean(p.street&&p.housenumber);
      if(number?!house||!p.housenumber.toLowerCase().startsWith(number.toLowerCase()):p.type!=='street'||!p.name)continue;
      const street=house?p.street:p.name;
      if(!matchesStreet(requestedStreet,street))continue;
      const displayStreet=input?.locale==='ru'&&/^kichik halqa/i.test(street)?'Малая кольцевая':street;
      const address=[house?displayStreet+' '+p.housenumber:displayStreet,p.district,city].filter(Boolean).join(', ');
      const location=house?formatDeliveryPoint({latitude,longitude}):null;
      if(!results.has(address))results.set(address,{address,location,street:displayStreet});
      if(results.size===5)break;
    }
    return Response.json({results:[...results.values()]});
  }catch{
    return Response.json({}, {status:502});
  }
}
