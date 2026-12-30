/**
 * OpportunityAI — Локализация (RU / KK / EN) и генератор текстового анализа ниши
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.OpportunityI18n = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {

  const DISTRICTS_I18N = {
    'kz-ala-alatau':    { ru: 'Алатауский район',    kk: 'Алатау ауданы',      en: 'Alatau District',    short: { ru: 'Алатауский',    kk: 'Алатау',      en: 'Alatau' } },
    'kz-ala-almaly':    { ru: 'Алмалинский район',   kk: 'Алмалы ауданы',      en: 'Almaly District',    short: { ru: 'Алмалинский',   kk: 'Алмалы',      en: 'Almaly' } },
    'kz-ala-auezov':    { ru: 'Ауэзовский район',    kk: 'Әуезов ауданы',      en: 'Auezov District',    short: { ru: 'Ауэзовский',    kk: 'Әуезов',      en: 'Auezov' } },
    'kz-ala-bostandyk': { ru: 'Бостандыкский район', kk: 'Бостандық ауданы',   en: 'Bostandyk District', short: { ru: 'Бостандыкский', kk: 'Бостандық',   en: 'Bostandyk' } },
    'kz-ala-zhetysu':   { ru: 'Жетысуский район',    kk: 'Жетісу ауданы',      en: 'Zhetysu District',   short: { ru: 'Жетысуский',    kk: 'Жетісу',      en: 'Zhetysu' } },
    'kz-ala-medeu':     { ru: 'Медеуский район',     kk: 'Медеу ауданы',       en: 'Medeu District',     short: { ru: 'Медеуский',     kk: 'Медеу',       en: 'Medeu' } },
    'kz-ala-nauryzbay': { ru: 'Наурызбайский район', kk: 'Наурызбай ауданы',   en: 'Nauryzbay District', short: { ru: 'Наурызбайский', kk: 'Наурызбай',   en: 'Nauryzbay' } },
    'kz-ala-turksib':   { ru: 'Турксибский район',   kk: 'Түрксіб ауданы',     en: 'Turksib District',   short: { ru: 'Турксибский',   kk: 'Түрксіб',     en: 'Turksib' } }
  };

  const CATEGORIES_I18N = {
    all:       { ru: 'Все категории',            kk: 'Барлық санаттар',             en: 'All categories' },
    food:      { ru: 'Общепит и кофейни',        kk: 'Тамақтану және кофеханалар',  en: 'Food & Coffee Shops' },
    education: { ru: 'Образование и курсы',      kk: 'Білім беру және курстар',     en: 'Education & Courses' },
    retail:    { ru: 'Ритейл и магазины',        kk: 'Бөлшек сауда және дүкендер',  en: 'Retail & Shops' },
    health:    { ru: 'Медицина и аптеки',        kk: 'Медицина және дәріханалар',   en: 'Healthcare & Pharmacies' },
    tech:      { ru: 'IT и коворкинги',          kk: 'IT және коворкингтер',        en: 'IT & Coworking' },
    services:  { ru: 'Услуги и красота',         kk: 'Қызметтер және сұлулық',      en: 'Services & Beauty' },
    repair:    { ru: 'Ремонт и автосервис',      kk: 'Жөндеу және автосервис',      en: 'Repair & Auto Service' },
    tourism:   { ru: 'Туризм и гостиницы',       kk: 'Туризм және қонақүйлер',      en: 'Tourism & Hotels' },
    finance:   { ru: 'Финансы и банки',          kk: 'Қаржы және банктер',          en: 'Finance & Banks' }
  };

  const UI_STRINGS = {
    ru: {
      page_title: 'OpportunityAI — Оценка локации для бизнеса и карта конкурентов в Алматы',
      meta_description: 'Бесплатная геоаналитика для малого бизнеса в Алматы: интерактивная карта 4 232 компаний по 8 районам, расчёт конкуренции, спроса и окупаемости ниши за 60 секунд без регистрации.',
      oppy_img_alt: 'Маскот Оппи — ИИ-аналитик локаций для малого бизнеса в Алматы',
      nav_map: 'Карта',
      nav_analyzer: 'Анализ ниши',
      nav_compare: 'Районы',
      nav_methodology: 'Как работает анализ',
      nav_creator: 'О создателе',
      nav_short_map: 'Карта',
      nav_short_analyzer: 'Ниша',
      nav_short_compare: 'Районы',
      nav_short_methodology: 'Метод',
      nav_short_creator: 'Автор',
      skip_to_content: 'Перейти к содержимому',
      theme_to_light: 'Светлая',
      theme_to_dark: 'Тёмная',
      hero_eyebrow: 'Бесплатно и без регистрации · данные БНС РК и Google Places',
      hero_title_1: 'Выберите лучший район для открытия бизнеса',
      hero_title_2: 'в Алматы',
      hero_subtitle: 'Оцените реальную плотность конкурентов среди 4 232 компаний, платежеспособность жителей, ставки аренды и окупаемость вашей ниши по всем 8 районам города за 60 секунд.',
      hero_cta_map: 'Открыть карту конкурентов',
      hero_cta_calc: 'Рассчитать потенциал ниши',
      demo_label: 'Быстрый старт в 1 клик:',
      demo_preset_1: 'Кофейня · Медеу',
      demo_preset_2: 'IT-коворкинг · Бостандык',
      demo_preset_3: 'Медцентр · Алмалы',
      btn_share_result: 'Поделиться результатом',
      btn_leave_feedback: 'Оставить отзыв',
      share_copied: 'Ссылка с результатом и UTM-меткой скопирована!',
      econ_title: 'Бизнес-модель и юнит-экономика',
      econ_sub: 'Оценка себестоимости расчёта и гипотеза монетизации для масштабирования продукта:',
      econ_1_label: 'Себестоимость 1 оценки (скоринг + карта):',
      econ_1_val: '~$0.0001 (статический CDN + локальный расчёт в браузере)',
      econ_2_label: 'Себестоимость 1 AI-запроса (Gemini 3.5 Flash Lite):',
      econ_2_val: '~$0.0004 – $0.001 за диалог',
      econ_3_label: 'Целевой сегмент:',
      econ_3_val: 'Начинающие предприниматели МСБ в Алматы и брокеры коммерческой недвижимости',
      econ_4_label: 'Гипотеза монетизации (Freemium + B2B):',
      econ_4_val: 'Базовая карта и скоринг — $0; Pro-отчёты и выгрузка PDF/CSV — $5–10/мес; B2B-доступ для агентств — $29/мес',
      roadmap_title: 'Roadmap & Changelog (v0.2 Beta)',
      roadmap_sub: 'Текущий статус продукта и ближайшие шаги развития:',
      rm_done_1: 'v0.1: Интеграция границ 8 районов OSM, статистики БНС РК и базового скоринга',
      rm_done_2: 'v0.2 Beta: 4 232 компании Google Places, RU/KZ/EN, светлая/тёмная темы, Gemini AI-чат и текстовый анализ',
      rm_next_1: 'v0.3: Экспорт PDF-отчёта по локации для презентации инвесторам и арендодателям',
      rm_next_2: 'v0.4: Слой пешеходного трафика, остановок и арендных ставок по микрорайонам',
      rm_next_3: 'v0.5: Серверный бэкенд (Cloudflare Workers + D1) для сохранения отзывов и общих отчётов',
      fb_title: 'Обратная связь (3 вопроса)',
      fb_q1: '1. Что сработало лучше всего / было полезно?',
      fb_q1_ph: 'Например: наглядная карта конкурентов или расчёт окупаемости',
      fb_q2: '2. Чего не хватило или что сбило с толку?',
      fb_q2_ph: 'Например: хотелось бы видеть стоимость аренды по улицам',
      fb_q3: '3. Заплатили бы вы за расширенную версию в месяц?',
      fb_submit: 'Отправить отзыв',
      fb_export: 'Скачать JSON',
      fb_saved: 'Спасибо! Отзыв сохранён локально (и готов к экспорту).',
      summary_tag: 'Сводка данных',
      summary_city: 'г. Алматы',
      stat_companies_label: 'Компаний на карте',
      stat_companies_meta: 'действующие точки',
      stat_districts_label: 'Районов города',
      stat_districts_meta: 'границы OpenStreetMap',
      stat_pop_label: 'Население',
      stat_pop_val: '2.28 млн',
      stat_pop_meta: 'данные БНС РК',
      stat_cats_label: 'Отраслей бизнеса',
      stat_cats_meta: 'категорий для анализа',
      oppy_hero_name: 'Оппи (Oppy), ваш ИИ-аналитик',
      oppy_hero_cta: 'Спросите, какой район Алматы лучше подойдёт для вашей идеи',
      map_badge: 'Геокарта',
      map_title: 'Карта районов и компаний',
      map_subtitle: 'Выберите район и категорию бизнеса, чтобы оценить плотность конкурентов на карте.',
      district_select_label: 'Район города:',
      all_almaty: 'Весь Алматы (8 районов)',
      shown_objects: 'Показано объектов:',
      btn_sync_osm: 'Сверить с OSM',
      osm_syncing: 'Запрос к серверу OSM...',
      osm_synced_added: (n) => `OSM: добавлено новых точек — ${n}`,
      osm_synced_uptodate: 'База актуальна, новых точек в OSM не найдено',
      place_removed: 'Точка удалена',
      undo_action: 'Отменить',
      btn_add_point: 'Добавить точку',
      btn_clear_custom: 'Сбросить свои точки',
      legend_boundary: 'Границы района',
      legend_company: 'Действующая компания',
      banner_all_badge: 'Весь город',
      banner_all_title: 'г. Алматы (8 районов)',
      banner_all_desc: (n) => `Население: 2 280 000 чел. Всего на карте: ${n} компаний. Кликните по району для фильтрации.`,
      banner_dist_desc: (pop, dens, sal) => `Население: ${pop} чел. · Плотность: ${dens} чел/км² · Средняя зарплата: ${sal} ₸.`,
      tooltip_pop: 'Население',
      tooltip_companies: 'Компаний',
      tooltip_density: 'Плотность',
      popup_gmaps: 'Открыть в Google Maps',
      popup_delete: 'Удалить эту точку',
      calc_badge: 'Оценка локации',
      calc_title: 'Калькулятор потенциала ниши',
      calc_subtitle: 'Укажите район, направление бизнеса, бюджет и опыт — модель рассчитает конкуренцию, спрос, плюсы, минусы и рекомендации.',
      calc_params_title: 'Параметры проекта',
      calc_district_label: 'Район Алматы',
      calc_category_label: 'Категория бизнеса',
      calc_budget_label: 'Стартовый бюджет',
      budget_low: 'До 5 млн ₸',
      budget_medium: '5 – 15 млн ₸',
      budget_high: '15 – 35 млн ₸',
      budget_enterprise: '35+ млн ₸',
      calc_exp_label: 'Опыт основателя',
      exp_beginner: 'Первый опыт',
      exp_experienced: 'Есть опыт в управлении или отрасли',
      exp_serial: 'Серийный предприниматель',
      calc_btn: 'Рассчитать оценку',
      metric_comp: 'Плотность конкурентов',
      metric_per_1k: 'На 1 000 жителей',
      metric_per_1k_hint: 'по населению района',
      metric_payback: 'Окупаемость',
      metric_payback_hint: 'ориентировочный срок',
      comp_in_district: (n) => `${n} компаний в районе`,
      km2_unit: '/ км²',
      factors_heading: 'Вклад факторов в оценку',
      factor_dem: 'Спрос и плотность населения',
      factor_comp: 'Свободная ёмкость рынка',
      factor_infra: 'Инфраструктура и доходы',
      factor_risk: 'Риск бюджета и опыта',
      btn_show_on_map: 'Показать район на карте',
      insights_analysis_title: 'Текстовый анализ',
      insights_pros_title: 'Плюсы',
      insights_cons_title: 'Минусы и риски',
      insights_recs_title: 'Рекомендации',
      badge_high: 'Высокая перспективность',
      badge_mid: 'Умеренный баланс',
      badge_low: 'Высокий риск / Насыщенный рынок',
      payback_unit: 'мес.',
      cmp_badge: 'Статистика',
      cmp_title: 'Сравнение районов Алматы',
      cmp_subtitle: 'Население, плотность, средние зарплаты и ориентиры коммерческой аренды по данным БНС РК.',
      cmp_metric: 'Показатель',
      cmp_pop: 'Население',
      cmp_area: 'Площадь (урб. / общая)',
      cmp_dens: 'Плотность населения',
      cmp_sal: 'Средняя зарплата',
      cmp_rent: 'Аренда (1 м² в месяц)',
      unit_people: 'чел.',
      unit_density: 'чел/км²',
      unit_km2: 'км²',
      meth_badge: 'Методология и доказательства',
      meth_title: 'Как работает анализ и чем подтверждены данные',
      meth_subtitle: 'Итоговый балл рассчитывается по открытой детерминированной формуле. Все показатели можно проверить на реальных числах и первоисточниках.',
      meth_calc_title: 'Что и как высчитывается',
      meth_calc_sub: 'Модель использует метод взвешенной оценки (Weighted Sum Model) по четырём нормированным индексам от 0 до 1:',
      var1_name: '1. Спрос населения',
      var1_desc: 'Оценивает плотность потенциальных клиентов в урбанизированной части района относительно базовой плотности Алматы (9 000 чел/км²).',
      var2_name: '2. Свободная ёмкость рынка',
      var2_desc: 'Фактическое число компаний выбранной категории внутри полигона района делится на население и сравнивается с отраслевой нормой: при дефиците (≤0.5×) индекс 0.95, в балансе (≤1.0×) — 0.80, при высокой конкуренции (≤1.8×) — 0.55, при перенасыщении — 0.30.',
      var3_name: '3. Платежеспособность и трафик',
      var3_desc: 'Учитывает официальную среднемесячную зарплату района относительно среднего уровня по городу (480 000 ₸).',
      var4_name: '4. Риск бюджета и опыта',
      var4_desc: 'Штрафная поправка за недостаток стартового капитала и управленческого опыта, снижающая балл на 1–6 пунктов.',
      meth_proof_title: 'Авторитетность данных и проверка',
      meth_proof_sub: 'В системе нет вымышленных координат и случайных рейтингов. Каждый источник можно открыть и перепроверить:',
      proof1_title: 'Бюро нацстатистики АСПиР РК',
      proof1_badge: 'Госстатистика',
      proof1_desc: 'Численность населения (2.28 млн), урбанизированная площадь и средние зарплаты всех 8 районов взяты из официальных бюллетеней по г. Алматы (2024–2025 гг.).',
      proof1_link: 'Открыть stat.gov.kz →',
      proof2_title: 'OpenStreetMap (WGS84 RFC 7946)',
      proof2_badge: 'Точные полигоны',
      proof2_desc: 'Границы 8 районов загружены из официальных OSM Relations (Медеуский 3072217, Алмалинский 3072807, Бостандыкский 3390291 и др.). Привязка точек к району выполняется точным алгоритмом Ray-Casting Point-in-Polygon и расстоянием Haversine (R = 6 371 км).',
      proof2_link: 'Проверить контур Медеуского района в OSM →',
      proof3_title: 'Google Places Platform (4 232 объекта)',
      proof3_badge: 'Place ID',
      proof3_desc: 'Каждая компания на карте имеет оригинальный Google Place ID, адрес и координаты, очищена от дубликатов (радиус склейки 35 м). В карточке любой точки есть прямая кнопка проверки в Google Maps.',
      proof3_link: 'Проверить в Google Maps →',
      proof4_title: 'Открытый код формулы и автотесты',
      proof4_badge: 'Воспроизводимость',
      proof4_desc: 'Логика расчёта (analytics_engine.js) и набор из 10 автоматических проверок аудита (tests/test_audit.js) полностью открыты. Повторный расчёт при тех же параметрах всегда даёт идентичный результат.',
      proof4_link: 'Посмотреть код формулы на GitHub →',
      wt_cat: 'Категория бизнеса',
      wt_dem: 'Вес спроса (w_dem)',
      wt_comp: 'Вес конкуренции (w_comp)',
      wt_infra: 'Вес доходов (w_infra)',
      wt_risk: 'Штраф риска (w_risk)',
      wt_norm: 'Норма точек на 1 000 чел.',
      creator_badge: 'О создателе',
      creator_title: 'Sanza — создатель OpportunityAI',
      creator_desc: 'Платформа создана для предпринимателей Алматы, чтобы быстро и наглядно оценивать конкуренцию на карте и выбирать перспективные районы для запуска бизнеса. Если у вас есть идеи по новым функциям, исправлению данных или сотрудничеству — напишите на почту.',
      creator_contact_label: 'Для предложений и идей:',
      creator_btn: 'Написать на почту',
      footer_copy: 'Геоаналитика рынка Алматы на данных OpenStreetMap, БНС РК и Google Places. Носит справочный характер.',
      modal_title: 'Добавить точку на карту',
      modal_name: 'Название *',
      modal_cat: 'Категория *',
      modal_addr: 'Адрес в Алматы',
      modal_geocode: 'Найти',
      modal_lat: 'Широта *',
      modal_lng: 'Долгота *',
      modal_pick: 'Выбрать координаты кликом на карте',
      modal_cancel: 'Отмена',
      modal_save: 'Сохранить',
      pick_hint: 'Кликните по карте, чтобы выбрать координаты точки',
      confirm_clear: 'Удалить все добавленные вами точки с карты?',
      alert_fill: 'Пожалуйста, укажите название и корректные координаты.',
      alert_bbox: 'Координаты находятся за пределами Алматы: ',
      live_proof_header: (dName, cLabel) => `Живой расчёт: ${dName} · ${cLabel}`,
      live_proof_l1: (d, v) => `1) Спрос: ${d} чел/км² → вклад +${v}`,
      live_proof_l2: (cnt, per1k, norm, v) => `2) Конкуренция: ${cnt} точек (${per1k} на 1 000 чел., норма ${norm}) → вклад +${v}`,
      live_proof_l3: (sal, v) => `3) Доходы: ср. зарплата ${sal} ₸ → вклад +${v}`,
      live_proof_l4: (v) => `4) Поправка на бюджет и опыт → штраф -${v}`,
      live_proof_res: (s, b) => `Итоговый балл: ${s} / 100 (${b})`
    },
    kk: {
      page_title: 'OpportunityAI — Алматыда бизнес ашуға орын бағалау және бәсекелестер картасы',
      meta_description: 'Алматыдағы шағын бизнеске арналған тегін геоаналитика: 8 аудандағы 4 232 компания картасы, бәсекелестік, сұраныс және өтелу мерзімін тіркелусіз 60 секундта есептеу.',
      oppy_img_alt: 'Оппи маскоты — Алматы бизнес локацияларының ЖИ-талдаушысы',
      nav_map: 'Карта',
      nav_analyzer: 'Сала талдауы',
      nav_compare: 'Аудандар',
      nav_methodology: 'Талдау қалай жұмыс істейді',
      nav_creator: 'Жоба авторы туралы',
      nav_short_map: 'Карта',
      nav_short_analyzer: 'Сала',
      nav_short_compare: 'Аудан',
      nav_short_methodology: 'Әдіс',
      nav_short_creator: 'Автор',
      skip_to_content: 'Негізгі мазмұнға өту',
      theme_to_light: 'Жарық',
      theme_to_dark: 'Қараңғы',
      hero_eyebrow: 'Тегін және тіркелусіз · ҚР ҰСБ мен Google Places деректері',
      hero_title_1: 'Бизнес ашуға ең тиімді ауданды таңдаңыз',
      hero_title_2: 'Алматыда',
      hero_subtitle: 'Қаланың 8 ауданы бойынша 4 232 компания арасындағы нақты бәсекелестікті, тұрғындардың төлем қабілетін, жалдау бағасын және өтелу мерзімін 60 секундта бағалаңыз.',
      hero_cta_map: 'Бәсекелестер картасын ашу',
      hero_cta_calc: 'Сала әлеуетін есептеу',
      demo_label: '1 шертумен жылдам бастау:',
      demo_preset_1: 'Кофехана · Медеу',
      demo_preset_2: 'IT-коворкинг · Бостандық',
      demo_preset_3: 'Медорталық · Алмалы',
      btn_share_result: 'Нәтижемен бөлісу',
      btn_leave_feedback: 'Пікір қалдыру',
      share_copied: 'Нәтиже мен UTM-белгісі бар сілтеме көшірілді!',
      econ_title: 'Бизнес-модель және юнит-экономика',
      econ_sub: 'Бір есептеудің өзіндік құны мен өнімді монетизациялау гипотезасы:',
      econ_1_label: '1 бағалаудың құны (скоринг + карта):',
      econ_1_val: '~$0.0001 (статикалық CDN + браузердегі есептеу)',
      econ_2_label: '1 AI-сұраудың құны (Gemini 3.5 Flash Lite):',
      econ_2_val: '~$0.0004 – $0.001 бір диалогқа',
      econ_3_label: 'Мақсатты сегмент:',
      econ_3_val: 'Алматыдағы жаңа ШОБ кәсіпкерлері мен коммерциялық жылжымайтын мүлік брокерлері',
      econ_4_label: 'Монетизация гипотезасы (Freemium + B2B):',
      econ_4_val: 'Базалық карта мен скоринг — $0; Pro-есептер мен PDF/CSV — $5–10/ай; агенттіктерге B2B — $29/ай',
      roadmap_title: 'Roadmap & Changelog (v0.2 Beta)',
      roadmap_sub: 'Өнімнің ағымдағы мәртебесі және келесі даму қадамдары:',
      rm_done_1: 'v0.1: OSM 8 аудан шекарасы, ҚР ҰСБ статистикасы және базалық скоринг',
      rm_done_2: 'v0.2 Beta: Google Places 4 232 компания, RU/KZ/EN, жарық/қараңғы тақырып, Gemini AI-чат',
      rm_next_1: 'v0.3: Инвесторларға арналған локация бойынша PDF-есеп экспорты',
      rm_next_2: 'v0.4: Жаяу жүргіншілер трафигі, аялдамалар және шағын аудандар бойынша жалдау қабаты',
      rm_next_3: 'v0.5: Пікірлер мен ортақ есептерді сақтауға арналған сервер (Cloudflare Workers + D1)',
      fb_title: 'Кері байланыс (3 сұрақ)',
      fb_q1: '1. Не ең жақсы жұмыс істеді / пайдалы болды?',
      fb_q1_ph: 'Мысалы: бәсекелестер картасы немесе өтелу мерзімі',
      fb_q2: '2. Не жетіспеді немесе түсініксіз болды?',
      fb_q2_ph: 'Мысалы: көшелер бойынша жалдау бағасын көргім келеді',
      fb_q3: '3. Кеңейтілген нұсқа үшін айына қанша төлер едіңіз?',
      fb_submit: 'Пікір жіберу',
      fb_export: 'JSON жүктеу',
      fb_saved: 'Рақмет! Пікір жергілікті түрде сақталды.',
      summary_tag: 'Деректер жиынтығы',
      summary_city: 'Алматы қ.',
      stat_companies_label: 'Картадағы компаниялар',
      stat_companies_meta: 'жұмыс істеп тұрған нүктелер',
      stat_districts_label: 'Қала аудандары',
      stat_districts_meta: 'OpenStreetMap шекаралары',
      stat_pop_label: 'Халық саны',
      stat_pop_val: '2.28 млн',
      stat_pop_meta: 'ҚР ҰСБ деректері',
      stat_cats_label: 'Бизнес салалары',
      stat_cats_meta: 'талдауға арналған санаттар',
      oppy_hero_name: 'Оппи (Oppy), сіздің AI-талдаушыңыз',
      oppy_hero_cta: 'Идеяңызға Алматының қай ауданы қолайлы екенін сұраңыз',
      map_badge: 'Геокарта',
      map_title: 'Аудандар мен компаниялар картасы',
      map_subtitle: 'Бәсекелестік тығыздығын көру үшін аудан мен бизнес санатын таңдаңыз.',
      district_select_label: 'Қала ауданы:',
      all_almaty: 'Бүкіл Алматы (8 аудан)',
      shown_objects: 'Көрсетілген нысандар:',
      btn_sync_osm: 'OSM жаңарту',
      osm_syncing: 'OSM серверінен жүктелуде...',
      osm_synced_added: (n) => `OSM: жаңа нүктелер қосылды — ${n}`,
      osm_synced_uptodate: 'Дерекқор өзекті, жаңа нүкте табылмады',
      place_removed: 'Нүкте өшірілді',
      undo_action: 'Қайтару',
      btn_add_point: 'Нүкте қосу',
      btn_clear_custom: 'Өз нүктелерімді өшіру',
      legend_boundary: 'Аудан шекарасы',
      legend_company: 'Жұмыс істеп тұрған компания',
      banner_all_badge: 'Бүкіл қала',
      banner_all_title: 'Алматы қ. (8 аудан)',
      banner_all_desc: (n) => `Халқы: 2 280 000 адам. Картада барлығы: ${n} компания. Сүзу үшін ауданды басыңыз.`,
      banner_dist_desc: (pop, dens, sal) => `Халқы: ${pop} адам · Тығыздығы: ${dens} адам/км² · Орташа жалақы: ${sal} ₸.`,
      tooltip_pop: 'Халқы',
      tooltip_companies: 'Компаниялар',
      tooltip_density: 'Тығыздығы',
      popup_gmaps: 'Google Maps-те ашу',
      popup_delete: 'Бұл нүктені өшіру',
      calc_badge: 'Орналасуды бағалау',
      calc_title: 'Сала әлеуетінің калькуляторы',
      calc_subtitle: 'Ауданды, бизнес бағытын, бюджетті және тәжірибені көрсетіңіз — модель бәсекелестікті, сұранысты, артықшылықтар мен ұсыныстарды есептейді.',
      calc_params_title: 'Жоба параметрлері',
      calc_district_label: 'Алматы ауданы',
      calc_category_label: 'Бизнес санаты',
      calc_budget_label: 'Бастапқы бюджет',
      budget_low: '5 млн ₸ дейін',
      budget_medium: '5 – 15 млн ₸',
      budget_high: '15 – 35 млн ₸',
      budget_enterprise: '35+ млн ₸',
      calc_exp_label: 'Негізін қалаушы тәжірибесі',
      exp_beginner: 'Алғашқы тәжірибе',
      exp_experienced: 'Басқару немесе сала тәжірибесі бар',
      exp_serial: 'Сериялық кәсіпкер',
      calc_btn: 'Бағалауды есептеу',
      metric_comp: 'Бәсекелестік тығыздығы',
      metric_per_1k: '1 000 тұрғынға',
      metric_per_1k_hint: 'аудан халқы бойынша',
      metric_payback: 'Өтелу мерзімі',
      metric_payback_hint: 'болжамды мерзім',
      comp_in_district: (n) => `ауданда ${n} компания`,
      km2_unit: '/ км²',
      factors_heading: 'Факторлардың бағаға үлесі',
      factor_dem: 'Сұраныс және халық тығыздығы',
      factor_comp: 'Нарықтың бос сыйымдылығы',
      factor_infra: 'Инфрақұрылым және табыс',
      factor_risk: 'Бюджет пен тәжірибе тәуекелі',
      btn_show_on_map: 'Ауданды картада көрсету',
      insights_analysis_title: 'Мәтіндік талдау',
      insights_pros_title: 'Артықшылықтары',
      insights_cons_title: 'Кемшіліктері мен тәуекелдері',
      insights_recs_title: 'Ұсыныстар',
      badge_high: 'Жоғары перспектива',
      badge_mid: 'Орташа тепе-теңдік',
      badge_low: 'Жоғары тәуекел / Толыққан нарық',
      payback_unit: 'ай',
      cmp_badge: 'Статистика',
      cmp_title: 'Алматы аудандарын салыстыру',
      cmp_subtitle: 'ҚР Ұлттық статистика бюросының деректері бойынша халық саны, тығыздық, орташа жалақы және жалдау мөлшерлемесі.',
      cmp_metric: 'Көрсеткіш',
      cmp_pop: 'Халық саны',
      cmp_area: 'Ауданы (урб. / жалпы)',
      cmp_dens: 'Халық тығыздығы',
      cmp_sal: 'Орташа жалақы',
      cmp_rent: 'Жалдау (айына 1 м²)',
      unit_people: 'адам',
      unit_density: 'адам/км²',
      unit_km2: 'км²',
      meth_badge: 'Әдіснама және дәлелдер',
      meth_title: 'Талдау қалай жұмыс істейді және деректер немен расталған',
      meth_subtitle: 'Қорытынды балл ашық детерминирленген формула бойынша есептеледі. Барлық көрсеткіштерді нақты сандармен және дереккөздермен тексеруге болады.',
      meth_calc_title: 'Не және қалай есептеледі',
      meth_calc_sub: 'Модель 0-ден 1-ге дейінгі төрт нормаланған индекс бойынша салмақталған бағалау (Weighted Sum Model) әдісін қолданады:',
      var1_name: '1. Халық сұранысы',
      var1_desc: 'Ауданның урбанизацияланған бөлігіндегі әлеуетті клиенттер тығыздығын Алматының базалық тығыздығына (9 000 адам/км²) салыстырады.',
      var2_name: '2. Нарықтың бос сыйымдылығы',
      var2_desc: 'Аудан полигонындағы таңдалған санаттағы компаниялар саны халық санына бөлініп, салалық нормамен салыстырылады: тапшылықта (≤0.5×) индекс 0.95, тепе-теңдікте (≤1.0×) — 0.80, жоғары бәсекеде (≤1.8×) — 0.55, асып кетсе — 0.30.',
      var3_name: '3. Төлем қабілеттілігі мен трафик',
      var3_desc: 'Ауданның ресми орташа жалақысын қала бойынша орташа деңгейге (480 000 ₸) қатысты ескереді.',
      var4_name: '4. Бюджет және тәжірибе тәуекелі',
      var4_desc: 'Бастапқы капитал мен басқару тәжірибесінің жетіспеушілігі үшін айыппұл түзетуі (1–6 балға төмендетеді).',
      meth_proof_title: 'Деректердің беделділігі мен тексеру',
      meth_proof_sub: 'Жүйеде ойдан шығарылған координаттар мен кездейсоқ рейтингтер жоқ. Әр дереккөзді ашып тексеруге болады:',
      proof1_title: 'ҚР СЖжРА Ұлттық статистика бюросы',
      proof1_badge: 'Мемлекеттік статистика',
      proof1_desc: 'Барлық 8 ауданның халық саны (2.28 млн), урбанизацияланған ауданы және орташа жалақысы Алматы қаласы бойынша ресми бюллетеньдерден (2024–2025 жж.) алынған.',
      proof1_link: 'stat.gov.kz сайтын ашу →',
      proof2_title: 'OpenStreetMap (WGS84 RFC 7946)',
      proof2_badge: 'Нақты полигондар',
      proof2_desc: '8 ауданның шекаралары ресми OSM Relations деректерінен жүктелген (Медеу 3072217, Алмалы 3072807, Бостандық 3390291 және т.б.). Нүктелерді ауданға бекіту Ray-Casting Point-in-Polygon алгоритмімен және Haversine формуласымен (R = 6 371 км) орындалады.',
      proof2_link: 'OSM-де Медеу ауданының контурын тексеру →',
      proof3_title: 'Google Places Platform (4 232 нысан)',
      proof3_badge: 'Place ID',
      proof3_desc: 'Картадағы әр компанияның түпнұсқа Google Place ID идентификаторы, мекенжайы және координаттары бар, 35 м радиуста қайталанбалардан тазартылған. Кез келген карточкадан Google Maps-те тексеруге болады.',
      proof3_link: 'Google Maps-те тексеру →',
      proof4_title: 'Ашық формула коды және автотесттер',
      proof4_badge: 'Қайталануы',
      proof4_desc: 'Есептеу логикасы (analytics_engine.js) және 10 автоматты аудит тесті (tests/test_audit.js) толығымен ашық. Бірдей параметрлерде есептеу әрқашан бірдей нәтиже береді.',
      proof4_link: 'GitHub-та формула кодын көру →',
      wt_cat: 'Бизнес санаты',
      wt_dem: 'Сұраныс салмағы (w_dem)',
      wt_comp: 'Бәсеке салмағы (w_comp)',
      wt_infra: 'Табыс салмағы (w_infra)',
      wt_risk: 'Тәуекел айыппұлы (w_risk)',
      wt_norm: '1 000 адамға норма',
      creator_badge: 'Жоба авторы туралы',
      creator_title: 'Sanza — OpportunityAI жасаушысы',
      creator_desc: 'Платформа Алматы кәсіпкерлеріне картадағы бәсекелестікті жылдам әрі көрнекі бағалау және бизнес ашуға тиімді аудандарды таңдау үшін жасалған. Жаңа мүмкіндіктер, деректерді түзету немесе ынтымақтастық бойынша идеяларыңыз болса — поштаға жазыңыз.',
      creator_contact_label: 'Ұсыныстар мен идеялар үшін:',
      creator_btn: 'Поштаға жазу',
      footer_copy: 'OpenStreetMap, ҚР ҰСБ және Google Places деректеріне негізделген Алматы нарығының геоаналитикасы. Анықтамалық сипатта.',
      modal_title: 'Картаға нүкте қосу',
      modal_name: 'Атауы *',
      modal_cat: 'Санаты *',
      modal_addr: 'Алматыдағы мекенжайы',
      modal_geocode: 'Табу',
      modal_lat: 'Ендік (Lat) *',
      modal_lng: 'Бойлық (Lng) *',
      modal_pick: 'Картаны басып координатты таңдау',
      modal_cancel: 'Болдырмау',
      modal_save: 'Сақтау',
      pick_hint: 'Нүкте координаттарын таңдау үшін картаны басыңыз',
      confirm_clear: 'Картадан өзіңіз қосқан барлық нүктелерді өшіру керек пе?',
      alert_fill: 'Атауы мен дұрыс координаттарды енгізіңіз.',
      alert_bbox: 'Координаттар Алматы шекарасынан тыс: ',
      live_proof_header: (dName, cLabel) => `Тікелей есеп: ${dName} · ${cLabel}`,
      live_proof_l1: (d, v) => `1) Сұраныс: ${d} адам/км² → үлес +${v}`,
      live_proof_l2: (cnt, per1k, norm, v) => `2) Бәсекелестік: ${cnt} нүкте (1 000 адамға ${per1k}, норма ${norm}) → үлес +${v}`,
      live_proof_l3: (sal, v) => `3) Табыс: орташа жалақы ${sal} ₸ → үлес +${v}`,
      live_proof_l4: (v) => `4) Бюджет пен тәжірибе түзетуі → айыппұл -${v}`,
      live_proof_res: (s, b) => `Қорытынды балл: ${s} / 100 (${b})`
    },
    en: {
      page_title: 'OpportunityAI — Business Location Scoring & Competitor Map in Almaty',
      meta_description: 'Free geospatial market intelligence for small businesses in Almaty: interactive map of 4,232 verified companies across 8 districts, competition, rent & payback scoring in 60 seconds.',
      oppy_img_alt: 'Oppy mascot — AI business location analyst for Almaty',
      nav_map: 'Map',
      nav_analyzer: 'Niche Analysis',
      nav_compare: 'Districts',
      nav_methodology: 'How It Works',
      nav_creator: 'About Creator',
      nav_short_map: 'Map',
      nav_short_analyzer: 'Score',
      nav_short_compare: 'Districts',
      nav_short_methodology: 'Method',
      nav_short_creator: 'Author',
      skip_to_content: 'Skip to main content',
      theme_to_light: 'Light',
      theme_to_dark: 'Dark',
      hero_eyebrow: 'Free & no sign-up · Official BNS RK & Google Places data',
      hero_title_1: 'Choose the best district to launch your business',
      hero_title_2: 'in Almaty',
      hero_subtitle: 'Evaluate real competitor density across 4,232 active businesses, local purchasing power, commercial rent, and estimated payback across all 8 Almaty districts in 60 seconds.',
      hero_cta_map: 'Open Competitor Map',
      hero_cta_calc: 'Calculate Niche Score',
      demo_label: '1-click quick start:',
      demo_preset_1: 'Coffee Shop · Medeu',
      demo_preset_2: 'IT Coworking · Bostandyk',
      demo_preset_3: 'Medical Clinic · Almaly',
      btn_share_result: 'Share Result',
      btn_leave_feedback: 'Leave Feedback',
      share_copied: 'Result link with UTM tag copied to clipboard!',
      econ_title: 'Business Model & Unit Economics',
      econ_sub: 'Estimated per-query cost structure and monetization hypothesis:',
      econ_1_label: 'Cost per location evaluation (map + scoring):',
      econ_1_val: '~$0.0001 (static CDN + client-side computation)',
      econ_2_label: 'Cost per AI chat turn (Gemini 3.5 Flash Lite):',
      econ_2_val: '~$0.0004 – $0.001 per conversation',
      econ_3_label: 'Target segment:',
      econ_3_val: 'First-time SMB founders in Almaty and commercial real-estate brokers',
      econ_4_label: 'Monetization hypothesis (Freemium + B2B):',
      econ_4_val: 'Core map & scoring — $0; Pro reports & PDF/CSV export — $5–10/mo; B2B agency seats — $29/mo',
      roadmap_title: 'Roadmap & Changelog (v0.2 Beta)',
      roadmap_sub: 'Current shipped milestones and next 3 planned releases:',
      rm_done_1: 'v0.1: 8 OSM district polygons, BNS RK demographics, and deterministic scoring',
      rm_done_2: 'v0.2 Beta: 4,232 Google Places POIs, RU/KZ/EN, dark/light themes, Gemini AI chat & insights',
      rm_next_1: 'v0.3: One-click PDF location brief export for landlords and investors',
      rm_next_2: 'v0.4: Foot-traffic, transit stops, and street-level rent heatmap layer',
      rm_next_3: 'v0.5: Lightweight backend (Cloudflare Workers + D1) for shared reports & feedback',
      fb_title: 'Leave Feedback (3 quick questions)',
      fb_q1: '1. What worked best / was most useful?',
      fb_q1_ph: 'e.g. competitor map density or payback estimate',
      fb_q2: '2. What was missing or confusing?',
      fb_q2_ph: 'e.g. street-level rent breakdown',
      fb_q3: '3. Would you pay for an extended version per month?',
      fb_submit: 'Submit Feedback',
      fb_export: 'Export JSON',
      fb_saved: 'Thank you! Feedback saved locally (and ready to export).',
      summary_tag: 'Data Summary',
      summary_city: 'Almaty',
      stat_companies_label: 'Companies on map',
      stat_companies_meta: 'verified locations',
      stat_districts_label: 'City districts',
      stat_districts_meta: 'OpenStreetMap boundaries',
      stat_pop_label: 'Population',
      stat_pop_val: '2.28M',
      stat_pop_meta: 'Bureau of National Statistics',
      stat_cats_label: 'Business sectors',
      stat_cats_meta: 'categories available',
      oppy_hero_name: 'Oppy, your AI market analyst',
      oppy_hero_cta: 'Ask which Almaty district fits your business idea best',
      map_badge: 'Geomap',
      map_title: 'Districts & Companies Map',
      map_subtitle: 'Choose a district and business category to evaluate competitor density across the city.',
      district_select_label: 'City district:',
      all_almaty: 'All Almaty (8 districts)',
      shown_objects: 'Objects shown:',
      btn_sync_osm: 'Sync OSM',
      osm_syncing: 'Querying OSM server...',
      osm_synced_added: (n) => `OSM: added ${n} new places`,
      osm_synced_uptodate: 'Dataset is up to date with OSM',
      place_removed: 'Pin removed',
      undo_action: 'Undo',
      btn_add_point: 'Add place',
      btn_clear_custom: 'Reset custom places',
      legend_boundary: 'District boundary',
      legend_company: 'Verified business',
      banner_all_badge: 'Citywide',
      banner_all_title: 'Almaty (8 districts)',
      banner_all_desc: (n) => `Population: 2,280,000. Total on map: ${n} businesses. Click any district to filter.`,
      banner_dist_desc: (pop, dens, sal) => `Population: ${pop} · Density: ${dens} /km² · Avg salary: ${sal} ₸.`,
      tooltip_pop: 'Population',
      tooltip_companies: 'Companies',
      tooltip_density: 'Density',
      popup_gmaps: 'Open in Google Maps',
      popup_delete: 'Delete this pin',
      calc_badge: 'Location Scoring',
      calc_title: 'Niche Potential Calculator',
      calc_subtitle: 'Select district, sector, starting budget, and founder experience to see competition, pros, risks, and recommendations.',
      calc_params_title: 'Project Parameters',
      calc_district_label: 'Almaty District',
      calc_category_label: 'Business Category',
      calc_budget_label: 'Starting Budget',
      budget_low: 'Up to 5M ₸',
      budget_medium: '5M – 15M ₸',
      budget_high: '15M – 35M ₸',
      budget_enterprise: '35M+ ₸',
      calc_exp_label: 'Founder Experience',
      exp_beginner: 'First-time founder',
      exp_experienced: 'Management or industry experience',
      exp_serial: 'Serial entrepreneur',
      calc_btn: 'Calculate Score',
      metric_comp: 'Competitor density',
      metric_per_1k: 'Per 1,000 residents',
      metric_per_1k_hint: 'by district population',
      metric_payback: 'Payback period',
      metric_payback_hint: 'estimated range',
      comp_in_district: (n) => `${n} businesses in district`,
      km2_unit: '/ km²',
      factors_heading: 'Factor breakdown',
      factor_dem: 'Population demand & density',
      factor_comp: 'Market headroom',
      factor_infra: 'Purchasing power & income',
      factor_risk: 'Budget & experience risk',
      btn_show_on_map: 'Show district on map',
      insights_analysis_title: 'Market Analysis',
      insights_pros_title: 'Strengths (Pros)',
      insights_cons_title: 'Risks & Drawbacks (Cons)',
      insights_recs_title: 'Recommendations',
      badge_high: 'High Potential',
      badge_mid: 'Balanced Market',
      badge_low: 'High Risk / Saturated',
      payback_unit: 'mos.',
      cmp_badge: 'Statistics',
      cmp_title: 'Almaty Districts Comparison',
      cmp_subtitle: 'Population, urban density, average nominal salaries, and commercial rent ranges from official BNS statistics.',
      cmp_metric: 'Metric',
      cmp_pop: 'Population',
      cmp_area: 'Area (urban / total)',
      cmp_dens: 'Population density',
      cmp_sal: 'Average salary',
      cmp_rent: 'Rent (1 m² / month)',
      unit_people: '',
      unit_density: '/km²',
      unit_km2: 'km²',
      meth_badge: 'Methodology & Proof',
      meth_title: 'How the Analysis Works & Data Authority',
      meth_subtitle: 'Every score is computed using an open deterministic formula. All figures can be verified directly against official sources.',
      meth_calc_title: 'What Is Calculated',
      meth_calc_sub: 'The model applies a Weighted Sum Model across four normalized 0–1 indices:',
      var1_name: '1. Population Demand',
      var1_desc: 'Evaluates customer density in the urbanized area relative to Almaty baseline density (9,000 people/km²).',
      var2_name: '2. Market Headroom',
      var2_desc: 'Counts active businesses of the chosen category inside the district polygon per 1,000 residents and compares against the sector norm: undersupplied (≤0.5×) = 0.95, balanced (≤1.0×) = 0.80, competitive (≤1.8×) = 0.55, saturated = 0.30.',
      var3_name: '3. Purchasing Power & Traffic',
      var3_desc: 'Compares the district official average monthly salary against the city baseline (480,000 ₸).',
      var4_name: '4. Budget & Experience Risk',
      var4_desc: 'Penalty for insufficient starting capital or operational experience, deducting 1–6 points.',
      meth_proof_title: 'Data Authority & Verification',
      meth_proof_sub: 'No synthetic coordinates or random ratings are generated. Every source is verifiable:',
      proof1_title: 'Bureau of National Statistics (stat.gov.kz)',
      proof1_badge: 'Official Stats',
      proof1_desc: 'Population (2.28M), urbanized area, and average nominal salaries across all 8 districts come from official Almaty bulletins (2024–2025).',
      proof1_link: 'Open stat.gov.kz →',
      proof2_title: 'OpenStreetMap (WGS84 RFC 7946)',
      proof2_badge: 'Exact Polygons',
      proof2_desc: 'All 8 district boundaries come from official OSM Relations (Medeu 3072217, Almaly 3072807, Bostandyk 3390291, etc.), checked via Ray-Casting Point-in-Polygon and Haversine distance (R = 6,371 km).',
      proof2_link: 'Inspect Medeu boundary on OSM →',
      proof3_title: 'Google Places Platform (4,232 POIs)',
      proof3_badge: 'Place ID',
      proof3_desc: 'Every business on the map carries a real Google Place ID, address, and coordinates, deduplicated within 35 m. Each pin links directly to Google Maps.',
      proof3_link: 'Verify on Google Maps →',
      proof4_title: 'Open Formula Code & Audit Tests',
      proof4_badge: 'Reproducible',
      proof4_desc: 'The scoring engine (analytics_engine.js) and 10 automated audit checks (tests/test_audit.js) are open source. Identical inputs always yield identical results.',
      proof4_link: 'View formula code on GitHub →',
      wt_cat: 'Business Category',
      wt_dem: 'Demand weight (w_dem)',
      wt_comp: 'Competition weight (w_comp)',
      wt_infra: 'Income weight (w_infra)',
      wt_risk: 'Risk penalty (w_risk)',
      wt_norm: 'Norm per 1,000 people',
      creator_badge: 'About Creator',
      creator_title: 'Sanza — Creator of OpportunityAI',
      creator_desc: 'Built for Almaty entrepreneurs to visually assess local competition and choose promising districts for launching a business. Have feature ideas, data corrections, or collaboration proposals? Send an email.',
      creator_contact_label: 'For suggestions and ideas:',
      creator_btn: 'Send Email',
      footer_copy: 'Almaty market geoanalytics based on OpenStreetMap, BNS RK, and Google Places. For informational use.',
      modal_title: 'Add a place to the map',
      modal_name: 'Name *',
      modal_cat: 'Category *',
      modal_addr: 'Address in Almaty',
      modal_geocode: 'Locate',
      modal_lat: 'Latitude *',
      modal_lng: 'Longitude *',
      modal_pick: 'Pick coordinates on map',
      modal_cancel: 'Cancel',
      modal_save: 'Save',
      pick_hint: 'Click on the map to set coordinates',
      confirm_clear: 'Delete all custom places you added?',
      alert_fill: 'Please enter a name and valid coordinates.',
      alert_bbox: 'Coordinates are outside Almaty bounds: ',
      live_proof_header: (dName, cLabel) => `Live calculation: ${dName} · ${cLabel}`,
      live_proof_l1: (d, v) => `1) Demand: ${d} /km² → +${v}`,
      live_proof_l2: (cnt, per1k, norm, v) => `2) Competition: ${cnt} places (${per1k} per 1,000, norm ${norm}) → +${v}`,
      live_proof_l3: (sal, v) => `3) Income: avg salary ${sal} ₸ → +${v}`,
      live_proof_l4: (v) => `4) Budget & experience adjustment → -${v}`,
      live_proof_res: (s, b) => `Final score: ${s} / 100 (${b})`
    }
  };

  function getDistrictName(id, lang = 'ru', isShort = false) {
    const d = DISTRICTS_I18N[id];
    if (!d) return id;
    if (isShort) return (d.short && d.short[lang]) || d.short.ru;
    return d[lang] || d.ru;
  }

  function getCategoryName(cat, lang = 'ru') {
    const c = CATEGORIES_I18N[cat];
    return c ? (c[lang] || c.ru) : cat;
  }

  /**
   * Генерация детального текстового анализа, плюсов, минусов и рекомендаций
   */
  function buildBusinessInsights(district, categoryKey, evaluation, budgetLevel, experienceLevel, lang = 'ru') {
    const dName = getDistrictName(district.id, lang);
    const cName = getCategoryName(categoryKey, lang);
    const stats = district.official_stats;
    const pop = stats.population.toLocaleString(lang === 'en' ? 'en-US' : 'ru-RU');
    const dens = stats.population_density_per_km2.toLocaleString(lang === 'en' ? 'en-US' : 'ru-RU');
    const sal = stats.avg_monthly_salary_kzt.toLocaleString(lang === 'en' ? 'en-US' : 'ru-RU');
    const rentMin = stats.retail_rent_min_kzt.toLocaleString(lang === 'en' ? 'en-US' : 'ru-RU');
    const rentMax = stats.retail_rent_max_kzt.toLocaleString(lang === 'en' ? 'en-US' : 'ru-RU');
    const cnt = evaluation.competitorCount;
    const per1k = evaluation.competitorsPer1000People;
    const score = evaluation.finalScore;

    const highRent = stats.retail_rent_min_kzt >= 12000;
    const highSalary = stats.avg_monthly_salary_kzt >= 470000;
    const highDensity = stats.population_density_per_km2 >= 9000;
    const crowded = evaluation.factors.competitionContribution <= 20;
    const undersupplied = evaluation.factors.competitionContribution >= 28;
    const lowBudget = budgetLevel === 'low';
    const isBeginner = experienceLevel === 'beginner';

    if (lang === 'kk') {
      const analysis = `${dName} ауданында «${cName}» бағыты ${score}/100 балл жинады. Ауданда ${pop} адам тұрады (тығыздығы ${dens} адам/км²), орташа жалақы — ${sal} ₸, коммерциялық жалдау мөлшерлемесі — ${rentMin}–${rentMax} ₸/м². Картада осы санатта ${cnt} бәсекелес тіркелген (1 000 тұрғынға ${per1k} нүкте).`;
      const pros = [];
      const cons = [];
      const recs = [];

      if (highDensity) pros.push(`Жоғары жаяу және тұрғын ағыны: тығыздығы ${dens} адам/км² (тұрақты базалық сұраныс).`);
      else pros.push(`Ауданда ${pop} тұрғын бар, ал аумақтық бәсеке тығыз орталыққа қарағанда бәсең.`);
      if (highSalary) pros.push(`Төлем қабілеті жоғары аудитория: орташа жалақы ${sal} ₸ (орташа чекті көтеруге мүмкіндік береді).`);
      if (undersupplied) pros.push(`Нарық толық игерілмеген (${cnt} бәсекелес) — жаңа ойыншыға бос орын бар.`);
      if (!highRent) pros.push(`Қолжетімді жалдау бағасы (${rentMin}–${rentMax} ₸/м²) бастапқы тұрақты шығындарды азайтады.`);

      if (highRent) cons.push(`Коммерциялық жалдау қымбат (${rentMin}–${rentMax} ₸/м²), маржа мен трафикті дәл есептеуді талап етеді.`);
      if (crowded) cons.push(`Бәсекелестік тығыз (${cnt} компания, 1 000 адамға ${per1k}) — өзіңізді ерекшелейтін ұсыныс қажет.`);
      if (!highDensity) cons.push(`Тығыздық төмен (${dens} адам/км²): кездейсоқ өтіп бара жатқан клиенттер аз, локация таңдау маңызды.`);
      if (lowBudget) cons.push(`Бастапқы бюджет (5 млн ₸ дейін) жөндеуге және алғашқы 3–6 айлық резервке тар болуы мүмкін.`);
      if (isBeginner) cons.push(`Басқару тәжірибесінің аздығы операциялық қателіктер мен өтелу мерзімін ұзартуы мүмкін.`);

      if (highRent && lowBudget) {
        recs.push(`Қымбат көшедегі үлкен орынның орнына ТК ішіндегі шағын форматтан (take-away, арал, кабинет) бастаңыз.`);
      } else {
        recs.push(`Картада «${cName}» сүзгісін қосып, 500–800 м радиуста тікелей бәсекелестер жоқ нүктені таңдаңыз.`);
      }
      if (highSalary) {
        recs.push(`Орташа және премиум сегментке (сервис сапасы, жазылым/абонемент, жылдам қызмет) басымдық беріңіз.`);
      } else {
        recs.push(`Қолжетімді баға сегменті мен күнделікті сұранысқа сай өнім матрицасын жасаңыз.`);
      }
      recs.push(`Іске қоспас бұрын алдын ала сұранысты тексеріңіз (2ГИС/Instagram трафик бағасы, 2–3 айлық жалдау қоры).`);

      return { analysis, pros, cons, recs };
    }

    if (lang === 'en') {
      const analysis = `In ${dName}, "${cName}" scores ${score}/100. The district has ${pop} residents (${dens} /km²), an average monthly salary of ${sal} ₸, and retail rent around ${rentMin}–${rentMax} ₸/m². There are ${cnt} active competitors on the map (${per1k} per 1,000 residents).`;
      const pros = [];
      const cons = [];
      const recs = [];

      if (highDensity) pros.push(`Strong residential and foot traffic base: ${dens} people/km² supports steady recurring demand.`);
      else pros.push(`Large population base (${pop} residents) with less crowded street competition than central hubs.`);
      if (highSalary) pros.push(`High local purchasing power (${sal} ₸ average salary), supporting healthy average ticket sizes.`);
      if (undersupplied) pros.push(`Low market saturation (${cnt} competitors), leaving clear room for a new entrant.`);
      if (!highRent) pros.push(`Moderate commercial rent (${rentMin}–${rentMax} ₸/m²) keeps fixed overhead manageable.`);

      if (highRent) cons.push(`Elevated commercial rent (${rentMin}–${rentMax} ₸/m²) puts pressure on unit economics and payback.`);
      if (crowded) cons.push(`Dense competition (${cnt} peers, ${per1k} per 1,000 residents) requires clear differentiation.`);
      if (!highDensity) cons.push(`Lower urban density (${dens} /km²) means walk-in traffic depends heavily on exact micro-location.`);
      if (lowBudget) cons.push(`A budget under 5M ₸ leaves thin cash reserves for fit-out and the first 3–6 months of ramp-up.`);
      if (isBeginner) cons.push(`First-time operational execution increases sensitivity to supplier, staffing, and lease mistakes.`);

      if (highRent && lowBudget) {
        recs.push(`Start with a compact footprint (kiosk, takeaway window, or residential complex ground floor) instead of prime street retail.`);
      } else {
        recs.push(`Use the "${cName}" map filter to pick a micro-zone with at least a 500–800 m gap from direct peers.`);
      }
      if (highSalary) {
        recs.push(`Position around quality, speed, and convenience rather than competing purely on lowest price.`);
      } else {
        recs.push(`Focus on everyday value, affordable pricing, and repeat neighborhood clientele.`);
      }
      recs.push(`Keep at least 3 months of rent and payroll in reserve and validate local foot traffic at peak hours before signing a lease.`);

      return { analysis, pros, cons, recs };
    }

    // Default: Russian
    const analysis = `В локации «${dName}» направление «${cName}» набирает ${score}/100 баллов. В районе проживает ${pop} чел. (плотность ${dens} чел/км²), средняя зарплата составляет ${sal} ₸, а аренда коммерческих помещений — ${rentMin}–${rentMax} ₸/м². В базе карты зафиксировано ${cnt} прямых конкурентов (${per1k} на 1 000 жителей).`;
    const pros = [];
    const cons = [];
    const recs = [];

    if (highDensity) pros.push(`Высокий базовый спрос: плотность ${dens} чел/км² обеспечивает стабильный ежедневный поток клиентов.`);
    else pros.push(`Крупная жилая база (${pop} чел.) без перегрева, характерного для самого центра.`);
    if (highSalary) pros.push(`Высокая платёжеспособность жителей: средняя зарплата ${sal} ₸ позволяет работать с хорошим средним чеком.`);
    if (undersupplied) pros.push(`Свободная ниша (${cnt} конкурентов в районе) — низкий порог заметности при открытии.`);
    if (!highRent) pros.push(`Умеренная ставка аренды (${rentMin}–${rentMax} ₸/м²) снижает ежемесячную нагрузку и точку безубыточности.`);

    if (highRent) cons.push(`Высокая стоимость аренды (${rentMin}–${rentMax} ₸/м²) требует быстрого выхода на плановую выручку.`);
    if (crowded) cons.push(`Плотная конкуренция (${cnt} компаний, ${per1k} на 1 000 чел.) — без чёткого отличия сложно перетянуть аудиторию.`);
    if (!highDensity) cons.push(`Невысокая плотность застройки (${dens} чел/км²): спонтанного пешеходного трафика меньше, важна привязка к магистралям и ЖК.`);
    if (lowBudget) cons.push(`Бюджет до 5 млн ₸ ограничивает выбор помещений и оставляет минимальный запас на первые 3–6 месяцев раскрутки.`);
    if (isBeginner) cons.push(`Первый предпринимательский опыт повышает риск ошибок в ремонте, закупках и договоре аренды.`);

    if (highRent && lowBudget) {
      recs.push(`Сделайте ставку на компактный формат (островок, точка навынос, кабинет внутри ЖК или БЦ), чтобы не переплачивать за фасадную аренду.`);
    } else {
      recs.push(`Включите фильтр «${cName}» на карте выше и выберите квартал, где в радиусе 500–800 м нет сильных прямых конкурентов.`);
    }
    if (highSalary) {
      recs.push(`Позиционируйтесь через качество сервиса, скорость и лояльность (абонементы, доставка), а не через демпинг.`);
    } else {
      recs.push(`Сфокусируйтесь на понятном повседневном предложении, доступном среднем чеке и работе с жителями ближайших домов.`);
    }
    recs.push(`До подписания договора аренды замерьте реальный пешеходный трафик утром и вечером и заложите финансовую подушку минимум на 3 месяца работы.`);

    return { analysis, pros, cons, recs };
  }

  return {
    DISTRICTS_I18N,
    CATEGORIES_I18N,
    UI_STRINGS,
    getDistrictName,
    getCategoryName,
    buildBusinessInsights
  };
}));
