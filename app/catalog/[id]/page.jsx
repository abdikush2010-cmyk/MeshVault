import { notFound } from 'next/navigation';
import { getProducts } from '../../catalog-store';
import { currentUser } from '../../account-store';
import { Reviews } from '../../reviews';
import { getProductReviews } from '../../review-store';
import { hasPurchasedProduct } from '../../order-store.mjs';
import { Product } from '../../views';
export default async function Page({params}){
  const {id}=await params;
  const product=(await getProducts()).find(p=>p.id===id);
  if(!product)notFound();
  const user=await currentUser();
  const canReview=user?await hasPurchasedProduct(user.id,id):false;
  const reviewData=await getProductReviews(id,user?.id);
  return <Product product={product} reviews={<Reviews key={id} productId={id} canReview={canReview} {...reviewData}/>}/>;
}



