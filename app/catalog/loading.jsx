import { getLocale } from '../get-locale';
import { LoadingFrame } from '../loading-frame';

export default async function Loading(){
  const {t}=await getLocale();
  return <LoadingFrame label={t('Каталог 3D-печати')} variant="catalog"/>;
}
