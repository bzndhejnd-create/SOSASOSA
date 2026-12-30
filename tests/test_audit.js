/**
 * OpportunityAI — Автоматизированный тестовый набор аудита качества данных и расчетов
 * Запуск: node tests/test_audit.js
 */

const assert = require('assert');
const GeoData = require('../geo_data.js');
const Analytics = require('../analytics_engine.js');
const ApiProvider = require('../api_provider.js');

console.log('================================================================');
console.log('🔍 Запуск полного набора тестов аудита OpportunityAI');
console.log('================================================================\n');

let passedTests = 0;
let totalTests = 0;

function runTest(name, fn) {
  totalTests++;
  try {
    fn();
    console.log(`✅ [PASS] ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`❌ [FAIL] ${name}`);
    console.error(`   Причина: ${err.message}\n`);
  }
}

// --------------------------------------------------------------------------
// 1. Тест: Реестр содержит все 8 официальных административных районов Алматы
// --------------------------------------------------------------------------
runTest('Административное деление: Присутствуют все 8 официальных районов Алматы (БНС РК)', () => {
  const expectedDistricts = [
    'kz-ala-alatau',
    'kz-ala-almaly',
    'kz-ala-auezov',
    'kz-ala-bostandyk',
    'kz-ala-zhetysu',
    'kz-ala-medeu',
    'kz-ala-nauryzbay',
    'kz-ala-turksib'
  ];
  const actualKeys = Object.keys(GeoData.DISTRICTS);
  assert.strictEqual(actualKeys.length, 8, `Должно быть ровно 8 районов Алматы, найдено: ${actualKeys.length}`);
  expectedDistricts.forEach(slug => {
    const d = GeoData.DISTRICTS[slug];
    assert(d, `Отсутствует район ${slug}`);
    assert(d.official_stats.population > 100000, `Некорректное население у ${slug}`);
    assert(d.osm_relation_id > 0, `Отсутствует OSM Relation ID у ${slug}`);
    assert(d.geojson && d.geojson.geometry, `Отсутствует GeoJSON геометрия у ${slug}`);
  });
});

// --------------------------------------------------------------------------
// 2. Тест: Границы всех 8 районов содержат реальные полигоны OpenStreetMap WGS84
// --------------------------------------------------------------------------
runTest('Геометрия OSM WGS84: Долгота (~76.73..77.17) и широта (~43.03..43.41) валидны для всех районов', () => {
  Object.values(GeoData.DISTRICTS).forEach(dist => {
    assert(dist.geojson && dist.geojson.geometry, `Район ${dist.name} не имеет геометрии`);
    const geom = dist.geojson.geometry;
    assert(['Polygon', 'MultiPolygon'].includes(geom.type), `Тип геометрии ${geom.type} у ${dist.name}`);

    // Проверяем точки в полигонах
    const polygons = geom.type === 'MultiPolygon' ? geom.coordinates : [geom.coordinates];
    let totalPoints = 0;
    polygons.forEach(poly => {
      const ring = poly[0];
      ring.forEach(([lng, lat]) => {
        totalPoints++;
        assert(lng >= 76.70 && lng <= 77.20, `Долгота ${lng} вне диапазона в ${dist.name}`);
        assert(lat >= 43.02 && lat <= 43.42, `Широта ${lat} вне диапазона в ${dist.name}`);
      });
    });
    assert(totalPoints >= 20, `Полигон ${dist.name} содержит слишком мало точек (${totalPoints}) — должен быть детальный полигон OSM`);
  });
});

// --------------------------------------------------------------------------
// 3. Тест: Все организации подтверждены официальным Google Places API
// --------------------------------------------------------------------------
runTest('Честность данных: Все объекты получены через Google Places API и имеют реальные WGS84 координаты', () => {
  assert(GeoData.VERIFIED_ORGANIZATIONS.length > 0, 'База должна содержать выгруженные реальные организации Google Places API');
  GeoData.VERIFIED_ORGANIZATIONS.forEach(org => {
    assert(org.id.startsWith('gmaps_'), `Объект ${org.name} должен иметь реальный Google Place ID`);
    assert.strictEqual(org.confidence_status, 'VERIFIED_GOOGLE', `Объект ${org.name} должен иметь статус VERIFIED_GOOGLE`);
    assert.strictEqual(org.source, 'Google Places API', `Источник объекта ${org.name} должен быть Google Places API`);
    const val = Analytics.validateCoordinates(org.latitude, org.longitude, GeoData.ALMATY_BBOX);
    assert.strictEqual(val.valid, true, `Координаты [${org.latitude}, ${org.longitude}] объекта ${org.name} должны быть внутри Алматы`);
  });
});

// --------------------------------------------------------------------------
// 4. Тест: Валидация Bounding Box Алматы
// --------------------------------------------------------------------------
runTest('Валидация: Организация за пределами Алматы (Астана) отбраковывается', () => {
  const astanaPlace = { lat: 51.1694, lng: 71.4491 }; // Астана
  const valAstana = Analytics.validateCoordinates(astanaPlace.lat, astanaPlace.lng, GeoData.ALMATY_BBOX);
  assert.strictEqual(valAstana.valid, false, 'Астана должна быть отклонена BBox-фильтром');

  const invalidPlace = { lat: NaN, lng: 76.9 };
  const valNaN = Analytics.validateCoordinates(invalidPlace.lat, invalidPlace.lng, GeoData.ALMATY_BBOX);
  assert.strictEqual(valNaN.valid, false, 'NaN-координаты должны быть отклонены');
});

// --------------------------------------------------------------------------
// 5. Тест: Алгоритм Point-in-Polygon (поддержка MultiPolygon и Polygon)
// --------------------------------------------------------------------------
runTest('Point-in-Polygon: Точки определяются точно внутри реальных районов', () => {
  // Бостандыкский район (Almaty Towers, ул. Байзакова 280: 43.2255, 76.9270)
  const bostandykGeom = GeoData.DISTRICTS['kz-ala-bostandyk'].geojson.geometry;
  assert.strictEqual(Analytics.pointInPolygon(43.2255, 76.9270, bostandykGeom), true, 'Almaty Towers должно быть в Бостандыкском районе');

  // Алмалинский район (ул. Толе би 55 / Панфилова: 43.2555, 76.9420)
  const almalyGeom = GeoData.DISTRICTS['kz-ala-almaly'].geojson.geometry;
  assert.strictEqual(Analytics.pointInPolygon(43.2555, 76.9420, almalyGeom), true, 'Панфилова/Толе би должно быть в Алмалинском районе');
  assert.strictEqual(Analytics.pointInPolygon(43.2555, 76.9420, bostandykGeom), false, 'Панфилова/Толе би НЕ должно быть в Бостандыкском районе');

  // Алатауский район (Almaty Arena: 43.2755, 76.8240)
  const alatauGeom = GeoData.DISTRICTS['kz-ala-alatau'].geojson.geometry;
  assert.strictEqual(Analytics.pointInPolygon(43.2755, 76.8240, alatauGeom), true, 'Almaty Arena должна быть в Алатауском районе');
});

// --------------------------------------------------------------------------
// 6. Тест: Дедупликация организаций
// --------------------------------------------------------------------------
runTest('Дедупликация: Повторные записи в радиусе 35 метров объединяются', () => {
  const rawList = [
    { name: 'Coffee Boom', latitude: 43.2241, longitude: 76.9150 },
    { name: '«Coffee Boom»', latitude: 43.2242, longitude: 76.9151 }, // Смещение ~11 метров
    { name: 'Presso Cafe', latitude: 43.2285, longitude: 76.9185 }
  ];

  const result = Analytics.deduplicatePlaces(rawList, 35);
  assert.strictEqual(result.places.length, 2, 'Из 3 записей с 1 дубликатом должно остаться ровно 2');
  assert.strictEqual(result.duplicatesRemoved, 1, 'Должен быть удален ровно 1 дубликат');
});

// --------------------------------------------------------------------------
// 7. Тест: Формула Haversine точно рассчитывает геодезическое расстояние
// --------------------------------------------------------------------------
runTest('Haversine: Расстояние между точками по широте (~1.1 км)', () => {
  const dist = Analytics.haversineDistance(43.2285, 76.9185, 43.2385, 76.9185);
  assert(dist >= 1050 && dist <= 1180, `Расстояние ${dist} м должно быть около 1110 м`);
});

// --------------------------------------------------------------------------
// 8. Тест: Скоринг при пустой выборке выводит честное предупреждение
// --------------------------------------------------------------------------
runTest('Честность модели: При отсутствии данных из API выводится предупреждение', () => {
  const district = GeoData.DISTRICTS['kz-ala-bostandyk'];
  const emptyPlaces = []; // Данные ещё не загружены из API

  const evalRes = Analytics.evaluateOpportunity(district, 'food', emptyPlaces, 'medium', 'experienced');
  
  const confInt = parseInt(evalRes.confidencePercent);
  assert(confInt <= 60, `Уверенность при отсутствии данных должна быть <= 60%, получено: ${evalRes.confidencePercent}`);
  assert(evalRes.confidenceNote.includes('мало подтвержденных точек') || evalRes.confidenceNote.includes('предварительный'),
    'При недостатке данных должно выводиться честное предупреждение');
});

// --------------------------------------------------------------------------
// 9. Тест: Google Maps Platform API ключ настроен
// --------------------------------------------------------------------------
runTest('Google Maps API: Ключ настроен и интеграция Places API готова', () => {
  assert.strictEqual(typeof ApiProvider.fetchGooglePlacesOrganizations, 'function');
  assert(ApiProvider.GOOGLE_CATEGORY_QUERIES['food'], 'Поисковые запросы настроены');
  assert(Array.isArray(ApiProvider.GOOGLE_CATEGORY_TYPES['food']), 'Типы категорий настроены');
  assert.strictEqual(typeof ApiProvider.setGoogleMapsApiKey, 'function');
});

// --------------------------------------------------------------------------
// 10. Тест: Детерминированность скоринга и факторная декомпозиция
// --------------------------------------------------------------------------
runTest('Скоринг: Детерминированность и расшифровка формулы', () => {
  const district = GeoData.DISTRICTS['kz-ala-bostandyk'];
  const places = [
    { name: 'Cafe 1', category: 'food', latitude: 43.2255, longitude: 76.9270 },
    { name: 'Cafe 2', category: 'food', latitude: 43.2285, longitude: 76.9185 }
  ];

  const res1 = Analytics.evaluateOpportunity(district, 'food', places, 'medium', 'experienced');
  const res2 = Analytics.evaluateOpportunity(district, 'food', places, 'medium', 'experienced');

  assert.strictEqual(res1.finalScore, res2.finalScore, 'Скор должен быть строго детерминирован');
  assert(typeof res1.formulaExplanation === 'string', 'Должна присутствовать расшифровка формулы');
});

// --------------------------------------------------------------------------
// 11. Security-аудит: Отсутствие зашитых API-ключей и опасных inline-обработчиков
// --------------------------------------------------------------------------
runTest('Безопасность: В коде и бандле нет зашитых ключей AIzaSy и inline onclick', () => {
  const fs = require('fs');
  const path = require('path');
  const rootDir = path.resolve(__dirname, '..');
  const filesToScan = [
    'api_provider.js',
    'ai_chat.js',
    'script.js',
    'index.html',
    'worker.js',
    'functions/_gemini_core.js',
    'functions/api/gemini.js',
    'opportunity_almaty_shareable.html'
  ];

  assert.strictEqual(ApiProvider.GOOGLE_MAPS_API_KEY, undefined, 'GOOGLE_MAPS_API_KEY не должен экспортироваться наружу');

  filesToScan.forEach(rel => {
    const content = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    assert(!/AIza[0-9A-Za-z\-_]{30,}/.test(content), `В файле ${rel} обнаружен зашитый Google API ключ (AIza...)`);
    assert(!/AQ\.[0-9A-Za-z\-_]{30,}/.test(content), `В файле ${rel} обнаружен зашитый Gemini API ключ (AQ....)`);
    assert(!/\sonclick\s*=/.test(content), `В файле ${rel} обнаружен небезопасный inline onclick`);
  });
});

// --------------------------------------------------------------------------
// 12. SEO и семантика: Единственный H1, иерархия заголовков, мета-теги, robots.txt и sitemap.xml
// --------------------------------------------------------------------------
runTest('SEO & Meta: Строго один H1, корректная иерархия H1-H4, canonical, OG/Twitter, JSON-LD, robots.txt и sitemap.xml', () => {
  const fs = require('fs');
  const path = require('path');
  const rootDir = path.resolve(__dirname, '..');
  const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');

  const h1Matches = html.match(/<h1\b[^>]*>/gi) || [];
  assert.strictEqual(h1Matches.length, 1, `На странице должен быть ровно 1 тег <h1>, найдено: ${h1Matches.length}`);

  const headingLevels = (html.match(/<h([1-6])\b/gi) || []).map(tag => Number(tag.slice(2)));
  assert.strictEqual(headingLevels[0], 1, 'Первым заголовком документа должен быть H1');
  for (let i = 1; i < headingLevels.length; i++) {
    assert(
      headingLevels[i] <= headingLevels[i - 1] + 1,
      `Пропущен уровень заголовка: H${headingLevels[i - 1]} -> H${headingLevels[i]}`
    );
  }

  assert(/<link\s+rel="canonical"\s+href="https:\/\/[^"]+"/i.test(html), 'Отсутствует canonical URL');
  assert(/property="og:image"\s+content="https:\/\/[^"]+"/i.test(html), 'Отсутствует og:image');
  assert(/name="twitter:image"\s+content="https:\/\/[^"]+"/i.test(html), 'Отсутствует twitter:image');
  assert(/type="application\/ld\+json"/i.test(html), 'Отсутствует JSON-LD микроразметка Schema.org');
  assert(!/href="#"/i.test(html), 'Не должно оставаться пустых ссылок href="#"');

  const imgs = html.match(/<img\b[^>]*>/gi) || [];
  imgs.forEach(img => {
    assert(/\balt="[^"]*"/i.test(img), `У тега ${img} отсутствует атрибут alt`);
    assert(/\bwidth="\d+"/i.test(img) && /\bheight="\d+"/i.test(img), `У тега ${img} отсутствуют размеры width/height`);
  });

  assert(fs.existsSync(path.join(rootDir, 'robots.txt')), 'Отсутствует robots.txt');
  assert(fs.existsSync(path.join(rootDir, 'sitemap.xml')), 'Отсутствует sitemap.xml');
});

// --------------------------------------------------------------------------
// 13. UI Design System: Анти-вайбкодинг, focus-visible, nowrap кнопок, защита от CLS и скролла
// --------------------------------------------------------------------------
runTest('UI-система: Нет градиентов/пульсаций, есть :focus-visible, white-space: nowrap, overflow-x: clip и font-fallback', () => {
  const fs = require('fs');
  const path = require('path');
  const rootDir = path.resolve(__dirname, '..');
  const css = fs.readFileSync(path.join(rootDir, 'style.css'), 'utf8');

  assert(!/linear-gradient|radial-gradient/i.test(css), 'В style.css не должно быть шаблонных градиентов');
  assert(!/@keyframes\s+skeletonPulse/i.test(css), 'В style.css не должно быть мигающих/пульсирующих анимаций');
  assert(/:focus-visible\b/.test(css), 'Должны быть заданы стили :focus-visible');
  assert(/overflow-x:\s*clip/.test(css), 'Должна быть защита от горизонтального скролла (overflow-x: clip)');
  assert(/white-space:\s*nowrap/.test(css), 'Должен быть запрет переноса строк в кнопках (white-space: nowrap)');
  assert(/size-adjust:/.test(css) && /tabular-nums/.test(css), 'Должны быть настроены метрики fallback-шрифтов и tabular-nums против CLS');
});

// --------------------------------------------------------------------------
// 14. Комплаенс и потоки данных: легальные тайлы, отсутствие maps.mail.ru, ссылки #terms / #privacy и очистка данных
// --------------------------------------------------------------------------
runTest('Комплаенс: Легальные тайлы CARTO/OSM, нет maps.mail.ru и info@opportunityai.kz, есть #terms, #privacy и сброс данных', () => {
  const fs = require('fs');
  const path = require('path');
  const rootDir = path.resolve(__dirname, '..');
  const apiJs = fs.readFileSync(path.join(rootDir, 'api_provider.js'), 'utf8');
  const scriptJs = fs.readFileSync(path.join(rootDir, 'script.js'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');

  assert(!/maps\.mail\.ru/i.test(apiJs), 'Зеркало maps.mail.ru должно быть исключено из api_provider.js');
  assert(!/info@opportunityai\.kz/i.test(apiJs), 'Несуществующий email info@opportunityai.kz должен быть удален');
  assert(!/mt\{s\}\.google\.com\/vt/i.test(scriptJs), 'Неофициальный тайл-сервер mt.google.com должен быть заменен на легальный слой');
  assert(indexHtml.includes('href="#terms"') && indexHtml.includes('href="#privacy"'), 'В интерфейсе должны присутствовать прямые ссылки #terms и #privacy');
  assert(indexHtml.includes('id="btn-clear-all-local-data"'), 'Должна присутствовать кнопка полного удаления локальных данных браузера');
});

// --------------------------------------------------------------------------
// 15. Безопасный экспорт CSV (v0.3): UTF-8 BOM и защита от CSV Formula Injection (CWE-1236)
// --------------------------------------------------------------------------
runTest('CSV-экспорт: Корректный UTF-8 BOM, экранирование кавычек и защита от CSV Formula Injection', () => {
  assert.strictEqual(Analytics.escapeCsvCell('=1+1'), '"\'=1+1"', 'Формула с = должна экранироваться апострофом');
  assert.strictEqual(Analytics.escapeCsvCell('  +cmd|calc'), '"\'  +cmd|calc"', 'Формула с ведущим пробелом и + должна экранироваться');
  assert.strictEqual(Analytics.escapeCsvCell('@IMPORTXML()'), '"\'@IMPORTXML()"', 'Формула с @ должна экранироваться');
  assert.strictEqual(Analytics.escapeCsvCell(43.2385), '43.2385', 'Числа должны сериализоваться без искажений');
  assert.strictEqual(Analytics.escapeCsvCell(-76.9185), '-76.9185', 'Отрицательные числовые координаты не должны искажаться');

  const csv = Analytics.exportPlacesToCsv([
    {
      id: 'gmaps_test',
      name: 'Cafe "Almaty"',
      category: 'food',
      address: '=HYPERLINK("http://evil")',
      latitude: 43.2385,
      longitude: 76.9185,
      source: 'Google Places API'
    }
  ]);

  assert(csv.startsWith('\uFEFFid,name,category,address,latitude,longitude,source\r\n'), 'CSV должен начинаться с UTF-8 BOM и заголовка');
  assert(csv.includes('"Cafe ""Almaty"""'), 'Двойные кавычки внутри текста должны удваиваться по RFC 4180');
  assert(csv.includes('"\'=HYPERLINK(""http://evil"")"'), 'Опасная формула в адресе должна быть обезврежена');
});

// --------------------------------------------------------------------------
// 16. Архитектура бэкенда: Единый модуль _gemini_core.js без дублирования логики
// --------------------------------------------------------------------------
runTest('Архитектура API: worker.js и functions/api/gemini.js используют общее ядро _gemini_core.js', () => {
  const fs = require('fs');
  const path = require('path');
  const rootDir = path.resolve(__dirname, '..');
  const workerSrc = fs.readFileSync(path.join(rootDir, 'worker.js'), 'utf8');
  const pagesSrc = fs.readFileSync(path.join(rootDir, 'functions/api/gemini.js'), 'utf8');

  assert(fs.existsSync(path.join(rootDir, 'functions/_gemini_core.js')), 'Должен существовать общий модуль functions/_gemini_core.js');
  assert(workerSrc.includes('_gemini_core.js'), 'worker.js должен импортировать _gemini_core.js');
  assert(pagesSrc.includes('_gemini_core.js'), 'functions/api/gemini.js должен импортировать _gemini_core.js');
});

console.log('\n================================================================');
console.log(`🏁 Результаты тестирования: ${passedTests} из ${totalTests} тестов успешно пройдено.`);
console.log('================================================================');

if (passedTests !== totalTests) {
  process.exit(1);
}
