import { numberLocale, translate } from './translations';
export const categorySlugs = ['', 'home', 'desk', 'figures'];
export const categories = ['Все модели','Для дома','Рабочий стол','Фигурки'];
export const products = [
  { id:'wave', name:'Ваза Wave', category:1, price:89000, color:'#d9c8b7', material:'PLA', size:'180 × 110 мм', description:'Скульптурная ваза с волнообразным силуэтом. Подходит для сухоцветов.' },
  { id:'grid', name:'Органайзер Grid', category:2, price:119000, color:'#b7bda7', material:'PLA', size:'200 × 120 мм', description:'Настольный лоток с отделениями для ручек и мелочей.' },
  { id:'wolf', name:'Скульптура Low Poly Wolf', category:3, price:149000, color:'#948e86', material:'PLA', size:'160 × 125 мм', description:'Геометрическая скульптура волка с матовой поверхностью.' },
  { id:'dragon', name:'Шарнирный дракон', category:3, price:99000, color:'#c8bdd9', material:'PLA', size:'260 мм', description:'Фигурка с подвижными сегментами, напечатанная одним изделием.' },
  { id:'terra', name:'Кашпо Terra', category:1, price:79000, color:'#d4a693', material:'PLA', size:'100 × 100 мм', description:'Гранёное кашпо для небольших растений. Растение в комплект не входит.' },
  { id:'arc', name:'Подставка Arc', category:2, price:69000, color:'#d6cab9', material:'PETG', size:'105 × 85 мм', description:'Изогнутая настольная подставка для смартфона.' },
];
const currencies={ru:'сум',uz:'so‘m',en:'UZS'};
export const money=(value,locale='ru')=>new Intl.NumberFormat(numberLocale[locale]).format(value)+' '+currencies[locale];
export const salePrice = product => Math.max(1,Math.round(product.price*(100-(product.discount||0))/100));
export const deliveryCost = (method, subtotal) => method === 'courier' && subtotal < 500000 ? 30000 : 0;

export function matchesQuery(product,query,locale='ru'){
    const texts=[product.name,categories[product.category],translate(locale,product.name),translate(locale,categories[product.category])];
  const normalize=text=>text.toLowerCase().replace(/[‘’ʻʼ`']/g,'');
  return normalize(texts.join(' ')).includes(normalize(query.trim()));
}


