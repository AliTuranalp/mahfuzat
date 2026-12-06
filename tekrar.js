/* Akıllı tekrar: when each card comes back, which question it asks, search helpers.
   Pure (no DOM, no storage): window.Tekrar in the browser, require() in tests. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Tekrar = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var MIN = 6e4, DAY = 864e5;

  /* ---------- scheduling ---------- */

  // p = { s: interval in days, e: growth, n: reviews, l: lapses, last, due, ty: last question type }
  // good = Kolay, !good = Zor. quick: the old vecize he already knows start at 3 days, not 1.
  function grade(p, good, now, opts) {
    opts = opts || {};
    var rng = opts.rng || Math.random;
    var o = p ? Object.assign({}, p) : { s: 0, e: 2.5, n: 0, l: 0 };
    if (good) {
      if (!o.s) o.s = o.n === 0 && opts.quick ? 3 : 1;
      else o.s = Math.max(o.s + 1, o.s * o.e);
      o.e = Math.min(3, o.e + 0.05);
      o.due = now + Math.round(o.s * DAY * (1 + rng() * 0.05));
    } else {
      if (o.n > 0) o.l = (o.l || 0) + 1;
      o.e = Math.max(1.3, o.e - 0.2);
      o.s = o.s ? Math.max(0.5, o.s * 0.3) : 0;
      o.due = now + 10 * MIN;
    }
    o.s = Math.round(o.s * 100) / 100;
    o.n = (o.n || 0) + 1;
    o.last = now;
    if (opts.ty) o.ty = opts.ty;
    return o;
  }

  // How close a seen card is to being forgotten: 1 = exactly due, higher = more overdue.
  function risk(p, now) {
    var span = Math.max(p.due - p.last, 10 * MIN);
    return (now - p.last) / span;
  }

  // items: [{ id, kind: 'k'|'v', createdAt }]. Returns ids in study order:
  // due cards (most at risk first), then new words (newest first), then new vecize (up to newV).
  // ahead = true: nothing is due, keep going with the cards due soonest.
  function queue(items, prog, now, opts) {
    opts = opts || {};
    var due = [], fresh = [], freshV = [], later = [];
    items.forEach(function (it) {
      var p = prog[it.id];
      if (!p || !p.n) (it.kind === 'k' ? fresh : freshV).push(it);
      else if (p.due <= now) due.push(it);
      else later.push(it);
    });
    due.sort(function (a, b) { return risk(prog[b.id], now) - risk(prog[a.id], now); });
    fresh.sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
    freshV.sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0) || (a.order || 0) - (b.order || 0); });
    var newV = opts.newV == null ? 10 : opts.newV;
    var out = due.concat(fresh, freshV.slice(0, Math.max(0, newV)));
    if (!out.length && opts.ahead) {
      later.sort(function (a, b) { return prog[a.id].due - prog[b.id].due; });
      out = later.concat(freshV.slice(Math.max(0, newV)));
    }
    return out.map(function (it) { return it.id; });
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
    MIN: MIN, DAY: DAY, grade: grade, risk: risk, queue: queue, similar: similar, pickNext: pickNext,
    keyWord: keyWord, cardType: cardType, norm: norm, snippet: snippet, forms: forms
  };
}));
