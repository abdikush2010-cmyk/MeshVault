import { getLocale } from "../get-locale";
import Link from 'next/link';
import { Box, PackageCheck, Printer } from 'lucide-react';
export default async function About(){const {t}=await getLocale();return <>
  <div className="page-heading"><h1>{t("О студии")}</h1><p>MeshVault · {t("Ташкент")}</p></div>
  <section className="info-grid">
    <article className="surface"><Box/><h2>{t("Что мы печатаем")}</h2><p>{t("Предметы для дома и рабочего стола, фигурки и детали по индивидуальным проектам. Материал и размеры указаны в карточках изделий.")}</p></article>
    <article className="surface"><Printer/><h2>{t("Печать по вашему проекту")}</h2><p>{t("Опишите задачу, укажите размеры и количество. Если у вас есть STL или 3MF, приложите ссылку в описании.")}</p><Link href="/print" className="text-link">{t("Оставить заявку")}</Link></article>
    <article className="surface"><PackageCheck/><h2>{t("Доставка")}</h2><p>{t("Доставка по Ташкенту стоит 30 000 сум. При заказе от 500 000 сум доставка бесплатна.")}</p></article>
  </section>
</>}
