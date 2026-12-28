/* ============================================================
   여행 번역기 — app.js
   번역(MyMemory 무료 + Google BYO 키) · 음성 인식(Web Speech) ·
   읽어주기(SpeechSynthesis) · 대화 모드 · 큰 글씨 카드 ·
   여행 회화 · 내 정보 카드 · 최근 기록 · 설정 · PWA
   ============================================================ */
(function () {
  'use strict';

  /* ------------------------------------------------------------
     0. 상수 · 저장 키
  ------------------------------------------------------------ */
  const STORE_KEYS = {
    settings: 'tt_settings_v1',
    info: 'tt_info_v1',
    history: 'tt_history_v1',
    cache: 'tt_cache_v1'
  };
  const SW_CACHE_PREFIX = 'travel-translator-';
  const MAX_HISTORY = 30;
  const MAX_TRANSLATION_CACHE = 300;
  const MYMEMORY_MAX_BYTES = 450;

  const LANGS = {
    ko: { code: 'ko-KR', name: '한국어', badge: 'KO' },
    en: { code: 'en-US', name: 'English', badge: 'EN' },
    ja: { code: 'ja-JP', name: '日本語', badge: 'JA' }
  };
  const CAT_ICONS = { airport: '✈️', transport: '🚕', restaurant: '🍽️', shopping: '🛍️', hotel: '🏨', restroom: '🚻', emergency: '🚑' };

  // 번역 글자 크기 단계 (--tx-scale · 줄간격 · 설정 시트 미리보기 문장은 현재 대상 언어)
  const FONT_LEVELS = [
    { key: 'sm', label: '작게', pct: 85, scale: 0.85, lh: 1.28, lhConv: 1.24 },
    { key: 'md', label: '보통', pct: 100, scale: 1, lh: 1.28, lhConv: 1.24 },
    { key: 'lg', label: '크게', pct: 125, scale: 1.25, lh: 1.35, lhConv: 1.3 },
    { key: 'xl', label: '아주 크게', pct: 150, scale: 1.5, lh: 1.42, lhConv: 1.4 }
  ];
  const FONT_PREVIEW = { en: 'How much?', ja: 'おいくらですか' };

  const INFO_FIELDS = [
    { key: 'hotelName', icon: '🏨', label: '호텔 이름', sub: 'Hotel name · ホテル名', placeholder: '예: Hotel ABC', multiline: false },
    { key: 'hotelAddrEn', icon: '📍', label: '호텔 주소 (English)', sub: 'Hotel address', placeholder: '예: 123 Main St, San Francisco, CA', multiline: true },
    { key: 'hotelAddrJa', icon: '📍', label: 'ホテル住所 (日本語)', sub: 'Hotel address', placeholder: '例：東京都新宿区…', multiline: true },
    { key: 'allergy', icon: '🚫', label: '알레르기 · 못 먹는 음식', sub: 'Allergies · アレルギー', placeholder: '예: 견과류, 갑각류 (nuts, shellfish)', multiline: true },
    { key: 'meds', icon: '💊', label: '복용 약', sub: 'Medication · 薬', placeholder: '예: 고혈압약 (blood pressure medicine)', multiline: false },
    { key: 'emergency', icon: '☎️', label: '응급 연락처', sub: 'Emergency contact', placeholder: '예: 배우자 +82 10-0000-0000', multiline: false },
    { key: 'memo', icon: '📝', label: '기타 메모', sub: 'Notes', placeholder: '예: 한국어 통역이 필요해요', multiline: true }
  ];

  const CONV_PLACEHOLDER = {
    ko: '한국어로 말하면 여기에 표시돼요',
    en: 'Tap the mic and speak',
    ja: 'マイクを押して話すと、ここに翻訳が表示されます'
  };

  const CONV_STATUS_TEXT = {
    ko: { listening: '듣는 중…', translating: '번역 중…', done: '번역 완료', error: '오류', idle: '마이크를 눌러 말하기' },
    en: { listening: 'Listening…', translating: 'Translating…', done: 'Translated', error: 'Error', idle: 'Tap the mic to talk' },
    ja: { listening: '聞き取り中…', translating: '翻訳中…', done: '翻訳完了', error: 'エラー', idle: 'マイクを押して話す' }
  };

  const ICON_MOON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  const ICON_SUN = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="M4.93 4.93l1.41 1.41"/><path d="M17.66 17.66l1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="M4.93 19.07l1.41-1.41"/><path d="M17.66 6.34l1.41-1.41"/></svg>';
  const ICON_SPEAKER = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  const ICON_COPY = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>';
  const ICON_EXPAND = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M16 3h3a2 2 0 0 1 2 2v3"/><path d="M8 21H5a2 2 0 0 1-2-2v-3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>';
  const ICON_TRASH = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>';

  /* ------------------------------------------------------------
     1. 작은 도우미들
  ------------------------------------------------------------ */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const val = JSON.parse(raw);
      return (val === null || val === undefined) ? fallback : val;
    } catch (e) { return fallback; }
  }
  function saveJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }
  function debounce(fn, ms) {
    let t = null;
    return function () {
      const args = arguments, self = this;
      clearTimeout(t);
      t = setTimeout(() => fn.apply(self, args), ms);
    };
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
  // 하단 입력 textarea를 내용에 맞춰 1~3줄로 자동 확장한다. (지우기·전송 직후 height:auto 재계산으로 1줄 복귀)
  function autoGrowInput() {
    const el = ui.textInput;
    if (!el) return;
    el.style.height = 'auto';
    if (!el.offsetParent) { el.style.height = ''; return; }
    const cs = getComputedStyle(el);
    const maxH = parseFloat(cs.maxHeight) || 92;
    el.style.height = Math.min(el.scrollHeight, maxH) + 'px';
    el.style.overflowY = el.scrollHeight > maxH + 1 ? 'auto' : 'hidden';
  }
  function setText(node, text, placeholder) {
    node.textContent = '';
    if (text) { node.textContent = text; return; }
    if (placeholder) {
      const s = document.createElement('span');
      s.className = 'placeholder';
      s.textContent = placeholder;
      node.appendChild(s);
    }
  }
  function sideClass(lang) { return lang === 'ko' ? 'side-ko' : 'side-target'; }
  function idleText() { return '마이크를 누르고 말해 보세요'; }
  function fmtTime(ts) {
    const d = new Date(ts);
    const p = n => String(n).padStart(2, '0');
    return `${p(d.getMonth() + 1)}.${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }
  function decodeEntities(str) {
    if (!str || !/[&<>]/.test(str)) return str || '';
    const ta = document.createElement('textarea');
    ta.innerHTML = str;
    return ta.value;
  }
  function makeLangBadge(lang, small) {
    const b = document.createElement('span');
    b.className = 'lang-badge' + (small ? ' sm' : '');
    b.dataset.lang = lang;
    b.textContent = LANGS[lang].badge;
    return b;
  }

  /* ------------------------------------------------------------
     2. 데이터 · 상태
  ------------------------------------------------------------ */
  const defaultSettings = () => ({ theme: 'light', ttsRate: 1, showPron: true, de: '', googleKey: '', continuous: false, pair: 'en', fontSize: 'md' });

  let settings = Object.assign(defaultSettings(), loadJSON(STORE_KEYS.settings, {}));
  if (settings.theme !== 'dark') settings.theme = 'light';
  if (settings.pair !== 'ja') settings.pair = 'en';
  if (!FONT_LEVELS.some(l => l.key === settings.fontSize)) settings.fontSize = 'md';
  settings.ttsRate = Number(settings.ttsRate) === 0.8 ? 0.8 : 1;
  settings.showPron = settings.showPron !== false;
  settings.continuous = !!settings.continuous;
  settings.de = String(settings.de || '');
  settings.googleKey = String(settings.googleKey || '');

  const state = {
    view: 'translate',
    pair: settings.pair,
    src: 'ko',
    tgt: settings.pair,
    sourceText: '',
    interim: '',
    result: null,
    phraseCat: 'all',
    info: loadJSON(STORE_KEYS.info, {}) || {},
    history: loadJSON(STORE_KEYS.history, []) || [],
    transCache: loadJSON(STORE_KEYS.cache, {}) || {},
    conv: { open: false, ko: { main: '', sub: '' }, target: { main: '', sub: '' } }
  };
  if (!Array.isArray(state.history)) state.history = [];
  if (!state.transCache || typeof state.transCache !== 'object') state.transCache = {};

  // 회화 데이터(phrases.js) → 평탄화 목록
  const RAW_CATS = Array.isArray(window.PHRASE_CATEGORIES) ? window.PHRASE_CATEGORIES : [];
  const PHRASES = [];
  RAW_CATS.forEach(cat => {
    (cat.items || []).forEach((it, idx) => {
      PHRASES.push(Object.assign({
        id: `${cat.id}-${idx + 1}`,
        cat: cat.id,
        catLabel: cat.label,
        icon: CAT_ICONS[cat.id] || '💬'
      }, it));
    });
  });

  const ui = {};
  function cacheEls() {
    [
      'app', 'main', 'offlineBadge',
      'btnConv', 'btnTheme', 'themeIcon', 'btnSettings', 'pairTabs',
      'chipSrc', 'chipSrcBadge', 'chipSrcName', 'btnSwap', 'chipTgt', 'chipTgtBadge', 'chipTgtName',
      'statusPill', 'statusText', 'btnContinuous',
      'sourceCard', 'sourceLabel', 'btnClearSource', 'sourceText',
      'resultCard', 'resultLabel', 'engineBadge', 'resultText', 'resultNote',
      'btnFontDown', 'btnFontUp', 'txLevelLabel',
      'btnSpeakResult', 'btnCopyResult', 'btnExpandResult', 'inputForm', 'textInput',
      'phraseCount', 'switchPron', 'catPills', 'phraseList',
      'infoForm', 'infoSaveHint', 'infoPreview', 'btnShowInfoCard',
      'btnClearHistory', 'historyList', 'dock', 'btnSwapDock', 'btnMic', 'micCaption', 'btnPairDock', 'dockPairBadge', 'dockPairLabel',
      'convMode', 'convTargetHalf', 'convTargetBadge', 'convTargetName', 'convStatusTarget', 'convTargetText', 'convTargetSub', 'convMicTarget', 'convTtsTarget',
      'convKoHalf', 'convStatusKo', 'btnExitConv', 'convKoText', 'convKoSub', 'convMicKo', 'convTtsKo',
      'cardModal', 'cardInner', 'cardLangLabel', 'btnCloseCard', 'cardBody', 'cardControls', 'btnCardSpeak', 'btnCardFlip',
      'settingsSheet', 'btnCloseSettings', 'themeSeg', 'rateSeg', 'fontSizeSeg', 'fontPreviewTag', 'fontPreviewText', 'voiceList', 'inputDe', 'inputGoogleKey', 'btnToggleKey', 'engineSavedHint', 'switchPronSettings',
      'cacheStatus', 'btnClearTransCache', 'btnRefreshAppCache',
      'confirmModal', 'confirmMsg', 'confirmCancel', 'confirmOk', 'toast'
    ].forEach(id => { ui[id] = document.getElementById(id); });
    ui.tabs = $$('.tab');
    ui.views = $$('.view');
    ui.pairButtons = $$('#pairTabs button');
    ui.themeButtons = $$('#themeSeg button');
    ui.rateButtons = $$('#rateSeg button');
    ui.fontSizeButtons = $$('#fontSizeSeg button');
  }

  function saveSettings() { saveJSON(STORE_KEYS.settings, settings); }

  /* ------------------------------------------------------------
     3. 토스트 · 상태 표시
  ------------------------------------------------------------ */
  let toastTimer = null;
  function toast(msg, ms) {
    const t = ui.toast;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.classList.remove('show'); }, ms || 2800);
  }

  function setMainStatus(kind, text) {
    ui.statusPill.dataset.kind = kind;
    ui.statusText.textContent = text || '';
  }
  function setConvStatus(side, kind, text) {
    const el = side === 'ko' ? ui.convStatusKo : ui.convStatusTarget;
    el.dataset.kind = kind;
    const langKey = side === 'ko' ? 'ko' : state.pair;
    el.textContent = text || (CONV_STATUS_TEXT[langKey] && CONV_STATUS_TEXT[langKey][kind]) || '';
  }
  function setStatusFor(origin, kind, text) {
    if (origin && origin.ctx === 'conv') setConvStatus(origin.side, kind, origin.side === 'ko' && text ? text : undefined);
    else setMainStatus(kind, text || '');
  }
  function setBusy(origin, busy) {
    if (origin && origin.ctx === 'main') {
      ui.resultCard.setAttribute('aria-busy', busy ? 'true' : 'false');
      const sendBtn = $('.send-btn', ui.inputForm);
      if (sendBtn) sendBtn.disabled = !!busy;
    }
  }

  function updateOnlineUI() {
    const offline = !navigator.onLine;
    document.body.classList.toggle('is-offline', offline);
    if (ui.offlineBadge) ui.offlineBadge.setAttribute('aria-hidden', offline ? 'false' : 'true');
    if (offline && state.view === 'translate') setMainStatus('error', '오프라인 — 실시간 번역 불가');
    else if (!offline && ui.statusPill.dataset.kind === 'error' && /오프라인/.test(ui.statusText.textContent)) setMainStatus('idle', idleText());
  }

  /* ------------------------------------------------------------
     4. 테마 · 화면 전환 · 언어 방향
  ------------------------------------------------------------ */
  function applyTheme(theme, save) {
    settings.theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = settings.theme;
    const meta = document.getElementById('metaTheme');
    if (meta) meta.setAttribute('content', settings.theme === 'dark' ? '#070c1b' : '#eef3ff');
    ui.themeIcon.innerHTML = settings.theme === 'dark' ? ICON_SUN : ICON_MOON;
    ui.themeButtons.forEach(b => b.classList.toggle('active', b.dataset.theme === settings.theme));
    if (save) saveSettings();
  }

  function updateDockVisibility() {
    ui.dock.hidden = state.view !== 'translate' || state.conv.open;
  }

  /* ---------- 번역 글자 크기 ---------- */
  function fontLevelIndex() {
    const idx = FONT_LEVELS.findIndex(l => l.key === settings.fontSize);
    return idx < 0 ? 1 : idx;
  }
  function renderFontPreview() {
    if (!ui.fontPreviewText) return;
    const lang = state.pair === 'ja' ? 'ja' : 'en';
    ui.fontPreviewText.lang = LANGS[lang].code;
    ui.fontPreviewText.textContent = FONT_PREVIEW[lang];
  }
  function applyFontSize(save) {
    const idx = fontLevelIndex();
    const lv = FONT_LEVELS[idx];
    const root = document.documentElement;
    root.style.setProperty('--tx-scale', String(lv.scale));
    root.style.setProperty('--tx-lh', String(lv.lh));
    root.style.setProperty('--tx-lh-conv', String(lv.lhConv));
    root.dataset.txSize = lv.key;
    if (ui.txLevelLabel) ui.txLevelLabel.textContent = lv.label;
    if (ui.btnFontDown) ui.btnFontDown.disabled = idx <= 0;
    if (ui.btnFontUp) ui.btnFontUp.disabled = idx >= FONT_LEVELS.length - 1;
    if (ui.fontSizeButtons) ui.fontSizeButtons.forEach(b => b.classList.toggle('active', b.dataset.font === lv.key));
    if (ui.fontPreviewTag) ui.fontPreviewTag.textContent = `${lv.label} · ${lv.pct}%`;
    renderFontPreview();
    if (save) saveSettings();
  }
  function setFontSize(key, opts) {
    if (!FONT_LEVELS.some(l => l.key === key) || settings.fontSize === key) return;
    settings.fontSize = key;
    applyFontSize(true);
    if (!opts || opts.toast !== false) {
      const lv = FONT_LEVELS[fontLevelIndex()];
      toast(`번역 글자 크기 · ${lv.label} (${lv.pct}%)`, 1500);
    }
  }
  function stepFontSize(delta) {
    const idx = fontLevelIndex();
    const next = FONT_LEVELS[Math.min(FONT_LEVELS.length - 1, Math.max(0, idx + delta))];
    if (next) setFontSize(next.key);
  }

  function setView(view) {
    if (!['translate', 'phrases', 'info', 'history'].includes(view)) return;
    if (recActive) stopListening();
    state.view = view;
    ui.tabs.forEach(t => {
      const on = t.dataset.view === view;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    ui.views.forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
    updateDockVisibility();
    ui.main.scrollTop = 0;
    if (view === 'phrases') renderPhrasebook();
    if (view === 'history') renderHistory();
    if (view === 'info') renderInfoPreview();
  }

  function resetResultCard() {
    state.result = null;
    ui.engineBadge.hidden = true;
    ui.engineBadge.textContent = '';
    ui.resultNote.hidden = true;
    ui.resultNote.classList.remove('error');
    ui.resultNote.textContent = '';
    ui.resultText.lang = LANGS[state.tgt].code;
    setText(ui.resultText, '', '번역 결과가 여기에 크게 표시돼요');
    ui.btnSpeakResult.disabled = true;
    ui.btnCopyResult.disabled = true;
    ui.btnExpandResult.disabled = true;
    ui.resultCard.className = 'card result-card ' + sideClass(state.tgt);
  }

  function defaultSourcePlaceholder() {
    return `마이크를 누르고 ${LANGS[state.src].name}로 말하거나 아래에 입력하세요`;
  }

  function renderSource() {
    const show = state.interim || state.sourceText;
    setText(ui.sourceText, show || '', show ? '' : defaultSourcePlaceholder());
    ui.btnClearSource.hidden = !show;
  }

  function renderDirection() {
    const src = LANGS[state.src], tgt = LANGS[state.tgt];
    ui.pairButtons.forEach(b => b.classList.toggle('active', b.dataset.pair === state.pair));

    ui.chipSrc.className = 'lang-chip ' + sideClass(state.src);
    ui.chipTgt.className = 'lang-chip ' + sideClass(state.tgt);
    ui.chipSrcBadge.textContent = src.badge; ui.chipSrcBadge.dataset.lang = state.src;
    ui.chipTgtBadge.textContent = tgt.badge; ui.chipTgtBadge.dataset.lang = state.tgt;
    ui.chipSrcName.textContent = src.name;
    ui.chipTgtName.textContent = tgt.name;

    ui.sourceLabel.textContent = `원문 · ${src.name}`;
    ui.resultLabel.textContent = `번역 · ${tgt.name}`;
    ui.sourceCard.className = 'card source-card ' + sideClass(state.src);
    if (!state.result) ui.resultCard.className = 'card result-card ' + sideClass(state.tgt);

    ui.textInput.placeholder = `${src.name}로 입력…`;
    ui.textInput.setAttribute('aria-label', `${src.name} 직접 입력`);
    ui.micCaption.textContent = `${src.name}로 말하기 · 탭`;
    ui.btnMic.setAttribute('aria-label', `${src.name}로 말하기`);

    const p = LANGS[state.pair];
    ui.dockPairBadge.textContent = p.badge; ui.dockPairBadge.dataset.lang = state.pair;
    ui.dockPairLabel.textContent = p.name;
    ui.btnPairDock.setAttribute('aria-label', `${p.name} ↔ ${state.pair === 'en' ? '日本語' : 'English'} 전환`);

    ui.convTargetBadge.textContent = p.badge; ui.convTargetBadge.dataset.lang = state.pair;
    ui.convTargetName.textContent = p.name;
    ui.convMicTarget.setAttribute('aria-label', `${p.name}로 말하기`);
    ui.convTtsTarget.setAttribute('aria-label', `${p.name}로 읽어주기`);

    ui.sourceText.lang = LANGS[state.src].code;
    if (!state.result) ui.resultText.lang = LANGS[state.tgt].code;
    if (!state.sourceText && !state.interim) setText(ui.sourceText, '', defaultSourcePlaceholder());
    if (!state.result) setText(ui.resultText, '', '번역 결과가 여기에 크게 표시돼요');
  }

  function resetTranslateUI() {
    state.sourceText = '';
    state.interim = '';
    ui.textInput.value = '';
    autoGrowInput();
    resetResultCard();
    renderSource();
    renderDirection();
    setMainStatus('idle', idleText());
  }

  function applyPair(pair) {
    if (!['en', 'ja'].includes(pair) || pair === state.pair) return;
    if (recActive) stopListening();
    const swapped = state.src !== 'ko';
    state.pair = pair;
    settings.pair = pair;
    saveSettings();
    if (swapped) { state.src = pair; state.tgt = 'ko'; }
    else { state.src = 'ko'; state.tgt = pair; }
    renderFontPreview();
    resetTranslateUI();
    renderPhrasebook();
    toast(`${LANGS[state.src].name} ↔ ${LANGS[state.tgt].name} 로 바꿨어요`, 1800);
  }

  function swapDirection() {
    if (recActive) stopListening();
    const old = state.src;
    state.src = state.tgt;
    state.tgt = old;
    state.sourceText = '';
    state.interim = '';
    ui.textInput.value = '';
    autoGrowInput();
    resetResultCard();
    renderSource();
    renderDirection();
    setMainStatus('idle', idleText());
    toast(`${LANGS[state.src].name} → ${LANGS[state.tgt].name} 방향으로 바꿨어요`, 1800);
  }

  /* ------------------------------------------------------------
     5. 번역 엔진 (MyMemory 무료 · Google BYO 키 · 로컬 캐시)
  ------------------------------------------------------------ */
  class TranslateError extends Error {
    constructor(code, message) { super(message || code); this.code = code; }
  }

  const encoder = new TextEncoder();
  function byteLen(s) { return encoder.encode(s).length; }

  function hardSplit(str, maxBytes) {
    const out = [];
    let cur = '';
    for (const ch of str) {
      if (byteLen(cur + ch) > maxBytes) {
        if (cur) out.push(cur);
        cur = ch;
      } else cur += ch;
    }
    if (cur) out.push(cur);
    return out;
  }

  /* MyMemory 요청당 500바이트 제한 → 450바이트 이하 문장/절 단위로 나눕니다 */
  function splitForMyMemory(text) {
    const maxBytes = MYMEMORY_MAX_BYTES;
    const clean = String(text || '').replace(/\r\n/g, '\n').trim();
    if (!clean) return [];
    if (byteLen(clean) <= maxBytes) return [clean];

    const sentences = clean.match(/[^.!?。！？\n]+[.!?。！？\n]*\s*/g) || [clean];
    const parts = [];
    sentences.forEach(raw => {
      const s = raw.trim();
      if (!s) return;
      if (byteLen(s) <= maxBytes) { parts.push(s); return; }

      const clauses = s.match(/[^,，、;；:：]+[,，、;；:：]*\s*/g) || [s];
      let acc = '';
      clauses.forEach(rawC => {
        const c = rawC.trim();
        if (!c) return;
        if (byteLen(c) > maxBytes) {
          if (acc) { parts.push(acc); acc = ''; }
          let wacc = '';
          c.split(/\s+/).forEach(w => {
            if (!w) return;
            if (byteLen(w) > maxBytes) {
              if (wacc) { parts.push(wacc); wacc = ''; }
              hardSplit(w, maxBytes).forEach(p => parts.push(p));
            } else if (byteLen((wacc + ' ' + w).trim()) <= maxBytes) {
              wacc = (wacc + ' ' + w).trim();
            } else {
              parts.push(wacc);
              wacc = w;
            }
          });
          if (wacc) parts.push(wacc);
        } else if (byteLen((acc + ' ' + c).trim()) <= maxBytes) {
          acc = (acc + ' ' + c).trim();
        } else {
          if (acc) parts.push(acc);
          acc = c;
        }
      });
      if (acc) parts.push(acc);
    });
    if (!parts.length) return [clean];

    // 작은 문장들은 450바이트 이하로 묶어 요청 횟수를 줄입니다.
    const chunks = [];
    let cur = '';
    parts.forEach(p => {
      if (!cur) { cur = p; return; }
      if (byteLen(cur + ' ' + p) <= maxBytes) cur = cur + ' ' + p;
      else { chunks.push(cur); cur = p; }
    });
    if (cur) chunks.push(cur);
    return chunks.length ? chunks : [clean];
  }

  async function fetchWithTimeout(url, options, ms) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms || 12000);
    try {
      const opts = Object.assign({}, options || {}, { signal: ctrl.signal, cache: 'no-store' });
      return await fetch(url, opts);
    } finally {
      clearTimeout(timer);
    }
  }

  async function myMemoryTranslate(text, src, tgt) {
    const chunks = splitForMyMemory(text);
    const out = [];
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const params = new URLSearchParams();
      params.set('q', chunk);
      params.set('langpair', src + '|' + tgt);
      const de = (settings.de || '').trim();
      if (de) params.set('de', de);
      const url = 'https://api.mymemory.translated.net/get?' + params.toString();

      let res;
      try {
        res = await fetchWithTimeout(url, { method: 'GET' }, 12000);
      } catch (err) {
        throw new TranslateError(navigator.onLine ? 'network' : 'offline', (err && err.message) || 'network');
      }
      if (res.status === 429) throw new TranslateError('quota', 'HTTP 429');
      if (!res.ok) throw new TranslateError('server', 'HTTP ' + res.status);

      let data = null;
      try { data = await res.json(); } catch (e) { throw new TranslateError('server', 'invalid json'); }

      const rawT = data && data.responseData && data.responseData.translatedText;
      const status = data && Number(data.responseStatus);
      const warning = typeof rawT === 'string' && /MYMEMORY WARNING|ALL AVAILABLE FREE TRANSLATIONS/i.test(rawT);
      if ((data && data.quotaFinished) || warning) throw new TranslateError('quota', 'quota');
      if (status && status !== 200) throw new TranslateError('server', String((data && data.responseDetails) || ('status ' + status)));
      if (!rawT) throw new TranslateError('empty', 'empty response');

      out.push(decodeEntities(String(rawT)).trim());
      if (i < chunks.length - 1) await sleep(120);
    }
    const joiner = tgt === 'ja' ? '' : ' ';
    return out.join(joiner).trim();
  }

  async function googleTranslate(text, src, tgt, key) {
    if (text.length > 4500) throw new Error('text too long for one request');
    const url = 'https://translation.googleapis.com/language/translate/v2?key=' + encodeURIComponent(key);
    let res;
    try {
      res = await fetchWithTimeout(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: text, source: src, target: tgt, format: 'text' })
      }, 12000);
    } catch (err) {
      throw new Error((err && err.message) || 'network');
    }
    let data = null;
    try { data = await res.json(); } catch (e) { data = null; }
    if (!res.ok) {
      const msg = data && data.error && data.error.message ? data.error.message : ('HTTP ' + res.status);
      throw new Error(msg);
    }
    const out = data && data.data && data.data.translations && data.data.translations[0] && data.data.translations[0].translatedText;
    if (!out) throw new Error('empty response');
    return decodeEntities(String(out)).trim();
  }

  function cacheKey(src, tgt, text) { return `${src}|${tgt}|${String(text).replace(/\s+/g, ' ').trim()}`; }
  function getCached(src, tgt, text) {
    const v = state.transCache[cacheKey(src, tgt, text)];
    return (v && typeof v.t === 'string') ? v : null;
  }
  function putCached(src, tgt, text, translated, engine) {
    state.transCache[cacheKey(src, tgt, text)] = { t: translated, e: engine, ts: Date.now() };
    const keys = Object.keys(state.transCache);
    if (keys.length > MAX_TRANSLATION_CACHE) {
      keys.sort((a, b) => (state.transCache[a].ts || 0) - (state.transCache[b].ts || 0));
      keys.slice(0, keys.length - MAX_TRANSLATION_CACHE).forEach(k => { delete state.transCache[k]; });
    }
    saveJSON(STORE_KEYS.cache, state.transCache);
    updateCacheStatus();
  }

  async function translateText(text, src, tgt) {
    const cached = getCached(src, tgt, text);
    if (cached) return { text: cached.t, engine: cached.e || 'MyMemory', cached: true, hint: '' };

    let googleErr = null;
    const key = (settings.googleKey || '').trim();
    if (key) {
      try {
        const out = await googleTranslate(text, src, tgt, key);
        putCached(src, tgt, text, out, 'Google 번역');
        return { text: out, engine: 'Google 번역', cached: false, hint: '' };
      } catch (e) {
        googleErr = e;
      }
    }

    try {
      const out = await myMemoryTranslate(text, src, tgt);
      putCached(src, tgt, text, out, 'MyMemory');
      return {
        text: out,
        engine: 'MyMemory',
        cached: false,
        hint: googleErr ? `Google 번역 키로 호출하지 못해 무료 번역(MyMemory)으로 번역했어요. (${googleErr.message})` : ''
      };
    } catch (e) {
      if (googleErr && e && e.code === 'quota') throw e;
      throw e;
    }
  }

  function describeError(err) {
    const code = err && err.code;
    if (code === 'offline' || !navigator.onLine) {
      return '오프라인 상태예요. 실시간 번역은 인터넷이 필요하지만 회화 카드와 내 정보 카드는 지금도 쓸 수 있어요.';
    }
    if (code === 'quota') {
      return '오늘 무료 번역 한도를 다 썼어요. 설정에서 MyMemory 이메일을 넣으면 하루 50,000자까지 쓸 수 있어요. 지금은 회화 카드 / 내 정보 카드를 이용해 주세요.';
    }
    if (code === 'network') return '인터넷 연결이 불안정해 번역하지 못했어요. 잠시 후 다시 시도해 주세요.';
    if (code === 'empty') return '번역 결과를 받지 못했어요. 문장을 조금 바꿔 다시 시도해 주세요.';
    return '번역에 실패했어요. 잠시 후 다시 시도해 주세요.';
  }

  const reqSeq = { main: 0, conv: 0 };

  function showTranslation(origin, data) {
    if (origin.ctx === 'conv') {
      if (origin.side === 'ko') {
        state.conv.ko = { main: data.source, sub: '' };
        state.conv.target = { main: data.translated, sub: data.source };
      } else {
        state.conv.target = { main: data.source, sub: '' };
        state.conv.ko = { main: data.translated, sub: data.source };
      }
      renderConv();
      return;
    }
    state.result = data;
    ui.resultCard.className = 'card result-card ' + sideClass(data.tgt);
    ui.resultLabel.textContent = `번역 · ${LANGS[data.tgt].name}`;
    ui.resultText.lang = LANGS[data.tgt].code;
    setText(ui.resultText, data.translated, '번역 결과가 여기에 크게 표시돼요');
    ui.engineBadge.hidden = false;
    ui.engineBadge.textContent = (data.cached ? '캐시됨 · ' : '') + (data.engine || 'MyMemory');
    if (data.hint) {
      ui.resultNote.hidden = false;
      ui.resultNote.classList.remove('error');
      ui.resultNote.textContent = data.hint;
    } else {
      ui.resultNote.hidden = true;
      ui.resultNote.textContent = '';
    }
    ui.btnSpeakResult.disabled = false;
    ui.btnCopyResult.disabled = false;
    ui.btnExpandResult.disabled = false;
    state.sourceText = data.source;
    state.interim = '';
    // 직접 입력 제출(origin.typed)은 제출 시 입력창을 이미 비웠으므로 다시 채우지 않는다(1줄 유지).
    // 음성 인식 등 다른 흐름은 원문을 입력창에 그대로 남긴다.
    if (origin.ctx === 'main' && !origin.typed && document.activeElement !== ui.textInput) ui.textInput.value = data.source;
    autoGrowInput();
    renderSource();
  }

  function showTranslationError(origin, msg) {
    if (origin.ctx === 'conv') {
      const otherSide = origin.side === 'ko' ? 'target' : 'ko';
      state.conv[otherSide].main = '';
      state.conv[otherSide].sub = '⚠️ ' + msg;
      renderConv();
      return;
    }
    state.result = null;
    setText(ui.resultText, '', '번역 결과가 여기에 크게 표시돼요');
    ui.engineBadge.hidden = true;
    ui.resultNote.hidden = false;
    ui.resultNote.classList.add('error');
    ui.resultNote.textContent = '⚠️ ' + msg;
    ui.btnSpeakResult.disabled = true;
    ui.btnCopyResult.disabled = true;
    ui.btnExpandResult.disabled = true;
  }

  async function translateAndShow(text, src, tgt, origin) {
    const sourceText = String(text || '').replace(/\s+/g, ' ').trim();
    if (!sourceText) return;
    const originKey = origin.ctx === 'conv' ? 'conv' : 'main';
    const seq = ++reqSeq[originKey];

    if (!navigator.onLine) {
      showTranslationError(origin, describeError({ code: 'offline' }));
      setStatusFor(origin, 'error', '오프라인');
      updateOnlineUI();
      toast('오프라인 상태예요. 회화·내 정보 카드는 그대로 쓸 수 있어요.', 3400);
      return;
    }

    setBusy(origin, true);
    setStatusFor(origin, 'translating', '번역 중…');
    try {
      const res = await translateText(sourceText, src, tgt);
      if (seq !== reqSeq[originKey]) return;
      showTranslation(origin, { src, tgt, source: sourceText, translated: res.text, engine: res.engine, cached: res.cached, hint: res.hint });
      addHistory({ src, tgt, source: sourceText, translated: res.text, engine: res.engine });
      setStatusFor(origin, 'done', '번역 완료');
    } catch (err) {
      if (seq !== reqSeq[originKey]) return;
      const msg = describeError(err);
      showTranslationError(origin, msg);
      setStatusFor(origin, 'error', err && err.code === 'quota' ? '한도 초과' : '번역 오류');
      toast(msg, 3800);
    } finally {
      if (seq === reqSeq[originKey]) setBusy(origin, false);
    }
  }

  function triggerTranslateForContext(origin, text) {
    const src = origin.lang;
    const tgt = src === 'ko' ? state.pair : 'ko';
    translateAndShow(text, src, tgt, origin);
  }

  async function submitTypedText() {
    const text = ui.textInput.value.trim();
    if (!text) { toast('번역할 내용을 입력해 주세요.'); return; }
    if (recActive) stopListening();
    state.sourceText = text;
    state.interim = '';
    // 제출 즉시 하단 입력창을 비우고 1줄 높이로 되돌린다. 원문은 위 원문 카드(state.sourceText)와 결과 카드(data.source)에 남는다.
    ui.textInput.value = '';
    autoGrowInput();
    resetResultCard();
    renderSource();
    if (document.activeElement === ui.textInput) ui.textInput.blur();
    translateAndShow(text, state.src, state.tgt, { ctx: 'main', side: null, lang: state.src, typed: true });
  }

  function clearSource() {
    if (recActive) stopListening();
    state.sourceText = '';
    state.interim = '';
    ui.textInput.value = '';
    autoGrowInput();
    resetResultCard();
    renderSource();
    setMainStatus('idle', idleText());
  }

  async function copyText(text) {
    if (!text) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      toast('복사했어요.');
    } catch (e) {
      toast('복사하지 못했어요. 길게 눌러 선택해 복사해 주세요.');
    }
  }

  /* ------------------------------------------------------------
     6. 읽어주기 (SpeechSynthesis)
  ------------------------------------------------------------ */
  const synth = (typeof window !== 'undefined' && 'speechSynthesis' in window) ? window.speechSynthesis : null;
  let voices = [];
  let audioUnlocked = false;

  /* 괄호 안 대안 표현(예: "창가(복도)", "window (aisle)", "窓側（通路側）")은
     읽지 않고 첫 번째 표현만 자연스럽게 읽습니다. */
  function stripForSpeech(text) {
    return String(text || '').replace(/\s*[（(][^）)]*[）)]/g, '').replace(/\s+/g, ' ').trim();
  }

  function loadVoices() {
    if (!synth) return;
    try { voices = synth.getVoices() || []; } catch (e) { voices = []; }
    renderVoiceList();
  }

  function normLang(v) { return String((v && v.lang) || '').toLowerCase().replace('_', '-'); }

  function findVoice(lang) {
    if (!voices.length) return null;
    const code = LANGS[lang].code.toLowerCase();
    const prefix = code.split('-')[0];
    let list = voices.filter(v => normLang(v) === code);
    if (!list.length) list = voices.filter(v => normLang(v).startsWith(prefix));
    if (!list.length) return null;
    return list.find(v => v.localService) || list[0];
  }

  function renderVoiceList() {
    if (!ui.voiceList) return;
    ui.voiceList.textContent = '';
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
      const s = document.createElement('span');
      s.className = 'voice-pill missing';
      s.textContent = '이 브라우저는 읽어주기를 지원하지 않아요';
      ui.voiceList.appendChild(s);
      return;
    }
    ['ko', 'en', 'ja'].forEach(lang => {
      const v = findVoice(lang);
      const pill = document.createElement('span');
      pill.className = 'voice-pill ' + (v ? 'ok' : (voices.length ? 'missing' : ''));
      let tail = '확인 중…';
      if (v) tail = '✓ 음성 준비됨';
      else if (voices.length) tail = '✗ 음성 미설치';
      pill.textContent = `${LANGS[lang].name} ${tail}`;
      ui.voiceList.appendChild(pill);
    });
  }

  function unlockSpeech() {
    if (audioUnlocked) return;
    audioUnlocked = true;
    if (synth) { try { synth.getVoices(); } catch (e) {} }
  }

  function stopTTS() {
    if (synth) { try { synth.cancel(); } catch (e) {} }
  }

  function speak(text, lang, btn) {
    const spoken = stripForSpeech(text);
    if (!spoken) return;
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
      toast('이 브라우저는 읽어주기를 지원하지 않아요.');
      return;
    }
    unlockSpeech();
    try { synth.cancel(); } catch (e) {}
    const voice = findVoice(lang);
    if (voices.length && !voice) {
      toast(`${LANGS[lang].name} 음성이 이 기기에 설치되어 있지 않아요. Android 설정 → 언어 및 입력 → 텍스트 음성 변환에서 설치할 수 있어요.`, 4500);
      return;
    }
    const u = new SpeechSynthesisUtterance(spoken);
    u.lang = LANGS[lang].code;
    if (voice) u.voice = voice;
    u.rate = Number(settings.ttsRate) === 0.8 ? 0.8 : 1;
    u.pitch = 1;
    u.volume = 1;

    const clear = () => { if (btn) btn.classList.remove('speaking'); };
    if (btn) btn.classList.add('speaking');
    u.onend = clear;
    u.onerror = (e) => {
      clear();
      const code = e && e.error;
      if (code && code !== 'interrupted' && code !== 'canceled') toast('읽어주기에 실패했어요.');
    };
    window.__ttUtterance = u; // Chrome이 발화 객체를 GC하지 않도록 유지
    try { if (synth.paused) synth.resume(); } catch (e) {}
    try { synth.speak(u); } catch (e) { clear(); toast('읽어주기를 시작하지 못했어요.'); }
  }

  if (synth) {
    loadVoices();
    if (typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', loadVoices);
    if ('onvoiceschanged' in synth) synth.onvoiceschanged = loadVoices;
    setTimeout(loadVoices, 400);
    setTimeout(loadVoices, 1400);
  }

  /* ------------------------------------------------------------
     7. 음성 인식 (Web Speech API)
  ------------------------------------------------------------ */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  let rec = null;
  let recActive = false;
  let recCtx = null;          // { ctx:'main'|'conv', side:null|'ko'|'target', lang:'ko'|'en'|'ja' }
  let recBuffer = '';
  let recLastText = '';
  let recProcessed = false;
  let recRestartTimer = null;
  let recLastStart = 0;
  let recRapidRestarts = 0;

  function recErrorMessage(code) {
    switch (code) {
      case 'not-allowed':
      case 'service-not-allowed':
        return '마이크 권한이 필요해요. Chrome 주소창 왼쪽 자물쇠(사이트 설정) → 마이크 → 허용으로 바꿔 주세요.';
      case 'audio-capture':
        return '마이크를 찾을 수 없어요. 기기의 마이크가 연결·허용돼 있는지 확인해 주세요.';
      case 'network':
        return '음성 인식은 인터넷 연결이 필요해요(Chrome). 연결을 확인하거나 아래에 직접 입력해 주세요.';
      case 'language-not-supported':
        return '이 기기에서는 이 언어의 음성 인식을 지원하지 않아요. 아래에 직접 입력해 주세요.';
      case 'start-failed':
        return '음성 인식을 시작하지 못했어요. 잠시 후 마이크를 다시 눌러 주세요.';
      default:
        return '음성 인식 중 문제가 생겼어요. 다시 눌러 말씀해 주세요.';
    }
  }

  function updateListeningUI(on) {
    const isMain = on && recCtx && recCtx.ctx === 'main';
    const isConvKo = on && recCtx && recCtx.ctx === 'conv' && recCtx.side === 'ko';
    const isConvTgt = on && recCtx && recCtx.ctx === 'conv' && recCtx.side === 'target';
    ui.btnMic.classList.toggle('listening', !!isMain);
    ui.convMicKo.classList.toggle('listening', !!isConvKo);
    ui.convMicTarget.classList.toggle('listening', !!isConvTgt);
  }

  function showLiveFor(origin, text, isFinal) {
    if (origin.ctx === 'main') {
      if (isFinal) {
        state.sourceText = text;
        state.interim = '';
        ui.textInput.value = text;
        autoGrowInput();
        if (state.result) resetResultCard();
      } else {
        state.interim = text;
      }
      renderSource();
      return;
    }
    const side = origin.side;
    state.conv[side].main = text;
    state.conv[side].sub = '';
    if (isFinal) {
      const other = side === 'ko' ? 'target' : 'ko';
      state.conv[other].main = '';
      state.conv[other].sub = '';
      renderConvSide(other);
    }
    renderConvSide(side);
  }

  function spawnRecognition() {
    if (!recActive || !recCtx) return;
    let r;
    try { r = new SR(); } catch (e) {
      recActive = false; updateListeningUI(false);
      setStatusFor(recCtx, 'error', '음성 인식 오류');
      toast(recErrorMessage('start-failed'), 4200);
      return;
    }
    rec = r;
    r.lang = LANGS[recCtx.lang].code;
    r.interimResults = true;
    r.maxAlternatives = 1;
    r.continuous = !!settings.continuous;

    r.onstart = () => {
      if (r !== rec) return;
      recLastStart = Date.now();
    };

    r.onresult = (e) => {
      if (r !== rec) return;
      let interim = '', finalAdd = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        const txt = (res[0] && res[0].transcript) ? res[0].transcript : '';
        if (res.isFinal) finalAdd += txt; else interim += txt;
      }
      if (finalAdd.trim()) {
        if (r.continuous) {
          recBuffer = (recBuffer + ' ' + finalAdd).replace(/\s+/g, ' ').trim();
          recLastText = recBuffer;
          showLiveFor(recCtx, recBuffer, true);
          triggerTranslateForContext(recCtx, recBuffer);
        } else if (!recProcessed) {
          recLastText = finalAdd.trim();
          recProcessed = true;
          showLiveFor(recCtx, recLastText, true);
          try { r.stop(); } catch (err) {}
          triggerTranslateForContext(recCtx, recLastText);
        }
        return;
      }
      if (interim.trim()) {
        const live = r.continuous ? (recBuffer + ' ' + interim).replace(/\s+/g, ' ').trim() : interim.trim();
        recLastText = live;
        showLiveFor(recCtx, live, false);
      }
    };

    r.onerror = (e) => {
      if (r !== rec) return;
      const code = (e && e.error) || '';
      if (code === 'aborted') return;
      if (code === 'no-speech') {
        if (settings.continuous && recActive) return; // onend에서 새 인스턴스로 재시작
        recActive = false;
        rec = null;
        updateListeningUI(false);
        setStatusFor(recCtx, 'error', '소리가 들리지 않았어요');
        toast('소리가 들리지 않았어요. 다시 눌러 말씀해 주세요.');
        return;
      }
      recActive = false;
      clearTimeout(recRestartTimer);
      rec = null;
      try { r.abort(); } catch (err) {}
      updateListeningUI(false);
      const permission = (code === 'not-allowed' || code === 'service-not-allowed');
      setStatusFor(recCtx, 'error', permission ? '마이크 권한 필요' : '음성 인식 오류');
      toast(recErrorMessage(code), 4600);
    };

    r.onend = () => {
      if (r !== rec) return;
      rec = null;
      if (!recActive) { updateListeningUI(false); return; }
      if (settings.continuous && recCtx) {
        const quick = (Date.now() - recLastStart) < 500;
        recRapidRestarts = quick ? recRapidRestarts + 1 : 0;
        if (recRapidRestarts >= 4) {
          recActive = false;
          updateListeningUI(false);
          setStatusFor(recCtx, 'error', '연속 듣기 중지됨');
          toast('연속 듣기를 유지하지 못했어요. 마이크를 다시 눌러 주세요.', 3600);
          return;
        }
        recRestartTimer = setTimeout(() => { if (recActive) spawnRecognition(); }, 280);
        return;
      }
      recActive = false;
      updateListeningUI(false);
      // iOS Safari 등 final 결과가 onend에서 오는 경우 폴백
      if (!recProcessed && recLastText && recLastText.trim()) {
        recProcessed = true;
        showLiveFor(recCtx, recLastText.trim(), true);
        triggerTranslateForContext(recCtx, recLastText.trim());
      } else if (!recProcessed) {
        setStatusFor(recCtx, 'error', '잘 듣지 못했어요');
        toast('잘 듣지 못했어요. 다시 눌러 말씀해 주세요.');
      }
    };

    try { r.start(); } catch (err) {
      if (r === rec) rec = null;
      recActive = false;
      updateListeningUI(false);
      setStatusFor(recCtx, 'error', '음성 인식 오류');
      toast(recErrorMessage('start-failed'), 4200);
    }
  }

  function startListening(target) {
    if (!SR) {
      toast('이 브라우저는 음성 인식을 지원하지 않아요(Chrome 권장). 아래 입력창에 직접 입력해 주세요.', 4200);
      if (target.ctx === 'main') setMainStatus('error', '음성 인식 미지원');
      return;
    }
    stopTTS();
    unlockSpeech();
    clearTimeout(recRestartTimer);
    if (rec) { const old = rec; rec = null; try { old.abort(); } catch (e) {} }
    recCtx = Object.assign({}, target);
    recActive = true;
    recBuffer = '';
    recLastText = '';
    recProcessed = false;
    recRapidRestarts = 0;
    updateListeningUI(true);
    setStatusFor(recCtx, 'listening', '듣는 중…');
    if (recCtx.ctx === 'main') {
      state.interim = '';
      renderSource();
    } else {
      state.conv[recCtx.side].main = '';
      state.conv[recCtx.side].sub = '';
      renderConvSide(recCtx.side);
    }
    spawnRecognition();
  }

  function stopListening(translatePartial) {
    clearTimeout(recRestartTimer);
    recActive = false;
    const r = rec;
    rec = null;
    if (r) { try { r.stop(); } catch (e) {} }
    const origin = recCtx;
    updateListeningUI(false);
    if (origin) {
      if (origin.ctx === 'main') {
        if (ui.statusPill.dataset.kind === 'listening') setMainStatus('idle', idleText());
      } else {
        const st = origin.side === 'ko' ? ui.convStatusKo : ui.convStatusTarget;
        if (st.dataset.kind === 'listening') setConvStatus(origin.side, 'idle');
      }
      // 사용자가 마이크를 다시 눌러 멈춘 경우(translatePartial): 들린 내용이 있으면 번역
      if (translatePartial && !settings.continuous && !recProcessed && recLastText && recLastText.trim()) {
        recProcessed = true;
        showLiveFor(origin, recLastText.trim(), true);
        triggerTranslateForContext(origin, recLastText.trim());
      }
    }
    recCtx = null;
  }

  function toggleListening(target) {
    if (recActive) { stopListening(true); return; }
    startListening(target);
  }

  /* ------------------------------------------------------------
     8. 최근 번역 기록
  ------------------------------------------------------------ */
  function addHistory(entry) {
    const last = state.history[0];
    if (last && last.src === entry.src && last.tgt === entry.tgt && last.source === entry.source && last.translated === entry.translated) {
      last.ts = Date.now();
    } else {
      state.history.unshift({ id: uid(), ts: Date.now(), src: entry.src, tgt: entry.tgt, source: entry.source, translated: entry.translated, engine: entry.engine || '' });
      if (state.history.length > MAX_HISTORY) state.history.length = MAX_HISTORY;
    }
    saveJSON(STORE_KEYS.history, state.history);
    renderHistory();
  }

  function makeActionBtn(action, iconHtml, label, extraClass) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'action-btn' + (extraClass ? ' ' + extraClass : '');
    b.dataset.action = action;
    b.innerHTML = iconHtml;
    const s = document.createElement('span');
    s.textContent = label;
    b.appendChild(s);
    return b;
  }

  function renderHistory() {
    const list = state.history;
    ui.historyList.textContent = '';
    ui.btnClearHistory.disabled = !list.length;
    if (!list.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = '아직 번역 기록이 없어요. 번역하면 여기에 최근 30개까지 저장돼요.';
      ui.historyList.appendChild(empty);
      return;
    }
    list.forEach(item => {
      const card = document.createElement('article');
      card.className = 'history-card card';
      card.dataset.id = item.id;

      const meta = document.createElement('div');
      meta.className = 'history-meta';
      meta.appendChild(makeLangBadge(item.src, true));
      const arrow = document.createElement('span'); arrow.className = 'arrow'; arrow.textContent = '→';
      meta.appendChild(arrow);
      meta.appendChild(makeLangBadge(item.tgt, true));
      const time = document.createElement('span'); time.className = 'history-time'; time.textContent = fmtTime(item.ts);
      meta.appendChild(time);
      if (item.engine) {
        const eng = document.createElement('span'); eng.className = 'engine-badge'; eng.textContent = item.engine;
        meta.appendChild(eng);
      }
      card.appendChild(meta);

      const src = document.createElement('p'); src.className = 'history-source'; src.textContent = item.source;
      const tgt = document.createElement('p'); tgt.className = 'history-target'; tgt.textContent = item.translated;
      card.append(src, tgt);

      const actions = document.createElement('div');
      actions.className = 'history-actions';
      actions.append(
        makeActionBtn('speak', ICON_SPEAKER, '읽기'),
        makeActionBtn('copy', ICON_COPY, '복사'),
        makeActionBtn('expand', ICON_EXPAND, '크게', 'primary-soft'),
        makeActionBtn('delete', ICON_TRASH, '삭제')
      );
      card.appendChild(actions);
      ui.historyList.appendChild(card);
    });
  }

  /* ------------------------------------------------------------
     9. 여행 필수 회화 (오프라인)
  ------------------------------------------------------------ */
  /* 카테고리 칩: 오른쪽에 더 스크롤할 내용이 있을 때만 페이드 힌트를 켠다 */
  function updateCatPillsFade() {
    const el = ui.catPills;
    if (!el || !el.parentElement) return;
    const max = el.scrollWidth - el.clientWidth;
    el.parentElement.classList.toggle('can-right', max > 2 && el.scrollLeft < max - 2);
  }
  /* 선택한 카테고리 칩이 가려져 있으면 보이도록 스크롤 */
  function revealActiveCatPill() {
    const el = ui.catPills;
    if (!el || !el.clientWidth) return;
    const active = el.querySelector('.pill.active');
    if (!active) return;
    const pad = 44;
    const left = active.offsetLeft;
    const right = left + active.offsetWidth;
    if (left < el.scrollLeft + 2) el.scrollLeft = Math.max(0, left - 8);
    else if (right > el.scrollLeft + el.clientWidth - pad) el.scrollLeft = right - el.clientWidth + pad;
    updateCatPillsFade();
  }

  function buildCatPills() {
    ui.catPills.textContent = '';
    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'pill';
    allBtn.dataset.cat = 'all';
    allBtn.textContent = '전체 ';
    const allCount = document.createElement('span'); allCount.className = 'pill-count'; allCount.textContent = String(PHRASES.length);
    allBtn.appendChild(allCount);
    ui.catPills.appendChild(allBtn);

    RAW_CATS.forEach(cat => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pill';
      b.dataset.cat = cat.id;
      b.textContent = `${CAT_ICONS[cat.id] || '💬'} ${cat.label} `;
      const cnt = document.createElement('span'); cnt.className = 'pill-count'; cnt.textContent = String((cat.items || []).length);
      b.appendChild(cnt);
      ui.catPills.appendChild(b);
    });
  }

  function pronLine(label, text) {
    const line = document.createElement('span');
    const tag = document.createElement('span');
    tag.className = 'pron-tag';
    tag.textContent = label;
    line.appendChild(tag);
    line.appendChild(document.createTextNode(text || ''));
    return line;
  }

  function buildPhraseCard(item, showCatTag) {
    const card = document.createElement('article');
    card.className = 'phrase-card card';
    card.dataset.id = item.id;

    const mainBtn = document.createElement('button');
    mainBtn.type = 'button';
    mainBtn.className = 'phrase-main';
    mainBtn.dataset.action = 'expand';
    mainBtn.setAttribute('aria-label', `${item.ko} — 전체화면으로 크게 보기`);

    if (showCatTag) {
      const tag = document.createElement('span');
      tag.className = 'phrase-cat-tag';
      tag.textContent = `${item.icon} ${item.catLabel}`;
      mainBtn.appendChild(tag);
    }

    const koP = document.createElement('p');
    koP.className = 'phrase-ko';
    const badge = document.createElement('span');
    badge.className = 'mini-badge';
    badge.textContent = 'KO';
    const koSpan = document.createElement('span');
    koSpan.textContent = item.ko;
    koP.append(badge, koSpan);
    mainBtn.appendChild(koP);

    const tgtP = document.createElement('p');
    tgtP.className = 'phrase-target';
    tgtP.lang = LANGS[state.pair].code;
    tgtP.textContent = state.pair === 'en' ? item.en : item.ja;
    mainBtn.appendChild(tgtP);

    if (settings.showPron) {
      const pron = document.createElement('div');
      pron.className = 'phrase-pron';
      if (state.pair === 'en') {
        if (item.enPron) pron.appendChild(pronLine('발음', item.enPron));
      } else {
        if (item.jaRomaji) pron.appendChild(pronLine('로마자', item.jaRomaji));
        if (item.jaPron) pron.appendChild(pronLine('한국어 발음', item.jaPron));
      }
      if (pron.childNodes.length) mainBtn.appendChild(pron);
    }
    card.appendChild(mainBtn);

    const actions = document.createElement('div');
    actions.className = 'phrase-actions';
    actions.append(
      makeActionBtn('speak', ICON_SPEAKER, '듣기'),
      makeActionBtn('expand', ICON_EXPAND, '크게 보기', 'primary-soft')
    );
    card.appendChild(actions);
    return card;
  }

  function renderPhrasebook() {
    if (!ui.phraseList) return;
    ui.phraseCount.textContent = `${PHRASES.length}개 표현 · ${RAW_CATS.length}개 카테고리 · 오프라인에서도 바로 쓸 수 있어요`;
    ui.switchPron.checked = !!settings.showPron;
    if (ui.switchPronSettings) ui.switchPronSettings.checked = !!settings.showPron;
    ui.catPills.querySelectorAll('.pill').forEach(p => p.classList.toggle('active', p.dataset.cat === state.phraseCat));

    ui.phraseList.textContent = '';
    const showAll = state.phraseCat === 'all';
    const cats = RAW_CATS.filter(c => showAll || c.id === state.phraseCat);
    let shown = 0;
    cats.forEach(cat => {
      if (showAll) {
        const title = document.createElement('h3');
        title.className = 'phrase-group-title';
        title.textContent = `${CAT_ICONS[cat.id] || '💬'} ${cat.label} `;
        const cnt = document.createElement('span'); cnt.className = 'pill-count'; cnt.textContent = `${(cat.items || []).length}문장`;
        title.appendChild(cnt);
        ui.phraseList.appendChild(title);
      }
      PHRASES.filter(p => p.cat === cat.id).forEach(item => {
        ui.phraseList.appendChild(buildPhraseCard(item, false));
        shown++;
      });
    });
    if (!shown) {
      const empty = document.createElement('div');
      empty.className = 'phrase-empty';
      empty.textContent = '표시할 회화가 없어요.';
      ui.phraseList.appendChild(empty);
    }
    updateCatPillsFade();
    revealActiveCatPill();
  }

  function setShowPron(value) {
    settings.showPron = !!value;
    saveSettings();
    ui.switchPron.checked = settings.showPron;
    if (ui.switchPronSettings) ui.switchPronSettings.checked = settings.showPron;
    renderPhrasebook();
  }

  /* ------------------------------------------------------------
     10. 전체화면 큰 글씨 카드
  ------------------------------------------------------------ */
  let cardState = { mode: null, text: '', lang: 'en', subs: [], original: '', originalLang: 'ko' };

  function openCard(opts) {
    cardState = Object.assign({ mode: 'translate', text: '', lang: 'en', subs: [], original: '', originalLang: 'ko' }, opts);
    const modal = ui.cardModal;
    modal.classList.remove('lang-target', 'lang-ko', 'mode-info');
    modal.classList.add(cardState.lang === 'ko' ? 'lang-ko' : 'lang-target');
    ui.cardInner.classList.remove('flipped');
    ui.btnCardSpeak.hidden = false;
    ui.btnCardFlip.hidden = false;

    ui.cardLangLabel.textContent = '';
    ui.cardLangLabel.appendChild(makeLangBadge(cardState.lang, true).cloneNode(true));
    const lbl = document.createElement('span');
    lbl.textContent = LANGS[cardState.lang].name;
    ui.cardLangLabel.appendChild(lbl);

    ui.cardBody.textContent = '';
    if (cardState.original) {
      const o = document.createElement('div');
      o.className = 'card-original';
      const b = document.createElement('b');
      b.textContent = `원문 · ${LANGS[cardState.originalLang].name}`;
      o.append(b, document.createTextNode(cardState.original));
      ui.cardBody.appendChild(o);
    }
    const t = document.createElement('div');
    t.className = 'card-text';
    t.lang = LANGS[cardState.lang].code;
    t.textContent = cardState.text;
    ui.cardBody.appendChild(t);

    const subsToShow = settings.showPron ? (cardState.subs || []).filter(s => s && s.text) : [];
    if (subsToShow.length) {
      const wrap = document.createElement('div');
      wrap.className = 'card-subs';
      subsToShow.forEach(s => {
        const d = document.createElement('div');
        d.className = 'card-sub';
        const b = document.createElement('b');
        b.textContent = s.label;
        d.append(b, document.createTextNode(s.text));
        wrap.appendChild(d);
      });
      ui.cardBody.appendChild(wrap);
    }
    modal.setAttribute('aria-label', `${LANGS[cardState.lang].name} 큰 글씨 카드`);
    modal.hidden = false;
  }

  function openPhraseCard(item) {
    const pair = state.pair;
    const text = pair === 'en' ? item.en : item.ja;
    const subs = pair === 'en'
      ? (item.enPron ? [{ label: '발음', text: item.enPron }] : [])
      : [{ label: '로마자', text: item.jaRomaji }, { label: '한국어 발음', text: item.jaPron }].filter(s => s.text);
    openCard({ mode: 'phrase', text, lang: pair, subs, original: item.ko, originalLang: 'ko' });
  }

  function openInfoCardModal() {
    const filled = INFO_FIELDS.map(f => ({ f, value: String(state.info[f.key] || '').trim() })).filter(x => x.value);
    if (!filled.length) { toast('먼저 내 정보를 입력해 주세요.'); return; }
    cardState = { mode: 'info' };
    const modal = ui.cardModal;
    modal.classList.remove('lang-target', 'lang-ko');
    modal.classList.add('mode-info');
    ui.cardInner.classList.remove('flipped');
    ui.cardLangLabel.textContent = '🪪 내 정보 카드 · Show this to staff';
    ui.cardBody.textContent = '';
    filled.forEach(({ f, value }) => {
      const row = document.createElement('div');
      row.className = 'card-info-row';
      const lab = document.createElement('div');
      lab.className = 'card-info-label';
      lab.textContent = `${f.icon} ${f.label} `;
      const sm = document.createElement('small');
      sm.textContent = f.sub;
      lab.appendChild(sm);
      const val = document.createElement('div');
      val.className = 'card-info-value';
      val.textContent = value;
      row.append(lab, val);
      ui.cardBody.appendChild(row);
    });
    ui.btnCardSpeak.hidden = true;
    ui.btnCardFlip.hidden = false;
    modal.setAttribute('aria-label', '내 정보 큰 글씨 카드');
    modal.hidden = false;
  }

  function closeCard() {
    ui.cardModal.hidden = true;
    ui.cardInner.classList.remove('flipped');
    stopTTS();
  }

  /* ------------------------------------------------------------
     11. 내 정보 카드
  ------------------------------------------------------------ */
  function saveInfo() { saveJSON(STORE_KEYS.info, state.info); }
  let infoHintTimer = null;
  function flashInfoSaved() {
    ui.infoSaveHint.textContent = '저장됨 ✓ (이 기기에만)';
    clearTimeout(infoHintTimer);
    infoHintTimer = setTimeout(() => { ui.infoSaveHint.textContent = ''; }, 1800);
  }

  function buildInfoForm() {
    ui.infoForm.textContent = '';
    INFO_FIELDS.forEach(f => {
      const label = document.createElement('label');
      label.className = 'info-field';
      const span = document.createElement('span');
      span.className = 'info-field-label';
      span.textContent = `${f.icon} ${f.label} `;
      const sm = document.createElement('small');
      sm.textContent = f.sub;
      span.appendChild(sm);
      label.appendChild(span);

      const input = document.createElement(f.multiline ? 'textarea' : 'input');
      if (f.multiline) input.rows = 2; else input.type = 'text';
      input.placeholder = f.placeholder;
      input.value = state.info[f.key] || '';
      input.setAttribute('aria-label', f.label);
      input.addEventListener('input', debounce(() => {
        state.info[f.key] = input.value;
        saveInfo();
        renderInfoPreview();
        flashInfoSaved();
      }, 250));
      label.appendChild(input);
      ui.infoForm.appendChild(label);
    });
  }

  function renderInfoPreview() {
    ui.infoPreview.textContent = '';
    const filled = INFO_FIELDS.map(f => ({ f, value: String(state.info[f.key] || '').trim() })).filter(x => x.value);
    if (!filled.length) {
      const p = document.createElement('p');
      p.className = 'info-empty';
      p.textContent = '아직 입력한 정보가 없어요. 호텔 주소·알레르기·복용 약 등을 적어 두면 인터넷 없이도 큰 글씨로 바로 보여줄 수 있어요.';
      ui.infoPreview.appendChild(p);
      return;
    }
    filled.forEach(({ f, value }) => {
      const row = document.createElement('div');
      row.className = 'info-row';
      const lab = document.createElement('div');
      lab.className = 'info-row-label';
      lab.textContent = `${f.icon} ${f.label} `;
      const sm = document.createElement('small');
      sm.textContent = f.sub;
      lab.appendChild(sm);
      const val = document.createElement('div');
      val.className = 'info-row-value';
      val.textContent = value;
      row.append(lab, val);
      ui.infoPreview.appendChild(row);
    });
  }

  /* ------------------------------------------------------------
     12. 대화 모드 (상하 분할 + 상단 180° 회전)
  ------------------------------------------------------------ */
  function renderConvSide(side) {
    const isKo = side === 'ko';
    const data = state.conv[side];
    const mainEl = isKo ? ui.convKoText : ui.convTargetText;
    const subEl = isKo ? ui.convKoSub : ui.convTargetSub;
    const langKey = isKo ? 'ko' : state.pair;
    mainEl.lang = LANGS[langKey].code;
    setText(mainEl, data.main, CONV_PLACEHOLDER[langKey] || '');
    subEl.textContent = data.sub || '';
    (isKo ? ui.convTtsKo : ui.convTtsTarget).disabled = !data.main;
  }
  function renderConv() { renderConvSide('ko'); renderConvSide('target'); }

  function openConversation() {
    if (recActive) stopListening();
    stopTTS();
    state.conv.open = true;
    state.conv.ko = { main: '', sub: '' };
    state.conv.target = { main: '', sub: '' };
    ui.convTargetBadge.textContent = LANGS[state.pair].badge;
    ui.convTargetBadge.dataset.lang = state.pair;
    ui.convTargetName.textContent = LANGS[state.pair].name;
    ui.convMicTarget.setAttribute('aria-label', `${LANGS[state.pair].name}로 말하기`);
    ui.convTtsTarget.setAttribute('aria-label', `${LANGS[state.pair].name}로 읽어주기`);
    ui.convMode.hidden = false;
    document.body.classList.add('conv-open');
    renderConv();
    setConvStatus('ko', 'idle');
    setConvStatus('target', 'idle');
    updateDockVisibility();
  }

  function closeConversation() {
    if (recActive) stopListening();
    stopTTS();
    state.conv.open = false;
    ui.convMode.hidden = true;
    document.body.classList.remove('conv-open');
    updateDockVisibility();
    setMainStatus('idle', idleText());
  }

  /* ------------------------------------------------------------
     13. 설정 · 캐시
  ------------------------------------------------------------ */
  let engineHintTimer = null;
  function syncSettingsUI() {
    ui.themeButtons.forEach(b => b.classList.toggle('active', b.dataset.theme === settings.theme));
    ui.rateButtons.forEach(b => b.classList.toggle('active', Number(b.dataset.rate) === Number(settings.ttsRate)));
    if (ui.fontSizeButtons) ui.fontSizeButtons.forEach(b => b.classList.toggle('active', b.dataset.font === settings.fontSize));
    ui.switchPron.checked = !!settings.showPron;
    if (ui.switchPronSettings) ui.switchPronSettings.checked = !!settings.showPron;
    ui.btnContinuous.setAttribute('aria-pressed', settings.continuous ? 'true' : 'false');
  }
  function syncContinuousUI() {
    ui.btnContinuous.setAttribute('aria-pressed', settings.continuous ? 'true' : 'false');
  }

  function populateEngineInputs() {
    ui.inputDe.value = settings.de || '';
    ui.inputGoogleKey.value = settings.googleKey || '';
    ui.engineSavedHint.textContent = '';
  }

  function saveEngineInputsNow() {
    const de = ui.inputDe.value.trim();
    const key = ui.inputGoogleKey.value.trim();
    if (de === settings.de && key === settings.googleKey) return;
    settings.de = de;
    settings.googleKey = key;
    saveSettings();
    const badEmail = de && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(de);
    ui.engineSavedHint.textContent = badEmail ? '저장됨 · 이메일 형식을 확인해 주세요.' : '저장됨 ✓ (이 브라우저에만)';
    clearTimeout(engineHintTimer);
    engineHintTimer = setTimeout(() => { ui.engineSavedHint.textContent = ''; }, 2600);
  }
  const saveEngineInputsSoon = debounce(saveEngineInputsNow, 400);

  function openSettings() {
    syncSettingsUI();
    populateEngineInputs();
    ui.settingsSheet.hidden = false;
    renderVoiceList();
    loadVoices();
    updateCacheStatus();
  }
  function closeSettings() {
    saveEngineInputsNow();
    ui.settingsSheet.hidden = true;
  }

  async function getOfflineCacheInfo(preferredName) {
    if (!window.caches) return null;
    const names = (await caches.keys()).filter(k => k.startsWith(SW_CACHE_PREFIX));
    if (!names.length) return null;
    const name = (preferredName && names.indexOf(preferredName) >= 0)
      ? preferredName
      : names.sort()[names.length - 1];
    const c = await caches.open(name);
    const reqs = await c.keys();
    return {
      name,
      version: name.slice(SW_CACHE_PREFIX.length),
      count: reqs.length,
      urls: reqs.map(r => r.url)
    };
  }

  async function updateCacheStatus() {
    if (!ui.cacheStatus) return;
    const count = Object.keys(state.transCache).length;
    let swText = '';
    if ('serviceWorker' in navigator && window.caches) {
      try {
        const info = await getOfflineCacheInfo();
        if (info && info.count > 0) {
          swText = `오프라인 캐시 준비됨 (${info.version} · ${info.count}개 파일)`;
        } else {
          swText = '오프라인 캐시를 준비 중이에요.';
        }
      } catch (e) {
        swText = '오프라인 캐시 상태를 확인할 수 없어요.';
      }
    } else {
      swText = '이 브라우저는 오프라인 캐시를 지원하지 않아요.';
    }
    ui.cacheStatus.textContent = `💾 번역 캐시 ${count}건 · ${swText}`;
  }

  function requestSWRebuild(worker, timeoutMs) {
    return new Promise((resolve, reject) => {
      const channel = new MessageChannel();
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        try { channel.port1.close(); } catch (e) {}
        reject(new Error('service worker 응답 시간 초과'));
      }, timeoutMs || 20000);
      channel.port1.onmessage = (ev) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        try { channel.port1.close(); } catch (e) {}
        resolve(ev.data);
      };
      try {
        worker.postMessage({ type: 'REBUILD_CACHE' }, [channel.port2]);
      } catch (e) {
        settled = true;
        clearTimeout(timer);
        reject(e);
      }
    });
  }

  // 활성 Service Worker에 메시지가 닿지 않을 때를 위한 폴백:
  // sw.js에서 캐시 버전과 APP_SHELL 목록을 읽어 페이지에서 직접 새로 받아 적재한다.
  async function rebuildOfflineCacheInPage() {
    if (!window.caches) throw new Error('cache api 없음');
    const swRes = await fetch('./sw.js', { cache: 'no-store' });
    if (!swRes.ok) throw new Error('sw.js ' + swRes.status);
    const swText = await swRes.text();
    const verM = swText.match(/CACHE_VERSION\s*=\s*['"]([^'"]+)['"]/);
    const shellM = swText.match(/APP_SHELL\s*=\s*\[([\s\S]*?)\]/);
    if (!verM || !shellM) throw new Error('sw.js 형식을 읽지 못했어요.');
    const urls = [];
    shellM[1].replace(/['"]([^'"]+)['"]/g, (m, u) => { urls.push(u); return m; });
    if (!urls.length) throw new Error('APP_SHELL이 비어 있어요.');
    const cacheName = SW_CACHE_PREFIX + verM[1];
    const requests = urls.map(u => new Request(u, { cache: 'reload' }));
    const responses = await Promise.all(requests.map(req => fetch(req).then(res => {
      if (!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : 'error') + ' · ' + req.url);
      return res;
    })));
    const cache = await caches.open(cacheName);
    const stale = await cache.keys();
    await Promise.all(stale.map(k => cache.delete(k)));
    await Promise.all(requests.map((req, i) => cache.put(req, responses[i])));
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(SW_CACHE_PREFIX) && k !== cacheName).map(k => caches.delete(k)));
    const after = await cache.keys();
    return {
      ok: true,
      version: verM[1],
      cacheName,
      count: after.length,
      expected: urls.length,
      urls: requests.map(req => req.url)
    };
  }

  async function refreshOfflineCache() {
    if (!('serviceWorker' in navigator) || !window.caches) {
      toast('이 브라우저는 오프라인 캐시를 지원하지 않아요.');
      return;
    }
    ui.btnRefreshAppCache.disabled = true;
    let reply = null;
    try {
      let reg = await navigator.serviceWorker.getRegistration();
      let worker = reg && reg.active;
      if (!worker) {
        try {
          await navigator.serviceWorker.register('./sw.js');
          reg = await Promise.race([
            navigator.serviceWorker.ready,
            new Promise((_, reject) => setTimeout(() => reject(new Error('ready timeout')), 15000))
          ]);
          worker = reg && reg.active;
        } catch (e) { worker = null; }
      }
      if (worker) {
        try { reply = await requestSWRebuild(worker, 20000); } catch (e) { reply = null; }
      }
      if (!reply || !reply.ok) {
        reply = await rebuildOfflineCacheInPage();
      }
    } catch (e) {
      reply = null;
    }
    let info = null;
    let verified = false;
    try { info = await getOfflineCacheInfo(reply && reply.cacheName); } catch (e) { info = null; }
    if (reply && reply.ok && info && reply.urls && reply.urls.length) {
      try {
        const c = await caches.open(info.name);
        verified = info.count >= reply.expected;
        if (verified) {
          for (const href of reply.urls) {
            const hit = await c.match(href);
            if (!hit) { verified = false; break; }
          }
        }
      } catch (e) { verified = false; }
    }
    await updateCacheStatus();
    ui.btnRefreshAppCache.disabled = false;
    if (verified && info) {
      toast(`오프라인 캐시를 새로 받았어요. (${info.version} · ${info.count}개 파일)`, 2600);
    } else if (reply && reply.ok) {
      toast('오프라인 캐시를 새로 받았지만 일부 파일이 빠졌어요.', 2600);
    } else {
      toast('오프라인 캐시를 새로 받지 못했어요. 연결을 확인해 주세요.', 2600);
    }
  }

  /* ------------------------------------------------------------
     14. 확인 대화상자
  ------------------------------------------------------------ */
  let confirmCb = null;
  function askConfirm(message, okLabel, cb) {
    ui.confirmMsg.textContent = message;
    ui.confirmOk.textContent = okLabel || '네';
    confirmCb = cb;
    ui.confirmModal.hidden = false;
    try { ui.confirmOk.focus(); } catch (e) {}
  }
  function closeConfirm() { ui.confirmModal.hidden = true; confirmCb = null; }

  /* ------------------------------------------------------------
     15. 이벤트 연결
  ------------------------------------------------------------ */
  function bindEvents() {
    // 탭
    ui.tabs.forEach(t => t.addEventListener('click', () => setView(t.dataset.view)));

    // 언어 쌍·방향
    ui.pairButtons.forEach(b => b.addEventListener('click', () => applyPair(b.dataset.pair)));
    ui.btnSwap.addEventListener('click', swapDirection);
    ui.btnSwapDock.addEventListener('click', swapDirection);
    ui.btnPairDock.addEventListener('click', () => applyPair(state.pair === 'en' ? 'ja' : 'en'));

    // 마이크
    ui.btnMic.addEventListener('click', () => toggleListening({ ctx: 'main', side: null, lang: state.src }));
    ui.convMicKo.addEventListener('click', () => toggleListening({ ctx: 'conv', side: 'ko', lang: 'ko' }));
    ui.convMicTarget.addEventListener('click', () => toggleListening({ ctx: 'conv', side: 'target', lang: state.pair }));

    // 대화 모드
    ui.btnConv.addEventListener('click', openConversation);
    ui.btnExitConv.addEventListener('click', closeConversation);
    ui.convTtsKo.addEventListener('click', () => speak(state.conv.ko.main, 'ko', ui.convTtsKo));
    ui.convTtsTarget.addEventListener('click', () => speak(state.conv.target.main, state.pair, ui.convTtsTarget));

    // 테마
    ui.btnTheme.addEventListener('click', () => applyTheme(settings.theme === 'dark' ? 'light' : 'dark', true));
    ui.themeButtons.forEach(b => b.addEventListener('click', () => applyTheme(b.dataset.theme, true)));

    // 설정
    ui.btnSettings.addEventListener('click', openSettings);
    ui.btnCloseSettings.addEventListener('click', closeSettings);
    ui.settingsSheet.addEventListener('click', (e) => { if (e.target === ui.settingsSheet) closeSettings(); });
    ui.btnFontDown.addEventListener('click', () => stepFontSize(-1));
    ui.btnFontUp.addEventListener('click', () => stepFontSize(1));
    if (ui.fontSizeButtons) ui.fontSizeButtons.forEach(b => b.addEventListener('click', () => setFontSize(b.dataset.font)));
    ui.rateButtons.forEach(b => b.addEventListener('click', () => {
      settings.ttsRate = Number(b.dataset.rate) === 0.8 ? 0.8 : 1;
      saveSettings();
      syncSettingsUI();
      toast(settings.ttsRate === 0.8 ? '읽어주기 속도를 0.8x 느리게로 바꿨어요.' : '읽어주기 속도를 1.0x 보통으로 바꿨어요.', 1800);
    }));
    ui.switchPron.addEventListener('change', () => setShowPron(ui.switchPron.checked));
    if (ui.switchPronSettings) ui.switchPronSettings.addEventListener('change', () => setShowPron(ui.switchPronSettings.checked));
    ui.btnToggleKey.addEventListener('click', () => {
      const isPw = ui.inputGoogleKey.type === 'password';
      ui.inputGoogleKey.type = isPw ? 'text' : 'password';
      ui.btnToggleKey.textContent = isPw ? '숨기기' : '보기';
      ui.btnToggleKey.setAttribute('aria-label', isPw ? 'API 키 숨기기' : 'API 키 보이기');
    });
    ui.inputDe.addEventListener('input', saveEngineInputsSoon);
    ui.inputDe.addEventListener('change', saveEngineInputsNow);
    ui.inputGoogleKey.addEventListener('input', saveEngineInputsSoon);
    ui.inputGoogleKey.addEventListener('change', saveEngineInputsNow);
    ui.btnClearTransCache.addEventListener('click', () => {
      const n = Object.keys(state.transCache).length;
      if (!n) { toast('비울 번역 캐시가 없어요.'); return; }
      askConfirm(`번역 캐시 ${n}건을 비울까요? 설정·기록·회화는 그대로 남아요.`, '비우기', () => {
        state.transCache = {};
        saveJSON(STORE_KEYS.cache, state.transCache);
        updateCacheStatus();
        toast('번역 캐시를 비웠어요.');
      });
    });
    ui.btnRefreshAppCache.addEventListener('click', () => {
      askConfirm('오프라인 캐시를 지우고 최신 파일을 다시 받을까요?', '다시 받기', () => { refreshOfflineCache(); });
    });

    // 번역 입력·결과 (textarea 자동 확장 · Enter 전송 · Shift+Enter 줄바꿈 · 한글 조합 중 Enter는 조합 확정만)
    let inputComposing = false;
    ui.textInput.addEventListener('compositionstart', () => { inputComposing = true; });
    ui.textInput.addEventListener('compositionend', () => { inputComposing = false; });
    ui.textInput.addEventListener('input', autoGrowInput);
    ui.textInput.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      if (e.isComposing || inputComposing || e.keyCode === 229) return;
      if (e.shiftKey) return;
      e.preventDefault();
      if (typeof ui.inputForm.requestSubmit === 'function') ui.inputForm.requestSubmit();
      else submitTypedText();
    });
    ui.inputForm.addEventListener('submit', (e) => { e.preventDefault(); submitTypedText(); });
    ui.btnClearSource.addEventListener('click', clearSource);
    ui.btnSpeakResult.addEventListener('click', () => { if (state.result) speak(state.result.translated, state.result.tgt, ui.btnSpeakResult); });
    ui.btnCopyResult.addEventListener('click', () => { if (state.result) copyText(state.result.translated); });
    ui.btnExpandResult.addEventListener('click', () => {
      if (!state.result) return;
      openCard({ mode: 'translate', text: state.result.translated, lang: state.result.tgt, original: state.result.source, originalLang: state.result.src });
    });

    // 연속 듣기
    ui.btnContinuous.addEventListener('click', () => {
      settings.continuous = !settings.continuous;
      saveSettings();
      syncContinuousUI();
      if (recActive) stopListening();
      toast(settings.continuous
        ? '연속 듣기를 켰어요. 마이크를 누르면 계속 들으며 문장마다 번역해요.'
        : '연속 듣기를 껐어요. 마이크를 누르고 한 문장씩 말해요.', 2600);
    });

    // 회화
    ui.catPills.addEventListener('scroll', updateCatPillsFade, { passive: true });
    window.addEventListener('resize', updateCatPillsFade);
    ui.catPills.addEventListener('click', (e) => {
      const pill = e.target.closest('.pill');
      if (!pill) return;
      state.phraseCat = pill.dataset.cat;
      renderPhrasebook();
    });
    ui.phraseList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const card = btn.closest('.phrase-card');
      if (!card) return;
      const item = PHRASES.find(p => p.id === card.dataset.id);
      if (!item) return;
      const action = btn.dataset.action;
      if (action === 'speak') {
        const text = state.pair === 'en' ? item.en : item.ja;
        speak(text, state.pair, btn);
      } else if (action === 'expand') {
        openPhraseCard(item);
      }
    });

    // 내 정보
    ui.btnShowInfoCard.addEventListener('click', openInfoCardModal);

    // 카드 모달
    ui.btnCloseCard.addEventListener('click', closeCard);
    ui.btnCardSpeak.addEventListener('click', () => {
      if (cardState.mode === 'info') return;
      speak(cardState.text, cardState.lang, ui.btnCardSpeak);
    });
    ui.btnCardFlip.addEventListener('click', () => ui.cardInner.classList.toggle('flipped'));

    // 기록
    ui.btnClearHistory.addEventListener('click', () => {
      if (!state.history.length) return;
      askConfirm('최근 번역 기록을 모두 지울까요? 되돌릴 수 없어요.', '전체 지우기', () => {
        state.history = [];
        saveJSON(STORE_KEYS.history, state.history);
        renderHistory();
        toast('번역 기록을 지웠어요.');
      });
    });
    ui.historyList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const card = btn.closest('.history-card');
      if (!card) return;
      const item = state.history.find(h => h.id === card.dataset.id);
      if (!item) return;
      switch (btn.dataset.action) {
        case 'speak': speak(item.translated, item.tgt, btn); break;
        case 'copy': copyText(item.translated); break;
        case 'expand': openCard({ mode: 'translate', text: item.translated, lang: item.tgt, original: item.source, originalLang: item.src }); break;
        case 'delete':
          state.history = state.history.filter(h => h.id !== item.id);
          saveJSON(STORE_KEYS.history, state.history);
          renderHistory();
          toast('기록에서 지웠어요.');
          break;
      }
    });

    // 온라인/오프라인
    window.addEventListener('online', () => { updateOnlineUI(); toast('다시 연결됐어요.'); });
    window.addEventListener('offline', () => { updateOnlineUI(); toast('오프라인 상태예요. 회화·내 정보 카드는 그대로 쓸 수 있어요.', 3400); });

    // 확인 대화상자
    ui.confirmCancel.addEventListener('click', closeConfirm);
    ui.confirmOk.addEventListener('click', () => {
      const cb = confirmCb;
      closeConfirm();
      if (cb) cb();
    });
    ui.confirmModal.addEventListener('click', (e) => { if (e.target === ui.confirmModal) closeConfirm(); });

    // 키보드
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (!ui.confirmModal.hidden) { closeConfirm(); return; }
      if (!ui.cardModal.hidden) { closeCard(); return; }
      if (!ui.settingsSheet.hidden) { closeSettings(); return; }
      if (state.conv.open) closeConversation();
    });

    // 첫 터치에서 음성 목록 새로고침 (Android Chrome은 사용자 조작 후 voices가 채워지기도 함)
    document.addEventListener('pointerdown', function once() {
      unlockSpeech();
      loadVoices();
      document.removeEventListener('pointerdown', once);
    }, { passive: true });
  }

  /* ------------------------------------------------------------
     16. Service Worker 등록 · 시작
  ------------------------------------------------------------ */
  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    const hadController = !!navigator.serviceWorker.controller;
    let swUpdateNotified = false;
    navigator.serviceWorker.register('./sw.js').then(() => {
      if (ui.settingsSheet && !ui.settingsSheet.hidden) updateCacheStatus();
    }).catch(() => {});
    // 첫 설치 직후에도 캐시 상태 문구가 '준비 중'에 머물지 않게 준비되면 다시 조회
    navigator.serviceWorker.ready.then(() => { updateCacheStatus(); }).catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      updateCacheStatus();
      // 이전에 SW가 제어하던 페이지에서 새 버전으로 바뀐 경우에만 1회 안내
      if (!hadController || swUpdateNotified) return;
      swUpdateNotified = true;
      toast('새 버전이 준비됐어요 — 새로고침하면 적용돼요.', 3600);
    });
  }

  function init() {
    cacheEls();
    buildCatPills();
    buildInfoForm();
    renderInfoPreview();
    syncSettingsUI();
    applyFontSize(false);
    applyTheme(settings.theme, false);
    renderDirection();
    renderSource();
    resetResultCard();
    renderHistory();
    renderPhrasebook();
    updateOnlineUI();
    bindEvents();
    registerSW();
    updateCacheStatus();
    setMainStatus('idle', idleText());
  }

  // 테스트·디버깅용 도우미(화면에는 쓰이지 않음)
  window.__ttTest = { splitForMyMemory: splitForMyMemory, stripForSpeech: stripForSpeech, cacheKey: cacheKey, byteLen: byteLen };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
