/* Akıllı tekrar: when each card comes back, which question it asks, search helpers.
   Pure (no DOM, no storage): window.Tekrar in the browser, require() in tests. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Tekrar = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var MIN = 6e4, DAY = 864e5;

  /* ---------- scheduling: FSRS-6 with its default parameters ----------
     Ported from py-fsrs 6.3.4 (open-spaced-repetition, MIT). Two buttons: Zor = Again (1), Kolay = Good (3);
     the first Kolay on an old vecize he already knows counts as Easy (4), so known ones go straight to a long gap.
     One 10-minute (re)learning step. p = { S: stability in days, D: difficulty 1-10, st: 'L' | 'R' | 'RL',
     n: reviews, l: lapses, last, due, ty: last question type, si: last Risale sentence shown }. */

  var W = [0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796,
    1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542];
  var DECAY = -W[20], FACTOR = Math.pow(0.9, 1 / DECAY) - 1;
  var RETENTION = 0.9, MAX_IVL = 36500, STEP = 10 * MIN;

  function clampD(d) { return Math.min(10, Math.max(1, d)); }
  function clampS(s) { return Math.max(0.001, s); }
  function initS(g) { return clampS(W[g - 1]); }
  function initD(g, raw) { var d = W[4] - Math.exp(W[5] * (g - 1)) + 1; return raw ? d : clampD(d); }
  function nextD(d, g) {
    var d2 = d + (10 - d) * (-W[6] * (g - 3)) / 9;
    return clampD(W[7] * initD(4, true) + (1 - W[7]) * d2);
  }
  function shortS(s, g) {
    var inc = Math.exp(W[17] * (g - 3 + W[18])) * Math.pow(s, -W[19]);
    if (g >= 2) inc = Math.max(inc, 1);
    return clampS(s * inc);
  }
  function nextS(d, s, r, g) {
    if (g === 1) {
      var long = W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp((1 - r) * W[14]);
      return clampS(Math.min(long, s / Math.exp(W[17] * W[18])));
    }
    return clampS(s * (1 + Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) * (Math.exp((1 - r) * W[10]) - 1) *
      (g === 2 ? W[15] : 1) * (g === 4 ? W[16] : 1)));
  }
  function ivlDays(s) {
    return Math.min(MAX_IVL, Math.max(1, Math.round(s / FACTOR * (Math.pow(RETENTION, 1 / DECAY) - 1))));
  }
  function fuzz(days, rng) {
    if (days < 2.5) return days;
    var delta = 1;
    [[2.5, 7, 0.15], [7, 20, 0.1], [20, Infinity, 0.05]].forEach(function (f) { delta += f[2] * Math.max(Math.min(days, f[1]) - f[0], 0); });
    var hi = Math.min(Math.round(days + delta), MAX_IVL), lo = Math.min(Math.max(2, Math.round(days - delta)), hi);
    return Math.min(Math.floor(rng() * (hi - lo + 1)) + lo, MAX_IVL);
  }

  // Progress saved by the earlier SM-2-style scheduler { s: gap in days, e: ease, n, l, last, due } -> FSRS.
  function migrate(p) {
    if (!p || p.S != null || !p.n) return p;
    var o = { n: p.n, l: p.l || 0, last: p.last, due: p.due };
    if (p.ty) o.ty = p.ty;
    if (p.due - p.last < DAY) {       // was waiting 10 minutes after a Zor
      o.st = p.n > 1 ? 'RL' : 'L'; o.step = 0;
      o.S = p.n > 1 && p.s ? clampS(p.s) : initS(1);
      o.D = p.n > 1 ? clampD(5 - ((p.e || 2.5) - 2.5) * 4) : initD(1);
    } else {
      o.st = 'R'; o.S = clampS(p.s || 1); o.D = clampD(5 - ((p.e || 2.5) - 2.5) * 4);
    }
    return o;
  }

  // Probability he still remembers it now. exact = fractional days (for ordering); otherwise whole days, as FSRS grades.
  function retrievability(p, now, exact) {
    p = migrate(p);
    if (!p || !p.last || !p.S) return 0;
    var t = Math.max(0, (now - p.last) / DAY);
    return Math.pow(1 + FACTOR * (exact ? t : Math.floor(t)) / p.S, DECAY);
  }

  // good = Kolay, !good = Zor. quick: an old vecize he already knows (first Kolay = Easy).
  function grade(p, good, now, opts) {
    opts = opts || {};
    var rng = opts.rng || Math.random;
    var o = p ? Object.assign({}, migrate(p)) : { n: 0, l: 0 };
    var g = good ? (opts.quick && !o.n ? 4 : 3) : 1;
    var st = o.st || 'L';
    if (o.S == null || o.D == null) { o.S = initS(g); o.D = initD(g); }
    else if (o.last && now - o.last < DAY) { o.S = shortS(o.S, g); o.D = nextD(o.D, g); }
    else { o.S = nextS(o.D, o.S, retrievability(o, now), g); o.D = nextD(o.D, g); }
    if (g === 1) {
      if (st === 'R') o.l = (o.l || 0) + 1;
      o.st = st === 'R' ? 'RL' : st; o.step = 0;
      o.due = now + STEP;
    } else {
      o.st = 'R'; delete o.step;
      o.due = now + (opts.fuzz === false ? ivlDays(o.S) : fuzz(ivlDays(o.S), rng)) * DAY;
    }
    o.S = Math.round(o.S * 1e4) / 1e4;
    o.D = Math.round(o.D * 1e3) / 1e3;
    o.n = (o.n || 0) + 1;
    o.last = now;
    if (opts.ty) o.ty = opts.ty;
    if (opts.si != null) o.si = opts.si;
    return o;
  }

  // items: [{ id, kind: 'k'|'v', createdAt, known, order }]. Returns ids in study order: words and vecize mixed
  // (each next card is a word or a vecize in proportion to how many of each are waiting); within each,
  // due cards first (least likely remembered first), then new ones. His own new words and vecize enter at once;
  // only the 250 old vecize are introduced at most newV a day. ahead = nothing is due: keep going with the soonest due.
  function queue(items, prog, now, opts) {
    opts = opts || {};
    var rng = opts.rng || Math.random;
    var dueW = [], dueV = [], newW = [], newU = [], newK = [], later = [];
    items.forEach(function (it) {
      var p = prog[it.id];
      if (!p || !p.n) (it.kind === 'k' ? newW : it.known ? newK : newU).push(it);
      else if (p.due <= now) (it.kind === 'k' ? dueW : dueV).push(it);
      else later.push(it);
    });
    var r = {};
    dueW.concat(dueV).forEach(function (it) { r[it.id] = retrievability(prog[it.id], now, true); });
    var byRisk = function (a, b) { return r[a.id] - r[b.id]; };
    var newest = function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); };
    dueW.sort(byRisk); dueV.sort(byRisk); newW.sort(newest); newU.sort(newest);
    newK.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    var newV = Math.max(0, opts.newV == null ? 10 : opts.newV);
    var out = mix(dueW.concat(newW), dueV.concat(newU, newK.slice(0, newV)), rng);
    if (!out.length && opts.ahead) {
      later.sort(function (a, b) { return prog[a.id].due - prog[b.id].due; });
      out = later.concat(newK.slice(newV));
    }
    return out.map(function (it) { return it.id; });
  }
  function mix(a, b, rng) {
    var out = [], i = 0, j = 0;
    while (i < a.length || j < b.length) {
      if (rng() * (a.length - i + b.length - j) < a.length - i) out.push(a[i++]); else out.push(b[j++]);
    }
    return out;
  }

  /* ---------- similar words never back to back ---------- */

  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 3;
    var prev = [], cur, i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i];
      for (j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[b.length];
  }

  function similar(a, b) {
    a = norm(a); b = norm(b);
    if (!a || !b || a === b) return a === b && !!a;
    if (a.length >= 4 && b.length >= 4 && a.slice(0, 4) === b.slice(0, 4)) return true;
    return Math.min(a.length, b.length) >= 4 && lev(a, b) <= 2;
  }

  // First id in order whose text is not similar to the previous card's.
  function pickNext(order, prevText, textOf) {
    if (!order.length) return null;
    if (prevText) {
      for (var i = 0; i < order.length; i++) if (!similar(textOf(order[i]), prevText)) return order[i];
    }
    return order[0];
  }

  /* ---------- which question ---------- */

  var STOP = ('ve ile için gibi olan olarak bir bu şu her daha elbette ancak değil değildir dahi hem fakat lâkin çünkü zira yani ' +
    'which their there these those about would could should shall other being through without within because').split(' ');

  function bare(w) { return String(w).replace(/^[^\wÀ-ɏ]+|[^\wÀ-ɏ]+$/g, ''); }

  // Index of an important word in the vecize (long, not a filler word), or -1.
  function keyWord(text, rng) {
    rng = rng || Math.random;
    var words = String(text).split(/\s+/);
    var c = [];
    words.forEach(function (w, i) {
      var b = bare(w);
      if (b.length >= 5 && STOP.indexOf(norm(b)) === -1 && !/\d/.test(b) && !/[؀-ۿ]/.test(b)) c.push({ i: i, n: b.length });
    });
    if (!c.length) return -1;
    c.sort(function (a, b) { return b.n - a.n || a.i - b.i; });
    return c[Math.floor(rng() * Math.min(3, c.length))].i;
  }

  // Word: 'en' first time; later mostly 'tr', sometimes 'cloze' (a Risale sentence with a blank).
  // Vecize: 'new' (full text, then hidden) the first time only for vecize he adds himself; otherwise 'bas' (initials), 'bos' (key word blank), 'kaynak' (which book),
  // 'kitap' (book + topics -> vecize, only once the vecize has topics).
  function cardType(item, p, rng, ctx) {
    rng = rng || Math.random;
    ctx = ctx || {};
    if (!p || !p.n) {
      if (item.kind === 'k') return 'en';
      if (!item.known) return 'new';   // a vecize he just added: full text first
      p = { n: 1 };                    // the old vecize he already knows: varied from the first time
    }
    if (item.kind === 'k') {
      var r = rng();
      if (ctx.hasSentence && r < 0.3 && p.ty !== 'cloze') return 'cloze';
      if (!item.tr) return 'en';
      if (p.ty === 'tr' && r > 0.8) return 'en';
      return 'tr';
    }
    var arabicOnly = /[؀-ۿ]/.test(item.t) && !/[a-zçğıöşü]{3}/i.test(item.t);
    var opts = [['bas', 45], ['kaynak', 25]];
    if (!arabicOnly && keyWord(item.t, function () { return 0; }) !== -1) opts.push(['bos', 30]);
    if (item.tags && item.tags.length) opts.push(['kitap', 20]);
    if (arabicOnly) opts = [['kaynak', 1]];
    if (opts.length > 1) opts = opts.filter(function (o) { return o[0] !== p.ty; });
    var total = opts.reduce(function (s, o) { return s + o[1]; }, 0), x = rng() * total;
    for (var i = 0; i < opts.length; i++) { x -= opts[i][1]; if (x < 0) return opts[i][0]; }
    return opts[opts.length - 1][0];
  }

  /* ---------- text ---------- */

  // Turkish-aware, accent-blind, one character in -> one character out (so indexes line up).
  function nc(c) {
    if (c === 'İ') return 'i';
    if (c === 'I') return 'ı';
    var d = c.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    return d.charAt(0) || c;
  }
  function norm(s) { return Array.from(String(s || '')).map(nc).join(''); }

  // Text around the first match: { pre, hit, post } with "…" where cut, or null.
  function snippet(text, q, radius) {
    var a = Array.from(String(text)), qn = norm(q).trim();
    if (!qn) return null;
    var i = a.map(nc).join('').indexOf(qn);
    if (i < 0) return null;
    var len = Array.from(qn).length, st = Math.max(0, i - radius), en = Math.min(a.length, i + len + radius);
    if (st > 0) { var k = a.slice(st, i).join('').indexOf(' '); if (k >= 0) st += k + 1; }
    if (en < a.length) { var k2 = a.slice(i + len, en).join('').lastIndexOf(' '); if (k2 >= 0) en = i + len + k2; }
    return {
      pre: (st > 0 ? '…' : '') + a.slice(st, i).join(''),
      hit: a.slice(i, i + len).join(''),
      post: a.slice(i + len, en).join('') + (en < a.length ? '…' : '')
    };
  }

  // A regex for an English word and its usual inflections (entreat -> entreats, entreated, entreating).
  function forms(word) {
    var w = String(word || '').trim().toLowerCase();
    if (!w) return null;
    var esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
    var list = [w];
    if (/\s/.test(w)) return new RegExp('\\b' + esc(w).replace(/\s+/g, '\\s+') + '\\b', 'i');
    if (/e$/.test(w)) list.push(w + 's', w + 'd', w.slice(0, -1) + 'ing');
    else if (/[^aeiou]y$/.test(w)) list.push(w.slice(0, -1) + 'ies', w.slice(0, -1) + 'ied', w + 'ing');
    else list.push(w + 's', w + 'es', w + 'ed', w + 'ing');
    return new RegExp('\\b(' + list.map(esc).join('|') + ')\\b', 'i');
  }

  return {
    MIN: MIN, DAY: DAY, grade: grade, retrievability: retrievability, migrate: migrate, queue: queue, similar: similar, pickNext: pickNext,
    keyWord: keyWord, cardType: cardType, norm: norm, snippet: snippet, forms: forms
  };
}));
