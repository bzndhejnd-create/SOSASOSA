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
  const GEMINI_MODEL = 'gemini-3.5-flash-lite';

  const CHAT_I18N = {
    ru: {
      fab_label: 'Спросить Оппи',
      title: 'Оппи (Oppy) · Gemini',
      subtitle_live: 'Gemini 3.5 Flash Lite подключён',
      subtitle_local: 'Локальный анализ · можно подключить Gemini API',
      key_toggle: 'Ключ Gemini',
      key_placeholder: 'Вставьте Gemini API Key (AIza...)',
      key_save: 'Сохранить',
      key_clear: 'Удалить',
      key_hint: 'Ключ хранится только в вашем браузере. Бесплатный ключ можно получить в Google AI Studio.',
      welcome: 'Привет! Я Оппи (Oppy), маскот-аналитик OpportunityAI. Помогаю оценивать рынок Алматы по 4 232 компаниям и статистике 8 районов. Спросите о выбранном районе, рисках или где лучше открыть бизнес.',
      chip1: 'Разбери текущий выбор',
      chip2: 'Где лучше открыть эту нишу?',
      chip3: 'Сравни Медеуский и Бостандыкский',
      input_placeholder: 'Задайте вопрос по бизнесу в Алматы...',
      send: 'Отправить',
      thinking: 'Анализирую данные...',
      key_saved_msg: 'Ключ Gemini API сохранён. Теперь ответы формирует модель Gemini 3.5 Flash Lite.',
      key_removed_msg: 'Ключ удалён. Включён локальный аналитический режим.',
      api_error_prefix: 'Ошибка Gemini API: '
    },
    kk: {
      fab_label: 'Оппиден сұрау',
      title: 'Оппи (Oppy) · Gemini',
      subtitle_live: 'Gemini 3.5 Flash Lite қосылған',
      subtitle_local: 'Жергілікті талдау · Gemini API қосуға болады',
      key_toggle: 'Gemini кілті',
      key_placeholder: 'Gemini API кілтін енгізіңіз (AIza...)',
      key_save: 'Сақтау',
      key_clear: 'Өшіру',
      key_hint: 'Кілт тек браузеріңізде сақталады. Тегін кілтті Google AI Studio-дан алуға болады.',
      welcome: 'Сәлем! Мен Оппи (Oppy), OpportunityAI талдаушы маскотымын. 4 232 компания мен 8 аудан статистикасы негізінде Алматы нарығын бағалауға көмектесемін. Таңдалған аудан немесе бизнес ашуға тиімді орын туралы сұраңыз.',
      chip1: 'Таңдалған нұсқаны талда',
      chip2: 'Бұл саланы қайда ашқан дұрыс?',
      chip3: 'Медеу мен Бостандықты салыстыр',
      input_placeholder: 'Алматыдағы бизнес бойынша сұрақ қойыңыз...',
      send: 'Жіберу',
      thinking: 'Деректерді талдаудамын...',
      key_saved_msg: 'Gemini API кілті сақталды. Енді жауаптарды Gemini 3.5 Flash Lite береді.',
      key_removed_msg: 'Кілт өшірілді. Жергілікті талдау режимі қосылды.',
      api_error_prefix: 'Gemini API қатесі: '
    },
    en: {
      fab_label: 'Ask Oppy',
      title: 'Oppy · Gemini',
      subtitle_live: 'Gemini 3.5 Flash Lite connected',
      subtitle_local: 'Local analytics · add Gemini API key for full AI',
      key_toggle: 'Gemini Key',
      key_placeholder: 'Paste Gemini API Key (AIza...)',
      key_save: 'Save',
      key_clear: 'Clear',
      key_hint: 'Stored locally in your browser only. Get a free key at Google AI Studio.',
      welcome: 'Hi! I am Oppy, the OpportunityAI market analyst mascot. I analyze Almaty business opportunities using 4,232 verified companies and 8-district official stats. Ask me about your selection, risks, or best districts.',
      chip1: 'Analyze current selection',
      chip2: 'Best district for this niche?',
      chip3: 'Compare Medeu vs Bostandyk',
      input_placeholder: 'Ask about business in Almaty...',
      send: 'Send',
      thinking: 'Analyzing market data...',
      key_saved_msg: 'Gemini API key saved. Responses are now powered by Gemini 3.5 Flash Lite.',
      key_removed_msg: 'Key cleared. Switched to local market analytics mode.',
      api_error_prefix: 'Gemini API error: '
    }
  };

  function getSavedKey() {
    try {
      return localStorage.getItem(GEMINI_KEY_STORAGE) || '';
    } catch (e) {
      return '';
    }
  }

  function saveKey(key) {
    try {
      if (key) localStorage.setItem(GEMINI_KEY_STORAGE, key.trim());
      else localStorage.removeItem(GEMINI_KEY_STORAGE);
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
        parts: [{ text: msg.text }]
      });
    });
    contents.push({
      role: 'user',
      parts: [{ text: userMessage }]
    });
    return contents;
  }

  async function askGeminiViaProxy(userMessage, history, ctx) {
    const response = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemPrompt: buildSystemPrompt(ctx),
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
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const contents = buildContents(userMessage, history);

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: buildSystemPrompt(ctx) }] },
        contents,
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 650
        }
      })
    });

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

    async function detectServerProxy() {
      if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return;
      try {
        const controller = new AbortController();
        const tid = setTimeout(() => controller.abort(), 3500);
        const resp = await fetch('/api/gemini', { method: 'GET', signal: controller.signal });
        clearTimeout(tid);
        if (resp.ok) {
          const info = await resp.json();
          if (info && info.available) {
            serverProxyAvailable = true;
            if (keyToggleBtn) keyToggleBtn.style.display = 'none';
            if (keyPanel) keyPanel.style.display = 'none';
            updateChatLanguage();
          }
        }
      } catch (e) {}
    }

    function getStr() {
      const ctx = getContext();
      return CHAT_I18N[ctx.lang] || CHAT_I18N.ru;
    }

    function updateChatLanguage() {
      const s = getStr();
      const isLive = serverProxyAvailable || Boolean(getSavedKey());
      if (fabLabel) fabLabel.textContent = s.fab_label;
      if (titleEl) titleEl.textContent = s.title;
      if (statusEl) statusEl.textContent = isLive ? s.subtitle_live : s.subtitle_local;
      if (keyToggleBtn) keyToggleBtn.textContent = s.key_toggle;
      if (keyInput) keyInput.placeholder = s.key_placeholder;
      if (keySaveBtn) keySaveBtn.textContent = s.key_save;
      if (keyClearBtn) keyClearBtn.textContent = s.key_clear;
      if (keyHintEl) {
        keyHintEl.innerHTML = `${s.key_hint} <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com</a>`;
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

    async function handleSend(text) {
      const msg = (text || '').trim();
      if (!msg || isBusy) return;

      isBusy = true;
      inputEl.value = '';
      appendBubble('user', msg, true);

      const s = getStr();
      const loadingBubble = appendBubble('bot', s.thinking, false);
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
        loadingBubble.textContent = reply;
        history.push({ role: 'model', text: reply });
      } catch (err) {
        const fallback = buildLocalFallbackReply(msg, ctx);
        loadingBubble.textContent = `${s.api_error_prefix}${err.message}\n\n${fallback}`;
      } finally {
        isBusy = false;
        messagesEl.scrollTop = messagesEl.scrollHeight;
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
        }
      });
    }

    if (keySaveBtn && keyInput) {
      keySaveBtn.addEventListener('click', () => {
        const val = keyInput.value.trim();
        saveKey(val);
        updateChatLanguage();
        if (keyPanel) keyPanel.style.display = 'none';
        const s = getStr();
        appendBubble('bot', val ? s.key_saved_msg : s.key_removed_msg, false);
      });
    }

    if (keyClearBtn && keyInput) {
      keyClearBtn.addEventListener('click', () => {
        keyInput.value = '';
        saveKey('');
        updateChatLanguage();
        if (keyPanel) keyPanel.style.display = 'none';
        appendBubble('bot', getStr().key_removed_msg, false);
      });
    }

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
