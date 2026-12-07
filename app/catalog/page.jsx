import { categorySlugs } from '../catalog';
import { Catalog } from '../views';

export default async function Page({searchParams}){
  const {category,q} = await searchParams;
  const selected = Math.max(0,categorySlugs.indexOf(category));
  const query=typeof q==='string'?q.trim().slice(0,100):'';
  return <Catalog key={query} initialCategory={selected} query={query}/>;
}


