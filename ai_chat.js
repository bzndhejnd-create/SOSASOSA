/**
 * OpportunityAI — Чат-бот помощник на базе Google Gemini API (с локальным аналитическим режимом)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.OpportunityAIChat = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {

  const GEMINI_KEY_STORAGE = 'opportunity_gemini_key_v1';
  const GEMINI_MODEL = 'gemini-2.5-flash';
  const GEMINI_FALLBACK_MODELS = [
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite',
    'gemini-3.5-flash-lite',
    'gemini-2.0-flash'
  ];

  const CHAT_I18N = {
    ru: {
      fab_label: 'Спросить Оппи',
      title: 'Оппи (Oppy) · Gemini',
      subtitle_checking: 'Проверка подключения...',
      subtitle_live: 'Gemini 3.5 Flash Lite подключён',
      subtitle_local: 'Локальный режим · без ключа',
      key_toggle: 'Подключить ключ',
      key_toggle_active: 'Ключ активен',
      key_placeholder: 'Gemini API Key (AIza... / AQ...)',
      key_save: 'Подключить',
      key_clear: 'Отключить',
      key_hint: 'Хранится только на время вкладки. Бесплатный ключ:',
      welcome: 'Привет! Я Оппи (Oppy), маскот-аналитик OpportunityAI. Помогаю оценивать рынок Алматы по 4 232 компаниям и статистике 8 районов. Спросите о выбранном районе, рисках или где лучше открыть бизнес.',
      chip1: 'Разбери текущий выбор',
      chip2: 'Где лучше открыть эту нишу?',
      chip3: 'Сравни Медеуский и Бостандыкский',
      input_placeholder: 'Задайте вопрос по бизнесу в Алматы...',
      send: 'Отправить',
      thinking: 'Формирую ответ...',
      retry_btn: 'Повторить запрос',
      key_saved_msg: 'Ключ подключён. Ответы формирует Gemini 3.5 Flash Lite.',
      key_removed_msg: 'Ключ отключён. Включён локальный аналитический режим.',
      api_error_prefix: 'Сервер недоступен, показан локальный расчёт: '
    },
    kk: {
      fab_label: 'Оппиден сұрау',
      title: 'Оппи (Oppy) · Gemini',
      subtitle_checking: 'Қосылым тексерілуде...',
      subtitle_live: 'Gemini 3.5 Flash Lite қосылған',
      subtitle_local: 'Жергілікті режим · кілтсіз',
      key_toggle: 'Кілтті қосу',
      key_toggle_active: 'Кілт белсенді',
      key_placeholder: 'Gemini API кілті (AIza... / AQ...)',
      key_save: 'Қосу',
      key_clear: 'Өшіру',
      key_hint: 'Тек осы бет ашық тұрғанда сақталады. Тегін кілт:',
      welcome: 'Сәлем! Мен Оппи (Oppy), OpportunityAI талдаушы маскотымын. 4 232 компания мен 8 аудан статистикасы негізінде Алматы нарығын бағалауға көмектесемін. Таңдалған аудан немесе бизнес ашуға тиімді орын туралы сұраңыз.',
      chip1: 'Таңдалған нұсқаны талда',
      chip2: 'Бұл саланы қайда ашқан дұрыс?',
      chip3: 'Медеу мен Бостандықты салыстыр',
      input_placeholder: 'Алматыдағы бизнес бойынша сұрақ қойыңыз...',
      send: 'Жіберу',
      thinking: 'Жауап дайындалуда...',
      retry_btn: 'Қайта жіберу',
      key_saved_msg: 'Кілт қосылды. Жауаптарды Gemini 3.5 Flash Lite береді.',
      key_removed_msg: 'Кілт өшірілді. Жергілікті талдау режимі қосылды.',
      api_error_prefix: 'Сервер қолжетімсіз, жергілікті есеп көрсетілді: '
    },
    en: {
      fab_label: 'Ask Oppy',
      title: 'Oppy · Gemini',
      subtitle_checking: 'Checking connection...',
      subtitle_live: 'Gemini 3.5 Flash Lite connected',
      subtitle_local: 'Local mode · no API key needed',
      key_toggle: 'Connect Key',
      key_toggle_active: 'Key active',
      key_placeholder: 'Gemini API Key (AIza... / AQ...)',
      key_save: 'Connect',
      key_clear: 'Disconnect',
      key_hint: 'Kept for this tab session only. Get a free key:',
      welcome: 'Hi! I am Oppy, the OpportunityAI market analyst mascot. I analyze Almaty business opportunities using 4,232 verified companies and 8-district official stats. Ask me about your selection, risks, or best districts.',
      chip1: 'Analyze current selection',
      chip2: 'Best district for this niche?',
      chip3: 'Compare Medeu vs Bostandyk',
      input_placeholder: 'Ask about business in Almaty...',
      send: 'Send',
      thinking: 'Generating analysis...',
      retry_btn: 'Retry request',
      key_saved_msg: 'Key connected. Responses are now powered by Gemini 3.5 Flash Lite.',
      key_removed_msg: 'Key disconnected. Switched to local market analytics mode.',
      api_error_prefix: 'Server unavailable, showing local analysis: '
    }
  };

  const MAX_USER_MSG_CHARS = 1000;

  function getSavedKey() {
    try {
      // Удаляем устаревшее небезопасное хранение из localStorage, используем только sessionStorage на время сессии
      localStorage.removeItem(GEMINI_KEY_STORAGE);
      return sessionStorage.getItem(GEMINI_KEY_STORAGE) || '';
    } catch (e) {
      return '';
    }
  }

  function saveKey(key) {
    try {
      localStorage.removeItem(GEMINI_KEY_STORAGE);
      const cleaned = typeof key === 'string' ? key.trim().slice(0, 128) : '';
      if (cleaned) sessionStorage.setItem(GEMINI_KEY_STORAGE, cleaned);
      else sessionStorage.removeItem(GEMINI_KEY_STORAGE);
    } catch (e) {}
  }

  function buildSystemPrompt(ctx) {
    const langName = ctx.lang === 'kk' ? 'Kazakh' : (ctx.lang === 'en' ? 'English' : 'Russian');
    const rankingLines = (ctx.districtRanking || [])
      .map(r => `- ${r.name}: score ${r.score}/100, competitors=${r.competitors}, density=${r.density}/km², avgSalary=${r.salary} KZT, rent=${r.rentMin}-${r.rentMax} KZT/m²`)
      .join('\n');

    return `You are Oppy (Оппи), the friendly, concise, practical AI business analyst mascot of OpportunityAI for Almaty, Kazakhstan.
Always respond in ${langName}.
Base every answer strictly on the real verified metrics provided below (do not invent fake statistics or companies):

Current User Selection:
- District: ${ctx.districtName} (Population: ${ctx.population}, Density: ${ctx.density}/km², Avg Salary: ${ctx.salary} KZT, Commercial Rent: ${ctx.rentMin}-${ctx.rentMax} KZT/m²)
- Category: ${ctx.categoryName}
- Competitor count in district: ${ctx.competitorCount} (${ctx.competitorsPer1000} per 1,000 residents)
- Model Score: ${ctx.score}/100 (${ctx.perspectiveBadge})
- Estimated Payback: ${ctx.paybackRange}
- Starting Budget: ${ctx.budgetLabel}, Founder Experience: ${ctx.expLabel}
- Total verified businesses on map across Almaty: ${ctx.totalPlaces}

All 8 Districts Ranking for "${ctx.categoryName}":
${rankingLines}

Give clear, structured, actionable advice (analysis, pros, risks, concrete next steps) in 3-6 short bullet points or 2 short paragraphs.`;
  }

  function buildContents(userMessage, history) {
    const contents = [];
    history.slice(-6).forEach(msg => {
      contents.push({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: String(msg.text || '').slice(0, MAX_USER_MSG_CHARS) }]
      });
    });
    contents.push({
      role: 'user',
      parts: [{ text: String(userMessage || '').slice(0, MAX_USER_MSG_CHARS) }]
    });
    return contents;
  }

  async function askGeminiViaProxy(userMessage, history, ctx) {
    const response = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        context: {
          lang: ctx.lang,
          districtId: ctx.districtId,
          categoryKey: ctx.categoryKey,
          budget: ctx.budget,
          experience: ctx.experience,
          population: ctx.population,
          density: ctx.density,
          salary: ctx.salary,
          rentMin: ctx.rentMin,
          rentMax: ctx.rentMax,
          competitorCount: ctx.competitorCount,
          competitorsPer1000: ctx.competitorsPer1000,
          score: ctx.score,
          totalPlaces: ctx.totalPlaces,
          districtRanking: Array.isArray(ctx.districtRanking)
            ? ctx.districtRanking.slice(0, 8).map(r => ({
                id: r.id,
                score: r.score,
                competitors: r.competitors,
                density: r.density,
                salary: r.salary,
                rentMin: r.rentMin,
                rentMax: r.rentMax
              }))
            : []
        },
        contents: buildContents(userMessage, history)
      })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || `Proxy HTTP ${response.status}`);
    }
    if (!data.text) {
      throw new Error('Empty response from Gemini proxy');
    }
    return data.text.trim();
  }

  async function askGemini(userMessage, history, ctx, apiKey) {
    const cleanKey = (apiKey || '').trim().replace(/^["']|["']$/g, '');
    const endpointsOrder = cleanKey.startsWith('AQ.')
      ? [
          (m) => ({
            url: `https://aiplatform.googleapis.com/v1beta1/publishers/google/models/${m}:generateContent?key=${encodeURIComponent(cleanKey)}`,
            headers: { 'Content-Type': 'application/json' }
          }),
          (m) => ({
            url: `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cleanKey }
          })
        ]
      : [
          (m) => ({
            url: `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cleanKey }
          }),
          (m) => ({
            url: `https://aiplatform.googleapis.com/v1beta1/publishers/google/models/${m}:generateContent?key=${encodeURIComponent(cleanKey)}`,
            headers: { 'Content-Type': 'application/json' }
          })
        ];
    const contents = buildContents(userMessage, history);
    const sysPrompt = buildSystemPrompt(ctx);

    let response = null;
    outerLoop:
    for (const buildReq of endpointsOrder) {
      for (const candidateModel of GEMINI_FALLBACK_MODELS) {
        const reqCfg = buildReq(candidateModel);
        response = await fetch(reqCfg.url, {
          method: 'POST',
          headers: reqCfg.headers,
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: sysPrompt }] },
            contents,
            generationConfig: {
              temperature: 0.4,
              maxOutputTokens: 650
            }
          })
        });

        if (response.ok) {
          break outerLoop;
        }
        if (response.status === 401 || response.status === 403 || response.status === 429) {
          break;
        }
      }
    }

    if (!response.ok) {
      let errDetail = `HTTP ${response.status}`;
      try {
        const errJson = await response.json();
        if (errJson && errJson.error && errJson.error.message) {
          errDetail = errJson.error.message;
        }
      } catch (e) {}
      throw new Error(errDetail);
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      throw new Error('Empty response from Gemini');
    }
    return text.trim();
  }

  function buildLocalFallbackReply(userMessage, ctx) {
    const q = (userMessage || '').toLowerCase();
    const ranking = ctx.districtRanking || [];
    const top3 = ranking.slice(0, 3);
    const lang = ctx.lang || 'ru';

    if (q.includes('сравн') || q.includes('салыстыр') || q.includes('compare') || q.includes('медеу') || q.includes('бостанды')) {
      const medeu = ranking.find(r => r.id === 'kz-ala-medeu');
      const bost = ranking.find(r => r.id === 'kz-ala-bostandyk');
      if (medeu && bost) {
        if (lang === 'kk') {
          return `${ctx.categoryName} бойынша салыстыру:\n• ${medeu.name}: ${medeu.score}/100, ${medeu.competitors} бәсекелес, жалақы ${medeu.salary.toLocaleString('ru-RU')} ₸, жалдау ${medeu.rentMin.toLocaleString('ru-RU')}–${medeu.rentMax.toLocaleString('ru-RU')} ₸/м².\n• ${bost.name}: ${bost.score}/100, ${bost.competitors} бәсекелес, жалақы ${bost.salary.toLocaleString('ru-RU')} ₸, жалдау ${bost.rentMin.toLocaleString('ru-RU')}–${bost.rentMax.toLocaleString('ru-RU')} ₸/м².\n\nБостандық ауданында халық тығыздығы жоғары, ал Медеу ауданында төлем қабілеті жоғары, бірақ жалдау қымбатырақ.`;
        }
        if (lang === 'en') {
          return `Comparison for ${ctx.categoryName}:\n• ${medeu.name}: ${medeu.score}/100, ${medeu.competitors} competitors, avg salary ${medeu.salary.toLocaleString('en-US')} ₸, rent ${medeu.rentMin.toLocaleString('en-US')}–${medeu.rentMax.toLocaleString('en-US')} ₸/m².\n• ${bost.name}: ${bost.score}/100, ${bost.competitors} competitors, avg salary ${bost.salary.toLocaleString('en-US')} ₸, rent ${bost.rentMin.toLocaleString('en-US')}–${bost.rentMax.toLocaleString('en-US')} ₸/m².\n\nBostandyk offers higher residential density, while Medeu has higher average incomes alongside higher rent.`;
        }
        return `Сравнение по категории «${ctx.categoryName}»:\n• ${medeu.name}: ${medeu.score}/100, конкурентов ${medeu.competitors}, ср. зарплата ${medeu.salary.toLocaleString('ru-RU')} ₸, аренда ${medeu.rentMin.toLocaleString('ru-RU')}–${medeu.rentMax.toLocaleString('ru-RU')} ₸/м².\n• ${bost.name}: ${bost.score}/100, конкурентов ${bost.competitors}, ср. зарплата ${bost.salary.toLocaleString('ru-RU')} ₸, аренда ${bost.rentMin.toLocaleString('ru-RU')}–${bost.rentMax.toLocaleString('ru-RU')} ₸/м².\n\nВ Бостандыкском районе выше плотность населения, а в Медеуском выше доходы жителей при более дорогой аренде.`;
      }
    }

    if (q.includes('где') || q.includes('лучш') || q.includes('топ') || q.includes('қайда') || q.includes('тиімді') || q.includes('best') || q.includes('where')) {
      if (lang === 'kk') {
        const lines = top3.map((r, i) => `${i + 1}. ${r.name} — ${r.score}/100 (бәсекелес: ${r.competitors}, жалдау ${r.rentMin.toLocaleString('ru-RU')}–${r.rentMax.toLocaleString('ru-RU')} ₸/м²)`).join('\n');
        return `«${ctx.categoryName}» бағыты бойынша үздік 3 аудан:\n${lines}`;
      }
      if (lang === 'en') {
        const lines = top3.map((r, i) => `${i + 1}. ${r.name} — ${r.score}/100 (competitors: ${r.competitors}, rent ${r.rentMin.toLocaleString('en-US')}–${r.rentMax.toLocaleString('en-US')} ₸/m²)`).join('\n');
        return `Top 3 districts for "${ctx.categoryName}":\n${lines}`;
      }
      const lines = top3.map((r, i) => `${i + 1}. ${r.name} — ${r.score}/100 (конкурентов: ${r.competitors}, аренда ${r.rentMin.toLocaleString('ru-RU')}–${r.rentMax.toLocaleString('ru-RU')} ₸/м²)`).join('\n');
      return `Топ-3 района для категории «${ctx.categoryName}» по текущей модели:\n${lines}`;
    }

    // Default: summarize current selection + insights
    const insights = ctx.insights;
    if (insights) {
      const pros = insights.pros.slice(0, 2).map(p => `+ ${p}`).join('\n');
      const cons = insights.cons.slice(0, 2).map(c => `− ${c}`).join('\n');
      const rec = insights.recs[0] || '';
      return `${insights.analysis}\n\n${pros}\n${cons}\n\n→ ${rec}`;
    }

    return `${ctx.districtName} · ${ctx.categoryName}: ${ctx.score}/100 (${ctx.competitorCount} конкурентов).`;
  }

  function initChatWidget(getContext) {
    const fab = document.getElementById('ai-chat-fab');
    const drawer = document.getElementById('ai-chat-drawer');
    const closeBtn = document.getElementById('ai-chat-close');
    const titleEl = document.getElementById('ai-chat-title');
    const statusEl = document.getElementById('ai-chat-status');
    const keyToggleBtn = document.getElementById('ai-key-toggle');
    const keyPanel = document.getElementById('ai-key-panel');
    const keyInput = document.getElementById('ai-key-input');
    const keySaveBtn = document.getElementById('ai-key-save');
    const keyClearBtn = document.getElementById('ai-key-clear');
    const keyHintEl = document.getElementById('ai-key-hint');
    const messagesEl = document.getElementById('ai-chat-messages');
    const chipsEl = document.getElementById('ai-chat-chips');
    const formEl = document.getElementById('ai-chat-form');
    const inputEl = document.getElementById('ai-chat-input');
    const sendBtn = document.getElementById('ai-chat-send');
    const fabLabel = document.getElementById('ai-chat-fab-label');

    if (!fab || !drawer || !messagesEl || !formEl || !inputEl) return null;

    const history = [];
    let isOpen = false;
    let isBusy = false;
    let serverProxyAvailable = false;
    let isCheckingProxy = (window.location.protocol === 'http:' || window.location.protocol === 'https:');

    async function detectServerProxy() {
      if (!isCheckingProxy) return;
      updateChatLanguage();
      try {
        const controller = new AbortController();
        const tid = setTimeout(() => controller.abort(), 3000);
        const resp = await fetch('/api/gemini', { method: 'GET', signal: controller.signal });
        clearTimeout(tid);
        if (resp.ok) {
          const info = await resp.json();
          if (info && info.available) {
            serverProxyAvailable = true;
            saveKey('');
            if (keyToggleBtn) keyToggleBtn.style.display = 'none';
            if (keyPanel) keyPanel.style.display = 'none';
          }
        }
      } catch (e) {
      } finally {
        isCheckingProxy = false;
        updateChatLanguage();
      }
    }

    function getStr() {
      const ctx = getContext();
      return CHAT_I18N[ctx.lang] || CHAT_I18N.ru;
    }

    function syncKeyControlsVisibility() {
      const hasUserKey = Boolean(getSavedKey());
      if (keyClearBtn) {
        keyClearBtn.style.display = hasUserKey ? 'inline-flex' : 'none';
      }
      if (keyToggleBtn && !serverProxyAvailable) {
        const s = getStr();
        keyToggleBtn.textContent = hasUserKey ? s.key_toggle_active : s.key_toggle;
        keyToggleBtn.classList.toggle('is-connected', hasUserKey);
      }
    }

    function updateChatLanguage() {
      const s = getStr();
      const isLive = serverProxyAvailable || Boolean(getSavedKey());
      if (fabLabel) fabLabel.textContent = s.fab_label;
      if (titleEl) titleEl.textContent = s.title;
      if (statusEl) {
        statusEl.textContent = isCheckingProxy
          ? s.subtitle_checking
          : (isLive ? s.subtitle_live : s.subtitle_local);
        statusEl.classList.toggle('is-checking', isCheckingProxy);
      }
      syncKeyControlsVisibility();
      if (keyInput) keyInput.placeholder = s.key_placeholder;
      if (keySaveBtn) keySaveBtn.textContent = s.key_save;
      if (keyClearBtn) keyClearBtn.textContent = s.key_clear;
      if (keyHintEl) {
        keyHintEl.textContent = `${s.key_hint} `;
        const link = document.createElement('a');
        link.href = 'https://aistudio.google.com/apikey';
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'aistudio.google.com';
        keyHintEl.appendChild(link);
      }
      if (inputEl) inputEl.placeholder = s.input_placeholder;
      if (sendBtn) sendBtn.textContent = s.send;

      if (chipsEl) {
        const chips = chipsEl.querySelectorAll('.ai-chip');
        if (chips[0]) chips[0].textContent = s.chip1;
        if (chips[1]) chips[1].textContent = s.chip2;
        if (chips[2]) chips[2].textContent = s.chip3;
      }

      if (history.length === 0) {
        messagesEl.innerHTML = '';
        appendBubble('bot', s.welcome, false);
      }
    }

    function appendBubble(role, text, recordHistory = true) {
      const div = document.createElement('div');
      div.className = `ai-msg ai-msg-${role}`;
      div.textContent = text;
      messagesEl.appendChild(div);
      messagesEl.scrollTop = messagesEl.scrollHeight;
      if (recordHistory) {
        history.push({ role, text });
      }
      return div;
    }

    function appendSkeletonBubble(labelText) {
      const div = document.createElement('div');
      div.className = 'ai-msg ai-msg-bot ai-msg-skeleton';
      div.setAttribute('role', 'status');
      div.setAttribute('aria-live', 'polite');

      const label = document.createElement('div');
      label.className = 'ai-skeleton-label';
      label.textContent = labelText;

      const line1 = document.createElement('div');
      line1.className = 'ai-skeleton-line w-90';
      const line2 = document.createElement('div');
      line2.className = 'ai-skeleton-line w-75';
      const line3 = document.createElement('div');
      line3.className = 'ai-skeleton-line w-55';

      div.append(label, line1, line2, line3);
      messagesEl.appendChild(div);
      messagesEl.scrollTop = messagesEl.scrollHeight;
      return div;
    }

    function setBusyState(busy) {
      isBusy = busy;
      formEl.setAttribute('aria-busy', busy ? 'true' : 'false');
      if (sendBtn) sendBtn.disabled = busy;
      if (chipsEl) {
        chipsEl.querySelectorAll('.ai-chip').forEach(c => { c.disabled = busy; });
      }
    }

    async function handleSend(text) {
      const msg = (text || '').trim().slice(0, MAX_USER_MSG_CHARS);
      if (!msg || isBusy) return;

      // Optimistic UI: мгновенно отображаем сообщение пользователя и блокируем повторную отправку
      setBusyState(true);
      inputEl.value = '';
      appendBubble('user', msg, true);

      const s = getStr();
      const loadingBubble = appendSkeletonBubble(s.thinking);
      const ctx = getContext();
      const key = getSavedKey();

      try {
        let reply;
        if (serverProxyAvailable) {
          reply = await askGeminiViaProxy(msg, history.slice(0, -1), ctx);
        } else if (key) {
          reply = await askGemini(msg, history.slice(0, -1), ctx, key);
        } else {
          reply = buildLocalFallbackReply(msg, ctx);
        }
        loadingBubble.className = 'ai-msg ai-msg-bot';
        loadingBubble.removeAttribute('role');
        loadingBubble.removeAttribute('aria-live');
        loadingBubble.textContent = reply;
        history.push({ role: 'model', text: reply });
      } catch (err) {
        const fallback = buildLocalFallbackReply(msg, ctx);
        loadingBubble.className = 'ai-msg ai-msg-bot';
        loadingBubble.removeAttribute('role');
        loadingBubble.removeAttribute('aria-live');
        loadingBubble.textContent = `${s.api_error_prefix}${err.message}\n\n${fallback}`;

        const retryWrap = document.createElement('div');
        retryWrap.className = 'ai-retry-row';
        const retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.className = 'ai-retry-btn';
        retryBtn.textContent = s.retry_btn || 'Retry';
        retryBtn.addEventListener('click', () => {
          handleSend(msg);
        });
        retryWrap.appendChild(retryBtn);
        loadingBubble.appendChild(retryWrap);
      } finally {
        setBusyState(false);
        messagesEl.scrollTop = messagesEl.scrollHeight;
        if (isOpen) inputEl.focus();
      }
    }

    fab.addEventListener('click', () => {
      isOpen = !isOpen;
      drawer.style.display = isOpen ? 'flex' : 'none';
      if (isOpen) {
        updateChatLanguage();
        inputEl.focus();
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        isOpen = false;
        drawer.style.display = 'none';
      });
    }

    if (keyToggleBtn && keyPanel) {
      keyToggleBtn.addEventListener('click', () => {
        const showing = keyPanel.style.display === 'block';
        keyPanel.style.display = showing ? 'none' : 'block';
        if (!showing && keyInput) {
          keyInput.value = getSavedKey();
          syncKeyControlsVisibility();
          keyInput.focus();
        }
      });
    }

    function commitKeySave() {
      if (!keyInput) return;
      const val = keyInput.value.trim();
      saveKey(val);
      updateChatLanguage();
      if (keyPanel) keyPanel.style.display = 'none';
      const s = getStr();
      appendBubble('bot', val ? s.key_saved_msg : s.key_removed_msg, false);
      inputEl.focus();
    }

    if (keySaveBtn && keyInput) {
      keySaveBtn.addEventListener('click', commitKeySave);
      keyInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          commitKeySave();
        } else if (e.key === 'Escape' && keyPanel) {
          keyPanel.style.display = 'none';
        }
      });
    }

    if (keyClearBtn && keyInput) {
      keyClearBtn.addEventListener('click', () => {
        keyInput.value = '';
        saveKey('');
        updateChatLanguage();
        if (keyPanel) keyPanel.style.display = 'none';
        appendBubble('bot', getStr().key_removed_msg, false);
        inputEl.focus();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) {
        if (keyPanel && keyPanel.style.display === 'block') {
          keyPanel.style.display = 'none';
        } else {
          isOpen = false;
          drawer.style.display = 'none';
        }
      }
    });

    if (chipsEl) {
      chipsEl.addEventListener('click', (e) => {
        const chip = e.target.closest('.ai-chip');
        if (chip) handleSend(chip.textContent);
      });
    }

    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      handleSend(inputEl.value);
    });

    updateChatLanguage();
    detectServerProxy();

    return {
      updateLanguage: updateChatLanguage
    };
  }

  return {
    initChatWidget
  };
}));
