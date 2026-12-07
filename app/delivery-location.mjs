export function parseDeliveryPoint(input){
  if(typeof input!=='string')return null;
  const match=input.trim().match(/^([+-]?\d{1,3}(?:\.\d{1,12})?)\s*,\s*([+-]?\d{1,3}(?:\.\d{1,12})?)$/);
  if(!match)return null;
  const latitude=Number(match[1]);
  const longitude=Number(match[2]);
  if(Math.abs(latitude)>90||Math.abs(longitude)>180)return null;
  return {latitude,longitude};
}

export function deliveryMapUrl(location){
  if(!location||!Number.isFinite(location.latitude)||!Number.isFinite(location.longitude))return null;
  const query=new URLSearchParams({api:'1',query:location.latitude+','+location.longitude});
  return 'https://www.google.com/maps/search/?'+query;
}

export const tashkentCenter={latitude:41.311081,longitude:69.240562};

export function isNearTashkent({latitude,longitude}){
  return latitude>=41.19&&latitude<=41.44&&longitude>=69.08&&longitude<=69.49;
}

export function formatDeliveryPoint({latitude,longitude}){
  return latitude.toFixed(6)+', '+longitude.toFixed(6);
}
