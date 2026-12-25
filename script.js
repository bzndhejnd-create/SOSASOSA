/**
 * OpportunityAI — Главный скрипт интерфейса, локализации, карты, скоринга и AI-чата
 */

document.addEventListener('DOMContentLoaded', () => {
  const GeoData = window.OpportunityGeoData;
  const Analytics = window.OpportunityAnalytics;
  const I18n = window.OpportunityI18n;
  const AIChat = window.OpportunityAIChat;

  if (!GeoData || !Analytics || !I18n) {
    console.error('OpportunityAI: Критические аналитические модули не загружены.');
    return;
  }

  // ==========================================================================
  // 0. Тема (Dark / Light) и Язык (RU / KK / EN)
  // ==========================================================================
  const THEME_STORAGE_KEY = 'opportunity_theme_v1';
  const LANG_STORAGE_KEY = 'opportunity_lang_v1';

  let currentLang = 'ru';
  try {
    const savedLang = localStorage.getItem(LANG_STORAGE_KEY);
    if (savedLang === 'ru' || savedLang === 'kk' || savedLang === 'en') {
      currentLang = savedLang;
    }
  } catch (e) {}

  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeIconEl = document.getElementById('theme-icon');
  const themeLabelEl = document.getElementById('theme-label');
  const metaThemeColor = document.getElementById('meta-theme-color');

  const SUN_ICON = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="5"></circle>
      <line x1="12" y1="1" x2="12" y2="3"></line>
      <line x1="12" y1="21" x2="12" y2="23"></line>
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
      <line x1="1" y1="12" x2="3" y2="12"></line>
      <line x1="21" y1="12" x2="23" y2="12"></line>
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
    </svg>
  `;

  const MOON_ICON = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
    </svg>
  `;

  function t(key) {
    const dict = I18n.UI_STRINGS[currentLang] || I18n.UI_STRINGS.ru;
    return dict[key] !== undefined ? dict[key] : (I18n.UI_STRINGS.ru[key] || key);
  }

  function applyTheme(theme) {
    const normalized = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', normalized);
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', normalized === 'light' ? '#f6f6f7' : '#09090b');
    }
    if (themeIconEl) {
      themeIconEl.innerHTML = normalized === 'light' ? MOON_ICON : SUN_ICON;
    }
    if (themeLabelEl) {
      themeLabelEl.textContent = normalized === 'light' ? t('theme_to_dark') : t('theme_to_light');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, normalized);
    } catch (e) {}
  }

  let initialTheme = 'dark';
  try {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme === 'light' || savedTheme === 'dark') {
      initialTheme = savedTheme;
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      initialTheme = 'light';
    }
  } catch (e) {}
  applyTheme(initialTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'light' ? 'dark' : 'light');
    });
  }

  // Подсветка активной вкладки
  const navLinks = document.querySelectorAll('.main-nav .nav-link');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    });
  });

  // ==========================================================================
  // 1. Инициализация карты
  // ==========================================================================
  const mapElement = document.getElementById('map');
  if (!mapElement) return;

  const initialDistrictKey = 'all';
  const canvasRenderer = L.canvas({ padding: 0.5 });
  const map = L.map('map', {
    zoomControl: true,
    scrollWheelZoom: true,
    preferCanvas: true,
    renderer: canvasRenderer
  }).setView([43.2500, 76.9185], 11);

  const googleMapsTileLayer = L.tileLayer('https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
    subdomains: ['0', '1', '2', '3'],
    maxZoom: 20,
    minZoom: 2,
    updateWhenIdle: true,
    keepBuffer: 2,
    attribution: '&copy; Google Maps'
  });

  const fallbackTileLayer = L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    subdomains: 'abcd',
    maxZoom: 19,
    updateWhenIdle: true,
    keepBuffer: 2,
    attribution: '&copy; OpenStreetMap &copy; CARTO'
  });

  googleMapsTileLayer.on('tileerror', () => {
    if (!map.hasLayer(fallbackTileLayer)) {
      fallbackTileLayer.addTo(map);
    }
  });

  googleMapsTileLayer.addTo(map);

  let districtGeoJsonLayer = null;
  const markersLayerGroup = L.layerGroup().addTo(map);

  let currentDistrictKey = initialDistrictKey;
  let currentCategory = 'all';
  let activePlaces = [...GeoData.VERIFIED_ORGANIZATIONS];
  let chatController = null;

  // ==========================================================================
  // 2. Статус, перевод статических и динамических элементов
  // ==========================================================================
  const liveDataLabel = document.getElementById('live-data-label');
  const btnClear = document.getElementById('btn-clear-places');
  const LOCAL_STORAGE_CUSTOM_KEY = 'opportunity_user_places_v1';

  function hasCustomPlaces() {
    return activePlaces.some(p => p.source_id === 'user_custom');
  }

  function updateToolbarStatus(visibleCount) {
    const locale = currentLang === 'en' ? 'en-US' : 'ru-RU';
    if (liveDataLabel && typeof visibleCount === 'number') {
      liveDataLabel.innerHTML = `${t('shown_objects')} <strong>${visibleCount.toLocaleString(locale)}</strong>`;
    }
    if (btnClear) {
      btnClear.style.display = hasCustomPlaces() ? 'inline-flex' : 'none';
    }
    const distCount = document.getElementById('stat-districts-count');
    if (distCount) distCount.textContent = '8';

    const verifiedCount = document.getElementById('stat-verified-count');
    if (verifiedCount) verifiedCount.textContent = activePlaces.length.toLocaleString(locale);
  }

  function translateDynamicControls() {
    document.documentElement.lang = currentLang;
    document.title = t('page_title');

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const val = t(key);
      if (typeof val === 'string') {
        el.textContent = val;
      }
    });

    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
      const key = el.getAttribute('data-i18n-ph');
      const val = t(key);
      if (typeof val === 'string') {
        el.setAttribute('placeholder', val);
      }
    });

    // Кнопка темы
    const currentTheme = document.documentElement.getAttribute('data-theme');
    if (themeLabelEl) {
      themeLabelEl.textContent = currentTheme === 'light' ? t('theme_to_dark') : t('theme_to_light');
    }

    // Заголовки районов в таблице сравнения
    document.querySelectorAll('[data-dist-short]').forEach(el => {
      const id = el.getAttribute('data-dist-short');
      el.textContent = I18n.getDistrictName(id, currentLang, true);
    });

    // Категории в таблице весов
    document.querySelectorAll('[data-cat-label]').forEach(el => {
      const cat = el.getAttribute('data-cat-label');
      el.textContent = I18n.getCategoryName(cat, currentLang);
    });

    // Опции районов в селектах
    ['district-select', 'calc-district'].forEach(selId => {
      const sel = document.getElementById(selId);
      if (!sel) return;
      Array.from(sel.options).forEach(opt => {
        if (opt.value === 'all') {
          opt.textContent = t('all_almaty');
        } else {
          opt.textContent = I18n.getDistrictName(opt.value, currentLang);
        }
      });
    });

    // Опции категорий в селектах
    ['calc-category', 'new-place-category'].forEach(selId => {
      const sel = document.getElementById(selId);
      if (!sel) return;
      Array.from(sel.options).forEach(opt => {
        opt.textContent = I18n.getCategoryName(opt.value, currentLang);
      });
    });

    // Кнопки фильтров категорий
    document.querySelectorAll('#category-filters .pill-btn').forEach(btn => {
      const cat = btn.getAttribute('data-category');
      btn.textContent = I18n.getCategoryName(cat, currentLang);
    });

    // Подсветка активной кнопки языка
    document.querySelectorAll('#lang-switcher .lang-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === currentLang);
    });
  }

  function applyLanguage(lang) {
    currentLang = (lang === 'kk' || lang === 'en') ? lang : 'ru';
    try {
      localStorage.setItem(LANG_STORAGE_KEY, currentLang);
    } catch (e) {}

    translateDynamicControls();
    renderDistrictBoundaries(currentDistrictKey);
    renderMarkers();
    runScoringCalculation();
    if (chatController && typeof chatController.updateLanguage === 'function') {
      chatController.updateLanguage();
    }
  }

  const langSwitcher = document.getElementById('lang-switcher');
  if (langSwitcher) {
    langSwitcher.addEventListener('click', (e) => {
      const btn = e.target.closest('.lang-btn');
      if (!btn) return;
      applyLanguage(btn.getAttribute('data-lang'));
    });
  }

  // ==========================================================================
  // 3. Границы районов (GeoJSON)
  // ==========================================================================
  function renderDistrictBoundaries(districtKey) {
    if (districtGeoJsonLayer) {
      map.removeLayer(districtGeoJsonLayer);
    }

    const locale = currentLang === 'en' ? 'en-US' : 'ru-RU';

    if (districtKey === 'all') {
      const allFeatures = Object.values(GeoData.DISTRICTS).map(d => d.geojson).filter(Boolean);
      districtGeoJsonLayer = L.geoJSON(allFeatures, {
        renderer: canvasRenderer,
        smoothFactor: 2.0,
        style: () => ({
          color: '#71717a',
          weight: 2,
          dashArray: '5, 5',
          fillColor: '#71717a',
          fillOpacity: 0.06
        }),
        onEachFeature: (feature, layer) => {
          const d = GeoData.DISTRICTS[feature.properties.id];
          if (d) {
            const count = getDistrictPlaces(d.id, 'all').length;
            const dName = I18n.getDistrictName(d.id, currentLang);
            layer.bindTooltip(`
              <div style="font-family: inherit; font-size: 12px; padding: 2px;">
                <strong>${dName}</strong><br/>
                <span>${t('tooltip_pop')}: ${d.official_stats.population.toLocaleString(locale)}</span><br/>
                <span>${t('tooltip_companies')}: ${count}</span>
              </div>
            `, { sticky: true, opacity: 0.95 });

            layer.on('click', () => {
              if (districtSelect) {
                districtSelect.value = d.id;
                districtSelect.dispatchEvent(new Event('change'));
              }
            });
          }
        }
      }).addTo(map);

      try {
        const bounds = districtGeoJsonLayer.getBounds();
        if (bounds.isValid()) {
          map.fitBounds(bounds, { padding: [15, 15] });
        }
      } catch (e) {
        map.setView([43.2500, 76.9185], 11);
      }

      updateCityWideBanner();
      return;
    }

    const district = GeoData.DISTRICTS[districtKey];
    if (!district || !district.geojson) return;

    const dName = I18n.getDistrictName(districtKey, currentLang);

    districtGeoJsonLayer = L.geoJSON(district.geojson, {
      renderer: canvasRenderer,
      smoothFactor: 2.0,
      style: {
        color: '#52525b',
        weight: 2.5,
        dashArray: '6, 6',
        fillColor: '#71717a',
        fillOpacity: 0.09
      },
      onEachFeature: (feature, layer) => {
        layer.bindTooltip(`
          <div style="font-family: inherit; font-size: 12px; padding: 2px;">
            <strong>${dName}</strong><br/>
            <span>${t('tooltip_pop')}: ${district.official_stats.population.toLocaleString(locale)}</span><br/>
            <span>${t('tooltip_density')}: ${district.official_stats.population_density_per_km2.toLocaleString(locale)} /km²</span>
          </div>
        `, { sticky: true, opacity: 0.95 });
      }
    }).addTo(map);

    try {
      const bounds = districtGeoJsonLayer.getBounds();
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [20, 20], maxZoom: 14 });
      }
    } catch (e) {
      map.setView(district.center, district.zoom);
    }

    updateDistrictBanner(district);
  }

  function updateCityWideBanner() {
    const bannerBadge = document.getElementById('banner-badge');
    const bannerTitle = document.getElementById('banner-title');
    const bannerDesc = document.getElementById('banner-desc');
    if (!bannerBadge || !bannerTitle || !bannerDesc) return;

    const locale = currentLang === 'en' ? 'en-US' : 'ru-RU';
    bannerBadge.textContent = t('banner_all_badge');
    bannerTitle.textContent = t('banner_all_title');
    bannerDesc.textContent = t('banner_all_desc')(activePlaces.length.toLocaleString(locale));
  }

  function updateDistrictBanner(district) {
    const bannerBadge = document.getElementById('banner-badge');
    const bannerTitle = document.getElementById('banner-title');
    const bannerDesc = document.getElementById('banner-desc');
    if (!bannerBadge || !bannerTitle || !bannerDesc) return;

    const locale = currentLang === 'en' ? 'en-US' : 'ru-RU';
    const stats = district.official_stats;
    bannerBadge.textContent = district.name_kz || '';
    bannerTitle.textContent = I18n.getDistrictName(district.id, currentLang);
    bannerDesc.textContent = t('banner_dist_desc')(
      stats.population.toLocaleString(locale),
      stats.population_density_per_km2.toLocaleString(locale),
      stats.avg_monthly_salary_kzt.toLocaleString(locale)
    );
  }

  // ==========================================================================
  // 4. Предварительная индексация районов и быстрый Canvas-рендер маркеров
  // ==========================================================================
  const DISTRICT_ENTRIES = Object.values(GeoData.DISTRICTS).filter(d => d && d.geojson && d.geojson.geometry);

  function computeDistrictId(lat, lng) {
    for (let i = 0; i < DISTRICT_ENTRIES.length; i++) {
      const d = DISTRICT_ENTRIES[i];
      if (Analytics.pointInPolygon(lat, lng, d.geojson.geometry)) {
        return d.id;
      }
    }
    return null;
  }

  function ensureDistrictIndexed(place) {
    if (place._districtId === undefined) {
      place._districtId = computeDistrictId(place.latitude, place.longitude);
    }
    return place._districtId;
  }

  function indexAllPlaces() {
    for (let i = 0; i < activePlaces.length; i++) {
      ensureDistrictIndexed(activePlaces[i]);
    }
  }

  function getDistrictPlaces(districtKey, category = 'all') {
    if (districtKey === 'all') {
      if (category === 'all') return activePlaces;
      return activePlaces.filter(place => place.category === category);
    }

    return activePlaces.filter(place => {
      if (ensureDistrictIndexed(place) !== districtKey) return false;
      if (category !== 'all' && place.category !== category) return false;
      return true;
    });
  }

  const CATEGORY_COLORS = {
    food: '#c98528',
    education: '#4e73c8',
    tech: '#3c8ea6',
    retail: '#b35b83',
    health: '#299667',
    services: '#7762b8',
    repair: '#bd6838',
    tourism: '#2f8f88',
    finance: '#3b6987'
  };

  function buildPopupContent(place) {
    const googleSearchQuery = encodeURIComponent(`${place.name} ${place.address} Алматы`);
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${googleSearchQuery}`;
    const catLabel = I18n.getCategoryName(place.category, currentLang);

    return `
      <div class="popup-card">
        <div class="popup-header">
          <span class="popup-tag badge-high">${catLabel}</span>
        </div>
        <div class="popup-name">${place.name}</div>
        <div class="popup-address">${place.address}</div>
        <a href="${googleMapsUrl}" target="_blank" rel="noopener" class="popup-gmaps-btn">
          <span>${t('popup_gmaps')}</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
            <polyline points="15 3 21 3 21 9"></polyline>
            <line x1="10" y1="14" x2="21" y2="3"></line>
          </svg>
        </a>
        ${place.source_id === 'user_custom' ? `
          <button onclick="window.removeOpportunityPlace('${place.id}')" class="popup-delete-btn">
            ${t('popup_delete')}
          </button>
        ` : ''}
      </div>
    `;
  }

  function renderMarkers() {
    markersLayerGroup.clearLayers();
    const visiblePlaces = getDistrictPlaces(currentDistrictKey, currentCategory);
    const radius = visiblePlaces.length > 1500 ? 4.5 : 5.5;

    for (let i = 0; i < visiblePlaces.length; i++) {
      const place = visiblePlaces[i];
      const color = CATEGORY_COLORS[place.category] || '#3b6987';
      const marker = L.circleMarker([place.latitude, place.longitude], {
        renderer: canvasRenderer,
        radius,
        fillColor: color,
        fillOpacity: 0.9,
        color: '#ffffff',
        weight: 1.2
      });

      marker.bindPopup(() => buildPopupContent(place));
      markersLayerGroup.addLayer(marker);
    }

    updateToolbarStatus(visiblePlaces.length);
  }

  // ==========================================================================
  // 5. Переключение районов и категорий
  // ==========================================================================
  const districtSelect = document.getElementById('district-select');
  if (districtSelect) {
    districtSelect.addEventListener('change', (e) => {
      currentDistrictKey = e.target.value;
      if (currentDistrictKey === 'all') {
        renderDistrictBoundaries('all');
        renderMarkers();
        runScoringCalculation();
        return;
      }
      const target = GeoData.DISTRICTS[currentDistrictKey];
      if (target) {
        if (target.geojson) {
          renderDistrictBoundaries(currentDistrictKey);
        } else {
          map.flyTo(target.center, target.zoom, { duration: 0.8 });
          updateDistrictBanner(target);
        }
        renderMarkers();

        const calcDistrict = document.getElementById('calc-district');
        if (calcDistrict) calcDistrict.value = currentDistrictKey;

        runScoringCalculation();
      }
    });
  }

  const categoryFilters = document.getElementById('category-filters');
  if (categoryFilters) {
    categoryFilters.addEventListener('click', (e) => {
      const btn = e.target.closest('.pill-btn');
      if (!btn) return;

      categoryFilters.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      currentCategory = btn.getAttribute('data-category');
      renderMarkers();

      const calcCat = document.getElementById('calc-category');
      if (calcCat && currentCategory !== 'all') {
        calcCat.value = currentCategory;
        runScoringCalculation();
      }
    });
  }

  // ==========================================================================
  // 6. Калькулятор потенциала ниши + текстовый анализ, плюсы/минусы и советы
  // ==========================================================================
  function getLocalizedBadge(evalRes) {
    if (evalRes.perspectiveClass === 'badge-high') return t('badge_high');
    if (evalRes.perspectiveClass === 'badge-low') return t('badge_low');
    return t('badge_mid');
  }

  function renderListItems(elId, items) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.innerHTML = '';
    (items || []).forEach(txt => {
      const li = document.createElement('li');
      li.textContent = txt;
      el.appendChild(li);
    });
  }

  function runScoringCalculation() {
    let districtKey = document.getElementById('calc-district')?.value || currentDistrictKey;
    if (districtKey === 'all') districtKey = 'kz-ala-bostandyk';
    const categoryKey = document.getElementById('calc-category')?.value || 'food';
    const budget = document.getElementById('calc-budget')?.value || 'medium';
    const experience = document.getElementById('calc-experience')?.value || 'experienced';

    const district = GeoData.DISTRICTS[districtKey];
    if (!district) return;

    const locale = currentLang === 'en' ? 'en-US' : 'ru-RU';
    const districtPlaces = getDistrictPlaces(districtKey, 'all');
    const evaluation = Analytics.evaluateOpportunity(district, categoryKey, districtPlaces, budget, experience);

    const dName = I18n.getDistrictName(districtKey, currentLang);
    const catLabel = I18n.getCategoryName(categoryKey, currentLang);
    const badgeLabel = getLocalizedBadge(evaluation);

    const resScore = document.getElementById('res-score');
    const resBadge = document.getElementById('res-badge');
    const resTitle = document.getElementById('res-title');
    const resComp = document.getElementById('res-competition');
    const resCompHint = document.getElementById('res-comp-hint');
    const resPerThousand = document.getElementById('res-per-thousand');
    const resPayback = document.getElementById('res-payback');

    if (resScore) resScore.textContent = evaluation.finalScore;
    if (resBadge) {
      resBadge.className = `result-tag ${evaluation.perspectiveClass}`;
      resBadge.textContent = badgeLabel;
    }
    if (resTitle) resTitle.textContent = `${catLabel} (${dName})`;
    if (resComp) resComp.textContent = `${evaluation.competitorDensityPerKm2} ${t('km2_unit')}`;
    if (resCompHint) resCompHint.textContent = t('comp_in_district')(evaluation.competitorCount);
    if (resPerThousand) resPerThousand.textContent = `${evaluation.competitorsPer1000People}`;
    if (resPayback) resPayback.textContent = evaluation.paybackRange.replace('мес.', t('payback_unit'));

    const demBar = document.getElementById('factor-dem-bar');
    const demVal = document.getElementById('factor-dem-val');
    const compBar = document.getElementById('factor-comp-bar');
    const compVal = document.getElementById('factor-comp-val');
    const infraBar = document.getElementById('factor-infra-bar');
    const infraVal = document.getElementById('factor-infra-val');
    const riskBar = document.getElementById('factor-risk-bar');
    const riskVal = document.getElementById('factor-risk-val');

    if (demBar && demVal) {
      demVal.textContent = `+${evaluation.factors.demandContribution}`;
      demBar.style.width = `${Math.min(100, evaluation.factors.demandContribution * 2.5)}%`;
    }
    if (compBar && compVal) {
      compVal.textContent = `+${evaluation.factors.competitionContribution}`;
      compBar.style.width = `${Math.min(100, evaluation.factors.competitionContribution * 2.5)}%`;
    }
    if (infraBar && infraVal) {
      infraVal.textContent = `+${evaluation.factors.infraContribution}`;
      infraBar.style.width = `${Math.min(100, evaluation.factors.infraContribution * 2.5)}%`;
    }
    if (riskBar && riskVal) {
      riskVal.textContent = `-${evaluation.factors.riskPenalty}`;
      riskBar.style.width = `${Math.min(100, evaluation.factors.riskPenalty * 5)}%`;
    }

    // Текстовый анализ, плюсы, минусы и рекомендации
    const insights = I18n.buildBusinessInsights(district, categoryKey, evaluation, budget, experience, currentLang);
    const analysisEl = document.getElementById('insights-analysis-text');
    if (analysisEl) analysisEl.textContent = insights.analysis;
    renderListItems('insights-pros-list', insights.pros);
    renderListItems('insights-cons-list', insights.cons);
    renderListItems('insights-recs-list', insights.recs);

    // Живое доказательство расчёта во вкладке «Как работает анализ»
    const liveProofTitle = document.getElementById('live-proof-title');
    const liveProofLines = document.getElementById('live-proof-lines');
    const liveProofResult = document.getElementById('live-proof-result');
    if (liveProofTitle && liveProofLines && liveProofResult) {
      const targetNorm = Analytics.CATEGORY_PROFILES[categoryKey]?.targetDensityPer1000 || 0.45;
      const stats = district.official_stats;
      liveProofTitle.textContent = t('live_proof_header')(dName, catLabel);
      liveProofLines.innerHTML = `
        <div>${t('live_proof_l1')(stats.population_density_per_km2.toLocaleString(locale), evaluation.factors.demandContribution)}</div>
        <div>${t('live_proof_l2')(evaluation.competitorCount, evaluation.competitorsPer1000People, targetNorm, evaluation.factors.competitionContribution)}</div>
        <div>${t('live_proof_l3')(stats.avg_monthly_salary_kzt.toLocaleString(locale), evaluation.factors.infraContribution)}</div>
        <div>${t('live_proof_l4')(evaluation.factors.riskPenalty)}</div>
        <div>${evaluation.formulaExplanation}</div>
      `;
      liveProofResult.textContent = t('live_proof_res')(evaluation.finalScore, badgeLabel);
    }
  }

  ['calc-district', 'calc-category', 'calc-budget', 'calc-experience'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', runScoringCalculation);
  });

  const calculateBtn = document.getElementById('calculate-btn');
  if (calculateBtn) {
    calculateBtn.addEventListener('click', runScoringCalculation);
  }

  const showOnMapBtn = document.getElementById('btn-show-on-map');
  if (showOnMapBtn) {
    showOnMapBtn.addEventListener('click', () => {
      const calcDistrict = document.getElementById('calc-district')?.value || currentDistrictKey;
      if (districtSelect) {
        districtSelect.value = calcDistrict;
        districtSelect.dispatchEvent(new Event('change'));
      }
      document.getElementById('map-section')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // ==========================================================================
  // 7. Пользовательские точки на карте
  // ==========================================================================
  function loadStoredCustomPlaces() {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_CUSTOM_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const combined = [...activePlaces, ...parsed];
          const dedup = Analytics.deduplicatePlaces(combined, 20);
          activePlaces = dedup.places;
        }
      }
    } catch (e) {
      console.warn('Не удалось загрузить сохранённые точки:', e);
    }
  }

  function saveStoredCustomPlaces(newCustomPlace) {
    try {
      const stored = JSON.parse(localStorage.getItem(LOCAL_STORAGE_CUSTOM_KEY) || '[]');
      stored.push(newCustomPlace);
      localStorage.setItem(LOCAL_STORAGE_CUSTOM_KEY, JSON.stringify(stored));
    } catch (e) {
      console.warn('Не удалось сохранить точку:', e);
    }
  }

  const modalAdd = document.getElementById('modal-add-place');
  const btnOpenAdd = document.getElementById('btn-open-add-modal');
  const btnCloseAdd = document.getElementById('btn-close-add-modal');
  const btnCancelAdd = document.getElementById('btn-cancel-add-modal');
  const formAddPlace = document.getElementById('form-add-place');
  const btnPickOnMap = document.getElementById('btn-pick-on-map');
  const inputLat = document.getElementById('new-place-lat');
  const inputLng = document.getElementById('new-place-lng');

  let isPickingOnMap = false;

  if (btnOpenAdd) {
    btnOpenAdd.addEventListener('click', () => {
      if (modalAdd) modalAdd.style.display = 'flex';
    });
  }

  function closeAddModal() {
    if (modalAdd) modalAdd.style.display = 'none';
    if (isPickingOnMap) {
      isPickingOnMap = false;
      mapElement.classList.remove('map-crosshair-mode');
    }
  }

  if (btnCloseAdd) btnCloseAdd.addEventListener('click', closeAddModal);
  if (btnCancelAdd) btnCancelAdd.addEventListener('click', closeAddModal);

  if (btnPickOnMap) {
    btnPickOnMap.addEventListener('click', () => {
      isPickingOnMap = true;
      if (modalAdd) modalAdd.style.display = 'none';
      mapElement.classList.add('map-crosshair-mode');
      if (liveDataLabel) {
        liveDataLabel.innerHTML = `<strong>${t('pick_hint')}</strong>`;
      }
    });
  }

  map.on('click', (e) => {
    if (isPickingOnMap) {
      isPickingOnMap = false;
      mapElement.classList.remove('map-crosshair-mode');
      if (inputLat) inputLat.value = Number(e.latlng.lat.toFixed(5));
      if (inputLng) inputLng.value = Number(e.latlng.lng.toFixed(5));
      if (modalAdd) modalAdd.style.display = 'flex';
      updateToolbarStatus(getDistrictPlaces(currentDistrictKey, currentCategory).length);
    }
  });

  if (formAddPlace) {
    formAddPlace.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('new-place-name')?.value.trim();
      const category = document.getElementById('new-place-category')?.value || 'food';
      const address = document.getElementById('new-place-address')?.value.trim() || 'г. Алматы';
      const lat = parseFloat(inputLat?.value);
      const lng = parseFloat(inputLng?.value);

      if (!name || isNaN(lat) || isNaN(lng)) {
        alert(t('alert_fill'));
        return;
      }

      const val = Analytics.validateCoordinates(lat, lng, GeoData.ALMATY_BBOX);
      if (!val.valid) {
        alert(t('alert_bbox') + val.reason);
        return;
      }

      const newPlace = {
        id: 'user_' + Date.now(),
        name,
        category,
        address,
        latitude: lat,
        longitude: lng,
        source: 'Custom',
        source_id: 'user_custom',
        last_verified_at: new Date().toISOString().split('T')[0],
        confidence_status: 'USER_VERIFIED'
      };

      activePlaces.push(newPlace);
      saveStoredCustomPlaces(newPlace);

      closeAddModal();
      formAddPlace.reset();
      renderMarkers();
      runScoringCalculation();
    });
  }

  if (btnClear) {
    btnClear.addEventListener('click', () => {
      if (confirm(t('confirm_clear'))) {
        localStorage.removeItem(LOCAL_STORAGE_CUSTOM_KEY);
        activePlaces = [...GeoData.VERIFIED_ORGANIZATIONS];
        renderMarkers();
        runScoringCalculation();
      }
    });
  }

  window.removeOpportunityPlace = function (id) {
    activePlaces = activePlaces.filter(p => p.id !== id);
    try {
      const stored = JSON.parse(localStorage.getItem(LOCAL_STORAGE_CUSTOM_KEY) || '[]');
      const filtered = stored.filter(p => p.id !== id);
      localStorage.setItem(LOCAL_STORAGE_CUSTOM_KEY, JSON.stringify(filtered));
    } catch (e) {}
    renderMarkers();
    runScoringCalculation();
  };

  // ==========================================================================
  // 8. Контекст и инициализация чат-бота Gemini AI
  // ==========================================================================
  function getAIContext() {
    let districtKey = document.getElementById('calc-district')?.value || currentDistrictKey;
    if (districtKey === 'all') districtKey = 'kz-ala-bostandyk';
    const categoryKey = document.getElementById('calc-category')?.value || 'food';
    const budget = document.getElementById('calc-budget')?.value || 'medium';
    const experience = document.getElementById('calc-experience')?.value || 'experienced';

    const district = GeoData.DISTRICTS[districtKey];
    const districtPlaces = getDistrictPlaces(districtKey, 'all');
    const evaluation = Analytics.evaluateOpportunity(district, categoryKey, districtPlaces, budget, experience);
    const insights = I18n.buildBusinessInsights(district, categoryKey, evaluation, budget, experience, currentLang);

    const districtRanking = Object.values(GeoData.DISTRICTS).map(d => {
      const dPlaces = getDistrictPlaces(d.id, 'all');
      const ev = Analytics.evaluateOpportunity(d, categoryKey, dPlaces, budget, experience);
      return {
        id: d.id,
        name: I18n.getDistrictName(d.id, currentLang),
        score: ev.finalScore,
        competitors: ev.competitorCount,
        density: d.official_stats.population_density_per_km2,
        salary: d.official_stats.avg_monthly_salary_kzt,
        rentMin: d.official_stats.retail_rent_min_kzt,
        rentMax: d.official_stats.retail_rent_max_kzt
      };
    }).sort((a, b) => b.score - a.score);

    return {
      lang: currentLang,
      districtId: districtKey,
      districtName: I18n.getDistrictName(districtKey, currentLang),
      categoryKey,
      categoryName: I18n.getCategoryName(categoryKey, currentLang),
      population: district.official_stats.population,
      density: district.official_stats.population_density_per_km2,
      salary: district.official_stats.avg_monthly_salary_kzt,
      rentMin: district.official_stats.retail_rent_min_kzt,
      rentMax: district.official_stats.retail_rent_max_kzt,
      competitorCount: evaluation.competitorCount,
      competitorsPer1000: evaluation.competitorsPer1000People,
      score: evaluation.finalScore,
      perspectiveBadge: getLocalizedBadge(evaluation),
      paybackRange: evaluation.paybackRange,
      budgetLabel: t(`budget_${budget}`),
      expLabel: t(`exp_${experience}`),
      totalPlaces: activePlaces.length,
      insights,
      districtRanking
    };
  }

  loadStoredCustomPlaces();
  indexAllPlaces();
  translateDynamicControls();
  renderDistrictBoundaries(currentDistrictKey);
  renderMarkers();
  runScoringCalculation();

  const mapSkeleton = document.getElementById('map-skeleton');
  if (mapSkeleton) {
    mapSkeleton.classList.add('is-hidden');
  }

  const modalLegal = document.getElementById('modal-legal');
  const btnOpenLegal = document.getElementById('btn-open-legal');
  const btnCloseLegal = document.getElementById('btn-close-legal-modal');
  if (btnOpenLegal && modalLegal) {
    btnOpenLegal.addEventListener('click', (e) => {
      e.preventDefault();
      modalLegal.style.display = 'flex';
    });
  }
  if (btnCloseLegal && modalLegal) {
    btnCloseLegal.addEventListener('click', () => {
      modalLegal.style.display = 'none';
    });
  }

  if (AIChat) {
    chatController = AIChat.initChatWidget(getAIContext);
  }

  const btnHeroOppy = document.getElementById('btn-hero-oppy');
  if (btnHeroOppy) {
    btnHeroOppy.addEventListener('click', () => {
      const fab = document.getElementById('ai-chat-fab');
      if (fab) fab.click();
    });
  }

  // ==========================================================================
  // 9. Сценарий «Попробовать за 60 секунд» (Try Demo Presets)
  // ==========================================================================
  document.querySelectorAll('.demo-preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const d = btn.getAttribute('data-demo-district');
      const c = btn.getAttribute('data-demo-category');
      const b = btn.getAttribute('data-demo-budget');
      const e = btn.getAttribute('data-demo-exp');

      const calcDist = document.getElementById('calc-district');
      const calcCat = document.getElementById('calc-category');
      const calcBud = document.getElementById('calc-budget');
      const calcExp = document.getElementById('calc-experience');

      if (calcDist && d) calcDist.value = d;
      if (calcCat && c) calcCat.value = c;
      if (calcBud && b) calcBud.value = b;
      if (calcExp && e) calcExp.value = e;

      runScoringCalculation();
      document.getElementById('analyzer-section')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // ==========================================================================
  // 10. Петля роста: Share Result (UTM-ссылка) + Обратная связь (Feedback)
  // ==========================================================================
  const btnShareResult = document.getElementById('btn-share-result');
  const shareToast = document.getElementById('share-toast');
  if (btnShareResult) {
    btnShareResult.addEventListener('click', async () => {
      const ctx = getAIContext();
      const baseUrl = window.location.origin + window.location.pathname;
      const shareUrl = `${baseUrl}?utm_source=share&district=${encodeURIComponent(ctx.districtId)}&category=${encodeURIComponent(ctx.categoryKey)}`;
      const shareText = `OpportunityAI: ${ctx.categoryName} (${ctx.districtName}) — ${ctx.score}/100 (${ctx.perspectiveBadge}). ${shareUrl}`;

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(shareText);
        }
      } catch (err) {}

      if (shareToast) {
        shareToast.style.display = 'block';
        setTimeout(() => { shareToast.style.display = 'none'; }, 3500);
      }
    });
  }

  const FEEDBACK_STORAGE_KEY = 'opportunity_feedback_v1';
  const modalFeedback = document.getElementById('modal-feedback');
  const btnOpenFeedback = document.getElementById('btn-open-feedback');
  const btnFooterFeedback = document.getElementById('btn-footer-feedback');
  const btnCloseFeedback = document.getElementById('btn-close-feedback-modal');
  const formFeedback = document.getElementById('form-feedback');
  const feedbackStatusMsg = document.getElementById('feedback-status-msg');
  const btnExportFeedback = document.getElementById('btn-export-feedback');

  function openFeedbackModal(e) {
    if (e) e.preventDefault();
    if (feedbackStatusMsg) feedbackStatusMsg.style.display = 'none';
    if (modalFeedback) modalFeedback.style.display = 'flex';
  }

  if (btnOpenFeedback) btnOpenFeedback.addEventListener('click', openFeedbackModal);
  if (btnFooterFeedback) btnFooterFeedback.addEventListener('click', openFeedbackModal);
  if (btnCloseFeedback && modalFeedback) {
    btnCloseFeedback.addEventListener('click', () => { modalFeedback.style.display = 'none'; });
  }

  if (formFeedback) {
    formFeedback.addEventListener('submit', (e) => {
      e.preventDefault();
      const q1 = document.getElementById('fb-q1')?.value.trim() || '';
      const q2 = document.getElementById('fb-q2')?.value.trim() || '';
      const wtp = document.querySelector('input[name="fb-wtp"]:checked')?.value || '$0';

      const entry = {
        timestamp: new Date().toISOString(),
        lang: currentLang,
        q1_useful: q1,
        q2_missing: q2,
        q3_willingness_to_pay: wtp
      };

      try {
        const list = JSON.parse(localStorage.getItem(FEEDBACK_STORAGE_KEY) || '[]');
        list.push(entry);
        localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(list));
      } catch (err) {}

      console.info('OpportunityAI Feedback:', entry);
      if (feedbackStatusMsg) feedbackStatusMsg.style.display = 'block';
      formFeedback.reset();
      setTimeout(() => {
        if (modalFeedback) modalFeedback.style.display = 'none';
      }, 1400);
    });
  }

  if (btnExportFeedback) {
    btnExportFeedback.addEventListener('click', () => {
      let data = '[]';
      try {
        data = localStorage.getItem(FEEDBACK_STORAGE_KEY) || '[]';
      } catch (err) {}
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `opportunity_feedback_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });
  }
});
