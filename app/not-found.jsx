import { getLocale } from "./get-locale";
import Link from 'next/link';
export default async function NotFound(){const {t}=await getLocale();return <div className="empty"><h1>{t("Страница не найдена")}</h1><Link className="primary" href="/catalog">{t("В каталог")}</Link></div>}
