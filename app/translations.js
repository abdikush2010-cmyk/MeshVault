export const languages={ru:'Русский',uz:'O‘zbekcha',en:'English'};
export function translate(locale,text){return locale==='ru' ? text : messages[text]?.[locale==='uz'?1:0] ?? text;}
export const numberLocale={ru:'ru-RU',uz:'uz-Latn-UZ',en:'en-US'};
const messages={
  "Удалить товар": ["Delete product", "Mahsulotni o‘chirish"],
  "Товар удалён.": ["Product deleted.", "Mahsulot o‘chirildi."],
  "Не удалось удалить товар.": ["Couldn’t delete the product.", "Mahsulotni o‘chirib bo‘lmadi."],
  "Товар исчезнет из каталога. Прошлые заказы сохранятся.": ["The product will disappear from the catalog. Past orders will be kept.", "Mahsulot katalogdan olib tashlanadi. Avvalgi buyurtmalar saqlanadi."],
  "Подтвердить удаление": ["Confirm deletion", "O‘chirishni tasdiqlash"],
  "Выбрать на карте": ["Choose on map", "Xaritadan tanlash"],
  "Карта Ташкента": ["Map of Tashkent", "Toshkent xaritasi"],
  "Выберите точку в Ташкенте.": ["Choose a location in Tashkent.", "Toshkent ichidan nuqta tanlang."],
  "Нажмите на дом или переместите карту под метку.": ["Tap the building or move the map under the pin.", "Uyga bosing yoki xaritani belgi ostiga suring."],
  "Подтвердить точку": ["Confirm location", "Nuqtani tasdiqlash"],
  "Проверяем точку…": ["Checking location…", "Nuqta tekshirilmoqda…"],
  "Геолокация недоступна. Выберите точку на карте.": ["Location is unavailable. Choose a point on the map.", "Joylashuv aniqlanmadi. Xaritadan nuqta tanlang."],
  "Не удалось сохранить точку. Попробуйте ещё раз.": ["Couldn’t save the location. Try again.", "Nuqtani saqlab bo‘lmadi. Qayta urinib ko‘ring."],
  "Не удалось открыть карту.": ["Couldn’t open the map.", "Xaritani ochib bo‘lmadi."],
  "Точка на карте": ["Map pin", "Xaritadagi nuqta"],
  "Закрыть": ["Close", "Yopish"],
  "Скидка, %": ["Discount (%)", "Chegirma, %"],
  "Фото товара": ["Product photo", "Mahsulot rasmi"],
  "Выбрать фото": ["Choose photo", "Rasm tanlash"],
  "Или ссылка на фото": ["Or enter a photo URL", "Yoki rasm havolasini kiriting"],
  "JPG, PNG или WebP, до 5 МБ.": ["JPG, PNG or WebP, up to 5 MB.", "JPG, PNG yoki WebP, 5 MB gacha."],
  "Выберите JPG, PNG или WebP размером до 5 МБ.": ["Choose a JPG, PNG or WebP image up to 5 MB.", "5 MB gacha JPG, PNG yoki WebP rasmni tanlang."],
  "Проверьте поля товара. Для нового товара нужны уникальный код и фото.": ["Check the product fields. A new product needs a unique code and photo.", "Mahsulot maydonlarini tekshiring. Yangi mahsulot uchun noyob kod va rasm kerak."],
  "Новые заказы": ["New orders", "Yangi buyurtmalar"],
  "Сводка магазина": ["Store overview", "Do‘kon holati"],
  "Последние заказы": ["Recent orders", "So‘nggi buyurtmalar"],
  "Все заказы": ["All orders", "Barcha buyurtmalar"],
  "Дашборд": ["Dashboard", "Boshqaruv paneli"],
  "Заказы": ["Orders", "Buyurtmalar"],
  "Мессенджер": ["Messenger", "Xabarlar"],
  "Разделы админ-панели": ["Admin sections", "Boshqaruv bo‘limlari"],
  "Код товара": ["Product code", "Mahsulot kodi"],
  "Название": ["Name", "Nomi"],
  "Цена, сум": ["Price (UZS)", "Narxi, so‘m"],
  "Категория": ["Category", "Kategoriya"],
  "Описание": ["Description", "Tavsif"],
  "Ссылка на фото": ["Photo URL", "Rasm havolasi"],
  "Скрыть из каталога": ["Hide from catalog", "Katalogdan yashirish"],
  "Скрыт": ["Hidden", "Yashirilgan"],
  "Сохранить товар": ["Save product", "Mahsulotni saqlash"],
  "Добавить товар": ["Add product", "Mahsulot qo‘shish"],
  "Открыть в Google Картах": ["Open in Google Maps", "Google Xaritalarda ochish"],
  "Статус заказа": ["Order status", "Buyurtma holati"],
  "Обновить статус": ["Update status", "Holatni yangilash"],
  "Фото отзыва": ["Review photo", "Sharh rasmi"],
  "Видео отзыва": ["Review video", "Sharh videosi"],
  "Удаление отзыва": ["Delete review", "Sharhni o‘chirish"],
  "Удалить отзыв и вложения": ["Delete review and attachments", "Sharh va biriktirmalarni o‘chirish"],
  "Ожидают обработки": ["Awaiting processing", "Ko‘rib chiqilmoqda"],
  "Получено заказов": ["Delivered orders", "Yetkazilgan buyurtmalar"],
  "Сумма полученных заказов": ["Delivered order total", "Yetkazilgan buyurtmalar summasi"],
  "Товары в каталоге": ["Products in catalog", "Katalogdagi mahsulotlar"],
  "Открытые диалоги": ["Open conversations", "Ochiq suhbatlar"],
  "Проверьте поля. Для нового товара нужен уникальный код и ссылка на изображение.": ["Check the fields. A new product needs a unique code and an image URL.", "Maydonlarni tekshiring. Yangi mahsulot uchun noyob kod va rasm havolasi kerak."],
  "Не удалось обновить статус заказа.": ["Couldn’t update the order status.", "Buyurtma holatini yangilab bo‘lmadi."],
  "Диалоги": ["Conversations", "Suhbatlar"],
  "Выберите диалог": ["Select a conversation", "Suhbatni tanlang"],
  "Назад к диалогам": ["Back to conversations", "Suhbatlarga qaytish"],
  "Войдите в профиль.": ["Sign in to your profile.","Profilingizga kiring."],
  "Добавьте телефон в профиле.": ["Add a phone number in your profile.","Profilingizga telefon raqamini qo‘shing."],
  "Проверьте номер телефона.": ["Check your phone number.","Telefon raqamingizni tekshiring."],
  "Проверьте адрес доставки.": ["Check the delivery address.","Yetkazib berish manzilini tekshiring."],
  "Номер телефона сохранён.": ["Phone number saved.","Telefon raqami saqlandi."],
  "Сколько стоит доставка?": ["How much does delivery cost?","Yetkazib berish narxi qancha?"],
  "Доставка по Ташкенту стоит 30 000 сум. При заказе от 500 000 сум доставка бесплатна.": ["Delivery in Tashkent costs 30,000 UZS. Orders of 500,000 UZS or more are delivered for free.","Toshkent bo‘ylab yetkazib berish 30 000 so‘m. 500 000 so‘mdan boshlab yetkazib berish bepul."],
  "Где посмотреть статус заказа?": ["Where can I check my order status?","Buyurtma holatini qayerda ko‘rsam bo‘ladi?"],
  "Статус заказа доступен в профиле в разделе «Мои заказы».": ["Check My orders in your profile.","Profilingizdagi «Buyurtmalarim» bo‘limini tekshiring."],
  "Где появится ответ поддержки?": ["Where can I see the support reply?","Yordam javobini qayerda ko‘raman?"],
  "Ответ появится в разделе «Мои обращения» на этой странице. Там же можно продолжить переписку.": ["Replies appear under My requests on this page. You can continue the conversation there.","Javob shu sahifadagi «Mening murojaatlarim» bo‘limida chiqadi. Suhbatni o‘sha yerda davom ettirishingiz mumkin."],
  "Мои обращения": ["My requests","Mening murojaatlarim"],
  "Обращений пока нет.": ["No requests yet.","Hozircha murojaatlar yo‘q."],
  "Есть сообщения": ["Messages available","Xabarlar bor"],
  "Ответ появится в чате на этой странице.": ["The reply will appear in the chat on this page.","Javob shu sahifadagi chatda chiqadi."],
  "Часто задаваемые вопросы": ["Frequently asked questions","Ko‘p beriladigan savollar"],
  "Готовим автоответ…": ["Preparing an automated reply…","Avtomatik javob tayyorlanmoqda…"],
  "Автоответ FAQ": ["Automated FAQ reply","Avtomatik javob"],
  "Диалог закрыт": ["Chat closed","Suhbat yopilgan"],
  "Диалог закрыт.": ["This chat is closed.","Bu suhbat yopilgan."],
  "Диалог открыт": ["Chat open","Suhbat ochiq"],
  "Закрыть диалог": ["Close chat","Suhbatni yopish"],
  "Назад": ["Back","Orqaga"],
  "Сообщения": ["Messages","Xabarlar"],
  "Вы": ["You","Siz"],
  "Клиент": ["Customer","Mijoz"],
  "Напишите ответ клиенту…": ["Write a reply to the customer…","Mijozga javob yozing…"],
  "Напишите сообщение...": ["Write a message...","Xabar yozing..."],
  "Добавьте номер дома.": ["Add the house number.","Uy raqamini kiriting."],
  "Улица и номер дома": ["Street and house number","Ko‘cha va uy raqami"],
  "Найти адрес": ["Find address","Manzilni topish"],
  "Ищем адрес…": ["Finding address…","Manzil qidirilmoqda…"],
  "Выберите свой адрес из списка.": ["Choose your address from the list.","Ro‘yxatdan manzilingizni tanlang."],
  "Адрес не найден. Проверьте улицу и номер дома.": ["Address not found. Check the street and house number.","Manzil topilmadi. Ko‘cha va uy raqamini tekshiring."],
  "Поиск адреса недоступен. Попробуйте ещё раз.": ["Address search is unavailable. Try again.","Manzil qidiruvi ishlamayapti. Qayta urinib ko‘ring."],
  "Найдите и выберите адрес доставки.": ["Find and select a delivery address.","Yetkazib berish manzilini toping va tanlang."],
  "Точка доставки": ["Delivery location","Yetkazish nuqtasi"],
  "Необязательно": ["Optional","Ixtiyoriy"],
  "Моё местоположение": ["Use my location","Joylashuvimdan foydalanish"],
  "Определяем местоположение…": ["Getting your location…","Joylashuv aniqlanmoqda…"],
  "Проверить на карте": ["Check on map","Xaritada tekshirish"],
  "Укажите координаты точки доставки.": ["Enter coordinates for the delivery location.","Yetkazish nuqtasi koordinatalarini kiriting."],
  "Если вы не на месте доставки, скопируйте координаты нужной точки из Google Карт.": ["If you’re elsewhere, copy the delivery point’s coordinates from Google Maps.","Boshqa joyda bo‘lsangiz, yetkazish nuqtasi koordinatalarini Google Xaritalardan nusxalang."],
  "Не удалось определить местоположение. Введите координаты вручную.": ["Couldn’t get your location. Enter coordinates manually.","Joylashuv aniqlanmadi. Koordinatalarni qo‘lda kiriting."],
  "Чат с поддержкой": ["Support chat","Yordam chati"],
  "Сообщений пока нет.": ["No messages yet.","Hozircha xabarlar yo‘q."],
  "Непрочитанные сообщения": ["Unread messages","O‘qilmagan xabarlar"],
  "Загрузка…": ["Loading…","Yuklanmoqda…"],
  "Сообщение": ["Message","Xabar"],
  "Отправить сообщение": ["Send message","Xabar yuborish"],
  "Напишите сообщение до 1200 символов.": ["Write a message of up to 1200 characters.","1200 belgigacha xabar yozing."],
  "Обращение не найдено.": ["Request not found.","Murojaat topilmadi."],
  "В работе": ["In progress","Jarayonda"],
  "Передан курьеру": ["With the courier","Kuryerga topshirildi"],
  "Отменён": ["Cancelled","Bekor qilingan"],
  "Админ-панель": ["Admin panel","Boshqaruv paneli"],
  "Итого за товары": ["Items subtotal","Mahsulotlar jami"],
  "Уже в корзине": ["Already in cart","Savatda bor"],
  "Отзыв доступен после получения товара.": ["You can review this product after receiving it.","Mahsulotni olganingizdan keyin sharh yozishingiz mumkin."],
  "Получен": ["Received","Qabul qilingan"],
  "Ожидает выполнения": ["Awaiting fulfillment","Bajarilishi kutilmoqda"],
  "Мой отзыв": ["My review","Mening sharhim"],
  "Видео к отзыву": ["Review video","Sharh videosi"],
  "Фото к отзыву": ["Review photo","Sharh surati"],
  "Убрать вложение": ["Remove attachment","Ilovani olib tashlash"],
  "Добавить фото или видео": ["Add photos or a video","Surat yoki video qo‘shish"],
  "Можно прикрепить до 3 фото и 1 видео. Фото до 5 МБ, видео до 20 МБ.": ["Attach up to 3 photos and 1 video. Photos up to 5 MB, video up to 20 MB.","3 tagacha surat va 1 ta video ilova qiling. Surat 5 MB, video 20 MB gacha."],
  "Поддерживаются фото JPG, PNG, WebP и видео MP4 или WebM.": ["Supported formats: JPG, PNG, WebP, MP4, and WebM.","JPG, PNG, WebP suratlar va MP4 yoki WebM videolar qo‘llanadi."],
  "Редактировать отзыв": ["Edit review","Sharhni tahrirlash"],
  "Сохранить изменения": ["Save changes","O‘zgarishlarni saqlash"],
  "Отмена": ["Cancel","Bekor qilish"],
  "Изменения сохранены.": ["Changes saved.","O‘zgarishlar saqlandi."],
  "Отзыв не найден.": ["Review not found.","Sharh topilmadi."],
  "Отзывы": ["Reviews","Sharhlar"],
  "Отзывов пока нет.": ["No reviews yet.","Hozircha sharhlar yo‘q."],
  "Оценка": ["Rating","Baho"],
  "Оставить отзыв": ["Write a review","Sharh yozish"],
  "Ваш отзыв": ["Your review","Sharhingiz"],
  "Опубликовать отзыв": ["Post review","Sharhni e’lon qilish"],
  "Войдите, чтобы оставить отзыв.": ["Sign in to write a review.","Sharh yozish uchun kiring."],
  "Выберите оценку и напишите от 5 до 1000 символов.": ["Choose a rating and write 5 to 1000 characters.","Baho tanlang va 5–1000 belgidan iborat sharh yozing."],
  "Вы уже оставили отзыв об этом товаре.": ["You already reviewed this product.","Bu mahsulotga sharh qoldirgansiz."],
  "Отзыв опубликован.": ["Your review was published.","Sharhingiz e’lon qilindi."],
  "Все модели": [
    "All models",
    "Barcha modellar"
  ],
  "Для дома": [
    "Home",
    "Uy uchun"
  ],
  "Рабочий стол": [
    "Desk",
    "Ish stoli"
  ],
  "Фигурки": [
    "Figurines",
    "Haykalchalar"
  ],
  "Ваза Wave": [
    "Wave vase",
    "Wave vazasi"
  ],
  "Органайзер Grid": [
    "Grid organizer",
    "Grid organayzeri"
  ],
  "Скульптура Low Poly Wolf": [
    "Low Poly Wolf sculpture",
    "Low Poly Wolf haykali"
  ],
  "Шарнирный дракон": [
    "Articulated dragon",
    "Bo‘g‘imli ajdarho"
  ],
  "Кашпо Terra": [
    "Terra planter",
    "Terra gultuvagi"
  ],
  "Подставка Arc": [
    "Arc stand",
    "Arc tagligi"
  ],
  "Скульптурная ваза с волнообразным силуэтом. Подходит для сухоцветов.": [
    "A sculptural vase with a wavy silhouette. Ideal for dried flowers.",
    "To‘lqinsimon shakldagi dekorativ vaza. Quritilgan gullarga mos."
  ],
  "Настольный лоток с отделениями для ручек и мелочей.": [
    "A desktop tray with compartments for pens and small items.",
    "Ruchkalar va mayda buyumlar uchun bo‘limli stol organayzeri."
  ],
  "Геометрическая скульптура волка с матовой поверхностью.": [
    "A geometric wolf sculpture with a matte finish.",
    "Mat yuzali geometrik bo‘ri haykali."
  ],
  "Фигурка с подвижными сегментами, напечатанная одним изделием.": [
    "A movable figure printed in one piece.",
    "Bir butun holda bosilgan, harakatlanuvchi bo‘g‘imli haykalcha."
  ],
  "Гранёное кашпо для небольших растений. Растение в комплект не входит.": [
    "A faceted planter for small plants. Plant sold separately.",
    "Kichik o‘simliklar uchun qirrali gultuvak. O‘simlik to‘plamga kirmaydi."
  ],
  "Изогнутая настольная подставка для смартфона.": [
    "A curved desktop stand for a smartphone.",
    "Smartfon uchun egri stol tagligi."
  ],
  "Каталог": [
    "Catalog",
    "Katalog"
  ],
  "Корзина": [
    "Cart",
    "Savat"
  ],
  "Профиль": [
    "Profile",
    "Profil"
  ],
  "Поддержка": [
    "Support",
    "Yordam"
  ],
  "Категории каталога": [
    "Catalog categories",
    "Katalog toifalari"
  ],
  "Разделы магазина": [
    "Shop sections",
    "Do‘kon bo‘limlari"
  ],
  "Мой профиль": [
    "My profile",
    "Mening profilim"
  ],
  "Корзина, товаров: ": [
    "Cart items: ",
    "Savatdagi mahsulotlar: "
  ],
  "Достигнут лимит в 20 шт.": [
    "The limit is 20 units.",
    "Eng ko‘pi 20 dona."
  ],
  "Добавлено в корзину": [
    "Added to cart",
    "Savatga qo‘shildi"
  ],
  "Язык": [
    "Language",
    "Til"
  ],
  "Каталог 3D-печати": [
    "3D print catalog",
    "3D bosma katalogi"
  ],
  "Поиск по каталогу": [
    "Search the catalog",
    "Katalogdan qidirish"
  ],
  "Сортировка": [
    "Sort",
    "Saralash"
  ],
  "Сначала дешевле": [
    "Price: low to high",
    "Avval arzonlari"
  ],
  "Сначала дороже": [
    "Price: high to low",
    "Avval qimmatlari"
  ],
  "Модели не найдены": [
    "No models found",
    "Modellar topilmadi"
  ],
  "Показать все модели": [
    "Show all models",
    "Barcha modellarni ko‘rsatish"
  ],
  "Материал": [
    "Material",
    "Material"
  ],
  "Размер": [
    "Size",
    "O‘lcham"
  ],
  "В корзину": [
    "Add to cart",
    "Savatga qo‘shish"
  ],
  "Доставка и получение": [
    "Delivery and pickup",
    "Yetkazib berish va olib ketish"
  ],
  "Другие модели": [
    "Other models",
    "Boshqa modellar"
  ],
  "Количество и стоимость изделий": [
    "Item quantities and prices",
    "Buyumlar soni va narxi"
  ],
  "Открываем корзину…": [
    "Opening your cart…",
    "Savat ochilmoqda…"
  ],
  "Корзина пуста": [
    "Your cart is empty",
    "Savatingiz bo‘sh"
  ],
  "Перейти в каталог": [
    "Browse catalog",
    "Katalogga o‘tish"
  ],
  " / шт.": [
    " / unit",
    " / dona"
  ],
  "Уменьшить: ": [
    "Decrease: ",
    "Kamaytirish: "
  ],
  "Увеличить: ": [
    "Increase: ",
    "Ko‘paytirish: "
  ],
  "Удалить: ": [
    "Remove: ",
    "Olib tashlash: "
  ],
  "Ваш заказ": [
    "Your order",
    "Buyurtmangiz"
  ],
  "Товары": [
    "Items",
    "Mahsulotlar"
  ],
  "Стоимость доставки зависит от способа получения.": [
    "Delivery cost depends on the selected method.",
    "Yetkazib berish narxi tanlangan usulga bog‘liq."
  ],
  "Оформить заказ": [
    "Checkout",
    "Buyurtmani rasmiylashtirish"
  ],
  "Заявка принята": [
    "Request received",
    "Ariza qabul qilindi"
  ],
  "Номер заявки ": [
    "Request number ",
    "Ariza raqami "
  ],
  ". Свяжемся по указанному телефону.": [
    ". We will contact you at the phone number provided.",
    ". Ko‘rsatilgan telefon raqami orqali bog‘lanamiz."
  ],
  "В каталог": [
    "Back to catalog",
    "Katalogga"
  ],
  "Назад в корзину": [
    "Back to cart",
    "Savatga qaytish"
  ],
  "Загружаем заказ…": [
    "Loading your order…",
    "Buyurtma yuklanmoqda…"
  ],
  "Добавьте товары для оформления": [
    "Add items to place an order",
    "Buyurtma berish uchun mahsulot qo‘shing"
  ],
  "Печать на заказ": [
    "Custom printing",
    "Buyurtma asosida chop etish"
  ],
  "Оформление заказа": [
    "Checkout",
    "Buyurtmani rasmiylashtirish"
  ],
  "Напишите нам, если нужна помощь с товаром или заказом": [
    "Contact us for help with a product or order",
    "Mahsulot yoki buyurtma bo‘yicha yordam kerak bo‘lsa, yozing"
  ],
  "Опишите задачу, чтобы мы могли рассчитать стоимость": [
    "Describe your project so we can give you a quote",
    "Narxini hisoblashimiz uchun loyihani tasvirlab bering"
  ],
  "Контактные данные и способ получения": [
    "Contact and delivery details",
    "Aloqa ma’lumotlari va olish usuli"
  ],
  "Обращение": [
    "Support request",
    "Murojaat"
  ],
  "Контакты и проект": [
    "Contact and project",
    "Aloqa va loyiha"
  ],
  "Контактные данные": [
    "Contact details",
    "Aloqa ma’lumotlari"
  ],
  "Имя": [
    "Name",
    "Ism"
  ],
  "Ваше имя": [
    "Your name",
    "Ismingiz"
  ],
  "Телефон": [
    "Phone",
    "Telefon"
  ],
  "Ваш вопрос": [
    "Your question",
    "Savolingiz"
  ],
  "Описание проекта": [
    "Project description",
    "Loyiha tavsifi"
  ],
  "Опишите вопрос и укажите номер заказа, если он есть": [
    "Describe the issue and include your order number if you have one",
    "Savolingizni yozing va buyurtma raqami bo‘lsa ko‘rsating"
  ],
  "Деталь, размеры, количество, ссылка на STL или 3MF": [
    "Part, dimensions, quantity, and STL or 3MF link",
    "Detal, o‘lchamlar, soni va STL yoki 3MF havolasi"
  ],
  "Способ получения": [
    "Delivery method",
    "Olish usuli"
  ],
  "Самовывоз, Ташкент": [
    "Pickup in Tashkent",
    "Toshkentda olib ketish"
  ],
  "Курьер, Ташкент": [
    "Courier in Tashkent",
    "Toshkentda kuryer"
  ],
  "Адрес доставки": [
    "Delivery address",
    "Yetkazib berish manzili"
  ],
  "Отправляем…": [
    "Sending…",
    "Yuborilmoqda…"
  ],
  "Отправить заявку": [
    "Send request",
    "Ariza yuborish"
  ],
  "Вопросы о доставке и оплате": [
    "Delivery and payment questions",
    "Yetkazib berish va to‘lov bo‘yicha savollar"
  ],
  "Информация о студии": [
    "Studio information",
    "Studiya haqida"
  ],
  "Что указать в заявке": [
    "What to include",
    "Arizada nimani ko‘rsatish kerak"
  ],
  "Размеры, количество и назначение детали. Если модель готова, добавьте ссылку на STL или 3MF.": [
    "Include the dimensions, quantity, and intended use. If you have a model, share a link to the STL or 3MF file.",
    "Detal o‘lchamlari, soni va vazifasini yozing. Model tayyor bo‘lsa, STL yoki 3MF havolasini qo‘shing."
  ],
  "Доставка": [
    "Delivery",
    "Yetkazib berish"
  ],
  "Бесплатно": [
    "Free",
    "Bepul"
  ],
  "Итого": [
    "Total",
    "Jami"
  ],
  "Оплата при получении после подтверждения.": [
    "Pay on receipt after confirmation.",
    "Tasdiqlangandan so‘ng, buyurtmani olganda to‘lang."
  ],
  "Войдите, чтобы видеть историю заказов.": [
    "Sign in to see your order history.",
    "Buyurtmalar tarixini ko‘rish uchun kiring."
  ],
  "Мои заказы": [
    "My orders",
    "Buyurtmalarim"
  ],
  "Индивидуальная печать": [
    "Custom print",
    "Individual buyurtma"
  ],
  "Заказов пока нет": [
    "No orders yet",
    "Hozircha buyurtmalar yo‘q"
  ],
  "Вход или регистрация": [
    "Sign in or sign up",
    "Kirish yoki ro‘yxatdan o‘tish"
  ],
  "Вход": [
    "Sign in",
    "Kirish"
  ],
  "Регистрация": [
    "Sign up",
    "Ro‘yxatdan o‘tish"
  ],
  "Email": [
    "Email",
    "Elektron pochta"
  ],
  "Пароль": [
    "Password",
    "Parol"
  ],
  "Подождите…": [
    "Please wait…",
    "Kuting…"
  ],
  "Выйти": [
    "Sign out",
    "Chiqish"
  ],
  "Создать аккаунт": [
    "Create account",
    "Hisob yaratish"
  ],
  "Войти": [
    "Sign in",
    "Kirish"
  ],
  "Страница не найдена": [
    "Page not found",
    "Sahifa topilmadi"
  ],
  "О студии": [
    "About the studio",
    "Studiya haqida"
  ],
  "Ташкент": [
    "Tashkent",
    "Toshkent"
  ],
  "Что мы печатаем": [
    "What we print",
    "Nimalarni chop etamiz"
  ],
  "Предметы для дома и рабочего стола, фигурки и детали по индивидуальным проектам. Материал и размеры указаны в карточках изделий.": [
    "Home and desk accessories, figurines, and custom parts. Materials and dimensions are listed on each product page.",
    "Uy va ish stoli buyumlari, haykalchalar va individual detallar. Material va o‘lchamlar mahsulot sahifasida ko‘rsatilgan."
  ],
  "Печать по вашему проекту": [
    "Print your own design",
    "Loyihangiz bo‘yicha chop etish"
  ],
  "Опишите задачу, укажите размеры и количество. Если у вас есть STL или 3MF, приложите ссылку в описании.": [
    "Describe the project, dimensions, and quantity. Include a link to your STL or 3MF file if you have one.",
    "Loyihani tasvirlang, o‘lchamlar va sonini yozing. STL yoki 3MF fayl bo‘lsa, havolasini qo‘shing."
  ],
  "Оставить заявку": [
    "Submit a request",
    "Ariza qoldirish"
  ],
  "Самовывоз": [
    "Pickup",
    "Olib ketish"
  ],
  "Бесплатный самовывоз в Ташкенте. Место и время согласуем после оформления заказа.": [
    "Free pickup in Tashkent. We arrange the location and time after you place the order.",
    "Toshkentda olib ketish bepul. Buyurtmadan so‘ng joy va vaqtni kelishamiz."
  ],
  "Доставка и оплата": [
    "Delivery and payment",
    "Yetkazib berish va to‘lov"
  ],
  "Курьер по Ташкенту — 30 000 сум. От 500 000 сум доставка бесплатна. Оплата при получении после подтверждения заказа.": [
    "Courier delivery in Tashkent costs 30,000 UZS. Orders of 500,000 UZS or more ship free. Pay on receipt after confirmation.",
    "Toshkent bo‘ylab kuryer 30 000 so‘m. 500 000 so‘mdan boshlab yetkazib berish bepul. Tasdiqlangandan so‘ng buyurtmani olganda to‘lang."
  ],
  "Каталог 3D-печатных изделий и печать на заказ.": [
    "3D printed products and custom printing.",
    "3D bosma mahsulotlar katalogi va buyurtma asosida chop etish."
  ],
  "3D-печать": [
    "3D printing",
    "3D bosma"
  ],
  "Обновите страницу и повторите попытку.": [
    "Refresh the page and try again.",
    "Sahifani yangilab, qayta urinib ko‘ring."
  ],
  "Проверьте имя и номер телефона.": [
    "Check your name and phone number.",
    "Ism va telefon raqamini tekshiring."
  ],
  "Добавьте описание задачи от 10 до 1200 символов.": [
    "Enter a description of 10 to 1200 characters.",
    "10–1200 belgidan iborat tavsif kiriting."
  ],
  "Проверьте способ получения и адрес.": [
    "Check the delivery method and address.",
    "Olish usuli va manzilni tekshiring."
  ],
  "Добавьте товары в корзину.": [
    "Add items to your cart.",
    "Mahsulotlarni savatga qo‘shing."
  ],
  "Проверьте количество товаров.": [
    "Check the item quantities.",
    "Mahsulotlar sonini tekshiring."
  ],
  "Заказ обрабатывается. Повторите попытку.": [
    "The order is being processed. Try again.",
    "Buyurtma ko‘rib chiqilmoqda. Qayta urinib ko‘ring."
  ],
  "Откройте форму заново.": [
    "Reopen the form and try again.",
    "Shaklni qayta ochib urinib ko‘ring."
  ],
  "Не удалось сохранить заявку. Повторите попытку.": [
    "Could not save the request. Try again.",
    "Arizani saqlab bo‘lmadi. Qayta urinib ko‘ring."
  ],
  "Недопустимый источник запроса.": [
    "Invalid request origin.",
    "So‘rov manbasi yaroqsiz."
  ],
  "Проверьте email и пароль.": [
    "Check your email and password.",
    "Elektron pochta va parolni tekshiring."
  ],
  "Слишком много попыток. Попробуйте через 15 минут.": [
    "Too many attempts. Try again in 15 minutes.",
    "Urinishlar juda ko‘p. 15 daqiqadan keyin urinib ko‘ring."
  ],
  "Укажите имя и пароль длиной от 8 символов.": [
    "Enter your name and a password with at least 8 characters.",
    "Ism va kamida 8 belgili parol kiriting."
  ],
  "Этот email уже зарегистрирован.": [
    "This email is already registered.",
    "Bu elektron pochta allaqachon ro‘yxatdan o‘tgan."
  ],
  "Неверный email или пароль.": [
    "Incorrect email or password.",
    "Elektron pochta yoki parol noto‘g‘ri."
  ],
  "Не удалось отправить запрос. Повторите попытку.": [
    "Could not send the request. Try again.",
    "So‘rovni yuborib bo‘lmadi. Qayta urinib ko‘ring."
  ],
  "Не удалось отправить заявку.": [
    "Could not send the request.",
    "Arizani yuborib bo‘lmadi."
  ],
  "Не удалось отправить заявку. Повторите попытку.": [
    "Could not send the request. Try again.",
    "Arizani yuborib bo‘lmadi. Qayta urinib ko‘ring."
  ]
};








