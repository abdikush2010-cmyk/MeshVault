import 'leaflet/dist/leaflet.css';
import '@fontsource-variable/inter';
import './style.css';
import { ShopShell } from './shop';
import { LocaleProvider } from './locale';
import { getProducts } from './catalog-store';
import { currentUser } from './account-store';
import { getLocale } from './get-locale';

export async function generateMetadata(){
  const {t}=await getLocale();
  return {title:'MeshVault — '+t('3D-печать'),icons:{icon:'/meshvault.svg'},description:t('Каталог 3D-печатных изделий и печать на заказ.')};
}

export default async function Layout({children}){
  const [{locale},user]=await Promise.all([getLocale(),currentUser()]);
  return <html lang={locale}><body><LocaleProvider locale={locale}><ShopShell products={await getProducts()} accountId={user?.id}>{children}</ShopShell></LocaleProvider></body></html>;
}

