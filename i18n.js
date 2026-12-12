// Site translations.
// English text stays in the HTML. Every element marked with data-i18n is looked up
// by its English text in i18n/<lang>.json and replaced. If a string is missing
// (for example after you edit the English text), that element simply stays in English.
// To translate a new string: add "English text": "translation" to each i18n/*.json file.
(function () {
  var LANGS = [
    ['en', 'English'], ['uk', 'Українська'], ['ru', 'Русский'], ['es', 'Español'], ['pt', 'Português'],
    ['it', 'Italiano'], ['fr', 'Français'], ['de', 'Deutsch'], ['tr', 'Türkçe'], ['zh', '中文']
  ];
  var codes = LANGS.map(function (l) { return l[0]; });
  var script = document.currentScript;
  var base = script ? script.src.replace(/i18n\.js(\?.*)?$/, '') : '/';

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  function pick() {
    var q = (location.search.match(/[?&]lang=([a-z]{2})/) || [])[1];
    if (q && codes.indexOf(q) >= 0) { store('lang', q); return q; }
    var saved = store('lang');
    if (saved && codes.indexOf(saved) >= 0) return saved;
    var prefs = navigator.languages || [navigator.language || 'en'];
    for (var i = 0; i < prefs.length; i++) {
      var c = String(prefs[i]).slice(0, 2).toLowerCase();
      if (codes.indexOf(c) >= 0) return c;
    }
    return 'en';
  }

  var els = Array.prototype.slice.call(document.querySelectorAll('[data-i18n]'));
  // remember the original English of every element once
  els.forEach(function (el) {
    var html = el.getAttribute('data-i18n') === 'html';
    el._en = html ? el.innerHTML : el.textContent;
    el._key = (html ? el.innerHTML : el.textContent).replace(/\s+/g, ' ').trim();
  });

  function apply(lang, dict) {
    els.forEach(function (el) {
      var html = el.getAttribute('data-i18n') === 'html';
      var t = dict && dict[el._key];
      var v = t || el._en;
      if (html) el.innerHTML = v; else el.textContent = v;
    });
    document.documentElement.lang = lang;
    var sel = document.querySelector('.lang-select');
    if (sel) sel.value = lang;
  }

  function load(lang) {
    if (lang === 'en') { apply('en', null); return; }
    fetch(base + 'i18n/' + lang + '.json')
      .then(function (r) { return r.json(); })
      .then(function (d) { apply(lang, d); })
      .catch(function () { apply('en', null); });
  }

  // language picker in the top bar
  var nav = document.querySelector('.topbar nav');
  if (nav) {
    var sel = document.createElement('select');
    sel.className = 'lang-select';
    sel.setAttribute('aria-label', 'Language');
    LANGS.forEach(function (l) {
      var o = document.createElement('option');
      o.value = l[0]; o.textContent = l[1];
      sel.appendChild(o);
    });
    sel.addEventListener('change', function () { store('lang', sel.value); load(sel.value); });
    nav.appendChild(sel);
  }

  load(pick());
})();
