/* Bilet: Instagram / YouTube open only after a few cards.
   iOS Shortcuts does the gatekeeping: an automation runs "Mahfuzat Instagram" (or YouTube) when the app opens.
   That shortcut looks in mahfuzat-bilet.txt (Shortcuts folder) for the current minute as yyyyMMddHHmm;
   if it is there the app stays open, otherwise Mahfuzat opens with ?from=instagram.
   After the cards Mahfuzat runs "Mahfuzat Bilet", which writes the minutes of the new ticket into that file,
   and Shortcuts goes back to the app (x-success).
   Rules (Ali, fixed): 5 cards a ticket. Day: 10 minutes, at most 3. From 21:30: one ticket, 15 minutes.
   A ticket day runs 06:00 to 06:00, so the night after midnight still counts as the same night.
   Pure (no DOM, no storage): window.Bilet in the browser, require() in tests. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Bilet = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var MIN = 6e4;
  var RULES = { cards: 5, dayMin: 10, dayMax: 3, nightMin: 15, nightMax: 1, nightFrom: 21 * 60 + 30, dayFrom: 6 * 60 };
  var APPS = { instagram: 'instagram://', youtube: 'youtube://' };

  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  function minutes(d) { return d.getHours() * 60 + d.getMinutes(); }
  function isNight(now) { var m = minutes(new Date(now)); return m >= RULES.nightFrom || m < RULES.dayFrom; }
  // The ticket day of a moment: the calendar day of (moment - 6 hours).
  function ticketDay(now) {
    var d = new Date(now);
    d.setHours(d.getHours() - RULES.dayFrom / 60);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function active(list, now) {
    var best = null;
    (list || []).forEach(function (t) { if (t.until > now && (!best || t.until > best.until)) best = t; });
    return best;
  }

  // { active, night, left }: left = tickets still to earn in this part of the day (day or night).
  function status(list, now) {
    var night = isNight(now), day = ticketDay(now);
    var used = (list || []).filter(function (t) { return ticketDay(t.at) === day && !!t.night === night; }).length;
    return { active: active(list, now), night: night, left: Math.max(0, (night ? RULES.nightMax : RULES.dayMax) - used) };
  }

  function grant(now) {
    var night = isNight(now);
    return { at: now, until: now + (night ? RULES.nightMin : RULES.dayMin) * MIN, night: night };
  }

  // Every minute of the ticket that is still ahead, as the shortcut writes it: yyyyMMddHHmm (local time).
  function stamps(ticket, now) {
    var out = [], t = Math.floor(Math.max(now, ticket.at) / MIN) * MIN;
    for (; t < ticket.until; t += MIN) {
      var d = new Date(t);
      out.push('' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + pad(d.getHours()) + pad(d.getMinutes()));
    }
    return out;
  }

  function shortcutURL(ticket, now, app) {
    return 'shortcuts://x-callback-url/run-shortcut?name=' + encodeURIComponent('Mahfuzat Bilet') +
      '&input=text&text=' + encodeURIComponent(stamps(ticket, now).join(' ')) +
      '&x-success=' + encodeURIComponent(APPS[app] || APPS.instagram);
  }

  // Tickets from every device: one row per moment it was earned; older than 3 days is dropped.
  function merge(a, b, now) {
    var byAt = {};
    (a || []).concat(b || []).forEach(function (t) { if (t && t.at && t.until) byAt[t.at] = t; });
    return Object.keys(byAt).map(function (k) { return byAt[k]; })
      .filter(function (t) { return !now || now - t.at < 3 * 864e5; })
      .sort(function (x, y) { return x.at - y.at; });
  }

  return { RULES: RULES, APPS: APPS, isNight: isNight, ticketDay: ticketDay, active: active, status: status, grant: grant, stamps: stamps, shortcutURL: shortcutURL, merge: merge };
}));
