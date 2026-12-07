import { currentUser } from '../account-store';
import { OrderForm } from '../views';
export default async function Page(){
  const user=await currentUser();
  return <OrderForm custom contact={user?{name:user.name,phone:user.phone}:null}/>;
}
