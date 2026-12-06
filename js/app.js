'use strict';
(() => {
  const APP_VERSION = '1.2.0';

  // ---------- helpers ----------
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
  const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const view = $('#view');

  const ICON = {
    speaker: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
    reroll: '<svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 20v-4h-4"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M7 5l12 7-12 7V5z"/></svg>',
    stop: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
    left: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    right: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
    download: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    upload: '<svg viewBox="0 0 24 24"><path d="M12 20V9M7 14l5-5 5 5M5 4h14"/></svg>',
    share: '<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/></svg>',
  };

  // ---------- romaji ----------
  const MONO = { あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o', か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko', さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so', た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to', な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no', は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho', ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo', や: 'ya', ゆ: 'yu', よ: 'yo', ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro', わ: 'wa', を: 'o', ん: 'n', が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go', ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo', だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do', ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo', ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po', ゔ: 'vu', ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o', ゃ: 'ya', ゅ: 'yu', ょ: 'yo' };
  const DIGRAPH = { ふぁ: 'fa', ふぃ: 'fi', ふぇ: 'fe', ふぉ: 'fo', てぃ: 'ti', でぃ: 'di', うぃ: 'wi', うぇ: 'we', うぉ: 'wo', しぇ: 'she', ちぇ: 'che', じぇ: 'je', とぅ: 'tu', どぅ: 'du', ゔぁ: 'va' };
  const MACRON = { a: 'ā', i: 'ī', u: 'ū', e: 'ē', o: 'ō' };

  function romaChunk(h, i) {
    const two = h.substr(i, 2);
    if (DIGRAPH[two]) return { r: DIGRAPH[two], len: 2 };
    const c = h[i], n = h[i + 1];
    if (n && 'ゃゅょ'.includes(n) && MONO[c] && !'ゃゅょ'.includes(c)) {
      const base = MONO[c], y = MONO[n];
      if (/^(sh|ch|j)/.test(base)) return { r: base.slice(0, -1) + y.slice(1), len: 2 };
      return { r: base.slice(0, -1) + y, len: 2 };
    }
    return { r: MONO[c] ?? c, len: 1 };
  }
  function toRomaji(s) {
    const h = [...s].map((c) => { const code = c.charCodeAt(0); return code >= 0x30a1 && code <= 0x30f6 ? String.fromCharCode(code - 0x60) : c; }).join('');
    let out = '';
    for (let i = 0; i < h.length; i++) {
      const c = h[i];
      if (c === 'っ') { const nx = romaChunk(h, i + 1).r; if (nx) out += nx[0] === 'c' ? 't' : nx[0]; continue; }
      if (c === 'ー') { out = out.replace(/[aeiou]$/, (v) => MACRON[v]); continue; }
      const ch = romaChunk(h, i); out += ch.r; i += ch.len - 1;
    }
    return out;
  }
  // 띄어쓰기 단위 변환 (조사 は·へ·を는 wa·e·o)
  const ROMA_SPECIAL = { こんにちは: 'konnichiwa', こんばんは: 'konbanwa' };
  const PARTICLE = { は: 'wa', へ: 'e', を: 'o' };
  const PUNCT = { '、': ',', '。': '.', '？': '?', '！': '!' };
  function phraseRomaji(reading) {
    return reading.split(/\s+/).filter(Boolean).map((tok) => {
      const m = tok.match(/^(.*?)([、。？！]?)$/);
      const w = m[1];
      return (ROMA_SPECIAL[w] || PARTICLE[w] || toRomaji(w)) + (PUNCT[m[2]] || '');
    }).join(' ');
  }

  // ---------- data ----------
  const KANA_SETS = [
    { id: 'basic', label: '기본', rows: window.KANA_ROWS, cols: 5 },
    { id: 'daku', label: '탁음·반탁음', rows: window.KANA_DAKU_ROWS, cols: 5,
      desc: '오른쪽 위에 ゛(탁점)을 붙이면 탁한 소리(k→g, s→z, t→d, h→b)가 되고, ゜(반탁점)을 붙이면 p 소리가 돼요.' },
    { id: 'yoon', label: '요음', rows: window.KANA_YOON_ROWS, cols: 3,
      desc: 'い단 글자(き·し·ち…) 뒤에 작은 ゃ·ゅ·ょ를 붙여 한 박자로 읽어요. きや(키야)와 きゃ(캬)는 달라요.' },
    { id: 'special', label: 'っ·ー (촉음·장음)', special: true },
  ];
  const GRID_SETS = KANA_SETS.filter((s) => s.rows);
  const KANA_ALL = GRID_SETS.flatMap((s) => s.rows.flatMap((row) => row.chars.filter(Boolean).map((c) => ({ ...c, row: row.id, set: s.id }))));
  const ALL_ROWS = GRID_SETS.flatMap((s) => s.rows.map((r) => ({ ...r, set: s.id })));
  const RARE = ['を', 'ヲ', 'ぢ', 'ヂ', 'づ', 'ヅ']; // 소리가 같은 글자가 있어서 듣기 문제에서 빼는 글자

  const KANJI_GRADES = window.KANJI_GRADES;
  const KANJI_ALL = KANJI_GRADES.flatMap((g) => g.items.map((it) => ({ ...it, grade: g.grade })));

  const PHRASES = window.PHRASE_CATEGORIES.map((c) => ({
    ...c,
    items: c.items.map(([jp, reading, ko, o]) => ({ jp, reading, ko, roma: phraseRomaji(reading), cat: c.id, ...(o || {}) })),
  }));
  const ALL_PHRASES = PHRASES.flatMap((c) => c.items);

  const VOCAB = window.VOCAB_CATEGORIES.map((c) => ({
    ...c,
    items: c.items.map(([jp, reading, ko, note]) => ({ jp, reading, ko, note, cat: c.id, say: reading.replace(/\s+/g, ''), roma: phraseRomaji(reading) })),
  }));
  const VOCAB_ALL = VOCAB.flatMap((c) => c.items);

  // 예시 단어 모음: 예시 단어 + 기초 단어 + 한자 예시 단어 (같은 단어는 한 번만)
  const HIRA_RE = /^[ぁ-ゖー]+$/;
  const KATA_RE = /^[ァ-ヺー]+$/;
  const HW = [];
  const KW = [];
  (() => {
    const seenH = new Set(), seenK = new Set();
    const addH = (kana, kanji, ko, roma) => { if (!seenH.has(kana) && HIRA_RE.test(kana)) { seenH.add(kana); HW.push({ kana, kanji, ko, roma: roma || toRomaji(kana) }); } };
    const addK = (kana, ko, en) => { if (!seenK.has(kana) && KATA_RE.test(kana)) { seenK.add(kana); KW.push({ kana, ko, en, roma: toRomaji(kana) }); } };
    window.HIRA_WORDS.forEach(([kana, kanji, ko, roma]) => {
      if (roma) { if (!seenH.has(kana)) { seenH.add(kana); HW.push({ kana, kanji, ko, roma }); } } else addH(kana, kanji, ko);
    });
    window.KATA_WORDS.forEach(([kana, ko, en]) => addK(kana, ko, en));
    VOCAB_ALL.forEach((w) => { addH(w.say, w.jp !== w.say ? w.jp : '', w.ko); addK(w.say, w.ko, ''); });
    KANJI_ALL.forEach((k) => k.ex.forEach(([w, rd, mn]) => addH(rd, w !== rd ? w : '', mn)));
  })();
  const SMALL_KANA = 'ゃゅょャュョァィゥェォ';
  // し를 찾을 때 しゃ·しゅ·しょ 속의 し는 빼요.
  const kanaPattern = (ch, flags) => new RegExp(ch + (ch.length === 1 ? `(?![${SMALL_KANA}])` : ''), flags);
  const wordsFor = (ch, sc) => (sc === 'h' ? HW : KW).filter((w) => kanaPattern(ch).test(w.kana));

  // ---------- storage ----------
  const STORE_KEY = 'nihongo-v1';
  function defaults() {
    return {
      stats: {},
      settings: { rate: 0.85 },
      kanaScript: 'h',
      kanaSet: 'basic',
      kanjiGrade: 1,
      kanaQuiz: { script: 'h', mode: 'read', rows: window.KANA_ROWS.map((r) => r.id), n: 10 },
      kanjiQuiz: { grade: 1, mode: 'meaning', n: 10 },
      phraseCat: 'basic',
      phraseView: { reading: true, romaji: false, meaning: true },
      favs: [],
      vocabView: { reading: true, romaji: false, meaning: true },
      vocabQuiz: { cats: ['number'], mode: 'meaning', n: 10 },
      vocabFavs: [],
      lastBackup: 0,
    };
  }
  const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
  function mergeInto(target, src) {
    for (const k of Object.keys(target)) {
      if (src[k] === undefined) continue;
      target[k] = isObj(target[k]) && isObj(src[k]) && k !== 'stats' ? { ...target[k], ...src[k] } : src[k];
    }
    return target;
  }
  const store = (() => {
    let s = {};
    try { s = JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch { s = {}; }
    return mergeInto(defaults(), s);
  })();
  const save = () => localStorage.setItem(STORE_KEY, JSON.stringify(store));
  const stat = (key) => store.stats[key] || { c: 0, w: 0, s: 0 };
  function record(key, ok) {
    const st = { ...stat(key) };
    if (ok) { st.c++; st.s++; } else { st.w++; st.s = 0; }
    store.stats[key] = st; save();
  }
  // 0: 처음, 1: 학습 중, 2: 익힘(연속 3번 정답)
  const level = (key) => { const st = store.stats[key]; if (!st) return 0; return st.s >= 3 ? 2 : 1; };

  // ---------- speech ----------
  let jaVoice = null;
  let warnedVoice = false;
  const hasTTS = 'speechSynthesis' in window;
  function loadVoices() {
    const vs = speechSynthesis.getVoices();
    jaVoice = vs.find((v) => /ja[-_]JP/i.test(v.lang) && /google/i.test(v.name)) || vs.find((v) => /^ja/i.test(v.lang)) || null;
  }
  if (hasTTS) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  function speak(text, opts = {}) {
    if (!hasTTS) { toast('이 브라우저는 음성 기능을 지원하지 않아요'); return null; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    if (jaVoice) u.voice = jaVoice;
    u.rate = store.settings.rate;
    if (opts.onend) u.onend = () => opts.onend(u);
    speechSynthesis.speak(u);
    if (!jaVoice && !warnedVoice && speechSynthesis.getVoices().length) {
      warnedVoice = true;
      toast('일본어 음성이 없어요. 기기 설정 > 텍스트 음성 변환에서 일본어를 설치해 주세요');
    }
    return u;
  }
  const stopSpeech = () => { stopPlayAll(); if (hasTTS) speechSynthesis.cancel(); };
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-say]'); if (b) { stopPlayAll(); speak(b.dataset.say); } });

  // 전체 듣기: 목록을 차례로 읽어 줘요. 카드에는 class="playcard" data-i가 있어야 해요.
  let playAll = null;
  function setPlayBtn(on) {
    const b = $('#playAll');
    if (b) b.innerHTML = on ? `${ICON.stop} 정지` : `${ICON.play} 전체 듣기`;
  }
  function startPlayAll(texts) {
    if (!hasTTS) { toast('이 브라우저는 음성 기능을 지원하지 않아요'); return; }
    stopPlayAll();
    playAll = { i: 0, texts, timer: null, u: null };
    setPlayBtn(true);
    playStep();
  }
  function playStep() {
    const pa = playAll;
    if (!pa) return;
    if (pa.i >= pa.texts.length) { stopPlayAll(); return; }
    $$('.playcard.playing', view).forEach((el) => el.classList.remove('playing'));
    const card = $(`.playcard[data-i="${pa.i}"]`, view);
    if (card) { card.classList.add('playing'); card.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    pa.u = speak(pa.texts[pa.i], { onend: (u) => {
      if (playAll !== pa || pa.u !== u) return;
      pa.i++;
      pa.timer = setTimeout(playStep, 900);
    } });
  }
  function stopPlayAll() {
    if (!playAll) return;
    clearTimeout(playAll.timer);
    playAll = null;
    if (hasTTS) speechSynthesis.cancel();
    $$('.playcard.playing', view).forEach((el) => el.classList.remove('playing'));
    setPlayBtn(false);
  }

  // ---------- toast ----------
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
  }

  // ---------- header / routing ----------
  let navigated = false;
  function setHeader(title, backFallback) {
    $('#title').textContent = title;
    const b = $('#backBtn');
    b.hidden = !backFallback;
    b.onclick = () => (navigated ? history.back() : location.replace(backFallback));
  }

  const routes = {
    '/kana': renderKana,
    '/kana/quiz': renderKanaQuizSetup,
    '/kanji': renderKanji,
    '/kanji/quiz': renderKanjiQuizSetup,
    '/vocab': renderVocab,
    '/vocab/quiz': renderVocabQuizSetup,
    '/quiz': renderQuiz,
    '/phrases': renderPhrases,
    '/stats': renderStats,
  };
  function resolve(path) {
    if (routes[path]) return routes[path];
    const m = path.match(/^\/vocab\/([\w-]+)$/);
    if (m) return () => renderVocabList(m[1]);
    return renderKana;
  }
  function router() {
    hideSheet();
    stopSpeech();
    const path = location.hash.slice(1) || '/kana';
    resolve(path)();
    window.scrollTo(0, 0);
    $$('.tabbar a').forEach((a) => a.classList.toggle('active', path.startsWith('/' + a.dataset.tab)));
  }

  // ---------- bottom sheet ----------
  let sheetOpen = false;
  function openSheet(html, onMount) {
    $('#sheetBody').innerHTML = html;
    $('#sheet').hidden = false; $('#sheetBackdrop').hidden = false;
    $('#sheet').scrollTop = 0;
    if (!sheetOpen) { history.pushState({ sheet: true }, ''); sheetOpen = true; }
    if (onMount) onMount($('#sheetBody'));
  }
  function hideSheet() {
    if (!sheetOpen) return;
    sheetOpen = false;
    $('#sheet').hidden = true; $('#sheetBackdrop').hidden = true;
    if (hasTTS) speechSynthesis.cancel();
  }
  function closeSheet() { if (sheetOpen) history.back(); }
  window.addEventListener('popstate', () => { if (sheetOpen) hideSheet(); });
  $('#sheetClose').addEventListener('click', closeSheet);
  $('#sheetBackdrop').addEventListener('click', closeSheet);

  const legendHTML = (mastered, total) => `
    <div class="legend">
      <span><i class="dot"></i>처음</span><span><i class="dot l1"></i>학습 중</span><span><i class="dot l2"></i>익힘</span>
      <span class="spacer"></span><span><b>${mastered}</b>/${total} 익힘</span>
    </div>`;

  // =====================================================================
  // 가나
  // =====================================================================
  function renderKana() {
    const sc = store.kanaScript;
    const set = KANA_SETS.find((s) => s.id === store.kanaSet) || KANA_SETS[0];
    const setChips = `<div class="chips scroll-x set-chips">${KANA_SETS.map((s) => `<button class="chip ${s.id === set.id ? 'on' : ''}" data-set="${s.id}">${s.label}</button>`).join('')}</div>`;

    if (set.special) {
      setHeader('촉음·장음');
      view.innerHTML = setChips + renderSpecialHTML();
      bindSetChips();
      return;
    }

    setHeader(sc === 'h' ? '히라가나' : '가타카나');
    const list = KANA_ALL.filter((c) => c.set === set.id);
    const mastered = list.filter((c) => level(sc + ':' + c[sc]) === 2).length;
    let idx = 0;
    const cells = set.rows.map((row) => row.chars.map((c) => {
      if (!c) return '<div class="cell empty"></div>';
      const i = idx++;
      return `<button class="cell" data-i="${i}" aria-label="${c[sc]} ${c.r}"><i class="dot l${level(sc + ':' + c[sc])}"></i><span class="g">${c[sc]}</span><span class="r">${c.r}</span></button>`;
    }).join('')).join('');

    view.innerHTML = `
      <div class="seg" id="scriptSeg">
        <button data-s="h" class="${sc === 'h' ? 'on' : ''}"><span class="jp">ひらがな</span> 히라가나</button>
        <button data-s="k" class="${sc === 'k' ? 'on' : ''}"><span class="jp">カタカナ</span> 가타카나</button>
      </div>
      ${setChips}
      ${set.desc ? `<div class="note set-desc">${esc(set.desc)}</div>` : ''}
      ${legendHTML(mastered, list.length)}
      <div class="kana-grid ${set.cols === 3 ? 'wide' : ''}" style="grid-template-columns:repeat(${set.cols},1fr)">${cells}</div>
      <div class="cta-bar"><button class="btn" id="kanaQuizBtn">${ICON.play} ${set.label} 퀴즈 풀기</button></div>`;

    $$('#scriptSeg button').forEach((b) => b.addEventListener('click', () => { store.kanaScript = b.dataset.s; save(); renderKana(); }));
    bindSetChips();
    $$('.kana-grid .cell[data-i]').forEach((b) => b.addEventListener('click', () => openKanaDetail(list, +b.dataset.i, sc)));
    $('#kanaQuizBtn').addEventListener('click', () => {
      store.kanaQuiz.rows = set.rows.map((r) => r.id);
      store.kanaQuiz.script = sc;
      save();
      location.hash = '#/kana/quiz';
    });
  }
  function bindSetChips() {
    $$('.set-chips .chip').forEach((b) => b.addEventListener('click', () => { store.kanaSet = b.dataset.set; save(); renderKana(); }));
    const on = $('.set-chips .chip.on');
    if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
  }

  function renderSpecialHTML() {
    const mark = (s) => esc(s).replace(/[っッー]/g, (m) => `<mark>${m}</mark>`);
    const cards = window.KANA_SPECIAL.map((sp) => `
      <div class="card special">
        <div class="row"><div class="glyph-badge jp">${sp.glyph}</div><h3>${esc(sp.title)}</h3></div>
        <p class="small" style="margin:10px 0 4px">${esc(sp.desc)}</p>
        <ul class="ex-list">
          ${sp.words.map(([kana, kanji, ko]) => `<li><div style="flex:1;min-width:0"><div class="w">${mark(kana)}</div><div class="rd">${kanji ? `${esc(kanji)} · ` : ''}${esc(toRomaji(kana))} · <span class="mn">${esc(ko)}</span></div></div><button class="speak round" data-say="${esc(kana)}" aria-label="듣기">${ICON.speaker}</button></li>`).join('')}
        </ul>
      </div>`).join('');
    const pairs = window.KANA_PAIRS.map(([a, b]) => `
      <li>
        <button class="pair-btn" data-say="${esc(a[0])}"><span class="jp">${esc(a[0])}</span><small>${esc(a[1])}</small></button>
        <span class="vs">↔</span>
        <button class="pair-btn" data-say="${esc(b[0])}"><span class="jp">${mark(b[0])}</span><small>${esc(b[1])}</small></button>
      </li>`).join('');
    return `
      <div class="stack" style="margin-top:12px">${cards}</div>
      <div class="section-title">길이 하나로 뜻이 달라져요</div>
      <div class="card">
        <p class="small muted" style="margin:0 0 8px">눌러서 두 단어의 길이 차이를 들어 보세요.</p>
        <ul class="pair-list">${pairs}</ul>
      </div>`;
  }

  const lastWord = {};
  function openKanaDetail(list, i, sc) {
    const c = list[i];
    const ch = c[sc];
    const other = sc === 'h' ? c.k : c.h;
    const note = sc === 'h' ? c.note : c.noteK;
    openSheet(`
      <div class="hero">
        <div class="big ${ch.length > 1 ? 'two' : ''}">${ch}</div>
        <div class="reading">${c.r}<span class="ko">${c.ko}</span></div>
        <div class="pair">${sc === 'h' ? '가타카나' : '히라가나'}<b>${other}</b></div>
        <div style="margin-top:12px"><button class="speak" data-say="${ch}">${ICON.speaker} 발음 듣기</button></div>
      </div>
      ${note ? `<div class="note"><b>참고</b> · ${esc(note)}</div>` : ''}
      <div class="card example" id="exBox"></div>
      <div class="nav-row">
        <button class="btn secondary" data-nav="-1" ${i === 0 ? 'disabled' : ''}>${ICON.left} 이전</button>
        <button class="btn secondary" data-nav="1" ${i === list.length - 1 ? 'disabled' : ''}>다음 ${ICON.right}</button>
      </div>`, (body) => {
      renderExample($('#exBox', body), ch, sc);
      $$('[data-nav]', body).forEach((b) => b.addEventListener('click', () => openKanaDetail(list, i + +b.dataset.nav, sc)));
      speak(ch);
    });
  }

  function renderExample(box, ch, sc) {
    const list = wordsFor(ch, sc);
    if (!list.length) {
      const msg = ch === 'ヲ' ? 'ヲ가 들어간 일반 단어는 거의 없어요. 대신 히라가나 を를 익혀 두세요.'
        : RARE.includes(ch) ? '거의 쓰이지 않는 글자라 예시 단어가 없어요.'
          : '이 글자가 들어간 예시 단어가 아직 없어요. 드물게 쓰이는 글자예요.';
      box.innerHTML = `<div class="example-head"><h3>예시 단어</h3></div><p class="muted small" style="margin:0">${msg}</p>`;
      return;
    }
    const pool = list.length > 1 ? list.filter((w) => w !== lastWord[ch]) : list;
    const w = pickOne(pool);
    lastWord[ch] = w;
    const marked = esc(w.kana).replace(kanaPattern(ch, 'g'), (m) => `<mark>${m}</mark>`);
    const sub = sc === 'h'
      ? `${w.kanji ? `<span class="kj">${esc(w.kanji)}</span>` : ''}${esc(w.roma)}`
      : `${esc(w.roma)}${w.en ? ` · ${esc(w.en)}` : ''}`;
    box.innerHTML = `
      <div class="example-head">
        <h3>예시 단어 <span style="font-weight:500">· ${list.length}개 중 랜덤</span></h3>
        ${list.length > 1 ? `<button class="reroll" id="reroll">${ICON.reroll} 다른 단어</button>` : ''}
      </div>
      <div class="word-card word-anim">
        <div style="flex:1;min-width:0">
          <div class="w">${marked}</div>
          <div class="sub">${sub}</div>
          <div class="mean">${esc(w.ko)}</div>
        </div>
        <button class="speak round" data-say="${esc(w.kana)}" aria-label="단어 발음 듣기">${ICON.speaker}</button>
      </div>`;
    const rr = $('#reroll', box);
    if (rr) rr.addEventListener('click', () => renderExample(box, ch, sc));
  }

  // ---------- 가나 퀴즈 설정 ----------
  function rowLabel(row, sc) {
    const first = row.chars[0];
    return row.id === 'n' ? first[sc] : `${first[sc]}행`;
  }
  function renderKanaQuizSetup() {
    setHeader('가나 퀴즈', '#/kana');
    const cfg = store.kanaQuiz;
    const sc = cfg.script === 'k' ? 'k' : 'h';
    const selected = KANA_ALL.filter((c) => cfg.rows.includes(c.row));
    const count = selected.length * (cfg.script === 'both' ? 2 : 1);
    const groups = GRID_SETS.map((s) => {
      const ids = s.rows.map((r) => r.id);
      const allOn = ids.every((id) => cfg.rows.includes(id));
      return `
        <div class="row-group">
          <div class="row"><span class="small" style="font-weight:700">${s.label}</span><span class="spacer"></span>
            <button class="reroll" data-group="${s.id}" style="font-size:13px">${allOn ? '모두 해제' : '모두 선택'}</button></div>
          <div class="chips">${s.rows.map((r) => `<button class="chip ${cfg.rows.includes(r.id) ? 'on' : ''}" data-row="${r.id}"><span class="jp">${rowLabel(r, sc)}</span></button>`).join('')}</div>
        </div>`;
    }).join('');
    const hasRareInListen = cfg.mode === 'listen' && selected.some((c) => RARE.includes(c.h));
    view.innerHTML = `
      <div class="section-title">문자</div>
      <div class="seg" data-key="script">
        ${[['h', '히라가나'], ['k', '가타카나'], ['both', '둘 다']].map(([v, l]) => `<button data-v="${v}" class="${cfg.script === v ? 'on' : ''}">${l}</button>`).join('')}
      </div>
      <div class="section-title">방식</div>
      <div class="seg" data-key="mode">
        ${[['read', '글자 보고 발음'], ['listen', '소리 듣고 글자']].map(([v, l]) => `<button data-v="${v}" class="${cfg.mode === v ? 'on' : ''}">${l}</button>`).join('')}
      </div>
      <div class="section-title">범위</div>
      <div class="stack">${groups}</div>
      <p class="small muted" style="margin:10px 2px 0">선택한 글자 ${count}개${hasRareInListen ? ' · を·ぢ·づ는 소리가 같은 글자가 있어서 듣기 문제에서 빠져요' : ''}</p>
      <div class="section-title">문제 수</div>
      <div class="seg" data-key="n">
        ${[10, 20, 30].map((v) => `<button data-v="${v}" class="${cfg.n === v ? 'on' : ''}">${v}문제</button>`).join('')}
      </div>
      <div style="margin-top:28px"><button class="btn" id="startBtn" ${count ? '' : 'disabled'}>${ICON.play} 시작하기</button></div>`;

    bindSegs(cfg, renderKanaQuizSetup);
    const order = ALL_ROWS.map((r) => r.id);
    $$('[data-row]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.row;
      cfg.rows = cfg.rows.includes(id) ? cfg.rows.filter((x) => x !== id) : order.filter((x) => x === id || cfg.rows.includes(x));
      save(); renderKanaQuizSetup();
    }));
    $$('[data-group]').forEach((b) => b.addEventListener('click', () => {
      const ids = GRID_SETS.find((s) => s.id === b.dataset.group).rows.map((r) => r.id);
      const allOn = ids.every((id) => cfg.rows.includes(id));
      cfg.rows = allOn ? cfg.rows.filter((x) => !ids.includes(x)) : order.filter((x) => ids.includes(x) || cfg.rows.includes(x));
      save(); renderKanaQuizSetup();
    }));
    $('#startBtn').addEventListener('click', startKanaQuiz);
  }
  function bindSegs(cfg, rerender) {
    $$('.seg[data-key]').forEach((seg) => $$('button', seg).forEach((b) => b.addEventListener('click', () => {
      const k = seg.dataset.key;
      cfg[k] = k === 'n' ? +b.dataset.v : b.dataset.v;
      save(); rerender();
    })));
  }

  const soundSame = (a, b) => a.r === b.r || (['o', 'wo'].includes(a.r) && ['o', 'wo'].includes(b.r));
  function pickDistractors(ordered, n, answer, conflict) {
    const out = [];
    for (const c of ordered) {
      if (out.length >= n) break;
      if (c === answer || conflict(c, answer) || out.some((o) => conflict(o, c))) continue;
      out.push(c);
    }
    return out;
  }

  function kanaQuestion(it, mode, rows) {
    // 보기는 선택 범위 → 같은 종류(기본/탁음/요음) → 전체 순서로 채워요.
    const tiers = [
      shuffle(KANA_ALL.filter((c) => rows.includes(c.row))),
      shuffle(KANA_ALL.filter((c) => !rows.includes(c.row) && c.set === it.c.set)),
      shuffle(KANA_ALL.filter((c) => !rows.includes(c.row) && c.set !== it.c.set)),
    ].flat();
    const ds = pickDistractors(tiers, 3, it.c, soundSame);
    const opts = shuffle([it.c, ...ds]);
    const base = {
      key: it.sc + ':' + it.ch,
      answer: opts.indexOf(it.c),
      after: `${it.ch} = ${it.c.r} (${it.c.ko})`,
      wrong: { g: it.ch, r: it.c.r },
      remake: () => kanaQuestion(it, mode, rows),
    };
    if (mode === 'listen') {
      return { ...base, label: '소리를 듣고 글자를 고르세요',
        prompt: `<button class="listen-btn" data-say="${it.ch}" aria-label="다시 듣기">${ICON.speaker}</button>`,
        autoSay: it.ch,
        options: opts.map((c) => ({ main: c[it.sc], jp: true })) };
    }
    return { ...base, label: '이 글자의 발음은?',
      prompt: `<div class="big">${it.ch}</div>`,
      sayAfter: it.ch,
      options: opts.map((c) => ({ main: c.r, sub: c.ko })) };
  }

  function startKanaQuiz() {
    const cfg = store.kanaQuiz;
    const scripts = cfg.script === 'both' ? ['h', 'k'] : [cfg.script];
    let items = [];
    for (const sc of scripts) {
      KANA_ALL.filter((c) => cfg.rows.includes(c.row)).forEach((c) => items.push({ c, sc, ch: c[sc] }));
    }
    if (cfg.mode === 'listen') items = items.filter((it) => !RARE.includes(it.c.h));
    if (!items.length) { toast('듣기 문제로 낼 수 있는 글자가 없어요. 범위를 넓혀 주세요'); return; }
    const rows = [...cfg.rows];
    const mode = cfg.mode;
    const make = () => pickQuestions(items, cfg.n, (it) => it.sc + ':' + it.ch).map((it) => kanaQuestion(it, mode, rows));
    startQuiz({ title: '가나 퀴즈', home: '#/kana', back: '#/kana/quiz', make });
  }

  // =====================================================================
  // 한자
  // =====================================================================
  function currentGrade() { return KANJI_GRADES.find((g) => g.grade === store.kanjiGrade) || KANJI_GRADES[0]; }

  function gradeChips(selected, attr) {
    return `<div class="chips">
      ${KANJI_GRADES.map((g) => `<button class="chip ${g.grade === selected ? 'on' : ''}" ${attr}="${g.grade}">${g.label} · ${g.items.length}자</button>`).join('')}
      <button class="chip" disabled>${KANJI_GRADES.length + 1}학년~ 업데이트 예정</button>
    </div>`;
  }

  function renderKanji() {
    setHeader('상용한자');
    const g = currentGrade();
    const mastered = g.items.filter((it) => level('j:' + it.k) === 2).length;
    view.innerHTML = `
      ${gradeChips(g.grade, 'data-grade')}
      ${legendHTML(mastered, g.items.length)}
      <div class="kanji-grid">
        ${g.items.map((it, i) => `<button class="cell" data-i="${i}" aria-label="${it.k} ${esc(it.m)}"><i class="dot l${level('j:' + it.k)}"></i><span class="g">${it.k}</span><span class="r">${esc(it.m)}</span></button>`).join('')}
      </div>
      <div class="cta-bar"><button class="btn" id="kanjiQuizBtn">${ICON.play} ${g.label} 퀴즈 풀기</button></div>`;
    $$('[data-grade]').forEach((b) => b.addEventListener('click', () => { store.kanjiGrade = +b.dataset.grade; save(); renderKanji(); }));
    $$('.kanji-grid .cell').forEach((b) => b.addEventListener('click', () => openKanjiDetail(g, +b.dataset.i)));
    $('#kanjiQuizBtn').addEventListener('click', () => { store.kanjiQuiz.grade = g.grade; save(); location.hash = '#/kanji/quiz'; });
  }

  function openKanjiDetail(g, i) {
    const it = g.items[i];
    const join = (a) => (a.length ? a.map(esc).join('<span class="sep">/</span>') : '<span class="muted">—</span>');
    openSheet(`
      <div class="hero">
        <div class="big">${it.k}</div>
        <div class="reading">${esc(it.m)}</div>
      </div>
      <dl class="kv">
        <dt>음독</dt><dd>${join(it.on)}</dd>
        <dt>훈독</dt><dd>${join(it.kun)}</dd>
      </dl>
      <p class="small muted" style="margin:8px 0 0">음독은 한자어에 주로 쓰는 중국식 읽기, 훈독은 일본 고유어 읽기예요. 괄호 안은 뒤에 붙는 히라가나예요.</p>
      <div class="card example">
        <div class="example-head"><h3>예시 단어</h3></div>
        <ul class="ex-list">
          ${it.ex.map(([w, rd, mn]) => `<li><div style="flex:1;min-width:0"><div class="w">${esc(w)}</div><div class="rd">${esc(rd)} · <span class="mn">${esc(mn)}</span></div></div><button class="speak round" data-say="${esc(rd)}" aria-label="발음 듣기">${ICON.speaker}</button></li>`).join('')}
        </ul>
      </div>
      <div class="nav-row">
        <button class="btn secondary" data-nav="-1" ${i === 0 ? 'disabled' : ''}>${ICON.left} 이전</button>
        <button class="btn secondary" data-nav="1" ${i === g.items.length - 1 ? 'disabled' : ''}>다음 ${ICON.right}</button>
      </div>`, (body) => {
      $$('[data-nav]', body).forEach((b) => b.addEventListener('click', () => openKanjiDetail(g, i + +b.dataset.nav)));
    });
  }

  function renderKanjiQuizSetup() {
    setHeader('한자 퀴즈', '#/kanji');
    const cfg = store.kanjiQuiz;
    view.innerHTML = `
      <div class="section-title">범위</div>
      ${gradeChips(cfg.grade, 'data-qgrade')}
      <div class="section-title">방식</div>
      <div class="seg" data-key="mode">
        ${[['meaning', '한자 → 뜻'], ['kanji', '뜻 → 한자'], ['reading', '단어 읽기']].map(([v, l]) => `<button data-v="${v}" class="${cfg.mode === v ? 'on' : ''}">${l}</button>`).join('')}
      </div>
      <p class="small muted" style="margin:10px 2px 0">${{ meaning: '한자를 보고 훈음(뜻과 음)을 골라요.', kanji: '훈음을 보고 알맞은 한자를 골라요.', reading: '그 한자가 들어간 단어를 보고 읽는 법을 골라요.' }[cfg.mode]}</p>
      <div class="section-title">문제 수</div>
      <div class="seg" data-key="n">
        ${[10, 20, 30].map((v) => `<button data-v="${v}" class="${cfg.n === v ? 'on' : ''}">${v}문제</button>`).join('')}
      </div>
      <div style="margin-top:28px"><button class="btn" id="startBtn">${ICON.play} 시작하기</button></div>`;
    $$('[data-qgrade]').forEach((b) => b.addEventListener('click', () => { cfg.grade = +b.dataset.qgrade; save(); renderKanjiQuizSetup(); }));
    bindSegs(cfg, renderKanjiQuizSetup);
    $('#startBtn').addEventListener('click', startKanjiQuiz);
  }

  function kanjiQuestion(it, mode, pool) {
    const base = { key: 'j:' + it.k, wrong: { g: it.k, r: it.m }, remake: () => kanjiQuestion(it, mode, pool) };
    const others = shuffle(pool.filter((p) => p !== it));
    if (mode === 'reading') {
      const [w, rd, mn] = pickOne(it.ex);
      const readings = [];
      for (const o of others) {
        for (const e of shuffle(o.ex)) {
          if (readings.length >= 3) break;
          if (e[1] !== rd && !readings.includes(e[1])) { readings.push(e[1]); break; }
        }
        if (readings.length >= 3) break;
      }
      const opts = shuffle([rd, ...readings]);
      return { ...base, label: '이 단어를 어떻게 읽을까요?',
        prompt: `<div class="mid">${esc(w)}</div>`,
        options: opts.map((r) => ({ main: r, jp: true })),
        answer: opts.indexOf(rd),
        after: `${w} (${rd}) = ${mn}`,
        sayAfter: rd,
        wrong: { g: w, r: rd } };
    }
    const ds = pickDistractors(others, 3, it, (a, b) => a.m === b.m || a.k === b.k);
    const opts = shuffle([it, ...ds]);
    const ex = it.ex[0];
    const after = `${it.k} = ${it.m} · 예: ${ex[0]} (${ex[1]}) ${ex[2]}`;
    if (mode === 'kanji') {
      return { ...base, label: '이 뜻의 한자는?',
        prompt: `<div class="meaning">${esc(it.m)}</div>`,
        options: opts.map((o) => ({ main: o.k, jp: true })),
        answer: opts.indexOf(it), after, sayAfter: ex[1] };
    }
    return { ...base, label: '이 한자의 뜻과 음은?',
      prompt: `<div class="big">${it.k}</div>`,
      options: opts.map((o) => ({ main: o.m })),
      answer: opts.indexOf(it), after, sayAfter: ex[1] };
  }

  function startKanjiQuiz() {
    const cfg = store.kanjiQuiz;
    const g = KANJI_GRADES.find((x) => x.grade === cfg.grade) || KANJI_GRADES[0];
    const mode = cfg.mode;
    const make = () => pickQuestions(g.items, cfg.n, (it) => 'j:' + it.k).map((it) => kanjiQuestion(it, mode, g.items));
    startQuiz({ title: '한자 퀴즈', home: '#/kanji', back: '#/kanji/quiz', make });
  }

  // =====================================================================
  // 기초 단어
  // =====================================================================
  const vkey = (w) => 'v:' + w.jp;

  function renderVocab() {
    setHeader('기초 단어');
    const total = VOCAB_ALL.length;
    const mastered = VOCAB_ALL.filter((w) => level(vkey(w)) === 2).length;
    const favN = store.vocabFavs.length;
    const card = (id, glyph, name, items) => {
      const l2 = items.filter((w) => level(vkey(w)) === 2).length;
      const l1 = items.filter((w) => level(vkey(w)) === 1).length;
      const n = items.length || 1;
      return `<a class="card cat-card" href="#/vocab/${id}">
        <div class="row"><span class="cat-glyph jp">${glyph}</span><span class="spacer"></span><span class="small muted">${items.length}개</span></div>
        <div class="cat-name">${name}</div>
        <div class="bar"><i class="b2" style="width:${(l2 / n) * 100}%"></i><i class="b1" style="width:${(l1 / n) * 100}%"></i></div>
      </a>`;
    };
    view.innerHTML = `
      <div class="card row" style="margin-top:4px">
        <div style="flex:1"><div style="font-weight:800;font-size:18px">${total}개 단어</div><div class="small muted">${VOCAB.length}가지 주제 · 연속 3번 맞히면 익힘</div></div>
        <div style="text-align:right"><div style="font-weight:800;font-size:18px;color:var(--ok)">${mastered}</div><div class="small muted">익힘</div></div>
      </div>
      <div class="cat-grid">
        ${VOCAB.map((c) => card(c.id, c.glyph, c.name, c.items)).join('')}
        ${favN ? card('fav', '★', '즐겨찾기', VOCAB_ALL.filter((w) => store.vocabFavs.includes(w.jp))) : ''}
      </div>
      <div class="cta-bar"><a class="btn" href="#/vocab/quiz">${ICON.play} 단어 퀴즈 풀기</a></div>`;
  }

  function vocabList(id) {
    if (id === 'fav') { const fav = new Set(store.vocabFavs); return VOCAB_ALL.filter((w) => fav.has(w.jp)); }
    const c = VOCAB.find((x) => x.id === id);
    return c ? c.items : null;
  }

  function renderVocabList(id) {
    const list = vocabList(id);
    if (!list) { location.replace('#/vocab'); return; }
    const cat = VOCAB.find((x) => x.id === id);
    setHeader(cat ? cat.name : '즐겨찾기', '#/vocab');
    const v = store.vocabView;
    const hide = (on) => (on ? '' : ' hide');
    const favSet = new Set(store.vocabFavs);
    view.innerHTML = `
      <div class="view-toggles">
        <span class="small muted">표시</span>
        ${[['reading', '읽기'], ['romaji', '로마자'], ['meaning', '뜻']].map(([k, l]) => `<button class="toggle ${v[k] ? 'on' : ''}" data-view="${k}">${l}</button>`).join('')}
        <span class="spacer"></span>
        ${list.length ? `<button class="speak" id="playAll">${ICON.play} 전체 듣기</button>` : ''}
      </div>
      <div class="phrase-list">
        ${list.length ? list.map((w, i) => `
          <article class="card phrase playcard" data-i="${i}">
            <div class="p-main">
              <div class="row" style="gap:8px"><i class="dot l${level(vkey(w))}"></i><div class="p-jp jp">${esc(w.jp)}</div></div>
              ${w.jp !== w.reading ? `<div class="p-reading jp${hide(v.reading)}">${esc(w.reading)}</div>` : ''}
              <div class="p-roma"${v.romaji ? '' : ' hidden'}>${esc(w.roma)}</div>
              <div class="p-ko${hide(v.meaning)}">${esc(w.ko)}</div>
              ${w.note ? `<div class="p-note${hide(v.meaning)}">${esc(w.note)}</div>` : ''}
            </div>
            <div class="p-actions">
              <button class="speak round" data-say="${esc(w.say)}" aria-label="듣기">${ICON.speaker}</button>
              <button class="star ${favSet.has(w.jp) ? 'on' : ''}" data-fav="${esc(w.jp)}" aria-label="즐겨찾기">${ICON.star}</button>
            </div>
          </article>`).join('')
        : '<p class="muted small" style="text-align:center;margin-top:40px">즐겨찾기한 단어가 없어요.<br>단어 카드의 ☆를 눌러 모아 보세요.</p>'}
      </div>
      ${list.length ? `<div class="cta-bar"><button class="btn" id="catQuiz">${ICON.play} 이 주제 퀴즈 풀기</button></div>` : ''}`;

    bindViewToggles(v);
    bindReveal();
    $$('[data-fav]', view).forEach((b) => b.addEventListener('click', () => {
      const jp = b.dataset.fav;
      const on = !store.vocabFavs.includes(jp);
      store.vocabFavs = on ? [...store.vocabFavs, jp] : store.vocabFavs.filter((x) => x !== jp);
      save();
      b.classList.toggle('on', on);
      toast(on ? '즐겨찾기에 추가했어요' : '즐겨찾기에서 뺐어요');
    }));
    const pa = $('#playAll');
    if (pa) pa.addEventListener('click', () => (playAll ? stopPlayAll() : startPlayAll(list.map((w) => w.say))));
    const cq = $('#catQuiz');
    if (cq) cq.addEventListener('click', () => {
      store.vocabQuiz.cats = id === 'fav' ? ['fav'] : [id];
      save();
      location.hash = '#/vocab/quiz';
    });
  }

  // 읽기·뜻 표시 토글 (끄면 흐리게, 로마자는 숨김)
  function bindViewToggles(v) {
    $$('[data-view]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.view; v[k] = !v[k]; save();
      b.classList.toggle('on', v[k]);
      if (k === 'romaji') { $$('.p-roma', view).forEach((el) => { el.hidden = !v[k]; }); return; }
      const sel = { reading: '.p-reading', meaning: '.p-ko, .p-note' }[k];
      $$(sel, view).forEach((el) => el.classList.toggle('hide', !v[k]));
    }));
  }
  function bindReveal() {
    $$('.phrase', view).forEach((card) => card.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      $$('.hide', card).forEach((el) => el.classList.remove('hide'));
    }));
  }

  function vocabQuizPool(cats) {
    const fav = new Set(store.vocabFavs);
    return VOCAB_ALL.filter((w) => cats.includes(w.cat) || (cats.includes('fav') && fav.has(w.jp)));
  }

  function renderVocabQuizSetup() {
    setHeader('단어 퀴즈', '#/vocab');
    const cfg = store.vocabQuiz;
    const allIds = VOCAB.map((c) => c.id);
    const allOn = allIds.every((id) => cfg.cats.includes(id));
    const count = vocabQuizPool(cfg.cats).length;
    view.innerHTML = `
      <div class="section-title">방식</div>
      <div class="seg" data-key="mode">
        ${[['meaning', '단어 → 뜻'], ['word', '뜻 → 단어'], ['listen', '듣고 뜻']].map(([v, l]) => `<button data-v="${v}" class="${cfg.mode === v ? 'on' : ''}">${l}</button>`).join('')}
      </div>
      <p class="small muted" style="margin:10px 2px 0">${{ meaning: '일본어 단어를 보고 뜻을 골라요.', word: '뜻을 보고 알맞은 일본어 단어를 골라요.', listen: '발음만 듣고 뜻을 골라요.' }[cfg.mode]}</p>
      <div class="section-title row"><span>주제</span><span class="spacer"></span>
        <button class="reroll" id="toggleAll" style="font-size:13px">${allOn ? '모두 해제' : '모두 선택'}</button></div>
      <div class="chips">
        ${VOCAB.map((c) => `<button class="chip ${cfg.cats.includes(c.id) ? 'on' : ''}" data-cat="${c.id}">${c.name}</button>`).join('')}
        ${store.vocabFavs.length ? `<button class="chip ${cfg.cats.includes('fav') ? 'on' : ''}" data-cat="fav">★ 즐겨찾기</button>` : ''}
      </div>
      <p class="small muted" style="margin:10px 2px 0">선택한 단어 ${count}개</p>
      <div class="section-title">문제 수</div>
      <div class="seg" data-key="n">
        ${[10, 20, 30].map((v) => `<button data-v="${v}" class="${cfg.n === v ? 'on' : ''}">${v}문제</button>`).join('')}
      </div>
      <div style="margin-top:28px"><button class="btn" id="startBtn" ${count >= 4 ? '' : 'disabled'}>${ICON.play} 시작하기</button></div>
      ${count && count < 4 ? '<p class="small muted" style="text-align:center">보기를 만들려면 단어가 4개 이상 필요해요.</p>' : ''}`;

    bindSegs(cfg, renderVocabQuizSetup);
    $$('[data-cat]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.cat;
      cfg.cats = cfg.cats.includes(id) ? cfg.cats.filter((x) => x !== id) : [...cfg.cats, id];
      save(); renderVocabQuizSetup();
    }));
    $('#toggleAll').addEventListener('click', () => { cfg.cats = allOn ? [] : [...allIds]; save(); renderVocabQuizSetup(); });
    $('#startBtn').addEventListener('click', startVocabQuiz);
  }

  function vocabQuestion(w, mode, pool) {
    const conflict = (a, b) => a.ko === b.ko || a.jp === b.jp || a.say === b.say;
    const tiers = [
      shuffle(pool.filter((x) => x.cat === w.cat)),
      shuffle(pool.filter((x) => x.cat !== w.cat)),
      shuffle(VOCAB_ALL.filter((x) => !pool.includes(x))),
    ].flat();
    const ds = pickDistractors(tiers, 3, w, conflict);
    const opts = shuffle([w, ...ds]);
    const readingLine = w.jp !== w.reading ? `<div class="q-reading jp">${esc(w.reading)}</div>` : '';
    const base = {
      key: vkey(w),
      answer: opts.indexOf(w),
      after: `${w.jp}${w.jp !== w.reading ? ` (${w.reading})` : ''} = ${w.ko}`,
      sayAfter: w.say,
      wrong: { g: w.jp, r: w.ko },
      remake: () => vocabQuestion(w, mode, pool),
    };
    if (mode === 'word') {
      return { ...base, label: '이 뜻의 일본어는?',
        prompt: `<div class="meaning ${[...w.ko].length > 8 ? 'long' : ''}">${esc(w.ko)}</div>`,
        options: opts.map((o) => ({ main: o.jp, sub: o.jp !== o.reading ? o.reading : '', jp: true })) };
    }
    if (mode === 'listen') {
      return { ...base, label: '듣고 뜻을 고르세요',
        prompt: `<button class="listen-btn" data-say="${esc(w.say)}" aria-label="다시 듣기">${ICON.speaker}</button>`,
        autoSay: w.say,
        options: opts.map((o) => ({ main: o.ko })) };
    }
    return { ...base, label: '이 단어의 뜻은?',
      prompt: `<div class="mid ${[...w.jp].length > 6 ? 'long' : ''}">${esc(w.jp)}</div>${readingLine}`,
      options: opts.map((o) => ({ main: o.ko })) };
  }

  function startVocabQuiz() {
    const cfg = store.vocabQuiz;
    const pool = vocabQuizPool(cfg.cats);
    if (pool.length < 4) { toast('단어가 4개 이상 필요해요'); return; }
    const mode = cfg.mode;
    const make = () => pickQuestions(pool, cfg.n, vkey).map((w) => vocabQuestion(w, mode, pool));
    startQuiz({ title: '단어 퀴즈', home: '#/vocab', back: '#/vocab/quiz', make });
  }

  // =====================================================================
  // 퀴즈 공통
  // =====================================================================
  function weightOf(key) {
    const st = stat(key);
    if (st.s >= 3) return 0.35; // 익힌 것은 가끔만
    return Math.max(0.5, 1 + Math.min(st.w, 4) * 0.75 - Math.min(st.c, 4) * 0.1);
  }
  // 틀린 적 있는 항목일수록 자주 나오도록 가중치를 두고 뽑아요.
  function pickQuestions(items, n, keyFn) {
    const res = [];
    while (res.length < n) {
      const pool = items.map((it) => ({ it, w: weightOf(keyFn(it)) }));
      while (pool.length && res.length < n) {
        const total = pool.reduce((a, p) => a + p.w, 0);
        let r = Math.random() * total, idx = 0;
        for (; idx < pool.length - 1; idx++) { r -= pool[idx].w; if (r <= 0) break; }
        if (res.length && res[res.length - 1] === pool[idx].it && pool.length > 1) idx = (idx + 1) % pool.length;
        res.push(pool[idx].it);
        pool.splice(idx, 1);
      }
    }
    return res;
  }

  let quiz = null;
  function startQuiz(opts, questions) {
    quiz = { ...opts, questions: questions || opts.make(), idx: 0, correct: 0, wrong: [], answered: false, timer: null };
    if (location.hash === '#/quiz') renderQuiz(); else location.hash = '#/quiz';
  }

  function renderQuiz() {
    if (!quiz) { location.replace('#/kana'); return; }
    setHeader(quiz.title, quiz.back);
    clearTimeout(quiz.timer);
    if (quiz.idx >= quiz.questions.length) { renderResult(); return; }
    const q = quiz.questions[quiz.idx];
    const total = quiz.questions.length;
    view.innerHTML = `
      <div class="quiz-top">
        <div class="progress"><i style="width:${(quiz.idx / total) * 100}%"></i></div>
        <div class="quiz-count">${quiz.idx + 1} / ${total}</div>
      </div>
      <div class="prompt"><span class="q-label">${q.label}</span>${q.prompt}<div class="after jp" id="after"></div></div>
      <div class="options">
        ${q.options.map((o, i) => `<button class="opt" data-i="${i}"><span class="o-main ${o.jp ? 'jp' : ''} ${[...o.main].length > 5 ? 'long' : ''}">${esc(o.main)}</span>${o.sub ? `<span class="o-sub ${o.jp ? 'jp' : ''}">${esc(o.sub)}</span>` : ''}</button>`).join('')}
      </div>
      <div class="feedback" id="fb"></div>`;
    quiz.answered = false;
    $$('.opt', view).forEach((b) => b.addEventListener('click', () => answer(+b.dataset.i)));
    if (q.autoSay) setTimeout(() => speak(q.autoSay), 200);
  }

  function answer(i) {
    if (quiz.answered) return;
    quiz.answered = true;
    const q = quiz.questions[quiz.idx];
    const ok = i === q.answer;
    record(q.key, ok);
    if (ok) quiz.correct++; else quiz.wrong.push(q);
    $$('.opt', view).forEach((b, j) => {
      b.disabled = true;
      if (j === q.answer) b.classList.add('correct');
      else if (j === i) b.classList.add('wrong');
      else b.classList.add('dim');
    });
    $('#after').textContent = q.after;
    if (q.sayAfter) speak(q.sayAfter);
    const last = quiz.idx === quiz.questions.length - 1;
    $('#fb').innerHTML = `<button class="btn ${ok ? 'secondary' : ''}" id="nextBtn">${last ? '결과 보기' : '다음'} ${ICON.right}</button>`;
    $('#nextBtn').addEventListener('click', nextQuestion);
    if (ok) {
      const cur = quiz;
      cur.timer = setTimeout(() => { if (quiz === cur && location.hash === '#/quiz' && cur.answered) nextQuestion(); }, 1200);
    }
  }
  function nextQuestion() { clearTimeout(quiz.timer); quiz.idx++; renderQuiz(); window.scrollTo(0, 0); }

  function renderResult() {
    const total = quiz.questions.length;
    const sc = quiz.correct;
    const pct = sc / total;
    const msg = pct === 1 ? '완벽해요!' : pct >= 0.8 ? '아주 잘했어요!' : pct >= 0.5 ? '좋아요, 조금만 더!' : '천천히 다시 해 봐요';
    const seen = new Set();
    const wrongs = quiz.wrong.filter((q) => (seen.has(q.key) ? false : seen.add(q.key)));
    view.innerHTML = `
      <div class="result-hero">
        <div class="score">${sc}<small> / ${total}</small></div>
        <div class="msg">${msg}</div>
      </div>
      ${wrongs.length ? `<div class="section-title">틀린 문제</div>
        <div class="wrong-list">${wrongs.map((q) => `<div class="wrong-item"><span class="g">${esc(q.wrong.g)}</span><span class="r">${esc(q.wrong.r)}</span></div>`).join('')}</div>` : ''}
      <div class="stack" style="margin-top:28px">
        ${wrongs.length ? '<button class="btn" id="retryWrong">틀린 문제 다시 풀기</button>' : ''}
        <button class="btn ${wrongs.length ? 'secondary' : ''}" id="again">같은 설정으로 새 퀴즈</button>
        <button class="btn ghost" id="done">끝내기</button>
      </div>`;
    const retry = $('#retryWrong');
    if (retry) retry.addEventListener('click', () => startQuiz(quiz, shuffle(wrongs).map((q) => q.remake())));
    $('#again').addEventListener('click', () => startQuiz(quiz));
    $('#done').addEventListener('click', () => { const home = quiz.home; quiz = null; location.replace(home); });
  }

  // =====================================================================
  // 예문
  // =====================================================================
  function phraseList() {
    if (store.phraseCat === 'fav') { const fav = new Set(store.favs); return ALL_PHRASES.filter((p) => fav.has(p.jp)); }
    return (PHRASES.find((c) => c.id === store.phraseCat) || PHRASES[0]).items;
  }

  function renderPhrases() {
    setHeader('자주 쓰는 예문');
    const list = phraseList();
    const v = store.phraseView;
    const favSet = new Set(store.favs);
    const cur = store.phraseCat;
    const hide = (on) => (on ? '' : ' hide');
    const catName = (id) => (PHRASES.find((c) => c.id === id) || {}).name;

    view.innerHTML = `
      <div class="chips scroll-x" id="catChips">
        ${PHRASES.map((c) => `<button class="chip ${cur === c.id ? 'on' : ''}" data-cat="${c.id}">${c.name}</button>`).join('')}
        <button class="chip ${cur === 'fav' ? 'on' : ''}" data-cat="fav">★ 즐겨찾기 <span id="favCount">${favSet.size}</span></button>
      </div>
      <div class="view-toggles">
        <span class="small muted">표시</span>
        ${[['reading', '읽기'], ['romaji', '로마자'], ['meaning', '뜻']].map(([k, l]) => `<button class="toggle ${v[k] ? 'on' : ''}" data-view="${k}">${l}</button>`).join('')}
        <span class="spacer"></span>
        ${list.length ? `<button class="speak" id="playAll">${ICON.play} 전체 듣기</button>` : ''}
      </div>
      <p class="small muted" style="margin:0 2px 10px">읽기나 뜻을 끄면 흐리게 가려져요. 스스로 떠올려 본 뒤 카드를 눌러 확인하세요.</p>
      <div class="phrase-list">
        ${list.length ? list.map((p, i) => `
          <article class="card phrase playcard" data-i="${i}">
            <div class="p-main">
              ${p.hear || cur === 'fav' ? `<div class="p-tags">${cur === 'fav' ? `<span class="tag">${catName(p.cat)}</span>` : ''}${p.hear ? '<span class="tag hear">듣게 될 말</span>' : ''}</div>` : ''}
              <div class="p-jp jp">${esc(p.jp)}</div>
              <div class="p-reading jp${hide(v.reading)}">${esc(p.reading)}</div>
              <div class="p-roma"${v.romaji ? '' : ' hidden'}>${esc(p.roma)}</div>
              <div class="p-ko${hide(v.meaning)}">${esc(p.ko)}</div>
              ${p.note ? `<div class="p-note${hide(v.meaning)}">${esc(p.note)}</div>` : ''}
            </div>
            <div class="p-actions">
              <button class="speak round" data-say="${esc(p.jp)}" aria-label="듣기">${ICON.speaker}</button>
              <button class="star ${favSet.has(p.jp) ? 'on' : ''}" data-fav="${esc(p.jp)}" aria-label="즐겨찾기">${ICON.star}</button>
            </div>
          </article>`).join('')
        : '<p class="muted small" style="text-align:center;margin-top:40px">즐겨찾기한 예문이 없어요.<br>예문 카드의 ☆를 눌러 모아 보세요.</p>'}
      </div>`;

    $$('#catChips .chip').forEach((b) => b.addEventListener('click', () => { stopPlayAll(); store.phraseCat = b.dataset.cat; save(); renderPhrases(); }));
    bindViewToggles(v);
    bindReveal();
    $$('[data-fav]', view).forEach((b) => b.addEventListener('click', () => {
      const jp = b.dataset.fav;
      const on = !store.favs.includes(jp);
      store.favs = on ? [...store.favs, jp] : store.favs.filter((x) => x !== jp);
      save();
      b.classList.toggle('on', on);
      $('#favCount').textContent = store.favs.length;
      toast(on ? '즐겨찾기에 추가했어요' : '즐겨찾기에서 뺐어요');
    }));
    const pa = $('#playAll');
    if (pa) pa.addEventListener('click', () => (playAll ? stopPlayAll() : startPlayAll(list.map((p) => p.jp))));
    const onChip = $('#catChips .chip.on');
    if (onChip) onChip.scrollIntoView({ inline: 'center', block: 'nearest' });
  }

  // =====================================================================
  // 기록
  // =====================================================================
  function describeKey(key) {
    const t = key[0], rest = key.slice(2);
    if (t === 'j') { const it = KANJI_ALL.find((x) => x.k === rest); return it ? it.m : ''; }
    if (t === 'v') { const w = VOCAB_ALL.find((x) => x.jp === rest); return w ? w.ko : ''; }
    const c = KANA_ALL.find((x) => x[t] === rest); return c ? c.r : '';
  }

  function renderStats() {
    setHeader('학습 기록');
    const kanaKeys = (set, sc) => KANA_ALL.filter((c) => set.includes(c.set)).map((c) => sc + ':' + c[sc]);
    const groups = [
      { name: '히라가나 기본', glyph: 'あ', keys: kanaKeys(['basic'], 'h') },
      { name: '가타카나 기본', glyph: 'ア', keys: kanaKeys(['basic'], 'k') },
      { name: '히라가나 탁음·요음', glyph: 'が', keys: kanaKeys(['daku', 'yoon'], 'h') },
      { name: '가타카나 탁음·요음', glyph: 'ガ', keys: kanaKeys(['daku', 'yoon'], 'k') },
      { name: '기초 단어', glyph: '語', keys: VOCAB_ALL.map(vkey) },
      ...KANJI_GRADES.map((g) => ({ name: `상용한자 ${g.label}`, glyph: g.items[0].k, keys: g.items.map((i) => 'j:' + i.k) })),
    ];
    const cards = groups.map((g) => {
      const l2 = g.keys.filter((k) => level(k) === 2).length;
      const l1 = g.keys.filter((k) => level(k) === 1).length;
      const n = g.keys.length;
      return `<div class="card stat-card">
        <div class="glyph">${g.glyph}</div>
        <div class="info">
          <div class="row"><span class="name">${g.name}</span><span class="spacer"></span><span class="nums"><b style="color:var(--ink)">${l2}</b> / ${n} 익힘</span></div>
          <div class="bar"><i class="b2" style="width:${(l2 / n) * 100}%"></i><i class="b1" style="width:${(l1 / n) * 100}%"></i></div>
          <div class="nums" style="margin-top:4px">학습 중 ${l1} · 처음 ${n - l1 - l2}</div>
        </div>
      </div>`;
    }).join('');

    const weak = Object.entries(store.stats)
      .filter(([, s]) => s.w > 0 && s.s < 3)
      .sort((a, b) => (b[1].w - b[1].c * 0.5) - (a[1].w - a[1].c * 0.5))
      .slice(0, 12);

    const voiceText = !hasTTS ? '이 브라우저는 음성 기능이 없어요' : jaVoice ? `일본어 음성: ${esc(jaVoice.name)}` : '일본어 음성을 찾지 못했어요. 기기 설정 > 텍스트 음성 변환에서 일본어를 설치해 주세요.';

    const hasData = Object.keys(store.stats).length > 0;
    const daysSince = store.lastBackup ? Math.floor((Date.now() - store.lastBackup) / 86400000) : null;
    const needBackup = hasData && (daysSince === null || daysSince >= 14);
    const backupText = store.lastBackup ? `마지막 백업: ${ymd(new Date(store.lastBackup))} (${daysSince === 0 ? '오늘' : `${daysSince}일 전`})` : '아직 백업한 적이 없어요.';
    const canShareFiles = !!(navigator.canShare && navigator.share && (() => { try { return navigator.canShare({ files: [new File(['{}'], 'a.json', { type: 'text/plain' })] }); } catch { return false; } })());

    view.innerHTML = `
      <div class="stack">${cards}</div>
      <div class="section-title">자주 틀리는 것</div>
      ${weak.length ? `<div class="wrong-list">${weak.map(([k, s]) => `<div class="wrong-item"><span class="g">${esc(k.slice(2))}</span><span class="r">${esc(describeKey(k))} · ${s.w}번 틀림</span></div>`).join('')}</div>`
        : '<p class="muted small" style="margin:0 2px">아직 없어요. 퀴즈를 풀면 여기에 모여요.</p>'}

      <div class="section-title">백업·복원</div>
      <div class="card stack">
        <p class="small ${needBackup ? 'warn' : 'muted'}" style="margin:0">${backupText}${needBackup ? ' 학습 기록은 이 폰에만 저장되니 가끔 백업해 두세요.' : ''}</p>
        <button class="btn secondary" id="backupBtn">${ICON.download} 백업 파일 저장</button>
        ${canShareFiles ? `<button class="btn secondary" id="shareBtn">${ICON.share} 백업 파일 다른 앱으로 보내기</button>` : ''}
        <button class="btn ghost" id="restoreBtn">${ICON.upload} 백업 파일 불러오기</button>
        <input type="file" id="restoreFile" accept=".json,application/json,text/plain" hidden>
        <p class="small muted" style="margin:0">퀴즈 기록, 즐겨찾기, 설정이 모두 들어 있어요. 저장한 파일은 다운로드 폴더에 생겨요. Google 드라이브나 카카오톡 "나에게 보내기"에 올려 두면 폰을 바꿔도 불러올 수 있어요.</p>
      </div>

      <div class="section-title">발음 설정</div>
      <div class="card stack">
        <div class="slider-row">
          <span class="small" style="font-weight:700">속도</span>
          <input type="range" id="rate" min="0.5" max="1.2" step="0.05" value="${store.settings.rate}">
          <span class="small muted" id="rateVal" style="width:38px;text-align:right">${store.settings.rate.toFixed(2)}</span>
        </div>
        <button class="btn secondary" data-say="こんにちは。にほんごを べんきょうしましょう。">${ICON.speaker} 음성 테스트</button>
        <p class="small muted" style="margin:8px 0 0">${voiceText}</p>
      </div>
      <div class="section-title">기타</div>
      <div class="card stack">
        <p class="small muted" style="margin:0">퀴즈에서 연속 3번 맞히면 "익힘"으로 표시돼요. 틀린 것은 다음 퀴즈에 더 자주 나와요.</p>
        <button class="btn ghost" id="resetBtn" style="color:var(--bad)">학습 기록 초기화</button>
      </div>
      <p class="small muted" style="text-align:center;margin-top:18px">버전 ${APP_VERSION}</p>`;

    $('#rate').addEventListener('input', (e) => { store.settings.rate = +e.target.value; $('#rateVal').textContent = store.settings.rate.toFixed(2); });
    $('#rate').addEventListener('change', save);
    $('#resetBtn').addEventListener('click', () => {
      if (confirm('모든 학습 기록을 지울까요? 되돌릴 수 없어요.')) { store.stats = {}; save(); renderStats(); toast('학습 기록을 초기화했어요'); }
    });
    $('#backupBtn').addEventListener('click', () => {
      const { blob, name } = makeBackup();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      markBackedUp();
      toast('백업 파일을 저장했어요 (다운로드 폴더)');
    });
    const sb = $('#shareBtn');
    if (sb) sb.addEventListener('click', async () => {
      const { blob, name } = makeBackup();
      try {
        await navigator.share({ files: [new File([blob], name, { type: 'text/plain' })], title: '일본어 공부 백업' });
        markBackedUp();
      } catch (e) { if (e && e.name !== 'AbortError') toast('보내기에 실패했어요. "백업 파일 저장"을 써 주세요'); }
    });
    $('#restoreBtn').addEventListener('click', () => $('#restoreFile').click());
    $('#restoreFile').addEventListener('change', (e) => {
      const f = e.target.files[0];
      if (f) restoreBackup(f);
      e.target.value = '';
    });
  }

  function makeBackup() {
    const data = { app: 'nihongo', version: APP_VERSION, exportedAt: new Date().toISOString(), store: { ...store, lastBackup: Date.now() } };
    return { blob: new Blob([JSON.stringify(data)], { type: 'text/plain' }), name: `nihongo-backup-${ymd(new Date())}.json` };
  }
  function markBackedUp() { store.lastBackup = Date.now(); save(); renderStats(); }
  function restoreBackup(file) {
    const reader = new FileReader();
    reader.onload = () => {
      let data;
      try { data = JSON.parse(reader.result); } catch { toast('백업 파일을 읽을 수 없어요'); return; }
      if (!data || data.app !== 'nihongo' || !isObj(data.store) || !isObj(data.store.stats)) { toast('이 앱의 백업 파일이 아니에요'); return; }
      const when = data.exportedAt ? ymd(new Date(data.exportedAt)) : '알 수 없는 날짜';
      if (!confirm(`${when}에 만든 백업으로 바꿀까요?\n지금 이 폰의 학습 기록은 백업 내용으로 덮어써져요.`)) return;
      mergeInto(store, data.store);
      save();
      toast('백업을 불러왔어요');
      renderStats();
    };
    reader.readAsText(file);
  }

  // ---------- start ----------
  window.addEventListener('hashchange', () => { navigated = true; router(); });
  if (!location.hash) location.replace('#/kana');
  router();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  // 개발 확인용
  window.__nihongo = { toRomaji, KANA_ALL, HW, KW, ALL_PHRASES, VOCAB_ALL, wordsFor };
})();
