/* Mahfuzat UI. Pure logic lives in logic.js (words), tekrar.js (review), sync.js (gist), lookup.js (dictionary). */
(function () {
  'use strict';

  const L = window.VocabLogic, LK = window.VocabLookup, SY = window.VocabSync, TK = window.Tekrar, BL = window.Bilet;
  const KEY = 'lexis.v1', SYNC_KEY = 'mahfuzat.sync';
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ARAB = /[؀-ۿﭐ-﷿ﹰ-﻿]/;

  /* ---------- words on screen, Turkish first ---------- */

  const TX = {
    tr: {
      ekle: 'Ekle', calis: 'Çalış', liste: 'Liste', kelime: 'Kelime', vecize: 'Vecize', kelimeler: 'Kelimeler', vecizeler: 'Vecizeler',
      turkcesi: 'Türkçesi', anlami: 'Anlamı', ornek: 'Örnek', risaleOrnek: 'Risale örnekleri', kaydet: 'Kaydet', vecizeMetni: 'Vecize',
      kitap: 'Kitap', sayfa: 'Sayfa', filtre: 'Süz', ipucu: 'İpucu', ayarlar: 'Ayarlar', ara: 'Ara', vazgec: 'Vazgeç', duzenle: 'Düzenle',
      uykuDualari: 'Uyku duaları', dil: 'Dil', senkron: 'Senkron', yedekDis: 'Yedeği dışa aktar', yedekIc: 'Yedeği içe aktar',
      ekranSifre: 'Ekran Süresi şifresi', kapat: 'Kapat', senkronKapat: 'Senkronu kapat', sifre: 'Şifre', tamam: 'Tamam', sil: 'Sil',
      goster: 'Göster', zor: 'Zor', kolay: 'Kolay', gizle: 'Kelimeleri gizle', tumu: 'Tümü', ogrenildi: 'Öğrenildi', ogrenilmedi: 'Öğrenilmedi',
      tumAnlamlar: 'Tüm anlamlar', bugunTamam: 'Bugünlük tamam', bilet: 'Bilet', biletYok: 'Bugün bilet kalmadı', dk: 'dk', devam: 'Devam et', bos: 'Henüz bir şey yok', enYeni: 'En yeni', enEski: 'En eski',
      kitabaGore: 'Kitaba göre', gecenler: 'Geçenler', ilgili: 'İlgili', sonraki: 'Sonraki', onceki: 'Önceki', bitir: 'Bitir', kez: 'kez', kaydedildi: 'Kaydedildi', bulunamadi: 'Bulunamadı',
      acik: 'Açık', kapali: 'Kapalı', dilAdi: 'Türkçe', eklendi: 'Eklendi', yukleniyor: '…',
      silinsin: (x) => '“' + x + '” silinsin mi?', demek: (x) => '“' + x + '” mi?', kartSay: (n) => n + ' kart', sonYedek: (d) => 'Son yedek: ' + d,
      yedekYok: 'Henüz yedek alınmadı', ice: (a, s) => a + ' eklendi, ' + s + ' zaten vardı', okunamadi: 'Dosya okunamadı',
      syncKapali: 'Kapalı. Her şey bu telefonda.', syncAcik: (d) => 'Açık. Son senkron ' + d + '.', syncBekle: 'Açık. İlk senkron bekleniyor.',
      syncSurer: 'Senkron sürüyor…', tokenYanlis: 'Bu bir GitHub token’ı gibi durmuyor (ghp_ ya da github_pat_ ile başlar).',
      gh401: 'GitHub token’ı kabul etmedi. Yenisini yapıştır.', gh403: 'Token gist kullanamıyor. “gist” kutusu işaretli bir token yap.',
      ghRate: 'GitHub meşgul, birazdan yeniden denenecek.', ghNet: 'GitHub’a ulaşılamadı, yeniden denenecek.', cevrimdisi: 'Çevrimdışı. Bağlanınca senkron olur.',
      sure: { kafirun: 'Kâfirûn', felakNas: 'Felak, Nâs', ihlas: 'İhlâs, Fâtiha', kursi: 'Âyetü’l-Kürsî', tesbihat: 'Tesbihat', dua: 'Uyku duası' },
      felak: 'Felak', nas: 'Nâs', ihlas3: 'İhlâs', fatiha: 'Fâtiha',
      duaTr: 'Allah’ım! Nefsimi sana teslim ettim, yüzümü sana döndürdüm, işimi sana havale ettim, sırtımı sana dayadım; rahmetini umarak ve azabından korkarak. Senden kaçıp sığınılacak ve kurtulunacak yer ancak sensin. İndirdiğin kitaba ve gönderdiğin peygambere iman ettim.',
      duaKaynak: 'Hz. Berâ · Buhârî, Müslim', tes: [['Sübhânallah', 33], ['Elhamdülillah', 33], ['Allâhu ekber', 34]]
    },
    en: {
      ekle: 'Add', calis: 'Study', liste: 'List', kelime: 'Word', vecize: 'Vecize', kelimeler: 'Words', vecizeler: 'Vecizeler',
      turkcesi: 'Turkish', anlami: 'Meaning', ornek: 'Example', risaleOrnek: 'Risale examples', kaydet: 'Save', vecizeMetni: 'Vecize',
      kitap: 'Book', sayfa: 'Page', filtre: 'Filter', ipucu: 'Hint', ayarlar: 'Settings', ara: 'Search', vazgec: 'Cancel', duzenle: 'Edit',
      uykuDualari: 'Bedtime prayers', dil: 'Language', senkron: 'Sync', yedekDis: 'Export backup', yedekIc: 'Import backup',
      ekranSifre: 'Screen Time passcode', kapat: 'Close', senkronKapat: 'Turn sync off', sifre: 'Passcode', tamam: 'Done', sil: 'Delete',
      goster: 'Show', zor: 'Hard', kolay: 'Easy', gizle: 'Hide the words', tumu: 'All', ogrenildi: 'Learned', ogrenilmedi: 'Not learned',
      tumAnlamlar: 'All meanings', bugunTamam: 'Done for today', bilet: 'Ticket', biletYok: 'No tickets left today', dk: 'min', devam: 'Keep going', bos: 'Nothing here yet', enYeni: 'Newest', enEski: 'Oldest',
      kitabaGore: 'By book', gecenler: 'Matches', ilgili: 'Related', sonraki: 'Next', onceki: 'Previous', bitir: 'Finish', kez: 'times', kaydedildi: 'Saved', bulunamadi: 'No matches',
      acik: 'On', kapali: 'Off', dilAdi: 'English', eklendi: 'Added', yukleniyor: '…',
      silinsin: (x) => 'Delete “' + x + '”?', demek: (x) => 'Did you mean “' + x + '”?', kartSay: (n) => n + ' cards', sonYedek: (d) => 'Last backup: ' + d,
      yedekYok: 'No backup yet', ice: (a, s) => a + ' added, ' + s + ' already here', okunamadi: 'Could not read that file',
      syncKapali: 'Off. Everything stays on this phone.', syncAcik: (d) => 'On. Last sync ' + d + '.', syncBekle: 'On. Waiting for the first sync.',
      syncSurer: 'Syncing…', tokenYanlis: 'That does not look like a GitHub token (it starts with ghp_ or github_pat_).',
      gh401: 'GitHub did not accept the token. Paste a new one.', gh403: 'The token cannot use gists. Make one with the “gist” box ticked.',
      ghRate: 'GitHub is busy. Will retry shortly.', ghNet: 'Could not reach GitHub. Will retry.', cevrimdisi: 'Offline. Will sync when back online.',
      sure: { kafirun: 'Al-Kafirun', felakNas: 'Al-Falaq, An-Nas', ihlas: 'Al-Ikhlas, Al-Fatiha', kursi: 'Ayat al-Kursi', tesbihat: 'Tasbihat', dua: 'Bedtime dua' },
      felak: 'Al-Falaq', nas: 'An-Nas', ihlas3: 'Al-Ikhlas', fatiha: 'Al-Fatiha',
      duaTr: 'O Allah! I have submitted myself to You, turned my face to You, entrusted my affairs to You and relied on You, hoping for Your mercy and fearing Your punishment. There is no refuge and no escape from You except to You. I believe in the Book You revealed and the Prophet You sent.',
      duaKaynak: 'Al-Bara · Bukhari, Muslim', tes: [['Subhanallah', 33], ['Alhamdulillah', 33], ['Allahu akbar', 34]]
    }
  };
  const t = (k) => { const d = TX[state.lang] || TX.tr; return d[k] != null ? d[k] : TX.tr[k]; };

  /* ---------- state ---------- */

  function defaults() {
    return {
      words: [], activity: [], lastExportAt: null, wordsAtLastExport: 0,
      prog: {}, vz: [], hidden: {}, bilet: [], bp: null,
      lang: 'tr', filter: 'all', seg: 'k', listSeg: 'k', sortK: 'new', sortV: 'new', risale: true,
      today: { day: '', n: 0 }, pin: ''
    };
  }
  const state = (function () {
    try { const raw = localStorage.getItem(KEY); if (raw) return Object.assign(defaults(), JSON.parse(raw)); } catch (e) { /* defaults */ }
    return defaults();
  }());
  ['goal', 'listOrder', 'studyMode', 'unlearnedOnly'].forEach((k) => { delete state[k]; });

  let changes = 0;
  function saveLocal() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* full */ } }
  function save() { changes++; saveLocal(); scheduleSync(); }
  function markActive() { state.activity = L.recordActivity(state.activity, new Date()); }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  function today() {
    const k = L.dayKey(new Date());
    if (!state.today || state.today.day !== k) state.today = { day: k, n: 0 };
    return state.today;
  }

  /* ---------- data from the Risale-i Nur Kütüphanesi ---------- */

  const DATA = { vec: [], uyku: null, sayfa: null, en: null };
  const loading = {};
  function getJSON(name) {
    if (!loading[name]) loading[name] = fetch(name).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .catch((e) => (EXTRA[name] ? extraFile(name).then((r) => r.json()) : Promise.reject(e)))
      .catch((e) => { delete loading[name]; throw e; });
    return loading[name];
  }

  /* The Risale page texts, the English Risale sentences and the Souvenir font are not on the public site.
     They live in Ali's own secret gist, found with the sync token, downloaded once and kept for offline use. */
  const EXTRA = {
    'sayfa.json': 'mahfuzat-sayfa.json', 'en-cumle.json': 'mahfuzat-en-cumle.json',
    'souvenir.woff2': 'mahfuzat-souvenir.woff2.b64', 'souvenir-b.woff2': 'mahfuzat-souvenir-b.woff2.b64'
  };
  const XCACHE = 'mahfuzat-metin';
  let extraUrls = null;
  function findExtra() {
    if (extraUrls) return extraUrls;
    if (!sync.token) return Promise.reject(new Error('no token'));
    const h = { Authorization: 'Bearer ' + sync.token, Accept: 'application/vnd.github+json' };
    extraUrls = (async () => {
      for (let page = 1; page <= 10; page++) {
        const r = await fetch('https://api.github.com/gists?per_page=100&page=' + page, { headers: h, cache: 'no-store' });
        if (!r.ok) throw new Error(r.status);
        const list = await r.json();
        const g = list.find((x) => x.files && x.files['mahfuzat-sayfa.json']);
        if (g) { const out = {}; Object.keys(g.files).forEach((f) => { out[f] = g.files[f].raw_url; }); return out; }
        if (list.length < 100) break;
      }
      throw new Error('not found');
    })().catch((e) => { extraUrls = null; throw e; });
    return extraUrls;
  }
  async function extraFile(name) {
    const c = window.caches ? await caches.open(XCACHE) : null;
    const key = 'metin/' + name;
    const hit = c && await c.match(key);
    if (hit) return hit;
    const u = (await findExtra())[EXTRA[name]];
    if (!u) throw new Error('missing');
    const r = await fetch(u);
    if (!r.ok) throw new Error(r.status);
    if (c) await c.put(key, r.clone());
    return r;
  }
  function loadSouvenir() {
    if (!window.FontFace || !document.fonts) return;
    document.fonts.load('16px Souv').catch(() => []).then(() => {
      const faces = [];
      document.fonts.forEach((f) => { if (f.family.replace(/["']/g, '') === 'Souv') faces.push(f); });
      if (faces.some((f) => f.status === 'loaded')) return;   // the font file is on this site already
      [['souvenir.woff2', '400'], ['souvenir-b.woff2', '700']].forEach((x) => {
        extraFile(x[0]).then((r) => r.text()).then((b64) => {
          const bin = Uint8Array.from(atob(b64.trim()), (ch) => ch.charCodeAt(0));
          const face = new FontFace('Souv', bin.buffer, { weight: x[1], display: 'swap' });
          return face.load().then(() => document.fonts.add(face));
        }).catch(() => {});
      });
    });
  }

  function vecizeList() {
    const out = [];
    DATA.vec.forEach((v, i) => { if (!state.hidden[v.id]) out.push({ id: v.id, kind: 'v', t: v.t, k: v.k, s: v.s, en: v.en, order: i, tags: v.tags, known: true }); });
    state.vz.forEach((v) => { if (!v.deleted) out.push({ id: v.id, kind: 'v', t: v.t, k: v.k || '', s: v.s || '', createdAt: v.createdAt, user: true }); });
    return out;
  }
  const wordById = (id) => state.words.find((w) => w.id === id) || null;
  const vecById = (id) => vecizeList().find((v) => v.id === id) || null;
  const src = (v) => [v.k, v.s].filter((x) => x !== '' && x != null).join(' · ');

  // English Risale sentences for a word: [{ t, b (book), p (page) }]
  const sentCache = {};
  function risaleSentences(word, max) {
    if (!DATA.en || !word) return [];
    const key = word.toLowerCase();
    if (!sentCache[key]) {
      const re = TK.forms(word), hits = [];
      if (re) {
        for (let i = 0; i < DATA.en.s.length && hits.length < 40; i++) {
          const s = DATA.en.s[i];
          if (re.test(s[0])) hits.push({ t: s[0], b: DATA.en.b[s[1]], p: s[2] });
        }
      }
      hits.sort((a, b) => (a.t.length > 190) - (b.t.length > 190));
      sentCache[key] = hits;
    }
    return sentCache[key].slice(0, max || 5);
  }
  function hlWord(text, word, cloze) {
    const re = TK.forms(word);
    let html = esc(text);
    if (!re) return html;
    const g = new RegExp(re.source, 'gi');
    let first = true;
    return html.replace(g, (m) => {
      if (cloze) {
        if (!first) return m;
        first = false;
        return '<span style="white-space:nowrap">' + esc(m[0]) + '<span class="gap" style="width:' + Math.max(1.2, (m.length - 1) * 0.42) + 'em"></span></span>';
      }
      return '<span class="hl">' + m + '</span>';
    });
  }

  // Vecize text -> HTML: Arabic runs in the Arabic face, line breaks kept.
  function vzHtml(text) {
    return esc(text).replace(/[؀-ۿﭐ-﷿ﹰ-﻿][؀-ۿﭐ-﷿ﹰ-﻿\s﴾﴿]*/g, (m) => '<span class="ar">' + m.trim() + '</span> ').replace(/\n/g, '<br>');
  }
  // First `shown` words visible, the rest as first letter + a dotted gap. Arabic words stay visible.
  function initials(text, shown) {
    let n = 0;
    return text.split(/(\s+)/).map((tok) => {
      if (!tok.trim()) return tok.indexOf('\n') !== -1 ? '<br>' : ' ';
      if (ARAB.test(tok)) return '<span class="ar">' + esc(tok) + '</span>';
      n++;
      if (n <= shown) return esc(tok);
      const m = tok.match(/^([("“‘«]*)(.+?)([,.;:!?"”’»)]*)$/);
      const pre = m ? m[1] : '', core = m ? m[2] : tok, post = m ? m[3] : '';
      return '<span style="white-space:nowrap">' + esc(pre) + '<span class="m">' + esc(core[0]) + '</span><span class="gap" style="width:' + Math.max(1, core.length - 1) * 0.36 + 'em"></span>' + esc(post) + '</span>';
    }).join('');
  }
  const wordCount = (text) => text.split(/\s+/).filter((w) => w && !ARAB.test(w)).length;
  const vzSize = (text) => (text.length > 260 ? ' xl' : text.length > 140 ? ' l' : '');

  /* ---------- small helpers ---------- */

  let toastTimer = null;
  function toast(text) {
    const el = $('toast');
    el.textContent = text; el.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('on'), 1800);
  }
  const fmtDate = (ts) => new Date(ts).toLocaleDateString(state.lang === 'en' ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  const ic = (name) => '<svg class="i"><use href="#i-' + name + '"/></svg>';

  // Small menu next to a button: items [{ label, on, red, run }]
  function menu(anchor, items) {
    const m = $('menu');
    m.innerHTML = '';
    items.forEach((it) => {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'menuitem');
      if (it.red) b.className = 'red';
      b.innerHTML = '<span>' + esc(it.label) + '</span>' + (it.on ? ic('check') : '');
      b.addEventListener('click', (e) => { e.stopPropagation(); closeMenu(); it.run(); });
      m.appendChild(b);
    });
    m.hidden = false;
    const r = anchor.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight;
    let left = Math.min(Math.max(12, r.left), innerWidth - w - 12);
    if (r.left > innerWidth / 2) left = Math.max(12, r.right - w);
    let top = r.bottom + 6;
    if (top + h > innerHeight - 12) top = Math.max(12, r.top - h - 6);
    m.style.left = left + 'px'; m.style.top = top + 'px';
  }
  function closeMenu() { $('menu').hidden = true; }
  document.addEventListener('click', (e) => { if (!$('menu').hidden && !e.target.closest('#menu')) closeMenu(); }, true);

  let confirmCb = null;
  function confirmAction(text, cb) { confirmCb = cb; $('confirm-text').textContent = text; $('confirm-dialog').showModal(); }
  $('confirm-ok').addEventListener('click', () => { const cb = confirmCb; confirmCb = null; $('confirm-dialog').close(); if (cb) cb(); });
  document.querySelectorAll('dialog').forEach((d) => {
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    d.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => d.close()));
  });

  /* ---------- language & colour ---------- */

  function applyLang() {
    document.documentElement.lang = state.lang === 'en' ? 'en' : 'tr';
    document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
    document.querySelectorAll('[data-tp]').forEach((el) => { el.placeholder = t(el.dataset.tp); });
    document.querySelectorAll('[data-ta]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.ta)); });
    $('e-word').setAttribute('aria-label', t('kelime'));
  }

  /* ---------- tabs & pages ---------- */

  let tab = 'calis';
  function showTab(name) {
    tab = name;
    closeAllPages();
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('on', v.id === 'v-' + name));
    document.querySelectorAll('.cap button').forEach((b) => {
      if (b.dataset.tab === name) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    if (name !== 'liste') endSearch();
    if (name === 'calis') { if (!cur) nextCard(); else renderCard(); }
    if (name === 'liste') renderList();
    if (name === 'ekle') renderEkle();
    window.scrollTo(0, 0);
  }
  document.querySelectorAll('.cap button').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.tab === tab && pages.length) { closeAllPages(); if (tab === 'liste') renderList(); return; }
    showTab(b.dataset.tab);
  }));

  const pages = [];
  function backLabel() { return t(tab === 'calis' ? 'calis' : tab === 'ekle' ? 'ekle' : 'liste'); }
  function openPage(id) {
    const p = $(id);
    pages.filter((x) => x !== id).forEach((x) => { $(x).hidden = true; });
    if (pages.indexOf(id) === -1) pages.push(id);
    p.querySelectorAll('[data-back] span').forEach((s) => { if (!s.id) s.textContent = backLabel(); });
    p.hidden = false; p.scrollTop = 0;
    document.body.classList.toggle('reading', id === 'p-oku');
  }
  function closePage() {
    const id = pages.pop();
    if (id) $(id).hidden = true;
    const prev = pages[pages.length - 1];
    if (prev) $(prev).hidden = false;
    document.body.classList.toggle('reading', prev === 'p-oku');
    if (tab === 'liste') renderList();
    if (tab === 'calis') renderCard();
  }
  function closeAllPages() { while (pages.length) $(pages.pop()).hidden = true; document.body.classList.remove('reading'); }
  document.querySelectorAll('[data-back]').forEach((b) => b.addEventListener('click', closePage));

  /* ============ Çalış ============ */

  let cur = null;        // { id, kind, type, stage: 'full' | 'q' | 'a', hints, sent, blank }
  let ahead = false;     // "Devam et": keep going with cards that are not due yet
  let lastText = '';
  let remaining = 0;
  // Cards shown so far, for ‹ ›: { c: card, graded, before, after }. skipped: passed with › and not graded yet.
  let hist = [], hpos = -1;
  const skipped = new Set();
  function resetHist() { hist = []; hpos = -1; skipped.clear(); }

  function studyItems() {
    const f = state.filter;
    const words = f === 'v' ? [] : state.words.filter((w) => !w.learned).map((w) => ({ id: w.id, kind: 'k', createdAt: w.createdAt, word: w.word, tr: w.tr }));
    const vec = f === 'k' ? [] : vecizeList();
    return words.concat(vec);
  }
  const textOf = (id) => { const w = wordById(id); if (w) return w.word; const v = vecById(id); return v ? v.t.slice(0, 40) : ''; };

  function nextCard() {
    const items = studyItems();
    const order = TK.queue(items, state.prog, Date.now(), { ahead: ahead });
    remaining = order.length;
    let left = order.filter((x) => !skipped.has(x));
    if (!left.length && skipped.size) { skipped.clear(); left = order; }
    const id = TK.pickNext(left, lastText, textOf);
    if (!id) { cur = null; renderCard(); return; }
    const it = items.find((x) => x.id === id);
    const p = state.prog[id];
    const sents = it.kind === 'k' ? risaleSentences(it.word, 12) : [];
    const type = TK.cardType(it, p, Math.random, { hasSentence: sents.length > 0 });
    const pool = sents.map((x, i) => i).filter((i) => !p || i !== p.si);
    const si = pool.length ? pool[Math.floor(Math.random() * pool.length)] : sents.length ? 0 : -1;
    cur = {
      id, kind: it.kind, type, hints: 0, si,
      stage: type === 'new' ? 'full' : 'q',
      sent: si >= 0 ? sents[si] : null,
      blank: type === 'bos' ? TK.keyWord(it.t) : -1
    };
    hist = hist.slice(0, hpos + 1);
    hist.push({ c: cur, graded: false });
    if (hist.length > 50) hist.shift();
    hpos = hist.length - 1;
    renderCard();
  }

  const stillThere = (c) => (c.kind === 'k' ? wordById(c.id) : vecById(c.id));
  function goPrev() {
    let i = cur ? hpos - 1 : hist.length - 1;
    while (i >= 0 && !stillThere(hist[i].c)) i--;
    if (i < 0) return;
    hpos = i; cur = hist[i].c; renderCard();
  }
  function goNext() {
    if (!cur) return;
    let i = hpos + 1;
    while (i < hist.length && !stillThere(hist[i].c)) i++;
    if (i < hist.length) { hpos = i; cur = hist[i].c; renderCard(); return; }
    if (!hist[hpos] || !hist[hpos].graded) skipped.add(cur.id);
    lastText = textOf(cur.id);
    nextCard();
  }

  function setButtons(html) { $('btns').innerHTML = html; }
  const B = (act, label, primary) => '<button type="button" class="b' + (primary ? ' p' : '') + '" data-act="' + act + '">' + esc(label) + '</button>';

  function renderBar() {
    const done = today().n;
    $('bar').style.width = (done + remaining ? Math.round(done / (done + remaining) * 100) : 100) + '%';
    $('filter-now').textContent = state.filter === 'all' ? '' : t(state.filter === 'v' ? 'vecize' : 'kelime');
    if (!bmode) return;
    if (!bmode.left && !bmode.done) { $('filter-now').textContent = t('biletYok'); return; }
    const n = Math.min(bmode.n, BL.RULES.cards);
    $('bar').style.width = Math.round(n / BL.RULES.cards * 100) + '%';
    $('filter-now').textContent = t('bilet') + ' ' + n + '/' + BL.RULES.cards;
  }

  function renderCard() {
    if (tab !== 'calis') return;
    renderBar();
    $('prev-btn').disabled = cur ? hpos <= 0 : !hist.length;
    $('next-btn').disabled = !cur;
    const card = $('card'), hint = $('hint');
    card.className = 'cd';
    hint.hidden = true;
    if (bmode && bmode.done) {
      const left = Math.max(1, Math.ceil((bmode.done.until - Date.now()) / 6e4));
      card.classList.add('center');
      card.innerHTML = '<div class="done-mark">' + ic('check') + '</div><div class="done">' + left + ' ' + esc(t('dk')) + '</div>';
      setButtons(B('bgo', APPNAME[bmode.app], true));
      return;
    }
    if (!cur) {
      card.classList.add('center');
      card.innerHTML = '<div class="done-mark">' + ic('check') + '</div><div class="done">' + esc(t('bugunTamam')) + '</div>';
      setButtons(studyItems().length ? B('ahead', t('devam')) : '');
      return;
    }
    const k = cur.kind === 'k' ? wordById(cur.id) : vecById(cur.id);
    if (!k) { cur = null; nextCard(); return; }
    if (cur.kind === 'k') renderWord(card, k); else renderVecize(card, k, hint);
    card.scrollTop = 0;
  }

  function sentenceHtml(w, cloze) {
    if (cur.sent) return '<p class="sent ser">' + hlWord(cur.sent.t, w.word, cloze) + '</p><div class="src">' + esc(cur.sent.b + ' · ' + cur.sent.p) + '</div>';
    if (w.example && !cloze) return '<p class="sent ser">' + hlWord(w.example, w.word) + '</p>';
    return '';
  }

  function renderWord(card, w) {
    const a = cur.stage === 'a';
    const dots = '<button type="button" class="icon" data-act="wmenu" aria-label="…">' + ic('dots') + '</button>';
    let h = '';
    if (cur.type === 'en') {
      if (!a) { card.classList.add('center'); h = '<div class="big">' + esc(w.word) + '</div>'; }
      else {
        h = '<div class="head"><div class="big">' + esc(w.word) + '</div>' + dots + '</div>' +
          (w.tr ? '<div class="tr">' + esc(w.tr) + '</div>' : '') + (w.meaning ? '<div class="mean">' + esc(w.meaning) + '</div>' : '') + sentenceHtml(w);
      }
    } else if (cur.type === 'tr') {
      if (!a) { card.classList.add('center'); h = '<div class="big">' + esc(w.tr) + '</div>'; }
      else h = '<div class="head"><span class="tr top">' + esc(w.tr) + '</span>' + dots + '</div><div class="big" style="margin-top:16px">' + esc(w.word) + '</div>' + sentenceHtml(w);
    } else { // cloze
      h = '<div class="head"><span class="tr top">' + esc(w.tr || w.meaning || '') + '</span>' + (a ? dots : '') + '</div>' + sentenceHtml(w, !a);
    }
    card.innerHTML = h;
    setButtons(a ? B('zor', t('zor')) + B('kolay', t('kolay'), true) : B('show', t('goster')));
  }

  function renderVecize(card, v, hint) {
    const a = cur.stage === 'a';
    const source = '<button type="button" class="src" data-act="read">' + esc(src(v)) + '</button>';
    const size = vzSize(v.t);
    let h = '';
    const ty = cur.type;
    if (cur.stage === 'full') {
      h = source + '<p class="vz ser' + size + '">' + vzHtml(v.t) + '</p>';
      setButtons(B('hide', t('gizle'), true));
    } else if (ty === 'new' || ty === 'bas') {
      const base = ty === 'new' ? 1 : Math.min(3, Math.max(1, wordCount(v.t) - 2));
      h = source + '<p class="vz ser' + size + '">' + (a ? vzHtml(v.t) : initials(v.t, base + cur.hints)) + '</p>';
      hint.hidden = a || base + cur.hints >= wordCount(v.t);
    } else if (ty === 'bos') {
      const words = v.t.split(/(\s+)/);
      let n = -1;
      const body = words.map((tok) => {
        if (!tok.trim()) return tok.indexOf('\n') !== -1 ? '<br>' : ' ';
        n++;
        if (n !== cur.blank * 1) return ARAB.test(tok) ? '<span class="ar">' + esc(tok) + '</span>' : esc(tok);
        const m = tok.match(/^([("“‘«]*)(.+?)([,.;:!?"”’»)]*)$/);
        const pre = m ? m[1] : '', core = m ? m[2] : tok, post = m ? m[3] : '';
        if (a) return esc(pre) + '<span class="hl">' + esc(core) + '</span>' + esc(post);
        const open = core.slice(0, cur.hints);
        return '<span style="white-space:nowrap">' + esc(pre) + esc(open) + '<span class="gap" style="width:' + Math.max(1.2, (core.length - open.length) * 0.45) + 'em"></span>' + esc(post) + '</span>';
      }).join('');
      h = source + '<p class="vz ser' + size + '">' + body + '</p>';
      hint.hidden = a;
    } else if (ty === 'kaynak') {
      h = (a ? '<button type="button" class="src big-src" data-act="read">' + esc(src(v)) + '</button>'
        : '<span class="src"><span class="gap" style="width:7em"></span> · <span class="gap" style="width:2em"></span></span>') +
        '<p class="vz ser' + size + '">' + vzHtml(v.t) + '</p>';
    } else if (ty === 'kitap') {
      h = '<div class="src big-src">' + esc(src(v)) + '</div><div class="chips">' + (v.tags || []).map((x) => '<span class="chip">' + esc(x) + '</span>').join('') + '</div>' +
        (a ? '<p class="vz ser' + size + '">' + vzHtml(v.t) + '</p>' : cur.hints ? '<p class="vz ser' + size + '">' + initials(v.t, cur.hints) + '</p>' : '');
      hint.hidden = a;
    }
    card.innerHTML = h;
    if (cur.stage !== 'full') setButtons(a ? B('zor', t('zor')) + B('kolay', t('kolay'), true) : B('show', t('goster')));
  }

  function grade(good) {
    if (!cur) return;
    const e = hist[hpos] && hist[hpos].c === cur ? hist[hpos] : { c: cur };
    const now = state.prog[cur.id];
    const again = e.graded && now && e.after && now.last === e.after.last;   // he went back and changed his answer
    const before = again ? e.before : now;
    state.prog[cur.id] = TK.grade(before, good, Date.now(), { quick: cur.kind === 'v' && cur.id[0] === 'r', ty: cur.type, si: cur.si >= 0 ? cur.si : undefined });
    if (!again) today().n++;
    Object.assign(e, { graded: true, before, after: state.prog[cur.id] });
    skipped.delete(cur.id);
    lastText = textOf(cur.id);
    markActive();
    const ticket = !again && biletCount();
    save();
    if (ticket) { renderCard(); biletGo(); return; }
    if (hpos < hist.length - 1) goNext(); else nextCard();
  }

  /* ============ Bilet (bilet.js): Instagram / YouTube after 5 cards ============ */
  // bmode: { app, n, left, done } while Mahfuzat was opened by the "Mahfuzat Instagram/YouTube" shortcut (?from=…).
  let bmode = null;
  const APPNAME = { instagram: 'Instagram', youtube: 'YouTube' };
  function biletStart(app) {
    const now = Date.now();
    state.bilet = BL.merge(state.bilet, [], now);
    const st = BL.status(state.bilet, now);
    if (!st.active && !st.left && st.night) { bmode = null; openUyku(); return; }
    const bp = state.bp && state.bp.app === app && now - state.bp.at < 30 * 6e4 ? state.bp.n : 0;   // cards already done toward this ticket
    bmode = { app, n: st.active ? BL.RULES.cards : bp, left: st.left, done: st.active };
    ahead = true;
    showTab('calis');
    if (bmode.done) { renderCard(); biletGo(); } else if (!cur) nextCard(); else renderCard();
  }
  // One more card answered in bilet mode; returns the new ticket after the 5th.
  function biletCount() {
    if (!bmode || bmode.done || !bmode.left) return null;
    const now = Date.now();
    bmode.n++;
    state.bp = { n: bmode.n, at: now, app: bmode.app };
    if (bmode.n < BL.RULES.cards) return null;
    const tk = BL.grant(now);
    state.bilet = BL.merge(state.bilet, [tk], now);
    state.bp = null;
    bmode.done = tk;
    return tk;
  }
  // Hand the ticket to Shortcuts ("Mahfuzat Bilet" writes its minutes), which then opens the app again.
  function biletGo() {
    const now = Date.now();
    if (!bmode) return;
    if (bmode.done && bmode.done.until <= now) { biletStart(bmode.app); return; }
    if (bmode.done) location.href = BL.shortcutURL(bmode.done, now, bmode.app);
  }

  $('v-calis').addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const act = b.dataset.act;
    if (act === 'show') { cur.stage = 'a'; renderCard(); }
    else if (act === 'hide') { cur.stage = 'q'; renderCard(); }
    else if (act === 'bgo') biletGo();
    else if (act === 'zor') grade(false);
    else if (act === 'kolay') grade(true);
    else if (act === 'ahead') { ahead = true; nextCard(); }
    else if (act === 'read') openReader(cur.id);
    else if (act === 'wmenu') wordMenu(b, wordById(cur.id));
  });
  $('hint').addEventListener('click', () => { if (cur) { cur.hints++; renderCard(); } });
  $('filter-btn').addEventListener('click', (e) => {
    menu(e.currentTarget, [['all', 'tumu'], ['v', 'vecize'], ['k', 'kelime']].map((o) => ({
      label: t(o[1]), on: state.filter === o[0],
      run: () => { state.filter = o[0]; saveLocal(); ahead = false; cur = null; resetHist(); nextCard(); }
    })));
  });
  document.addEventListener('keydown', (e) => {
    if (tab !== 'calis' || pages.length || document.querySelector('dialog[open]') || !$('uyku').hidden || !cur) return;
    if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); const b = $('btns').querySelector('[data-act="show"],[data-act="hide"]'); if (b) b.click(); }
    if (cur.stage === 'a' && e.key === '1') grade(false);
    if (cur.stage === 'a' && e.key === '2') grade(true);
    if (e.key === 'ArrowLeft') goPrev();
    if (e.key === 'ArrowRight') goNext();
  });
  $('prev-btn').addEventListener('click', goPrev);
  $('next-btn').addEventListener('click', goNext);
  // Swipe the card: left = next, right = previous.
  let swipe = null, swiped = false;
  $('card').addEventListener('pointerdown', (e) => {
    swiped = false;
    swipe = !e.target.closest('button') ? { x: e.clientX, y: e.clientY } : null;
  });
  $('card').addEventListener('pointerup', (e) => {
    if (!swipe) return;
    const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) {
      const sel = window.getSelection && window.getSelection();
      if (sel) sel.removeAllRanges();
      swiped = true;
      if (dx < 0) goNext(); else goPrev();
    }
  });
  $('card').addEventListener('pointercancel', () => { swipe = null; });
  // Tap the card = Göster; tap again = back to the question.
  $('card').addEventListener('click', (e) => {
    if (swiped) { swiped = false; return; }
    if (!cur || e.target.closest('button, a')) return;
    if (window.getSelection && String(window.getSelection())) return;
    cur.stage = cur.stage === 'q' ? 'a' : 'q';
    renderCard();
  });
  // Two-finger swipe on a Mac trackpad: one card per gesture.
  let wheelX = 0, wheelLock = 0;
  $('card').addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    const now = Date.now();
    if (now < wheelLock) { wheelLock = now + 250; return; }
    wheelX += e.deltaX;
    if (Math.abs(wheelX) > 80) { if (wheelX > 0) goNext(); else goPrev(); wheelX = 0; wheelLock = now + 250; }
  }, { passive: false });

  function wordMenu(anchor, w) {
    if (!w) return;
    const items = [
      { label: t(w.learned ? 'ogrenilmedi' : 'ogrenildi'), run: () => { w.learned = !w.learned; markActive(); save(); if (tab === 'calis' && cur && cur.id === w.id) nextCard(); else rerender(); } },
      { label: t('duzenle'), run: () => openEdit(w) }
    ];
    if (w.senses) items.push({ label: t('tumAnlamlar'), run: () => openSenses(w.word, w.senses) });
    menu(anchor, items);
  }

  /* ============ Ekle ============ */

  function renderEkle() {
    document.querySelectorAll('#ekle-seg button').forEach((b) => b.setAttribute('aria-selected', b.dataset.seg === state.seg ? 'true' : 'false'));
    $('ekle-k').hidden = state.seg !== 'k';
    $('ekle-v').hidden = state.seg !== 'v';
    $('e-risale').checked = !!state.risale;
    const books = {};
    DATA.vec.forEach((v) => { books[v.k] = 1; });
    state.vz.forEach((v) => { if (v.k) books[v.k] = 1; });
    $('books').innerHTML = Object.keys(books).sort((a, b) => a.localeCompare(b, 'tr')).map((b) => '<option value="' + esc(b) + '">').join('');
    renderSents();
  }
  document.querySelectorAll('#ekle-seg button').forEach((b) => b.addEventListener('click', () => { state.seg = b.dataset.seg; saveLocal(); renderEkle(); }));

  const auto = [$('e-tr'), $('e-meaning')];
  let found = null;          // last lookup result for the typed word
  let lookTimer = null;
  function grow(el) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; }
  auto.forEach((f) => {
    f.addEventListener('input', () => { f.dataset.user = f.value ? '1' : ''; if (f.tagName === 'TEXTAREA') grow(f); });
    f.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('ekle-k').requestSubmit(); } });
  });
  function clearEkle() {
    $('e-word').value = ''; found = null;
    auto.forEach((f) => { f.value = ''; f.dataset.user = ''; if (f.tagName === 'TEXTAREA') grow(f); });
    $('e-fix').hidden = true;
    renderSents();
  }

  $('e-word').addEventListener('input', () => {
    const typed = $('e-word').value.trim();
    found = null; $('e-fix').hidden = true;
    auto.forEach((f) => { if (!f.dataset.user) { f.value = ''; if (f.tagName === 'TEXTAREA') grow(f); } });
    clearTimeout(lookTimer);
    renderSents();
    if (typed.length < 2) return;
    lookTimer = setTimeout(() => {
      if (state.risale && !DATA.en) loadEnglish().then(renderSents);
      LK.lookup(typed).then((res) => {
        if ($('e-word').value.trim() !== typed) return;
        found = res ? Object.assign({ word: typed }, res) : null;
        if (res) {
          if (!$('e-tr').dataset.user && res.tr) $('e-tr').value = res.tr;
          if (!$('e-meaning').dataset.user && res.meaning) { $('e-meaning').value = res.meaning; grow($('e-meaning')); }
        }
        if (navigator.onLine !== false && !LK.lastError && (!res || !res.meaning || res.spell)) {
          LK.suggest(typed, res && res.spell).then((s) => {
            if (!s || $('e-word').value.trim() !== typed) return;
            const f = $('e-fix'); f.textContent = t('demek')(s); f.hidden = false;
            f.onclick = () => { $('e-word').value = s; $('e-word').dispatchEvent(new Event('input')); $('e-word').focus(); };
          });
        }
        renderSents();
      });
    }, 500);
  });
  $('e-word').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('ekle-k').requestSubmit(); } });

  $('e-risale').addEventListener('change', (e) => {
    state.risale = e.target.checked; saveLocal();
    if (state.risale && !DATA.en) loadEnglish().then(renderSents);
    renderSents();
  });

  function sentsHtml(word, list) {
    return list.map((s) => '<li><p>' + hlWord(s.t, word) + '</p><small>' + esc(s.b + ' · ' + s.p) + '</small></li>').join('');
  }
  function renderSents() {
    const word = $('e-word').value.trim();
    const list = state.risale && word.length >= 2 ? risaleSentences(word, 5) : [];
    $('e-sents').innerHTML = sentsHtml(word, list);
    const ex = found && found.word === word && found.example;
    $('e-example').hidden = !(state.risale && !list.length && ex && DATA.en);
    if (ex) $('e-example').innerHTML = hlWord(found.example, word);
  }

  $('ekle-k').addEventListener('submit', (e) => {
    e.preventDefault();
    const wordEl = $('e-word');
    const check = L.validateWord(state.words, wordEl.value);
    if (!check.ok) {
      if (check.reason === 'duplicate') { const dup = check.duplicate; clearEkle(); openWord(dup.id); }
      else wordEl.focus();
      return;
    }
    const before = state.words.length;
    const ex = found && found.word === wordEl.value.trim() ? found.example : '';
    const w = L.createWord(wordEl.value, $('e-meaning').value, ex, Date.now());
    if ($('e-tr').value.trim()) w.tr = $('e-tr').value.trim();
    if (found && found.word === w.word && found.senses) w.senses = found.senses;
    state.words.push(w);
    markActive(); save();
    clearEkle(); wordEl.focus();
    toast(t('kaydedildi'));
    if (L.milestoneCrossed(before, state.words.length)) markActive();
    fillMissing(w.id);
  });

  $('ekle-v').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = $('ev-text').value.trim().replace(/[ \t]+/g, ' ');
    if (!text) { $('ev-text').focus(); return; }
    const key = TK.norm(text).replace(/\s+/g, ' ');
    const dup = vecizeList().find((v) => TK.norm(v.t).replace(/\s+/g, ' ') === key);
    if (dup) { openReader(dup.id); return; }
    const now = Date.now();
    state.vz.push({ id: 'u' + now.toString(36) + Math.random().toString(36).slice(2, 6), t: text, k: $('ev-book').value.trim(), s: $('ev-page').value.trim(), createdAt: now, updatedAt: now });
    markActive(); save();
    $('ev-text').value = ''; $('ev-page').value = '';
    toast(t('kaydedildi'));
  });

  // Words saved offline or quickly get their Turkish, meaning, example and senses later.
  const needsLookup = (w) => !w.meaning || !w.example || !w.tr || !w.senses;
  function fillMissing(id) {
    const w = wordById(id);
    if (!w || !needsLookup(w)) return Promise.resolve(false);
    return LK.lookup(w.word).then((res) => {
      const c = wordById(id);
      if (!res || !c) return false;
      let changed = false;
      [['meaning', 'meaning'], ['example', 'example'], ['tr', 'tr'], ['senses', 'senses']].forEach(([a, b]) => { if (!c[a] && res[b]) { c[a] = res[b]; changed = true; } });
      if (changed) { save(); rerender(); }
      return changed;
    });
  }
  let backfilling = false;
  function backfill() {
    if (backfilling || navigator.onLine === false) return;
    const todo = state.words.filter((w) => needsLookup(w) && (typeof w.lookupTried !== 'number' || Date.now() - w.lookupTried > 6 * 3600e3));
    if (!todo.length) return;
    backfilling = true;
    todo.reduce((p, w) => p.then(() => new Promise((ok) => setTimeout(ok, 250)).then(() => fillMissing(w.id)).then(() => {
      const c = wordById(w.id);
      if (c && needsLookup(c) && navigator.onLine !== false) { c.lookupTried = Date.now(); saveLocal(); }
    })), Promise.resolve()).then(() => { backfilling = false; }, () => { backfilling = false; });
  }

  /* ============ Liste ============ */

  let searching = false;
  function renderList() {
    document.querySelectorAll('#liste-seg button').forEach((b) => b.setAttribute('aria-selected', b.dataset.seg === state.listSeg ? 'true' : 'false'));
    if (searching) { renderResults(); return; }
    $('results').hidden = true; $('rows').hidden = false;
    const k = state.listSeg === 'k';
    const sort = k ? state.sortK : state.sortV;
    $('sort-label').textContent = t(sort === 'old' ? 'enEski' : sort === 'book' ? 'kitabaGore' : 'enYeni');
    let html = '';
    if (k) {
      L.sortWords(state.words, sort === 'old' ? 'oldest' : 'newest').forEach((w) => { html += wordRow(w); });
    } else {
      const list = vecizeList();
      if (sort === 'book') {
        const by = {};
        list.forEach((v) => { (by[v.k || '—'] = by[v.k || '—'] || []).push(v); });
        Object.keys(by).sort((a, b) => a.localeCompare(b, 'tr')).forEach((b) => {
          html += '<div class="grp-h"><span>' + esc(b) + '</span><span>' + by[b].length + '</span></div>';
          by[b].sort((x, y) => (parseInt(x.s, 10) || 0) - (parseInt(y.s, 10) || 0)).forEach((v) => { html += vecRow(v); });
        });
      } else {
        const ordered = list.slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0) || b.order - a.order);
        (sort === 'old' ? ordered.reverse() : ordered).forEach((v) => { html += vecRow(v); });
      }
    }
    $('rows').innerHTML = html;
    $('list-empty').hidden = !!html;
    $('list-empty').textContent = t('bos');
    $('sort-btn').hidden = !html;
  }
  function wordRow(w, wHtml, sHtml) {
    return '<div class="row" data-id="' + esc(w.id) + '" data-kind="k"><div class="acts"><button type="button" class="ok" data-act="learned">' + esc(t(w.learned ? 'ogrenilmedi' : 'ogrenildi')) + '</button><button type="button" class="del" data-act="del">' + esc(t('sil')) + '</button></div>' +
      '<button type="button" class="row-in-l"><div class="w">' + (wHtml || esc(w.word)) + (w.learned ? ic('check') : '') + '</div>' + (w.tr || sHtml ? '<div class="s">' + (sHtml || esc(w.tr)) + '</div>' : '') + '</button></div>';
  }
  function vecRow(v, xHtml, extra) {
    return '<div class="row" data-id="' + esc(v.id) + '" data-kind="v"><div class="acts"><button type="button" class="del" data-act="del">' + esc(t('sil')) + '</button></div>' +
      '<button type="button" class="row-in-l"><div class="x">' + (xHtml || vzHtml(v.t)) + '</div><small>' + esc(src(v) + (extra ? ' · ' + extra : '')) + '</small></button></div>';
  }

  document.querySelectorAll('#liste-seg button').forEach((b) => b.addEventListener('click', () => { state.listSeg = b.dataset.seg; saveLocal(); renderList(); }));
  $('sort-btn').addEventListener('click', (e) => {
    const k = state.listSeg === 'k', curS = k ? state.sortK : state.sortV;
    const opts = [['new', 'enYeni'], ['old', 'enEski']].concat(k ? [] : [['book', 'kitabaGore']]);
    menu(e.currentTarget, opts.map((o) => ({ label: t(o[1]), on: curS === o[0], run: () => { if (k) state.sortK = o[0]; else state.sortV = o[0]; saveLocal(); renderList(); } })));
  });
  $('gear').addEventListener('click', openSettings);

  // search
  $('q').addEventListener('focus', () => { searching = true; document.body.classList.add('searching'); renderList(); });
  $('q').addEventListener('input', renderList);
  $('q-cancel').addEventListener('click', () => { endSearch(); renderList(); });
  function endSearch() { searching = false; document.body.classList.remove('searching'); $('q').value = ''; $('q').blur(); }
  function snipHtml(text, q, r) {
    const s = TK.snippet(text, q, r);
    return s ? esc(s.pre) + '<b>' + esc(s.hit) + '</b>' + esc(s.post) : null;
  }
  function renderResults() {
    $('rows').hidden = true; $('sort-btn').hidden = true;
    const q = $('q').value.trim();
    const box = $('results');
    box.hidden = false;
    if (!q) { box.innerHTML = ''; $('list-empty').hidden = true; return; }
    const ws = [], vs = [];
    state.words.forEach((w) => {
      const a = snipHtml(w.word, q, 40), b = snipHtml(w.tr || '', q, 40), c = !a && !b ? snipHtml(w.meaning || '', q, 30) : null;
      if (a || b || c) ws.push(wordRow(w, a || esc(w.word), b || c || esc(w.tr || '')));
    });
    // İlgili: vecize whose topic matches, even when the word itself does not appear in it
    const bare = (x) => TK.norm(x).replace(/['’`]/g, '');
    const qn = bare(q), rel = [];
    vecizeList().forEach((v) => {
      const s = snipHtml(v.t, q, 60);
      if (s) { vs.push(vecRow(v, s)); return; }
      const tag = qn.length >= 2 && (v.tags || []).find((x) => bare(x).split(/[\s-]+/).concat(bare(x)).some((w) => w.startsWith(qn)));
      if (tag) rel.push(vecRow(v, esc(v.t.length > 160 ? v.t.slice(0, 160).replace(/\s+\S*$/, '') + '…' : v.t), tag));
    });
    const wsec = ws.length ? '<div class="hd">' + esc(t('kelimeler')) + '<span>' + ws.length + '</span></div>' + ws.join('') : '';
    const vsec = (vs.length ? '<div class="hd">' + esc(t('gecenler')) + '<span>' + vs.length + '</span></div>' + vs.join('') : '') +
      (rel.length ? '<div class="hd">' + esc(t('ilgili')) + '<span>' + rel.length + '</span></div>' + rel.join('') : '');
    box.innerHTML = state.listSeg === 'k' ? wsec + vsec : vsec + wsec;
    $('list-empty').hidden = !!(ws.length || vs.length || rel.length);
    $('list-empty').textContent = t('bulunamadi');
  }

  // rows: tap opens, swipe left shows Öğrenildi / Sil
  (function () {
    let sw = null, suppress = false, openRow = null;
    const W = (row) => row.querySelector('.acts').offsetWidth;
    function shut(row) { if (!row) return; const r = row.querySelector('.row-in-l'); r.style.transition = ''; r.style.transform = ''; row.classList.remove('open'); if (openRow === row) openRow = null; }
    ['rows', 'results'].forEach((id) => {
      const box = $(id);
      box.addEventListener('pointerdown', (e) => {
        const inner = e.target.closest('.row-in-l');
        if (!inner) return;
        const row = inner.parentNode;
        if (openRow && openRow !== row) shut(openRow);
        sw = { row, inner, x0: e.clientX, y0: e.clientY, base: row.classList.contains('open') ? -W(row) : 0, moved: false, x: 0 };
      });
      box.addEventListener('pointermove', (e) => {
        if (!sw) return;
        const dx = e.clientX - sw.x0, dy = e.clientY - sw.y0;
        if (!sw.moved) {
          if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { sw = null; return; }
          if (Math.abs(dx) > 8) sw.moved = true; else return;
        }
        sw.x = Math.min(0, Math.max(-W(sw.row) - 40, sw.base + dx));
        sw.inner.style.transition = 'none';
        sw.inner.style.transform = 'translateX(' + sw.x + 'px)';
      });
      const end = () => {
        if (!sw) return;
        if (sw.moved) {
          suppress = true; setTimeout(() => { suppress = false; }, 50);
          sw.inner.style.transition = '';
          if (sw.x < -W(sw.row) / 2) { sw.inner.style.transform = 'translateX(' + -W(sw.row) + 'px)'; sw.row.classList.add('open'); openRow = sw.row; }
          else shut(sw.row);
        }
        sw = null;
      };
      box.addEventListener('pointerup', end);
      box.addEventListener('pointercancel', end);
      box.addEventListener('click', (e) => {
        if (suppress) { e.preventDefault(); return; }
        const row = e.target.closest('.row');
        if (!row) return;
        const id = row.dataset.id, kind = row.dataset.kind;
        const act = e.target.closest('[data-act]');
        if (act) {
          shut(row);
          if (act.dataset.act === 'learned') { const w = wordById(id); if (w) { w.learned = !w.learned; markActive(); save(); renderList(); } }
          else if (act.dataset.act === 'del') removeItem(id, kind);
          return;
        }
        if (row.classList.contains('open')) { shut(row); return; }
        if (kind === 'k') openWord(id); else openReader(id);
      });
    });
  }());

  function removeItem(id, kind) {
    if (kind === 'k') {
      const w = wordById(id); if (!w) return;
      confirmAction(t('silinsin')(w.word), () => {
        state.words = state.words.filter((x) => x.id !== id);
        delete state.prog[id];
        save(); if (pages.length) closePage(); else rerender();
      });
    } else {
      const v = vecById(id); if (!v) return;
      confirmAction(t('silinsin')(v.t.length > 40 ? v.t.slice(0, 40) + '…' : v.t), () => {
        if (v.user) { const r = state.vz.find((x) => x.id === id); r.deleted = true; r.updatedAt = Date.now(); }
        else state.hidden[id] = Date.now();
        save(); if (pages.length) closePage(); else rerender();
      });
    }
  }

  function rerender() {
    if (pages.indexOf('p-detay') !== -1 && detayId) renderWordPage();
    if (tab === 'liste') renderList();
    else if (tab === 'calis') renderCard();
  }

  /* ---------- word page ---------- */

  let detayId = null;
  function openWord(id) {
    detayId = id;
    if (state.risale && !DATA.en) loadEnglish().then(() => { if (detayId === id) renderWordPage(); });
    renderWordPage();
    openPage('p-detay');
  }
  function renderWordPage() {
    const w = wordById(detayId);
    if (!w) { closePage(); return; }
    const list = risaleSentences(w.word, 5);
    $('detay').innerHTML = '<div class="big">' + esc(w.word) + '</div>' +
      (w.tr ? '<div class="tr">' + esc(w.tr) + '</div>' : '') + (w.meaning ? '<div class="mean">' + esc(w.meaning) + '</div>' : '') +
      (list.length ? '<ul class="sents">' + sentsHtml(w.word, list) + '</ul>' : w.example ? '<p class="ex">' + hlWord(w.example, w.word) + '</p>' : '') +
      (w.senses ? '<button type="button" class="pill" data-act="senses">' + esc(t('tumAnlamlar')) + '</button>' : '') +
      '<div class="gr"><button type="button" class="row-go" data-act="learned"><span>' + esc(t('ogrenildi')) + '</span>' + (w.learned ? '<span class="g">' + ic('check') + '</span>' : '') + '</button>' +
      '<button type="button" class="row-go red" data-act="del">' + esc(t('sil')) + '</button></div>' +
      '<div class="meta">' + esc(fmtDate(w.createdAt)) + '</div>';
  }
  $('detay').addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const w = wordById(detayId); if (!w) return;
    if (b.dataset.act === 'senses') openSenses(w.word, w.senses);
    if (b.dataset.act === 'learned') { w.learned = !w.learned; markActive(); save(); renderWordPage(); }
    if (b.dataset.act === 'del') removeItem(w.id, 'k');
  });
  $('d-edit').addEventListener('click', () => { const w = wordById(detayId); if (w) openEdit(w); });

  /* ---------- reader ---------- */

  function openReader(id) {
    const v = vecById(id);
    if (!v) return;
    $('oku-back').textContent = backLabel();
    $('oku-book').textContent = v.k || '';
    $('oku-page').textContent = v.s || '';
    const body = $('oku');
    openPage('p-oku');
    if (v.user || v.id[0] !== 'r') { body.innerHTML = '<p><mark>' + vzHtml(v.t) + '</mark></p>'; return; }
    body.innerHTML = '<p class="m">' + esc(t('yukleniyor')) + '</p>';
    getJSON('sayfa.json').then((pagesData) => {
      DATA.sayfa = pagesData;
      const ps = pagesData[id] || [];
      body.innerHTML = ps.map((p) => '<p class="' + p.c + '"' + (p.c === 'ar' ? ' dir="rtl"' : '') + '>' + p.h + '</p>').join('');
      const m = body.querySelector('mark');
      if (m) requestAnimationFrame(() => { const p = $('p-oku'); p.scrollTop = Math.max(0, m.getBoundingClientRect().top + p.scrollTop - innerHeight * 0.3); });
    }, () => { body.innerHTML = '<p><mark>' + vzHtml(v.t) + '</mark></p>'; });
  }

  /* ---------- edit, senses ---------- */

  let editingId = null;
  function openEdit(w) {
    editingId = w.id;
    $('ed-word').value = w.word; $('ed-tr').value = w.tr || ''; $('ed-meaning').value = w.meaning || ''; $('ed-example').value = w.example || '';
    $('edit-note').textContent = ''; $('edit-note').className = 'note';
    $('edit-dialog').showModal();
  }
  $('edit-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const w = wordById(editingId);
    if (!w) { $('edit-dialog').close(); return; }
    const check = L.validateWord(state.words, $('ed-word').value, w.id);
    if (!check.ok) { $('edit-note').textContent = check.reason === 'empty' ? '—' : '“' + check.duplicate.word + '”'; $('edit-note').className = 'note warn'; return; }
    const nw = $('ed-word').value.trim().replace(/\s+/g, ' ');
    const renamed = nw !== w.word;
    w.word = nw; w.meaning = $('ed-meaning').value.trim(); w.example = $('ed-example').value.trim();
    let tr = $('ed-tr').value.trim();
    if (renamed && tr === (w.tr || '')) tr = '';
    if (tr) w.tr = tr; else delete w.tr;
    if (renamed) { delete w.lookupTried; delete w.senses; }
    save(); $('edit-dialog').close(); rerender();
    if (renamed) fillMissing(w.id);
  });

  function openSenses(word, sv) {
    $('senses-word').textContent = word;
    let h = '';
    if (sv.tr && sv.tr.length) h += '<h3>Türkçe</h3>' + sv.tr.map((g) => '<p class="pos">' + esc(g.pos) + '</p><ul>' + g.terms.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>').join('');
    if (sv.en && sv.en.length) h += '<h3>English</h3>' + sv.en.map((g) => '<p class="pos">' + esc(g.pos) + '</p><ol>' + g.defs.map((d) => '<li>' + esc(d.gloss) + (d.example ? '<span class="ex">' + esc(d.example) + '</span>' : '') + '</li>').join('') + '</ol>').join('');
    $('senses-body').innerHTML = h;
    $('senses-dialog').showModal();
  }

  /* ============ Ayarlar ============ */

  function daytime() { const d = new Date(), m = d.getHours() * 60 + d.getMinutes(); return m >= 360 && m < 1290; }
  function renderSettings() {
    $('a-dil-v').textContent = t('dilAdi');
    $('a-sync-v').textContent = t(sync.token ? 'acik' : 'kapali');
    $('a-pin-v').textContent = state.pin ? '• • • •' : '—';
    $('a-backup').textContent = state.lastExportAt ? t('sonYedek')(fmtDate(state.lastExportAt)) : t('yedekYok');
  }
  function openSettings() { renderSettings(); openPage('p-ayar'); }
  $('a-uyku').addEventListener('click', openUyku);
  $('a-dil').addEventListener('click', (e) => menu(e.currentTarget, [['tr', 'Türkçe'], ['en', 'English']].map((o) => ({
    label: o[1], on: state.lang === o[0], run: () => { state.lang = o[0]; saveLocal(); applyLang(); renderSettings(); }
  }))));
  let pinHidden = false; // opened at night with a saved passcode: an empty box then means "unchanged", not "delete"
  $('a-pin').addEventListener('click', () => { pinHidden = !!state.pin && !daytime(); $('pin-in').value = pinHidden ? '' : state.pin; $('pin-dialog').showModal(); });
  $('pin-form').addEventListener('submit', (e) => { e.preventDefault(); const v = $('pin-in').value.replace(/\D/g, ''); if (v || !pinHidden) state.pin = v; saveLocal(); $('pin-dialog').close(); renderSettings(); });

  /* ---------- backup ---------- */

  function exportBackup() {
    const data = JSON.stringify({ app: 'mahfuzat', version: 2, exportedAt: new Date().toISOString(), words: state.words, prog: state.prog, vz: state.vz, hidden: state.hidden }, null, 1);
    const name = 'mahfuzat-yedek-' + L.dayKey(new Date()) + '.json';
    const done = () => { state.lastExportAt = Date.now(); state.wordsAtLastExport = state.words.length; save(); renderSettings(); };
    let file = null;
    try { file = new File([data], name, { type: 'application/json' }); } catch (e) { file = null; }
    if (file && navigator.canShare && navigator.canShare({ files: [file] }) && /iPhone|iPad|Android/i.test(navigator.userAgent)) {
      navigator.share({ files: [file], title: name }).then(done).catch(() => {});
      return;
    }
    const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    done();
  }
  function importBackup(f) {
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(r.result);
        const res = L.mergeImport(state.words, data, Date.now());
        state.words = res.words;
        if (data && (data.prog || data.vz || data.hidden)) {
          const x = SY.mergeExtra({ prog: state.prog, vz: state.vz, hidden: state.hidden }, data);
          state.prog = x.prog; state.vz = x.vz; state.hidden = x.hidden;
        }
        save();
        $('a-backup').textContent = t('ice')(res.added, res.skipped);
      } catch (e) { $('a-backup').textContent = t('okunamadi'); }
    };
    r.readAsText(f);
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-action="export"],[data-action="import"]');
    if (!b) return;
    if (b.dataset.action === 'export') exportBackup(); else $('import-file').click();
  });
  $('import-file').addEventListener('change', (e) => { const f = e.target.files && e.target.files[0]; if (f) importBackup(f); e.target.value = ''; });

  /* ---------- sync (private GitHub Gist) ---------- */

  let sync = (function () { try { return JSON.parse(localStorage.getItem(SYNC_KEY)) || {}; } catch (e) { return {}; } }());
  let syncTimer = null, syncBusy = false, syncAgain = false;
  const saveSync = () => { try { localStorage.setItem(SYNC_KEY, JSON.stringify(sync)); } catch (e) { /* full */ } };
  function ago(ts) {
    const s = Math.round((Date.now() - ts) / 1000), en = state.lang === 'en';
    if (s < 60) return en ? 'just now' : 'az önce';
    if (s < 3600) return Math.round(s / 60) + (en ? ' min ago' : ' dk önce');
    if (s < 86400) return Math.round(s / 3600) + (en ? ' h ago' : ' sa önce');
    return fmtDate(ts);
  }
  function renderSync() {
    const st = $('sync-status');
    st.className = 'sheet-p m';
    if (!sync.token) st.textContent = t('syncKapali');
    else if (syncBusy) st.textContent = t('syncSurer');
    else if (sync.error) { st.textContent = sync.error; st.className = 'sheet-p red'; }
    else st.textContent = sync.lastAt ? t('syncAcik')(ago(sync.lastAt)) : t('syncBekle');
    if (pages.indexOf('p-ayar') !== -1) renderSettings();
  }
  function syncNow() {
    if (!sync.token) return Promise.resolve();
    if (navigator.onLine === false) { sync.error = t('cevrimdisi'); renderSync(); return Promise.resolve(); }
    if (syncBusy) { syncAgain = true; return Promise.resolve(); }
    syncBusy = true; renderSync();
    const startedAt = changes;
    const payload = SY.prepare(state.words, sync.snapshot, Date.now());
    payload.extra = { prog: state.prog, vz: state.vz, hidden: state.hidden, bilet: state.bilet };
    return SY.run({ token: sync.token, gistId: sync.gistId }, payload).then((res) => {
      sync.gistId = res.gistId;
      if (changes !== startedAt) { saveSync(); syncAgain = true; return; }
      const tried = {};
      state.words.forEach((w) => { if (w.lookupTried) tried[w.id] = w.lookupTried; });
      res.words.forEach((w) => { if (tried[w.id]) w.lookupTried = tried[w.id]; });
      state.words = res.words;
      if (res.extra) { state.prog = res.extra.prog; state.vz = res.extra.vz; state.hidden = res.extra.hidden; state.bilet = BL.merge(res.extra.bilet, [], Date.now()); }
      sync.snapshot = SY.snapshotOf(res.words); sync.lastAt = Date.now(); sync.error = '';
      saveSync(); saveLocal();
      setTimeout(backfill, 500);
      if (tab === 'liste' && !pages.length) renderList();
      if (tab === 'calis' && !cur) nextCard();
    }, (err) => {
      const m = String(err && err.message);
      sync.error = m === 'unauthorized' ? t('gh401') : m === 'forbidden' ? t('gh403') : m === 'ratelimit' ? t('ghRate') : t('ghNet');
      saveSync();
    }).then(() => { syncBusy = false; renderSync(); if (syncAgain) { syncAgain = false; scheduleSync(800); } });
  }
  function scheduleSync(ms) {
    if (!sync.token) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(syncNow, ms == null ? 2500 : ms);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) scheduleSync(300); });
  window.addEventListener('online', () => { scheduleSync(300); backfill(); });
  $('a-sync').addEventListener('click', () => {
    $('sync-link').value = sync.token || ''; $('sync-note').textContent = ''; $('sync-note').className = 'note';
    $('sync-off').hidden = !sync.token; renderSync(); $('sync-dialog').showModal();
  });
  $('sync-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const token = SY.parseToken($('sync-link').value);
    if (!token) { $('sync-note').textContent = t('tokenYanlis'); $('sync-note').className = 'note warn'; return; }
    if (token !== sync.token) { sync.snapshot = {}; sync.lastAt = 0; sync.gistId = ''; }
    sync.token = token; sync.error = ''; saveSync();
    $('sync-dialog').close(); syncNow();
  });
  $('sync-off').addEventListener('click', () => { sync = {}; saveSync(); $('sync-dialog').close(); renderSync(); });

  /* ============ Uyku duaları ============ */

  let uStep = 0, uVec = null;
  function openUyku() {
    uStep = 0; uVec = null;
    $('uyku').hidden = false; document.body.classList.add('sleeping');
    $('u-body').innerHTML = '<p class="m center">' + esc(t('yukleniyor')) + '</p>';
    getJSON('uyku.json').then((u) => { DATA.uyku = u; renderUyku(); }, () => { $('u-body').innerHTML = ''; });
  }
  function closeUyku() { $('uyku').hidden = true; document.body.classList.remove('sleeping'); if (tab === 'calis') renderCard(); }
  $('u-close').addEventListener('click', closeUyku);
  function renderUyku() {
    const u = DATA.uyku, S = t('sure');
    $('u-steps').innerHTML = [0, 1, 2, 3, 4, 5, 6].map((i) => '<i class="' + (i < uStep ? 'd' : i === uStep ? 'c' : '') + '"></i>').join('');
    const ar = (x, cls) => '<p class="ar' + (cls ? ' ' + cls : '') + '" dir="rtl" lang="ar">' + esc(x) + '</p>';
    const cnt = (n) => '<div class="cnt"><span>' + n + ' ' + esc(t('kez')) + '</span></div>';
    const titles = [S.kafirun, S.felakNas, S.ihlas, S.kursi, S.tesbihat, S.dua, ''];
    $('u-title').textContent = titles[uStep];
    let h = '';
    if (uStep === 0) h = ar(u.besmele, 'bes') + ar(u.kafirun);
    if (uStep === 1) h = '<h3>' + esc(t('felak')) + '</h3>' + ar(u.besmele, 'bes') + ar(u.felak) + '<h3>' + esc(t('nas')) + '</h3>' + ar(u.besmele, 'bes') + ar(u.nas);
    if (uStep === 2) h = '<h3>' + esc(t('ihlas3')) + '</h3>' + cnt(3) + ar(u.besmele, 'bes') + ar(u.ihlas) + '<h3>' + esc(t('fatiha')) + '</h3>' + cnt(1) + ar(u.fatiha);
    if (uStep === 3) h = ar(u.kursi);
    if (uStep === 4) h = '<div class="tes">' + t('tes').map((x) => '<div><b>' + esc(x[0]) + '</b><span>' + x[1] + ' ' + esc(t('kez')) + '</span></div>').join('') + '</div>';
    if (uStep === 5) h = '<p class="dua-tr">' + esc(t('duaTr')) + '</p>' + ar(u.dua, 'dua-ar') + '<p class="t" style="font-size:.8125rem;margin-top:10px">' + esc(t('duaKaynak')) + '</p>';
    if (uStep === 6) {
      if (!uVec) {
        const items = vecizeList();
        const order = TK.queue(items, state.prog, Date.now(), { ahead: true });
        uVec = order[0] || (items.length ? items[Math.floor(Math.random() * items.length)].id : null);
      }
      const v = uVec && vecById(uVec);
      h = v ? '<article class="cd"><span class="src">' + esc(src(v)) + '</span><p class="vz ser' + vzSize(v.t) + '">' + vzHtml(v.t) + '</p></article>' : '';
    }
    $('u-body').innerHTML = h;
    $('u-body').scrollTop = 0;
    $('u-btns').innerHTML = uStep < 6 ? B('unext', t('sonraki'), true) : uVec ? B('uzor', t('zor')) + B('ukolay', t('kolay'), true) : B('uend', t('bitir'), true);
  }
  $('u-btns').addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    if (b.dataset.act === 'unext') { uStep++; renderUyku(); return; }
    if ((b.dataset.act === 'uzor' || b.dataset.act === 'ukolay') && uVec) {
      state.prog[uVec] = TK.grade(state.prog[uVec], b.dataset.act === 'ukolay', Date.now(), { quick: uVec[0] === 'r', ty: 'gece' });
      markActive(); save();
    }
    closeUyku();
  });

  /* ---------- English sentences (large file, loaded once when needed) ---------- */

  function loadEnglish() {
    return getJSON('en-cumle.json').then((d) => { DATA.en = d; Object.keys(sentCache).forEach((k) => { delete sentCache[k]; }); }, () => {});
  }

  /* ---------- boot ---------- */

  applyLang();
  showTab('calis');
  getJSON('vecize.json').then((v) => {
    DATA.vec = v;
    if (tab === 'calis' && (!cur || cur.kind === 'k') && !(cur && cur.stage !== 'q')) { cur = null; nextCard(); }
    if (tab === 'liste') renderList();
  }, () => {});
  setTimeout(() => { if (state.words.some((w) => !w.learned)) loadEnglish(); }, 1200);
  setTimeout(loadSouvenir, 300);
  setTimeout(() => { renderSync(); scheduleSync(600); }, 0);
  if (navigator.onLine !== false) setTimeout(backfill, 2000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && tab === 'calis' && !cur) nextCard(); });
  if (new URLSearchParams(location.search).get('uyku') === '1') openUyku();
  const FROM = new URLSearchParams(location.search).get('from');
  if (FROM && BL.APPS[FROM]) { history.replaceState(null, '', location.pathname); biletStart(FROM); }

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
    // iOS keeps the page in memory for days: look for a new version whenever the app comes back to the screen,
    // and switch to it as soon as it is installed.
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) navigator.serviceWorker.getRegistration().then((r) => r && r.update()).catch(() => {});
    });
    const hadController = !!navigator.serviceWorker.controller;
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController && !reloading) { reloading = true; location.reload(); } });
  }
}());
