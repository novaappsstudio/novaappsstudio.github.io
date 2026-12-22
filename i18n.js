// Site translations.
// English text stays in the HTML. Every element marked with data-i18n is looked up
// by its English text in i18n/<lang>.json and replaced. If a string is missing
// (for example after you edit the English text), that element simply stays in English.
// To translate a new string: add "English text": "translation" to each i18n/*.json file.
//
// Localized screenshots: put them in the page's screens/<lang>/ folder with the SAME file
// names as the English ones (screens/ru/01.jpg ...) and list the language in the gallery's
// data-shots attribute, e.g. <div class="gallery" data-shots="ru,uk">. Other languages
// keep the English screenshots.
(function () {
  // [code, name, flag file in flags/]
  var LANGS = [
    ['en', 'English', 'gb'], ['uk', 'Українська', 'ua'], ['ru', 'Русский', 'ru'], ['es', 'Español', 'es'],
    ['pt', 'Português', 'pt'], ['it', 'Italiano', 'it'], ['fr', 'Français', 'fr'], ['de', 'Deutsch', 'de'],
    ['tr', 'Türkçe', 'tr'], ['zh', '中文', 'cn']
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
    shots(lang);
    docs(lang);
    setPicker(lang);
  }

  // legal pages: show the article for this language, English if there is none
  function docs(lang) {
    var blocks = Array.prototype.slice.call(document.querySelectorAll('[data-doc-lang]'));
    if (!blocks.length) return;
    var has = blocks.some(function (b) { return b.getAttribute('data-doc-lang') === lang; });
    var show = has ? lang : 'en';
    blocks.forEach(function (b) { b.hidden = b.getAttribute('data-doc-lang') !== show; });
  }

  // swap screenshots to screens/<lang>/ when that language is listed in data-shots
  function shots(lang) {
    Array.prototype.forEach.call(document.querySelectorAll('.gallery'), function (g) {
      var list = (g.getAttribute('data-shots') || '').split(',').map(function (x) { return x.trim(); });
      var use = list.indexOf(lang) >= 0;
      Array.prototype.forEach.call(g.querySelectorAll('img'), function (img) {
        if (!img._en) img._en = img.getAttribute('src');
        var src = use ? img._en.replace(/screens\/([^\/]+)$/, 'screens/' + lang + '/$1') : img._en;
        if (img.getAttribute('src') !== src) img.setAttribute('src', src);
      });
    });
  }

  function load(lang) {
    if (lang === 'en') { apply('en', null); return; }
    fetch(base + 'i18n/' + lang + '.json?v=2')
      .then(function (r) { return r.json(); })
      .then(function (d) { apply(lang, d); })
      .catch(function () { apply('en', null); });
  }

  // language picker in the top bar: globe + flag + name, opens a list with flags
  function flag(code) { return '<img class="flag" src="' + base + 'flags/' + code + '.svg" alt="" width="20" height="15">'; }
  var GLOBE = '<svg class="globe" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/></svg>';
  var btn = null, menu = null;
  function setPicker(lang) {
    if (!btn) return;
    var l = LANGS.filter(function (x) { return x[0] === lang; })[0] || LANGS[0];
    btn.innerHTML = GLOBE + flag(l[2]) + '<span>' + l[1] + '</span><svg class="caret" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
    Array.prototype.forEach.call(menu.children, function (li) { li.setAttribute('aria-selected', li.dataset.lang === lang ? 'true' : 'false'); });
  }
  var nav = document.querySelector('.topbar nav');
  if (nav) {
    var wrap = document.createElement('div');
    wrap.className = 'lang';
    btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'lang-btn';
    btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-label', 'Language');
    menu = document.createElement('ul');
    menu.className = 'lang-menu'; menu.setAttribute('role', 'listbox');
    LANGS.forEach(function (l) {
      var li = document.createElement('li');
      li.setAttribute('role', 'option'); li.tabIndex = 0; li.dataset.lang = l[0];
      li.innerHTML = flag(l[2]) + '<span>' + l[1] + '</span>';
      function choose() { store('lang', l[0]); load(l[0]); close(); btn.focus(); }
      li.addEventListener('click', choose);
      li.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(); } });
      menu.appendChild(li);
    });
    function close() { wrap.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !wrap.classList.contains('open');
      wrap.classList.toggle('open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) { var cur = menu.querySelector('[aria-selected="true"]'); if (cur) cur.focus(); }
    });
    document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    wrap.appendChild(btn); wrap.appendChild(menu);
    nav.appendChild(wrap);
    setPicker('en');
  }

  load(pick());
})();
